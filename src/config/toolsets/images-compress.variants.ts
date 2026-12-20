import type { ToolVariant } from "../tool-variants";

/** Preset pages for Compress Image: target sizes people search for, and JPEG compression. */

type Size = {
  kb: number;
  /** Meta description, 110–140 characters, specific to this size. */
  meta: string;
  /** Who asks for this size and why. */
  useCase: string;
  /** What is realistic at this size. */
  realistic: string;
  faqs: { question: string; answer: string }[];
};

const SIZES: Size[] = [
  {
    kb: 20,
    meta: "Compress a photo or signature to under 20 KB for an application form. Best quality that fits, done in your browser with no upload.",
    useCase:
      "A 20 KB limit is common for the signature and thumb-impression scans on government, exam and job application forms, and sometimes for the photo itself.",
    realistic:
      "20 KB is tight. A signature or a passport-style head-and-shoulders photo fits easily at a few hundred pixels wide; a full-size phone photo has to be reduced to roughly 400–600 px on its longest side, which the tool does for you when Reduce dimensions if needed is on.",
    faqs: [
      {
        question: "How do I make a signature image under 20 KB?",
        answer:
          "Scan or photograph the signature on plain white paper, crop it close with [Crop Image](/crop-image), then compress it here. A cropped signature at 20 KB stays crisp because it is mostly white.",
      },
      {
        question: "My form also asks for exact pixels. What now?",
        answer:
          "Set the exact width and height with [Resize Image](/resize-image) first, then compress the result here to 20 KB. Doing it in that order keeps the size you need.",
      },
    ],
  },
  {
    kb: 50,
    meta: "Compress an image to under 50 KB for a form, profile or email, keeping the best quality that fits. Runs in your browser, no upload.",
    useCase:
      "50 KB is the photo limit on many online application, admission and registration forms, and a common cap for profile pictures on older portals.",
    realistic:
      "A passport or ID-style photo looks clean at 50 KB. A detailed landscape photo is reduced to about 800–1000 px wide to fit, which is still sharp on a phone or laptop screen.",
    faqs: [
      {
        question: "Will a 50 KB photo be clear enough for an application form?",
        answer:
          "Yes for a face photo: forms usually show it at a small size, and 50 KB keeps a head-and-shoulders photo sharp. Use the compare slider to check the face before you upload.",
      },
      {
        question: "The form wants JPG only. Does this make JPG?",
        answer: "Choose JPG under Save as. JPG photos are accepted almost everywhere, and transparent areas are filled with the background colour you pick.",
      },
    ],
  },
  {
    kb: 100,
    meta: "Compress a JPG, PNG or WebP image to under 100 KB with the best quality that fits. Batch and ZIP, free, done on your device.",
    useCase:
      "100 KB is a typical limit for document photos on job portals, for images in support tickets and forums, and a sensible budget for a photo on a fast-loading web page.",
    realistic:
      "At 100 KB most photos keep their full detail at 1200–1600 px wide, so the result still looks good full screen on a laptop.",
    faqs: [
      {
        question: "How big can a 100 KB photo be in pixels?",
        answer:
          "As JPG, roughly 1200–1600 px wide for an everyday photo, and more for simple images such as documents. WebP fits about a third more detail in the same 100 KB.",
      },
      {
        question: "Can I compress several photos to 100 KB each at once?",
        answer: "Yes. Drop them all in together; each one is compressed to the target separately, and All (ZIP) downloads them in one file.",
      },
    ],
  },
  {
    kb: 200,
    meta: "Compress an image to under 200 KB for websites, listings and email while keeping it sharp. Free, private, nothing is uploaded.",
    useCase:
      "200 KB suits product photos for online shops and marketplaces, images in blog posts and newsletters, and attachments that need to stay small.",
    realistic:
      "200 KB keeps most photos at full HD (1920 px wide) in good quality, so this target rarely has to reduce dimensions.",
    faqs: [
      {
        question: "What size should images be for a website?",
        answer:
          "Keep large hero images around 150–250 KB and smaller pictures under 100 KB. WebP gives the best quality for the size, and setting Max width or height to 1920 px avoids sending pixels nobody sees.",
      },
      {
        question: "Does 200 KB work for online shop product photos?",
        answer: "Yes. It keeps a 1500–2000 px product photo clean enough for zoom on most stores. Check your marketplace's own minimum pixel size first.",
      },
    ],
  },
  {
    kb: 500,
    meta: "Compress large photos to under 500 KB with almost no visible change. JPG, PNG and WebP, batch and ZIP, free and private in your browser.",
    useCase:
      "500 KB is a common cap for uploads to portals, school and office systems, and a comfortable size for sharing many photos by email.",
    realistic:
      "Phone photos of 3–6 MB usually reach 500 KB at full resolution with quality around 80, which is very hard to tell apart from the original.",
    faqs: [
      {
        question: "Can I get a 5 MB phone photo under 500 KB without losing quality?",
        answer:
          "Usually, yes. Phone cameras save at a very high quality setting, and re-saving at about 80 removes data you can't see. The compare slider shows the difference, which is normally invisible at normal zoom.",
      },
      {
        question: "Will my photos keep their full resolution?",
        answer: "At 500 KB most do. The tool lowers the pixel size only when quality alone can't reach the target, and the result shows the new width and height.",
      },
    ],
  },
  {
    kb: 1024,
    meta: "Reduce an image to under 1 MB while keeping full resolution in most cases. Batch, ZIP and WebP output, free and private, no upload.",
    useCase:
      "1 MB is the attachment or upload limit on many forms, chat apps and websites, and still keeps photos good enough to print at small sizes.",
    realistic:
      "Almost any photo fits in 1 MB at full resolution. Very large camera or panorama files may also be reduced to about 4000 px on the longest side.",
    faqs: [
      {
        question: "How do I reduce a photo from several MB to under 1 MB?",
        answer:
          "Drop it here with the 1 MB target selected and press Compress. For photos straight from a camera, the size usually falls by 70–90% with no visible change.",
      },
      {
        question: "Can I still print a 1 MB photo?",
        answer: "Yes, at everyday sizes. A 1 MB JPG at around 3000×2000 px prints well up to roughly 10×15 cm (4×6 in) at 300 dpi and larger at lower resolution.",
      },
    ],
  },
];

const PRIVATE_FAQ = {
  question: "Are my images uploaded anywhere?",
  answer: "No. The images are compressed in your browser and never leave your device.",
};

const sizeVariant = (s: Size): ToolVariant => {
  const label = s.kb >= 1024 ? `${s.kb / 1024} MB` : `${s.kb} KB`;
  const short = label.replace(" ", "").toLowerCase();
  return {
    slug: `compress-image-to-${short}`,
    baseToolId: "compress-image",
    label,
    toolProps: { initialMode: "target", initialTargetKb: s.kb },
    definition: {
      name: `Compress Image to ${label}`,
      description: `Reduce a photo to under ${label} in your browser.`,
      seoTitle: `Compress Image to ${label.replace(" ", "")} Online Free`,
      seoDescription: s.meta,
      seoH1: `Compress Image to ${label}`,
      keywords: [`compress image to ${short}`, `reduce image size to ${short}`, `photo to ${short}`, `image size under ${short}`, `resize image to ${short}`],
      introParagraph: `${s.useCase} ${s.realistic} The compressor above is already set to ${label}: it saves the image at the highest quality that stays under ${label}, and reduces the width and height only when quality alone isn't enough. Each result shows its new size and dimensions, and a slider compares it with the original. If a picture is already under ${label} and can't be made smaller without growing, you get the original back unchanged.`,
      howTo: {
        name: `How to compress an image to ${label}`,
        description: `Get a photo under ${label} in three steps.`,
        steps: [
          { name: "Add the image", text: "Drop the photo onto the box or click to choose it. You can add several at once." },
          { name: `Check the ${label} target`, text: `Target size is already set to ${s.kb} KB. Change it if your form allows a different limit, and choose JPG under Save as if only JPG is accepted.` },
          { name: "Compress and download", text: `Press Compress, check the result is under ${label}, then click Download.` },
        ],
      },
      faqs: [...s.faqs, PRIVATE_FAQ],
    },
  };
};

export const imagesCompressVariants: ToolVariant[] = [
  ...SIZES.map(sizeVariant),
  {
    slug: "compress-jpeg",
    baseToolId: "compress-image",
    label: "JPEG",
    toolProps: { initialMode: "quality", initialFormat: "image/jpeg" },
    definition: {
      name: "Compress JPEG",
      description: "Reduce the file size of JPG and JPEG photos by choosing the quality.",
      seoTitle: "Compress JPEG Online – Reduce JPG File Size",
      seoDescription: "Compress JPEG photos by setting the quality yourself and see the saving instantly. Batch and ZIP, free, done in your browser, no upload.",
      seoH1: "Compress JPEG and JPG Photos",
      keywords: ["compress jpeg", "compress jpg", "jpeg compressor", "reduce jpg file size", "jpg compressor online"],
      introParagraph:
        "Compress JPEG photos by choosing exactly how much quality to keep. JPEG files straight from a phone or camera are saved at a very high quality setting, often 90–95, which makes them several megabytes. Re-saving at around 75–80 usually cuts the size by 60–80% with no difference you can see at normal zoom, because JPEG discards fine detail the eye is least sensitive to. The compressor above opens in Quality mode with JPG output: move the slider, press Compress and compare the result with the original using the slider over the preview. Lower values shrink the file further but bring blocky edges and smudged textures, most visible in skies and on text. If you need a hard limit instead, switch Compress by to Target size and type the KB. Batches are compressed one by one and can be downloaded together as a ZIP.",
      howTo: {
        name: "How to compress a JPEG",
        description: "Reduce a JPG file's size by choosing its quality.",
        steps: [
          { name: "Add your JPG files", text: "Drop the photos onto the box or click to choose them." },
          { name: "Set the quality", text: "Move the Quality slider: 75–80 is a good start for photos." },
          { name: "Compress and compare", text: "Press Compress, drag the compare slider to check detail, then click Download or All (ZIP)." },
        ],
      },
      faqs: [
        {
          question: "What JPEG quality should I use?",
          answer: "75–85 for photos you'll view on screen, 85–92 when you might print or edit them later. Below 60, blocky artefacts start to show around edges and in smooth areas such as sky.",
        },
        {
          question: "Is JPG the same as JPEG?",
          answer: "Yes. They are the same format; .jpg is just the three-letter extension older Windows versions required. Both open the same way everywhere.",
        },
        {
          question: "Does compressing a JPEG again lose more quality?",
          answer: "Yes, a little each time it is re-saved, so compress from the original file rather than from an already compressed copy. Keep the original if you may need it later.",
        },
        PRIVATE_FAQ,
      ],
    },
  },
];
