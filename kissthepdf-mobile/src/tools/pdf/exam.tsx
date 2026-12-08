import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { View } from "react-native";
import { ExternalLink } from "lucide-react-native";
import useCases from "@web/content/use-cases/use-cases.json";
import { webUrl } from "@/registry/catalog";
import { Button, Card, Notice, T } from "@/ui/primitives";
import { JpgToPdf } from "../image/ImagesToPdf";
import { CompressPdf } from "./compress";
import { MergePdf } from "./organize";

/**
 * Official upload requirements for exams and documents, from the website's
 * use-cases.json (quotes, sources and verification dates kept as published).
 * Each one opens the matching tool with the right preset.
 */
type UseCase = {
  slug: string;
  kind: "exam" | "document";
  exam?: string;
  document?: string;
  tool: string;
  tool_props?: { initialTargetKb?: number };
  target: { label: string; min_kb?: number; max_kb?: number };
  requirement_item: string;
  requirement_text: string;
  source_url: string;
  source_title: string;
  last_verified: string;
  copy: { h1: string; intro: string };
};

const CASES = useCases as unknown as UseCase[];

function ToolFor({ c }: { c: UseCase }) {
  if (c.tool === "compress-pdf") return <CompressPdf initialTargetKb={c.tool_props?.initialTargetKb} />;
  if (c.tool === "merge-pdf") return <MergePdf />;
  if (c.tool === "jpg-to-pdf") return <JpgToPdf />;
  return (
    <Notice tone="info" title="On the website">
      This needs a tool that isn't in the app yet. It runs in your phone's browser at kissthepdf.space, still without uploading your file.
      {"\n"}
      <T variant="small">{webUrl(c.tool)}</T>
    </Notice>
  );
}

function Requirement({ c }: { c: UseCase }) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="small">{c.requirement_item}</T>
      <T variant="body" style={{ fontStyle: "italic" }}>
        “{c.requirement_text}”
      </T>
      <T variant="small">
        Source: {c.source_title}. Last checked {c.last_verified}. Rules change each year; check the latest notice before you upload.
      </T>
      <Button small kind="ghost" icon={ExternalLink} title="Open the official source" onPress={() => WebBrowser.openBrowserAsync(c.source_url)} />
    </View>
  );
}

export function ExamDocuments() {
  const [open, setOpen] = useState<UseCase | null>(null);
  if (open) {
    return (
      <View style={{ gap: 16 }}>
        <Button small kind="ghost" title="‹ All exams and documents" onPress={() => setOpen(null)} />
        <T variant="heading">{open.copy.h1}</T>
        <Card>
          <Requirement c={open} />
        </Card>
        <T variant="small">{open.copy.intro.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")}</T>
        <ToolFor c={open} />
      </View>
    );
  }
  return (
    <View style={{ gap: 12 }}>
      <T variant="small">Size and format rules quoted from official notices, with the tool preset to match. For photo and signature limits in KB, use Compress Image.</T>
      {CASES.map((c) => (
        <Card key={c.slug}>
          <T variant="bodyBold">{c.exam ?? c.document}</T>
          <T variant="small">{c.requirement_item}</T>
          <T variant="small">Needs: {c.target.label}</T>
          <Button small title="Open with preset" onPress={() => setOpen(c)} />
        </Card>
      ))}
    </View>
  );
}
