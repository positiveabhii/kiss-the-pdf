import type { BlogPost } from "./types";

export const privacySecurityPosts: BlogPost[] = [
  // ------------------------------------------------------------------
  // 1. Remove location from photos
  // ------------------------------------------------------------------
  {
    slug: "how-to-remove-location-from-photos",
    category: "How-To",
    title: "How to Remove Location from Photos (iPhone, Android, PC, Browser)",
    seoTitle: "How to Remove Location from Photos Before Sharing",
    description:
      "Remove GPS location from photos on iPhone, Android, Windows and Mac, or in your browser with no upload. Plus which apps strip it for you and which keep it.",
    summary:
      "To remove location from a photo, delete the GPS tags stored in its EXIF data. On iPhone tap Options in the share sheet and turn off Location. On Windows use Properties > Details > Remove Properties. On any computer, a browser tool such as KissThePDF's Remove Location from Photo deletes the GPS block without re-compressing the image or uploading it.",
    coverLine: "Share the picture, not your home address",
    tags: ["privacy", "photos", "metadata", "mobile", "windows", "mac"],
    keywords: [
      "remove location from photo",
      "remove gps from photo",
      "how to remove location from iphone photo",
      "remove geotag from picture",
      "delete photo location data",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "Why photos carry your location",
        blocks: [
          {
            type: "p",
            text: "When your phone's camera app has location access, every photo gets GPS coordinates written into its EXIF metadata, usually accurate to a few metres. The picture looks the same, but anyone who receives the original file can open it in a metadata viewer and see a pin on a map. A photo of a sofa you're selling, taken in your living room, can give away your address. Our explainer on [what EXIF data is](/blog/what-is-exif-data) covers everything else that block can hold.",
          },
          {
            type: "p",
            text: "Before removing anything, check. Drop the photo into the [EXIF Viewer](/exif-viewer): if it has GPS tags you'll see the coordinates and a link to the spot. If it shows none, there is nothing to remove.",
          },
        ],
      },
      {
        heading: "Remove location from a photo in your browser (any device)",
        blocks: [
          {
            type: "p",
            text: "[Remove Location from Photo](/remove-photo-location) deletes only the location and keeps the rest: camera model, lens, exposure, date and rotation. It removes the GPS block and also drops XMP and IPTC data, because those can hold place names or coordinates too. The compressed picture data is copied unchanged, so quality and file size stay the same.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Keep Location only selected",
                text: "Open [Remove Location from Photo](/remove-photo-location). Under **Remove**, **Location only** is already selected.",
              },
              {
                title: "Add your photos",
                text: "Drop one or more JPEG, PNG or WebP files onto the page. Batches are fine.",
              },
              {
                title: "Download",
                text: "Each file shows **Location removed** once it has been checked. Click **Download**, or **Download all (ZIP)** for a batch.",
              },
            ],
          },
          {
            type: "p",
            text: "Want to strip everything, including camera details, dates and embedded thumbnails? Use the [EXIF Remover](/exif-remover) instead. Both run in the browser: the photos are processed on your device and never uploaded.",
          },
          {
            type: "tip",
            text: "iPhone HEIC photos can't be cleaned losslessly in a browser. Export them as JPEG first (or set **Settings > Camera > Formats > Most Compatible** for future photos), then clean the JPEG.",
          },
        ],
      },
      {
        heading: "Remove location from a photo on iPhone",
        blocks: [
          {
            type: "p",
            text: "iOS lets you leave the location out each time you share. In the Photos app, select the photo, tap **Share**, then tap **Options** near the top of the share sheet and switch **Location** off. The copy you send has no GPS data; the photo in your library keeps it. You can also remove or change a photo's location in its info panel (swipe up on the photo), which affects the library copy.",
          },
          {
            type: "p",
            text: "To stop new photos being tagged at all, go to **Settings > Privacy & Security > Location Services > Camera** and choose **Never**. Exact menu names shift a little between iOS versions.",
          },
        ],
      },
      {
        heading: "Remove location from a photo on Android",
        blocks: [
          {
            type: "p",
            text: "Android varies by maker, so there is no single menu. Three things are worth knowing:",
          },
          {
            type: "list",
            items: [
              "**Stop tagging new photos.** Most camera apps have a **Location tags** or **Save location** switch in their settings. Turn it off, or remove the camera app's location permission in system settings.",
              "**Google Photos** shows a photo's location in its info panel and lets you edit or remove it there, and it has sharing settings that leave location out of shared links. Because these settings change, check the file you actually send with an EXIF viewer.",
              "**Samsung Gallery** and some other gallery apps offer a remove-location option when you share. Look for it in the share screen.",
            ],
          },
        ],
      },
      {
        heading: "Remove location from a photo on Windows and Mac",
        blocks: [
          {
            type: "p",
            text: "**Windows:** right-click the photo, choose **Properties**, open the **Details** tab and click **Remove Properties and Personal Information**. Pick **Create a copy with all possible properties removed**, or choose **Remove the following properties** and tick the GPS fields. This works for JPEG; support for other formats is patchy.",
          },
          {
            type: "p",
            text: "**Mac:** open the photo in Preview, choose **Tools > Show Inspector**, open the info tab and, if there is a **GPS** section, click **Remove Location Info**. In the Photos app, **Image > Location > Hide Location** hides it in your library, and when you export, leave **Location information** unticked so the exported file has none.",
          },
        ],
      },
      {
        heading: "Do social media and messaging apps remove location?",
        blocks: [
          {
            type: "p",
            text: "Often, but don't rely on it. Most large social networks remove EXIF data from photos they display, and messaging apps usually re-compress photos sent the normal way, which drops metadata. The gaps are where the original file travels untouched:",
          },
          {
            type: "table",
            headers: ["How the photo is shared", "Location usually kept?"],
            rows: [
              ["Posted to a major social network as a photo", "Usually removed from the displayed image"],
              ["Sent in a chat app as a normal photo", "Usually removed by re-compression"],
              ["Sent in a chat app as a file or document", "Often kept: the original is sent"],
              ["Email attachment", "Kept"],
              ["Cloud storage or shared-drive link", "Kept"],
              ["Marketplace listings, forums, small sites", "Depends on the site"],
              ["AirDrop or Nearby Share", "Kept unless you turn Location off first"],
            ],
          },
          {
            type: "p",
            text: "Services also change their processing without notice, and the platform itself still receives the original. Cleaning the file yourself means you don't depend on anyone else's pipeline.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Does removing location from a photo reduce its quality?",
        answer:
          "Not with a lossless tool. Remove Location from Photo and the EXIF Remover on KissThePDF cut out the metadata segments and copy the compressed image data unchanged, so the pixels are identical. Editors that re-save the image may re-compress it.",
      },
      {
        question: "How can I tell if a photo has location data?",
        answer:
          "Open it in an EXIF viewer. If GPS latitude and longitude tags are present, the photo has a location. On iPhone, swiping up on a photo shows a map if it is tagged; on Windows, Properties > Details lists GPS fields.",
      },
      {
        question: "Do screenshots contain location?",
        answer:
          "Normally no. Screenshots are saved by the operating system, not the camera, and do not get GPS tags. They can still show sensitive information in the image itself, which needs redaction rather than metadata removal.",
      },
      {
        question: "Is removing location enough to make a photo anonymous?",
        answer:
          "No. The image itself can reveal a place through street signs, landmarks, a view from a window or a house number. Removing GPS tags only removes the hidden coordinates.",
      },
    ],
    relatedTools: ["exif-remover", "exif-viewer", "image-redact"],
    relatedPosts: ["what-is-exif-data", "how-to-share-files-privately", "how-to-redact-a-screenshot"],
  },

  // ------------------------------------------------------------------
  // 2. What is EXIF data
  // ------------------------------------------------------------------
  {
    slug: "what-is-exif-data",
    category: "Explainers",
    title: "What Is EXIF Data? What Your Photos Reveal and How to Check",
    seoTitle: "What Is EXIF Data? What Your Photos Reveal",
    description:
      "EXIF data is hidden information stored inside photos: camera, settings, date and often GPS location. See what it contains, how to view it and how to remove it.",
    summary:
      "EXIF (Exchangeable Image File Format) data is metadata a camera or phone writes inside a photo file: the device make and model, lens, exposure settings, date and time, orientation and, if location services were on, GPS coordinates. It does not change how the picture looks, but anyone with the original file can read it with an EXIF viewer.",
    coverLine: "The data hiding inside every photo you take",
    tags: ["metadata", "photos", "privacy", "security"],
    keywords: [
      "what is exif data",
      "exif data meaning",
      "how to view exif data",
      "what does exif data show",
      "photo metadata",
    ],
    published: "2026-11-24",
    sections: [
      {
        heading: "EXIF data explained in plain terms",
        blocks: [
          {
            type: "p",
            text: "EXIF is a standard, maintained by Japanese camera industry bodies (JEITA and CIPA), for storing information about a photo inside the photo file itself. Every time you press the shutter, the camera or phone fills in a set of tags: what took the picture, how, when and, optionally, where. In a JPEG the block sits in a segment near the start of the file, before the image data, so it travels with the file wherever it is copied.",
          },
          {
            type: "p",
            text: "It is useful. Photo apps use it to sort pictures by date, map them by place, rotate portraits the right way up and show the settings a photographer used. The problem is that it also travels to people you send the file to.",
          },
        ],
      },
      {
        heading: "What information does EXIF data contain?",
        blocks: [
          {
            type: "table",
            caption: "Common EXIF tags and why they matter",
            headers: ["Tag group", "Examples", "Privacy risk"],
            rows: [
              ["Device", "Make, model, lens, software version", "Low: identifies your phone model"],
              ["Capture settings", "Aperture, shutter speed, ISO, focal length, flash", "None for most people"],
              ["Date and time", "Original capture time, sometimes time zone offset", "Medium: shows when you were somewhere"],
              ["GPS", "Latitude, longitude, altitude, direction", "High: can pinpoint a home or school"],
              ["Orientation", "Rotate 90 degrees and similar", "None"],
              ["Thumbnail", "A small preview image", "Medium: may show the uncropped original"],
              ["Identifiers", "Camera serial number, owner name (some cameras)", "Medium: links photos to one device"],
            ],
          },
          {
            type: "p",
            text: "The embedded thumbnail deserves a mention: some editors crop the main image but leave the old thumbnail in place, so a cropped-out detail can survive in the preview.",
          },
        ],
      },
      {
        heading: "EXIF vs XMP vs IPTC: the other photo metadata",
        blocks: [
          {
            type: "p",
            text: "EXIF is not the only block. Files edited in Lightroom, Photoshop or a phone editor often carry two more:",
          },
          {
            type: "list",
            items: [
              "**XMP** is an XML block used by editing software for ratings, edit history, keywords and rights. It can also repeat GPS coordinates and place names.",
              "**IPTC** holds captions, credits, copyright and keywords, used by news and stock agencies. It can include city, state and country fields.",
              "**ICC profile** describes the colour space. It is harmless and worth keeping so colours display correctly.",
            ],
          },
          {
            type: "p",
            text: "PNG, WebP, HEIC and AVIF files can hold EXIF and XMP too. Screenshots usually carry very little, while photos exported from a camera roll can carry everything. PDFs have their own version of the same problem, covered in [what your PDF metadata reveals](/blog/what-your-pdf-metadata-reveals).",
          },
        ],
      },
      {
        heading: "How to view EXIF data on a photo",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "In your browser",
                text: "Drop the photo into the [EXIF Viewer](/exif-viewer). The Summary shows camera, settings, date and a privacy check, with a map link if GPS is present. For every tag, including XMP, IPTC and ICC, use the [Image Metadata Viewer](/image-metadata-viewer), which can export the table as CSV. Both read JPEG, PNG, WebP, HEIC, AVIF and TIFF locally, without uploading.",
              },
              {
                title: "On Windows",
                text: "Right-click the file, choose **Properties**, then the **Details** tab. It shows the main camera fields and GPS but not every tag.",
              },
              {
                title: "On a Mac",
                text: "Open the photo in Preview and choose **Tools > Show Inspector**, then the info tab, which has EXIF and, when present, GPS sections.",
              },
              {
                title: "On a phone",
                text: "In iPhone Photos or Google Photos, swipe up on a photo (or tap the info button) to see the date, device, settings and a map if it has a location.",
              },
              {
                title: "On the command line",
                text: "ExifTool by Phil Harvey is the reference tool for photographers and investigators. **exiftool photo.jpg** lists every tag it can read, across hundreds of formats.",
              },
            ],
          },
        ],
      },
      {
        heading: "Should you remove EXIF data before sharing?",
        blocks: [
          {
            type: "p",
            text: "For photos you post publicly, sell items with, send to strangers or upload to forums: yes, at least the location. For photos you share with family or keep in your own library: the data is helpful, keep it. Photographers often want to keep camera and copyright fields but drop the location.",
          },
          {
            type: "list",
            items: [
              "Remove just the GPS with [Remove Location from Photo](/remove-photo-location). Camera details and dates stay.",
              "Remove everything with the [EXIF Remover](/exif-remover). It strips EXIF, XMP, IPTC, comments and thumbnails without re-compressing the image, and can keep the rotation flag and colour profile.",
              "Phone-specific steps are in [how to remove location from photos](/blog/how-to-remove-location-from-photos).",
            ],
          },
          {
            type: "tip",
            text: "Many social networks strip EXIF from the image they display, but email attachments, cloud links and files sent as documents in chat apps keep it. Check the actual file you are about to send.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What does EXIF stand for?",
        answer:
          "Exchangeable Image File Format. It is a standard for storing camera and capture information as metadata inside image files, mainly JPEG and TIFF, and it is also used inside HEIC, PNG and WebP files.",
      },
      {
        question: "Can EXIF data be faked or edited?",
        answer:
          "Yes. EXIF tags are ordinary data in the file and can be changed with tools such as ExifTool. Treat EXIF as a helpful hint about a photo, not as proof of when or where it was taken.",
      },
      {
        question: "Does removing EXIF data change the photo?",
        answer:
          "It does not have to. A lossless remover deletes the metadata segments and keeps the compressed image data byte for byte. Only if the orientation tag is removed might a phone photo display sideways, which is why removers usually keep it.",
      },
      {
        question: "Do screenshots have EXIF data?",
        answer:
          "Usually very little. Screenshots are created by the operating system rather than a camera, so they normally have no GPS or camera tags, though they may include basic fields such as size, colour profile or creation software.",
      },
    ],
    relatedTools: ["exif-viewer", "exif-remover", "remove-pdf-metadata"],
    relatedPosts: ["how-to-remove-location-from-photos", "what-your-pdf-metadata-reveals", "how-to-share-files-privately"],
  },

  // ------------------------------------------------------------------
  // 3. Encrypt a file before sending
  // ------------------------------------------------------------------
  {
    slug: "how-to-encrypt-a-file-before-sending",
    category: "How-To",
    title: "How to Encrypt a File Before Sending It (Free, Any Device)",
    seoTitle: "How to Encrypt a File Before Sending It (Free)",
    description:
      "Encrypt any file with a password before you email or upload it: AES-256 in your browser, 7-Zip, or built-in OS tools. Plus how to share the password safely.",
    summary:
      "To encrypt a file before sending it, lock it with a strong password using AES-256: in your browser with KissThePDF's Encrypt File, with 7-Zip's .7z format, or with a PDF password for PDFs. Send the encrypted file by email or link, and share the password through a different channel, such as a phone call or another messaging app.",
    coverLine: "Lock it before it leaves your computer",
    tags: ["encryption", "security", "privacy", "free-tools", "windows", "mac"],
    keywords: [
      "how to encrypt a file",
      "encrypt file before sending",
      "encrypt file with password",
      "how to send encrypted files by email",
      "password protect a file",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "The quick answer: encrypt, send, share the password separately",
        blocks: [
          {
            type: "p",
            text: "Email, chat apps and cloud links protect files in transit, but the file then sits in inboxes, servers, backups and download folders. Encrypting the file itself means that wherever a copy ends up, it is unreadable without the password. The pattern is the same whatever tool you use:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Pick a strong password",
                text: "A random passphrase of five or six words is long enough and easy to read out. The [Password Generator](/password-generator) or [Passphrase Generator](/passphrase-generator) makes one.",
              },
              {
                title: "Encrypt the file",
                text: "Use one of the methods below. Keep the original until you have confirmed the encrypted copy opens.",
              },
              {
                title: "Send the file",
                text: "Email, chat, cloud link or USB stick. The channel no longer matters much.",
              },
              {
                title: "Send the password another way",
                text: "Phone call, text message, a different chat app or in person. Never in the same email as the file.",
              },
            ],
          },
        ],
      },
      {
        heading: "Encrypt a file in your browser with AES-256",
        blocks: [
          {
            type: "p",
            text: "[Encrypt File](/encrypt-file) works with any format, from photos to ZIPs and videos, and needs nothing installed. Under the hood it uses AES-256-GCM, an authenticated cipher, with a key derived from your password by PBKDF2-HMAC-SHA-256 over 600,000 iterations and a random 16-byte salt. The high iteration count makes every password guess expensive for an attacker. Large files are encrypted in 4 MB chunks, each one authenticated and bound to its position, so a changed, reordered or truncated file is rejected instead of opening as garbage.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Add the file",
                text: "Open [Encrypt File](/encrypt-file) and drop the file onto the page.",
              },
              {
                title: "Set the password",
                text: "Type it twice. Tick **Hide the file name** if the name itself is sensitive; the original name and type are stored inside the encryption either way.",
              },
              {
                title: "Save the .ktpv file",
                text: "Download the encrypted file and send it. The recipient opens it with [Decrypt File](/decrypt-file), in any modern browser, and gets the original back byte for byte.",
              },
            ],
          },
          {
            type: "p",
            text: "Encryption runs locally through the browser's Web Crypto API: neither the file nor the password is uploaded. The trade-off is that the recipient needs the Decrypt File page to open it, since the .ktpv format is specific to KissThePDF. For a short message rather than a file, [Encrypt Text](/encrypt-text) produces a block of text you can paste anywhere.",
          },
        ],
      },
      {
        heading: "Encrypt a file with 7-Zip or your operating system",
        blocks: [
          {
            type: "p",
            text: "Desktop tools are a good choice when the recipient already uses them:",
          },
          {
            type: "list",
            items: [
              "**7-Zip (Windows, free):** right-click the file, choose **7-Zip > Add to archive**, set the format to **7z**, enter a password and tick **Encrypt file names**. The .7z format uses AES-256. The recipient needs 7-Zip or a compatible app such as Keka on Mac. 7-Zip can also make AES-256 ZIP files, but not every built-in ZIP opener supports them.",
              "**Mac Disk Utility:** **File > New Image > Image from Folder**, choose AES-256 encryption. The result is a .dmg that opens with a password on any Mac, but not on Windows.",
              "**GPG:** the standard for people who already exchange public keys. It avoids sharing a password at all, but setting it up is beyond most recipients.",
            ],
          },
          {
            type: "p",
            text: "Avoid the old ZIP password option (often called ZipCrypto), used by the classic **zip -e** command and some archivers by default. It is a weak legacy scheme with known attacks. BitLocker and FileVault protect a whole disk on your own computer; they do nothing for a file once it leaves it.",
          },
        ],
      },
      {
        heading: "Encrypting a PDF? Use a PDF password instead",
        blocks: [
          {
            type: "p",
            text: "If the file is a PDF and the recipient is not technical, [Protect PDF](/protect-pdf) is usually easier: the file stays a PDF and opens in any reader after the password is typed. Use an open (user) password, not only permissions, which are a different and much weaker thing. Our [PDF password vs permissions](/blog/pdf-password-vs-permissions) post explains the difference, and the [password protect guide](/guides/how-to-password-protect-pdf) walks through it.",
          },
        ],
      },
      {
        heading: "Which method should you choose?",
        blocks: [
          {
            type: "table",
            headers: ["Method", "Works with", "Recipient needs", "Best for"],
            rows: [
              ["Encrypt File (browser)", "Any file", "A browser and the password", "Quick one-off sharing, no installs"],
              ["7-Zip .7z", "Any files and folders", "7-Zip or compatible app", "Folders, Windows users"],
              ["Protect PDF", "PDFs only", "Any PDF reader", "Non-technical recipients"],
              ["Mac encrypted .dmg", "Files and folders", "A Mac", "Mac-to-Mac transfers"],
              ["GPG", "Any file", "GPG and a key pair", "Ongoing, technical contacts"],
            ],
          },
          {
            type: "p",
            text: "Whatever you pick, the password is the weak point, not AES. A strong password is covered in [how to create a strong password](/blog/how-to-create-a-strong-password), and the wider checklist (metadata, redaction, expiring links) is in [how to share files privately](/blog/how-to-share-files-privately).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Is AES-256 encryption safe?",
        answer:
          "Yes. AES-256 has no practical attack and is used for HTTPS, disk encryption and government data. A password-encrypted file is only as strong as its password, though: a short or reused password can be guessed offline, so use a long random password or passphrase.",
      },
      {
        question: "What happens if I forget the password?",
        answer:
          "With proper encryption the file cannot be recovered. KissThePDF's Encrypt File, 7-Zip and GPG have no master key or reset link. Store the password in a password manager before deleting the original.",
      },
      {
        question: "How should I send the password for an encrypted file?",
        answer:
          "Through a different channel from the file: a phone call, a text message, a different messaging app or in person. If the password travels in the same email as the attachment, anyone who gets the email gets both.",
      },
      {
        question: "Does an encrypted file hide its name and size?",
        answer:
          "Size, roughly, no: encryption keeps the file about the same size. The name depends on the tool. 7-Zip hides names only when Encrypt file names is ticked, and KissThePDF's Encrypt File stores the original name inside the encryption and can give the outer file a neutral name.",
      },
    ],
    relatedTools: ["encrypt-file", "decrypt-file", "protect-pdf", "passphrase-generator", "password-generator"],
    relatedPosts: ["how-to-share-files-privately", "how-to-create-a-strong-password", "pdf-password-vs-permissions"],
  },

  // ------------------------------------------------------------------
  // 4. How 2FA codes work
  // ------------------------------------------------------------------
  {
    slug: "how-two-factor-authentication-codes-work",
    category: "Explainers",
    title: "How Two-Factor Authentication Codes Work (TOTP Explained)",
    seoTitle: "How 2FA Codes Work: TOTP Explained Simply",
    description:
      "How do 2FA authenticator codes work? TOTP turns a shared secret and the current time into a 6-digit code every 30 seconds. Here is the maths, minus the jargon.",
    summary:
      "Authenticator apps use TOTP (RFC 6238). When you enable 2FA, the website and your app store the same secret key, usually shown as a QR code. Every 30 seconds both sides combine that secret with the current time using HMAC-SHA1 and shorten the result to 6 digits. Because they compute the same number independently, no network connection is needed.",
    coverLine: "A shared secret, a clock and a little maths",
    tags: ["security", "developers", "encryption", "mobile"],
    keywords: [
      "how does 2fa work",
      "how does totp work",
      "how do authenticator app codes work",
      "totp explained",
      "rfc 6238",
    ],
    published: "2026-11-25",
    sections: [
      {
        heading: "How authenticator codes work, in one paragraph",
        blocks: [
          {
            type: "p",
            text: "When you scan the QR code during 2FA setup, your app saves a random secret key that the website also keeps. From then on, both sides take the current time, divide it into 30-second steps, and run the step number and the secret through a keyed hash (HMAC). They shorten the result to six digits. If your app and the server have the same secret and roughly the same clock, they get the same six digits, which proves you hold the secret without ever sending it. This scheme is TOTP, time-based one-time password, defined in RFC 6238 in 2011 and built on HOTP from RFC 4226.",
          },
        ],
      },
      {
        heading: "Step by step: how a TOTP code is calculated",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Share the secret once",
                text: "The server generates a random secret, typically 160 bits (20 bytes), and shows it as Base32 text and a QR code. Base32 uses only A to Z and 2 to 7, so it is easy to type when scanning fails.",
              },
              {
                title: "Turn the time into a counter",
                text: "Take the Unix time in seconds and divide by 30, rounding down. At any moment that gives a whole number T, the same for everyone in the world.",
              },
              {
                title: "Hash it",
                text: "Compute HMAC-SHA1 with the secret as the key and T, as an 8-byte number, as the message. The output is 20 bytes.",
              },
              {
                title: "Truncate to 6 digits",
                text: "The last 4 bits of the hash pick an offset; 4 bytes from that offset become a 31-bit number; that number modulo 1,000,000 is the code, padded with leading zeros.",
              },
              {
                title: "Compare",
                text: "The server does the same calculation and checks that your code matches. Most servers also accept the code from the previous step to allow for typing time and small clock differences.",
              },
            ],
          },
          {
            type: "p",
            text: "Some services use SHA-256 or SHA-512, 8 digits or a different period. Those settings travel in the QR code, which encodes an otpauth:// link containing the secret, issuer, account name and parameters.",
          },
        ],
      },
      {
        heading: "Why is my 2FA code not working?",
        blocks: [
          {
            type: "list",
            items: [
              "**Clock drift.** TOTP depends on time. If your phone's clock is a minute off, its codes belong to a different step. Set date and time to update automatically; Google Authenticator on Android also has a time-sync option.",
              "**Wrong account.** With many entries in the app, it is easy to read the code for a similar account.",
              "**Typed too late.** Codes change every 30 seconds. Wait for a fresh one if the timer is nearly out.",
              "**Different settings.** An app that ignores the algorithm or digits in the otpauth link will produce wrong codes for services that use non-default values.",
              "**Re-enrolled elsewhere.** If 2FA was reset on the account, the old secret in your app no longer matches.",
            ],
          },
        ],
      },
      {
        heading: "How secure are authenticator app codes?",
        blocks: [
          {
            type: "table",
            headers: ["Method", "Strength", "Main weakness"],
            rows: [
              ["SMS codes", "Better than nothing", "SIM swapping, interception, phishing"],
              ["Authenticator app (TOTP)", "Good", "Real-time phishing; secret stored on server and device"],
              ["Push approval", "Good", "Fatigue attacks if you approve without checking"],
              ["Passkeys and security keys (FIDO2)", "Best", "Needs supported devices and sites"],
            ],
          },
          {
            type: "p",
            text: "TOTP is a big improvement over passwords alone: a stolen password is not enough. It is not phishing-proof, though. A fake login page can ask for your code and pass it to the real site within the 30-second window. Passkeys and hardware security keys bind the login to the real website's domain, so they resist that attack. Use them where offered, and TOTP everywhere else.",
          },
        ],
      },
      {
        heading: "Using a TOTP generator in the browser",
        blocks: [
          {
            type: "p",
            text: "The [TOTP Generator](/totp-generator) computes codes from a Base32 secret or a full otpauth:// link, with a countdown and the previous and next codes so you can spot a clock problem. It follows RFC 6238 with SHA-1, SHA-256 or SHA-512, 6 or 8 digits and any period. Developers can switch to **Create a new secret** to get a 160-bit key, an otpauth link and a QR code for testing their own 2FA flow. Codes are computed with Web Crypto in the tab; the secret is not sent or stored.",
          },
          {
            type: "list",
            items: [
              "**Testing:** check that your app's 2FA implementation produces the same codes as a reference.",
              "**Recovery checks:** if you saved the setup key when you enabled 2FA, confirm it still produces valid codes before you need it.",
              "**Debugging:** compare previous, current and next codes to see whether a rejected code is a clock issue.",
            ],
          },
          {
            type: "tip",
            text: "A TOTP secret is as sensitive as a password: anyone who has it can produce your codes. Don't store it next to the password it protects, for example in the same note, and keep backup codes offline. For daily logins use an authenticator app or password manager, not a browser tab.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Do authenticator apps need internet access?",
        answer:
          "No. TOTP codes are calculated on the device from the stored secret and the current time. The app only needs an accurate clock. Internet is used only for optional features such as cloud backup of your accounts.",
      },
      {
        question: "Why do 2FA codes change every 30 seconds?",
        answer:
          "RFC 6238 recommends a 30-second time step as a balance between security and usability. A short window limits how long a stolen code stays useful, while giving people enough time to read and type it.",
      },
      {
        question: "What happens if I lose my phone with my authenticator app?",
        answer:
          "You need a recovery route: the backup codes the service gave you, a second registered device, an authenticator with encrypted cloud backup, or the original setup key if you stored it securely. Without one, you must go through the service's account recovery.",
      },
      {
        question: "Is TOTP the same as SMS two-factor authentication?",
        answer:
          "No. With SMS, the service generates a code and sends it to your phone number for each login. With TOTP, your device generates the code itself from a shared secret, so nothing is sent and SIM-swap attacks do not work against it.",
      },
    ],
    relatedTools: ["totp-generator", "password-generator", "secret-key-generator", "password-strength-checker"],
    relatedPosts: ["how-to-create-a-strong-password", "what-is-base64-encoding", "how-to-generate-an-ssh-key"],
  },
];
