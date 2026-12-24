"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { jsonToYaml, yamlToJson, type YamlIndent } from "./yaml-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Direction = "yaml-to-json" | "json-to-yaml";

const YAML_SAMPLE = `# Kubernetes deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels: &labels
    app: web
    tier: frontend
spec:
  replicas: 3
  selector:
    matchLabels: *labels
  template:
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - containerPort: 80
          env:
            - { name: DEBUG, value: "false" }
`;

const JSON_SAMPLE = `{
  "name": "kissthepdf-api",
  "version": "2.1.0",
  "enabled": true,
  "replicas": 3,
  "country": "NO",
  "ports": [80, 443],
  "owner": null,
  "features": { "uploads": false, "regions": ["eu-west-1", "ap-south-1"] }
}`;

/** YAML ⇄ JSON converter in both directions, with anchors, multi-docs and safe quoting. */
export default function YamlJsonConverter({ direction: initial = "yaml-to-json" }: { direction?: string }) {
  const t = useT();
  const [direction, setDirection] = useState<Direction>(initial === "json-to-yaml" ? "json-to-yaml" : "yaml-to-json");
  const [indent, setIndent] = useState<YamlIndent>(2);
  const [seed, setSeed] = useState({ key: 0, text: "" });
  const last = useRef("");

  const toJson = direction === "yaml-to-json";

  const transform = useCallback(
    (input: string) => {
      if (!input.trim()) return "";
      if (toJson) {
        const r = yamlToJson(input, indent, t);
        last.current = r.output;
        return { output: r.output, note: r.docs > 1 ? t("{count} YAML documents became one JSON array.", { count: r.docs }) : msg("Converted. Anchors and aliases are expanded, comments are dropped (JSON has none).") };
      }
      const output = jsonToYaml(input, indent, t);
      last.current = output;
      return { output, note: msg('Converted. Strings such as "yes", "no", "on" and "007" are quoted so every YAML parser reads them as text.') };
    },
    [toJson, indent, t]
  );

  const swap = () => {
    setDirection(toJson ? "json-to-yaml" : "yaml-to-json");
    setSeed((s) => ({ key: s.key + 1, text: last.current }));
  };

  return (
    <TextTransformTool
      key={`${direction}-${seed.key}`}
      initialInput={seed.text}
      transform={transform}
      sample={toJson ? YAML_SAMPLE : JSON_SAMPLE}
      inputLabel={toJson ? "YAML" : "JSON"}
      outputLabel={toJson ? "JSON" : "YAML"}
      inputPlaceholder={toJson ? msg("Paste YAML here") : t('Paste JSON here, e.g. {example}', { example: '{"name":"app"}' })}
      outputFileName={toJson ? "converted.json" : "converted.yaml"}
      outputMime={toJson ? "application/json" : "application/yaml"}
      acceptFile={toJson ? ".yaml,.yml,text/yaml,text/plain" : ".json,application/json,text/plain"}
      options={
        <>
          <SegmentedControl
            label={msg("Direction")}
            size="sm"
            value={direction}
            onChange={(d) => {
              setDirection(d);
              setSeed((s) => ({ key: s.key + 1, text: "" }));
            }}
            options={[
              { value: "yaml-to-json", label: "YAML → JSON" },
              { value: "json-to-yaml", label: "JSON → YAML" },
            ]}
          />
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
          <button
            type="button"
            onClick={swap}
            className="mb-0.5 inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1.5 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
          >
            <ArrowLeftRight size={13} /> {t("Swap (use output as input)")}
          </button>
        </>
      }
    />
  );
}
