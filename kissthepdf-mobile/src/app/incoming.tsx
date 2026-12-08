import * as Sharing from "expo-sharing";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { FileText, Image as ImageIcon } from "lucide-react-native";
import { getTool } from "@/registry/catalog";
import { formatBytes, type PickedFile } from "@/lib/files";
import { importIncoming, setInbox } from "@/lib/inbox";
import { useTheme } from "@/theme/theme";
import { Card, Notice, Row, Screen, T } from "@/ui/primitives";
import { ToolRow } from "@/ui/ToolRow";

const PDF_TOOLS = ["merge-pdf", "compress-pdf", "split-pdf", "organize-pdf", "draw-signature", "page-numbers", "watermark-pdf", "protect-pdf", "remove-pdf-password", "pdf-to-jpg", "fill-pdf-forms", "pdf-reader"];
const IMAGE_TOOLS = ["images-to-pdf", "compress-image", "resize-image"];

export default function Incoming() {
  const c = useTheme();
  const params = useLocalSearchParams<{ uri?: string; share?: string }>();
  const [files, setFiles] = useState<PickedFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const out: PickedFile[] = [];
        if (params.uri) {
          out.push(await importIncoming(params.uri));
        } else {
          // Only files and images are accepted (see app.json), so resolving needs no network.
          const payloads = await Sharing.getResolvedSharedPayloadsAsync();
          for (const p of payloads) {
            if (p.contentUri && p.contentType !== "text" && p.contentType !== "website") {
              out.push(await importIncoming(p.contentUri, p.originalName, p.contentMimeType));
            }
          }
          Sharing.clearSharedPayloads();
        }
        if (!out.length) throw new Error("Nothing that the app can open was shared. Share a PDF or an image.");
        setInbox(out);
        setFiles(out);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    })();
  }, [params.uri]);

  if (error) {
    return (
      <Screen>
        <Notice tone="error">{error}</Notice>
      </Screen>
    );
  }
  if (!files) {
    return (
      <Screen>
        <ActivityIndicator color={c.accent} />
      </Screen>
    );
  }

  const pdfs = files.filter((f) => f.mimeType === "application/pdf").length;
  const images = files.filter((f) => f.mimeType.startsWith("image/")).length;
  const suggestions = [...(pdfs ? PDF_TOOLS : []), ...(images ? IMAGE_TOOLS : [])].map(getTool).filter((t) => !!t);

  return (
    <Screen>
      <Card>
        <T variant="heading">
          {files.length} file{files.length === 1 ? "" : "s"} received
        </T>
        {files.map((f) => (
          <Row key={f.uri}>
            {f.mimeType.startsWith("image/") ? <ImageIcon size={18} color={c.ink} /> : <FileText size={18} color={c.ink} />}
            <T style={{ flex: 1 }} numberOfLines={1}>
              {f.name}
            </T>
            <T variant="small">{formatBytes(f.size)}</T>
          </Row>
        ))}
        <T variant="small">Copied into the app on this phone only. Pick what to do with {files.length === 1 ? "it" : "them"}:</T>
      </Card>
      <View style={{ gap: 8 }}>
        {suggestions.map((t) => (
          <ToolRow key={t.id} tool={t} />
        ))}
      </View>
      {!pdfs && !images ? <Notice tone="warning">These files aren't PDFs or images, which is what the app's tools open.</Notice> : null}
      <T variant="small" style={{ textAlign: "center" }} onPress={() => router.back()}>
        The file opens automatically in the tool you choose.
      </T>
    </Screen>
  );
}
