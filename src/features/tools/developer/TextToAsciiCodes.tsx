"use client";

import { TextCodec } from "./TextCodec";

export default function TextToAsciiCodes({ direction = "encode" }: { direction?: string }) {
  return <TextCodec radix={10} direction={direction} />;
}
