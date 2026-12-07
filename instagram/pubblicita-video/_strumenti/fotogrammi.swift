// Estrae fotogrammi JPEG a tempi precisi. uso: swift fotogrammi.swift video.mp4 cartella 0.8,4.5,10
import AVFoundation
import AppKit
let a = CommandLine.arguments
let g = AVAssetImageGenerator(asset: AVURLAsset(url: URL(fileURLWithPath: a[1]))); g.appliesPreferredTrackTransform = true
g.requestedTimeToleranceBefore = .zero; g.requestedTimeToleranceAfter = .zero
for (i, t) in a[3].split(separator: ",").enumerated() {
  let im = try! g.copyCGImage(at: CMTime(seconds: Double(t)!, preferredTimescale: 600), actualTime: nil)
  try! NSBitmapImageRep(cgImage: im).representation(using: .jpeg, properties: [.compressionFactor: 0.7])!.write(to: URL(fileURLWithPath: "\(a[2])/t\(i).jpg"))
}
