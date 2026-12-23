import type { Metadata } from "next";
import { UseCaseHub } from "@/components/use-cases/use-case-hub";
import { caseMetadata } from "@/components/use-cases/metadata";
import { HUB_SLUG } from "@/content/use-cases";

/** Hub of the use-case landing pages (see src/content/use-cases). */
export const metadata: Metadata = caseMetadata(HUB_SLUG)!;

export default function GovernmentExamPdfToolsPage() {
  return <UseCaseHub />;
}
