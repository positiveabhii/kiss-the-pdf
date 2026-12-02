import { readFileSync, writeFileSync } from "node:fs";
import { it } from "vitest";
import { computeTotals, createDoc, sampleDoc } from "./model";
import { renderDocument } from "./pdf";
const fonts = { regular: readFileSync("public/fonts/NotoSans-Regular.ttf"), bold: readFileSync("public/fonts/NotoSans-Bold.ttf") };
it("dump", async () => {
  for (const [kind, tpl, cur] of [["invoice","classic","INR"],["invoice","modern","USD"],["quotation","minimal","GBP"],["receipt","classic","INR"],["packing-slip","modern","INR"],["expense-report","classic","USD"],["timesheet","minimal","INR"]] as const) {
    const d = { ...sampleDoc(createDoc(kind, { currency: cur, today: "2026-12-02" })), template: tpl };
    if (kind === "receipt") d.amountPaid = computeTotals(d).total;
    const r = await renderDocument(d, computeTotals(d), fonts);
    writeFileSync("/private/tmp/claude-501/-Users-abhijain-Desktop-kiss-the-pdf/1b7a6081-54b2-4072-b4ab-bcdbad92068f/scratchpad/pdf/" + kind + "-" + tpl + ".pdf", r.bytes);
  }
});
