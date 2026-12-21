import { describe, expect, it } from "vitest";

import { embedUrl, loadNotes, loadResume, nearestRate, notesMarkdown, parseYouTube, parseYtTime, readYtMessage, saveNotes, ytCommand } from "./youtube";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
};

describe("parseYouTube", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ", 0],
    ["youtube.com/watch?v=dQw4w9WgXcQ&t=1m30s", "dQw4w9WgXcQ", 90],
    ["https://youtu.be/dQw4w9WgXcQ?t=42", "dQw4w9WgXcQ", 42],
    ["https://m.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123", "dQw4w9WgXcQ", 0],
    ["https://www.youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ", 0],
    ["https://www.youtube.com/live/dQw4w9WgXcQ?si=abc", "dQw4w9WgXcQ", 0],
    ["https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=5", "dQw4w9WgXcQ", 5],
    ["https://music.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ", 0],
    ["dQw4w9WgXcQ", "dQw4w9WgXcQ", 0],
  ])("%s", (url, id, start) => {
    expect(parseYouTube(url)).toEqual({ id, start });
  });

  it.each(["", "hello", "https://vimeo.com/123", "https://youtube.com/watch?v=short", "https://evil.com/watch?v=dQw4w9WgXcQ", "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ"])(
    "rejects %s",
    (url) => expect(parseYouTube(url)).toBeNull()
  );
});

describe("time and rates", () => {
  it("parses t= forms", () => {
    expect(parseYtTime("1h2m3s")).toBe(3723);
    expect(parseYtTime("75")).toBe(75);
    expect(parseYtTime("2m")).toBe(120);
    expect(parseYtTime("nope")).toBe(0);
  });
  it("snaps to an offered speed", () => {
    expect(nearestRate(3, [0.25, 0.5, 1, 1.5, 2])).toBe(2);
    expect(nearestRate(1.3, undefined)).toBe(1.25);
  });
});

describe("embed and messages", () => {
  it("builds a privacy-enhanced embed URL", () => {
    const u = new URL(embedUrl({ id: "dQw4w9WgXcQ", start: 30 }, "https://www.kissthepdf.space"));
    expect(u.origin).toBe("https://www.youtube-nocookie.com");
    expect(u.pathname).toBe("/embed/dQw4w9WgXcQ");
    expect(u.searchParams.get("enablejsapi")).toBe("1");
    expect(u.searchParams.get("origin")).toBe("https://www.kissthepdf.space");
    expect(u.searchParams.get("start")).toBe("30");
  });
  it("reads player messages", () => {
    expect(readYtMessage('{"event":"onReady"}')).toEqual({ kind: "ready" });
    expect(readYtMessage(JSON.stringify({ event: "infoDelivery", info: { currentTime: 3 } }))).toEqual({ kind: "info", info: { currentTime: 3 } });
    expect(readYtMessage('{"event":"onStateChange","info":1}')).toEqual({ kind: "state", state: 1 });
    expect(readYtMessage('{"event":"onError","info":150}')).toEqual({ kind: "error", code: 150 });
    expect(readYtMessage("not json")).toBeNull();
    expect(readYtMessage({ event: "other" })).toBeNull();
  });
  it("writes commands", () => {
    expect(JSON.parse(ytCommand("seekTo", [10, true]))).toEqual({ event: "command", func: "seekTo", args: [10, true], id: 1, channel: "widget" });
  });
});

describe("notes and resume", () => {
  it("round-trips notes and exports markdown sorted with links", () => {
    const s = mem();
    saveNotes("dQw4w9WgXcQ", [{ t: 90, text: "b" }, { t: 5, text: "a" }], s);
    const notes = loadNotes("dQw4w9WgXcQ", s);
    expect(notes).toHaveLength(2);
    const md = notesMarkdown("Talk", "dQw4w9WgXcQ", notes);
    expect(md.indexOf("[0:05]")).toBeLessThan(md.indexOf("[1:30]"));
    expect(md).toContain("&t=90s) b");
    saveNotes("dQw4w9WgXcQ", [], s);
    expect(loadNotes("dQw4w9WgXcQ", s)).toEqual([]);
  });
  it("offers resume only away from the ends", () => {
    const s = mem();
    s.setItem("kp-yt-pos:x", "10");
    expect(loadResume("x", 600, s)).toBeNull();
    s.setItem("kp-yt-pos:x", "300");
    expect(loadResume("x", 600, s)).toBe(300);
    s.setItem("kp-yt-pos:x", "590");
    expect(loadResume("x", 600, s)).toBeNull();
  });
});
