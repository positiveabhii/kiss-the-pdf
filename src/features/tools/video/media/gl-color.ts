"use client";

/**
 * Applies a colour matrix (engine/color.ts) to a picture with WebGL, for the
 * preview and the export alike. One small reusable canvas; the result is
 * drawn straight onto the 2D compositing canvas.
 */

import type { ColorMatrix } from "../engine/color";

const VS = `attribute vec2 p;uniform vec4 r;varying vec2 v;void main(){vec2 t=p*0.5+0.5;v=vec2(mix(r.x,r.z,t.x),mix(r.w,r.y,t.y));gl_Position=vec4(p,0.0,1.0);}`;
const FS = `precision mediump float;uniform sampler2D s;uniform mat4 m;uniform vec4 o;varying vec2 v;void main(){vec4 c=texture2D(s,v);gl_FragColor=clamp(m*c+o,0.0,1.0);}`;

type Canvas = HTMLCanvasElement | OffscreenCanvas;
type Gl = WebGLRenderingContext;

export class ColorPass {
  readonly canvas: Canvas;
  private gl: Gl;
  private prog: WebGLProgram;
  private tex: WebGLTexture;
  private uR: WebGLUniformLocation | null;
  private uM: WebGLUniformLocation | null;
  private uO: WebGLUniformLocation | null;

  private constructor(canvas: Canvas, gl: Gl) {
    this.canvas = canvas;
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("colour shader failed");
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.prog = prog;
    this.tex = tex;
    this.uR = gl.getUniformLocation(prog, "r");
    this.uM = gl.getUniformLocation(prog, "m");
    this.uO = gl.getUniformLocation(prog, "o");
  }

  /** Null when WebGL isn't available (the caller falls back to CSS filters). */
  static create(): ColorPass | null {
    try {
      const canvas: Canvas = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(16, 16) : document.createElement("canvas");
      const gl = (canvas.getContext("webgl", { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }) as Gl | null) ?? null;
      if (!gl) return null;
      return new ColorPass(canvas, gl);
    } catch {
      return null;
    }
  }

  /**
   * Draws the `sx,sy,sw,sh` part of `image` (full size `iw`×`ih`) through the
   * matrix into a `w`×`h` canvas and returns it.
   */
  apply(image: TexImageSource, iw: number, ih: number, sx: number, sy: number, sw: number, sh: number, w: number, h: number, m: ColorMatrix): Canvas {
    const gl = this.gl;
    const W = Math.max(1, Math.min(4096, Math.round(w)));
    const H = Math.max(1, Math.min(4096, Math.round(h)));
    if (this.canvas.width !== W) this.canvas.width = W;
    if (this.canvas.height !== H) this.canvas.height = H;
    gl.viewport(0, 0, W, H);
    gl.useProgram(this.prog);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform4f(this.uR, sx / iw, sy / ih, (sx + sw) / iw, (sy + sh) / ih);
    // Column-major mat4 from the row-major 4×5 matrix.
    const mat = new Float32Array(16);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) mat[c * 4 + r] = m[r * 5 + c];
    gl.uniformMatrix4fv(this.uM, false, mat);
    gl.uniform4f(this.uO, m[4], m[9], m[14], m[19]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return this.canvas;
  }

  dispose() {
    const ext = this.gl.getExtension("WEBGL_lose_context");
    ext?.loseContext();
  }
}
