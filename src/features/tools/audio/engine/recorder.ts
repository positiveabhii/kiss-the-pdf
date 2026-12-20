/**
 * Microphone capture as raw float PCM (no lossy compression on the way in).
 * Uses an AudioWorklet served from this site (/audio/recorder-worklet.js),
 * falling back to a ScriptProcessor where AudioWorklet is missing. The
 * recording lives in memory only.
 */
export interface RecorderOptions {
  deviceId?: string;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  autoGainControl: boolean;
}

export interface Recording {
  channels: Float32Array[];
  sampleRate: number;
}

export class MicRecorder {
  private stream: MediaStream | null = null;
  private node: AudioNode | null = null;
  private src: MediaStreamAudioSourceNode | null = null;
  private chunks: Float32Array[][] = [];
  private paused = false;
  private analyser: AnalyserNode | null = null;
  frames = 0;
  label = "";

  constructor(readonly ctx: AudioContext) {}

  static async devices(): Promise<MediaDeviceInfo[]> {
    if (!navigator.mediaDevices?.enumerateDevices) return [];
    return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
  }

  async start(o: RecorderOptions): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser can't record from a microphone here. It needs a secure (https) page and a recent browser.");
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: o.deviceId ? { exact: o.deviceId } : undefined, noiseSuppression: o.noiseSuppression, echoCancellation: o.echoCancellation, autoGainControl: o.autoGainControl, channelCount: { ideal: 2 } },
      });
    } catch (e) {
      const name = e instanceof Error ? e.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") throw new Error("Microphone access was blocked. Allow the microphone for this site in the browser's address bar or settings, then press Record again.");
      if (name === "NotFoundError" || name === "OverconstrainedError") throw new Error("No microphone was found. Plug one in or pick another input.");
      if (name === "NotReadableError") throw new Error("The microphone is busy in another app. Close the other app and try again.");
      throw e;
    }
    this.label = this.stream.getAudioTracks()[0]?.label ?? "Microphone";
    if (this.ctx.state !== "running") await this.ctx.resume();
    this.src = this.ctx.createMediaStreamSource(this.stream);
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 2048;
    this.src.connect(this.analyser);
    const push = (data: Float32Array[]) => {
      if (this.paused) return;
      this.chunks.push(data);
      this.frames += data[0]?.length ?? 0;
    };
    try {
      if (!this.ctx.audioWorklet) throw new Error("no worklet");
      await this.ctx.audioWorklet.addModule("/audio/recorder-worklet.js");
      const w = new AudioWorkletNode(this.ctx, "kp-recorder", { numberOfInputs: 1, numberOfOutputs: 0 });
      w.port.onmessage = (e: MessageEvent<Float32Array[]>) => push(e.data);
      this.src.connect(w);
      this.node = w;
    } catch {
      const sp = this.ctx.createScriptProcessor(4096, 2, 2);
      sp.onaudioprocess = (e) => push(Array.from({ length: e.inputBuffer.numberOfChannels }, (_, i) => new Float32Array(e.inputBuffer.getChannelData(i))));
      const mute = this.ctx.createGain();
      mute.gain.value = 0;
      this.src.connect(sp);
      sp.connect(mute);
      mute.connect(this.ctx.destination);
      this.node = sp;
    }
  }

  pause(p: boolean) {
    this.paused = p;
  }

  isPaused() {
    return this.paused;
  }

  seconds(): number {
    return this.frames / this.ctx.sampleRate;
  }

  level(): number {
    if (!this.analyser) return 0;
    const b = new Float32Array(this.analyser.fftSize);
    this.analyser.getFloatTimeDomainData(b);
    let p = 0;
    for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i]));
    return p;
  }

  /** Stops capture and returns the recording (mono stays mono; identical channels are folded to mono). */
  stop(): Recording {
    if (this.node instanceof AudioWorkletNode) this.node.port.postMessage("stop");
    this.node?.disconnect();
    this.src?.disconnect();
    this.stream?.getTracks().forEach((t) => t.stop());
    const nCh = Math.max(1, ...this.chunks.map((c) => c.length));
    const out = Array.from({ length: nCh }, () => new Float32Array(this.frames));
    let pos = 0;
    for (const c of this.chunks) {
      for (let ch = 0; ch < nCh; ch++) out[ch].set(c[Math.min(ch, c.length - 1)], pos);
      pos += c[0].length;
    }
    this.chunks = [];
    let channels = out;
    if (nCh === 2) {
      let same = true;
      for (let i = 0; i < out[0].length && same; i += 97) if (Math.abs(out[0][i] - out[1][i]) > 1e-6) same = false;
      if (same) channels = [out[0]];
    }
    return { channels, sampleRate: this.ctx.sampleRate };
  }
}
