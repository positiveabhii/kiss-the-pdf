import { NativeModule, requireOptionalNativeModule } from "expo";
import type { PdfInfo, RenderedPage, RenderOptions } from "./KissPdfRender.types";

declare class KissPdfRenderModule extends NativeModule<Record<string, never>> {
  getInfo(uri: string, password?: string | null): Promise<PdfInfo>;
  renderPage(uri: string, index: number, options: RenderOptions): Promise<RenderedPage>;
  forget(): void;
}

/** Null in Expo Go or any build made before this module was added: callers must say the feature needs the full app. */
export default requireOptionalNativeModule<KissPdfRenderModule>("KissPdfRender");
