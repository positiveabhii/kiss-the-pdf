# Play Console answers for KissThePDF (Android)

A guide to keep open while you fill in the Play Console for `space.kissthepdf.app`. Every answer below was checked against the code on 2026-12-08. The section "What these answers are based on" at the end lists the evidence. If the code changes (a new SDK, a network feature, AI), check the answers again.

Things only you can fill in are written like `<this>`.

---

## 1. Create the app

| Field | Answer |
|---|---|
| App name | `KissThePDF: PDF & Scanner` (from `listing/en-US/title.txt`) |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | Free. Once an app is published as free, it can't be changed to paid. That fits: there is no paywall. |
| Declarations | Accept the Developer Program Policies and the US export laws declaration. |

## 2. Store listing (Grow > Store presence > Main store listing)

- **App name, short description, full description:** paste from `listing/en-US/`. Run `node store/google-play/check-listing.mjs` first.
- **App icon:** `graphics/icon-512.png`.
- **Feature graphic:** `graphics/feature-graphic.png`.
- **Phone screenshots:** from `screenshots/` (2 to 8; the app is portrait-only). Tablet screenshots are optional. Without them the app is still offered on tablets but won't be featured in tablet lists.
- **Video:** none (optional).
- **en-IN translation:** in the Main store listing, choose *Manage translations > Add your own translation text > English (India) – en-IN* and paste from `listing/en-IN/`. It leads with exam photo uploads and GST invoices, and is shown to people whose phone is set to English (India).

### App category and tags (Store settings)

- **App or game:** App.
- **Category:** **Productivity**. Most of what the app does is document work: PDFs, scanning, forms and invoices. *Tools* is a reasonable second choice, but the PDF and document focus fits Productivity better.
- **Tags:** Play shows a fixed list. Pick up to 5 that match. Look for the PDF, document scanner, document editor/office, calculator and utilities tags. Don't pick tags for things the app doesn't do, such as cloud storage or e-signature services.

### Store listing contact details

| Field | Answer |
|---|---|
| Email (required, public) | `<support email>`. Use an address you're happy to show publicly. A separate support address is better than a personal one. |
| Phone | Leave empty (optional). |
| Website | `https://www.kissthepdf.space` (its contact page is `https://www.kissthepdf.space/contact`). |

## 3. Privacy policy (Policy > App content > Privacy policy)

**URL:** `https://www.kissthepdf.space/privacy`

The website's privacy page used to describe only the website. A new section, **"Android and iOS app"** (`#mobile-app`), now covers the app: on-device processing, what is stored on the phone, permissions, local notifications, ML Kit diagnostics on Android, links that open the browser, and the fact that the app has no AI requests. The change is in `kissthepdf-web/src/app/(app)/privacy/page.tsx`.

**Deploy the website before you submit.** Google's reviewers read the live page. Also, the page's "Last updated" date comes from `CONTENT_REVIEWED` in `src/lib/site-facts.ts`, which the whole site shares. Bump it if you want the date to reflect this change.

## 4. App access

**"All functionality is available without any special access."** There is no login, account, invite code or paywall.

## 5. Ads

**"No, my app does not contain ads."** No ad SDK is in `package.json` or the native dependencies, and the app's own Settings screen says "no ads".

## 6. Content rating (IARC questionnaire)

- **Email:** `<support email>`
- **Category:** "All Other App Types" (the utility / productivity / communication / other category; it is not a game, social or news app).
- Answers:

| Question | Answer | Why |
|---|---|---|
| Violence, blood, gore | No | |
| Fear / horror | No | |
| Sexuality, nudity | No | |
| Crude humour / bad language | No | The meme maker and fancy-text tools use only what the user types. There is no built-in offensive content. |
| Drugs, alcohol, tobacco | No | |
| Gambling (real or simulated) | No | The dice roller and random picker are plain random numbers, with no betting or prizes. |
| Does the app let users interact or exchange content with each other? | No | There's no chat, feed, profile or upload. Sharing a file uses Android's share sheet to other apps, which is not in-app user interaction. |
| Does the app share the user's current location with other users? | No | The app has no location permission (blocked in `app.json`). |
| Does the app let users buy digital goods? | No | |
| Does the app contain a web browser or search engine (unrestricted internet access)? | No | Links open in the phone's browser (Custom Tabs / `Linking`). The app has no browser of its own. |
| Is it a "Lottery/Gambling" or "Contests" app | No | |

Expected result: **Everyone / PEGI 3 / USK 0 / IARC 3+**.

## 7. Target audience and content

- **Target age groups:** **13–15, 16–17, 18 and over.** Students preparing exam applications (NEET, JEE, CUET) are often 16–17, so include those groups. **Don't select any group under 13.** That would put the app under the Families policy, which needs every SDK to be Families-certified, and ML Kit's diagnostics would need a separate review.
- **"Could your store listing unintentionally appeal to children?"** **No.** There are no cartoon characters, games or child-oriented language. The listing and icon are about documents.
- **Store presence / Teacher Approved:** not applicable.

## 8. News app

**No.**

## 9. Government apps

**No.** The app isn't made by or for a government. Its Exam & Form Documents tool shows upload rules for exams such as NEET, JEE, CUET, GATE, IBPS and RRB, with the source and date of each and an "Open the official source" button. To meet Play's misrepresentation rules for government information, the full description says *"KissThePDF is not affiliated with any exam body or government agency"*. (Suggestion: add the same sentence to the Exam & Form Documents screen in the app, `src/tools/pdf/exam.tsx`. The screen doesn't say it yet.)

## 10. Financial features

**"My app doesn't provide any of these financial features."**

- The loan, EMI, SIP, FD, RD, PPF, GST, mortgage, interest and salary calculators only do arithmetic on numbers you type. They don't offer, arrange or advertise loans, investments, banking, insurance, crypto or payments.
- The invoice, receipt and quotation generators make PDF documents. They don't send or collect money.
- The QR generator can encode a UPI payment link (payee, amount, note). Your own payment app reads it; KissThePDF processes no payment.
- So none of the declaration's categories (personal loans, banking, investment, payments, crypto and so on) apply. The listing also says "The app makes no payments and gives no financial advice."

## 11. Health apps

**"My app does not have any health features."**

The BMI, body fat, calorie, ideal weight and water intake calculators are general formulas on numbers you type. Nothing is saved as health data or sent anywhere, there's no medical claim, and the app isn't a health, fitness-tracking or medical app. If a reviewer disagrees, the closest categories are "Nutrition and weight management" and "Activity and fitness". Choosing them changes nothing else, because no data is collected.

## 12. Advertising ID

**"No, my app does not use advertising ID."** No ad or analytics SDK reads it. Check the release bundle's merged manifest for `com.google.android.gms.permission.AD_ID` (see section 15). If a library added it, either remove it with `blockedPermissions` in `app.json` or answer that the ID is used only by that library.

## 13. Data safety

This is the one place where "the app collects nothing" needs care. **KissThePDF itself never sends anything off the phone.** But on Android the document scanner, OCR and QR scanner use **Google's ML Kit** (through Google Play services), and Google documents that ML Kit sends Google diagnostic and usage information. Play counts data collected by SDKs in your app as collected by your app. The honest answer is therefore to declare ML Kit's diagnostics, and nothing else.

Source: https://developers.google.com/ml-kit/android-data-disclosure. It says ML Kit collects device information (manufacturer, model, OS version), app package name and version, "device or other identifiers" (per-installation or device identifiers) and performance metrics, "used for diagnostics and usage analytics". It says ML Kit "encrypts the data in transit using HTTPS" and "does not transfer this data to third-parties". The images and text ML Kit reads are processed on the device and aren't in that list.

### Recommended answers

**Data collection and security**

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** (only the ML Kit diagnostics below) |
| Is all of the user data collected by your app encrypted in transit? | **Yes** (ML Kit uses HTTPS) |
| Which account creation methods does your app support? | **My app does not allow users to create an account** |
| Do you provide a way for users to request that their data is deleted? | **No.** You never receive this data; it goes to Google under its own retention. (No deletion URL is needed, because the app has no accounts.) |

**Data types: select only these two**

| Data type | Collected | Shared | Processed ephemerally | Required or optional | Purpose |
|---|---|---|---|---|---|
| App info and performance > **Diagnostics** | Yes | No | No | Required (users can't turn it off) | **Analytics** (Google: "diagnostics and usage analytics") |
| Device or other IDs > **Device or other IDs** | Yes | No | No | Required | **Analytics** |

"Shared" is **No**. ML Kit sends the data to Google as the provider of a library you use, which Play treats as a service provider, not as sharing with a third party, and Google says it doesn't pass it on.

**Everything else: not collected.** Under Play's definition, data processed only on the device is not "collected". That covers:

- **Files and docs, photos and videos:** PDFs and images are read and processed on the phone. Results go to the app's private cache (cleared at each start) until you save or share them yourself. No upload code exists; the app has no server.
- **Camera:** used on-device for the document scanner, the QR scanner (also in the TOTP tool) and "take a photo" in image tools. Frames aren't stored or sent anywhere.
- **Photos library:** Android's photo picker returns only the photos you choose. "Save to Photos" only adds images. The app requests `READ_MEDIA_VISUAL_USER_SELECTED` but not `READ_MEDIA_IMAGES`.
- **Notifications:** timer, Pomodoro and countdown-to-date alerts are **local notifications** scheduled on the phone with `expo-notifications`. The app never requests a push token, and there's no push server. Firebase Messaging is linked by `expo-notifications`, but without a `google-services.json` it isn't initialised and sends nothing.
- **App activity, personal info, location, contacts, audio, messages, calendar, health, financial info, web history:** not collected. The microphone, location and contacts permissions are blocked in `app.json`.
- **Settings stored on the phone** (favourites, recent tools, theme, calculator history, drafts, saved business details) live in local storage. Two-factor (TOTP) secrets are kept in `expo-secure-store` (Android Keystore-encrypted) only if the user turns on "Remember". None of it is sent anywhere. If the user has Android backup on, Android may include the app's settings in the user's own Google backup. This is the system's backup, not developer collection, and secure-store data is excluded by the backup rules.
- **AI:** the app has **no** AI or bring-your-own-key features, so it never calls an AI provider. "Open in Claude" in the prompts tool only opens `claude.ai` in the browser with the text the user filled in, when they tap it.
- **Links:** the website, GitHub, official exam notices, OpenStreetMap (from the EXIF viewer's GPS) and links read from QR codes open in the browser only when tapped. What those sites receive is governed by their own policies, not your app's data safety.

**Security practices you can tick:** "Data is encrypted in transit". Optionally, "Your app's data safety has been independently validated": **No**.

### If you decide ML Kit's diagnostics don't count

Some developers answer "No data collected" because the app itself sends nothing. That contradicts Google's ML Kit disclosure page, and Play can flag the mismatch when it scans the SDKs in the bundle. **Recommended: declare the two items above.** It costs nothing, and the privacy page already explains it.

## 14. Permission and other declarations

The permissions in the generated manifest (`android/app/src/main/AndroidManifest.xml` after `expo prebuild`, plus what libraries merge in) and what each is for:

| Permission | From | Used for | Play declaration needed? |
|---|---|---|---|
| `CAMERA` | expo-camera, expo-image-picker | Scanner, QR scanner, taking a photo for a tool. Asked only when used. | No form, but the purpose must be in the privacy policy (it is). |
| `POST_NOTIFICATIONS` | expo-notifications | Timer, Pomodoro and countdown alerts, asked only when the user switches alerts on | No |
| `RECEIVE_BOOT_COMPLETED` | expo-notifications | Restores scheduled timer alerts after a reboot | No |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK` | expo-audio (`enableBackgroundPlayback: true`) | White Noise keeps playing with the screen locked, with lock-screen controls and a sleep timer (`src/tools/sound/SoundTools.tsx`) | **Yes: App content > Foreground service permissions.** See below. |
| `READ_MEDIA_VISUAL_USER_SELECTED` | expo-media-library | Partial photo access on Android 14+ | No (the Photo and video permissions form is for `READ_MEDIA_IMAGES`/`VIDEO`, which aren't requested: `granularPermissions: []`) |
| `READ/WRITE_EXTERNAL_STORAGE` (max SDK 32) | expo-file-system, image picker, media library | Old Android versions only | No |
| `INTERNET`, `ACCESS_NETWORK_STATE` | React Native, ML Kit | Links, ML Kit model and diagnostics | No |
| `VIBRATE`, `MODIFY_AUDIO_SETTINGS` | haptics, expo-audio | Haptics, timer alarm and sound tools | No |
| `SYSTEM_ALERT_WINDOW` | Expo template (dev menu) | Nothing in the release app | No form, but see the note below |
| Blocked: `RECORD_AUDIO`, `ACCESS_FINE/COARSE_LOCATION`, `READ_CONTACTS` | `blockedPermissions` in `app.json` | – | – |

### Foreground service declaration (media playback)

Play asks this for apps targeting Android 14+ that declare foreground service types. Answer:

- **Type:** Media playback.
- **Description (paste):** "The White Noise tool plays white, pink or brown noise that the user starts. It keeps playing when the screen is locked or the user switches apps, so it can be used for sleep or focus, with lock-screen play/pause controls and an optional sleep timer. Playback stops when the user stops it, the timer ends, or the tool is closed."
- **User impact if deferred or interrupted:** "The sound the user started would stop as soon as the screen locks."
- **Video:** Play asks for a link to a short video showing the feature. Record about 20 seconds on a phone: open White Noise, press Play, lock the screen, and show the lock-screen controls. Upload it to YouTube as **unlisted** and paste the link: `<video URL>`.

### Exact alarms

**Not used.** Neither `SCHEDULE_EXACT_ALARM` nor `USE_EXACT_ALARM` is in the manifest, and the app never calls `getExactAlarmPermissionsAsync`. Without the permission, `expo-notifications` schedules timer alerts with inexact alarms. On most phones they still arrive on time, but Android may delay them by a few minutes in battery-saving states. No alarm-clock declaration is needed. Keep it that way: `USE_EXACT_ALARM` is restricted to alarm-clock and calendar apps.

### `SYSTEM_ALERT_WINDOW` (worth removing)

Expo's template adds this ("display over other apps") for the development menu. The release app never uses it, and Play reviewers and users treat it as a sensitive permission. To drop it, add `"android.permission.SYSTEM_ALERT_WINDOW"` to `android.blockedPermissions` in `app.json` and rebuild. It's your decision; it's left unchanged here because the build is being done separately.

## 15. Check the release bundle before uploading

The manifest Play sees is the merged one inside the AAB, not the file in `android/`. Check it once per release:

```bash
# bundletool: https://github.com/google/bundletool/releases
java -jar bundletool.jar dump manifest --bundle path/to/app-release.aab | grep -E "uses-permission|foregroundServiceType"
```

Confirm that the result shows:

- no `SCHEDULE_EXACT_ALARM` or `USE_EXACT_ALARM`;
- no `READ_MEDIA_IMAGES` or `READ_MEDIA_VIDEO`;
- no `AD_ID`;
- no `RECORD_AUDIO`, location or contacts permissions;
- `foregroundServiceType="mediaPlayback"` only.

After uploading, Play Console's *App bundle explorer* shows the same list.

## 16. Testing tracks and production access

### Upload order

1. **Internal testing** (up to 100 testers, available within minutes, no review needed for most changes). Upload the first AAB here, install it from the Play Store link on your own phone, and check the scanner, OCR, sharing a PDF into the app and timer alerts.
2. **Closed testing.** For a new personal developer account this step is required before production (see below).
3. **Production.** Apply for access from the Dashboard once the closed test has met the rule, then roll out, optionally as a staged rollout (for example 20%, then 100%).

### The closed-testing rule for new personal accounts

Personal developer accounts created after 13 November 2023 must run a **closed test with at least 12 testers who stay opted in for at least 14 consecutive days** before they can apply for production. How to do it:

1. **Testing > Closed testing > Create track** (or use the default "Closed testing – Alpha"). Choose countries (at least India, and wherever your testers are).
2. **Testers:** add an email list, or better a **Google Group**, so people can join themselves. Recruit **15–20 people** so you still have 12 if some drop out: friends, classmates, contributors from the GitHub repo, open-source communities. Each tester needs a Google account on an Android phone.
3. Upload the AAB to the closed track (or promote the internal release), fill in the release notes from `release-notes-1.0.0.txt`, and **send the release for review**. The first review can take a few days.
4. Once it is approved, share the **opt-in link** (Closed testing > Testers). Each tester must open it, tap **Become a tester**, and **install the app from Play**. Opting in without installing may not count, so ask people to install it and open it a few times.
5. Keep at least 12 opted in for 14 days in a row. If someone leaves, add another tester. The Dashboard shows progress against the requirement.
6. Ask testers for feedback during the test (a Google Form, or GitHub issues). Google's production application asks what you learned and changed, so keep notes. Publishing a small update during the test helps.
7. After 14 days, go to **Dashboard > Apply for production** and answer the questionnaire: how you recruited testers, how engaged they were, what feedback you got and what you changed, and why the app is ready. Google reviews the application, usually within about a week.

### Play App Signing

**Keep Play App Signing on (the default).** Google holds the app signing key; you sign uploads with your **upload key** (the keystore that `plugins/with-release-signing.js` reads from `~/.gradle/gradle.properties`). If the upload key is ever lost, Google can reset it, which isn't possible when you manage the signing key yourself. Keep the upload keystore and its passwords backed up somewhere safe, outside the repo.

---

## What these answers are based on

- **No network code of its own.** A search of `src/` and `modules/` for `fetch(`, `XMLHttpRequest`, `WebSocket`, `HttpURLConnection` and `URLSession` found only font loaders. Those take bundled fonts on mobile (`TextToPdf.tsx` and `DocumentBuilder.tsx` pass `loadBundledFont`) and are web-shared code. All outbound URLs are links opened through `Linking.openURL` or `WebBrowser.openBrowserAsync` when the user taps them: the website, GitHub, exam sources, claude.ai, OpenStreetMap, QR contents and GST rate sources.
- **No analytics, crash reporting or ads:** no Sentry, Firebase Analytics or Crashlytics, AdMob, Amplitude, Mixpanel, PostHog or similar in `package.json`. `expo-updates` is not a dependency (the manifest marks it disabled).
- **No AI or BYOK:** there is no API key handling and no provider calls. `expo-secure-store` is used only for TOTP accounts (`src/tools/secure/KeyTools.tsx`). The Claude prompts tool builds a `https://claude.ai/new?q=…` link and opens it.
- **ML Kit:** `react-native-document-scanner-plugin` (`play-services-mlkit-document-scanner`), `expo-text-extractor` (`play-services-mlkit-text-recognition`), and `expo-camera` barcode scanning (`com.google.mlkit:barcode-scanning`, `play-services-code-scanner`). On iOS these use Apple frameworks (VisionKit, Vision) and ZXing. No Google SDK is used there.
- **Notifications:** `src/lib/timer-alerts.ts`, local `DATE` triggers only, with no push token calls anywhere.
- **Permissions:** `app.json` plugins and `blockedPermissions`, the prebuilt `android/app/src/main/AndroidManifest.xml`, and the library manifests in `node_modules` (expo-notifications, expo-media-library, expo-audio's config plugin, expo-camera, expo-image-picker, expo-file-system).
- **Tool count (271):** computed from `PORTED` in `src/registry/status.ts` by `check-listing.mjs`.
