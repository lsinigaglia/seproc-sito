// Trascrive in italiano l'audio di un video con il riconoscimento vocale di macOS (sul Mac, se disponibile)
// e scrive un JSON con le parole e i loro tempi. Gira dentro Trascrivi.app, così macOS chiede il permesso.
// uso: open -W Trascrivi.app --args /percorso/video.mp4 /percorso/uscita.json
import AVFoundation
import Speech

let a = CommandLine.arguments
let video = URL(fileURLWithPath: a[1]), uscita = URL(fileURLWithPath: a[2])
func log(_ s: String) { try? (s + "\n").write(to: uscita.appendingPathExtension("log"), atomically: true, encoding: .utf8) }
func fine(_ s: String) -> Never { log(s); exit(0) }

// 1. estrae l'audio in m4a
let audio = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".m4a")
let ex = AVAssetExportSession(asset: AVURLAsset(url: video), presetName: AVAssetExportPresetAppleM4A)!
ex.outputURL = audio; ex.outputFileType = .m4a
let s = DispatchSemaphore(value: 0); ex.exportAsynchronously { s.signal() }; s.wait()
guard ex.status == .completed else { fine("estrazione audio fallita: \(String(describing: ex.error))") }

// 2. permesso + riconoscimento
SFSpeechRecognizer.requestAuthorization { stato in
  guard stato == .authorized else { fine("riconoscimento vocale non autorizzato: \(stato.rawValue)") }
  DispatchQueue.main.async {
    guard let r = SFSpeechRecognizer(locale: Locale(identifier: "it-IT")), r.isAvailable else { fine("riconoscitore italiano non disponibile") }
    let req = SFSpeechURLRecognitionRequest(url: audio)
    req.shouldReportPartialResults = false
    let suMac = r.supportsOnDeviceRecognition && CommandLine.arguments.count < 4
    if suMac { req.requiresOnDeviceRecognition = true }
    let dim = (try? FileManager.default.attributesOfItem(atPath: audio.path)[.size] as? Int) ?? -1
    if #available(macOS 13, *) { req.addsPunctuation = true }
    var finito = false
    r.recognitionTask(with: req) { res, err in
      if let res = res, res.isFinal, !finito {
        finito = true
        let parole = res.bestTranscription.segments.map { ["t": $0.timestamp, "d": $0.duration, "p": $0.substring] as [String: Any] }
        let dati = try! JSONSerialization.data(withJSONObject: ["testo": res.bestTranscription.formattedString, "parole": parole], options: [.prettyPrinted])
        try! dati.write(to: uscita); fine("ok \(parole.count) parole, sul Mac: \(suMac), audio \(dim) byte")
      } else if let err = err, !finito { fine("errore: \(err.localizedDescription) (sul Mac: \(suMac), audio \(dim) byte)") }
    }
  }
}
RunLoop.main.run()
