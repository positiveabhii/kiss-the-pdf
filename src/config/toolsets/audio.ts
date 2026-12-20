import type { ToolDefinition } from "@/types";

/** Audio category. Components in src/features/tools/audio/. See src/features/tools/kit/README.md. */
export const audioTools: ToolDefinition[] = [
  {
    id: "audio-editor",
    name: "Audio Editor",
    description: "Multitrack audio editor in your browser: cut, split, fade and mix clips, clean up voice, check loudness and export WAV, MP3 or FLAC.",
    category: "Audio",
    href: "/audio-editor",
    icon: "AudioLines",
    status: "implemented",
    seoTitle: "Audio Editor Online Free – Multitrack, No Upload",
    seoDescription: "Edit audio on a multitrack timeline: cut, split, fade, mix, clean up voice and export WAV, MP3 or FLAC. Free, and files stay on your device.",
    keywords: [
      "audio editor",
      "online audio editor",
      "multitrack audio editor",
      "edit audio online free",
      "podcast editor online",
      "audio editing software free",
      "audacity alternative online",
      "edit mp3 online",
    ],
    seoH1: "Free Online Audio Editor – Multitrack, in Your Browser",
    seoH2s: ["How to Edit Audio Online", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This audio editor puts a multitrack timeline in your browser tab, so you can cut, arrange and mix recordings without installing anything or uploading a file. Import MP3, WAV, FLAC, M4A or Ogg files, or record straight from your microphone, then drag clips between tracks, trim their edges, split at the playhead with S, ripple delete, insert silence, reverse a clip or mute a region. Fades and crossfades come in linear, equal-power, exponential and S-curve shapes. Each clip has its own gain, speed and pitch; each track has volume, pan, mute, solo, EQ, compression and reverb, all heard while you play and rendered on export. Zoom from the whole project down to single samples, switch to the spectrogram to find hum or clicks, and check the loudness meter against −14, −16 or −23 LUFS. Clean up voice and Remove silences fix a spoken recording in one click. Optional AI actions, using your own API key, can transcribe the audio, let you cut by deleting words, remove filler words and draft chapters and show notes. Projects autosave on this device.",
    howTo: {
      name: "How to Edit Audio Online",
      description: "Edit and export a recording in four steps.",
      steps: [
        { name: "Import or record", text: "Click Import to open audio files, or Record to capture from your microphone. Each file becomes a clip on its own track." },
        { name: "Cut and arrange", text: "Click on the timeline to place the playhead, press Split (S) to cut, drag clips to move them, and use Delete or Ripple to remove parts. Add Fade in and Fade out where clips start and end." },
        { name: "Clean up and balance", text: "Select a clip and choose Effects, or press Clean up voice for spoken audio. Open Loudness to check the level against your target." },
        { name: "Export", text: "Click Export, choose WAV, MP3, FLAC, M4A or Opus and the quality, check the expected file size, and save the whole mix or only the selection." },
      ],
    },
    faqs: [
      {
        question: "Are my audio files uploaded?",
        answer:
          "No. Files are decoded, edited and encoded in this browser tab with the Web Audio API. The project is saved in your browser's storage on this device only, so you can close the tab and continue later. Nothing is sent anywhere unless you choose an AI action.",
      },
      {
        question: "How long can a project be?",
        answer:
          "The limit is your device's memory. Decoded audio takes about 1.4 GB per hour of 48 kHz stereo, so a typical computer handles roughly an hour of stereo audio per project and a phone about 15–20 minutes. The editor warns you before loading something that won't fit.",
      },
      {
        question: "Can AI transcribe my recording?",
        answer:
          "Yes, if you want it to. AI is optional and uses your own API key, set once in the site's AI settings (OpenAI, Groq Whisper, Gemini or an OpenAI-compatible endpoint). Nothing is sent until you click an AI action. For transcription the audio goes straight from your browser to that provider as 16 kHz mono WAV pieces of up to 10 minutes; for filler-word removal, chapters, show notes and translation only the transcript text is sent. You can export the transcript as TXT, SRT or VTT subtitles.",
      },
      {
        question: "How do I remove background noise from a recording?",
        answer:
          "Select a few seconds where only the noise is heard and let noise reduction learn it, or let it find the quiet parts automatically, then apply it to the clip. It works best on steady noise such as a fan, hiss or room tone. For a quick one-file fix use the [Audio Enhancer](/audio-enhancer).",
      },
      {
        question: "Can I use VST plugins or MIDI?",
        answer:
          "No. Browsers can't load VST, AU or other third-party plugins, and this editor works with recorded audio rather than MIDI notes. The built-in effects cover the usual voice and podcast jobs: noise reduction, de-esser, EQ, compressor, reverb and normalize.",
      },
      {
        question: "What are the keyboard shortcuts?",
        answer:
          "Space plays and pauses, S splits at the playhead, Delete removes the selection, M adds a marker, L toggles loop playback, + and − zoom, Ctrl/Cmd+Z undoes and Ctrl/Cmd+Shift+Z or Ctrl+Y redoes.",
      },
    ],
    relatedTools: ["audio-trimmer", "audio-merger", "audio-enhancer", "voice-recorder", "normalize-audio"],
    features: [
      "Multitrack timeline with zoom down to single samples",
      "Split, ripple delete, fades, crossfades, speed and pitch per clip",
      "Noise reduction, de-esser, EQ, compressor and reverb",
      "Loudness meter with integrated LUFS and true peak",
      "Export WAV, MP3, FLAC, M4A or Opus with expected size",
      "Optional AI transcription and text-based editing with your own key",
    ],
  },
  {
    id: "audio-merger",
    name: "Audio Merger",
    description: "Join MP3, WAV, M4A, FLAC and Ogg files into one track in any order, with an optional crossfade or gap and matched loudness.",
    category: "Audio",
    href: "/audio-merger",
    icon: "Combine",
    status: "implemented",
    seoTitle: "Merge Audio Files Online Free – No Upload",
    seoDescription: "Merge audio files into one: MP3, WAV, M4A, FLAC and Ogg in any order, with optional crossfade and even loudness. Free, nothing is uploaded.",
    keywords: [
      "merge audio files",
      "audio merger",
      "combine mp3 files",
      "join audio files",
      "merge mp3 online",
      "combine audio files into one",
      "audio joiner",
      "merge songs",
    ],
    seoH1: "Merge Audio Files into One Track",
    seoH2s: ["How to Merge Audio Files", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Merge audio files into a single track in the order you choose, without sending them anywhere. Add MP3, WAV, M4A, FLAC or Ogg files, even a mix of formats and sample rates, and put them in order by dragging them or with the arrow buttons. Between files you can leave a gap of silence, butt them straight together, or set a crossfade of up to 10 seconds so one file fades out while the next fades in, which suits a DJ-style playlist or a run of interview answers. Recordings made on different days rarely sit at the same volume, so Match loudness measures each file and evens them out before joining, so listeners don't have to reach for the volume. Preview the result, then save it as MP3, WAV, FLAC, M4A or Opus, with the expected size shown before you export. It works for joining chapters of an audiobook, parts of a lecture, voice notes from a phone or tracks for a mixtape. Decoding and encoding happen in your browser with the Web Audio API, so private recordings stay on your device.",
    howTo: {
      name: "How to Merge Audio Files",
      description: "Combine several audio files into one in four steps.",
      steps: [
        { name: "Add files", text: "Click Add files or drop your audio onto the page. They open in your browser and appear as a list." },
        { name: "Set the order", text: "Drag files up and down, or use the arrows, until they play in the order you want." },
        { name: "Choose the joins", text: "Set a Crossfade or a Gap between files and switch on Match loudness if the files differ in volume. Play the preview to check the joins." },
        { name: "Merge and download", text: "Pick the output format, press Merge files and then Download." },
      ],
    },
    faqs: [
      {
        question: "Can I merge files of different formats?",
        answer:
          "Yes. Each file is decoded to raw audio first, so an MP3, a WAV and an M4A can go into the same merge, and different sample rates are converted to one. The result is saved in the single format you choose.",
      },
      {
        question: "Does merging MP3 files lose quality?",
        answer:
          "Saving as MP3 again re-encodes the audio, which loses a little detail, as with any lossy format. At 192 kbps or higher it is rarely audible. Save as WAV or FLAC if you want no further loss.",
      },
      {
        question: "What does Match loudness do?",
        answer:
          "It measures the loudness of each file in LUFS and adjusts their volume so they sound equally loud. It changes gain only, so the sound itself is not altered. To set a single file to a target level, use [Normalize Audio](/normalize-audio).",
      },
      {
        question: "Is there a limit on the number of files?",
        answer:
          "There is no file count limit. The practical limit is memory: decoded audio takes about 1.4 GB per hour of 48 kHz stereo, so about an hour of total audio on a typical computer and 15–20 minutes on a phone. The tool warns you before it runs out.",
      },
      {
        question: "Can I trim the files before merging?",
        answer:
          "Cut each file first with the [Audio Trimmer](/audio-trimmer), or open them all in the [Audio Editor](/audio-editor) to trim, overlap and mix them on a timeline.",
      },
    ],
    relatedTools: ["audio-trimmer", "audio-editor", "audio-converter", "normalize-audio", "merge-pdf"],
    features: [
      "MP3, WAV, M4A, FLAC and Ogg in one merge",
      "Reorder by drag or arrow buttons",
      "Crossfade from 0 to 10 seconds, or a gap of silence",
      "Match loudness between files",
      "Export MP3, WAV, FLAC, M4A or Opus",
    ],
  },
  {
    id: "audio-trimmer",
    name: "Audio Trimmer",
    description: "Cut an MP3 or other audio file to the part you need, or remove a section, with fades and a preview before you save.",
    category: "Audio",
    href: "/audio-trimmer",
    icon: "Scissors",
    status: "implemented",
    seoTitle: "Audio Cutter & Trimmer Online Free – No Upload",
    seoDescription: "Cut audio to the part you need or remove a section, with fade in and out and a preview. Works with MP3, WAV, M4A and FLAC. Free, no upload.",
    keywords: [
      "audio cutter",
      "trim audio",
      "mp3 cutter",
      "cut audio online",
      "audio trimmer",
      "cut mp3",
      "ringtone maker",
      "cut a song",
    ],
    seoH1: "Audio Cutter – Trim MP3 and Other Audio Files",
    seoH2s: ["How to Cut an Audio File", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Use this audio cutter to keep just the part of a song, voice note or recording you need, or to take a section out of the middle. Open an MP3, WAV, M4A, FLAC or Ogg file and its waveform appears; drag the start and end handles, or type the times exactly when you know them to the tenth of a second. Keep selection saves only the part between the handles, which is what you want for a ringtone, a clip for a video or a quote from an interview. Remove selection cuts that part out and joins the rest, handy for dropping a cough, an ad break or a false start. Add a short fade in or fade out so the cut doesn't click or stop abruptly, and listen to the preview before you save. The result keeps the original format where the browser can encode it, or you can choose MP3, WAV, FLAC, M4A or Opus. Everything happens on your device: the file is never uploaded, there is no watermark and no length limit beyond your device's memory.",
    howTo: {
      name: "How to Cut an Audio File",
      description: "Trim an audio file in four steps.",
      steps: [
        { name: "Open the file", text: "Drop an audio file onto the page or click to choose one. Its waveform appears." },
        { name: "Mark the part", text: "Drag the handles, or type Start and End times. Choose Keep selection or Remove selection." },
        { name: "Smooth the edges", text: "Set Fade in and Fade out if you want, then play the preview to check the cut." },
        { name: "Trim and download", text: "Choose the format, press Trim and then Download." },
      ],
    },
    faqs: [
      {
        question: "How do I make a ringtone from a song?",
        answer:
          "Select about 30 seconds, choose Keep selection, add a short fade in and fade out, and save as MP3, which Android phones accept as a ringtone. An iPhone ringtone is an AAC file with the .m4r extension and at most 40 seconds: save as M4A where your browser offers it, rename the file to .m4r and add it with Finder or iTunes.",
      },
      {
        question: "Does cutting an MP3 reduce its quality?",
        answer:
          "Saving as MP3 re-encodes the audio. At the same or a higher bitrate than the original the difference is very hard to hear. Choose WAV or FLAC if you plan to edit the result further.",
      },
      {
        question: "How do I remove a part from the middle?",
        answer:
          "Put the handles around the part you don't want and choose Remove selection. The audio before and after is joined; a short fade on each side hides the join.",
      },
      {
        question: "Which files can I open?",
        answer:
          "MP3, WAV, FLAC, M4A (AAC) and Ogg open in current Chrome, Edge and Firefox. Safari opens MP3, WAV, M4A and FLAC, and Ogg or Opus only in recent versions. Protected files such as purchased iTunes M4P tracks can't be opened.",
      },
      {
        question: "Can I cut several pieces and rearrange them?",
        answer:
          "Use the [Audio Editor](/audio-editor) for that: split the recording into clips, move them around on the timeline and export the result. To join separate files end to end, use the [Audio Merger](/audio-merger).",
      },
    ],
    relatedTools: ["audio-editor", "audio-merger", "compress-audio", "audio-converter", "extract-audio-from-video"],
    features: [
      "Drag handles on the waveform or type exact times",
      "Keep selection or remove selection",
      "Fade in and fade out",
      "Keeps the original format where it can be encoded",
      "No length limit beyond device memory",
    ],
  },
  {
    id: "compress-audio",
    name: "Compress Audio",
    description: "Reduce the size of MP3, WAV and other audio files by bitrate or to a target size in MB, with mono and sample-rate options.",
    category: "Audio",
    href: "/compress-audio",
    icon: "Shrink",
    status: "implemented",
    seoTitle: "Compress Audio Online Free – Reduce File Size",
    seoDescription: "Compress audio to a smaller file by bitrate or to a target size in MB. MP3, Opus or AAC, with original and new size shown. Free, no upload.",
    keywords: [
      "compress audio",
      "reduce audio file size",
      "mp3 compressor",
      "compress mp3",
      "compress wav",
      "reduce mp3 size",
      "compress audio for email",
      "shrink audio file",
    ],
    seoH1: "Compress Audio Files to a Smaller Size",
    seoH2s: ["How to Compress Audio", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Compress audio files so they fit an email, a chat app or an upload limit, without the file leaving your device. Choose Bitrate to set the quality yourself, from 32 to 320 kbps for MP3, or choose Target size and type the size you need in MB: the tool works out the bitrate that fits the file's length and encodes at that rate. Because encoders don't hit an exact byte count, the result lands close to the target rather than exactly on it, and for long recordings a very small target can fall below the lowest usable bitrate, in which case the tool tells you the smallest size it can reach. Mono halves the data for speech recorded on one microphone, and a lower sample rate helps further for voice. Opus gives the best quality at low bitrates and AAC suits Apple devices; both are offered where your browser has an encoder for them, and MP3 works everywhere. You see the original size, the estimate and the actual size after compressing. A WAV recording usually shrinks to about a tenth of its size as MP3.",
    howTo: {
      name: "How to Compress Audio",
      description: "Make an audio file smaller in four steps.",
      steps: [
        { name: "Open the file", text: "Drop an audio file onto the page or click to choose one. Its length and size are shown." },
        { name: "Choose how to compress", text: "Pick Bitrate and a value, or Target size and the number of MB you need." },
        { name: "Set the options", text: "Choose the format, switch on Mono for speech, and lower the Sample rate if you need an even smaller file." },
        { name: "Compress and download", text: "Press Compress, compare the actual size with the original, then click Download." },
      ],
    },
    faqs: [
      {
        question: "How is the bitrate worked out from a target size?",
        answer:
          "File size is roughly bitrate × duration. A 10 MB target is about 80,000 kilobits, so for a 20-minute (1,200-second) recording the audio can use about 66 kbps once a little room is left for the file's headers. The tool does this sum for you and shows the estimate before encoding.",
      },
      {
        question: "What bitrate should I use?",
        answer:
          "For music, 128–192 kbps MP3 sounds close to the original for most listeners. For speech, 64 kbps mono MP3 or 32–48 kbps Opus is clear. Below that, voices start to sound thin or watery.",
      },
      {
        question: "Why can't I pick Opus or M4A?",
        answer:
          "Those formats need the browser's own WebCodecs audio encoder. Chrome and Edge have one for both, recent Firefox for Opus, and Safari varies. When it is missing the option is shown as unavailable with the reason, rather than saving a file with the wrong label. MP3 works in every browser.",
      },
      {
        question: "Does compressing audio reduce quality?",
        answer:
          "Yes, a little: lossy formats drop sound details people hear least. The lower the bitrate, the more noticeable it is. For a smaller file with no loss at all, convert WAV to FLAC with the [Audio Converter](/audio-converter), which typically saves 40–60%.",
      },
      {
        question: "Is my audio uploaded?",
        answer:
          "No. Decoding and encoding run in this browser tab, so the file stays on your device. There is no sign-up, watermark or file count limit.",
      },
    ],
    relatedTools: ["audio-converter", "audio-trimmer", "normalize-audio", "compress-image", "compress-pdf"],
    features: [
      "Compress by bitrate (32–320 kbps MP3) or to a target size in MB",
      "MP3 in every browser; Opus and AAC where the browser can encode them",
      "Mono and sample-rate options for speech",
      "Original, estimated and actual size side by side",
    ],
  },
  {
    id: "audio-enhancer",
    name: "Audio Enhancer",
    description: "Improve a voice recording in one pass: reduce noise, remove hum, de-ess, add clarity, even out levels and hit a loudness target.",
    category: "Audio",
    href: "/audio-enhancer",
    icon: "WandSparkles",
    status: "implemented",
    seoTitle: "Audio Enhancer Online Free – Improve Quality",
    seoDescription: "Improve audio quality in one pass: reduce noise and hum, tame harsh S sounds, add clarity and set loudness. Compare before and after. Free.",
    keywords: [
      "audio enhancer",
      "improve audio quality",
      "clean up audio",
      "enhance voice recording",
      "audio quality enhancer",
      "fix bad audio",
      "make voice clearer",
      "podcast audio cleanup",
    ],
    seoH1: "Audio Enhancer – Improve Voice Recording Quality",
    seoH2s: ["How to Improve Audio Quality", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This audio enhancer runs a recording through the steps a sound engineer would use on speech, in order, with sensible defaults you can adjust. Noise reduction learns the background sound from the quietest parts of the file and lowers it by the strength you set in dB. Remove hum cuts mains hum at 50 or 60 Hz and its harmonics. De-ess softens sharp S and T sounds, Clarity trims low rumble and lifts the presence range where words are understood, and Compression evens out loud and quiet passages. Finally Loudness target sets the level to −14, −16, −19 or −23 LUFS, with a limiter that keeps true peaks under −1 dBTP, and Remove long silences can shorten dead air. Switch between Original and Enhanced while it plays to hear the difference. It works best on steady background noise: a fan, air conditioning, hiss, hum or room tone. It can't take music or other voices out of a recording or repair heavy clipping, and very strong noise reduction can make a voice sound watery. Nothing is uploaded.",
    howTo: {
      name: "How to Improve Audio Quality",
      description: "Clean up a recording in four steps.",
      steps: [
        { name: "Open the recording", text: "Drop an audio or video file onto the page or click to choose one." },
        { name: "Adjust the chain", text: "Leave the defaults or change Noise reduction, Remove hum, De-ess, Clarity, Compression and Loudness target." },
        { name: "Compare", text: "Press Enhance, play the result and switch between Original and Enhanced to check nothing sounds worse." },
        { name: "Download", text: "Choose a format and click Download." },
      ],
    },
    faqs: [
      {
        question: "What kind of noise can it remove?",
        answer:
          "Steady noise that sounds the same all the way through: fans, air conditioning, computer hum, tape or microphone hiss, traffic rumble and room tone. Sudden sounds such as a door, a dog or other people talking change too much to be learnt and stay in the recording.",
      },
      {
        question: "Should I choose 50 Hz or 60 Hz hum removal?",
        answer:
          "Use the mains frequency where the recording was made: 50 Hz in India, Europe, Africa and most of Asia, 60 Hz in North America and parts of South America and Japan. If you aren't sure, try both and keep the one that removes the buzz.",
      },
      {
        question: "Why does my voice sound watery after enhancing?",
        answer:
          "That is the sign of too much noise reduction. Lower its strength a few dB until the voice sounds natural; a little remaining background is less distracting than a processed voice.",
      },
      {
        question: "Which loudness target should I pick?",
        answer:
          "−14 LUFS for YouTube and music streaming, −16 LUFS for stereo podcasts and Apple platforms, −19 LUFS for mono podcasts, and −23 LUFS for broadcast under EBU R128. To check a file first, use the [LUFS Meter](/lufs-meter).",
      },
      {
        question: "Can it fix distorted or clipped audio?",
        answer:
          "No. When a recording clips, the tops of the waveform are lost, and heavy clipping can't be rebuilt honestly. Record again with the input level lower if you can.",
      },
    ],
    relatedTools: ["normalize-audio", "audio-editor", "voice-recorder", "lufs-meter", "white-noise-generator"],
    features: [
      "Noise reduction learnt from the quietest parts",
      "Hum removal at 50 or 60 Hz with harmonics",
      "De-esser, clarity EQ and compression",
      "Loudness target −14 to −23 LUFS with a −1 dBTP limiter",
      "Original and Enhanced A/B comparison",
    ],
  },
  {
    id: "audio-converter",
    name: "Audio Converter",
    description: "Convert audio between MP3, WAV, FLAC, M4A (AAC) and Opus, one file or a batch, with quality, sample rate and channel options.",
    category: "Audio",
    href: "/audio-converter",
    icon: "FileAudio",
    status: "implemented",
    seoTitle: "Audio Converter Online Free – MP3, WAV, FLAC",
    seoDescription: "Convert audio files between MP3, WAV, FLAC, M4A and Opus in batches with a ZIP download. Choose bitrate and sample rate. Free, no upload.",
    keywords: [
      "audio converter",
      "convert audio to mp3",
      "audio file converter",
      "flac to mp3",
      "wav to flac",
      "convert audio online free",
      "ogg to mp3",
      "mp3 converter",
    ],
    seoH1: "Audio Converter – MP3, WAV, FLAC, M4A and Opus",
    seoH2s: ["How to Convert Audio Files", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This audio converter changes audio files from one format to another in your browser, one at a time or a whole folder at once. It opens MP3, WAV, FLAC, M4A (AAC), Ogg and Opus, and also the sound from MP4, MOV and WebM videos where your browser can decode them. Save as MP3 at 32 to 320 kbps, WAV at 16-bit, 24-bit or 32-bit float, FLAC for lossless files about half the size of WAV, or M4A and Opus where your browser has an encoder for them. Set the quality, change the sample rate, for example 48 kHz for video or 44.1 kHz for a CD master, and turn stereo into mono for speech. Each file shows its expected size before you convert, and a batch can be downloaded as a single ZIP. Converting from a lossy format such as MP3 to a lossless one keeps the sound exactly as it is but can't bring back detail that was already removed. Files are never uploaded, and there are no limits on file count, size or sign-up beyond your device's memory.",
    howTo: {
      name: "How to Convert Audio Files",
      description: "Change the format of one or more audio files in four steps.",
      steps: [
        { name: "Add files", text: "Click Add files or drop audio files onto the page." },
        { name: "Pick the format", text: "Under Convert to, choose MP3, WAV, FLAC, M4A or Opus." },
        { name: "Set the quality", text: "Choose the Quality or bitrate, and change the sample rate or channels if needed." },
        { name: "Convert and download", text: "Press Convert, then download each file or Download all (ZIP)." },
      ],
    },
    faqs: [
      {
        question: "Which audio format should I choose?",
        answer:
          "MP3 for playing anywhere, FLAC for an exact lossless copy that is smaller than WAV, WAV for editing software and video tools, M4A (AAC) for Apple devices, and Opus for the smallest files at good quality, especially for speech.",
      },
      {
        question: "Does converting MP3 to WAV or FLAC improve quality?",
        answer:
          "No. The new file is larger and stores the decoded MP3 exactly, but detail the MP3 encoder removed is gone for good. It is still useful when a program only accepts WAV or when you will edit the file further.",
      },
      {
        question: "Why are M4A or Opus shown as unavailable?",
        answer:
          "They are encoded by your browser's WebCodecs audio encoder. Chrome and Edge support both, recent Firefox supports Opus, and Safari varies. Rather than save a file with the wrong format inside, the tool marks the option unavailable and explains why.",
      },
      {
        question: "Can I convert WMA or protected iTunes files?",
        answer:
          "Protected (DRM) files such as purchased M4P tracks can't be opened. WMA and AC-3 open only if your browser and operating system can decode them; if a file won't open, the tool says so.",
      },
      {
        question: "Is my audio uploaded?",
        answer:
          "No. Each file is decoded and encoded in this browser tab and saved straight to your device. To make files smaller rather than change their format, use [Compress Audio](/compress-audio).",
      },
    ],
    relatedTools: ["compress-audio", "extract-audio-from-video", "audio-merger", "audio-trimmer", "image-converter"],
    features: [
      "MP3, WAV, FLAC, M4A (AAC) and Opus output",
      "Batch conversion with a ZIP download",
      "Bitrate, bit depth, sample rate and mono or stereo",
      "Expected file size shown before converting",
    ],
  },
  {
    id: "extract-audio-from-video",
    name: "Extract Audio from Video",
    description: "Save the sound from an MP4, MOV or WebM video as MP3, WAV, M4A, FLAC or Opus, with an optional trim, without uploading the video.",
    category: "Audio",
    href: "/extract-audio-from-video",
    icon: "Clapperboard",
    status: "implemented",
    seoTitle: "Extract Audio from Video Online – No Upload",
    seoDescription: "Extract audio from video files such as MP4, MOV and WebM and save it as MP3, WAV, M4A or FLAC, with optional trim. Free, nothing uploaded.",
    keywords: [
      "extract audio from video",
      "video to audio converter",
      "get audio from video",
      "mov to mp3",
      "webm to mp3",
      "video to mp3",
      "separate audio from video",
      "rip audio from video",
    ],
    seoH1: "Extract Audio from Video Files",
    seoH2s: ["How to Extract Audio from a Video", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Extract audio from video files and keep only the sound: a talk you want to listen to on the go, the music from a clip you filmed, or the voice track for a transcript or podcast. Choose an MP4, MOV or WebM file, or MKV where your browser can decode it, and the audio track is read straight out of the file on your device; the video itself is never uploaded. Save it as MP3 for listening anywhere, WAV or FLAC for editing, or M4A and Opus where your browser can encode them. If you only need part of it, set a start and end before extracting so you don't have to trim afterwards. Because the whole video is read into memory, very large files may not fit: roughly over 1 GB on a computer or a few hundred MB on a phone. The tool checks first and tells you clearly rather than crashing halfway. Phone videos, screen recordings and downloaded lectures are well within range. There is no sign-up, watermark or file limit.",
    howTo: {
      name: "How to Extract Audio from a Video",
      description: "Save a video's sound as an audio file in three steps.",
      steps: [
        { name: "Choose video", text: "Click Choose video or drop an MP4, MOV or WebM file onto the page." },
        { name: "Pick the format", text: "Under Format, choose MP3, WAV, M4A, FLAC or Opus, and set a start and end if you only need part of it." },
        { name: "Extract and download", text: "Press Extract audio, play the result, then click Download." },
      ],
    },
    faqs: [
      {
        question: "Is my video uploaded?",
        answer:
          "No. The file is read and decoded in this browser tab and the audio is encoded on your device. That also means it works the same for a private family video as for a public clip.",
      },
      {
        question: "Why won't my video open?",
        answer:
          "Either the browser can't decode its audio codec (some MKV and AVI files use AC-3 or DTS sound, which depends on your browser and system), or the file is too large for the memory available. The tool tells you which one. Try another browser, or a computer instead of a phone.",
      },
      {
        question: "Which format should I save as?",
        answer:
          "MP3 at 192 kbps is a good default for music and plays everywhere; 96–128 kbps is plenty for speech. Choose WAV or FLAC if you will edit the audio in the [Audio Editor](/audio-editor).",
      },
      {
        question: "Can I extract audio from a YouTube link?",
        answer:
          "No. The tool works with video files on your device and doesn't download from websites. Only use videos you have the right to use.",
      },
      {
        question: "Does extraction lower the sound quality?",
        answer:
          "The audio is decoded and saved again in the format you choose. WAV and FLAC keep it exactly as decoded; MP3, M4A and Opus compress it, which at a reasonable bitrate is very hard to hear.",
      },
    ],
    relatedTools: ["audio-converter", "audio-trimmer", "compress-audio", "audio-editor", "gif-maker"],
    features: [
      "MP4, MOV and WebM input; MKV where the browser decodes it",
      "MP3, WAV, M4A, FLAC or Opus output",
      "Optional start and end trim",
      "Checks the file fits in memory before reading it",
    ],
  },
  {
    id: "change-audio-speed",
    name: "Change Audio Speed",
    description: "Speed up or slow down audio from 0.5× to 2× without changing the pitch, shift pitch by up to 12 semitones, or change both like tape.",
    category: "Audio",
    href: "/change-audio-speed",
    icon: "FastForward",
    status: "implemented",
    seoTitle: "Change Audio Speed and Pitch Online Free",
    seoDescription: "Change audio speed from 0.5× to 2× and keep the pitch, or shift pitch by up to 12 semitones and keep the tempo. Free, files stay on device.",
    keywords: [
      "change audio speed",
      "speed up audio",
      "slow down audio",
      "audio speed changer",
      "change mp3 speed",
      "slow down a song",
      "change tempo without changing pitch",
      "speed up voice recording",
    ],
    seoH1: "Change Audio Speed and Pitch",
    seoH2s: ["How to Change Audio Speed", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Change audio speed and pitch separately or together, and save the result as a new file. Move the Speed slider anywhere from 0.5× to 2×: with Keep pitch on, the tool time-stretches the audio with the WSOLA method, so a lecture played at 1.5× still sounds like the same speaker and a song slowed to 0.75× stays in its key for practice. Move Pitch from −12 to +12 semitones to transpose a song into a singer's range, or to tune a backing track to an instrument, without changing its length. Turn Keep pitch off and the two are linked, as on a tape or record player: faster sounds higher and slower sounds lower, which is also how slowed and sped-up edits of songs are made. Preview while you adjust, then apply and download as MP3, WAV, FLAC, M4A or Opus. Small changes sound natural; extreme settings such as 0.5× with a large pitch shift can add a slight echo or warble, as in any time-stretching software. The audio is processed on your device and never uploaded.",
    howTo: {
      name: "How to Change Audio Speed",
      description: "Make audio faster, slower, higher or lower in four steps.",
      steps: [
        { name: "Open the file", text: "Drop an audio file onto the page or click to choose one." },
        { name: "Set the speed", text: "Move the Speed slider, or type a value between 0.5× and 2×." },
        { name: "Set the pitch", text: "Move Pitch in semitones, or switch Keep pitch off to change speed and pitch together like a tape." },
        { name: "Apply and download", text: "Listen to the preview, press Apply, then click Download." },
      ],
    },
    faqs: [
      {
        question: "How can audio be faster without sounding higher?",
        answer:
          "Time-stretching cuts the sound into short overlapping pieces and lays them closer together or further apart, choosing each overlap so the waveforms line up (WSOLA, waveform-similarity overlap-add). The length changes while the pitch stays the same.",
      },
      {
        question: "How much does one semitone change the pitch?",
        answer:
          "One semitone multiplies the frequency by the twelfth root of 2, about 1.0595, or roughly 6%. Twelve semitones is one octave, which doubles or halves the frequency.",
      },
      {
        question: "What does turning off Keep pitch do?",
        answer:
          "Speed and pitch move together, like playing a record at the wrong speed. 2× sounds one octave higher, and 0.5× one octave lower. This is the simplest change and adds no time-stretch artefacts.",
      },
      {
        question: "Can I change the speed of only part of a recording?",
        answer:
          "Yes, in the [Audio Editor](/audio-editor): split the part into its own clip and set that clip's speed and pitch. This page changes the whole file.",
      },
    ],
    relatedTools: ["audio-editor", "audio-converter", "audio-trimmer", "metronome", "tone-generator"],
    features: [
      "Speed 0.5× to 2× with the pitch kept (WSOLA time-stretch)",
      "Pitch −12 to +12 semitones with the length kept",
      "Tape mode: speed and pitch linked",
      "Live preview before applying",
    ],
  },
  {
    id: "normalize-audio",
    name: "Normalize Audio",
    description: "Set audio to a loudness target in LUFS or a peak level, with presets for Spotify, YouTube, podcasts and broadcast and a true-peak limit.",
    category: "Audio",
    href: "/normalize-audio",
    icon: "Volume2",
    status: "implemented",
    seoTitle: "Normalize Audio Online Free – LUFS, No Upload",
    seoDescription: "Normalize audio to −14, −16 or −23 LUFS or to a peak level, with a −1 dBTP limit and before and after readings. Batch, free, no upload.",
    keywords: [
      "normalize audio",
      "volume normalizer",
      "loudness normalization",
      "normalize mp3 volume",
      "normalize audio to -14 lufs",
      "make audio louder",
      "even out audio volume",
      "peak normalization",
    ],
    seoH1: "Normalize Audio Volume to a LUFS or Peak Target",
    seoH2s: ["How to Normalize Audio", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Normalize audio so it plays at the level a platform expects, or so a set of files sounds equally loud. Loudness mode measures the file the way streaming services and broadcasters do, using ITU-R BS.1770 and EBU R128, and changes its gain to reach the target you choose: −14 LUFS for Spotify and YouTube, −16 LUFS for Apple Music and podcasts, or −23 LUFS for broadcast. Peak mode simply raises or lowers the file so its loudest sample hits the level you set, which is the older kind of normalizing. When raising the loudness would push the true peak above the ceiling, −1 dBTP by default, a limiter catches those few peaks so the file doesn't clip on playback. You see the measured loudness and true peak before and after for every file. Add a whole album, podcast season or set of voice notes at once and download them together. Normalizing changes volume only, not the sound itself, apart from any limiting. Everything is measured and processed in your browser, and nothing is uploaded.",
    howTo: {
      name: "How to Normalize Audio",
      description: "Bring audio files to a target level in four steps.",
      steps: [
        { name: "Add files", text: "Drop one or more audio files onto the page or click to choose them. Their current loudness is measured." },
        { name: "Choose the mode", text: "Pick Loudness for LUFS or Peak for a maximum sample level, then choose a Target or preset." },
        { name: "Set the ceiling", text: "Leave True-peak ceiling at −1 dBTP unless a platform asks for something else." },
        { name: "Normalize and download", text: "Press Normalize, check the before and after readings, then click Download." },
      ],
    },
    faqs: [
      {
        question: "What is the difference between peak and loudness normalization?",
        answer:
          "Peak normalization sets the single highest sample to a level such as −1 dB, so two files with the same peak can still sound very different in loudness. Loudness normalization measures how loud the whole file sounds to a listener, in LUFS, which is what streaming services use.",
      },
      {
        question: "What LUFS should I use for Spotify, YouTube or a podcast?",
        answer:
          "Spotify and YouTube play music at about −14 LUFS, Apple Music at −16 LUFS, and most podcast hosts recommend −16 LUFS for stereo. European broadcast uses −23 LUFS under EBU R128. Check an existing file with the [LUFS Meter](/lufs-meter).",
      },
      {
        question: "Why is a true-peak limit needed?",
        answer:
          "When digital audio is converted back to sound, the wave between samples can rise above the highest sample. These inter-sample peaks can clip in players and lossy encoders. Keeping true peaks under −1 dBTP leaves room for that.",
      },
      {
        question: "Will normalizing make a quiet recording sound good?",
        answer:
          "It makes it louder, but it also raises the background noise by the same amount. For a noisy or uneven voice recording, use the [Audio Enhancer](/audio-enhancer), which reduces noise and compresses before setting the loudness.",
      },
    ],
    relatedTools: ["lufs-meter", "audio-enhancer", "compress-audio", "audio-merger", "audio-editor"],
    features: [
      "Loudness (LUFS, ITU-R BS.1770 / EBU R128) or peak mode",
      "Presets for −14, −16 and −23 LUFS",
      "True-peak ceiling with a limiter when needed",
      "Measured loudness before and after, for a batch of files",
    ],
  },
  {
    id: "voice-recorder",
    name: "Voice Recorder",
    description: "Record your voice from any microphone in the browser, pause and resume, trim and clean it up, and save as MP3, WAV, M4A, Opus or FLAC.",
    category: "Audio",
    href: "/voice-recorder",
    icon: "Mic",
    status: "implemented",
    seoTitle: "Online Voice Recorder Free – Save as MP3",
    seoDescription: "Record audio from your microphone, pause and resume, trim, clean up the voice and save as MP3 or WAV. Free; recordings stay on your device.",
    keywords: [
      "voice recorder",
      "online voice recorder",
      "record audio online",
      "mic recorder",
      "record voice online free",
      "audio recorder",
      "record voice to mp3",
      "microphone recorder",
    ],
    seoH1: "Online Voice Recorder – Record from Your Microphone",
    seoH2s: ["How to Record Your Voice Online", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This voice recorder records from any microphone connected to your computer or phone, straight in the browser, with nothing to install. Pick the input under Microphone, watch the live level meter to make sure you aren't too quiet or clipping, and press Record. Pause and resume as often as you like; the recording continues as one file. The browser's own Noise suppression and echo cancellation can be switched on for calls in a noisy room, or off for music, where they would colour the sound. When you stop, trim the start and end, and press Clean up voice to reduce background noise and even out the level. Save as MP3, WAV, FLAC, or M4A and Opus where your browser can encode them. Optional AI actions, using your own API key, can transcribe the recording, draft a title and summary and export subtitles. The recording stays in this tab and is not saved anywhere unless you download it, so it suits voice notes, interview answers, a podcast take or a quick reference for a singer.",
    howTo: {
      name: "How to Record Your Voice Online",
      description: "Make and save a recording in four steps.",
      steps: [
        { name: "Allow the microphone", text: "Press Record and allow microphone access when the browser asks. Choose the input under Microphone if you have more than one." },
        { name: "Record", text: "Speak and watch the level meter. Use Pause to take a break, and Stop when you're done." },
        { name: "Tidy it up", text: "Trim the start and end, and press Clean up voice if there is background noise." },
        { name: "Download", text: "Choose MP3, WAV, M4A, Opus or FLAC and click Download." },
      ],
    },
    faqs: [
      {
        question: "Why does the site ask for microphone permission?",
        answer:
          "Browsers never let a page hear your microphone without asking. Allow it to record; you can withdraw it at any time from the site settings next to the address bar. If you blocked it by mistake, open those settings, set Microphone to Allow and reload the page.",
      },
      {
        question: "Is my recording saved or uploaded anywhere?",
        answer:
          "No. The audio stays in this browser tab until you download it. If you close the tab without downloading, the recording is gone, so save it first.",
      },
      {
        question: "Can AI transcribe my recording?",
        answer:
          "Yes, optionally. Connect a provider with your own API key in the site's AI settings: OpenAI, Groq Whisper, Gemini or an OpenAI-compatible endpoint. Nothing is sent until you click an AI action. Transcription sends the audio from your browser to that provider as 16 kHz mono WAV pieces of up to 10 minutes; a title, summary or translation sends only the transcript text. Subtitles export as TXT, SRT or VTT.",
      },
      {
        question: "Should I turn noise suppression on?",
        answer:
          "For speech in a noisy room, yes. For singing or instruments, turn it and echo cancellation off, because they are tuned for calls and can cut parts of musical notes. You can still use Clean up voice afterwards.",
      },
      {
        question: "Does it work on a phone?",
        answer:
          "Yes, in current mobile browsers. Keep the screen on and the page in front: some phones stop recording when the browser goes into the background. A phone can hold roughly 15–20 minutes of stereo audio in memory comfortably.",
      },
    ],
    relatedTools: ["audio-editor", "audio-enhancer", "audio-trimmer", "compress-audio", "word-counter"],
    features: [
      "Choose the microphone and watch a live level meter",
      "Pause and resume in one recording",
      "Browser noise suppression and echo cancellation toggles",
      "Trim and one-click Clean up voice",
      "Save as MP3, WAV, FLAC, M4A or Opus",
      "Optional AI transcription with your own key",
    ],
  },
  {
    id: "lufs-meter",
    name: "LUFS Meter",
    description: "Measure integrated loudness, loudness range and true peak of an audio file to ITU-R BS.1770-4 and compare it with platform targets.",
    category: "Audio",
    href: "/lufs-meter",
    icon: "Gauge",
    status: "implemented",
    seoTitle: "LUFS Meter Online – Check Audio Loudness Free",
    seoDescription: "Measure LUFS, loudness range and true peak of any audio file and see how Spotify, YouTube or broadcast would adjust it. Free, no upload.",
    keywords: [
      "lufs meter",
      "loudness meter",
      "check lufs of a song",
      "true peak meter",
      "lufs calculator",
      "measure audio loudness",
      "integrated loudness",
      "ebu r128 meter",
    ],
    seoH1: "LUFS Meter – Measure the Loudness of Audio Files",
    seoH2s: ["How to Measure LUFS", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Measure a mix, a podcast episode or a voice-over with this LUFS meter before you publish it, and find out whether a platform will turn it up or down. Choose a file and it is analysed to ITU-R BS.1770-4 and EBU R128: Integrated loudness over the whole file, with the standard gating that ignores silence; Short-term max, the loudest 3-second stretch; momentary maximum over 400 ms; Loudness range (LRA), which shows how much the level moves between quiet and loud passages; and both sample peak and True peak in dBTP, found by oversampling so the peaks between samples are counted. A graph shows loudness over time, so you can spot the section that is too loud or a quiet intro. The results are compared with common targets, −14 LUFS for Spotify and YouTube, −16 LUFS for Apple Music and podcasts and −23 LUFS for broadcast, with the gain each would apply. To change the level, use [Normalize Audio](/normalize-audio). The file is measured on your device and never uploaded.",
    howTo: {
      name: "How to Measure LUFS",
      description: "Check the loudness of an audio file in three steps.",
      steps: [
        { name: "Choose file", text: "Click Choose file or drop an audio or video file onto the page." },
        { name: "Read the results", text: "Check Integrated, Short-term max, Loudness range and True peak, and the loudness graph." },
        { name: "Compare with targets", text: "See how far the file is from each platform's target and how much gain it would apply." },
      ],
    },
    faqs: [
      {
        question: "What is LUFS?",
        answer:
          "LUFS (loudness units relative to full scale) measures how loud audio sounds to people rather than how high its peaks are. It weights frequencies the way hearing does and averages over time. One LU equals one decibel, so −14 LUFS is 2 dB louder than −16 LUFS.",
      },
      {
        question: "How loud should my song be for Spotify or YouTube?",
        answer:
          "Both play music at about −14 LUFS. YouTube only turns louder uploads down. Spotify turns louder tracks down and, at its default setting, raises quieter ones only as far as their peaks allow. A master much louder than −14 LUFS gains nothing on these platforms and may lose punch from heavy limiting.",
      },
      {
        question: "What is the difference between sample peak and true peak?",
        answer:
          "Sample peak is the highest stored sample. True peak estimates the highest point of the reconstructed wave between samples, which can be higher and cause clipping after MP3 or AAC encoding. Keep true peak at or below −1 dBTP for streaming.",
      },
      {
        question: "What does loudness range (LRA) tell me?",
        answer:
          "LRA, in LU, shows how much the loudness varies through the file, ignoring the very quietest and loudest moments. Pop masters and podcasts often sit between 3 and 8 LU; film and classical music can be 15 LU or more.",
      },
      {
        question: "Is my file uploaded for analysis?",
        answer: "No. The meter decodes and measures the file in your browser, so unreleased music and private recordings stay on your device.",
      },
    ],
    relatedTools: ["normalize-audio", "audio-enhancer", "audio-editor", "compress-audio", "tone-generator"],
    features: [
      "Integrated loudness, short-term and momentary maximum",
      "Loudness range (LRA), sample peak and true peak (dBTP)",
      "ITU-R BS.1770-4 and EBU R128 measurement",
      "Gain each platform target would apply",
      "Loudness-over-time graph",
    ],
  },
  {
    id: "free-sound-effects",
    name: "Free Sound Effects & Music",
    description: "Original sound effects and music loops, free for any use under CC0: whooshes, UI sounds, ambience, game sounds and music beds as MP3.",
    category: "Audio",
    href: "/free-sound-effects",
    icon: "Music",
    status: "implemented",
    seoTitle: "Free Sound Effects & Music – CC0, No Sign-Up",
    seoDescription: "Free sound effects and music loops you can use anywhere: original CC0 whooshes, clicks, ambience and music beds. Preview and download MP3.",
    keywords: [
      "free sound effects",
      "royalty free sound effects",
      "cc0 sound effects",
      "free background music",
      "no copyright music",
      "royalty free music for videos",
      "sound effects download mp3",
      "free sfx",
      "whoosh sound effect",
    ],
    seoH1: "Free Sound Effects and Music Loops (CC0)",
    seoH2s: ["How to Download Free Sound Effects", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "This library of free sound effects and music loops was made from scratch for KissThePDF, so every file is yours to use under CC0. The sound effects come in six groups: clicks, toggles and notification chimes for interfaces; whooshes, risers, downlifters, impacts and a braam for transitions; cartoon boings and slide whistles; tech beeps, glitches and keyboard typing; 8-bit game sounds such as a coin, a jump and a level-up; and seamless ambience loops of rain, wind, ocean waves, room tone, crickets and a fireplace. The music covers lo-fi, upbeat pop, corporate, funk, ukulele, cinematic, ambient, piano, tech and chiptune beds that loop cleanly at a stated tempo, plus a podcast intro, an outro and a logo sting. Search by word, filter by category, press play to preview and download the MP3. Every sound was synthesised by code in this open-source project, not recorded or sampled, so there is nothing to clear: use them in YouTube videos, podcasts, games, apps and ads without credit. To trim, mix or loop one, open it in the [Audio Editor](/audio-editor).",
    howTo: {
      name: "How to Download Free Sound Effects",
      description: "Find, preview and save a sound in three steps.",
      steps: [
        { name: "Find a sound", text: "Type in the search box, or choose Sound effects or Music and then a category such as Transitions & impacts or Lo-fi & chill." },
        { name: "Preview it", text: "Press the play button on a row to listen and press it again to stop. Loops keep repeating, so you can hear that the join is seamless." },
        { name: "Download or edit", text: "Click Download MP3 to save the file, or Open in Audio Editor to trim it, fade it and mix it with your own recordings." },
      ],
    },
    faqs: [
      {
        question: "Can I use these sounds in commercial projects?",
        answer:
          "Yes. Every sound is released under CC0 1.0, a public-domain dedication, so you can use it in monetised YouTube videos, podcasts, games, apps, ads and client work, change it and redistribute it. No attribution is required, although a credit is welcome. KissThePDF does not register the sounds with Content ID or any other claiming service.",
      },
      {
        question: "Where do the sounds come from?",
        answer:
          "They were synthesised by a generator script in the KissThePDF repository using oscillators, FM synthesis, filtered noise, plucked-string models, envelopes and simple reverb. No samples, recordings or other sound libraries were used, and anyone can read the script and render the files again.",
      },
      {
        question: "Are there real recordings, such as voices, animals or cars?",
        answer:
          "No. Because everything is synthesised, the library has no real voices, animals, vehicles, crowds or acoustic instruments. Rain, wind, waves, fire and crickets are imitations built from shaped noise and tones, which work well as background beds; for an authentic field recording you need a recorded library.",
      },
      {
        question: "What format and quality are the files?",
        answer:
          "All files are MP3 at 44.1 kHz, which every browser and editor can open. Music is 160 kbps stereo, normalised to −16 LUFS; one-shot effects peak at −1 dBTP. Music loops are a whole number of bars at the stated BPM, so they repeat without a gap. Use the [Audio Converter](/audio-converter) for WAV or another format.",
      },
      {
        question: "Can I change the length or speed of a sound?",
        answer:
          "Yes. Open it in the [Audio Editor](/audio-editor) to trim, fade, loop or mix it with your voice track, where the same library is also available while you edit. To make a music bed faster or slower without changing its pitch, use [Change Audio Speed](/change-audio-speed).",
      },
    ],
    relatedTools: ["audio-editor", "audio-trimmer", "audio-merger", "audio-converter", "normalize-audio"],
    features: [
      "Over 60 original sound effects in six categories",
      "15 music beds and stingers with BPM and key",
      "Seamless loops for ambience and music",
      "Search, category filters and instant preview",
      "MP3 download under CC0: commercial use, no credit needed",
      "Open any sound in the Audio Editor",
    ],
  },
];
