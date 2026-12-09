# Google Play listing for KissThePDF

Everything needed to publish the Android app (`space.kissthepdf.app`) on Google Play: listing text, graphics, and the answers for the Play Console forms.

## Files

| Path | What it is |
|---|---|
| `listing/en-US/title.txt` | App name (30 characters max) |
| `listing/en-US/short-description.txt` | Short description (80 max) |
| `listing/en-US/full-description.txt` | Full description (4000 max), plain text |
| `listing/en-US/release-notes-1.0.0.txt` | "What's new" for version 1.0.0 (500 max) |
| `listing/en-IN/` | English (India) translation: leads with exam photo uploads and GST invoices, uses British spelling |
| `check-listing.mjs` | Checks every limit, the tool count against `src/registry/status.ts`, and that there are no emoji, email addresses or ranking words |
| `graphics/icon-512.png` | Store icon: 512 x 512, 32-bit PNG, full square (Play applies the mask) |
| `graphics/feature-graphic.png` | Feature graphic: 1024 x 500, 24-bit PNG, no alpha |
| `graphics/feature-graphic.svg` | The feature graphic's source, written by the generator |
| `graphics/generate.mjs` | Makes both graphics from `assets/images/icon.png` and the bundled brand fonts (needs `kissthepdf-web/node_modules` for sharp) |
| `screenshots/` | Phone screenshots (made separately) |
| `play-console-answers.md` | Answers for every Play Console form, with the evidence from the code |

## Commands

```bash
cd kissthepdf-mobile
node store/google-play/check-listing.mjs        # check the listing text
node store/google-play/graphics/generate.mjs    # remake the graphics and print their sizes
```

When you add tools, rerun `check-listing.mjs`. It fails if the "N tools" in the text no longer matches the registry.

## Upload checklist, in order

1. **Website first.** Deploy kissthepdf-web so that `https://www.kissthepdf.space/privacy#mobile-app` (the "Android and iOS app" section) is live.
2. **Create the app** in Play Console: name, English (United States), App, Free. Accept the declarations.
3. **App content** (Policy > App content), using `play-console-answers.md`:
   1. Privacy policy: `https://www.kissthepdf.space/privacy`
   2. App access: all functionality available without special access
   3. Ads: no
   4. Content rating: the IARC questionnaire (section 6)
   5. Target audience: 13–15, 16–17, 18+; doesn't appeal to children
   6. News app: no
   7. Data safety: section 13 (ML Kit diagnostics only)
   8. Government app: no
   9. Financial features: none
   10. Health: no health features
   11. Advertising ID: no (after checking the bundle)
   12. Foreground service: media playback for White Noise, with a video link
4. **Store settings:** category Productivity, tags, contact email `<support email>`, website.
5. **Main store listing:** paste the text from `listing/en-US/`. Upload `graphics/icon-512.png`, `graphics/feature-graphic.png` and the phone screenshots. Add the `en-IN` translation.
6. **Build:** check the AAB's merged manifest (section 15 of the answers). Keep **Play App Signing on**.
7. **Internal testing:** upload the AAB and test it on your own phone.
8. **Closed testing:** 12 or more testers opted in for 14 consecutive days (required for new personal accounts). Collect feedback.
9. **Apply for production** from the Dashboard, then roll out (a staged rollout is fine).

## Things you fill in

- `<support email>`: a public support address for the listing and the IARC questionnaire.
- `<video URL>`: an unlisted video of White Noise playing with the screen locked, for the foreground service declaration.
- Whether to block `SYSTEM_ALERT_WINDOW` in `app.json` (recommended; see the answers, section 14).
