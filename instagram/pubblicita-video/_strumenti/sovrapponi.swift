// Mette la fascia PNG (1080×1920, trasparente) sopra un video verticale, tiene l'audio originale
// ed esporta un MP4 1080×1920 H.264.
// uso: swift sovrapponi.swift video.mp4 fascia.png uscita.mp4 [sottotitoli.json chiave cartella_png]
// Con i sottotitoli: per ogni frase [inizio, fine, testo] della chiave usa cartella_png/sub-<chiave>-NN.png.
import AVFoundation
import AppKit
import QuartzCore

let a = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1]))
let fascia = NSImage(contentsOfFile: a[2])!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
let uscita = URL(fileURLWithPath: a[3]); try? FileManager.default.removeItem(at: uscita)
let W: CGFloat = 1080, H: CGFloat = 1920

let durata = asset.duration
let vt = asset.tracks(withMediaType: .video)[0]
let comp = AVMutableComposition()
let cv = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! cv.insertTimeRange(CMTimeRange(start: .zero, duration: durata), of: vt, at: .zero)
if let at = asset.tracks(withMediaType: .audio).first {
  let ca = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
  try! ca.insertTimeRange(CMTimeRange(start: .zero, duration: durata), of: at, at: .zero)
}

// orientamento: applica la rotazione del telefono, riporta all'origine e scala a 1080 di larghezza
let t0 = vt.preferredTransform
let r = CGRect(origin: .zero, size: vt.naturalSize).applying(t0)
let scala = W / abs(r.width)
var t = t0.concatenating(CGAffineTransform(translationX: -r.origin.x, y: -r.origin.y)).concatenating(CGAffineTransform(scaleX: scala, y: scala))
let hFinale = abs(r.height) * scala
if hFinale != H { t = t.concatenating(CGAffineTransform(translationX: 0, y: (H - hFinale) / 2)) }

let li = AVMutableVideoCompositionLayerInstruction(assetTrack: cv); li.setTransform(t, at: .zero)
let ins = AVMutableVideoCompositionInstruction(); ins.timeRange = CMTimeRange(start: .zero, duration: durata); ins.layerInstructions = [li]
let vc = AVMutableVideoComposition(); vc.renderSize = CGSize(width: W, height: H); vc.frameDuration = CMTime(value: 1, timescale: 30); vc.instructions = [ins]

let padre = CALayer(), strato = CALayer(), sopra = CALayer()
for l in [padre, strato, sopra] { l.frame = CGRect(x: 0, y: 0, width: W, height: H) }
sopra.contents = fascia; sopra.contentsGravity = .resize
padre.addSublayer(strato); padre.addSublayer(sopra)
if a.count >= 7 {
  let js = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: a[4]))) as! [String: [[Any]]]
  let frasi = js[a[5]]!
  for (i, f) in frasi.enumerated() {
    let ini = (f[0] as! NSNumber).doubleValue
    var fin = (f[1] as! NSNumber).doubleValue + 0.3
    if i + 1 < frasi.count { fin = min(fin, (frasi[i + 1][0] as! NSNumber).doubleValue) }
    let png = String(format: "%@/sub-%@-%02d.png", a[6], a[5], i)
    let l = CALayer(); l.frame = padre.bounds; l.contentsGravity = .resize
    l.contents = NSImage(contentsOfFile: png)!.cgImage(forProposedRect: nil, context: nil, hints: nil)!
    l.opacity = 0
    let an = CABasicAnimation(keyPath: "opacity"); an.fromValue = 1; an.toValue = 1
    an.beginTime = ini <= 0 ? AVCoreAnimationBeginTimeAtZero : ini; an.duration = fin - max(ini, 0)
    an.isRemovedOnCompletion = true; an.fillMode = .removed
    l.add(an, forKey: "mostra"); padre.addSublayer(l)
  }
}
vc.animationTool = AVVideoCompositionCoreAnimationTool(postProcessingAsVideoLayer: strato, in: padre)

let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality)!
ex.videoComposition = vc; ex.outputURL = uscita; ex.outputFileType = .mp4; ex.shouldOptimizeForNetworkUse = true
let s = DispatchSemaphore(value: 0); ex.exportAsynchronously { s.signal() }; s.wait()
print(ex.status == .completed ? "ok \(uscita.lastPathComponent)" : "errore: \(String(describing: ex.error))")
