// Ricomprime un video in H.264 + AAC a dimensione e bitrate scelti (per caricarlo nel browser sotto i 10 MB).
// uso: swift comprimi.swift ingresso.mp4 uscita.mp4 larghezza altezza kbps_video
import AVFoundation
let a = CommandLine.arguments
let ing = AVURLAsset(url: URL(fileURLWithPath: a[1])), usc = URL(fileURLWithPath: a[2])
let W = Int(a[3])!, H = Int(a[4])!, kbps = Int(a[5])!
try? FileManager.default.removeItem(at: usc)
let r = try! AVAssetReader(asset: ing), w = try! AVAssetWriter(outputURL: usc, fileType: .mp4)
w.shouldOptimizeForNetworkUse = true
let vt = ing.tracks(withMediaType: .video)[0]
let vo = AVAssetReaderTrackOutput(track: vt, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarVideoRange])
r.add(vo)
let vi = AVAssetWriterInput(mediaType: .video, outputSettings: [
  AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H,
  AVVideoScalingModeKey: AVVideoScalingModeResizeAspectFill,
  AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: kbps * 1000, AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel, AVVideoMaxKeyFrameIntervalKey: 60]])
vi.transform = vt.preferredTransform; vi.expectsMediaDataInRealTime = false; w.add(vi)
var ao: AVAssetReaderTrackOutput? = nil, ai: AVAssetWriterInput? = nil
if let at = ing.tracks(withMediaType: .audio).first {
  ao = AVAssetReaderTrackOutput(track: at, outputSettings: [AVFormatIDKey: kAudioFormatLinearPCM]); r.add(ao!)
  ai = AVAssetWriterInput(mediaType: .audio, outputSettings: [AVFormatIDKey: kAudioFormatMPEG4AAC, AVNumberOfChannelsKey: 2, AVSampleRateKey: 44100, AVEncoderBitRateKey: 96000]); w.add(ai!)
}
r.startReading(); w.startWriting(); w.startSession(atSourceTime: .zero)
let g = DispatchGroup()
func pompa(_ i: AVAssetWriterInput, _ o: AVAssetReaderTrackOutput, _ q: String) {
  g.enter(); i.requestMediaDataWhenReady(on: DispatchQueue(label: q)) {
    while i.isReadyForMoreMediaData { if let b = o.copyNextSampleBuffer() { i.append(b) } else { i.markAsFinished(); g.leave(); return } }
  }
}
pompa(vi, vo, "v"); if let ai = ai, let ao = ao { pompa(ai, ao, "a") }
g.wait(); let s = DispatchSemaphore(value: 0); w.finishWriting { s.signal() }; s.wait()
let dim = (try? FileManager.default.attributesOfItem(atPath: usc.path)[.size] as? Int) ?? 0
print(w.status == .completed ? "ok \(usc.lastPathComponent) \(dim / 1024) KB" : "errore \(String(describing: w.error))")
