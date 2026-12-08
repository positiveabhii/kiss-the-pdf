import type { ToolLoaders } from "../types";

/** Tool id (from src/config/toolsets) → lazy component import. One chunk per tool. */
export const designTools: ToolLoaders = {
  "gradient-generator": () => import("./GradientGenerator"),
  // Colour
  "color-converter": () => import("./ColorConverter"),
  "color-palette-generator": () => import("./PaletteGenerator"),
  "color-contrast-checker": () => import("./ContrastChecker"),
  "random-color-generator": () => import("./RandomColorGenerator"),
  "color-blindness-simulator": () => import("./ColorBlindnessSimulator"),
  "color-extractor": () => import("./ColorExtractor"),
  // CSS effects
  "box-shadow-generator": () => import("./BoxShadowGenerator"),
  "border-radius-generator": () => import("./BorderRadiusGenerator"),
  "text-shadow-generator": () => import("./TextShadowGenerator"),
  "glassmorphism-generator": () => import("./GlassmorphismGenerator"),
  "neumorphism-generator": () => import("./NeumorphismGenerator"),
  "neo-brutalism-generator": () => import("./NeoBrutalismGenerator"),
  "css-button-generator": () => import("./CssButtonGenerator"),
  "css-clamp-generator": () => import("./ClampGenerator"),
  // Typography and layout
  "type-scale-generator": () => import("./TypeScaleGenerator"),
  "spacing-scale-generator": () => import("./SpacingScaleGenerator"),
  "font-viewer": () => import("./FontViewer"),
  "px-to-rem-converter": () => import("./PxToRemConverter"),
  "viewport-unit-calculator": () => import("./ViewportUnitCalculator"),
  "grid-calculator": () => import("./GridCalculator"),
  "golden-ratio-calculator": () => import("./GoldenRatioCalculator"),
  "aspect-ratio-calculator": () => import("./AspectRatioCalculator"),
  "dpi-calculator": () => import("./DpiCalculator"),
  "image-resolution-calculator": () => import("./ImageResolutionCalculator"),
  // SVG and generated images
  "svg-viewer": () => import("./SvgViewer"),
  "svg-optimizer": () => import("./SvgOptimizer"),
  "svg-to-png": () => import("./SvgToPng"),
  "blob-generator": () => import("./BlobGenerator"),
  "noise-texture-generator": () => import("./NoiseTextureGenerator"),
  "pattern-generator": () => import("./PatternGenerator"),
  "mesh-gradient-generator": () => import("./MeshGradientGenerator"),
  "background-generator": () => import("./BackgroundGenerator"),
  // Icons and images
  "favicon-generator": () => import("./FaviconGenerator"),
  "app-icon-generator": () => import("./AppIconGenerator"),
  "sprite-sheet-generator": () => import("./SpriteSheetGenerator"),
  "placeholder-image-generator": () => import("./PlaceholderImageGenerator"),
  "og-image-generator": () => import("./OgImageGenerator"),
  "code-to-image": () => import("./CodeToImage"),
  "signature-extractor": () => import("./SignatureExtractor"),
};
