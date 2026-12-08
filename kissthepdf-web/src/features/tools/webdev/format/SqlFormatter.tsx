"use client";

import { useCallback, useMemo, useState } from "react";
import { AiAssist } from "@/features/tools/ai-kit/AiAssist";
import { Checkbox, Field, Select } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { bytes } from "@/features/tools/kit/format";
import { explainCode, fixCode } from "./format-ai";
import { useAiTextBridge } from "./useAiTextBridge";
import { formatSql, minifySql, SQL_DIALECTS, type SqlCase, type SqlDialect, type SqlIndent } from "./sql";

const SAMPLE = `-- Top customers by revenue this year
select c.id, c.name, count(o.id) as orders, sum(o.total) as revenue
from customers c join orders o on o.customer_id = c.id
where o.created_at >= '2026-01-01' and o.status in ('paid','shipped')
group by c.id, c.name having sum(o.total) > 1000
order by revenue desc limit 10;
update customers set tier = 'gold' where id in (select customer_id from orders group by customer_id having count(*) > 20);`;

/** SQL beautifier with dialects, keyword case and indentation, plus a string-safe minifier. */
export default function SqlFormatter({ mode = "format" }: { mode?: string }) {
  const [minify, setMinify] = useState(mode === "minify");
  const [dialect, setDialect] = useState<SqlDialect>("sql");
  const [keywordCase, setKeywordCase] = useState<SqlCase>("upper");
  const [indent, setIndent] = useState<SqlIndent>("2");
  const [andAfter, setAndAfter] = useState(false);
  const [dense, setDense] = useState(false);

  const transform = useCallback(
    async (input: string) => {
      if (minify) {
        const output = minifySql(input);
        const saved = new TextEncoder().encode(input).length - new TextEncoder().encode(output).length;
        return { output, note: `Minified to one line${saved > 0 ? `, ${bytes(saved)} smaller` : ""}. Comments were removed (optimizer hints /*+ … */ are kept); text inside quotes is unchanged.` };
      }
      const output = await formatSql(input, { dialect, keywordCase, indent, logicalOperatorNewline: andAfter ? "after" : "before", denseOperators: dense });
      const statements = output.split(/;\s*\n/).filter((s) => s.trim()).length;
      return { output, note: `Formatted ${statements} statement${statements === 1 ? "" : "s"} as ${SQL_DIALECTS.find((d) => d.value === dialect)?.label}.` };
    },
    [minify, dialect, keywordCase, indent, andAfter, dense]
  );

  const { containerRef, getText, getError, replaceInput, track, toolKey, initialInput } = useAiTextBridge();
  const tracked = useMemo(() => track(transform), [track, transform]);
  const source = { lang: "sql" as const, getText: getText, getError: getError, dialect: SQL_DIALECTS.find((d) => d.value === dialect)?.label };

  return (
    <div ref={containerRef} className="w-full">
      <TextTransformTool
        key={toolKey}
        initialInput={initialInput}
        transform={tracked}
        sample={SAMPLE}
        inputLabel="SQL"
        outputLabel={minify ? "Minified SQL" : "Formatted SQL"}
        inputPlaceholder="Paste a query, e.g. select * from users where id = 1"
        outputFileName={minify ? "query.min.sql" : "query.sql"}
        outputMime="application/sql"
        acceptFile=".sql,text/plain"
        options={
          <>
            <SegmentedControl
              label="Mode"
              size="sm"
              value={minify ? "min" : "fmt"}
              onChange={(v) => setMinify(v === "min")}
              options={[
                { value: "fmt", label: "Format" },
                { value: "min", label: "Minify" },
              ]}
            />
            {!minify && (
              <>
                <Field label="Dialect" htmlFor="sql-dialect">
                  <Select id="sql-dialect" value={dialect} onChange={setDialect} options={SQL_DIALECTS.map((d) => ({ value: d.value, label: d.label }))} />
                </Field>
                <SegmentedControl
                  label="Keywords"
                  size="sm"
                  value={keywordCase}
                  onChange={setKeywordCase}
                  options={[
                    { value: "upper", label: "UPPER" },
                    { value: "lower", label: "lower" },
                    { value: "preserve", label: "As typed" },
                  ]}
                />
                <SegmentedControl
                  label="Indent"
                  size="sm"
                  value={indent}
                  onChange={setIndent}
                  options={[
                    { value: "2", label: "2 spaces" },
                    { value: "4", label: "4 spaces" },
                    { value: "tab", label: "Tabs" },
                  ]}
                />
                <div className="flex flex-col gap-1.5 pb-1">
                  <Checkbox id="sql-and-after" label="AND / OR at line end" checked={andAfter} onChange={setAndAfter} />
                  <Checkbox id="sql-dense" label="No spaces around operators" checked={dense} onChange={setDense} />
                </div>
              </>
            )}
            <AiAssist className="ml-auto self-end" title="AI for SQL" actions={[explainCode(source, { label: "Explain query" }), fixCode(source, replaceInput)]} />
          </>
        }
      />
    </div>
  );
}
