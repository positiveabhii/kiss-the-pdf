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
        question: "Can I remove location from many photos at once?",
        answer:
          "Yes. KissThePDF's Remove Location from Photo accepts a batch of JPEG, PNG and WebP files, checks each result and offers them as individual downloads or one ZIP. On Windows you can also select several photos and use Properties > Details > Remove Properties on all of them.",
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
      "EXIF data is hidden information stored inside photos: camera, settings, date and often GPS location. See what it holds, how to view it and how to remove it.",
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
            text: "Whether to remove it depends on who receives the file. For photos you post publicly, sell items with, send to strangers or upload to forums: yes, at least the location. For photos you share with family or keep in your own library: the data is helpful, keep it. Photographers often want to keep camera and copyright fields but drop the location.",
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
            type: "p",
            text: "Journalists, activists and anyone dealing with a stalker or an abusive ex should treat metadata removal as routine rather than occasional, and also turn off location tagging in the camera app so new photos are clean from the start.",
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
        question: "Can someone find my location from a photo I posted online?",
        answer:
          "From the hidden data, only if the site kept the GPS tags; most large social networks remove them from displayed images, while email, cloud links and many smaller sites keep the original file. The visible content, such as landmarks or street signs, can reveal a location regardless.",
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
        question: "Can I email an encrypted file as an attachment?",
        answer:
          "Yes. An encrypted file is an ordinary file, so it can be attached to email, uploaded to cloud storage or sent in chat. Some mail filters block unknown archive types or files they cannot scan, so if a message bounces, share the file through a cloud link instead.",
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
      "How do 2FA authenticator codes work? TOTP turns a shared secret and the current time into a 6-digit code every 30 seconds. Here is the maths, without jargon.",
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
              "**Clock drift.** TOTP depends on time. If your phone's clock is a minute off, its codes belong to a different step. Set date and time to update automatically. The [Unix Timestamp Converter](/unix-timestamp-converter) shows the current Unix time if you want to compare clocks.",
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
            text: "TOTP is a big improvement over passwords alone: a stolen password is not enough. It is not phishing-proof, though. A fake login page can ask for your code and pass it to the real site within the 30-second window. Passkeys and hardware security keys bind the login to the real website's domain, so they resist that attack. Use them where offered, and TOTP everywhere else. Whatever the second factor, the first one still matters: a unique password from the [Password Generator](/password-generator) means a leak elsewhere can't be replayed against this account.",
          },
        ],
      },
      {
        heading: "Using a TOTP generator in the browser",
        blocks: [
          {
            type: "p",
            text: "The [TOTP Generator](/totp-generator) computes codes from a Base32 secret or a full otpauth:// link, with a countdown and the previous and next codes so you can spot a clock problem. It follows RFC 6238 with SHA-1, SHA-256 or SHA-512, 6 or 8 digits and any period. Developers can switch to **Create a new secret** to get a 160-bit key, an otpauth link and a QR code for testing their own 2FA flow. Codes are computed with Web Crypto in the tab; the secret is not sent or stored. Server-side, the shared secret must be stored so it can be read back (unlike a password, which is hashed), so it belongs in encrypted storage; a fresh random key can also come from the [Secret Key Generator](/secret-key-generator). More browser-based tools for this kind of work are in the [Security tools](/tools/security) collection.",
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

  // ------------------------------------------------------------------
  // 5. Generate an SSH key
  // ------------------------------------------------------------------
  {
    slug: "how-to-generate-an-ssh-key",
    category: "How-To",
    title: "How to Generate an SSH Key on Mac, Linux and Windows",
    seoTitle: "How to Generate an SSH Key (Mac, Linux, Windows)",
    description:
      "Generate an Ed25519 SSH key with ssh-keygen on Mac, Linux or Windows, add a passphrase, and add the public key to GitHub or a server. Commands included.",
    summary:
      "To generate an SSH key, open a terminal and run ssh-keygen -t ed25519 -C \"you@example.com\", press Enter to accept the default location, and set a passphrase. This works on macOS, Linux and Windows 10 or later, which ship OpenSSH. It creates a private key (id_ed25519) that stays on your machine and a public key (id_ed25519.pub) that you paste into GitHub or a server.",
    coverLine: "One command, two files, and the rules for each",
    tags: ["developers", "security", "encryption", "linux", "mac", "windows"],
    keywords: [
      "how to generate ssh key",
      "ssh-keygen ed25519",
      "generate ssh key windows",
      "add ssh key to github",
      "create ssh key mac",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "Generate an SSH key with ssh-keygen (the standard way)",
        blocks: [
          {
            type: "p",
            text: "Generating the key on the machine that will use it is the standard practice: the private key is created where it lives and never travels. Every current Mac and Linux system has ssh-keygen, and so does Windows 10 (version 1809 and later) and Windows 11, which include the OpenSSH client by default. The command is identical everywhere:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Open a terminal",
                text: "Terminal on Mac, your shell on Linux, PowerShell or Windows Terminal on Windows.",
              },
              {
                title: "Run ssh-keygen",
                text: "Type **ssh-keygen -t ed25519 -C \"you@example.com\"**. The -C comment is only a label to help you recognise the key later; use your email or something like you@laptop.",
              },
              {
                title: "Accept the location",
                text: "Press Enter to save to the default path: ~/.ssh/id_ed25519 on Mac and Linux, or the .ssh folder in your user profile on Windows. If a key already exists there, type a different file name instead of overwriting it.",
              },
              {
                title: "Set a passphrase",
                text: "Type a passphrase twice. It encrypts the private key on disk, so a stolen laptop or leaked backup doesn't hand over your servers. An SSH agent remembers it so you don't type it every time.",
              },
            ],
          },
          {
            type: "p",
            text: "You now have two files. **id_ed25519** is the private key: never copy it to another person, a chat or a repository. **id_ed25519.pub** is the public key: a single line beginning with ssh-ed25519 that is safe to share. For the passphrase, a few random words from the [Passphrase Generator](/passphrase-generator) are strong and easy to type.",
          },
          {
            type: "tip",
            text: "Only need RSA for an old server or device? Use **ssh-keygen -t rsa -b 4096**. Ed25519 has been supported since OpenSSH 6.5 in 2014 and is the better default: faster, with much shorter keys.",
          },
        ],
      },
      {
        heading: "Add your SSH key to GitHub",
        blocks: [
          {
            type: "steps",
            items: [
              {
                title: "Copy the public key",
                text: "On a Mac, **pbcopy < ~/.ssh/id_ed25519.pub**. On Linux, print it with **cat ~/.ssh/id_ed25519.pub** and copy the line. On Windows, **Get-Content $env:USERPROFILE\\.ssh\\id_ed25519.pub | Set-Clipboard** in PowerShell.",
              },
              {
                title: "Paste it into GitHub",
                text: "Go to **Settings > SSH and GPG keys > New SSH key**, give it a title such as Work laptop, paste the line and save. GitLab and Bitbucket have an equivalent page under your profile settings.",
              },
              {
                title: "Test the connection",
                text: "Run **ssh -T git@github.com**. The first time, confirm the host fingerprint. A greeting with your username means it works.",
              },
            ],
          },
          {
            type: "p",
            text: "GitHub shows each key's SHA256 fingerprint. Compare it with **ssh-keygen -lf ~/.ssh/id_ed25519.pub** to be sure you added the right one.",
          },
        ],
      },
      {
        heading: "Add an SSH key to a server",
        blocks: [
          {
            type: "p",
            text: "From Mac or Linux, **ssh-copy-id user@server** appends your public key to ~/.ssh/authorized_keys on the server, with the right permissions. On Windows, or where ssh-copy-id isn't available, log in with a password once and paste the public key as a new line at the end of ~/.ssh/authorized_keys yourself. Make sure the .ssh folder is mode 700 and authorized_keys is 600, or the SSH server may ignore it.",
          },
          {
            type: "p",
            text: "To load the key into an agent: on a Mac, **ssh-add --apple-use-keychain ~/.ssh/id_ed25519** stores the passphrase in Keychain. On Linux, **ssh-add ~/.ssh/id_ed25519** while an agent is running. On Windows, enable and start the **OpenSSH Authentication Agent** service (as administrator), then run ssh-add.",
          },
        ],
      },
      {
        heading: "Can you generate an SSH key online?",
        blocks: [
          {
            type: "p",
            text: "Sometimes you can't run ssh-keygen: a locked-down work machine, a Chromebook without Linux enabled, or you want to see exactly what a key file looks like. The [SSH Key Generator](/ssh-key-generator) creates an Ed25519 key by default, or ECDSA P-256, P-384 or RSA 2048 to 4096, using your browser's Web Crypto API. It gives you an authorized_keys line with your comment, an OpenSSH private key file that starts with BEGIN OPENSSH PRIVATE KEY, and the SHA256 fingerprint as ssh-keygen and GitHub display it. Keys are generated in the tab and never sent anywhere.",
          },
          {
            type: "p",
            text: "Two honest caveats. First, the private key is exported **without a passphrase**, so add one straight after saving it with **ssh-keygen -p -f ~/.ssh/id_ed25519**, and run **chmod 600** on it on Mac or Linux. Second, a key made in a browser and then saved to disk passes through your downloads folder; if you can run ssh-keygen, do. The more general [Key Pair Generator](/key-pair-generator) also exports PEM (SPKI and PKCS#8) and JWK, which suits TLS experiments and JWT signing rather than SSH. Its documentation page, [Key Pair Generator docs](/docs/tools/key-pair-generator), lists every option, and the rest of the [Security tools](/tools/security) cover passwords, secrets and checksums.",
          },
        ],
      },
      {
        heading: "Ed25519 vs RSA vs ECDSA: which SSH key type?",
        blocks: [
          {
            type: "table",
            headers: ["Key type", "Public key length", "Use it when"],
            rows: [
              ["Ed25519", "About 80 characters", "Default for new keys; GitHub and OpenSSH recommend it"],
              ["RSA 3072 or 4096", "Several hundred characters", "Old servers, network gear or tools without Ed25519"],
              ["ECDSA P-256", "About 140 characters", "Systems that require NIST curves"],
            ],
          },
          {
            type: "p",
            text: "RSA keys shorter than 2048 bits should be replaced. OpenSSH 8.8 and later also disable the old SHA-1-based ssh-rsa signature scheme by default; RSA keys still work through the newer SHA-2 signatures, but very old servers may not support those. If you are not sure, use Ed25519.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Should I use a passphrase on my SSH key?",
        answer:
          "Yes, for keys on laptops and personal machines. The passphrase encrypts the private key file, so a copy of the file alone is useless. An SSH agent or the macOS Keychain can remember it so you type it once per session. Automated deploy keys on servers are the usual exception.",
      },
      {
        question: "Where are SSH keys stored?",
        answer:
          "By default in the .ssh folder of your home directory: ~/.ssh on macOS and Linux, and C:\\Users\\yourname\\.ssh on Windows. The private key is id_ed25519 and the public key id_ed25519.pub, or id_rsa and id_rsa.pub for RSA.",
      },
      {
        question: "Can I use the same SSH key on multiple computers?",
        answer:
          "You can copy it, but it is better to generate one key per device and add each public key to GitHub or the server. If a laptop is lost, you remove only that device's key instead of replacing it everywhere.",
      },
      {
        question: "How do I add a passphrase to an existing SSH key?",
        answer:
          "Run ssh-keygen -p -f followed by the path to the private key, for example ssh-keygen -p -f ~/.ssh/id_ed25519. It asks for the old passphrase (empty if there was none) and the new one, and rewrites the file. The public key does not change.",
      },
    ],
    relatedTools: ["key-pair-generator", "secret-key-generator", "passphrase-generator", "file-checksum-calculator"],
    relatedPosts: ["free-developer-tools-that-run-in-your-browser", "how-two-factor-authentication-codes-work", "how-to-create-a-strong-password"],
  },

  // ------------------------------------------------------------------
  // 6. Create a strong password
  // ------------------------------------------------------------------
  {
    slug: "how-to-create-a-strong-password",
    category: "Explainers",
    title: "How to Create a Strong Password (That You Can Actually Use)",
    seoTitle: "How to Create a Strong Password: What Works in 2026",
    description:
      "Length beats complexity. How to create a strong password or passphrase, what entropy means, and what NIST now says about rules and rotation. Free generators.",
    summary:
      "A strong password is long, random and unique. Use at least 16 random characters, or a passphrase of five or six randomly chosen words, and never reuse it. Let a password manager create and remember most of your passwords, and memorise only a few passphrases. Length and randomness matter far more than swapping letters for symbols.",
    coverLine: "Long, random, unique: everything else is detail",
    tags: ["security", "privacy", "free-tools", "productivity"],
    keywords: [
      "how to create a strong password",
      "strong password ideas",
      "how long should a password be",
      "passphrase vs password",
      "nist password guidelines",
    ],
    published: "2026-11-26",
    sections: [
      {
        heading: "What makes a password strong?",
        blocks: [
          {
            type: "p",
            text: "A password is strong when an attacker would need an enormous number of guesses to find it. Attackers don't guess letter by letter: cracking tools start with leaked passwords, dictionary words, names, dates, keyboard patterns and the usual substitutions (@ for a, 0 for o, a capital first letter, ! at the end). So P@ssw0rd2026! looks complex but falls quickly, while a long string of truly random characters, or a handful of random words, does not.",
          },
          {
            type: "list",
            items: [
              "**Long:** 16 or more characters for random passwords, five or six words for passphrases.",
              "**Random:** chosen by a generator, not by you. People are predictable even when they try not to be.",
              "**Unique:** one password per account, so a breach at one site doesn't unlock the others.",
            ],
          },
        ],
      },
      {
        heading: "Password entropy, explained simply",
        blocks: [
          {
            type: "p",
            text: "Entropy, measured in bits, describes how many possibilities an attacker must search. Each extra bit doubles the work. For a randomly generated password it is length × log2(number of possible characters). It only applies when the password really is random; a password you made up has far less entropy than the formula suggests.",
          },
          {
            type: "table",
            caption: "Entropy of randomly generated passwords",
            headers: ["Password", "Example", "Entropy"],
            rows: [
              ["8 characters, all printable ASCII", "k#9Tq!vZ", "About 52 bits"],
              ["12 lowercase letters", "qmvhtrkzpwla", "About 56 bits"],
              ["16 characters, letters and digits", "7GxQ2mRb9LkW4tNs", "About 95 bits"],
              ["20 characters, all printable ASCII", "(random)", "About 131 bits"],
              ["4 random words (7,776-word list)", "quarry-tremble-oyster-banjo", "About 52 bits"],
              ["6 random words (7,776-word list)", "quarry-tremble-oyster-banjo-vivid-lantern", "About 77 bits"],
            ],
          },
          {
            type: "p",
            text: "Roughly: 60 bits resists online guessing comfortably, and 80 bits or more resists large offline attacks against a stolen password database. Adding one character to a random password adds about 6 bits; adding one random word adds about 12.9.",
          },
        ],
      },
      {
        heading: "Passphrases: strong and easy to remember",
        blocks: [
          {
            type: "p",
            text: "For the few passwords you must type or remember, such as your computer login and your password manager's master password, use a passphrase. The Diceware method picks words at random from a list using dice. The [Passphrase Generator](/passphrase-generator) does the same with the EFF Large Wordlist of 7,776 words and your browser's secure random generator, and shows the exact entropy for your settings. Six words give about 77 bits.",
          },
          {
            type: "p",
            text: "The strength comes from the randomness of the choice. A famous quote, song lyric or four words you picked yourself is much weaker, because cracking tools include phrase lists.",
          },
        ],
      },
      {
        heading: "What NIST now says about password rules",
        blocks: [
          {
            type: "p",
            text: "NIST Special Publication 800-63B, the US government's digital identity guideline that many organisations follow, overturned several old habits. Its current revision says that services should:",
          },
          {
            type: "list",
            items: [
              "Favour length: the 2025 revision asks for at least 15 characters when a password is the only factor, and 8 when it is used with another factor, and allows at least 64.",
              "Not impose composition rules such as one uppercase, one digit and one symbol.",
              "Not force periodic password changes; require a change only when there is evidence of compromise.",
              "Check new passwords against lists of breached, common and context-specific passwords, such as the site name.",
              "Allow pasting, so password managers work, and drop knowledge-based hints and security questions.",
            ],
          },
          {
            type: "p",
            text: "Your bank or employer may still enforce older rules. Meet them, but keep the principles: long, random, unique.",
          },
        ],
      },
      {
        heading: "Generate and check passwords without sending them anywhere",
        blocks: [
          {
            type: "list",
            items: [
              "[Password Generator](/password-generator): 6 to 128 characters, chosen character sets, optional removal of look-alikes such as O and 0, with an entropy meter.",
              "[Passphrase Generator](/passphrase-generator): 3 to 12 EFF words with your choice of separator and capitalisation.",
              "[Password Strength Checker](/password-strength-checker): finds the patterns cracking tools try first (common words, names, dates, keyboard walks, substitutions) and estimates crack time for four attack scenarios. It does not check breach lists, because that would mean contacting a server.",
              "[PIN Generator](/pin-generator): random 4 to 12 digit PINs that skip patterns like 1234, repeated digits, years and dates.",
            ],
          },
          {
            type: "p",
            text: "All four run in your browser with crypto.getRandomValues, and nothing is transmitted or stored. Even so, test a password similar to yours rather than the real one in any strength checker; it's a good habit. To check whether a password has appeared in a breach, password managers and services such as Have I Been Pwned use a k-anonymity method that sends only a short prefix of the password's hash.",
          },
        ],
      },
      {
        heading: "Use a password manager for everything else",
        blocks: [
          {
            type: "p",
            text: "Nobody can remember a unique random password for a hundred accounts. A password manager (Bitwarden, 1Password, KeePassXC, or the managers built into Apple, Google and Microsoft accounts) generates and fills them, warns about reuse and syncs across devices. Protect it with a strong passphrase and two-factor authentication; [how 2FA codes work](/blog/how-two-factor-authentication-codes-work) explains the second part. Where a site offers passkeys, use them: there is no password to steal at all.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "How long should a password be in 2026?",
        answer:
          "At least 16 random characters for important accounts, or a passphrase of five to six random words. NIST's current guidance sets 15 characters as the minimum when a password is the only login factor. Longer is always better when a password manager does the remembering.",
      },
      {
        question: "Are passphrases more secure than passwords?",
        answer:
          "Not automatically. Security depends on entropy. A six-word random passphrase (about 77 bits) is roughly as strong as a random 12-character password drawn from all printable symbols (about 79 bits), and far easier to type and remember. A passphrase you chose yourself is weaker than either.",
      },
      {
        question: "Should I change my passwords regularly?",
        answer:
          "Not on a fixed schedule. NIST advises against forced periodic changes because they push people toward predictable patterns. Change a password when a service reports a breach, when you suspect it leaked, or when you find you reused it.",
      },
      {
        question: "Is it safe to use an online password generator?",
        answer:
          "It is if the password is generated in your browser with a cryptographically secure random generator and never sent to a server, as with KissThePDF's generators. Avoid generators that create passwords on a server, and copy the result straight into your password manager.",
      },
    ],
    relatedTools: ["password-generator", "passphrase-generator", "password-strength-checker", "pin-generator"],
    relatedPosts: ["how-two-factor-authentication-codes-work", "how-to-encrypt-a-file-before-sending", "how-to-share-files-privately"],
  },

  // ------------------------------------------------------------------
  // 7. Verify a file checksum
  // ------------------------------------------------------------------
  {
    slug: "how-to-verify-a-file-checksum",
    category: "How-To",
    title: "How to Verify a File Checksum (SHA-256) on Windows, Mac and Linux",
    seoTitle: "How to Verify a SHA-256 Checksum on Any OS",
    description:
      "Verify a SHA-256 checksum with certutil on Windows, shasum on Mac or sha256sum on Linux, or in a browser. Plus why MD5 is not enough and what a hash proves.",
    summary:
      "To verify a checksum, calculate the SHA-256 hash of the downloaded file and compare it with the value the publisher lists. On Windows run certutil -hashfile file SHA256, on Mac shasum -a 256 file, on Linux sha256sum file, or drop the file into a browser checksum tool. If the values match exactly, the file is complete and unchanged.",
    coverLine: "64 characters that prove the download is intact",
    tags: ["security", "developers", "windows", "mac", "linux"],
    keywords: [
      "how to verify checksum sha256",
      "verify sha256 checksum windows",
      "check sha256 mac",
      "sha256sum verify",
      "how to check file hash",
    ],
    published: "2026-11-27",
    sections: [
      {
        heading: "What a checksum is and why you check it",
        blocks: [
          {
            type: "p",
            text: "A checksum (or hash) is a short fingerprint calculated from every byte of a file. SHA-256 produces 64 hexadecimal characters, and changing a single bit of the file gives a completely different value. Software projects, Linux distributions and firmware vendors publish the SHA-256 of each download so you can confirm your copy is exactly the one they released, not a truncated download, a corrupted USB copy or a file someone swapped on a mirror.",
          },
          {
            type: "p",
            text: "Checking takes under a minute: compute the hash of your copy with one of the methods below, then compare it with the published value character by character, or let the tool compare for you. Comparing the first and last few characters by eye is a common shortcut, but pasting the whole value into a tool that compares it is more reliable.",
          },
        ],
      },
      {
        heading: "Verify a SHA-256 checksum on Windows",
        blocks: [
          {
            type: "p",
            text: "Open Command Prompt or PowerShell in the folder with the file and run:",
          },
          {
            type: "list",
            items: [
              "**certutil -hashfile ubuntu.iso SHA256** (Command Prompt or PowerShell). It also accepts MD5, SHA1, SHA384 and SHA512.",
              "**Get-FileHash ubuntu.iso** (PowerShell). SHA-256 is the default; add **-Algorithm SHA512** for others.",
            ],
          },
          {
            type: "p",
            text: "Compare the output with the published value. Upper or lower case doesn't matter; every character must otherwise match. In PowerShell you can let the computer compare: **(Get-FileHash ubuntu.iso).Hash -eq 'PASTE-HASH-HERE'** prints True or False.",
          },
        ],
      },
      {
        heading: "Verify a SHA-256 checksum on Mac and Linux",
        blocks: [
          {
            type: "list",
            items: [
              "**macOS:** **shasum -a 256 ubuntu.iso** in Terminal.",
              "**Linux:** **sha256sum ubuntu.iso**, part of coreutils on virtually every distribution.",
            ],
          },
          {
            type: "p",
            text: "When the publisher provides a SHA256SUMS file listing many files, put it in the same folder and run **sha256sum -c SHA256SUMS --ignore-missing** (Linux) or **shasum -a 256 -c SHA256SUMS** (Mac). Each file you have is reported as OK or FAILED.",
          },
        ],
      },
      {
        heading: "Verify a checksum in your browser",
        blocks: [
          {
            type: "p",
            text: "If you'd rather not use a terminal, the [SHA-256 Checksum](/sha256-checksum) page does the same job. It hashes the file locally in 4 MB pieces in a background worker, so multi-gigabyte ISOs work without freezing the page, and the result is identical to sha256sum, shasum or certutil.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Choose the file",
                text: "Drop the download onto the page. The hash is calculated straight away, with a progress bar for large files.",
              },
              {
                title: "Paste the expected value",
                text: "Copy the checksum from the download page into **Expected hash**. A whole SHA256SUMS file works too; each file is matched to its line by name.",
              },
              {
                title: "Read the verdict",
                text: "**Match** means the file is intact. **No match** means it is damaged, modified or a different version: download it again from the official source.",
              },
            ],
          },
          {
            type: "p",
            text: "The full [File Checksum Calculator](/file-checksum-calculator) adds MD5, SHA-1, SHA-384 and SHA-512 for publishers that list those. Files are hashed on your device and never uploaded. For hashing a piece of text rather than a file, use the [Hash Generator](/hash-generator).",
          },
        ],
      },
      {
        heading: "MD5 vs SHA-1 vs SHA-256: which should you use?",
        blocks: [
          {
            type: "table",
            headers: ["Algorithm", "Length (hex)", "Collision-resistant?", "Use for"],
            rows: [
              ["MD5", "32", "No, broken since 2004", "Spotting accidental corruption only"],
              ["SHA-1", "40", "No, practical collision shown in 2017", "Legacy compatibility only"],
              ["SHA-256", "64", "Yes", "Verifying downloads and integrity"],
              ["SHA-512", "128", "Yes", "Same as SHA-256; sometimes faster on 64-bit CPUs"],
            ],
          },
          {
            type: "p",
            text: "MD5 and SHA-1 still catch random corruption, but attackers can create two different files with the same MD5 or SHA-1 value. If you are checking for tampering, use SHA-256 or stronger, and if a publisher offers only MD5, treat it as a corruption check, not a security check.",
          },
        ],
      },
      {
        heading: "Does a matching checksum prove a file is safe?",
        blocks: [
          {
            type: "p",
            text: "It proves the file matches the hash you compared it with, nothing more. If an attacker controls the website, they can replace both the download and the checksum shown beside it. A checksum gives you authenticity only when the hash itself comes from a source you trust:",
          },
          {
            type: "list",
            items: [
              "**Signed checksum files.** Many Linux distributions sign SHA256SUMS with GPG. Verify the signature with the project's published key, then verify the file against the list.",
              "**Separate channels.** A hash from the official site, fetched over HTTPS, compared with a file downloaded from a mirror is much stronger than both from the same mirror.",
              "**Code signing.** Windows and macOS check signatures on installers and apps; a valid signature from the expected developer is a separate, strong signal.",
            ],
          },
          {
            type: "p",
            text: "A matching checksum also says nothing about whether the original file is harmless. To check what a file really is before opening it, the [File Type Checker](/file-type-checker) reads its signature bytes and flags a fake extension. Sharing files yourself? Sending a checksum alongside them is part of [sharing files privately](/blog/how-to-share-files-privately).",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What does it mean if the checksum doesn't match?",
        answer:
          "The file is not identical to the one the publisher hashed. Usually the download was interrupted or corrupted, or you have a different version. Delete it and download again from the official source. If it still doesn't match, do not run it.",
      },
      {
        question: "Is certutil the same as Get-FileHash?",
        answer:
          "They produce the same SHA-256 value for the same file. certutil -hashfile works in Command Prompt and PowerShell and prints lowercase hex (with spaces between bytes on some older Windows versions), while Get-FileHash is PowerShell-only and prints uppercase hex. Case and spacing do not matter when comparing.",
      },
      {
        question: "Can two different files have the same SHA-256 hash?",
        answer:
          "In theory yes, because there are more possible files than hashes, but no one has ever found two such files. Doing so would take an infeasible amount of computing, which is why SHA-256 is trusted for integrity checks while MD5 and SHA-1 are not.",
      },
      {
        question: "Where do I find the official checksum for a download?",
        answer:
          "On the publisher's own download or release page, usually next to the download link, in a file named SHA256SUMS or ending in .sha256, or in the release notes. Prefer the copy on the official site over one shown by a mirror or a third-party download portal.",
      },
      {
        question: "How do I give someone a checksum for a file I send?",
        answer:
          "Calculate the SHA-256 of the file before sending it and share the value through a different channel from the file, for example in a chat message when the file goes by email. The recipient hashes their copy and compares; a match shows nothing changed in transit.",
      },
    ],
    relatedTools: ["file-checksum-calculator", "hash-generator", "file-type-checker"],
    relatedPosts: ["how-to-share-files-privately", "are-online-file-converters-safe", "how-to-generate-an-ssh-key"],
  },

  // ------------------------------------------------------------------
  // 8. Redact a screenshot
  // ------------------------------------------------------------------
  {
    slug: "how-to-redact-a-screenshot",
    category: "How-To",
    title: "How to Redact a Screenshot (and Why Blur Isn't Always Enough)",
    seoTitle: "How to Redact a Screenshot Safely (Blur vs Box)",
    description:
      "Redact screenshots safely: why blur and pixelation can be reversed, why solid boxes are safer, and how to export a clean image with no hidden layers or data.",
    summary:
      "To redact a screenshot, cover each sensitive area with a solid, fully opaque box, then export a new flattened image (PNG for screenshots). Avoid light blur or small pixelation over text, which can sometimes be reversed or guessed, and semi-transparent highlighters. Check the saved file, not the editor view, and remove metadata before sharing photos.",
    coverLine: "Black boxes beat blur when the text matters",
    tags: ["privacy", "security", "photos", "free-tools"],
    keywords: [
      "how to redact a screenshot",
      "blur sensitive info in image",
      "how to black out text in a picture",
      "is pixelation safe for redaction",
      "redact image online",
    ],
    published: "2026-11-28",
    sections: [
      {
        heading: "The safe way to redact a screenshot",
        blocks: [
          {
            type: "p",
            text: "Screenshots leak more than people expect: an email address in a browser tab, an account number in a banking app, a colleague's name in a chat sidebar, an API key in a terminal. Redaction that holds up has three properties: the covering is fully opaque, the covered pixels are replaced in the saved file, and the saved file contains nothing else (no layers, no original thumbnail).",
          },
          {
            type: "steps",
            items: [
              {
                title: "Open the image in a redaction tool",
                text: "Drop the screenshot into [Image Redaction](/image-redact). It works with screenshots and photos and runs in your browser.",
              },
              {
                title: "Draw a box over each sensitive area",
                text: "Choose **Black box** for text, numbers and codes. Drag to place each box; move, resize or nudge them with the keyboard, and zoom to actual size to check edges.",
              },
              {
                title: "Cover a little extra",
                text: "Extend boxes past the edges of the text. Partly visible letters, ascenders and descenders can be enough to guess a short word.",
              },
              {
                title: "Save a new file",
                text: "Export as PNG for screenshots (sharp text, no compression artefacts) or JPG for photos. The covered pixels are overwritten in the download, and the image is encoded fresh, so the original's EXIF data is not carried over.",
              },
              {
                title: "Check the result",
                text: "Open the saved file and zoom in. Look at every place the information could appear twice, such as a page title and the address bar.",
              },
            ],
          },
        ],
      },
      {
        heading: "Is blurring or pixelating text safe?",
        blocks: [
          {
            type: "p",
            text: "Not reliably. Blur and pixelation keep some information from the original pixels, which is why they look natural. For faces in a crowd that is usually fine. For text it can be a problem, because text uses a known font at a known size:",
          },
          {
            type: "list",
            items: [
              "**Pixelation** turns each block into the average colour of the pixels under it. An attacker can render candidate text in the same font, pixelate it the same way and look for a match. Open-source tools such as Depix have recovered text from pixelated screenshots this way when the blocks were small.",
              "**Light blur** can sometimes be partly reversed with deconvolution, and short values such as a PIN, a date or a 4-digit card ending can simply be guessed by comparison.",
              "**Highlighters and semi-transparent shapes** often only tint the text. Turn up the brightness and it reads clearly.",
            ],
          },
          {
            type: "p",
            text: "KissThePDF's Image Redaction uses deliberately coarse blocks for its Pixelate and Blur modes, which defeats the common attacks, but for passwords, account numbers and anything you'd regret leaking, a solid box is the only choice that leaves nothing to analyse. Use blur where appearance matters and the content is not text, such as faces or a car in the background.",
          },
          {
            type: "table",
            headers: ["Method", "Safe for text?", "Good for"],
            rows: [
              ["Solid black or white box", "Yes", "Text, numbers, codes, QR codes"],
              ["Coarse pixelation (large blocks)", "Usually", "Faces, licence plates, backgrounds"],
              ["Fine pixelation (small blocks)", "No", "Nothing sensitive"],
              ["Light blur", "No", "Softening, not hiding"],
              ["Highlighter or translucent shape", "No", "Nothing sensitive"],
              ["Cropping the area out", "Yes, if the tool saves a new file", "Edges of the screen"],
            ],
          },
        ],
      },
      {
        heading: "Mistakes that undo a redaction",
        blocks: [
          {
            type: "list",
            items: [
              "**Saving in a layered format.** A box drawn in a design app and saved as a project file (or a PDF with annotations) can be moved or deleted. Export a flat PNG or JPG.",
              "**Trusting the crop.** In 2023 two bugs, nicknamed aCropalypse, showed that the Pixel phone's Markup tool and the Windows Snipping Tool could leave the original image data at the end of an edited file. Both were patched, but the lesson stands: export a fresh copy rather than overwriting the original in place.",
              "**Forgetting the thumbnail or metadata.** Photos can carry an embedded thumbnail of the unedited image and GPS location in their EXIF data. A redaction tool that encodes a new file drops both; otherwise run the result through the [EXIF Remover](/exif-remover).",
              "**Missing duplicates.** The same email often appears in the header, the signature and the address bar. Search the whole screenshot before saving.",
              "**Leaving context.** Redacting a name but leaving the profile photo, a unique job title or the first and last digits can still identify someone.",
            ],
          },
        ],
      },
      {
        heading: "Redact text before you take the screenshot",
        blocks: [
          {
            type: "p",
            text: "If the sensitive data is text you are about to paste into a bug report, chat or AI tool, it is easier to clean the text itself. The [Text Redactor](/text-redactor) masks emails, phone numbers, card numbers, IBANs, Aadhaar and PAN numbers, IP addresses, API keys, JWTs and private keys in pasted text, with optional numbered placeholders such as EMAIL_1 so the text still reads naturally. It can't reliably find names or street addresses, so add those as custom words and read the output before sharing.",
          },
        ],
      },
      {
        heading: "Redacting a PDF instead of an image",
        blocks: [
          {
            type: "p",
            text: "Documents need a different tool, because a black box drawn over a PDF usually leaves the text underneath, selectable and copyable. [Redact PDF](/redact-pdf) re-creates each marked page as an image with the boxes burned in, checks that no text remains under them, and removes document metadata by default. Our post on [how to remove sensitive information from a PDF](/blog/how-to-remove-sensitive-information-from-pdf) covers the details, and [how to share files privately](/blog/how-to-share-files-privately) puts redaction into a full checklist.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Can blurred text in a screenshot be unblurred?",
        answer:
          "Sometimes. Light blur and small-block pixelation keep enough information that text in a known font can be matched or partly reconstructed, and short values can be guessed. Coarse pixelation is much harder to reverse, and a solid opaque box cannot be reversed at all because the pixels are replaced.",
      },
      {
        question: "Is the iPhone or Android markup tool safe for redaction?",
        answer:
          "Use a fully opaque shape or a pen at full opacity and check the result. Highlighter pens are semi-transparent and often leave text readable. Save or share the edited copy and confirm the original is not the one attached.",
      },
      {
        question: "Should I save a redacted screenshot as PNG or JPG?",
        answer:
          "PNG. Screenshots are mostly text and flat colour, which PNG stores sharply and usually compactly. JPG adds compression artefacts around text and is better suited to photos.",
      },
      {
        question: "Does Image Redaction upload my screenshot?",
        answer:
          "No. KissThePDF's Image Redaction works entirely in your browser: the image is loaded, edited and saved on your device, and the covered pixels are overwritten in the file you download.",
      },
    ],
    relatedTools: ["image-redact", "text-redactor", "redact-pdf", "exif-remover"],
    relatedPosts: ["how-to-remove-sensitive-information-from-pdf", "how-to-share-files-privately", "what-is-exif-data"],
  },

  // ------------------------------------------------------------------
  // 9. Are online file converters safe
  // ------------------------------------------------------------------
  {
    slug: "are-online-file-converters-safe",
    category: "Tools & Privacy",
    title: "Are Online File Converters Safe? How to Tell Before You Upload",
    seoTitle: "Are Online File Converters Safe? How to Check",
    description:
      "Online file converters can keep your files, show fake download buttons or serve malware. How to check if a converter uploads your file, and safer options.",
    summary:
      "Many online file converters are safe enough for harmless files, but most upload your file to a server you can't inspect, and some sites push malware through fake download buttons or tampered output. For anything personal, use a converter that works in your browser without uploading, a desktop app, or your operating system's built-in export.",
    coverLine: "Your file goes somewhere. Find out where.",
    tags: ["privacy", "security", "conversion", "free-tools"],
    keywords: [
      "are online file converters safe",
      "is it safe to use online converters",
      "online converter malware",
      "convert files without uploading",
      "safe file converter",
    ],
    published: "2026-11-29",
    sections: [
      {
        heading: "The short answer",
        blocks: [
          {
            type: "p",
            text: "It depends on the file and the site. Converting a public meme from WebP to PNG on a reputable converter carries little risk. Converting a payslip, passport scan, client spreadsheet or a JSON export with API keys on an unknown site is a different matter: you are handing a copy to a server, under a privacy policy you probably haven't read, run by someone you can't identify. And a smaller set of sites are actively hostile. This applies to every kind of converter, not only PDF tools; for PDFs specifically, see [is it safe to upload a PDF online](/blog/is-it-safe-to-upload-pdf-online).",
          },
        ],
      },
      {
        heading: "What can go wrong with online converters",
        blocks: [
          {
            type: "table",
            headers: ["Risk", "What it looks like", "Who it affects"],
            rows: [
              ["Retention", "Files kept on servers or backups longer than stated", "Anyone uploading personal data"],
              ["Data exposure", "Misconfigured storage, guessable download links, breaches", "Users of small or careless services"],
              ["Malicious output", "The converted file is swapped for malware or a disguised program", "Users of unknown, ad-heavy sites"],
              ["Fake download buttons", "Ads styled as Download that install unwanted software", "Anyone on ad-funded converter sites"],
              ["Bundled installers", "Desktop converter downloads that add toolbars or adware", "People installing free converters"],
              ["Data pasted into web tools", "Tokens, passwords or customer data in JSON, CSV or logs", "Developers and analysts"],
            ],
          },
          {
            type: "p",
            text: "This is not hypothetical. In March 2025 the FBI's Denver field office publicly warned that criminals were using free online document converter sites to deliver malware and harvest information from uploaded files, and advised people to be careful which converters they use. Legitimate services exist, of course, but the category attracts imitators because people arrive in a hurry and click the first result.",
          },
        ],
      },
      {
        heading: "How to tell if an online converter uploads your file",
        blocks: [
          {
            type: "p",
            text: "You don't have to take a site's word for it. Two checks take a minute:",
          },
          {
            type: "steps",
            items: [
              {
                title: "Watch the Network tab",
                text: "Open the browser's developer tools (F12, or Cmd+Option+I on a Mac), go to the **Network** tab, then convert a test file. An upload shows up as a large POST or PUT request roughly the size of your file. A local tool shows only small requests, such as page assets or analytics, and nothing the size of the file.",
              },
              {
                title: "Try it offline",
                text: "Load the page, then turn off Wi-Fi or switch the browser to offline in the Network tab, and convert a file. A tool that processes locally keeps working; an upload-based tool fails.",
              },
              {
                title: "Read the policy",
                text: "If it does upload, look for how long files are kept, where servers are, whether files are used for training or analytics, and who runs the site. No clear answers is an answer.",
              },
            ],
          },
          {
            type: "p",
            text: "Our explainer on [how browser-based tools work](/blog/how-browser-based-pdf-tools-work) shows what a local tool does under the hood and why the Network tab tells the truth. KissThePDF's own commitments, including what analytics it uses, are on the [privacy page](/docs/privacy).",
          },
        ],
      },
      {
        heading: "Safer ways to convert files",
        blocks: [
          {
            type: "list",
            items: [
              "**Your operating system.** Mac Preview exports images to JPEG, PNG, HEIC and PDF (**File > Export**). Windows Photos and Paint save images in other formats. Every modern OS can print to PDF.",
              "**The app that made the file.** Word, Excel, Google Docs, LibreOffice and Pages all export to PDF and other formats directly, with better fidelity than a converter.",
              "**Trusted desktop software.** LibreOffice for documents, ffmpeg or HandBrake for video, ImageMagick for batches of images. Download them only from the official sites.",
              "**Browser tools that run locally.** KissThePDF's converters, such as [JPG to PDF](/jpg-to-pdf), [SVG to PNG](/svg-to-png) and [CSV to JSON](/csv-to-json), and data tools like the [JSON Formatter](/json-formatter), process the file on your device. The full list is under [all tools](/tools).",
            ],
          },
          {
            type: "p",
            text: "Local tools have limits: a browser can't match desktop software on very large videos, some formats need native libraries, and quality varies. For conversions such as Word to PDF with complex layouts, the original app usually wins. Pick by sensitivity first, convenience second.",
          },
        ],
      },
      {
        heading: "If you must use an upload-based converter",
        blocks: [
          {
            type: "list",
            items: [
              "Use a well-known service with a clear deletion policy and a real company behind it.",
              "Remove what you don't need first: strip photo metadata with the [EXIF Remover](/exif-remover), redact sensitive parts, or delete pages and columns.",
              "Ignore ads that look like buttons; the real download link is usually plain and appears after conversion.",
              "Be suspicious of output that is a different type from what you asked for, such as a .exe, .zip or .js when you expected a PDF or image. The [File Type Checker](/file-type-checker) reads the file's real signature and spots disguised programs.",
              "Never install a browser extension or desktop app a converter site pushes on you.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Can an online converter steal my data?",
        answer:
          "Any converter that uploads your file has a copy of it, and what happens next depends on the operator. Reputable services delete files after a short period, but you cannot verify that. Malicious sites can keep, read or sell what you upload, so keep personal and business documents away from unknown converters.",
      },
      {
        question: "Can a converted file contain a virus?",
        answer:
          "Yes, if the site is malicious or compromised: it can return a program disguised as a document, or a document that carries harmful content. Download only the format you asked for, check unexpected files before opening them, and keep your antivirus and operating system updated.",
      },
      {
        question: "How do I know if a converter processes files locally?",
        answer:
          "Open the browser developer tools on the Network tab and convert a test file. If no request roughly the size of your file is sent, it was processed locally. You can also load the page, go offline and try again: a local tool still works without a connection.",
      },
      {
        question: "Are desktop converters safer than online ones?",
        answer:
          "Desktop software from official sources keeps files on your computer, which removes the upload risk. Free converters from download portals, however, are a common source of adware and bundled installers, so get software only from the developer's own site or your system's app store.",
      },
    ],
    relatedTools: ["file-type-checker", "exif-remover", "jpg-to-pdf", "json-formatter"],
    relatedPosts: ["is-it-safe-to-upload-pdf-online", "how-browser-based-pdf-tools-work", "how-to-share-files-privately"],
  },

  // ------------------------------------------------------------------
  // 10. Share files privately
  // ------------------------------------------------------------------
  {
    slug: "how-to-share-files-privately",
    category: "How-To",
    title: "How to Share Files Privately and Securely: A Practical Checklist",
    seoTitle: "How to Share Files Privately: A 7-Step Checklist",
    description:
      "Share files privately: strip metadata, redact, compress, encrypt, send the password separately, use expiring links and add a checksum. A practical checklist.",
    summary:
      "To share a file privately, first remove what the recipient doesn't need: metadata, location and sensitive passages. Then encrypt the file with a strong password, send it through a link that expires or limited access, and share the password through a different channel. For important files, send a SHA-256 checksum so the recipient can confirm nothing changed.",
    coverLine: "Clean it, lock it, send it, then let it expire",
    tags: ["privacy", "security", "encryption", "metadata", "free-tools"],
    keywords: [
      "how to share files privately",
      "how to share files securely",
      "send sensitive documents securely",
      "secure file sharing",
      "share files with password",
    ],
    published: "2026-11-30",
    sections: [
      {
        heading: "The checklist at a glance",
        blocks: [
          {
            type: "p",
            text: "Private file sharing is less about one magic service and more about a few habits. Not every step applies every time: a holiday photo to a friend needs step 1 at most, while a tax return to an accountant deserves all of them.",
          },
          {
            type: "table",
            headers: ["Step", "Why", "Free tool"],
            rows: [
              ["1. Strip metadata", "Hidden author names, GPS, edit history", "EXIF Remover, Remove PDF Metadata"],
              ["2. Redact", "Remove what the recipient doesn't need", "Redact PDF, Image Redaction"],
              ["3. Compress", "Fit email limits without a third-party upload", "Compress PDF"],
              ["4. Encrypt", "Unreadable wherever copies end up", "Encrypt File, Protect PDF"],
              ["5. Send the password separately", "One leaked channel isn't enough", "Phone, SMS, another app"],
              ["6. Use expiring or restricted links", "Limit how long the file is reachable", "Your cloud or transfer service"],
              ["7. Add a checksum", "Prove nothing changed in transit", "File Checksum Calculator"],
            ],
          },
        ],
      },
      {
        heading: "Step 1: remove hidden metadata",
        blocks: [
          {
            type: "p",
            text: "Files carry information you can't see. Photos can include GPS coordinates and the camera's serial number; PDFs and Office files store author names, company, software and sometimes edit history. Run photos through the [EXIF Remover](/exif-remover) (or [Remove Location from Photo](/remove-photo-location) to keep camera details) and PDFs through [Remove PDF Metadata](/remove-pdf-metadata). [What EXIF data is](/blog/what-is-exif-data) and [what your PDF metadata reveals](/blog/what-your-pdf-metadata-reveals) explain what each removes.",
          },
        ],
      },
      {
        heading: "Step 2: redact what the recipient doesn't need",
        blocks: [
          {
            type: "p",
            text: "Send the minimum. If the landlord needs your income but not your account number, redact the number. Use [Redact PDF](/redact-pdf) for documents, which removes the text under each box rather than just covering it, and [Image Redaction](/image-redact) for screenshots and photos, with solid boxes for any text. [How to redact a screenshot](/blog/how-to-redact-a-screenshot) explains why blur isn't always enough. Sometimes the simplest redaction is deleting whole pages.",
          },
        ],
      },
      {
        heading: "Step 3: compress so you don't need an extra service",
        blocks: [
          {
            type: "p",
            text: "A file that is too big for email often ends up on whatever transfer site comes first in search results. Shrinking it keeps you in control of the channel. [Compress PDF](/compress-pdf) reduces scanned and image-heavy PDFs in the browser; for photos, export at a lower resolution from your phone or photo app. Compress before encrypting: encrypted data looks random and won't compress further.",
          },
        ],
      },
      {
        heading: "Step 4 and 5: encrypt, then share the password another way",
        blocks: [
          {
            type: "p",
            text: "Encryption is what protects the file after it lands in inboxes, chat histories, backups and download folders. [Encrypt File](/encrypt-file) locks any file with AES-256-GCM and a key derived from your password, entirely in your browser; the recipient opens it with [Decrypt File](/decrypt-file). For a PDF that should open in any reader, [Protect PDF](/protect-pdf) adds an AES-256 open password. Full options, including 7-Zip, are in [how to encrypt a file before sending](/blog/how-to-encrypt-a-file-before-sending).",
          },
          {
            type: "list",
            items: [
              "Use a long random password or passphrase. A short one can be guessed offline, no matter how good the cipher.",
              "Send the password through a different channel: a call, an SMS, a different messaging app or in person.",
              "Don't put a hint to the password in the email that carries the file.",
              "If you share files with the same person often, agree a way to exchange passwords once, rather than improvising each time.",
            ],
          },
        ],
      },
      {
        heading: "Step 6: use links that expire and access you can revoke",
        blocks: [
          {
            type: "p",
            text: "Attachments live forever in two mailboxes. A link can be limited. Most cloud drives let you share with specific people instead of anyone with the link, and many offer expiry dates, download limits or passwords on links, sometimes only on paid plans; file transfer services typically delete transfers after a set number of days. Check the settings each time, and remove access when the job is done. End-to-end encrypted messengers are another good channel for small files, though anyone in the chat keeps a copy.",
          },
        ],
      },
      {
        heading: "Step 7: add a checksum for important files",
        blocks: [
          {
            type: "p",
            text: "For contracts, builds, evidence or anything where tampering matters, calculate the file's SHA-256 with the [File Checksum Calculator](/file-checksum-calculator) and send the value separately. The recipient hashes their copy and compares. [How to verify a file checksum](/blog/how-to-verify-a-file-checksum) covers the commands for Windows, Mac and Linux.",
          },
          {
            type: "p",
            text: "Checksums prove integrity, not identity. If someone could swap the file, they could swap a checksum sent in the same message, which is why the value should travel by a different route, just like the password.",
          },
          {
            type: "tip",
            text: "Every tool linked in this checklist runs in your browser, so preparing a file for sharing doesn't mean uploading it somewhere first. That matters most for exactly the files that need this checklist. See [are online file converters safe](/blog/are-online-file-converters-safe) for why.",
          },
        ],
      },
      {
        heading: "Common mistakes when sharing sensitive files",
        blocks: [
          {
            type: "list",
            items: [
              "**Password in the same email.** It turns encryption into decoration. Use a second channel every time.",
              "**Public links.** Anyone with the link usually means anyone it gets forwarded to, and links get pasted into tickets and chats. Prefer named access.",
              "**Sending the whole folder.** Share the one file needed, not the folder that also holds last year's documents.",
              "**Forgetting the recipient's side.** Ask whether they can open a .7z, a .ktpv or a password-protected PDF before you send it, so they don't resort to an unsafe workaround.",
              "**Never cleaning up.** Revoke links, delete transfers and remove the decrypted copies you no longer need.",
            ],
          },
        ],
      },
    ],
    faqs: [
      {
        question: "What is the most secure way to send a file?",
        answer:
          "Encrypt the file with a strong password before sending it, deliver it through a link with restricted access or an expiry date, and share the password through a separate channel such as a phone call. For people who already use them, end-to-end encrypted messengers and GPG are also strong options.",
      },
      {
        question: "Is email safe for sending sensitive documents?",
        answer:
          "Ordinary email is encrypted between most providers in transit, but messages sit unencrypted in both mailboxes and backups, and can be forwarded. For sensitive documents, attach an encrypted file or a password-protected PDF and send the password another way.",
      },
      {
        question: "Should I compress or encrypt first?",
        answer:
          "Compress first, then encrypt. Encrypted data looks random and does not compress, so compressing afterwards achieves nothing. Archivers such as 7-Zip do both in the right order automatically.",
      },
      {
        question: "Do I need to remove metadata if I encrypt the file?",
        answer:
          "Yes, if the recipient shouldn't see it. Encryption protects the file from outsiders, but the recipient decrypts it and gets everything inside, including author names, edit history and photo locations. Strip metadata before encrypting.",
      },
    ],
    relatedTools: ["encrypt-file", "exif-remover", "remove-pdf-metadata", "redact-pdf", "compress-pdf", "file-checksum-calculator"],
    relatedPosts: ["how-to-encrypt-a-file-before-sending", "how-to-redact-a-screenshot", "is-it-safe-to-upload-pdf-online"],
  },
];
