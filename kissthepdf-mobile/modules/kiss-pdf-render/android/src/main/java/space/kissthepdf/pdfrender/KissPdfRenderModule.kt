package space.kissthepdf.pdfrender

import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.LoadParams
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.os.Build
import android.os.ParcelFileDescriptor
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.File
import java.io.FileOutputStream
import java.util.UUID
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/** Renders PDF pages to JPEG/PNG files with Android's PdfRenderer, entirely on the device. */
class RenderOptions : Record {
  @Field var width: Double = 1200.0
  @Field var format: String = "jpeg"
  @Field var quality: Double = 0.85
  @Field var password: String? = null
}

class PdfOpenException(detail: String) : CodedException("ERR_PDF_OPEN", "This file couldn't be opened as a PDF ($detail).", null)
class PdfPasswordException : CodedException("ERR_PDF_PASSWORD", "This PDF is password-protected. Enter its password to continue.", null)
class PdfPasswordUnsupportedException : CodedException(
  "ERR_PDF_PASSWORD_UNSUPPORTED",
  "This Android version can't show pages of a password-protected PDF. Remove the password first with Remove PDF Password, then try again.",
  null
)
class PdfPageException(index: Int) : CodedException("ERR_PDF_PAGE", "Page ${index + 1} doesn't exist in this PDF.", null)

class KissPdfRenderModule : Module() {
  private var cachedKey: String? = null
  private var cachedPfd: ParcelFileDescriptor? = null
  private var cachedRenderer: PdfRenderer? = null
  private val lock = Any()

  private fun close() {
    try { cachedRenderer?.close() } catch (_: Throwable) {}
    try { cachedPfd?.close() } catch (_: Throwable) {}
    cachedRenderer = null
    cachedPfd = null
    cachedKey = null
  }

  private fun open(uri: String, password: String?): PdfRenderer {
    val key = "$uri#${password ?: ""}"
    cachedRenderer?.let { if (key == cachedKey) return it }
    close()
    val path = Uri.parse(uri).path ?: throw PdfOpenException("not a local file")
    val file = File(path)
    if (!file.exists()) throw PdfOpenException("file not found")
    val pfd = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY)
    val renderer = try {
      if (password != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.VANILLA_ICE_CREAM) {
        PdfRenderer(pfd, LoadParams.Builder().setPassword(password).build())
      } else {
        PdfRenderer(pfd)
      }
    } catch (e: SecurityException) {
      pfd.close()
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.VANILLA_ICE_CREAM) throw PdfPasswordException()
      throw PdfPasswordUnsupportedException()
    } catch (e: Throwable) {
      pfd.close()
      throw PdfOpenException(e.message ?: "unreadable or damaged")
    }
    cachedPfd = pfd
    cachedRenderer = renderer
    cachedKey = key
    return renderer
  }

  private fun outputDir(): File {
    val dir = File(appContext.reactContext?.cacheDir ?: throw PdfOpenException("no cache folder"), "pdf-render")
    if (!dir.exists()) dir.mkdirs()
    return dir
  }

  override fun definition() = ModuleDefinition {
    Name("KissPdfRender")

    AsyncFunction("getInfo") { uri: String, password: String? ->
      synchronized(lock) {
        val r = open(uri, password)
        val pages = (0 until r.pageCount).map { i ->
          r.openPage(i).use { p -> mapOf("width" to p.width.toDouble(), "height" to p.height.toDouble()) }
        }
        mapOf("pageCount" to r.pageCount, "encrypted" to (password != null), "pages" to pages)
      }
    }

    AsyncFunction("renderPage") { uri: String, index: Int, options: RenderOptions ->
      synchronized(lock) {
        val r = open(uri, options.password)
        if (index < 0 || index >= r.pageCount) throw PdfPageException(index)
        r.openPage(index).use { page ->
          val targetW = max(16.0, min(options.width, 6000.0))
          val scale = targetW / max(page.width.toDouble(), 1.0)
          val w = floor(page.width * scale).toInt().coerceAtLeast(1)
          val h = floor(page.height * scale).toInt().coerceAtLeast(1)
          val bitmap = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
          bitmap.eraseColor(Color.WHITE)
          page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
          val png = options.format.lowercase() == "png"
          val out = File(outputDir(), "${UUID.randomUUID()}.${if (png) "png" else "jpg"}")
          FileOutputStream(out).use { stream ->
            val q = (max(0.05, min(options.quality, 1.0)) * 100).toInt()
            bitmap.compress(if (png) Bitmap.CompressFormat.PNG else Bitmap.CompressFormat.JPEG, q, stream)
          }
          bitmap.recycle()
          mapOf("uri" to Uri.fromFile(out).toString(), "width" to w, "height" to h)
        }
      }
    }

    Function("forget") {
      synchronized(lock) { close() }
    }

    OnDestroy {
      synchronized(lock) { close() }
    }
  }
}
