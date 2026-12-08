// Copied from kissthepdf-web/src/features/tools/business/words/words.test.ts by scripts/sync-from-web.mjs (source sha256 8b8440911030).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { amountToWords, applyCase, groupDigits, integerToWords, numberToWords, ordinalSuffix, splitAmount, toOrdinalWords } from "./words";

describe("integerToWords", () => {
  it("handles small numbers", () => {
    expect(integerToWords(0)).toBe("zero");
    expect(integerToWords(7)).toBe("seven");
    expect(integerToWords(19)).toBe("nineteen");
    expect(integerToWords(42)).toBe("forty-two");
    expect(integerToWords(100)).toBe("one hundred");
    expect(integerToWords(105, { useAnd: true })).toBe("one hundred and five");
    expect(integerToWords(999)).toBe("nine hundred ninety-nine");
  });
  it("uses the international system", () => {
    expect(integerToWords(1000)).toBe("one thousand");
    expect(integerToWords(1_234_567)).toBe("one million two hundred thirty-four thousand five hundred sixty-seven");
    expect(integerToWords(1_000_000_001)).toBe("one billion one");
    expect(integerToWords(2005, { useAnd: true })).toBe("two thousand and five");
    expect(integerToWords("1000000000000")).toBe("one trillion");
  });
  it("uses the Indian system", () => {
    const o = { system: "indian" as const, hyphen: false };
    expect(integerToWords(100000, o)).toBe("one lakh");
    expect(integerToWords(125000, o)).toBe("one lakh twenty five thousand");
    expect(integerToWords(12_34_567, o)).toBe("twelve lakh thirty four thousand five hundred sixty seven");
    expect(integerToWords(1_00_00_000, o)).toBe("one crore");
    expect(integerToWords(99_99_99_999, o)).toBe("ninety nine crore ninety nine lakh ninety nine thousand nine hundred ninety nine");
    expect(integerToWords(BigInt("1000000000000"), o)).toBe("one lakh crore");
    expect(integerToWords(5_00_00_00_000, o)).toBe("five hundred crore");
  });
  it("handles negatives", () => {
    expect(integerToWords(-15)).toBe("minus fifteen");
  });
});

describe("ordinals", () => {
  it("converts cardinal words", () => {
    expect(toOrdinalWords("one")).toBe("first");
    expect(toOrdinalWords("twenty-two")).toBe("twenty-second");
    expect(toOrdinalWords("twelve")).toBe("twelfth");
    expect(toOrdinalWords("forty")).toBe("fortieth");
    expect(toOrdinalWords("one hundred")).toBe("one hundredth");
    expect(toOrdinalWords("one hundred three")).toBe("one hundred third");
  });
  it("adds numeric suffixes", () => {
    expect(ordinalSuffix(1)).toBe("1st");
    expect(ordinalSuffix(2)).toBe("2nd");
    expect(ordinalSuffix(3)).toBe("3rd");
    expect(ordinalSuffix(11)).toBe("11th");
    expect(ordinalSuffix(112)).toBe("112th");
    expect(ordinalSuffix(23)).toBe("23rd");
  });
});

describe("amountToWords", () => {
  it("writes Indian cheque amounts", () => {
    expect(amountToWords("125000", { currency: "INR", only: true })).toBe("Rupees One Lakh Twenty Five Thousand Only");
    expect(amountToWords("1,23,456.50", { currency: "INR", only: true })).toBe(
      "Rupees One Lakh Twenty Three Thousand Four Hundred Fifty Six and Fifty Paise Only"
    );
    expect(amountToWords("1.01", { currency: "INR" })).toBe("Rupee One and One Paisa");
    expect(amountToWords("25000000", { currency: "INR", case: "upper", only: true })).toBe("RUPEES TWO CRORE FIFTY LAKH ONLY");
  });
  it("writes international amounts", () => {
    expect(amountToWords("1234.56", { currency: "USD" })).toBe("One Thousand Two Hundred Thirty-Four Dollars and Fifty-Six Cents");
    expect(amountToWords("1234.56", { currency: "USD", fraction: true })).toBe("One Thousand Two Hundred Thirty-Four and 56/100 Dollars");
    expect(amountToWords("0.75", { currency: "GBP" })).toBe("Seventy-Five Pence");
    expect(amountToWords("1", { currency: "EUR" })).toBe("One Euro");
    expect(amountToWords("2500000", { currency: "INR", system: "international", hyphen: true })).toBe("Rupees Two Million Five Hundred Thousand");
  });
  it("rounds to the currency's minor unit", () => {
    expect(amountToWords("10.999", { currency: "USD" })).toBe("Eleven Dollars");
    expect(amountToWords("99.5", { currency: "JPY" })).toBe("One Hundred Yen");
    expect(splitAmount(BigInt(5), "125", 2)).toEqual([BigInt(5), BigInt(13)]);
  });
  it("rejects bad input", () => {
    expect(() => amountToWords("12abc")).toThrow();
    expect(() => amountToWords("")).toThrow();
  });
});

describe("numberToWords", () => {
  it("reads decimals digit by digit", () => {
    expect(numberToWords("3.14")).toBe("Three point one four");
  });
  it("makes ordinals", () => {
    expect(numberToWords("21", { ordinal: true })).toBe("Twenty-first");
    expect(() => numberToWords("2.5", { ordinal: true })).toThrow();
  });
});

describe("helpers", () => {
  it("title-cases with lower-case and", () => {
    expect(applyCase("one hundred and forty-two", "title")).toBe("One Hundred and Forty-Two");
  });
  it("groups digits", () => {
    expect(groupDigits(BigInt(1234567), "indian")).toBe("12,34,567");
    expect(groupDigits(BigInt(1234567), "international")).toBe("1,234,567");
    expect(groupDigits(BigInt(999), "indian")).toBe("999");
  });
});
