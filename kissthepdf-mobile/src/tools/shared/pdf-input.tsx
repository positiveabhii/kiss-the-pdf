import { PDFDocument } from "@cantoo/pdf-lib";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { FileText, FolderOpen } from "lucide-react-native";
import { errorMessage, formatBytes, pickPdfs, readBytes, type PickedFile } from "@/lib/files";
import { peekInbox, takeInbox } from "@/lib/inbox";
import { useTheme } from "@/theme/theme";
import { Button, Card, Notice, Row, T } from "@/ui/primitives";
import { ResultPanel, type ToolOutput } from "./output";

export type PdfCtx = {
  file: PickedFile;
  bytes: Uint8Array;
  pageCount: number;
  /** True when the PDF is password-protected (pageCount is 0 then, unless it opens without a password). */
  encrypted: boolean;
};

/** Reads a picked PDF and checks it opens. Encrypted files are reported, not rejected (security tools accept them). */
export async function openPdfFile(file: PickedFile): Promise<PdfCtx> {
  if (file.mimeType !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
    throw new Error(`${file.name} isn't a PDF.`);
  }
  const bytes = await readBytes(file.uri);
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new Error(`${file.name} couldn't be read as a PDF. It may be damaged or not a real PDF.`);
  }
  return { file, bytes, pageCount: doc.getPageCount(), encrypted: doc.isEncrypted };
}

export const LOCKED_MESSAGE = "This PDF is password-protected. Unlock it first with Remove PDF Password (you'll need the password), then try again.";

export function FileCard({ file, detail, onChange }: { file: PickedFile; detail?: string; onChange?: () => void }) {
  const c = useTheme();
  return (
    <Card>
      <Row>
        <FileText size={22} color={c.ink} />
        <View style={{ flex: 1 }}>
          <T variant="bodyBold" numberOfLines={1}>
            {file.name}
          </T>
          <T variant="small">{[formatBytes(file.size), detail].filter(Boolean).join(" · ")}</T>
        </View>
        {onChange ? <Button small kind="secondary" title="Change" onPress={onChange} /> : null}
      </Row>
    </Card>
  );
}

/** Files shared into the app that this tool accepts (read without consuming). */
function inboxPdf(): PickedFile | undefined {
  return peekInbox().find((f) => f.mimeType.startsWith("application/pdf"));
}

/** One PDF in: pick → (encryption check) → children decide what to show. */
export function usePdfPicker(opts: { acceptEncrypted?: boolean } = {}) {
  const [pdf, setPdf] = useState<PdfCtx | null>(null);
  const [error, setError] = useState<string | null>(null);
  // A PDF shared into the app starts loading straight away.
  const [loading, setLoading] = useState(() => inboxPdf() !== undefined);

  const settle = (p: Promise<PdfCtx>) =>
    p
      .then((ctx) => {
        if (ctx.encrypted && !opts.acceptEncrypted) {
          setPdf(null);
          setError(LOCKED_MESSAGE);
        } else setPdf(ctx);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));

  async function load(file: PickedFile) {
    setLoading(true);
    setError(null);
    await settle(openPdfFile(file));
  }

  useEffect(() => {
    const [shared] = takeInbox(["application/pdf"]);
    if (shared) void settle(openPdfFile(shared));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pick() {
    try {
      const [f] = await pickPdfs(false);
      if (f) await load(f);
    } catch (e) {
      setError(errorMessage(e));
    }
  }

  return { pdf, error, loading, pick, clear: () => setPdf(null), setError };
}

export function PickPdfButton({ onPress, loading, label = "Choose a PDF" }: { onPress: () => void; loading?: boolean; label?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Button icon={FolderOpen} title={label} onPress={onPress} busy={loading} />
      <T variant="small" style={{ textAlign: "center" }}>
        From Files, iCloud Drive, Google Drive or Downloads. It stays on your phone.
      </T>
    </View>
  );
}

/**
 * The whole pick-PDF → options → run → result flow for one-PDF-in tools,
 * like the website's SimplePdfTool. `run` must throw (with a message a person
 * can act on) rather than return an unchanged file.
 */
export function SimplePdfTool({
  options,
  run,
  validate,
  runLabel,
  acceptEncrypted,
  onLoaded,
}: {
  options?: (pdf: PdfCtx) => React.ReactNode;
  run: (pdf: PdfCtx) => Promise<ToolOutput>;
  validate?: (pdf: PdfCtx) => string | null;
  runLabel: string;
  acceptEncrypted?: boolean;
  onLoaded?: (pdf: PdfCtx) => void;
}) {
  const p = usePdfPicker({ acceptEncrypted });
  const [busy, setBusy] = useState(false);
  // A result or error belongs to the PDF it came from; choosing another PDF clears it.
  const [result, setResult] = useState<{ of: PdfCtx; out: ToolOutput | null; error: string | null } | null>(null);
  const out = result && result.of === p.pdf ? result.out : null;
  const runError = result && result.of === p.pdf ? result.error : null;

  useEffect(() => {
    if (p.pdf) onLoaded?.(p.pdf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.pdf]);

  if (!p.pdf) {
    return (
      <View style={{ gap: 12 }}>
        <PickPdfButton onPress={p.pick} loading={p.loading} />
        {p.error ? <Notice tone="error">{p.error}</Notice> : null}
      </View>
    );
  }

  const pdf = p.pdf;
  const invalid = validate?.(pdf) ?? null;
  return (
    <View style={{ gap: 16 }}>
      <FileCard file={pdf.file} detail={pdf.encrypted ? "password-protected" : `${pdf.pageCount} page${pdf.pageCount === 1 ? "" : "s"}`} onChange={p.pick} />
      {out ? (
        <ResultPanel output={out} onReset={() => setResult(null)} />
      ) : (
        <>
          {options?.(pdf)}
          {invalid ? <Notice tone="warning">{invalid}</Notice> : null}
          {runError ? <Notice tone="error">{runError}</Notice> : null}
          <Button
            title={runLabel}
            busy={busy}
            disabled={!!invalid}
            onPress={async () => {
              setBusy(true);
              setResult(null);
              try {
                // Let the spinner paint before pdf-lib blocks the JS thread.
                await new Promise((r) => setTimeout(r, 30));
                setResult({ of: pdf, out: await run(pdf), error: null });
              } catch (e) {
                setResult({ of: pdf, out: null, error: errorMessage(e) });
              } finally {
                setBusy(false);
              }
            }}
          />
        </>
      )}
    </View>
  );
}
