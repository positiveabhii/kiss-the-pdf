import type { ToolLoaders } from "../types";

export const deviceTools: ToolLoaders = {
  "online-ruler": () => import("./OnlineRuler"),
  "online-protractor": () => import("./OnlineProtractor"),
  "keyboard-tester": () => import("./KeyboardTester"),
  "mouse-tester": () => import("./MouseTester"),
  "dead-pixel-test": () => import("./DeadPixelTest"),
  "screen-info": () => import("./ScreenInfo"),
  "refresh-rate-test": () => import("./RefreshRateTest"),
  "mic-test": () => import("./MicTest"),
  "webcam-test": () => import("./WebcamTest"),
  "reaction-time-test": () => import("./ReactionTimeTest"),
  "typing-test": () => import("./TypingTest"),
};
