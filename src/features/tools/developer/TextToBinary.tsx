"use client";

import { TextCodec } from "./TextCodec";

export default function TextToBinary({ direction = "encode" }: { direction?: string }) {
  return <TextCodec radix={2} direction={direction} />;
}
