import JSZip from "jszip";
import { useState } from "react";
import { View } from "react-native";
import { Eye, Share2, Archive } from "lucide-react-native";
import { errorMessage, formatBytes, previewFile, shareFile, writeResult, type SavedFile } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { photoFiles } from "@/lib/save-to-photos";
import { Button, Card, Notice, Row, T } from "@/ui/primitives";
import { SaveToPhotosButton } from "./SaveToPhotos";

/** What a tool hands back: one file, several files, or a written report. Same idea as the website's ToolOutput. */
export type ToolOutput =
  | { kind: "file"; file: SavedFile; summary?: string; warning?: string }
  | { kind: "files"; files: SavedFile[]; zipName: string; summary?: string; warning?: string }
  | { kind: "report"; title: string; body: string; tone?: "info" | "success" | "warning" };

export function pdfResult(name: string, data: Uint8Array, summary?: string, warning?: string): ToolOutput {
  return { kind: "file", file: writeResult(name, data, "application/pdf"), summary, warning };
}

function FileLine({ file }: { file: SavedFile }) {
  const [err, setErr] = useState<string | null>(null);
  return (
    <View style={{ gap: 6 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="bodyBold" numberOfLines={1} style={{ flex: 1 }}>
          {file.name}
        </T>
        <T variant="small">{formatBytes(file.size)}</T>
      </Row>
      <Row gap={8} wrap>
        <Button small kind="secondary" icon={Eye} title="Open" onPress={() => previewFile(file).catch((e) => setErr(errorMessage(e)))} />
        <Button small icon={Share2} title="Save / share" onPress={() => shareFile(file).catch((e) => setErr(errorMessage(e)))} />
        <SaveToPhotosButton files={[file]} />
      </Row>
      {err ? <Notice tone="error">{err}</Notice> : null}
    </View>
  );
}

export function ResultPanel({ output, onReset }: { output: ToolOutput; onReset?: () => void }) {
  const c = useTheme();
  const [zipBusy, setZipBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (output.kind === "report") {
    return (
      <View style={{ gap: 12 }}>
        <Notice tone={output.tone ?? "info"} title={output.title}>
          {output.body}
        </Notice>
        {onReset ? <Button kind="secondary" title="Start over" onPress={onReset} /> : null}
      </View>
    );
  }

  const files = output.kind === "file" ? [output.file] : output.files;
  const photos = photoFiles(files);
  return (
    <View style={{ gap: 12 }}>
      <Card tint={c.successSoft}>
        <T variant="heading">Done</T>
        {output.summary ? <T variant="small">{output.summary}</T> : null}
        {files.slice(0, 50).map((f) => (
          <FileLine key={f.uri} file={f} />
        ))}
        {files.length > 50 ? <T variant="small">…and {files.length - 50} more in the ZIP.</T> : null}
        {photos.length > 1 ? <SaveToPhotosButton files={photos} small={false} title={`Save all ${photos.length} images to Photos`} /> : null}
        {output.kind === "files" && files.length > 1 ? (
          <Button
            icon={Archive}
            title="Share all as ZIP"
            busy={zipBusy}
            onPress={async () => {
              setZipBusy(true);
              setErr(null);
              try {
                const zip = new JSZip();
                const { File } = await import("expo-file-system");
                for (const f of files) zip.file(f.name, await new File(f.uri).bytes());
                const data = await zip.generateAsync({ type: "uint8array" });
                await shareFile(writeResult(output.zipName, data, "application/zip"));
              } catch (e) {
                setErr(errorMessage(e));
              } finally {
                setZipBusy(false);
              }
            }}
          />
        ) : null}
      </Card>
      {output.warning ? <Notice tone="warning">{output.warning}</Notice> : null}
      {err ? <Notice tone="error">{err}</Notice> : null}
      {onReset ? <Button kind="ghost" title="Start over with another file" onPress={onReset} /> : null}
    </View>
  );
}
