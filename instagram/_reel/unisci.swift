// Unisce il video (H.264) e l'audio (AAC .m4a) in un unico MP4, senza ricomprimere.
// uso: swift unisci.swift video.mp4 audio.m4a uscita.mp4
import AVFoundation
let arg = CommandLine.arguments
let video = AVURLAsset(url: URL(fileURLWithPath: arg[1])), audio = AVURLAsset(url: URL(fileURLWithPath: arg[2]))
let uscita = URL(fileURLWithPath: arg[3]); try? FileManager.default.removeItem(at: uscita)
let comp = AVMutableComposition()
let vt = video.tracks(withMediaType: .video)[0], at = audio.tracks(withMediaType: .audio)[0]
let durata = video.duration
let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! cv.insertTimeRange(CMTimeRange(start: .zero, duration: durata), of: vt, at: .zero)
let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! ca.insertTimeRange(CMTimeRange(start: .zero, duration: min(durata, audio.duration)), of: at, at: .zero)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetPassthrough)!
ex.outputURL = uscita; ex.outputFileType = .mp4; ex.shouldOptimizeForNetworkUse = true
let s = DispatchSemaphore(value: 0); ex.exportAsynchronously { s.signal() }; s.wait()
print(ex.status == .completed ? "ok" : "errore: \(String(describing: ex.error))")
