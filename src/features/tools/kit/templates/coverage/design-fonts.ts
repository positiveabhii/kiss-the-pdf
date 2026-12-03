import { NO_TEMPLATES, type TemplateCoverage } from "../coverage-types";

/** Template coverage for this area (see ../coverage-types.ts). Every tool id the area owns needs an entry. */
const T = "src/features/tools/design/templates";

export const coverage: Record<string, TemplateCoverage> = {
  // Design: generators with templates
  "gradient-generator": { templates: 26, source: `${T}/gradients.ts` },
  "color-palette-generator": { templates: 25, source: `${T}/palettes.ts` },
  "box-shadow-generator": { templates: 24, source: `${T}/shadows.ts` },
  "text-shadow-generator": { templates: 22, source: `${T}/shadows.ts` },
  "border-radius-generator": { templates: 21, source: `${T}/surfaces.ts` },
  "glassmorphism-generator": { templates: 22, source: `${T}/surfaces.ts` },
  "neumorphism-generator": { templates: 21, source: `${T}/surfaces.ts` },
  "neo-brutalism-generator": { templates: 21, source: `${T}/surfaces.ts` },
  "css-button-generator": { templates: 24, source: `${T}/buttons.ts` },
  "type-scale-generator": { templates: 23, source: `${T}/scales.ts` },
  "spacing-scale-generator": { templates: 21, source: `${T}/scales.ts` },
  "blob-generator": { templates: 22, source: `${T}/blobs.ts` },
  "noise-texture-generator": { templates: 22, source: `${T}/noise.ts` },
  "pattern-generator": { templates: 24, source: `${T}/patterns.ts` },
  "mesh-gradient-generator": { templates: 24, source: `${T}/meshes.ts` },
  "background-generator": { templates: 24, source: `${T}/backgrounds.ts` },
  "favicon-generator": { templates: 24, source: `${T}/icons.ts` },
  "app-icon-generator": { templates: 24, source: `${T}/icons.ts` },
  "placeholder-image-generator": { templates: 24, source: `${T}/placeholders.ts` },
  "og-image-generator": { templates: 25, source: `${T}/og.ts` },
  "code-to-image": { templates: 22, source: `${T}/code.ts` },

  // Design: no designed output
  "color-converter": { none: NO_TEMPLATES.convert },
  "color-contrast-checker": { none: NO_TEMPLATES.validator },
  "random-color-generator": { none: NO_TEMPLATES.random },
  "color-blindness-simulator": { none: "Simulates how your own image or colours look to people with colour blindness; nothing new is designed." },
  "color-extractor": { none: "Reads the colours out of your own image; the output is that image's palette, not a design." },
  "css-clamp-generator": { none: "Calculates a fluid clamp() value from the sizes you enter; the output is a formula, not a design." },
  "font-viewer": { none: NO_TEMPLATES.viewer },
  "px-to-rem-converter": { none: NO_TEMPLATES.calculator },
  "viewport-unit-calculator": { none: NO_TEMPLATES.calculator },
  "grid-calculator": { none: NO_TEMPLATES.calculator },
  "golden-ratio-calculator": { none: NO_TEMPLATES.calculator },
  "aspect-ratio-calculator": { none: NO_TEMPLATES.calculator },
  "dpi-calculator": { none: NO_TEMPLATES.calculator },
  "image-resolution-calculator": { none: NO_TEMPLATES.calculator },
  "svg-viewer": { none: NO_TEMPLATES.viewer },
  "svg-optimizer": { none: "Shrinks your own SVG file losslessly; restyling it would defeat the purpose." },
  "svg-to-png": { none: NO_TEMPLATES.convert },
  "sprite-sheet-generator": { none: "Packs your own images into one sheet; the layout is computed, not designed." },
  "signature-extractor": { none: "Lifts your own handwritten signature off a photo; a template would change your signature." },

  // Fonts
  "font-pairing": { templates: 40, source: "src/features/tools/fonts/pairing.ts" },
  "fancy-text-generator": { templates: 25, source: "src/features/tools/fonts/fancy-templates.ts" },
  "free-fonts": { none: "A font library to browse and download; the fonts themselves are the content." },
  "premium-font-alternatives": { none: NO_TEMPLATES.reference },
  "ttf-to-woff": { none: NO_TEMPLATES.convert },
};
