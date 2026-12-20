import type { ToolVariant } from "../tool-variants";

/** Preset pages of the Audio tools: format conversions, noise and silence removal, pitch. */
export const audioVariants: ToolVariant[] = [
  {
    slug: "wav-to-mp3",
    baseToolId: "audio-converter",
    label: "WAV to MP3",
    toolProps: { to: "mp3" },
    definition: {
      name: "WAV to MP3 Converter",
      description: "Turn large WAV recordings into MP3 files a fraction of the size, one file or a batch, at the bitrate you choose.",
      seoTitle: "WAV to MP3 Converter Online Free – No Upload",
      seoDescription: "Convert WAV to MP3 at 128, 192 or 320 kbps, one file or a batch with ZIP download. About a tenth of the size. Free, nothing is uploaded.",
      seoH1: "Convert WAV to MP3",
      keywords: ["wav to mp3", "convert wav to mp3", "wav to mp3 converter", "wav to mp3 320kbps", "batch wav to mp3", "wav to mp3 online free"],
      introParagraph:
        "Convert WAV to MP3 when a recording is too big to email, upload or keep on a phone. A WAV file stores every sample uncompressed, about 10 MB per minute for CD-quality stereo, while an MP3 at 192 kbps needs about 1.4 MB per minute and sounds close to the original for most listeners. Choose the bitrate: 320 kbps for music you care about, 192 kbps as an everyday default, or 64–96 kbps mono for speech. Add a single file or a whole folder of WAVs from a recorder or a music project and download the results one by one or together as a ZIP. 24-bit and 32-bit float WAVs are handled too. Encoding uses a LAME-based MP3 encoder running in your browser, so the files never leave your device and it works the same in every browser.",
      howTo: {
        name: "How to Convert WAV to MP3",
        description: "Turn WAV files into MP3 in three steps.",
        steps: [
          { name: "Add files", text: "Click Add files or drop one or more WAV files onto the page." },
          { name: "Choose the quality", text: "MP3 is already selected under Convert to. Set the Quality, for example 192 or 320 kbps." },
          { name: "Convert and download", text: "Press Convert, then download each file or Download all (ZIP)." },
        ],
      },
      faqs: [
        {
          question: "What bitrate should I use for WAV to MP3?",
          answer: "320 kbps for music archives, 192 kbps for everyday listening, and 64–96 kbps mono for voice recordings. Higher bitrates give larger files with less audible loss.",
        },
        {
          question: "How much smaller will the MP3 be?",
          answer: "A 16-bit 44.1 kHz stereo WAV uses 1,411 kbps, so a 192 kbps MP3 is about 14% of its size and a 128 kbps MP3 about 9%. The expected size is shown before you convert.",
        },
        {
          question: "Should I keep the WAV?",
          answer: "Yes, if you might edit the recording again. MP3 is lossy, and editing and re-saving it adds a little loss each time. For a smaller copy with no loss, convert to FLAC with the [Audio Converter](/audio-converter).",
        },
        {
          question: "Are my WAV files uploaded?",
          answer: "No. They are decoded and encoded in this browser tab, so unreleased music and private recordings stay on your device.",
        },
      ],
    },
  },
  {
    slug: "m4a-to-mp3",
    baseToolId: "audio-converter",
    label: "M4A to MP3",
    toolProps: { to: "mp3" },
    definition: {
      name: "M4A to MP3 Converter",
      description: "Convert M4A (AAC) files from iPhone voice memos, iTunes or WhatsApp into MP3 that plays on any device.",
      seoTitle: "M4A to MP3 Converter Online Free – No Upload",
      seoDescription: "Convert M4A to MP3 so iPhone voice memos and AAC files play on any device. Batch convert with ZIP download, free, no upload or sign-up.",
      seoH1: "Convert M4A to MP3",
      keywords: ["m4a to mp3", "convert m4a to mp3", "m4a to mp3 converter", "iphone voice memo to mp3", "aac to mp3", "m4a to mp3 online free"],
      introParagraph:
        "Convert M4A to MP3 when a car stereo, an old player, a website or a piece of software won't accept Apple's format. M4A is an MP4 audio file, usually holding AAC sound, and it is what iPhone Voice Memos, iTunes and many messaging apps save. MP3 plays practically everywhere. Add one file or a batch, choose the bitrate and download the MP3s singly or as a ZIP. Both formats are lossy, so converting re-encodes the sound: pick a bitrate at least as high as the original, for example 256 kbps for an iTunes track or 96–128 kbps for a voice memo, and the difference is very hard to hear. Protected iTunes purchases (M4P) can't be converted. The files are decoded and encoded in your browser and are never uploaded.",
      howTo: {
        name: "How to Convert M4A to MP3",
        description: "Turn M4A files into MP3 in three steps.",
        steps: [
          { name: "Add files", text: "Click Add files or drop your M4A files onto the page." },
          { name: "Choose the quality", text: "MP3 is selected under Convert to. Set the Quality to match or exceed the original bitrate." },
          { name: "Convert and download", text: "Press Convert, then download each MP3 or Download all (ZIP)." },
        ],
      },
      faqs: [
        {
          question: "Does converting M4A to MP3 lose quality?",
          answer: "A little, because both are lossy and the sound is encoded a second time. At the same or a higher bitrate than the original it is very hard to hear.",
        },
        {
          question: "How do I convert an iPhone voice memo to MP3?",
          answer: "Share the memo from the Voice Memos app to Files, open this page on the phone or a computer, add the M4A file and convert. Voice memos sound fine at 96 kbps.",
        },
        {
          question: "Why won't my M4A file open?",
          answer: "Purchased iTunes tracks with copy protection (M4P) can't be decoded by a browser. A few M4A files hold Apple Lossless (ALAC) audio, which opens only in browsers that support it, such as Safari.",
        },
        {
          question: "Is anything uploaded?",
          answer: "No. Conversion runs in this browser tab. For other formats, such as FLAC or WAV, use the [Audio Converter](/audio-converter).",
        },
      ],
    },
  },
  {
    slug: "mp3-to-wav",
    baseToolId: "audio-converter",
    label: "MP3 to WAV",
    toolProps: { to: "wav" },
    definition: {
      name: "MP3 to WAV Converter",
      description: "Convert MP3 files to uncompressed WAV for editing software, video tools, samplers and anything that needs PCM audio.",
      seoTitle: "MP3 to WAV Converter Online Free – No Upload",
      seoDescription: "Convert MP3 to WAV at 16-bit, 24-bit or 32-bit float for editing software and samplers. Batch with ZIP download. Free, nothing uploaded.",
      seoH1: "Convert MP3 to WAV",
      keywords: ["mp3 to wav", "convert mp3 to wav", "mp3 to wav converter", "mp3 to wav 16 bit", "mp3 to wav 44100", "mp3 to wav online free"],
      introParagraph:
        "Convert MP3 to WAV when a program asks for uncompressed audio: a video editor, a DJ or sampler app, a phone system that plays hold music, or a tool that only reads PCM. The MP3 is decoded and written as a standard WAV file at 16-bit, 24-bit or 32-bit float, at the sample rate you choose, such as 44.1 kHz or 48 kHz, in stereo or mono. 16-bit at 44.1 kHz is the most widely accepted. Expect the file to be about ten times larger, roughly 10 MB per minute of stereo. Converting can't restore detail the MP3 encoder removed, but the WAV keeps the decoded sound exactly, and you can edit it without adding further loss. Add a batch of files and download them as a ZIP. Everything runs in your browser, so the files are never uploaded.",
      howTo: {
        name: "How to Convert MP3 to WAV",
        description: "Turn MP3 files into WAV in three steps.",
        steps: [
          { name: "Add files", text: "Click Add files or drop your MP3 files onto the page." },
          { name: "Set the format", text: "WAV is selected under Convert to. Choose the bit depth under Quality, and the sample rate if your software needs one." },
          { name: "Convert and download", text: "Press Convert, then download each WAV or Download all (ZIP)." },
        ],
      },
      faqs: [
        {
          question: "Does converting MP3 to WAV improve the sound?",
          answer: "No. The WAV holds exactly what the MP3 decodes to; detail removed when the MP3 was made can't come back. The benefit is compatibility and lossless editing from here on.",
        },
        {
          question: "Which bit depth and sample rate should I choose?",
          answer: "16-bit 44.1 kHz works almost everywhere. Use 48 kHz for video projects, and 24-bit or 32-bit float if you will process the audio heavily in an editor.",
        },
        {
          question: "Why is the WAV so much bigger?",
          answer: "WAV stores every sample without compression: 1,411 kbps for 16-bit 44.1 kHz stereo, against 128–320 kbps for MP3. For a lossless file about half that size, choose FLAC in the [Audio Converter](/audio-converter).",
        },
        {
          question: "Are my files uploaded?",
          answer: "No. The MP3 is decoded and the WAV written in this browser tab on your device.",
        },
      ],
    },
  },
  {
    slug: "mp4-to-mp3",
    baseToolId: "extract-audio-from-video",
    label: "MP4 to MP3",
    toolProps: { to: "mp3" },
    definition: {
      name: "MP4 to MP3 Converter",
      description: "Save the sound of an MP4 video as an MP3 file, with an optional trim, without uploading the video.",
      seoTitle: "MP4 to MP3 Converter Online – No Upload",
      seoDescription: "Convert MP4 to MP3 by pulling the audio track out of the video on your device. Choose the bitrate, trim if needed. Free, video not uploaded.",
      seoH1: "Convert MP4 to MP3",
      keywords: ["mp4 to mp3", "convert mp4 to mp3", "mp4 to mp3 converter", "video to mp3", "mp4 to mp3 online free", "mp4 to mp3 without upload"],
      introParagraph:
        "Convert MP4 to MP3 to keep just the sound of a video: a recorded lecture or meeting to listen to while commuting, the music from a clip you filmed, or a voice track to transcribe. Choose the video and the audio track is read out of the file on your device and encoded as MP3 at the bitrate you pick, 192 kbps by default, or lower for speech. Set a start and end first if you only need part of it. The video is never uploaded, which matters for private recordings and work meetings. Because the whole file is read into memory, very large videos, roughly over 1 GB on a computer or a few hundred MB on a phone, may not fit; the tool checks first and says so clearly. MOV and WebM files work the same way.",
      howTo: {
        name: "How to Convert MP4 to MP3",
        description: "Save an MP4 video's audio as MP3 in three steps.",
        steps: [
          { name: "Choose video", text: "Click Choose video or drop an MP4 file onto the page." },
          { name: "Check the format", text: "MP3 is selected under Format. Set the bitrate, and a start and end if you only need part." },
          { name: "Extract and download", text: "Press Extract audio, play the result, then click Download." },
        ],
      },
      faqs: [
        {
          question: "Is my MP4 uploaded?",
          answer: "No. The video is read and the MP3 encoded in this browser tab, so private videos stay on your device.",
        },
        {
          question: "What bitrate should the MP3 be?",
          answer: "192 kbps is a good default for music; 96–128 kbps is enough for talks and meetings. Phone videos usually carry 128–256 kbps AAC sound, so going higher than that adds size, not quality.",
        },
        {
          question: "Can I convert a long or large MP4?",
          answer: "Yes, as long as it fits in memory: up to roughly 1 GB on a computer. For longer recordings, a computer works better than a phone. To get WAV, FLAC or M4A instead, use [Extract Audio from Video](/extract-audio-from-video).",
        },
        {
          question: "Can I convert a YouTube video?",
          answer: "Not from a link. The tool works with video files on your device and doesn't download from websites.",
        },
      ],
    },
  },
  {
    slug: "remove-background-noise",
    baseToolId: "audio-enhancer",
    label: "Remove background noise",
    toolProps: { preset: "noise" },
    definition: {
      name: "Remove Background Noise",
      description: "Reduce steady background noise such as fan hum, hiss and room tone in a voice recording, in your browser.",
      seoTitle: "Remove Background Noise from Audio Online",
      seoDescription: "Remove background noise such as fan hum, hiss and room tone from voice recordings, with a before and after compare. Free, no upload.",
      seoH1: "Remove Background Noise from Audio",
      keywords: [
        "remove background noise",
        "remove background noise from audio",
        "noise reduction online",
        "remove hiss from audio",
        "remove hum from audio",
        "audio noise remover",
      ],
      introParagraph:
        "Remove background noise from a voice recording, a lecture, an interview or a video's soundtrack without installing an app. The tool listens to the quietest parts of the file, where only the background is heard, learns what that noise sounds like and lowers it everywhere by the strength you set in dB. Remove hum takes out the 50 or 60 Hz mains buzz and its harmonics that cheap cables and laptops pick up. Switch between Original and Enhanced while it plays to judge the result. This works best on steady sounds: a fan, air conditioning, computer hum, hiss and room tone. It can't remove music, traffic that comes and goes or other people talking, and a very high strength makes voices sound watery, so turn it down until the voice sounds natural. The file is processed on your device and never uploaded.",
      howTo: {
        name: "How to Remove Background Noise",
        description: "Clean up a noisy recording in three steps.",
        steps: [
          { name: "Open the recording", text: "Drop an audio or video file onto the page or click to choose one." },
          { name: "Set the strength", text: "Adjust Noise reduction, and switch on Remove hum at 50 or 60 Hz if there is a buzz. Press Enhance." },
          { name: "Compare and download", text: "Switch between Original and Enhanced while it plays, then click Download." },
        ],
      },
      faqs: [
        {
          question: "What noise can be removed?",
          answer: "Steady, continuous noise: fans, air conditioning, fridge or computer hum, microphone hiss and room tone. Sudden noises and other voices change too much to be learnt and stay in the recording.",
        },
        {
          question: "Why does the voice sound watery or robotic?",
          answer: "The noise reduction is too strong. Lower it by a few dB; a faint background is less distracting than a processed voice.",
        },
        {
          question: "Can I also make the voice clearer and louder?",
          answer: "Yes. The full [Audio Enhancer](/audio-enhancer) adds de-essing, clarity EQ, compression and a loudness target after noise reduction.",
        },
        {
          question: "Is my recording uploaded?",
          answer: "No. All processing happens in your browser with the Web Audio API, so the audio stays on your device.",
        },
      ],
    },
  },
  {
    slug: "remove-silence-from-audio",
    baseToolId: "audio-enhancer",
    label: "Remove silence",
    toolProps: { preset: "silence" },
    definition: {
      name: "Remove Silence from Audio",
      description: "Shorten long pauses and dead air in a recording automatically, with an adjustable threshold and minimum pause length.",
      seoTitle: "Remove Silence from Audio Online Free",
      seoDescription: "Remove silence and long pauses from audio automatically. Set the threshold and minimum length, compare before and after. Free, no upload.",
      seoH1: "Remove Silence from Audio",
      keywords: [
        "remove silence from audio",
        "silence remover",
        "remove pauses from audio",
        "cut silence from mp3",
        "remove dead air",
        "trim silence from audio",
      ],
      introParagraph:
        "Remove silence from audio to tighten a lecture, a podcast, a voice-over or a recording of a meeting. The tool finds stretches that stay below a volume threshold for longer than a minimum length you set, and shortens them so the speech runs on naturally rather than cutting words together. A lower threshold treats only true quiet as silence; a higher one also catches soft background noise between sentences. A longer minimum length keeps the natural pauses of speech and removes only the awkward ones. Switch between Original and Enhanced to check that nothing important was clipped. It works on any MP3, WAV, M4A or FLAC file, or the soundtrack of a video, and everything is processed in your browser without uploading the audio.",
      howTo: {
        name: "How to Remove Silence from Audio",
        description: "Cut out long pauses in three steps.",
        steps: [
          { name: "Open the file", text: "Drop an audio or video file onto the page or click to choose one." },
          { name: "Set the rules", text: "Adjust the silence threshold and the minimum length of a pause, then press Enhance." },
          { name: "Check and download", text: "Switch between Original and Enhanced while it plays, then click Download." },
        ],
      },
      faqs: [
        {
          question: "Will it cut my words together?",
          answer: "No. Long pauses are shortened, not removed completely, so a short natural gap stays between sentences. Raise the minimum length if it still sounds rushed.",
        },
        {
          question: "What threshold should I use?",
          answer: "Start with the default. If pauses with background noise are not caught, raise the threshold a little; if quiet words are being cut, lower it.",
        },
        {
          question: "Can I review every cut myself?",
          answer: "Yes, in the [Audio Editor](/audio-editor): Remove silences there shows the result on the timeline, and you can undo or adjust any cut. With an optional AI key it can also remove filler words.",
        },
        {
          question: "Is my audio uploaded?",
          answer: "No. The file is analysed and processed in your browser and stays on your device.",
        },
      ],
    },
  },
  {
    slug: "change-audio-pitch",
    baseToolId: "change-audio-speed",
    label: "Change pitch",
    toolProps: { mode: "pitch" },
    definition: {
      name: "Change Audio Pitch",
      description: "Shift the pitch of a song or recording up or down by up to 12 semitones without changing its speed.",
      seoTitle: "Change Audio Pitch Online – Pitch Shifter",
      seoDescription: "Change audio pitch up or down by up to 12 semitones and keep the original tempo, to change a song's key or tune a track. Free, no upload.",
      seoH1: "Change Audio Pitch Without Changing Speed",
      keywords: ["change audio pitch", "pitch shifter", "change pitch of a song", "transpose audio", "change key of a song", "pitch changer online"],
      introParagraph:
        "Change audio pitch to move a song into a key that suits your voice, to match a backing track to a tuned-down guitar, or to make a voice sound higher or lower. Move Pitch from −12 to +12 semitones; the length and tempo of the audio stay exactly the same, because the sound is time-stretched and resampled together. One semitone is one key on a piano, and twelve make an octave. Preview while you adjust, then apply and download the result as MP3, WAV, FLAC, M4A or Opus. Small shifts of one to three semitones sound natural; large shifts can give voices a slightly artificial tone, as in any pitch shifter. If you want speed and pitch to change together like a tape, switch Keep pitch off. The audio never leaves your device.",
      howTo: {
        name: "How to Change Audio Pitch",
        description: "Shift the pitch of audio in three steps.",
        steps: [
          { name: "Open the file", text: "Drop an audio file onto the page or click to choose one." },
          { name: "Set the pitch", text: "Move Pitch up or down in semitones and listen to the preview." },
          { name: "Apply and download", text: "Press Apply, then click Download." },
        ],
      },
      faqs: [
        {
          question: "How many semitones do I need to change key?",
          answer: "Count the piano keys, black and white, between the two keys: C to D is +2, C to A is −3 (or +9). Most singers move a song by 1–4 semitones.",
        },
        {
          question: "Does changing pitch change the length?",
          answer: "No. The tempo and length stay the same. To change speed as well, use [Change Audio Speed](/change-audio-speed).",
        },
        {
          question: "Can I tune a song a few cents rather than a semitone?",
          answer: "For a correction smaller than a semitone, switch Keep pitch off and change the speed very slightly: 1% faster raises pitch by about 17 cents.",
        },
        {
          question: "Is the audio uploaded?",
          answer: "No. Pitch shifting runs in your browser and the file stays on your device.",
        },
      ],
    },
  },
];
