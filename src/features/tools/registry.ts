import type { ToolLoader, ToolLoaders } from "./types";
import { organizationTools } from "./organization/registry";
import { pagesTools } from "./pages/registry";
import { convertTools } from "./convert/registry";
import { editTools } from "./edit/registry";
import { securityTools } from "./security/registry";
import { formsTools } from "./forms/registry";
import { enhancementTools } from "./enhancement/registry";
import { readingTools } from "./reading/registry";
import { aiTools } from "./ai/registry";
import { designTools } from "./design/registry";
import { developerTools } from "./developer/registry";
import { dataTools } from "./data/registry";
import { businessTools } from "./business/registry";
import { utilitiesTools } from "./utilities/registry";
import { secureTools } from "./secure/registry";
import { webdevTools } from "./webdev/registry";
import { everydayTools } from "./everyday/registry";
import { fontsTools } from "./fonts/registry";
import { textTools } from "./text/registry";
import { socialTools } from "./social/registry";
import { resumeTools } from "./resume/registry";
import { promptTools } from "./prompts/registry";
import { filesTools } from "./files/registry";
import { deviceTools } from "./device/registry";
import { imageTools } from "./image/registry";
import { audioTools } from "./audio/registry";
import { videoTools } from "./video/registry";
import { focusTools } from "./focus/registry";

/** Every implemented tool, by id. A tool id with no entry renders the "coming soon" panel. */
export const toolLoaders: ToolLoaders = {
  ...organizationTools,
  ...pagesTools,
  ...convertTools,
  ...editTools,
  ...securityTools,
  ...formsTools,
  ...enhancementTools,
  ...readingTools,
  ...aiTools,
  ...designTools,
  ...developerTools,
  ...dataTools,
  ...businessTools,
  ...utilitiesTools,
  ...secureTools,
  ...webdevTools,
  ...everydayTools,
  ...fontsTools,
  ...textTools,
  ...socialTools,
  ...resumeTools,
  ...promptTools,
  ...filesTools,
  ...deviceTools,
  ...imageTools,
  ...audioTools,
  ...videoTools,
  ...focusTools,
};

export function getToolLoader(id: string): ToolLoader | undefined {
  return toolLoaders[id];
}
