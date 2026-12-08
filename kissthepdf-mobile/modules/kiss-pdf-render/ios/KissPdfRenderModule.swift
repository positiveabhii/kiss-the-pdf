import ExpoModulesCore
import PDFKit
import UIKit

/// Renders PDF pages to JPEG/PNG files with Apple's PDFKit, entirely on the device.
/// Used for page thumbnails, "PDF to JPG/PNG" and the rasterising compressor.

struct RenderOptions: Record {
  @Field var width: Double = 1200
  @Field var format: String = "jpeg"
  @Field var quality: Double = 0.85
  @Field var password: String? = nil
}

final class PdfOpenException: GenericException<String>, @unchecked Sendable {
  override var reason: String { "This file couldn't be opened as a PDF (\(param))." }
}

final class PdfPasswordException: Exception, @unchecked Sendable {
  override var code: String { "ERR_PDF_PASSWORD" }
  override var reason: String { "This PDF is password-protected. Enter its password to continue." }
}

final class PdfPageException: GenericException<Int>, @unchecked Sendable {
  override var reason: String { "Page \(param + 1) doesn't exist in this PDF." }
}

final class PdfWriteException: GenericException<String>, @unchecked Sendable {
  override var reason: String { "Couldn't save the rendered page (\(param))." }
}

public class KissPdfRenderModule: Module {
  private var cachedKey: String?
  private var cachedDoc: PDFDocument?
  private let lock = NSLock()

  private func open(_ uri: String, _ password: String?) throws -> PDFDocument {
    lock.lock()
    defer { lock.unlock() }
    let key = "\(uri)#\(password ?? "")"
    if key == cachedKey, let doc = cachedDoc { return doc }
    guard let url = URL(string: uri), url.isFileURL else { throw PdfOpenException("not a local file") }
    guard let doc = PDFDocument(url: url) else { throw PdfOpenException("unreadable or damaged") }
    if doc.isLocked {
      guard let pw = password, doc.unlock(withPassword: pw) else { throw PdfPasswordException() }
    }
    cachedKey = key
    cachedDoc = doc
    return doc
  }

  private func displaySize(_ page: PDFPage) -> CGSize {
    let box = page.bounds(for: .cropBox)
    let r = ((page.rotation % 360) + 360) % 360
    return (r == 90 || r == 270) ? CGSize(width: box.height, height: box.width) : box.size
  }

  private func outputDir() throws -> URL {
    let dir = FileManager.default.temporaryDirectory.appendingPathComponent("pdf-render", isDirectory: true)
    try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    return dir
  }

  public func definition() -> ModuleDefinition {
    Name("KissPdfRender")

    AsyncFunction("getInfo") { (uri: String, password: String?) -> [String: Any] in
      let doc = try self.open(uri, password)
      var pages: [[String: Double]] = []
      for i in 0..<doc.pageCount {
        if let p = doc.page(at: i) {
          let s = self.displaySize(p)
          pages.append(["width": Double(s.width), "height": Double(s.height)])
        }
      }
      return ["pageCount": doc.pageCount, "encrypted": doc.isEncrypted, "pages": pages]
    }

    AsyncFunction("renderPage") { (uri: String, index: Int, options: RenderOptions) -> [String: Any] in
      let doc = try self.open(uri, options.password)
      guard index >= 0, index < doc.pageCount, let page = doc.page(at: index) else { throw PdfPageException(index) }
      let size = self.displaySize(page)
      let targetW = max(16.0, min(options.width, 6000.0))
      let scale = targetW / Double(max(size.width, 1))
      let pixel = CGSize(width: floor(Double(size.width) * scale), height: floor(Double(size.height) * scale))

      let format = UIGraphicsImageRendererFormat()
      format.scale = 1
      format.opaque = true
      let image = UIGraphicsImageRenderer(size: pixel, format: format).image { ctx in
        UIColor.white.setFill()
        ctx.fill(CGRect(origin: .zero, size: pixel))
        let cg = ctx.cgContext
        cg.saveGState()
        // PDF space is bottom-left origin: flip and scale. draw(with:to:) applies the page's
        // own rotation and crop-box offset itself (adding page.transform here rotated twice).
        cg.translateBy(x: 0, y: pixel.height)
        cg.scaleBy(x: CGFloat(scale), y: -CGFloat(scale))
        page.draw(with: .cropBox, to: cg)
        cg.restoreGState()
      }

      let png = options.format.lowercased() == "png"
      let data = png ? image.pngData() : image.jpegData(compressionQuality: CGFloat(max(0.05, min(options.quality, 1.0))))
      guard let bytes = data else { throw PdfWriteException("encoding failed") }
      let out = try self.outputDir().appendingPathComponent("\(UUID().uuidString).\(png ? "png" : "jpg")")
      do {
        try bytes.write(to: out)
      } catch {
        throw PdfWriteException(error.localizedDescription)
      }
      return ["uri": out.absoluteString, "width": Int(pixel.width), "height": Int(pixel.height)]
    }

    Function("forget") {
      self.lock.lock()
      self.cachedKey = nil
      self.cachedDoc = nil
      self.lock.unlock()
    }
  }
}
