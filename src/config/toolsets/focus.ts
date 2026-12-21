import type { ToolDefinition } from "@/types";

/**
 * The two "focus" tools sold together on the home page (#focus): the Book
 * Reader (Reading category, src/features/tools/reader/) and the Video Player
 * (Video category, src/features/tools/player/).
 */
export const focusTools: ToolDefinition[] = [
  {
    id: "book-reader",
    name: "Book Reader",
    description: "Read PDFs and EPUB e-books as a two-page book with a page-turn animation, focus music and a distraction-free full screen.",
    category: "Reading",
    href: "/book-reader",
    icon: "BookOpenText",
    status: "implemented",
    seoTitle: "PDF & EPUB Book Reader Online – Page Flip View",
    seoDescription: "Read PDFs and EPUB e-books as a two-page book with a page-turn animation, focus music and full screen. Free, private, no upload.",
    keywords: [
      "book reader online",
      "epub reader online",
      "pdf book reader",
      "pdf flipbook viewer",
      "read pdf like a book",
      "two page pdf view",
      "ebook reader browser",
      "distraction free reading",
    ],
    seoH1: "Free Online Book Reader for PDF & EPUB – Two-Page Flip View",
    seoH2s: ["How to Read a PDF or EPUB as a Book", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This book reader turns a PDF, an EPUB e-book or a plain text file into a calm, full-screen book in your browser. Pages sit side by side like an open paperback, with the cover on its own, and the page turns with a soft animation when you press the arrow keys or Space, click either edge or swipe. Press F and everything else disappears: the controls fade after a couple of seconds and come back when you move the mouse. For long sessions, switch on focus sound: a few calm music loops made for this site, or rain, brown, pink or white noise generated in your browser, with a volume slider and a fade so nothing starts abruptly. Choose a paper, sepia or night theme; EPUB and text files also let you set the font, text size, line spacing and margins, and the book re-flows without losing your place. The contents list jumps to any chapter, and the reader remembers where you stopped in each book on this device, so you can close the tab and continue later. The file is opened from your device and never uploaded.",
    howTo: {
      name: "How to Read a PDF or EPUB as a Book",
      description: "Open a book and read it in focus mode in three steps.",
      steps: [
        { name: "Open your book", text: "Drop a PDF or EPUB file on the page, or click to choose one. It opens on your device; nothing is uploaded." },
        { name: "Turn pages", text: "Press → or Space for the next spread and ← for the previous one, click the right or left edge, or swipe on a phone. Use the contents button to jump to a chapter." },
        { name: "Go full screen and focus", text: "Press F for full screen and M to switch focus sound on or off. Pick music or rain and set the volume; the controls hide until you move the mouse." },
      ],
    },
    faqs: [
      {
        question: "Is my book uploaded anywhere?",
        answer:
          "No. The PDF or EPUB is read into this browser tab and drawn on your device. Only your reading position and settings are saved, in this browser's storage, so the reader can reopen the right page; the book itself is not stored.",
      },
      {
        question: "Which files can it open?",
        answer:
          "PDF files (password-protected ones too, with the password), EPUB e-books (EPUB 2 and 3) without DRM, and plain .txt files, up to 200 MB. Books locked with DRM and Kindle formats such as AZW and MOBI can't be opened. PDFs keep their exact page layout; EPUB and text files reflow to fit two pages and your chosen text size, so fixed-layout EPUBs such as picture books show as flowing text.",
      },
      {
        question: "What are the keyboard shortcuts?",
        answer:
          "→, Space or Page Down turns to the next spread; ←, Shift+Space or Page Up goes back; Home and End jump to the start and end; G goes to a page; C opens the contents; F toggles full screen; M switches focus sound on or off; T changes the theme; + and − change the text size; Esc closes a panel. Press ? in the reader to see them all.",
      },
      {
        question: "Where does the focus music come from?",
        answer:
          "The music loops were made for KissThePDF and are free to use under CC0, and the rain and noise sounds are generated live in your browser. They load from this site only, never from a third party, and sound stays off until you turn it on.",
      },
      {
        question: "Can I read two pages side by side on a phone?",
        answer:
          "On a narrow screen the reader shows one page at a time so the text stays readable; turn the phone or tablet sideways for the two-page book view. Swipe left or right to turn pages.",
      },
    ],
    relatedTools: ["pdf-reader", "fullscreen-pdf", "pdf-presentation", "pdf-search", "video-player"],
    features: [
      "PDF, EPUB and TXT as a two-page book with the cover on its own",
      "Page-turn animation; arrow keys, Space, click or swipe to turn",
      "Full-screen focus mode with controls that hide themselves",
      "Optional focus music, rain or noise with volume and fades",
      "Paper, sepia and night themes; font, size and spacing for EPUB",
      "Contents, page slider, go to page and time left in the book",
      "Remembers your page in each book on this device",
    ],
  },
  {
    id: "video-player",
    name: "Video Player",
    description: "Play your own videos with double-tap skip, speeds up to 16×, 8D audio, volume boost, captions with AI translation and a screen lock.",
    category: "Video",
    href: "/video-player",
    icon: "MonitorPlay",
    status: "implemented",
    seoTitle: "Online Video Player – 8D Audio, 16× Speed",
    seoDescription: "Play your own videos with double-tap skip, speeds to 16×, 8D audio, volume boost, captions and AI translation. Free, private, no upload.",
    keywords: [
      "online video player",
      "video player browser",
      "play mp4 online",
      "8d audio player",
      "video speed controller",
      "subtitle player online",
      "video player with subtitles",
      "distraction free video player",
    ],
    seoH1: "Free Online Video Player – 8D Audio, Speed Control & Captions",
    seoH2s: ["How to Play a Video in the Browser", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This video player plays the MP4, WebM and MOV files on your device in your browser, with no feed of other videos and no upload. It has the gestures and shortcuts people already know: double-tap the left or right side to skip back or forward by 10 or 30 seconds, press and hold for double speed, and use K, J and L, the arrow keys and F. Then it goes further. Speed runs from 0.1× up to 16× where the browser allows it, volume can be boosted up to 300%, and the sound panel adds an 8D headphone effect that circles the listener, bass boost, clearer voices, a night mode that evens out loud and quiet parts, and an equalizer. The picture can fill the screen, zoom, rotate or mirror, with brightness and contrast controls and a soft ambient glow, and the real resolution of your file is shown, from 720p to 4K. Load SRT or VTT captions, restyle them and fix their timing, or, with your own AI key, generate captions from speech, translate them and show two languages at once. Lock the controls before handing the phone to a child, set a sleep timer, and pick up where you left off next time. You can also paste a YouTube link to watch it in focus mode, with skip buttons, an A–B loop, a sleep timer, timestamped notes and no suggested videos at the end.",
    howTo: {
      name: "How to Play a Video in the Browser",
      description: "Play a video with captions and sound effects in three steps.",
      steps: [
        { name: "Open your video", text: "Drop one or more video files on the page, or click to choose them. They play from your device; nothing is uploaded." },
        { name: "Watch your way", text: "Double-tap the sides to skip, hold for 2×, change speed, open the sound panel for 8D audio, boost or the equalizer, and use the picture menu to zoom or rotate." },
        { name: "Add captions", text: "Load an SRT or VTT file, or generate captions from speech and translate them with your own AI key. Show one language or two." },
      ],
    },
    faqs: [
      {
        question: "Is my video uploaded anywhere?",
        answer:
          "No. The file plays straight from your device in this browser tab. Only your position and settings are saved in this browser, so the video can resume. If you choose an AI caption action, only the sound (for captions) or the caption text (for translation) is sent, straight from your browser to the AI provider whose key you added.",
      },
      {
        question: "Can I choose 4K, 2K or 1080p?",
        answer:
          "The player shows your file at its own resolution and labels it, for example 4K for 3840×2160. Quality switches like 1080p or 720p belong to streaming sites, which keep several copies of each video; a single file on your device has one resolution, and nothing can add real detail that isn't in it.",
      },
      {
        question: "What is 8D audio?",
        answer:
          "An effect that moves the sound slowly around your head, so it seems to circle you. It uses the browser's 3D audio (HRTF) panning and works best with headphones. You can change how fast and how wide it moves, or switch it off.",
      },
      {
        question: "How fast can it play?",
        answer:
          "From 0.1× to 16× in Chrome, Edge and other Chromium browsers. Firefox mutes the sound above 4×, and Safari may cap the speed lower; the player tells you when the browser limits a speed.",
      },
      {
        question: "Which video formats play?",
        answer:
          "Whatever your browser can decode: MP4 (H.264), WebM (VP8, VP9, AV1) and most MOV files everywhere; HEVC (H.265) files from iPhones play in Safari and in Chrome or Edge on devices with HEVC support. MKV plays in Chromium browsers when its codecs are supported. To convert an unsupported file, use [Video Converter](/video-converter).",
      },
      {
        question: "Can I watch YouTube videos here?",
        answer:
          "Yes. Paste a YouTube link and, once you agree, the video plays in YouTube's own player from its privacy-enhanced domain, youtube-nocookie.com, with this page's focus layout around it: skip buttons and keys, speeds YouTube offers (up to 2×), an A–B loop, a sleep timer, a queue of links, timestamped notes you can download, and an end screen with no suggestions. YouTube receives your IP address and what you watch, and may show ads. Sound effects, 16× speed and AI captions only work on videos stored on your device, because other sites can't change YouTube's player.",
      },
      {
        question: "What does the screen lock do?",
        answer:
          "It ignores taps, swipes and clicks on the video so a child or a pocket can't pause, skip or close it. Press and hold the lock icon for a second to unlock.",
      },
    ],
    relatedTools: ["add-subtitles-to-video", "video-trimmer", "change-video-speed", "video-converter", "book-reader"],
    features: [
      "Double-tap to skip 10 or 30 seconds, hold for 2×, gestures for volume and brightness",
      "Speed 0.1×–16×, volume boost to 300%, A–B loop and frame steps",
      "8D headphone audio, bass boost, voice clarity, night mode and equalizer",
      "Fill, zoom, rotate, mirror, picture adjustments and ambient glow",
      "SRT/VTT captions with styles and timing; AI captions, translation and dual subtitles",
      "Screen lock, sleep timer, playlist, Picture-in-Picture and resume",
      "YouTube links in focus mode: notes, A–B loop, queue and no suggestions",
    ],
  },
];
