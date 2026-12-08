/** Same shape as the website's TemplateMeta (kissthepdf-web/src/features/tools/kit/templates/TemplateGallery.tsx), without the gallery UI. */
export type TemplateMeta = {
  id: string;
  name: string;
  /** Group shown as a filter chip, e.g. "GST", "Minimal", "Retail". */
  group?: string;
  /** One line on when to use it ("Thermal 80 mm receipt for shops"). */
  description?: string;
  /** Extra search words. */
  tags?: string[];
};
