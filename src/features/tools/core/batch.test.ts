import { describe, expect, it } from "vitest";

import {
  BATCH_MAX_FILES,
  batchReducer,
  batchResultFrom,
  countByStatus,
  dedupeFileNames,
  describeSkipped,
  initialBatchState,
  overallProgress,
  queuedIds,
  safeEntryName,
  summarize,
  takeWithinLimit,
  type BatchAction,
  type BatchItem,
  type BatchState,
} from "./batch";

type S = BatchState<string, string>;
type A = BatchAction<string, string>;

function play(state: S, ...actions: A[]): S {
  return actions.reduce<S>((s, a) => batchReducer(s, a), state);
}

function statuses(state: S) {
  return state.items.map((i) => i.status);
}

function item(status: BatchItem<string, string>["status"], progress?: { current: number; total: number }) {
  return { id: 0, input: "x", status, progress } as BatchItem<string, string>;
}

describe("batchReducer", () => {
  it("queues the initial files with unique ids in order", () => {
    const s = initialBatchState<string, string>(["a", "b", "c"]);
    expect(s.phase).toBe("setup");
    expect(s.items.map((i) => [i.id, i.input, i.status])).toEqual([
      [1, "a", "queued"],
      [2, "b", "queued"],
      [3, "c", "queued"],
    ]);
  });

  it("never reuses an id after a removal", () => {
    const s = play(initialBatchState<string, string>(["a", "b"]), { type: "remove", id: 2 }, { type: "add", inputs: ["c"] });
    expect(s.items.map((i) => i.id)).toEqual([1, 3]);
  });

  it("caps the queue at the batch limit", () => {
    const many = Array.from({ length: BATCH_MAX_FILES + 5 }, (_, i) => `f${i}`);
    const s = play(initialBatchState<string, string>(many), { type: "add", inputs: ["late"] });
    expect(s.items).toHaveLength(BATCH_MAX_FILES);
    expect(s.items.some((i) => i.input === "late")).toBe(false);
  });

  it("runs files one by one and records each outcome", () => {
    let s = play(initialBatchState<string, string>(["a", "b", "c"]), { type: "start" });
    expect(s.phase).toBe("running");

    s = play(s, { type: "begin", id: 1 });
    expect(statuses(s)).toEqual(["working", "queued", "queued"]);

    s = play(s, { type: "progress", id: 1, current: 2, total: 4 });
    expect(s.items[0].progress).toEqual({ current: 2, total: 4 });

    s = play(s, { type: "succeed", id: 1, output: "A" }, { type: "begin", id: 2 }, { type: "fail", id: 2, reason: "locked" });
    expect(statuses(s)).toEqual(["done", "failed", "queued"]);
    expect(s.items[0].output).toBe("A");
    expect(s.items[0].progress).toBeUndefined();
    expect(s.items[1].reason).toBe("locked");

    s = play(s, { type: "begin", id: 3 }, { type: "succeed", id: 3, output: "C" }, { type: "finish" });
    expect(s.phase).toBe("finished");
    expect(statuses(s)).toEqual(["done", "failed", "done"]);
  });

  it("refuses to start a second file while one is working", () => {
    const s = play(initialBatchState<string, string>(["a", "b"]), { type: "start" }, { type: "begin", id: 1 }, { type: "begin", id: 2 });
    expect(statuses(s)).toEqual(["working", "queued"]);
  });

  it("a failure does not stop the files after it", () => {
    const s = play(
      initialBatchState<string, string>(["a", "b"]),
      { type: "start" },
      { type: "begin", id: 1 },
      { type: "fail", id: 1, reason: "corrupt" },
      { type: "begin", id: 2 },
      { type: "succeed", id: 2, output: "B" },
      { type: "finish" }
    );
    expect(statuses(s)).toEqual(["failed", "done"]);
  });

  it("cancel lets the current file finish and marks the rest cancelled", () => {
    let s = play(initialBatchState<string, string>(["a", "b", "c"]), { type: "start" }, { type: "begin", id: 1 }, { type: "requestStop" });
    expect(s.stopRequested).toBe(true);
    // The file in flight still completes and keeps its result.
    s = play(s, { type: "succeed", id: 1, output: "A" }, { type: "finish" });
    expect(statuses(s)).toEqual(["done", "cancelled", "cancelled"]);
    expect(s.items[0].output).toBe("A");
    expect(s.stopRequested).toBe(false);
  });

  it("a file torn down mid-run ends cancelled, not done", () => {
    const s = play(initialBatchState<string, string>(["a"]), { type: "start" }, { type: "begin", id: 1 }, { type: "finish" });
    expect(statuses(s)).toEqual(["cancelled"]);
    expect(s.items[0].output).toBeUndefined();
  });

  it("files that fail to open during setup stay failed and are skipped by the run", () => {
    let s = play(initialBatchState<string, string>(["bad", "good"]), { type: "fail", id: 1, reason: "not a PDF" });
    expect(statuses(s)).toEqual(["failed", "queued"]);
    expect(queuedIds(s.items)).toEqual([2]);
    s = play(s, { type: "start" }, { type: "begin", id: 1 });
    expect(statuses(s)).toEqual(["failed", "queued"]);
  });

  it("does not start with nothing queued", () => {
    const s = play(initialBatchState<string, string>(["bad"]), { type: "fail", id: 1, reason: "x" }, { type: "start" });
    expect(s.phase).toBe("setup");
  });

  it("ignores late and out-of-phase actions", () => {
    const done = play(
      initialBatchState<string, string>(["a"]),
      { type: "start" },
      { type: "begin", id: 1 },
      { type: "succeed", id: 1, output: "A" },
      { type: "finish" }
    );
    const after = play(
      done,
      { type: "progress", id: 1, current: 1, total: 2 },
      { type: "fail", id: 1, reason: "late" },
      { type: "succeed", id: 1, output: "other" },
      { type: "add", inputs: ["b"] },
      { type: "remove", id: 1 },
      { type: "start" },
      { type: "requestStop" },
      { type: "finish" }
    );
    expect(after).toBe(done);
  });

  it("cannot add or remove files while running", () => {
    const running = play(initialBatchState<string, string>(["a", "b"]), { type: "start" });
    expect(play(running, { type: "add", inputs: ["c"] }, { type: "remove", id: 2 })).toBe(running);
  });

  it("a finished file can't be overwritten by a second result", () => {
    const s = play(
      initialBatchState<string, string>(["a"]),
      { type: "start" },
      { type: "begin", id: 1 },
      { type: "succeed", id: 1, output: "first" },
      { type: "succeed", id: 1, output: "second" },
      { type: "fail", id: 1, reason: "late" }
    );
    expect(s.items[0]).toMatchObject({ status: "done", output: "first" });
    expect(s.items[0].reason).toBeUndefined();
  });
});

describe("countByStatus / summarize", () => {
  it("counts each status", () => {
    const counts = countByStatus([item("done"), item("done"), item("failed"), item("cancelled"), item("queued"), item("working")]);
    expect(counts).toEqual({ total: 6, queued: 1, working: 1, done: 2, failed: 1, cancelled: 1 });
  });

  it("writes the end-of-batch line", () => {
    expect(summarize({ total: 7, queued: 0, working: 0, done: 5, failed: 1, cancelled: 1 })).toBe(
      "5 of 7 files done · 1 failed · 1 cancelled"
    );
    expect(summarize({ total: 1, queued: 0, working: 0, done: 1, failed: 0, cancelled: 0 })).toBe("1 of 1 file done");
  });
});

describe("overallProgress", () => {
  it("is zero for an empty or untouched queue", () => {
    expect(overallProgress([])).toEqual({ settled: 0, total: 0, fraction: 0, percent: 0 });
    expect(overallProgress([item("queued"), item("queued")]).percent).toBe(0);
  });

  it("counts done, failed and cancelled files as settled", () => {
    const p = overallProgress([item("done"), item("failed"), item("cancelled"), item("queued")]);
    expect(p.settled).toBe(3);
    expect(p.fraction).toBeCloseTo(0.75);
    expect(p.percent).toBe(75);
  });

  it("adds the current file's own progress", () => {
    const p = overallProgress([item("done"), item("working", { current: 5, total: 10 }), item("queued"), item("queued")]);
    expect(p.fraction).toBeCloseTo(0.375);
    expect(p.percent).toBe(37);
  });

  it("treats a working file with no progress report as not started", () => {
    expect(overallProgress([item("working"), item("queued")]).fraction).toBe(0);
    expect(overallProgress([item("working", { current: 3, total: 0 }), item("queued")]).fraction).toBe(0);
  });

  it("clamps nonsense progress to the file's own share", () => {
    expect(overallProgress([item("working", { current: 50, total: 10 }), item("queued")]).fraction).toBeCloseTo(0.5);
    expect(overallProgress([item("working", { current: -4, total: 10 }), item("queued")]).fraction).toBe(0);
    expect(overallProgress([item("working", { current: NaN, total: 10 }), item("queued")]).fraction).toBe(0);
  });

  it("only reads 100% once every file is settled", () => {
    expect(overallProgress([item("working", { current: 10, total: 10 })]).percent).toBe(99);
    expect(overallProgress([item("done")]).percent).toBe(100);
  });
});

describe("takeWithinLimit", () => {
  it("accepts everything when there is room", () => {
    expect(takeWithinLimit(2, ["a", "b"], 10)).toEqual({ accepted: ["a", "b"], overflow: 0 });
  });

  it("reports what didn't fit", () => {
    expect(takeWithinLimit(8, ["a", "b", "c", "d"], 10)).toEqual({ accepted: ["a", "b"], overflow: 2 });
    expect(takeWithinLimit(12, ["a"], 10)).toEqual({ accepted: [], overflow: 1 });
  });
});

describe("dedupeFileNames", () => {
  it("leaves distinct names alone", () => {
    expect(dedupeFileNames(["a.pdf", "b.pdf"])).toEqual(["a.pdf", "b.pdf"]);
  });

  it("numbers repeats before the extension, keeping order", () => {
    expect(dedupeFileNames(["a.pdf", "a.pdf", "b.pdf", "a.pdf"])).toEqual(["a.pdf", "a (2).pdf", "b.pdf", "a (3).pdf"]);
  });

  it("never produces two equal names, even against a name that already looks numbered", () => {
    const out = dedupeFileNames(["a.pdf", "a.pdf", "a (2).pdf", "a (2).pdf"]);
    expect(out).toEqual(["a.pdf", "a (3).pdf", "a (2).pdf", "a (2) (2).pdf"]);
    expect(new Set(out.map((n) => n.toLowerCase())).size).toBe(out.length);
  });

  it("treats names that differ only by case as the same file", () => {
    expect(dedupeFileNames(["Report.pdf", "report.PDF"])).toEqual(["Report.pdf", "report (2).PDF"]);
  });

  it("handles names without an extension and dotfiles", () => {
    expect(dedupeFileNames(["notes", "notes", ".env", ".env"])).toEqual(["notes", "notes (2)", ".env", ".env (2)"]);
  });

  it("keeps entries flat: no folders inside the archive", () => {
    expect(dedupeFileNames(["x/a.pdf", "x\\a.pdf"])).toEqual(["x-a.pdf", "x-a (2).pdf"]);
  });

  it("stays unique across a large batch of identical names", () => {
    const out = dedupeFileNames(Array.from({ length: 200 }, () => "scan-compressed.pdf"));
    expect(new Set(out).size).toBe(200);
    expect(out[199]).toBe("scan-compressed (200).pdf");
  });
});

describe("safeEntryName", () => {
  it("falls back to a usable name", () => {
    expect(safeEntryName("")).toBe("file");
    expect(safeEntryName("  ")).toBe("file");
    expect(safeEntryName("..")).toBe("file");
  });

  it("strips path separators and control characters", () => {
    expect(safeEntryName("../../etc/passwd")).toBe("..-..-etc-passwd");
    expect(safeEntryName("a\u0000b\n.pdf")).toBe("ab.pdf");
  });
});

describe("batchResultFrom", () => {
  const data = new Uint8Array([1, 2, 3]);

  it("takes a file output as the result", () => {
    expect(batchResultFrom({ kind: "file", data, fileName: "a-rotated.pdf", title: "PDF rotated", summary: "3 pages." })).toEqual({
      ok: true,
      data,
      fileName: "a-rotated.pdf",
      mimeType: undefined,
      note: "PDF rotated · 3 pages.",
    });
    expect(batchResultFrom({ kind: "file", data, fileName: "a.pdf" })).toMatchObject({ ok: true, note: undefined });
  });

  it("takes a report's download as the result", () => {
    const r = batchResultFrom({
      kind: "report",
      title: "PDF protected",
      content: null,
      download: { data, fileName: "a-protected.pdf" },
    });
    expect(r).toMatchObject({ ok: true, data, fileName: "a-protected.pdf", note: "PDF protected" });
  });

  it("fails a report with nothing to download", () => {
    const r = batchResultFrom({ kind: "report", title: "Links", content: null });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toMatch(/report instead of a file/);
  });

  it("fails a multi-file output instead of keeping part of it", () => {
    const r = batchResultFrom({ kind: "files", files: [{ fileName: "p1.pdf", data }], zipName: "x.zip" });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toMatch(/several files/);
  });
});

describe("describeSkipped", () => {
  it("says nothing when everything was added", () => {
    expect(describeSkipped([], [], 0)).toBeNull();
  });

  it("names what was left out and why", () => {
    expect(describeSkipped(["a.png"], [], 0)).toBe('"a.png" isn\'t a PDF, so it was left out.');
    expect(describeSkipped(["a.png", "b.txt", "c.doc", "d.gif", "e.gif"], [], 0)).toBe(
      '5 files aren\'t PDFs, so they were left out: "a.png", "b.txt", "c.doc" and 2 more.'
    );
    expect(describeSkipped([], ["Photos"], 0)).toBe('No PDFs were found in the folder "Photos".');
  });

  it("reports files beyond the limit", () => {
    expect(describeSkipped([], [], 1, 200)).toMatch(/up to 200 files, so 1 file was left out/);
    expect(describeSkipped(["x.png"], ["Empty"], 12, 200)).toMatch(/x\.png.*Empty.*12 files were left out/);
  });
});
