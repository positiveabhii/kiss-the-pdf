import { useState } from "react";
import { View } from "react-native";
import { BookOpen } from "lucide-react-native";
import { errorMessage, previewFile } from "@/lib/files";
import { canRenderPdf } from "@/lib/pdf-render";
import { Button, Notice, T } from "@/ui/primitives";
import { FileCard, PickPdfButton, usePdfPicker } from "../shared/pdf-input";
import { PageThumb } from "../shared/PageThumb";

/**
 * View a PDF on the phone. Reading uses the system viewer (Quick Look on iOS,
 * the default PDF app on Android), which handles zoom, search and full-screen;
 * the grid below gives an overview of the pages.
 */
export function PdfReader() {
  const p = usePdfPicker({ acceptEncrypted: true });
  const [err, setErr] = useState<string | null>(null);
  if (!p.pdf) {
    return (
      <View style={{ gap: 12 }}>
        <PickPdfButton onPress={p.pick} loading={p.loading} label="Open a PDF" />
        {p.error ? <Notice tone="error">{p.error}</Notice> : null}
      </View>
    );
  }
  const pdf = p.pdf;
  const open = () => previewFile({ uri: pdf.file.uri, mimeType: "application/pdf", name: pdf.file.name }).catch((e) => setErr(errorMessage(e)));
  return (
    <View style={{ gap: 16 }}>
      <FileCard file={pdf.file} detail={pdf.encrypted ? "password-protected" : `${pdf.pageCount} pages`} onChange={p.pick} />
      <Button icon={BookOpen} title="Read full screen" onPress={open} />
      {err ? <Notice tone="error">{err}</Notice> : null}
      {pdf.encrypted ? <T variant="small">The viewer will ask for the password.</T> : null}
      {canRenderPdf && !pdf.encrypted ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {Array.from({ length: Math.min(pdf.pageCount, 200) }, (_, i) => (
            <PageThumb key={i} uri={pdf.file.uri} index={i} onPress={open} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
