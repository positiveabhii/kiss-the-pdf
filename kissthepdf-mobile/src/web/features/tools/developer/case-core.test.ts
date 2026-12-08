// Copied from kissthepdf-web/src/features/tools/developer/case-core.test.ts by scripts/sync-from-web.mjs (source sha256 2993bc8dd64f).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { describe, expect, it } from "vitest";
import { alternatingCase, convertCase, inverseCase, sentenceCase, splitWords, titleCase } from "./case-core";

describe("splitWords", () => {
  it("splits camel and acronym boundaries", () => {
    expect(splitWords("XMLHttpRequest")).toEqual(["XML", "Http", "Request"]);
    expect(splitWords("userID2fa")).toEqual(["user", "ID2fa"]);
    expect(splitWords("getHTTPResponseCode")).toEqual(["get", "HTTP", "Response", "Code"]);
  });
  it("splits mixed separators and keeps unicode letters", () => {
    expect(splitWords("snake_and-kebab mixed")).toEqual(["snake", "and", "kebab", "mixed"]);
    expect(splitWords("crème brûlée_recipe")).toEqual(["crème", "brûlée", "recipe"]);
    expect(splitWords("don't stop")).toEqual(["dont", "stop"]);
  });
  it("returns nothing for punctuation only", () => {
    expect(splitWords("--- !!")).toEqual([]);
  });
});

describe("programmer cases", () => {
  const src = "XMLHttpRequest handler";
  it.each([
    ["camel", "xmlHttpRequestHandler"],
    ["pascal", "XmlHttpRequestHandler"],
    ["snake", "xml_http_request_handler"],
    ["kebab", "xml-http-request-handler"],
    ["constant", "XML_HTTP_REQUEST_HANDLER"],
    ["dot", "xml.http.request.handler"],
    ["path", "xml/http/request/handler"],
    ["train", "Xml-Http-Request-Handler"],
  ] as const)("%s", (id, expected) => {
    expect(convertCase(src, id)).toBe(expected);
  });
  it("converts per line or as one identifier", () => {
    expect(convertCase("first name\nlast name", "snake")).toBe("first_name\nlast_name");
    expect(convertCase("first name\nlast name", "snake", false)).toBe("first_name_last_name");
  });
  it("handles digits", () => {
    expect(convertCase("base64Encode", "snake")).toBe("base64_encode");
    expect(convertCase("user_id_2fa", "camel")).toBe("userId2fa");
  });
});

describe("titleCase", () => {
  it("keeps small words lowercase except first and last", () => {
    expect(titleCase("the quick brown fox jumps over the lazy dog")).toBe("The Quick Brown Fox Jumps Over the Lazy Dog");
    expect(titleCase("what are you looking for")).toBe("What Are You Looking For");
  });
  it("capitalises after a colon", () => {
    expect(titleCase("a tale of two cities: the sequel")).toBe("A Tale of Two Cities: The Sequel");
  });
  it("keeps acronyms, brand casing and URLs", () => {
    expect(titleCase("how NASA uses iPhone apps on example.com")).toBe("How NASA Uses iPhone Apps on example.com");
  });
  it("handles hyphenated words", () => {
    expect(titleCase("a step-by-step guide to self-hosting")).toBe("A Step-by-Step Guide to Self-Hosting");
  });
  it("lowercases all-caps input first", () => {
    expect(titleCase("THE WIND IN THE WILLOWS")).toBe("The Wind in the Willows");
  });
});

describe("sentenceCase", () => {
  it("capitalises sentence starts and I", () => {
    expect(sentenceCase("HELLO WORLD. this is great! i think so")).toBe("Hello world. This is great! I think so");
  });
  it("keeps acronyms in mixed input", () => {
    expect(sentenceCase("The NASA Report Is Out")).toBe("The NASA report is out");
  });
});

describe("alternating and inverse", () => {
  it("alternates letters only", () => {
    expect(alternatingCase("hello world")).toBe("hElLo WoRlD");
  });
  it("swaps case", () => {
    expect(inverseCase("Hello World 123")).toBe("hELLO wORLD 123");
  });
  it("upper/lower", () => {
    expect(convertCase("Straße", "upper")).toBe("STRASSE");
    expect(convertCase("ÉCOLE", "lower")).toBe("école");
  });
});

describe("titleCase compounds", () => {
  it("capitalises a small word that starts a compound", () => {
    expect(titleCase("an up-to-date guide")).toBe("An Up-to-Date Guide");
  });
});
