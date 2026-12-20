import type { ToolDefinition } from "@/types";

/** Images category: compress tools. Components in src/features/tools/image/compress/. See src/features/tools/kit/README.md. */
export const imagesCompressTools: ToolDefinition[] = [
  {
    id: "compress-image",
    name: "Compress Image",
    description: "Shrink JPG, PNG and WebP images to a target size in KB or a chosen quality, one photo or a whole batch, without uploading them.",
    category: "Images",
    href: "/compress-image",
    icon: "ImageDown",
    status: "implemented",
    seoTitle: "Compress Image to KB Online Free – No Upload",
    seoDescription: "Compress images to a target size like 50 KB or 100 KB, or by quality. JPG, PNG and WebP in batches with ZIP. Free and private, no upload.",
    keywords: [
      "compress image",
      "image compressor",
      "reduce image size",
      "compress image to kb",
      "photo size reducer",
      "compress jpg",
      "reduce image size in kb",
      "compress photo online free",
    ],
    seoH1: "Compress Image to a Target Size in KB",
    seoH2s: ["How to Compress an Image", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Compress image files to the size a form, email or website accepts, without sending them anywhere. Choose Target size and type a limit such as 50 KB: the tool tries the highest quality first and lowers it one careful step at a time until the file fits, so you keep as much detail as the limit allows. If quality alone can't get there, it also reduces the width and height, which matters for big phone photos. Choose Quality instead to set the JPG or WebP quality yourself. Drop one photo or a whole folder's worth; each result shows the old and new size, the new dimensions and the saving, and a slider lets you compare the original and the compressed version side by side. Save in the same format, or switch to WebP or JPG for much smaller files. A result is never bigger than the file you started with: if a photo is already well compressed, you get the original back. Re-saving also strips hidden metadata such as the GPS location from phone photos.",
    howTo: {
      name: "How to Compress an Image",
      description: "Reduce an image's file size in four steps.",
      steps: [
        { name: "Add your images", text: "Drop one or more JPG, PNG or WebP files onto the box, or click it to choose them. They are opened in your browser, not uploaded." },
        { name: "Pick a target or a quality", text: "Under Compress by, choose Target size and type the limit in KB (or click 50 KB, 100 KB and so on), or choose Quality and set the slider." },
        { name: "Choose the format", text: "Leave Save as on Same as original, or pick WebP or JPG for a smaller file. PNG keeps transparency but is lossless, so it shrinks mainly by reducing dimensions." },
        { name: "Compress and download", text: "Press Compress, check the result with the compare slider, then click Download, or All (ZIP) for a batch." },
      ],
    },
    faqs: [
      {
        question: "How do I compress an image to exactly 50 KB or 100 KB?",
        answer:
          "Choose Target size, enter the number of KB and press Compress. The result is the best quality that fits under the limit, usually a little below it, because file size can't be set to the exact byte. Keep Reduce dimensions if needed switched on for large photos.",
      },
      {
        question: "Does compressing an image reduce its quality?",
        answer:
          "JPG and WebP compression removes detail the eye notices least, so at quality 70–85 most photos look the same on screen. Very small targets, such as 20 KB for a large photo, need lower quality or fewer pixels, and that becomes visible. Use the compare slider to judge.",
      },
      {
        question: "Why is my PNG still large?",
        answer:
          "PNG is lossless, so the browser can't lower its quality. It gets smaller only when its width and height shrink. For photos and screenshots without transparency, save as WebP or JPG, which is often five to ten times smaller.",
      },
      {
        question: "Which format gives the smallest file?",
        answer:
          "For photos, WebP is usually 25–35% smaller than JPG at the same visual quality, and every current browser shows it. Some upload forms only accept JPG, so check what yours allows. To change format without compressing, use the [Image Converter](/image-converter).",
      },
      {
        question: "Are my photos uploaded to a server?",
        answer:
          "No. Decoding, resizing and re-encoding happen in this browser tab, and the files never leave your device. Re-saving also drops EXIF metadata such as GPS location; to inspect it first, use the [EXIF Viewer](/exif-viewer).",
      },
    ],
    relatedTools: ["resize-image", "image-converter", "crop-image", "compress-pdf", "exif-remover", "jpg-to-pdf"],
  },
];
