import Foundation
import Vision
import AppKit

// macOS Vision OCR for TIME solution images.
//
// Usage:
//   swift ocr.swift solutions/Q*S.png > ocr.jsonl
//
// Each output line is:
//   {"file":"Q1S.png","text":"... Choice (A)"}
//
// The importer takes the LAST "Choice (A-D)" in each text block.

let args = CommandLine.arguments
guard args.count > 1 else {
    FileHandle.standardError.write("Usage: swift ocr.swift <image> [<image> ...]\n".data(using: .utf8)!)
    exit(64)
}

for path in args.dropFirst() {
    guard let image = NSImage(contentsOfFile: path),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        print("{\"file\":\"\(path)\",\"error\":\"load\"}")
        continue
    }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    do {
        try handler.perform([request])
        let lines = (request.results as? [VNRecognizedTextObservation] ?? [])
            .compactMap { $0.topCandidates(1).first?.string }
        let object: [String: Any] = [
            "file": (path as NSString).lastPathComponent,
            "text": lines.joined(separator: "\n")
        ]
        let data = try JSONSerialization.data(withJSONObject: object, options: [])
        print(String(data: data, encoding: .utf8)!)
    } catch {
        print("{\"file\":\"\(path)\",\"error\":\"ocr\"}")
    }
}
