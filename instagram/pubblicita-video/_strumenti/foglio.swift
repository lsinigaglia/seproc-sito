// uso: swift sheet.swift uscita.jpg colonne img1 img2 ...
import AppKit
let a = CommandLine.arguments; let col = Int(a[2])!; let files = Array(a[3...])
let ims = files.compactMap { NSImage(contentsOfFile: $0) }
let w = 240.0, h = w * ims[0].size.height / ims[0].size.width
let rows = (ims.count + col - 1) / col
let out = NSImage(size: NSSize(width: w * Double(col), height: h * Double(rows)))
out.lockFocus(); NSColor.black.setFill(); NSRect(origin: .zero, size: out.size).fill()
for (i, im) in ims.enumerated() { let r = i / col, c = i % col
  im.draw(in: NSRect(x: Double(c) * w, y: Double(rows - 1 - r) * h, width: w, height: h)) }
out.unlockFocus()
let rep = NSBitmapImageRep(data: out.tiffRepresentation!)!
try! rep.representation(using: .jpeg, properties: [.compressionFactor: 0.8])!.write(to: URL(fileURLWithPath: a[1]))
