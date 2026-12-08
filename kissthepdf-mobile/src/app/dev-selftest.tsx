import { Redirect } from "expo-router";

/** Development-only on-device self-test (see src/dev/selftest.tsx). Release builds redirect home. */
export default function DevSelfTest() {
  if (!__DEV__) return <Redirect href="/" />;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { SelfTest } = require("@/dev/selftest") as typeof import("@/dev/selftest");
  return <SelfTest />;
}
