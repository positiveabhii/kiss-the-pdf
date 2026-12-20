import type { ToolVariant } from "../tool-variants";

/** Preset pages for the compose image tools. */
export const imagesComposeVariants: ToolVariant[] = [
  {
    slug: "instagram-grid-maker",
    baseToolId: "image-splitter",
    label: "Instagram grid",
    toolProps: { preset: "instagram" },
    definition: {
      name: "Instagram Grid Maker",
      description: "Split one photo into a 3-column grid of square or portrait posts, numbered in the order to upload them.",
      seoTitle: "Instagram Grid Maker – Split Photo 3 Columns",
      seoDescription: "Instagram grid maker: split one photo into 3, 6 or 9 posts in 1:1, 4:5 or 3:4 tiles, numbered in upload order. Free, nothing uploaded.",
      keywords: [
        "instagram grid maker",
        "instagram grid",
        "split photo for instagram grid",
        "instagram puzzle feed",
        "giant square instagram",
        "3x3 grid instagram",
        "instagram panorama split",
        "grid maker for instagram profile",
      ],
      seoH1: "Instagram Grid Maker: One Photo, Many Posts",
      introParagraph:
        "An Instagram grid maker splits one wide or tall photo into a set of posts that join up on your profile: a panorama across three posts, a 3 × 3 giant square, or a portrait banner that runs down several rows. The grid always has three columns, so choose how many rows you want and the tile shape: square 1:1, or portrait 4:5 or 3:4. Drag the preview to choose which part of the photo is used and zoom in if you need a tighter crop. Each tile is saved at 1080 px wide when the photo has enough pixels; smaller photos are not enlarged, and the page tells you the tile size so you know what you will get. The files are numbered in posting order, because the newest post appears top left: upload number 1 first and the top-left tile last, and the picture reads correctly. Check your own profile to see whether it shows posts as squares or rectangles before you pick a shape. The photo never leaves your device.",
      howTo: {
        name: "How to Make an Instagram Grid",
        description: "Split a photo into grid posts in four steps.",
        steps: [
          { name: "Open your photo", text: "Drop a photo on the page or click Choose a photo for your grid. Wide photos suit one row; tall or square ones suit three rows." },
          { name: "Set rows and shape", text: "Set Rows and pick Tile shape: Square 1:1, Portrait 4:5 or Portrait 3:4." },
          { name: "Frame the crop", text: "Drag the preview to move the crop and use Zoom to tighten it. The numbers show the upload order." },
          { name: "Download and post", text: "Click Download all as ZIP, then upload the files from number 1 upwards, one post at a time." },
        ],
      },
      faqs: [
        {
          question: "In what order do I post grid pieces on Instagram?",
          answer:
            "Bottom right first, top left last. The profile shows the newest post at the top left, so posting in reverse puts every piece in the right place. The files are numbered in that order, so upload 1, then 2, and so on.",
        },
        {
          question: "What size should each grid post be?",
          answer:
            "1080 px wide is the usual upload width: 1080 × 1080 for square tiles, 1080 × 1350 for 4:5 and 1080 × 1440 for 3:4. The tool uses those sizes when your photo is big enough and smaller ones, without enlarging, when it isn't.",
        },
        {
          question: "Will the grid still line up if I post something else later?",
          answer:
            "Each new post shifts the whole grid by one place, so a 3-column picture stays aligned only if you later post in multiples of three. Posting one or two other images breaks the rows.",
        },
        {
          question: "Should I choose square or portrait tiles?",
          answer:
            "Match how your profile grid displays posts on the app you use: open your profile and look at the thumbnails. Square tiles join up wherever posts are shown as squares; portrait tiles join up where the grid shows taller rectangles.",
        },
        {
          question: "Is my photo uploaded to make the grid?",
          answer: "No. The photo is cropped and split in your browser, and the ZIP is saved from your device. Nothing reaches a server, and the tool never connects to your Instagram account.",
        },
      ],
    },
  },
];
