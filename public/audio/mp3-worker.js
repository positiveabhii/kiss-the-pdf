/*
 * KissThePDF MP3 export worker (classic Web Worker, plain JS, MIT).
 *
 * Loads the LAME encoder (lamejs, LGPL-3.0) from /vendor/lame/lame.min.js —
 * a separate, unmodified, replaceable file copied from node_modules by
 * scripts/copy-vendor.mjs; it is never bundled into the app. Everything runs
 * on this device; nothing is uploaded.
 *
 * Protocol (all messages are plain objects):
 *   in  { type: "init", channels: 1 | 2, sampleRate, kbps }
 *   in  { type: "pcm", id, left: Int16Array, right?: Int16Array }   (buffers transferred)
 *   in  { type: "finish", id }
 *   out { type: "ready" }
 *   out { type: "ack", id, data: Uint8Array }   (encoded bytes so far, may be empty; buffer transferred)
 *   out { type: "done", id, data: Uint8Array }  (last bytes after flush)
 *   out { type: "error", id?, message }
 */
/* global lamejs */
"use strict";

var BLOCK = 1152; // samples per MPEG-1 Layer III frame
var encoder = null;
var channels = 1;
// Samples waiting to fill a whole number of frames.
var pendL = new Int16Array(0);
var pendR = new Int16Array(0);

function concat(a, b) {
  if (!a.length) return b;
  var out = new Int16Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function joinBytes(list) {
  var total = 0;
  for (var i = 0; i < list.length; i++) total += list[i].length;
  var out = new Uint8Array(total);
  var o = 0;
  for (var j = 0; j < list.length; j++) {
    out.set(list[j], o);
    o += list[j].length;
  }
  return out;
}

/** Encodes every whole multiple of BLOCK samples; keeps the rest for later. */
function encodePending(all) {
  var out = [];
  var n = all ? pendL.length : pendL.length - (pendL.length % BLOCK);
  var step = BLOCK * 16;
  for (var at = 0; at < n; at += step) {
    var end = Math.min(n, at + step);
    var l = pendL.subarray(at, end);
    var r = channels === 2 ? pendR.subarray(at, end) : l;
    var mp3 = encoder.encodeBuffer(l, r);
    if (mp3.length) out.push(new Uint8Array(mp3.buffer, mp3.byteOffset, mp3.length));
  }
  pendL = pendL.slice(n);
  pendR = channels === 2 ? pendR.slice(n) : pendR;
  return out;
}

function reply(type, id, parts) {
  var data = joinBytes(parts);
  self.postMessage({ type: type, id: id, data: data }, [data.buffer]);
}

self.onmessage = function (e) {
  var msg = e.data || {};
  try {
    if (msg.type === "init") {
      if (typeof lamejs === "undefined") importScripts("/vendor/lame/lame.min.js");
      channels = msg.channels === 2 ? 2 : 1;
      encoder = new lamejs.Mp3Encoder(channels, msg.sampleRate, msg.kbps);
      pendL = new Int16Array(0);
      pendR = new Int16Array(0);
      self.postMessage({ type: "ready" });
    } else if (msg.type === "pcm") {
      if (!encoder) throw new Error("MP3 encoder not initialised");
      pendL = concat(pendL, msg.left);
      if (channels === 2) pendR = concat(pendR, msg.right);
      reply("ack", msg.id, encodePending(false));
    } else if (msg.type === "finish") {
      if (!encoder) throw new Error("MP3 encoder not initialised");
      var parts = encodePending(true);
      var tail = encoder.flush();
      if (tail.length) parts.push(new Uint8Array(tail.buffer, tail.byteOffset, tail.length));
      encoder = null;
      reply("done", msg.id, parts);
    }
  } catch (err) {
    self.postMessage({ type: "error", id: msg.id, message: String((err && err.message) || err) });
  }
};
