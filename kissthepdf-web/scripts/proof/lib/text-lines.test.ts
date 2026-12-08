import { describe, expect, it } from "vitest";
import { itemsToText, median, round, wordCoverage, words } from "./text-lines";

const item = (str: string, x: number, y: number) => ({ str, transform: [1, 0, 0, 1, x, y] });

describe("itemsToText", () => {
  it("breaks lines when the baseline moves and joins items on one line with a space", () => {
    expect(itemsToText([item("Hello", 0, 700), item("world", 40, 700), item("Next line", 0, 680)])).toBe("Hello world\nNext line");
  });
  it("ignores marked-content markers and keeps existing spaces", () => {
    expect(itemsToText([{ type: "beginMarkedContent" }, item("A ", 0, 10), item("B", 10, 10)])).toBe("A B");
  });
});

describe("wordCoverage", () => {
  it("counts words with multiplicity, case-insensitively", () => {
    expect(wordCoverage("the cat the hat", "The cat")).toBe(0.5);
    expect(wordCoverage("", "anything")).toBe(1);
    expect(wordCoverage("a b", "b a")).toBe(1);
  });
  it("tokenises Unicode letters and digits", () => {
    expect(words("Café ₹14 lakh, 2024")).toEqual(["café", "14", "lakh", "2024"]);
  });
});

describe("median/round", () => {
  it("works for odd, even and empty", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(Number.isNaN(median([]))).toBe(true);
    expect(round(12.345, 2)).toBe(12.35);
  });
});
