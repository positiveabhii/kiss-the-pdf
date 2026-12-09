"use client";

import { TextCodec } from "./TextCodec";

export default function TextToOctal({ direction = "encode" }: { direction?: string }) {
  return <TextCodec radix={8} direction={direction} />;
}
