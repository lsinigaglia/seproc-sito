// Mette la fascia PNG (1080×1920, trasparente) sopra un video verticale, tiene l'audio originale
// ed esporta un MP4 1080×1920 H.264.
// uso: swift sovrapponi.swift video.mp4 fascia.png uscita.mp4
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
vc.animationTool = AVVideoCompositionCoreAnimationTool(postProcessingAsVideoLayer: strato, in: padre)

let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPresetHighestQuality)!
ex.videoComposition = vc; ex.outputURL = uscita; ex.outputFileType = .mp4; ex.shouldOptimizeForNetworkUse = true
let s = DispatchSemaphore(value: 0); ex.exportAsynchronously { s.signal() }; s.wait()
print(ex.status == .completed ? "ok \(uscita.lastPathComponent)" : "errore: \(String(describing: ex.error))")
