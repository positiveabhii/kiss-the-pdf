"use client";

import { TextCodec } from "./TextCodec";

export default function TextToHex({ direction = "encode" }: { direction?: string }) {
  return <TextCodec radix={16} direction={direction} />;
}
