/// <reference lib="webworker" />
import { runRegexJob, type RegexJob } from "./regex-core";
import { UiError } from "./ui-error";

/** Runs regex jobs off the main thread so a runaway pattern can be killed. */
self.addEventListener("message", (e: MessageEvent<{ id: number; job: RegexJob }>) => {
  const { id, job } = e.data;
  try {
    self.postMessage({ id, ok: true, result: runRegexJob(job) });
  } catch (err) {
    const { source, vars } = err instanceof UiError ? err : { source: undefined, vars: undefined };
    self.postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err), source, vars });
  }
});
