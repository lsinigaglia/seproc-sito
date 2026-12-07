// Stampa dati dei video ed estrae fotogrammi PNG. uso: swift analizza.swift video.mp4 cartella_uscita n_fotogrammi
import AVFoundation
import AppKit
let a = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: a[1]))
let d = asset.duration.seconds
for t in asset.tracks { print(t.mediaType.rawValue, "size", t.naturalSize, "fps", t.nominalFrameRate, "transform", t.preferredTransform, "rate", t.estimatedDataRate) }
print("durata", d)
let g = AVAssetImageGenerator(asset: asset); g.appliesPreferredTrackTransform = true
g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = .zero
let n = Int(a[3])!
for i in 0..<n {
  let t = CMTime(seconds: d * (Double(i) + 0.5) / Double(n), preferredTimescale: 600)
  if let im = try? g.copyCGImage(at: t, actualTime: nil) {
    let rep = NSBitmapImageRep(cgImage: im)
    try! rep.representation(using: .jpeg, properties: [.compressionFactor: 0.7])!.write(to: URL(fileURLWithPath: "\(a[2])/f\(i).jpg"))
    if i == 0 { print("fotogramma", im.width, im.height) }
  }
}
