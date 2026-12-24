"use client";

import { useCallback, useMemo, useState } from "react";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { explainCode, fixCode } from "./format-ai";
import { useAiTextBridge } from "./useAiTextBridge";
import { formatYaml, parseYamlDocs, yamlWarnings, type YamlIndent } from "./yaml-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const SAMPLE = `# docker-compose style config
version: "3.9"
services:
    web:
        image: nginx:1.27
        ports: ["8080:80", "8443:443"]
        environment:
            - NODE_ENV=production
            - API_URL=https://api.example.com
        depends_on: [db]
    db:
      image: postgres:16
      volumes:
        - db-data:/var/lib/postgresql/data
volumes:
  db-data: {}
`;

/** YAML validator and formatter: line/column errors, re-indent, sort keys, multi-document streams. */
export default function YamlFormatter() {
  const t = useT();
  const [indent, setIndent] = useState<YamlIndent>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [block, setBlock] = useState(false);

  const transform = useCallback(
    (input: string) => {
      if (!input.trim()) return "";
      const r = formatYaml(input, { indent, sortKeys, flowToBlock: block }, t);
      const warnings = yamlWarnings(parseYamlDocs(input, t), t);
      const parts = [r.docs === 1 ? t("Valid YAML: 1 document.") : t("Valid YAML: {count} documents.", { count: r.docs })];
      if (r.droppedComments) parts.push(t("Sorting keys removes comments; turn it off to keep them."));
      return { output: r.output, note: parts.join(" "), warning: warnings.length ? t("Warning: {message}", { message: warnings[0] }) : undefined };
    },
    [indent, sortKeys, block, t]
  );

  const { containerRef, getText, getError, replaceInput, track, toolKey, initialInput } = useAiTextBridge();
  const tracked = useMemo(() => track(transform), [track, transform]);
  const source = { lang: "yaml" as const, getText: getText, getError: getError, t };

  return (
    <div ref={containerRef} className="w-full">
      <TextTransformTool
        key={toolKey}
        initialInput={initialInput}
        transform={tracked}
        sample={SAMPLE}
        inputLabel="YAML"
        outputLabel={msg("Formatted YAML")}
        inputPlaceholder={t("Paste YAML, e.g.\nname: app\nreplicas: 3")}
        outputFileName="formatted.yaml"
        outputMime="application/yaml"
        acceptFile=".yaml,.yml,text/yaml,application/yaml,text/plain"
        options={
          <>
            <SegmentedControl
              label={msg("Indentation")}
              size="sm"
              value={indent}
              onChange={setIndent}
              options={[
                { value: 2, label: msg("2 spaces") },
                { value: 4, label: msg("4 spaces") },
              ]}
            />
            <div className="flex flex-col gap-1.5 pb-1">
              <Checkbox id="yaml-block" label={msg("Expand [inline] lists and {maps}")} checked={block} onChange={setBlock} />
              <Checkbox id="yaml-sort" label={msg("Sort keys A–Z (drops comments)")} checked={sortKeys} onChange={setSortKeys} />
            </div>
            <AiAssist className="ml-auto self-end" title={msg("AI for YAML")} actions={[fixCode(source, replaceInput), explainCode(source, { label: msg("Explain config") })]} />
          </>
        }
      />
    </div>
  );
}
