/**
 * Transfer speed and time left, from progress samples over a sliding window
 * (a few seconds) so the numbers react to changes without jumping around.
 * Pure, no DOM.
 */
export class RateMeter {
  private samples: { t: number; done: number }[] = [];

  constructor(private readonly windowMs = 4000) {}

  add(t: number, done: number) {
    const last = this.samples[this.samples.length - 1];
    if (last && done < last.done) this.samples = [];
    this.samples.push({ t, done });
    while (this.samples.length > 2 && t - this.samples[1].t >= this.windowMs) this.samples.shift();
  }

  /** Bytes per second, or null until there are at least 0.5 s of samples. */
  rate(): number | null {
    const a = this.samples[0];
    const b = this.samples[this.samples.length - 1];
    if (!a || !b || b.t - a.t < 500) return null;
    return ((b.done - a.done) * 1000) / (b.t - a.t);
  }

  /** Seconds left for `total` bytes, or null when unknown. */
  eta(total: number): number | null {
    const r = this.rate();
    const b = this.samples[this.samples.length - 1];
    if (r === null || !b || r <= 0) return null;
    return Math.max(0, (total - b.done) / r);
  }
}
