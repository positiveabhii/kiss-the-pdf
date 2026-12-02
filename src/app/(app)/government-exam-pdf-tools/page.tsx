import type { Metadata } from "next";
import { UseCaseHub } from "@/components/use-cases/use-case-hub";
import { useCaseMetadata } from "@/components/use-cases/metadata";
import { HUB_SLUG } from "@/content/use-cases";

/** Hub of the use-case landing pages (see src/content/use-cases). Hindi: /hi/government-exam-pdf-tools. */
export const metadata: Metadata = useCaseMetadata(HUB_SLUG, "en")!;

export default function GovernmentExamPdfToolsPage() {
  return <UseCaseHub locale="en" />;
}
