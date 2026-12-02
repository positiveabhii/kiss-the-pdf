import { describe, expect, it } from "vitest";
import { comboLabel, jsCondition, keyLabel, locationName, logLine, logText, type KeyInfo } from "./keyboard-core";

const ev = (over: Partial<KeyInfo>): KeyInfo => ({
  type: "keydown", key: "a", code: "KeyA", keyCode: 65, which: 65, charCode: 0, location: 0,
  ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, repeat: false, isComposing: false, time: 0, ...over,
});

describe("keyboard helpers", () => {
  it("names locations", () => {
    expect(locationName(0)).toBe("Standard");
    expect(locationName(2)).toBe("Right");
    expect(locationName(3)).toBe("Numpad");
    expect(locationName(9)).toBe("Unknown (9)");
  });
  it("labels keys", () => {
    expect(keyLabel(" ")).toBe("Space");
    expect(keyLabel("Enter")).toBe("Enter");
  });
  it("builds combos", () => {
    expect(comboLabel(ev({ key: "k", ctrlKey: true, shiftKey: true }))).toBe("Ctrl + Shift + K");
    expect(comboLabel(ev({ key: "s", metaKey: true }), true)).toBe("Cmd + S");
    expect(comboLabel(ev({ key: "Shift", shiftKey: true }))).toBe("Shift");
    expect(comboLabel(ev({ key: " " }))).toBe("Space");
  });
  it("writes a JavaScript condition", () => {
    expect(jsCondition(ev({ key: "s", ctrlKey: true }))).toBe('event.ctrlKey && event.key === "s"');
    expect(jsCondition(ev({ key: "Enter", shiftKey: true }))).toBe('event.shiftKey && event.key === "Enter"');
    expect(jsCondition(ev({ key: "A", shiftKey: true }))).toBe('event.key === "A"');
    expect(jsCondition(ev({ key: "Control", ctrlKey: true }))).toBe('event.key === "Control"');
  });
  it("formats log lines", () => {
    expect(logLine(ev({ key: "Shift", code: "ShiftRight", keyCode: 16, location: 2, shiftKey: true }))).toBe('keydown   "Shift"        ShiftRight       16    Right     Shift');
    expect(logText([ev({})]).split("\n")).toHaveLength(2);
  });
});
