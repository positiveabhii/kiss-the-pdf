import type { ToolDefinition } from "@/types";

/** Video category. Components in src/features/tools/video/. See src/features/tools/kit/README.md. */
export const videoTools: ToolDefinition[] = [
  {
    id: "video-editor",
    name: "Video Editor",
    description: "Edit video in your browser on a timeline: cut, split, add text, music, transitions and captions, then export MP4 or WebM with no watermark.",
    category: "Video",
    href: "/video-editor",
    icon: "Clapperboard",
    status: "implemented",
    seoTitle: "Video Editor Online Free – No Watermark",
    seoDescription: "Edit video on a timeline: cut, split, add text, music, transitions and captions, then export MP4 or WebM. Free, no watermark, no upload.",
    keywords: [
      "video editor",
      "online video editor",
      "free video editor no watermark",
      "edit video online",
      "video editor for youtube",
      "reels video editor",
      "capcut alternative online",
      "browser video editor",
    ],
    seoH1: "Free Online Video Editor – No Watermark, No Upload",
    seoH2s: ["How to Edit a Video Online", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This video editor puts a full timeline in your browser tab, so you can cut and assemble a video without installing anything, signing up or uploading your footage. Import MP4, MOV, WebM or MKV clips, pictures and music, then trim each clip by dragging its edges, split at the playhead with S, ripple delete gaps, reorder, duplicate and change speed from 0.1× to 8×. Add crossfades, wipes, slides and zooms between clips, titles in 28 fonts with fade, pop and typewriter animations, picture-in-picture overlays and a logo. Set the frame to 16:9, 9:16, 1:1 or 4:5 and reframe each clip, adjust brightness, contrast, saturation and warmth or pick a filter, and set volume, mute and fades per clip. Drop in free music and sound effects from the site's library. The preview scrubs frame by frame, every change can be undone, and the project autosaves on this device. Export MP4 (H.264 and AAC) or WebM (VP9 and Opus) up to 4K with WebCodecs, with no watermark. Optional AI, with your own key, writes captions from speech, plus titles and chapters.",
    howTo: {
      name: "How to Edit a Video Online",
      description: "Edit and export a video in four steps.",
      steps: [
        { name: "Import your clips", text: "Click Import or drop videos, pictures and music onto the page. The first video sets the frame size; change it to 9:16, 1:1 or 4:5 under Project." },
        { name: "Cut and arrange", text: "Drag clip edges to trim, press S to split at the playhead, drag clips to reorder and press Delete to remove a part. Click the dot between two clips to add a transition." },
        { name: "Add text, music and captions", text: "Use the Text tab for titles, the Audio tab for free music and sound effects, and the Captions tab to import subtitles or generate them with AI." },
        { name: "Export", text: "Click Export, choose MP4 or WebM, the resolution and quality, check the expected size and save the file. Nothing is uploaded." },
      ],
    },
    faqs: [
      {
        question: "Is my video uploaded anywhere?",
        answer:
          "No. Your clips are decoded, previewed and encoded in this browser tab with WebCodecs, and the finished file is saved straight to your device. The project and its files are kept in your browser's storage so you can continue later. The only thing that ever leaves the device is the sound of the video, and only if you click an AI caption button with your own key.",
      },
      {
        question: "Is there a watermark or a time limit?",
        answer:
          "No watermark, no sign-up and no export limit. The practical limit is your device: the finished file is assembled in memory, so on a typical laptop a 1080p video of 20–30 minutes is comfortable, 4K works for short videos, and phones are best kept to 1080p and a few minutes.",
      },
      {
        question: "Which browsers can export video?",
        answer:
          "Any browser with WebCodecs video encoding: current Chrome, Edge, Opera, Firefox (130 or newer on a computer) and Safari 17 or newer. MP4 uses H.264 with AAC sound where the browser has them; Firefox has no AAC encoder, so its MP4 sound is Opus, or choose WebM. iPhone files in HEVC open in Safari and in Chrome on a Mac or Windows with HEVC support.",
      },
      {
        question: "How do auto-captions work?",
        answer:
          "They are optional. Add an OpenAI, Groq or Gemini key in the site's AI settings and click Generate captions: the sound of your edit is sent from your browser straight to that provider as 16 kHz mono WAV, and the words come back with timings. You can edit every line, style them, burn them into the video or download SRT and VTT files. See [Add Subtitles to Video](/add-subtitles-to-video) for a quicker one-video version.",
      },
      {
        question: "What are the keyboard shortcuts?",
        answer:
          "Space or K plays and pauses, the arrow keys step one frame (Shift for one second), S splits, Delete removes, Shift+Delete ripple deletes, Ctrl/Cmd+D duplicates, M adds a marker, L loops, + and − zoom the timeline, F goes full screen and Ctrl/Cmd+Z undoes.",
      },
    ],
    relatedTools: ["video-trimmer", "video-merger", "compress-video", "add-subtitles-to-video", "audio-editor"],
    features: [
      "Timeline with video, overlay, text and audio tracks, undo and autosave",
      "Trim, split, ripple delete, speed 0.1×–8×, transitions and fades",
      "Titles in 28 fonts, overlays, crop and reframe to 16:9, 9:16, 1:1 or 4:5",
      "Colour adjustments, filters, clip volume and free music and sound effects",
      "Export MP4 (H.264/AAC) or WebM (VP9/Opus) up to 4K, no watermark",
      "Optional AI captions, titles and chapters with your own key",
    ],
  },
  {
    id: "video-trimmer",
    name: "Video Trimmer",
    description: "Trim a video to the part you want, or cut a section out of the middle. Fast copy with no quality loss, or frame-exact.",
    category: "Video",
    href: "/video-trimmer",
    icon: "Scissors",
    status: "implemented",
    seoTitle: "Trim Video Online Free – Video Cutter, No Upload",
    seoDescription: "Trim a video or cut out a part in your browser: MP4, MOV, WebM and MKV, fast with no quality loss or frame-exact. Free, nothing is uploaded.",
    keywords: ["trim video", "video trimmer", "video cutter", "cut video online", "trim mp4", "cut part of video", "shorten video", "trim video without losing quality"],
    seoH1: "Trim Video – Cut Any Part Out of a Video",
    seoH2s: ["How to Trim a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Trim video files in your browser: keep only the part you need, or cut a section out of the middle and join the rest. Open an MP4, MOV, WebM or MKV file, play it, and drag the two handles on the bar under the preview, type exact times, or press Start at playhead and End at playhead while it plays. Fast mode copies the video and sound as they are, without re-encoding, so even a long recording is trimmed in seconds with exactly the original quality; because a copy can only start on a keyframe, the result may begin up to a couple of seconds before your start point. Exact mode re-encodes the part you keep so it starts and ends on the exact frame. Cutting out a middle section always re-encodes, and lets you choose MP4 or WebM and the quality. Everything happens on your device with WebCodecs, so your video is never uploaded, and there is no watermark. For several cuts, titles or music, open the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Trim a Video",
      description: "Trim a video in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page. It opens on this device; nothing is uploaded." },
        { name: "Mark the part", text: "Drag the start and end handles, type the times, or play the video and press Start at playhead and End at playhead. Choose Keep the selection or Cut it out." },
        { name: "Save", text: "Choose Fast or Exact and click Trim video, then download the file." },
      ],
    },
    faqs: [
      {
        question: "Does trimming lower the quality?",
        answer: "Not in Fast mode: the video and sound are copied without re-encoding, so the trimmed file has exactly the original quality. Exact mode and cutting out a middle part re-encode the video at high quality, which is very close to the original but not identical.",
      },
      {
        question: "Why does the fast trim start a little early?",
        answer: "Compressed video can only be cut cleanly at keyframes, which are usually one to four seconds apart. Fast mode starts at the keyframe just before your start point so nothing is lost. If you need the exact frame, choose Exact.",
      },
      {
        question: "Can I trim a video on my phone?",
        answer: "Yes, in Chrome on Android and Safari 17 or newer on iPhone. Fast mode works well for long videos on a phone because it doesn't re-encode. Re-encoding long 4K clips on a phone can run out of memory; trim in Fast mode first.",
      },
      {
        question: "Which formats can I trim?",
        answer: "MP4, MOV, M4V, WebM and MKV with H.264, HEVC, VP8, VP9 or AV1 video, as long as your browser can decode them. The trimmed file keeps the original format. To change the format, use the [Video Converter](/video-converter).",
      },
    ],
    relatedTools: ["video-editor", "video-merger", "compress-video", "video-to-gif", "audio-trimmer"],
    features: ["Keep a part or cut a section out of the middle", "Fast copy with no quality loss, or frame-exact re-encode", "Drag handles, exact times or set at the playhead", "MP4, MOV, WebM and MKV, no watermark"],
  },
  {
    id: "video-merger",
    name: "Video Merger",
    description: "Join several videos and pictures into one MP4 or WebM, in the order you choose, with an optional crossfade between them.",
    category: "Video",
    href: "/video-merger",
    icon: "Combine",
    status: "implemented",
    seoTitle: "Merge Videos Online Free – Join MP4, No Upload",
    seoDescription: "Merge videos into one file: MP4, MOV and WebM in any order, with crossfades and a 16:9, 9:16 or square frame. Free, no watermark, no upload.",
    keywords: ["merge videos", "video merger", "join videos", "combine videos", "merge mp4 files", "join mp4 online", "video joiner", "combine clips into one video"],
    seoH1: "Merge Videos into One File",
    seoH2s: ["How to Merge Videos", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Merge videos into one file in your browser, in the order you choose. Drop in MP4, MOV, WebM or MKV clips, and pictures too if you like, then move them up and down the list. Clips of different sizes are fitted into one frame: keep the first video's shape, or pick 16:9 for YouTube, 9:16 for Reels, Shorts and TikTok, 1:1 or 4:5. Choose Fit to show the whole picture with bars, or Fill to crop it to the frame. Between clips you can have a straight cut, a crossfade, a fade to black, a wipe or a slide, from 0.2 to 2 seconds, and the sound crossfades with the picture. The merged video is encoded once, on your device with WebCodecs, as MP4 (H.264 and AAC) or WebM (VP9 and Opus) at up to 4K, and nothing is uploaded or watermarked. Because every clip is re-encoded into one consistent file, merging takes about as long as exporting from an editor. To add titles, music or trim each clip first, use the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Merge Videos",
      description: "Join videos in three steps.",
      steps: [
        { name: "Add the videos", text: "Click Choose videos to merge or drop them on the page. Add pictures too if you want a still between clips." },
        { name: "Put them in order", text: "Use the arrows to move clips up or down. Choose the frame shape, Fit or Fill, and a transition." },
        { name: "Merge and save", text: "Choose MP4 or WebM, the quality and size, click Merge and download the file." },
      ],
    },
    faqs: [
      {
        question: "Can I merge videos of different sizes or shapes?",
        answer: "Yes. Every clip is fitted into one frame. With Fit, a vertical phone video in a 16:9 frame gets bars at the sides; with Fill it is cropped to fill the frame. You can also choose the frame yourself: 16:9, 9:16, 1:1, 4:5, 4:3 or 21:9.",
      },
      {
        question: "Why does merging take a while?",
        answer: "Clips from different cameras use different sizes, frame rates and settings, so they are decoded and encoded again into one consistent file. That keeps the result playable everywhere. Expect roughly real time or faster for 1080p on a laptop.",
      },
      {
        question: "Is there a limit on the number of videos?",
        answer: "No fixed limit. The finished file is built in memory, so the total length is what counts: on a typical laptop 20–30 minutes of 1080p is comfortable. Choose 720p for longer merges.",
      },
      {
        question: "Can I merge only the sound?",
        answer: "Yes, with the [Audio Merger](/audio-merger), which joins MP3, WAV and other audio files with crossfades.",
      },
    ],
    relatedTools: ["video-editor", "video-trimmer", "compress-video", "add-music-to-video", "audio-merger"],
    features: ["Any number of videos and pictures, in your order", "Crossfade, fade to black, wipe or slide between clips", "Frame from the first video or 16:9, 9:16, 1:1, 4:5", "MP4 or WebM up to 4K, no watermark"],
  },
  {
    id: "compress-video",
    name: "Compress Video",
    description: "Make a video file smaller: aim for a size like 8, 16 or 25 MB, or choose a quality. Saves an H.264 MP4 that plays everywhere.",
    category: "Video",
    href: "/compress-video",
    icon: "Minimize2",
    status: "implemented",
    seoTitle: "Compress Video Online Free – Reduce MP4 Size",
    seoDescription: "Compress video to a target size like 8, 16 or 25 MB, or by quality, and save an MP4 that plays everywhere. Free, no watermark, no upload.",
    keywords: ["compress video", "video compressor", "reduce video size", "compress mp4", "compress video for whatsapp", "compress video for discord", "make video smaller", "compress video for email"],
    seoH1: "Compress Video – Make Video Files Smaller",
    seoH2s: ["How to Compress a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Compress video files in your browser so they fit where you need to send them. Open an MP4, MOV, WebM or MKV video and either aim for a file size, with quick picks for 8 MB (Discord), 16 MB (WhatsApp), 25 MB (email) or any number you type, or choose a quality and the largest size, from 1080p down to 360p. For a target size the tool works out the bitrate from the length of your video and lowers the resolution only as far as needed to stay watchable; it tells you up front when a target is too small for a long video. You see the expected size before you start, and the real size afterwards, with a plain warning if the encoder lands over your target. The result is an H.264 MP4 with AAC sound, the format every phone, computer and website plays, or you can drop the sound to save more. Compression re-encodes every frame on your device with WebCodecs, so nothing is uploaded and there is no watermark. To cut the length first, use the [Video Trimmer](/video-trimmer).",
    howTo: {
      name: "How to Compress a Video",
      description: "Shrink a video in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page. It is read on this device." },
        { name: "Choose the target", text: "Pick a file size such as 25 MB, or switch to A quality and choose the quality and largest size. Check the expected size." },
        { name: "Compress and save", text: "Click Compress video, wait for the progress bar and download the smaller MP4." },
      ],
    },
    faqs: [
      {
        question: "Will the file be exactly the size I chose?",
        answer: "Usually within about 10%. Video encoders aim for an average bitrate, and simple scenes use less than complex ones. The tool shows the real size when it's done and suggests a lower target if it came out too big.",
      },
      {
        question: "How small can a video get?",
        answer: "It depends on the length. A one-minute clip fits in 8 MB at 720p, but a 20-minute video in 8 MB would be a blurry mess, so the tool says when a target isn't realistic. Trimming the video or removing the sound helps a lot.",
      },
      {
        question: "Why is my compressed video bigger than the original?",
        answer: "Phone videos are sometimes already very efficiently compressed (for example HEVC from an iPhone). If the result isn't smaller, the tool tells you: keep the original, or choose a lower size or quality.",
      },
      {
        question: "Is my video uploaded to compress it?",
        answer: "No. It is decoded and encoded inside this browser tab with WebCodecs. That's also why very long 4K videos can be slow or run out of memory on a phone; a laptop handles them better.",
      },
    ],
    relatedTools: ["video-trimmer", "video-converter", "video-editor", "compress-audio", "compress-image"],
    features: ["Target size presets for Discord, WhatsApp and email", "Or choose quality and largest size, 1080p to 360p", "Expected size before, real size after", "H.264 MP4 that plays everywhere, no watermark"],
  },
  {
    id: "video-to-gif",
    name: "Video to GIF",
    description: "Turn part of a video into an animated GIF: choose the start and end, width, frame rate and colours.",
    category: "Video",
    href: "/video-to-gif",
    icon: "ImagePlay",
    status: "implemented",
    seoTitle: "Video to GIF Converter Online Free – No Upload",
    seoDescription: "Turn a video clip into an animated GIF: pick the part, width, frame rate and colours. MP4, MOV and WebM work. Free, no watermark, no upload.",
    keywords: ["video to gif", "mp4 to gif", "gif maker from video", "convert video to gif", "mov to gif", "make a gif from a video", "webm to gif", "video to gif converter"],
    seoH1: "Video to GIF – Make a GIF from Any Video",
    seoH2s: ["How to Make a GIF from a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Convert video to GIF in your browser: pick a few seconds of an MP4, MOV, WebM or MKV clip and turn them into an animated GIF for chats, docs, READMEs and slides. Drag the handles to choose the part, or set it while the video plays, then choose the width (320 to 800 pixels), the frame rate (8 to 25 frames a second), the number of colours and whether it loops. The tool shows the size in pixels and the number of frames before you start, and builds a palette for each frame so colours stay true. GIF timing is stored in hundredths of a second, so some frame rates are rounded, and GIFs have no sound. Keep GIFs short: past about 30 seconds they become very large, and an MP4 from the [Video Trimmer](/video-trimmer) is the better choice. Frames are rendered and encoded on your device, so your video is never uploaded and the GIF has no watermark. To add a caption on the GIF, put text on the clip in the [Video Editor](/video-editor) first.",
    howTo: {
      name: "How to Make a GIF from a Video",
      description: "Make a GIF in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop one on the page." },
        { name: "Pick the part and size", text: "Drag the start and end handles around the moment you want, then choose the width, frame rate and colours." },
        { name: "Make the GIF", text: "Click Make GIF, check the preview and download it." },
      ],
    },
    faqs: [
      {
        question: "How do I make the GIF smaller?",
        answer: "Use a shorter part, a smaller width (320 or 480 px), a lower frame rate (8–12 fps) and 64 or 128 colours. Each halves the size roughly. GIF is an old format and much larger than video, so a few seconds is best.",
      },
      {
        question: "Does the GIF have sound?",
        answer: "No. The GIF format can't hold sound. For a short clip with sound, trim it as an MP4 with the [Video Trimmer](/video-trimmer).",
      },
      {
        question: "Why does 15 fps show as 14.3?",
        answer: "GIF stores the delay between frames in hundredths of a second, so 1/15 s becomes 0.07 s, which plays at 14.3 frames a second. 10, 20 and 25 fps are exact.",
      },
      {
        question: "Can I make a GIF from pictures instead?",
        answer: "Yes, with the [GIF Maker](/gif-maker), which turns a set of images into an animation.",
      },
    ],
    relatedTools: ["video-trimmer", "video-editor", "gif-maker", "compress-video"],
    features: ["Pick any part of a video", "Width 320–800 px, 8–25 fps, 64–256 colours", "Loop forever or play once", "No upload, no watermark"],
  },
  {
    id: "mute-video",
    name: "Mute Video",
    description: "Remove the sound from a video in seconds. The picture is copied untouched, so quality doesn't change.",
    category: "Video",
    href: "/mute-video",
    icon: "VolumeX",
    status: "implemented",
    seoTitle: "Mute Video Online Free – Remove Audio from Video",
    seoDescription: "Remove the sound from a video in seconds: MP4, MOV, WebM and MKV, with the picture copied untouched. Free, no watermark, nothing is uploaded.",
    keywords: ["mute video", "remove audio from video", "remove sound from video", "silent video", "delete audio from mp4", "video without sound", "mute mp4"],
    seoH1: "Mute Video – Remove the Sound from a Video",
    seoH2s: ["How to Remove Audio from a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Mute video files in your browser by removing the sound track completely. Open an MP4, MOV, WebM or MKV video and click Remove sound: the sound is dropped and the picture is copied exactly as it is, without re-encoding, so the quality is unchanged and even an hour-long recording is done in seconds. The muted file keeps its original format and is usually a little smaller, because the sound took up space. This is the right tool when background noise, a conversation or copyrighted music would get in the way of sharing a clip, or when a platform asks for a silent video. Everything happens on your device, so your video is never uploaded and there is no watermark. If you want to keep the sound instead and drop the picture, use [Extract Audio from Video](/extract-audio-from-video); to replace the sound with music, use [Add Music to Video](/add-music-to-video); and to mute only part of a clip, open the [Video Editor](/video-editor) and turn the clip's volume down where you need it.",
    howTo: {
      name: "How to Remove Audio from a Video",
      description: "Mute a video in two steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Remove the sound", text: "Click Remove sound and download the silent copy. The picture is copied without re-encoding." },
        { name: "Check it", text: "Play the preview to confirm there's no sound, then share or use the file." },
      ],
    },
    faqs: [
      {
        question: "Does muting reduce the video quality?",
        answer: "No. The picture is copied byte for byte; only the sound track is left out. The file is the same quality and usually slightly smaller.",
      },
      {
        question: "Can I mute just part of a video?",
        answer: "Yes, in the [Video Editor](/video-editor): split the clip where the sound should stop and start, and turn that part's volume to 0 or mute it.",
      },
      {
        question: "Can I keep the sound as a separate file?",
        answer: "Yes. Use [Extract Audio from Video](/extract-audio-from-video) to save the sound as MP3, WAV or M4A before or after muting.",
      },
      {
        question: "Is the video uploaded?",
        answer: "No. The file is read and written in this browser tab and saved straight to your device.",
      },
    ],
    relatedTools: ["extract-audio-from-video", "add-music-to-video", "video-editor", "video-converter"],
    features: ["Removes the sound track completely", "Picture copied untouched, no quality loss", "Done in seconds, even for long videos", "Keeps MP4, MOV, WebM or MKV"],
  },
  {
    id: "add-music-to-video",
    name: "Add Music to Video",
    description: "Put music or a sound under a video: your own song or free library music, with volume, start point, loop and fades.",
    category: "Video",
    href: "/add-music-to-video",
    icon: "Music",
    status: "implemented",
    seoTitle: "Add Music to Video Online Free – No Upload",
    seoDescription: "Add music to a video: your own MP3 or free library music, with volume, loop, fade and the original sound kept or replaced. Free, no watermark.",
    keywords: ["add music to video", "add audio to video", "put music on video", "add background music to video", "add song to video", "replace audio in video", "video background music"],
    seoH1: "Add Music to Video – Background Music in Your Browser",
    seoH2s: ["How to Add Music to a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Add music to video files in your browser, with nothing uploaded. Open an MP4, MOV, WebM or MKV video, then choose music: your own MP3, WAV, M4A, OGG or FLAC file, or a track from the site's free library of original music beds and sound effects, which you can play before you pick and use in any video without credit. Set how loud the music is and how loud the original sound stays, or turn the original off to replace it completely. Choose when the music starts in the video and how far into the song it begins, repeat it to fill the whole video, and fade it in and out so it doesn't start or stop abruptly. Press play to hear an approximate preview of the mix; the saved file is mixed exactly. The video is re-encoded with the new soundtrack on your device with WebCodecs, as MP4 or WebM, with no watermark. Only use music you have the rights to. For several songs, sound effects at exact moments or voice-overs, use the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Add Music to a Video",
      description: "Add music in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Choose the music", text: "Pick a track from the free music library, or switch to My own file and open a song." },
        { name: "Mix and save", text: "Set the music volume, the original sound, the start, loop and fades, press play to check, then click Add music and save." },
      ],
    },
    faqs: [
      {
        question: "Can I replace the original sound completely?",
        answer: "Yes. Drag Original sound to Off and only the music is heard. Keep it at a lower level to have music under someone talking.",
      },
      {
        question: "Is the library music really free to use?",
        answer: "Yes. The tracks and sound effects were made for this site and are released under CC0, so you can use them in any video, including monetised ones, with no credit. Music you bring yourself is your responsibility.",
      },
      {
        question: "What if the song is shorter than the video?",
        answer: "Tick Repeat the music to fill the video and it loops to the end, with your fade out at the very end. Untick it and the music simply stops.",
      },
      {
        question: "Does the video lose quality?",
        answer: "The video is re-encoded at the quality you choose. High is visually very close to the original. To keep the picture untouched, use [Mute Video](/mute-video) for silence instead.",
      },
    ],
    relatedTools: ["video-editor", "mute-video", "extract-audio-from-video", "video-merger", "audio-editor"],
    features: ["Your own music or free CC0 library tracks", "Music and original volume, or replace the sound", "Start point, loop and fade in and out", "MP4 or WebM, no watermark"],
  },
  {
    id: "rotate-video",
    name: "Rotate Video",
    description: "Turn a sideways or upside-down video 90° or 180° and mirror it. Instant with no quality loss for MP4 and MOV.",
    category: "Video",
    href: "/rotate-video",
    icon: "RotateCw",
    status: "implemented",
    seoTitle: "Rotate Video Online Free – Flip Video, No Upload",
    seoDescription: "Rotate a video 90 or 180 degrees or flip it, instantly with no quality loss for MP4 and MOV, or re-encoded. Free, no watermark, no upload.",
    keywords: ["rotate video", "flip video", "rotate video 90 degrees", "rotate mp4", "fix sideways video", "mirror video", "turn video upside down"],
    seoH1: "Rotate Video – Turn or Flip a Video",
    seoH2s: ["How to Rotate a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Rotate video files in your browser when a phone recording came out sideways or upside down, and flip them when a selfie camera mirrored the picture. Open an MP4, MOV, WebM or MKV video, press Left or Right to turn it in 90° steps, and Horizontal or Vertical to mirror it; the preview turns with you. For MP4 and MOV files the fast way is instant and loses no quality: the picture is copied as it is and the file is marked with the new orientation, which phones, browsers, VLC, YouTube and almost every other player follow. If a player or site still shows it the old way, choose Re-encode, which turns every frame for real so the result looks the same everywhere. WebM and MKV files can't store an orientation mark, so they are always re-encoded. Everything runs on your device with WebCodecs, so your video is never uploaded, and there is no watermark. To change the shape instead, for example to 9:16, use [Crop Video](/crop-video).",
    howTo: {
      name: "How to Rotate a Video",
      description: "Rotate a video in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Turn or mirror it", text: "Press Left or Right until the preview is the right way up, and Horizontal or Vertical to mirror it." },
        { name: "Save", text: "Keep Instant for MP4 and MOV, or choose Re-encode, then click Save rotated video." },
      ],
    },
    faqs: [
      {
        question: "Does rotating a video lose quality?",
        answer: "Not in Instant mode: the picture data isn't touched, only the orientation mark in the file changes. Re-encode turns every frame, at high quality.",
      },
      {
        question: "My rotated video still plays sideways somewhere. Why?",
        answer: "A few older players and editing apps ignore the orientation mark. Save again with Re-encode, which turns the pixels themselves so every player shows it the same way.",
      },
      {
        question: "Can I rotate by an angle other than 90°?",
        answer: "Here, 90° steps only. To straighten a slightly tilted video, use the rotation slider on a clip in the [Video Editor](/video-editor) and scale it up a little to hide the corners.",
      },
      {
        question: "Can I rotate a video on iPhone?",
        answer: "Yes, in Safari 17 or newer. Instant mode works on any length of video because nothing is re-encoded.",
      },
    ],
    relatedTools: ["crop-video", "video-editor", "video-converter", "rotate-image"],
    features: ["Turn 90°, 180° or 270° and mirror either way", "Instant with no quality loss for MP4 and MOV", "Re-encode option for players that ignore rotation", "No upload, no watermark"],
  },
  {
    id: "crop-video",
    name: "Crop Video",
    description: "Crop a video to 9:16, 1:1, 4:5 or 16:9, choose what stays in frame, zoom in and resize to 1080p, 720p or smaller.",
    category: "Video",
    href: "/crop-video",
    icon: "Crop",
    status: "implemented",
    seoTitle: "Crop Video Online Free – Resize to 9:16 or 1:1",
    seoDescription: "Crop and resize a video for Reels, Shorts, TikTok or Instagram: 9:16, 1:1, 4:5 or 16:9, and drag to frame it. Free, no watermark, no upload.",
    keywords: ["crop video", "resize video", "crop video to 9:16", "video cropper", "crop video for instagram", "change video aspect ratio", "resize video for tiktok", "crop mp4"],
    seoH1: "Crop Video – Change the Shape and Size",
    seoH2s: ["How to Crop a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Crop video files in your browser to the shape each platform wants. Open an MP4, MOV, WebM or MKV video and pick a shape: 9:16 for Reels, Shorts, TikTok and Stories, 1:1 for square posts, 4:5 for the Instagram and Facebook feed, 16:9 for YouTube, 4:3, or Original to keep the shape and only resize. A frame appears over the playing preview; drag it, or use the arrow keys, to choose what stays in view, and zoom in to crop tighter. Then choose the output size, from 2160p down to 360p. Videos are never enlarged, so a size larger than the cropped area keeps the area's own resolution instead of adding blur. You see the exact output size in pixels before you save. Cropping re-encodes every frame on your device with WebCodecs, as MP4 (H.264) or WebM (VP9), and nothing is uploaded or watermarked. To follow a moving subject or add bars instead of cropping, use the reframe and fit options in the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Crop a Video",
      description: "Crop a video in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Choose the shape and framing", text: "Pick 9:16, 1:1, 4:5 or another shape, drag the frame over the part to keep and zoom in if you need." },
        { name: "Resize and save", text: "Choose the output size, MP4 or WebM and the quality, then click Crop and save." },
      ],
    },
    faqs: [
      {
        question: "How do I turn a landscape video into a vertical one?",
        answer: "Choose 9:16 and drag the frame over the person or subject. The sides are cut off. If you'd rather keep the whole picture with blurred or coloured bars, use the [Video Editor](/video-editor) with a 9:16 frame and Fit.",
      },
      {
        question: "Can I resize a video without cropping it?",
        answer: "Yes. Choose Original and a smaller output size, such as 720p. The shape stays the same and only the resolution changes.",
      },
      {
        question: "Why can't I make the video bigger than the original?",
        answer: "Enlarging can't add detail; it only makes the file bigger and the picture softer. The tool keeps the cropped area's own resolution as the maximum.",
      },
      {
        question: "Is my video uploaded?",
        answer: "No. It is cropped and encoded in this browser tab and saved to your device.",
      },
    ],
    relatedTools: ["rotate-video", "video-editor", "compress-video", "crop-image"],
    features: ["9:16, 1:1, 4:5, 16:9, 4:3 or original shape", "Drag the frame and zoom in on the live preview", "Resize from 2160p to 360p, never enlarged", "MP4 or WebM, no watermark"],
  },
  {
    id: "change-video-speed",
    name: "Change Video Speed",
    description: "Speed up or slow down a video from 0.1× to 8×, keeping voices at their normal pitch if you want.",
    category: "Video",
    href: "/change-video-speed",
    icon: "Gauge",
    status: "implemented",
    seoTitle: "Change Video Speed Online – Speed Up or Slow Down",
    seoDescription: "Speed up or slow down a video from 0.1× to 8×, with the sound kept at its normal pitch, and save MP4 or WebM. Free, no watermark, no upload.",
    keywords: ["change video speed", "speed up video", "slow down video", "video speed changer", "slow motion video", "fast forward video", "timelapse from video"],
    seoH1: "Change Video Speed – Faster or Slower",
    seoH2s: ["How to Change Video Speed", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Change video speed in your browser: make a long recording quicker to watch, turn a walk into a timelapse, or slow down a moment you want to see properly. Open an MP4, MOV, WebM or MKV video and pick a speed, from 0.25× to 4× with one click or anything from 0.1× to 8× with the slider; the preview plays at that speed and shows the new length. Keep voices at their normal pitch is on by default, so sped-up speech sounds natural rather than squeaky and slowed speech doesn't drop; turn it off for the classic chipmunk or slow-motion sound. Speeding up skips frames and the frame rate of the file stays the same. Slow motion repeats frames rather than inventing new ones in between, so fast movement can look steppy below 0.5× unless the video was filmed at a high frame rate. The video is re-encoded on your device with WebCodecs as MP4 or WebM, with no watermark and nothing uploaded. To change the speed of only part of a video, split it in the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Change Video Speed",
      description: "Change the speed in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Pick the speed", text: "Click a speed such as 2× or 0.5×, or set an exact value with the slider. Play the preview to check." },
        { name: "Save", text: "Choose whether to keep the pitch, MP4 or WebM and the quality, then click Save." },
      ],
    },
    faqs: [
      {
        question: "Will voices sound like chipmunks when sped up?",
        answer: "Not with Keep voices at their normal pitch ticked: the sound is time-stretched so speech stays at its natural pitch. Untick it for the classic sped-up sound.",
      },
      {
        question: "How do I make smooth slow motion?",
        answer: "Smooth slow motion needs a video filmed at a high frame rate, such as 120 or 240 fps on a phone. Slowing that to 0.25× gives smooth 30 fps motion. Slowing normal 30 fps video repeats frames.",
      },
      {
        question: "Can I speed up only part of a video?",
        answer: "Yes, in the [Video Editor](/video-editor): split the clip at the start and end of the part and change that part's speed.",
      },
      {
        question: "Is there a length limit?",
        answer: "No fixed limit. Because the video is re-encoded on your device, long 4K videos take time and memory; 1080p is quicker.",
      },
    ],
    relatedTools: ["video-editor", "video-trimmer", "video-to-gif", "change-audio-speed"],
    features: ["0.1× to 8×, with one-click presets", "Keeps voices at their normal pitch", "Preview at the new speed and new length", "MP4 or WebM, no watermark"],
  },
  {
    id: "add-subtitles-to-video",
    name: "Add Subtitles to Video",
    description: "Add captions to a video: import SRT or VTT, type them, or transcribe speech with AI, then burn them in or download a subtitle file.",
    category: "Video",
    href: "/add-subtitles-to-video",
    icon: "Captions",
    status: "implemented",
    seoTitle: "Add Subtitles to Video Online Free – Burn In SRT",
    seoDescription: "Add subtitles to a video: import SRT or VTT, type captions or transcribe with AI, then burn them in or save SRT. Free, no watermark, no upload.",
    keywords: ["add subtitles to video", "add captions to video", "burn subtitles into video", "hardcode subtitles", "srt to video", "auto captions", "subtitle maker", "video caption generator"],
    seoH1: "Add Subtitles to Video – Burn In or Save SRT",
    seoH2s: ["How to Add Subtitles to a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Add subtitles to video files in your browser, for viewers who watch with the sound off and for anyone who needs captions. Open an MP4, MOV, WebM or MKV video, then get the captions one of three ways: import an SRT or WebVTT file, type them line by line at the playhead, or transcribe the speech with AI using your own OpenAI, Groq or Gemini key. With AI, only the sound is sent, straight from your browser to that provider as 16 kHz mono audio, and only when you click; the tool tells you roughly how much will be sent first. Every caption can be edited, retimed and deleted, and the preview shows exactly how they will look. Choose a style, such as a box, outline, yellow or big bold text, and the size and height. Then either download an SRT or VTT file to upload next to your video, or burn the captions into the picture for Reels, Shorts and TikTok. Burning in re-encodes on your device with no watermark. For styling, chapters and titles, use the [Video Editor](/video-editor).",
    howTo: {
      name: "How to Add Subtitles to a Video",
      description: "Add captions in four steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Get the captions", text: "Open an SRT or VTT file, transcribe the speech with AI using your own key, or type captions at the playhead." },
        { name: "Check and style them", text: "Read through the list and fix any words or timings, then choose a style, size and height." },
        { name: "Save", text: "Download SRT or VTT, or click Burn captions into video and download the new video." },
      ],
    },
    faqs: [
      {
        question: "What's the difference between burning in and an SRT file?",
        answer: "Burnt-in captions are drawn into the picture, so they show everywhere, including Instagram and TikTok, but can't be turned off. An SRT or VTT file sits next to the video; YouTube, Vimeo and most players let viewers switch it on and off and it can be translated.",
      },
      {
        question: "How accurate are AI captions?",
        answer: "Whisper and Gemini are good with clear speech, but they get names, jargon and quiet or overlapping voices wrong. Always read the captions before publishing; every line is editable here.",
      },
      {
        question: "What is sent to the AI provider?",
        answer: "Only the sound of the video, converted to 16 kHz mono WAV (about 1.9 MB a minute), sent from your browser straight to the provider you chose with your key. The picture never leaves your device, and nothing is sent until you click Transcribe.",
      },
      {
        question: "Can I caption a video in Hindi or another language?",
        answer: "Yes. Leave the language empty to detect it automatically, or enter a code such as hi, es or fr. Whisper and Gemini support dozens of languages.",
      },
    ],
    relatedTools: ["video-editor", "audio-editor", "video-trimmer", "voice-recorder"],
    features: ["Import SRT or VTT, type captions or transcribe with AI", "Edit text and timing of every caption", "Box, outline, yellow and bold styles with live preview", "Burn into the video or download SRT and VTT"],
  },
  {
    id: "video-converter",
    name: "Video Converter",
    description: "Convert video between MP4, WebM, MOV and MKV. Copies the video without re-encoding when the format allows, so it's fast and lossless.",
    category: "Video",
    href: "/video-converter",
    icon: "FileVideo",
    status: "implemented",
    seoTitle: "Video Converter Online Free – MP4, WebM, MOV, MKV",
    seoDescription: "Convert video between MP4, WebM, MOV and MKV, copying it without quality loss when the format allows. Free, no watermark, nothing is uploaded.",
    keywords: ["video converter", "convert video to mp4", "mov to mp4", "webm to mp4", "mkv to mp4", "mp4 to webm", "convert video online free", "video format converter"],
    seoH1: "Video Converter – MP4, WebM, MOV and MKV",
    seoH2s: ["How to Convert a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This video converter changes a video's format in your browser between MP4, WebM, MOV and MKV, the formats browsers can read and write. Open a file and pick the format you need: MP4 for phones, Windows, Mac and every website, WebM for the open web, MOV for Apple apps and Final Cut, or MKV, which holds almost any codec. Before you start, the tool tells you whether the video can simply be copied into the new format, which takes seconds and keeps exactly the original quality, for example MKV or MOV with H.264 to MP4, or whether it must be re-encoded, for example H.264 to WebM, which takes longer and lets you choose the quality. Sound is copied or converted the same way. Conversion runs on your device with WebCodecs, so your video is never uploaded and there is no watermark. Browsers can't write AVI, WMV or FLV, and can only open files whose codecs they can decode. To make the file smaller as well, use [Compress Video](/compress-video).",
    howTo: {
      name: "How to Convert a Video",
      description: "Convert a video in three steps.",
      steps: [
        { name: "Open the video", text: "Click Choose a video or drop it on the page." },
        { name: "Pick the format", text: "Choose MP4, WebM, MOV or MKV. The tool says whether it can copy the video or must re-encode it." },
        { name: "Convert and save", text: "Click Convert and download the new file." },
      ],
    },
    faqs: [
      {
        question: "How do I convert MOV to MP4 without losing quality?",
        answer: "Open the MOV and choose MP4. iPhone and camera MOV files use H.264 or HEVC video, which MP4 can hold as it is, so the video is copied without re-encoding: same quality, done in seconds.",
      },
      {
        question: "Why does converting to WebM take longer?",
        answer: "WebM only holds VP8, VP9 or AV1 video, so H.264 or HEVC video has to be re-encoded frame by frame. Converting WebM to MP4 can usually copy VP9 into MP4, but for the widest support choose MP4, which re-encodes to H.264 when needed.",
      },
      {
        question: "Can I convert to AVI or WMV?",
        answer: "No. Browsers can't encode those older formats. MP4 plays on everything that plays AVI today.",
      },
      {
        question: "Can it open any video file?",
        answer: "It opens MP4, MOV, M4V, WebM and MKV with codecs your browser can decode. HEVC (H.265) needs Safari, or Chrome or Edge on a computer with HEVC support; Firefox can't decode it.",
      },
    ],
    relatedTools: ["compress-video", "video-trimmer", "extract-audio-from-video", "audio-converter"],
    features: ["MP4, WebM, MOV and MKV", "Copies without re-encoding when the format allows", "Says before you start whether it must re-encode", "No upload, no watermark"],
  },
];
