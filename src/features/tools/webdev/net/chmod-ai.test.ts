import { describe, expect, it } from "vitest";
import { runWithReply } from "@/features/tools/ai-kit/test-utils";
import { chmodAction } from "./chmod-ai";

describe("chmod action", () => {
  it("sends the target and description and parses the mode", async () => {
    const { value, body } = await runWithReply(chmodAction("dir", () => {}), JSON.stringify({ octal: "1777", explanation: "Sticky shared dir" }), "shared upload folder");
    expect(body.messages[1].content).toContain("directory");
    expect(body.messages[1].content).toContain("shared upload folder");
    expect(value.octal).toBe("1777");
    expect(value.symbolic).toBe("rwxrwxrwt");
    expect(value.warning).toBeTruthy();
  });
  it("accepts a private key mode without warning", async () => {
    const { value } = await runWithReply(chmodAction("file", () => {}), JSON.stringify({ octal: "0600" }), "ssh key");
    expect(value.mode).toBe(0o600);
    expect(value.warning).toBeUndefined();
  });
  it("rejects an out-of-range mode", async () => {
    await expect(runWithReply(chmodAction("file", () => {}), JSON.stringify({ octal: "889" }), "x")).rejects.toMatchObject({ kind: "format" });
  });
});
