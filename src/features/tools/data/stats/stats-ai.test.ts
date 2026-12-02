import { describe, expect, it } from "vitest";
import { runWithReply } from "../../ai-kit/test-utils";
import { interpretSdAction, interpretStatsAction, RAW_LIMIT } from "./stats-ai";
import { summarize } from "./stats-core";

describe("interpret statistics", () => {
  it("sends the computed statistics and context", async () => {
    const values = [72, 85, 90, 66, 85];
    const { value, body } = await runWithReply(interpretStatsAction(summarize(values), values), "Scores cluster around 80.", "exam scores");
    const sent = body.messages[1].content;
    expect(value).toBe("Scores cluster around 80.");
    expect(sent).toContain("The numbers are: exam scores");
    expect(sent).toContain("mean = 79.6");
    expect(sent).toContain("72, 85, 90, 66, 85");
  });
  it("leaves long lists out and sends only the summary", async () => {
    const values = Array.from({ length: RAW_LIMIT + 1 }, (_, i) => i * 1.5);
    const { body } = await runWithReply(interpretStatsAction(summarize(values), values), "ok");
    expect(body.messages[1].content).not.toContain('label="Values"');
  });
  it("needs numbers", async () => {
    await expect(runWithReply(interpretStatsAction(null, []), "x")).rejects.toThrow(/Enter some numbers/);
  });
  it("interprets a standard deviation", async () => {
    const { body } = await runWithReply(interpretSdAction({ n: 8, mean: 6, sd: 1.85, variance: 3.43, kind: "sample", min: 3, max: 9 }, [4, 8, 6, 5, 3, 7, 9, 6]), "ok");
    expect(body.messages[1].content).toContain("standard deviation = 1.85");
    await expect(runWithReply(interpretSdAction(null, []), "x")).rejects.toThrow(/two numbers/);
  });
});
