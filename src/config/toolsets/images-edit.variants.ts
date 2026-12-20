import type { ToolVariant } from "../tool-variants";

/** Preset pages for the edit image tools. */
export const imagesEditVariants: ToolVariant[] = [
  {
    slug: "black-and-white-image",
    baseToolId: "photo-editor",
    label: "Black and white",
    toolProps: { start: "bw" },
    definition: {
      name: "Black and White Image Converter",
      description: "Turn a colour photo black and white, then fine-tune contrast, exposure and vignette.",
      seoTitle: "Black and White Image Converter Online Free",
      seoDescription: "Turn a colour photo black and white in one click, then tune contrast, exposure and vignette or try Noir and Silver. Free, no upload.",
      keywords: ["black and white image", "convert image to black and white", "black and white photo converter", "grayscale image", "make photo black and white", "greyscale converter", "b&w photo online"],
      seoH1: "Convert an Image to Black and White",
      introParagraph:
        "Open a colour photo and it is already black and white: this page starts the photo editor with Grayscale at 100% and a little extra contrast. The conversion weighs red, green and blue by how bright they look to the eye (the Rec. 709 luminance weights), so skies, skin and foliage keep natural tones instead of turning a flat grey. From there, shape the result like a darkroom print. Raise Contrast for punch, lift or lower Exposure, add a Vignette to pull the eye to the centre, or sharpen fine detail. Prefer a ready-made look? Noir gives deep blacks and a dark frame, Silver a soft, bright finish, and Sepia a warm, old-print tone. Press and hold the photo to compare with the colour original. The download keeps the full resolution as JPG, PNG or WebP, and the photo never leaves your device.",
      howTo: {
        name: "How to Make a Photo Black and White",
        description: "Convert and fine-tune in three steps.",
        steps: [
          { name: "Choose a photo", text: "Click Choose a photo to edit. It opens already in black and white." },
          { name: "Fine-tune", text: "In Adjust, change Contrast, Exposure and Vignette, or try the Noir and Silver filters." },
          { name: "Download", text: "Choose the Format and click Download." },
        ],
      },
      faqs: [
        { question: "Is grayscale the same as black and white?", answer: "In everyday use, yes: a grayscale image uses only shades from black to white. True one-bit black and white (only pure black and pure white pixels) is used for faxes and line art, not photos." },
        { question: "How is the colour turned into grey?", answer: "Each pixel becomes 0.2126 × red + 0.7152 × green + 0.0722 × blue, the luminance weights of the sRGB standard, so the greys match how bright each colour looks." },
        { question: "Can I make a black and white photo look less flat?", answer: "Increase Contrast by 20–40 and add a slight Vignette. The Noir filter does both for a dramatic look." },
        { question: "Is my photo uploaded?", answer: "No. The conversion runs in your browser and the file is saved to your device." },
      ],
    },
  },
  {
    slug: "blur-image",
    baseToolId: "photo-editor",
    label: "Blur",
    toolProps: { start: "blur" },
    definition: {
      name: "Blur Image",
      description: "Blur a whole photo by any amount for backgrounds, wallpapers and soft-focus effects, saved at full size.",
      seoTitle: "Blur Image Online – Free Photo Blur, No Upload",
      seoDescription: "Blur a whole image by any amount for a soft background, wallpaper or slide backdrop. Smooth Gaussian-style blur at full size, no upload.",
      keywords: ["blur image", "blur photo online", "blur picture", "gaussian blur online", "blurred background image", "soften photo", "blur image free"],
      seoH1: "Blur an Image Online",
      introParagraph:
        "Blur a whole picture to turn it into a soft background for text, a slide, a phone wallpaper or a website hero. This page opens the photo editor with blur already applied; drag the Blur slider from a gentle softening to a strong, dreamy blur. It is a smooth Gaussian-style blur made from three box-blur passes, and the radius is scaled to the image, so the full-size download looks the same as the preview. Transparent PNGs are blurred without dark fringes. Combine it with other sliders: lower Brightness or add a Vignette so white text on top stays readable, or pull Saturation down for a calm backdrop. Use Before / after to compare. Need to hide one part only, such as a face, a number plate or an account number? This page blurs the entire image, so use Image Redact for that instead. Everything runs on your device, and the photo is not uploaded.",
      howTo: {
        name: "How to Blur an Image",
        description: "Blur a photo in three steps.",
        steps: [
          { name: "Choose a photo", text: "Click Choose a photo to edit." },
          { name: "Set the blur", text: "In Adjust, drag Blur until it looks right. Darken it with Brightness if text will go on top." },
          { name: "Download", text: "Choose the Format and click Download." },
        ],
      },
      faqs: [
        { question: "Can I blur only part of an image?", answer: "Not on this page; it blurs the whole picture. To hide a face, address or number, use [Image Redact](/image-redact), which blurs or blocks only the areas you draw." },
        { question: "Is blurring enough to hide private information?", answer: "Light blur can sometimes be reversed or read, especially on text. For anything sensitive, cover it with a solid block in [Image Redact](/image-redact) instead." },
        { question: "What kind of blur is this?", answer: "Three passes of a box blur, which closely approximates a Gaussian blur. The radius is a share of the image's long side, so a large photo and its preview blur the same." },
        { question: "Is my photo uploaded?", answer: "No. The blur is calculated in your browser and the result is saved straight to your device." },
      ],
    },
  },
  {
    slug: "sharpen-image",
    baseToolId: "photo-editor",
    label: "Sharpen",
    toolProps: { start: "sharpen" },
    definition: {
      name: "Sharpen Image",
      description: "Make a soft photo crisper with an unsharp mask you can dial in, and save it at full resolution.",
      seoTitle: "Sharpen Image Online – Unsharp Mask, Free",
      seoDescription: "Make soft photos crisper with an adjustable unsharp mask, compare before and after, and save at full resolution. Free, nothing uploaded.",
      keywords: ["sharpen image", "sharpen photo online", "make picture clearer", "unsharp mask online", "sharpen blurry photo", "enhance image sharpness", "sharpen image free"],
      seoH1: "Sharpen an Image Online",
      introParagraph:
        "Sharpen a slightly soft photo so edges and fine detail stand out, for product photos, scanned documents, screenshots that were resized or pictures taken in low light. This page opens the photo editor with sharpening already applied. It uses an unsharp mask, the same technique photo software uses: a blurred copy of the picture is compared with the original and the difference, which is the edge detail, is added back. Move Sharpen up for more crispness and back down if you see bright halos along edges. The radius follows the image size, so the full-size download matches the preview. Add a touch of Contrast for extra clarity, or use the Crisp filter. Press and hold the photo to compare with the original. Sharpening can't recover detail that was never captured, so a badly out-of-focus or heavily shaken photo will only improve a little. The photo never leaves your device.",
      howTo: {
        name: "How to Sharpen an Image",
        description: "Sharpen a photo in three steps.",
        steps: [
          { name: "Choose a photo", text: "Click Choose a photo to edit." },
          { name: "Set the amount", text: "In Adjust, move Sharpen until edges look crisp but without halos. Hold the photo to compare." },
          { name: "Download", text: "Choose the Format and click Download." },
        ],
      },
      faqs: [
        { question: "Can sharpening fix a blurry photo?", answer: "It improves slightly soft photos. It can't invent detail that the camera never recorded, so strong motion blur or a missed focus will still look blurry." },
        { question: "What is an unsharp mask?", answer: "A sharpening method that subtracts a blurred copy from the original to find the edges, then adds that edge detail back, scaled by the amount you choose." },
        { question: "How much should I sharpen?", answer: "For photos, 20–50 usually looks natural. Above that, light halos appear around dark edges; back off when you see them." },
        { question: "Is my photo uploaded?", answer: "No. Sharpening runs in your browser and the photo stays on your device." },
      ],
    },
  },
  {
    slug: "invert-image-colors",
    baseToolId: "photo-editor",
    label: "Invert",
    toolProps: { start: "invert" },
    definition: {
      name: "Invert Image Colors",
      description: "Turn an image into its negative, or invert partly, and save it as JPG, PNG or WebP.",
      seoTitle: "Invert Image Colors Online – Negative, Free",
      seoDescription: "Invert the colours of an image to make a negative, or invert partly for a softer effect. Keeps transparency, free, nothing uploaded.",
      keywords: ["invert image colors", "invert colors", "negative image", "invert photo", "inverse image color", "make image negative", "invert colours online"],
      seoH1: "Invert Image Colors",
      introParagraph:
        "Invert image colors to turn a picture into its negative: black becomes white, blue becomes orange and every other colour flips to its opposite. This page opens the photo editor with Invert set to 100%. People use it to view scanned film negatives as positives, to make a dark-mode version of a diagram or screenshot, to create a striking poster effect, or to check a logo in reverse. Lower the Invert slider for a partial, washed-out effect, or combine it with Grayscale to get a clean black-on-white version of white-on-black artwork. Transparent areas of a PNG stay transparent, because only colour is changed, never alpha. The download keeps the full resolution as JPG, PNG or WebP, and the image is processed entirely on your device without uploading.",
      howTo: {
        name: "How to Invert the Colours of an Image",
        description: "Make a negative in three steps.",
        steps: [
          { name: "Choose an image", text: "Click Choose a photo to edit. It opens already inverted." },
          { name: "Adjust", text: "Lower Invert for a partial effect, or add Grayscale for black and white." },
          { name: "Download", text: "Choose the Format (PNG keeps transparency) and click Download." },
        ],
      },
      faqs: [
        { question: "How are colours inverted?", answer: "Each red, green and blue value is replaced by 255 minus that value, so #000000 becomes #ffffff and #3366cc becomes #cc9933." },
        { question: "Can I turn a scanned film negative into a photo?", answer: "Inverting gives a positive image. Colour negatives also have an orange base, so after inverting, use Warmth and Hue in Adjust to correct the colour cast." },
        { question: "Does inverting keep transparency?", answer: "Yes. Only colours change; transparent areas stay transparent if you save as PNG or WebP." },
        { question: "Is my image uploaded?", answer: "No. The colours are inverted in your browser and the file stays on your device." },
      ],
    },
  },
  {
    slug: "add-logo-to-image",
    baseToolId: "add-watermark-to-image",
    label: "Logo",
    toolProps: { mode: "logo" },
    definition: {
      name: "Add Logo to Image",
      description: "Place your logo on one photo or a batch, in any corner or as a pattern, with size and opacity control.",
      seoTitle: "Add Logo to Image – Batch Photos, Free",
      seoDescription: "Put your logo on photos in any corner or as a faint pattern, with size, opacity and rotation. Batch hundreds into a ZIP. Free, no upload.",
      keywords: ["add logo to image", "add logo to photo", "put logo on picture", "logo watermark", "brand photos with logo", "batch add logo to photos", "logo on image online"],
      seoH1: "Add Your Logo to Photos",
      introParagraph:
        "Brand product photos, property listings, event pictures and social posts with your logo in one pass. This page opens the watermark tool in logo mode: choose your logo, preferably a PNG with a transparent background, then add the photos it should go on. Pick one of nine positions on the grid with an edge margin, or tile the logo across the picture as a faint pattern. Logo size is a share of each photo's width, so the logo looks the same on portrait and landscape images in the same batch. Set opacity, rotation and an optional soft shadow that keeps a light logo visible on bright areas. Up to 200 photos at a time; one downloads directly, several as a ZIP, in their original format or as JPG, PNG or WebP. Logos with a white box around them? Make the background transparent first with Remove White Background. Nothing is uploaded.",
      howTo: {
        name: "How to Add a Logo to Photos",
        description: "Brand one image or a batch in four steps.",
        steps: [
          { name: "Add photos", text: "Click Choose images to watermark and select your photos." },
          { name: "Choose the logo", text: "Click Choose your logo and pick a PNG or other image file." },
          { name: "Place it", text: "Pick a Position, set Logo size and Opacity, or choose Tiled pattern under Layout." },
          { name: "Download", text: "Click Download. Several photos download together as a ZIP." },
        ],
      },
      faqs: [
        { question: "My logo has a white box around it. How do I fix that?", answer: "Make its background transparent first with [Remove White Background](/remove-white-background), save it as PNG, then use that file here." },
        { question: "Where should a logo go on a photo?", answer: "A bottom corner with a small margin is the most common choice: visible but out of the way. Use a tiled pattern if the photos are proofs that should not be reused." },
        { question: "Will the logo be the same size on every photo?", answer: "It is the same share of each photo's width, so it looks consistent across a batch even when the pixel sizes differ." },
        { question: "Are my photos uploaded?", answer: "No. The logo and photos are combined in your browser and saved to your device." },
      ],
    },
  },
  {
    slug: "round-image-corners",
    baseToolId: "add-border-to-image",
    label: "Round corners",
    toolProps: { mode: "round" },
    definition: {
      name: "Round Image Corners",
      description: "Give a picture rounded corners with transparent edges, from a soft curve to a pill or circle.",
      seoTitle: "Round Image Corners Online – Transparent PNG",
      seoDescription: "Give an image rounded corners from a slight curve to a full pill or circle, with transparent edges saved as PNG or WebP. Free, no upload.",
      keywords: ["round image corners", "rounded corners image", "round corners online", "rounded corner photo", "make image rounded", "circle crop image", "rounded png"],
      seoH1: "Round the Corners of an Image",
      introParagraph:
        "Round the corners of a screenshot, product photo, profile picture or app mockup for a softer, modern look. This page opens the border tool with no border, a medium corner radius and a transparent background, so the corners are cut away cleanly rather than filled with white. Drag Corner radius, or use the quick buttons: Soft, Round, and Pill / circle, which gives a full circle on a square image and a capsule on a rectangle. Add a drop shadow to lift the picture off the page, a thin border in any colour, or padding for a card effect, and use Square canvas to centre a non-square image on a 1:1 canvas. Radius values are real pixels of your image, and the final size is shown before saving. Save as PNG or WebP to keep the corners transparent; JPG fills them with a colour instead. The image is processed on your device.",
      howTo: {
        name: "How to Round the Corners of an Image",
        description: "Round an image in three steps.",
        steps: [
          { name: "Choose an image", text: "Click Choose an image to round." },
          { name: "Set the radius", text: "Drag Corner radius or press Soft, Round or Pill / circle. Add a Drop shadow if you like." },
          { name: "Download", text: "Keep PNG as the Format and click Download image." },
        ],
      },
      faqs: [
        { question: "Why are my rounded corners white?", answer: "The image was saved as JPG, which cannot store transparency. Choose PNG or WebP to keep transparent corners." },
        { question: "How do I make a circular image?", answer: "Crop it to a square first with [Crop Image](/crop-image), then press Pill / circle here. On a rectangle, the same button gives a capsule shape." },
        { question: "What corner radius looks good?", answer: "For screenshots and cards, about 4–8% of the shorter side looks natural; the Soft and Round buttons use 5% and 12%." },
        { question: "Is my image uploaded?", answer: "No. The corners are cut in your browser and the file is saved straight to your device." },
      ],
    },
  },
  {
    slug: "make-background-transparent",
    baseToolId: "remove-white-background",
    label: "Any colour",
    toolProps: { start: "detect" },
    definition: {
      name: "Make Background Transparent",
      description: "Turn a solid-colour background transparent: the colour is detected from the edges, or click to pick it.",
      seoTitle: "Make Background Transparent – Solid Colours",
      seoDescription: "Make a solid-colour background transparent: detected from the edges or clicked, with tolerance and soft edges. PNG output, nothing uploaded.",
      keywords: ["make background transparent", "transparent background maker", "remove background color", "make image background transparent", "png transparent background", "remove solid color background", "green screen remover"],
      seoH1: "Make an Image Background Transparent",
      introParagraph:
        "Make the background of a logo, sticker, clip-art, game sprite or flat product shot transparent, whatever colour it is. When you open an image here, the background colour is detected from the pixels along its border, so a blue, grey, black or green backdrop is picked up automatically; you can also click any spot in the preview to choose the exact colour. Tolerance controls how similar a pixel must be to disappear, and Edge softness keeps outlines smooth. Choose Connected to the edges to remove only the surrounding background, or Everywhere to also clear enclosed areas of the same colour. Clean up edge halo removes the tint the old background leaves on edge pixels. Preview the result on checkerboard, white and dark, crop to the remaining content, and save a full-size PNG or WebP. This works by colour, not by recognising objects, so it needs a plain, even background. Your image stays on your device.",
      howTo: {
        name: "How to Make a Background Transparent",
        description: "Remove a solid background in three steps.",
        steps: [
          { name: "Choose an image", text: "Click Choose a logo, signature or product photo. The background colour is detected automatically." },
          { name: "Refine", text: "Click the background to pick another colour, then adjust Tolerance, Edge softness and Remove." },
          { name: "Download", text: "Click Download transparent PNG, or switch the Format to WebP." },
        ],
      },
      faqs: [
        { question: "Can it remove a green screen?", answer: "If the green is even and well lit, yes: it is a solid colour like any other. Uneven lighting or green reflected on the subject will leave patches; raise Tolerance carefully." },
        { question: "Does it work on photos of people?", answer: "Only when they stand in front of a plain, evenly coloured backdrop. It does not detect people or objects, so busy backgrounds will not come out cleanly." },
        { question: "Which file format keeps transparency?", answer: "PNG and WebP. JPG cannot store transparency, so it is not offered here." },
        { question: "Is my image uploaded?", answer: "No. Everything is processed in your browser and the file is saved to your device." },
      ],
    },
  },
];
