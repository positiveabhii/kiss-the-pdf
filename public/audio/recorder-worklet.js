// KissThePDF voice recorder capture (AudioWorklet). Copies each 128-frame block of the
// microphone input to the page as planar Float32 arrays. Nothing leaves the browser.
class KpRecorder extends AudioWorkletProcessor {
  constructor() {
    super();
    this.on = true;
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.on = false;
    };
  }
  process(inputs) {
    const input = inputs[0];
    if (input && input.length) this.port.postMessage(input.map((c) => c.slice(0)));
    return this.on;
  }
}
registerProcessor("kp-recorder", KpRecorder);
