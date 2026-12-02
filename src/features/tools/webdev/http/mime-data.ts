/**
 * Extension ⇄ MIME type table. One line per type: "type ext ext…". Lines
 * starting with "#" start a group. When an extension appears under several
 * types, the first one listed is the preferred (registered or most common).
 * Sources: IANA media type registry, WHATWG MIME sniffing, Apache/nginx
 * mime.types, and the types browsers actually send.
 */
const TABLE = `
# Web
text/html html htm shtml xhtml
application/xhtml+xml xhtml xht
text/css css
text/javascript js mjs cjs
application/javascript js
application/json json map
application/ld+json jsonld
application/manifest+json webmanifest
application/wasm wasm
application/xml xml xsl xsd
text/xml xml
application/rss+xml rss
application/atom+xml atom
application/x-web-app-manifest+json webapp
text/vtt vtt
text/cache-manifest appcache manifest
application/x-httpd-php php
application/x-javascript js
text/event-stream
application/x-www-form-urlencoded
multipart/form-data
application/graphql graphql gql
application/sql sql
application/n-triples nt
application/rdf+xml rdf
application/opensearchdescription+xml osdx
application/geo+json geojson
application/x-ndjson ndjson jsonl
# Images
image/png png
image/jpeg jpg jpeg jpe jfif pjpeg pjp
image/gif gif
image/webp webp
image/avif avif
image/svg+xml svg svgz
image/x-icon ico cur
image/vnd.microsoft.icon ico
image/bmp bmp dib
image/tiff tif tiff
image/heic heic
image/heif heif
image/heic-sequence heics
image/heif-sequence heifs
image/jxl jxl
image/apng apng
image/jp2 jp2 jpg2
image/jpx jpx jpf
image/jpm jpm
image/x-portable-pixmap ppm
image/x-portable-graymap pgm
image/x-portable-bitmap pbm
image/x-portable-anymap pnm
image/x-xbitmap xbm
image/x-xpixmap xpm
image/x-tga tga
image/x-pcx pcx
image/vnd.adobe.photoshop psd
image/x-canon-cr2 cr2
image/x-canon-cr3 cr3
image/x-nikon-nef nef
image/x-sony-arw arw
image/x-adobe-dng dng
image/x-panasonic-rw2 rw2
image/x-olympus-orf orf
image/x-fuji-raf raf
image/vnd.dxf dxf
image/vnd.dwg dwg
image/emf emf
image/wmf wmf
image/x-exr exr
image/vnd.radiance hdr
image/ktx ktx
image/ktx2 ktx2
image/x-dds dds
image/x-xcf xcf
image/x-icns icns
image/vnd.djvu djvu djv
image/qoi qoi
# Audio
audio/mpeg mp3 mpga mp2 m2a
audio/mp4 m4a mp4a
audio/x-m4a m4a
audio/aac aac
audio/ogg ogg oga spx opus
audio/opus opus
audio/wav wav
audio/x-wav wav
audio/webm weba
audio/flac flac
audio/x-flac flac
audio/x-aiff aif aiff aifc
audio/midi mid midi kar rmi
audio/x-ms-wma wma
audio/amr amr
audio/3gpp 3gp
audio/3gpp2 3g2
audio/basic au snd
audio/x-matroska mka
audio/x-caf caf
audio/x-ape ape
audio/x-wavpack wv
audio/x-mpegurl m3u
audio/x-scpls pls
audio/ac3 ac3
audio/vnd.dts dts
audio/x-tta tta
audio/x-mod mod
audio/x-xm xm
audio/x-s3m s3m
audio/x-it it
# Video
video/mp4 mp4 m4v mp4v mpg4
video/webm webm
video/ogg ogv
video/quicktime mov qt
video/x-msvideo avi
video/x-matroska mkv mk3d
video/mpeg mpeg mpg mpe m1v m2v
video/mp2t ts m2ts mts
video/3gpp 3gp
video/3gpp2 3g2
video/x-flv flv
video/x-ms-wmv wmv
video/x-ms-asf asf asx
video/x-m4v m4v
video/av1 av1
video/h264 h264
video/h265 h265 hevc
video/x-f4v f4v
video/vnd.dvb.file dvb
video/x-sgi-movie movie
video/x-ms-vob vob
video/x-ivf ivf
application/vnd.apple.mpegurl m3u8
application/x-mpegurl m3u8
application/dash+xml mpd
# Fonts
font/woff woff
font/woff2 woff2
font/ttf ttf
font/otf otf
font/collection ttc otc
application/vnd.ms-fontobject eot
application/x-font-bdf bdf
application/x-font-pcf pcf
application/x-font-type1 pfa pfb pfm afm
# Documents
application/pdf pdf
application/rtf rtf
text/plain txt text log conf def list in ini
text/markdown md markdown mdown mkd
text/csv csv
text/tab-separated-values tsv tab
text/calendar ics ifb
text/vcard vcf vcard
text/x-vcard vcf
application/epub+zip epub
application/x-mobipocket-ebook mobi prc
application/vnd.amazon.ebook azw
application/x-fictionbook+xml fb2
application/postscript ps eps ai
application/x-latex latex
application/x-tex tex
application/x-texinfo texi texinfo
text/troff t tr roff man me ms
application/x-dvi dvi
text/x-rst rst
text/asciidoc adoc asciidoc
application/x-ipynb+json ipynb
application/oxps oxps
application/vnd.ms-xpsdocument xps
application/x-abiword abw
application/vnd.visio vsd vst vss vsw
application/vnd.ms-visio.drawing vsdx
application/x-bibtex bib
application/marc mrc
# Office
application/msword doc dot
application/vnd.openxmlformats-officedocument.wordprocessingml.document docx
application/vnd.openxmlformats-officedocument.wordprocessingml.template dotx
application/vnd.ms-word.document.macroEnabled.12 docm
application/vnd.ms-word.template.macroEnabled.12 dotm
application/vnd.ms-excel xls xlt xla
application/vnd.openxmlformats-officedocument.spreadsheetml.sheet xlsx
application/vnd.openxmlformats-officedocument.spreadsheetml.template xltx
application/vnd.ms-excel.sheet.macroEnabled.12 xlsm
application/vnd.ms-excel.sheet.binary.macroEnabled.12 xlsb
application/vnd.ms-excel.template.macroEnabled.12 xltm
application/vnd.ms-excel.addin.macroEnabled.12 xlam
application/vnd.ms-powerpoint ppt pot pps ppa
application/vnd.openxmlformats-officedocument.presentationml.presentation pptx
application/vnd.openxmlformats-officedocument.presentationml.slideshow ppsx
application/vnd.openxmlformats-officedocument.presentationml.template potx
application/vnd.ms-powerpoint.presentation.macroEnabled.12 pptm
application/vnd.ms-powerpoint.slideshow.macroEnabled.12 ppsm
application/vnd.ms-access mdb
application/vnd.ms-project mpp
application/vnd.ms-outlook msg
application/vnd.ms-publisher pub
application/onenote one onetoc2
application/vnd.oasis.opendocument.text odt
application/vnd.oasis.opendocument.text-template ott
application/vnd.oasis.opendocument.spreadsheet ods
application/vnd.oasis.opendocument.spreadsheet-template ots
application/vnd.oasis.opendocument.presentation odp
application/vnd.oasis.opendocument.presentation-template otp
application/vnd.oasis.opendocument.graphics odg
application/vnd.oasis.opendocument.formula odf
application/vnd.oasis.opendocument.database odb
application/vnd.apple.pages pages
application/vnd.apple.numbers numbers
application/vnd.apple.keynote key
application/x-iwork-pages-sffpages pages
application/vnd.google-earth.kml+xml kml
application/vnd.google-earth.kmz kmz
application/gpx+xml gpx
message/rfc822 eml mht mhtml mime
application/vnd.ms-officetheme thmx
# Archives
application/zip zip
application/x-zip-compressed zip
application/gzip gz tgz
application/x-gzip gz
application/x-tar tar
application/x-7z-compressed 7z
application/vnd.rar rar
application/x-rar-compressed rar
application/x-bzip bz
application/x-bzip2 bz2 tbz2
application/x-xz xz txz
application/zstd zst
application/x-lzip lz
application/x-lzma lzma
application/x-lzh-compressed lzh lha
application/x-compress z
application/x-cpio cpio
application/x-ar a ar
application/x-iso9660-image iso
application/x-apple-diskimage dmg
application/x-arj arj
application/x-ace-compressed ace
application/x-cab cab
application/vnd.ms-cab-compressed cab
application/x-snappy-framed sz
application/x-brotli br
application/java-archive jar
application/x-java-archive war ear
application/x-xar xar pkg
application/x-msdownload exe dll com bat msi
application/vnd.microsoft.portable-executable exe dll
application/x-msi msi
application/x-ms-installer msi
application/vnd.debian.binary-package deb
application/x-rpm rpm
application/x-redhat-package-manager rpm
application/vnd.android.package-archive apk
application/x-authorware-bin aab
application/vnd.apple.installer+xml mpkg
application/x-apple-aspen-config mobileconfig
application/x-chrome-extension crx
application/x-xpinstall xpi
application/vnd.snap snap
application/vnd.flatpak flatpak
application/vnd.appimage appimage
application/x-sh sh
application/x-csh csh
application/x-shellscript sh bash zsh
# Code and data
text/x-python py pyw pyi
application/x-python-code pyc pyo
text/x-java-source java
application/java-vm class
text/x-c c h
text/x-c++src cpp cc cxx c++
text/x-c++hdr hpp hh hxx
text/x-csharp cs
text/x-go go
text/x-rust rs
text/x-swift swift
text/x-kotlin kt kts
text/x-scala scala sc
text/x-ruby rb
application/x-ruby rb
text/x-perl pl pm
text/x-lua lua
text/x-r r
text/x-dart dart
text/x-haskell hs lhs
text/x-elixir ex exs
text/x-erlang erl hrl
text/x-clojure clj cljs cljc edn
text/x-ocaml ml mli
text/x-fsharp fs fsi fsx
text/x-nim nim
text/x-zig zig
text/x-julia jl
text/x-groovy groovy gradle
text/x-objective-c m mm
text/x-pascal pas pp
text/x-fortran f f90 f95 for
text/x-asm asm s
text/x-vb vb vbs
text/x-powershell ps1 psm1 psd1
text/x-scss scss
text/x-sass sass
text/x-less less
text/x-stylus styl
text/jsx jsx
text/typescript ts mts cts
application/typescript ts
text/tsx tsx
text/x-vue vue
text/x-svelte svelte
text/x-astro astro
application/x-yaml yaml yml
application/yaml yaml yml
text/yaml yaml yml
application/toml toml
text/x-toml toml
text/x-properties properties
text/x-dockerfile dockerfile
text/x-makefile makefile mk
text/x-cmake cmake
text/x-diff diff patch
text/x-handlebars-template hbs handlebars
text/x-mustache mustache
text/x-twig twig
text/x-liquid liquid
text/x-ejs ejs
text/x-pug pug jade
application/x-protobuf proto pb
application/vnd.apache.parquet parquet
application/vnd.apache.avro avro
application/vnd.apache.arrow.file arrow feather
application/x-hdf5 h5 hdf5
application/x-netcdf nc
application/vnd.sqlite3 sqlite sqlite3 db
application/x-sqlite3 sqlite db
application/cbor cbor
application/msgpack msgpack
application/x-bittorrent torrent
application/x-pem-file pem
application/x-x509-ca-cert crt der cer
application/pkix-cert cer
application/pkcs12 p12 pfx
application/pkcs8 p8 key
application/pkcs10 p10 csr
application/pkcs7-mime p7m p7c
application/pkcs7-signature p7s
application/pgp-signature sig asc
application/pgp-encrypted pgp gpg
application/x-pkcs7-certificates p7b spc
application/octet-stream bin dat so o obj img dump
application/x-elf elf
application/x-mach-binary dylib
application/x-sharedlib so
application/x-executable out
application/x-ms-shortcut lnk
application/x-subrip srt
text/x-ssa ass ssa
application/ttml+xml ttml dfxp
# 3D and CAD
model/gltf+json gltf
model/gltf-binary glb
model/obj obj
model/stl stl
model/vnd.usdz+zip usdz
model/3mf 3mf
model/vrml wrl vrml
model/x3d+xml x3d
model/step+xml step stp
model/iges igs iges
application/x-blender blend
application/x-autocad dwg
application/vnd.ms-pki.stl stl
model/vnd.collada+xml dae
application/x-fbx fbx
model/ply ply
`;

export type MimeEntry = { type: string; exts: string[]; group: string };

export const MIME_TYPES: MimeEntry[] = (() => {
  const out: MimeEntry[] = [];
  let group = "Other";
  for (const raw of TABLE.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#")) {
      group = line.slice(1).trim();
      continue;
    }
    const [type, ...exts] = line.split(/\s+/);
    out.push({ type, exts, group });
  }
  return out;
})();

export const MIME_GROUPS = [...new Set(MIME_TYPES.map((m) => m.group))];

/** Number of extension → type pairs in the table. */
export const MIME_PAIR_COUNT = MIME_TYPES.reduce((n, m) => n + m.exts.length, 0);

const normExt = (s: string) => s.trim().toLowerCase().replace(/^\*?\./, "");

/** MIME types for an extension or file name, preferred first. */
export function typesForExtension(extOrName: string): string[] {
  let e = normExt(extOrName);
  if (e.includes(".")) e = e.slice(e.lastIndexOf(".") + 1);
  return MIME_TYPES.filter((m) => m.exts.includes(e)).map((m) => m.type);
}

/** Extensions for a MIME type (parameters like ;charset are ignored). */
export function extensionsForType(type: string): string[] {
  const t = type.trim().toLowerCase().split(";")[0].trim();
  return [...new Set(MIME_TYPES.filter((m) => m.type.toLowerCase() === t).flatMap((m) => m.exts))];
}

/** Finds entries whose type, extension or group matches the query. Exact extension matches rank first. */
export function searchMime(query: string, group = "all"): MimeEntry[] {
  const q = query.trim().toLowerCase();
  const list = MIME_TYPES.filter((m) => group === "all" || m.group === group);
  if (!q) return list;
  const ext = normExt(q);
  const exact = list.filter((m) => m.exts.includes(ext) || m.type.toLowerCase() === q);
  const rest = list.filter((m) => !exact.includes(m) && (m.type.toLowerCase().includes(q) || m.exts.some((e) => e.startsWith(ext))));
  return [...exact, ...rest];
}

/** Detects a few common formats from a file's first bytes (magic numbers). */
export function sniffBytes(b: Uint8Array): { type: string; label: string } | null {
  const at = (off: number, sig: number[]) => sig.every((v, i) => b[off + i] === v);
  const ascii = (off: number, s: string) => at(off, [...s].map((c) => c.charCodeAt(0)));
  if (ascii(0, "%PDF-")) return { type: "application/pdf", label: "PDF document" };
  if (at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { type: "image/png", label: "PNG image" };
  if (at(0, [0xff, 0xd8, 0xff])) return { type: "image/jpeg", label: "JPEG image" };
  if (ascii(0, "GIF87a") || ascii(0, "GIF89a")) return { type: "image/gif", label: "GIF image" };
  if (ascii(0, "RIFF") && ascii(8, "WEBP")) return { type: "image/webp", label: "WebP image" };
  if (ascii(0, "RIFF") && ascii(8, "WAVE")) return { type: "audio/wav", label: "WAV audio" };
  if (ascii(0, "RIFF") && ascii(8, "AVI ")) return { type: "video/x-msvideo", label: "AVI video" };
  if (ascii(0, "BM")) return { type: "image/bmp", label: "BMP image" };
  if (at(0, [0x00, 0x00, 0x01, 0x00])) return { type: "image/x-icon", label: "ICO icon" };
  if (at(0, [0x49, 0x49, 0x2a, 0x00]) || at(0, [0x4d, 0x4d, 0x00, 0x2a])) return { type: "image/tiff", label: "TIFF image" };
  if (ascii(4, "ftyp")) {
    const brand = String.fromCharCode(...b.slice(8, 12));
    if (/^avi[fs]/.test(brand)) return { type: "image/avif", label: "AVIF image" };
    if (/^(heic|heix|hevc|heim|heis|mif1|msf1)/.test(brand)) return { type: "image/heic", label: "HEIC/HEIF image" };
    if (/^qt {2}/.test(brand)) return { type: "video/quicktime", label: "QuickTime movie" };
    if (/^M4A/.test(brand)) return { type: "audio/mp4", label: "MPEG-4 audio" };
    if (/^3g/.test(brand)) return { type: "video/3gpp", label: "3GPP video" };
    return { type: "video/mp4", label: "MPEG-4 video" };
  }
  if (at(0, [0x1a, 0x45, 0xdf, 0xa3])) return { type: "video/webm", label: "Matroska/WebM video" };
  if (ascii(0, "ID3") || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && b.length > 2)) return { type: "audio/mpeg", label: "MP3 audio" };
  if (ascii(0, "OggS")) return { type: "audio/ogg", label: "Ogg media" };
  if (ascii(0, "fLaC")) return { type: "audio/flac", label: "FLAC audio" };
  if (ascii(0, "wOFF")) return { type: "font/woff", label: "WOFF font" };
  if (ascii(0, "wOF2")) return { type: "font/woff2", label: "WOFF2 font" };
  if (ascii(0, "OTTO")) return { type: "font/otf", label: "OpenType font" };
  if (at(0, [0x00, 0x01, 0x00, 0x00, 0x00])) return { type: "font/ttf", label: "TrueType font" };
  if (at(0, [0x50, 0x4b, 0x03, 0x04]) || at(0, [0x50, 0x4b, 0x05, 0x06])) return { type: "application/zip", label: "ZIP archive (also DOCX, XLSX, EPUB, JAR…)" };
  if (at(0, [0x1f, 0x8b])) return { type: "application/gzip", label: "Gzip archive" };
  if (at(0, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return { type: "application/x-7z-compressed", label: "7-Zip archive" };
  if (ascii(0, "Rar!")) return { type: "application/vnd.rar", label: "RAR archive" };
  if (at(0, [0x28, 0xb5, 0x2f, 0xfd])) return { type: "application/zstd", label: "Zstandard archive" };
  if (at(0, [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00])) return { type: "application/x-xz", label: "XZ archive" };
  if (ascii(0, "BZh")) return { type: "application/x-bzip2", label: "Bzip2 archive" };
  if (ascii(257, "ustar")) return { type: "application/x-tar", label: "TAR archive" };
  if (at(0, [0x00, 0x61, 0x73, 0x6d])) return { type: "application/wasm", label: "WebAssembly module" };
  if (at(0, [0x7f, 0x45, 0x4c, 0x46])) return { type: "application/x-elf", label: "ELF executable" };
  if (ascii(0, "MZ")) return { type: "application/vnd.microsoft.portable-executable", label: "Windows executable" };
  if (at(0, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return { type: "application/x-ole-storage", label: "Legacy Office file (DOC, XLS, PPT, MSG)" };
  if (ascii(0, "SQLite format 3")) return { type: "application/vnd.sqlite3", label: "SQLite database" };
  if (ascii(0, "{\\rtf")) return { type: "application/rtf", label: "RTF document" };
  if (ascii(0, "<?xml")) return { type: "application/xml", label: "XML document" };
  if (ascii(0, "<svg")) return { type: "image/svg+xml", label: "SVG image" };
  return null;
}
