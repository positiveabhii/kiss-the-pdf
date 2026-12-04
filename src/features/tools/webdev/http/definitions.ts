import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

const H2 = (how: string) => [how, "Frequently Asked Questions", "Related Tools"];

/** Tool definitions (full SEO copy) for webdev/http, category "Developer". */
export const httpDefinitions: ToolDefinition[] = [
  {
    id: "curl-converter",
    name: "cURL Converter",
    description: "Turn a cURL command into fetch, Axios, Python, Go, PHP, Node or HTTPie code.",
    category: "Developer",
    href: "/curl-converter",
    icon: "Terminal",
    status: "implemented",
    seoTitle: "cURL Converter: cURL to Code Online",
    seoDescription:
      "Convert cURL commands to fetch, Axios, Python requests, Go, PHP and Node code. Handles headers, JSON, forms, auth and cookies. Free, private, in your browser.",
    keywords: ["curl converter", "curl to fetch", "curl to python", "curl to axios", "convert curl to code", "curl to go", "curl to php", "curl to node js", "curl to requests"],
    seoH1: "cURL Converter",
    seoH2s: H2("How to Convert a cURL Command to Code"),
    introParagraph:
      "API docs and browser DevTools hand you cURL commands; your app needs code. Paste a command here and get the same request as JavaScript fetch, Node.js, Axios, Python requests, Go net/http, PHP's cURL extension or HTTPie. The parser reads commands the way a shell does: single and double quotes, $'…' strings, backslash line breaks, and the ^ escapes in Windows cmd commands that Chrome's Copy as cURL (cmd) produces. It understands the options people actually use: -X, -H, -d and --data-raw (several -d are joined with &), --data-urlencode, --json, -F file uploads, -u basic auth, -b cookies, -A, -e, -G, -I, -L, -k and --compressed. JSON bodies become native objects and dictionaries rather than escaped strings, and multipart uploads use each client's own form-data API. Anything that can't be carried over, such as a proxy, a timeout or a body read from a file, is listed in a warning instead of being dropped silently. Conversion happens in your browser, so tokens and cookies in the command never leave your device. Optionally, the AI button writes a cURL command from a plain-English description using your own AI key; only that description is sent, never the command you pasted.",
    howTo: {
      name: "How to Convert cURL to Code",
      description: "Turn a cURL command into code in three steps.",
      steps: [
        { name: "Paste the command", text: "Paste a cURL command into the cURL command pane, for example from DevTools: right-click a request, Copy, Copy as cURL. Or click Sample." },
        { name: "Pick a language", text: "Choose fetch, Node.js, Axios, Python, Go, PHP, HTTPie or cURL under Convert to. Tick Follow redirects if you want the code to follow them." },
        { name: "Check warnings and copy", text: "Read any warnings about options that were not converted, then copy the code or download it as a file." },
      ],
    },
    faqs: [
      { question: "How do I copy a request as cURL from Chrome or Firefox?", answer: "Open DevTools, go to the Network tab, right-click the request and choose Copy, then Copy as cURL. On Windows pick the bash version if offered; the cmd version also works here because its ^ escapes are understood." },
      { question: "Why does my converted request not follow redirects?", answer: "curl does not follow redirects unless you pass -L, so the Python, Axios and Go code keeps that behaviour. Tick Follow redirects, or add -L to the command, to follow them. Browser fetch always follows redirects." },
      { question: "What happens to -d @file or -F file=@photo.jpg?", answer: "File uploads with -F become multipart code that opens the file from disk (or uses a file input in browser fetch). A body read with -d @file can't be inlined, so the code leaves a clear placeholder and a warning tells you to load the file." },
      { question: "Does -u become an Authorization header?", answer: "Yes. -u user:password is Basic authentication: the credentials are base64-encoded into an Authorization: Basic header. Each language uses its native option where it has one, such as auth= in Python requests or SetBasicAuth in Go." },
      { question: "Is the command sent anywhere?", answer: "No. Parsing and code generation run entirely in your browser, and this page never executes the request." },
      { question: "Can AI help me write a cURL command?", answer: "Yes, optionally. Click AI, describe the request in plain words, and you get a cURL command that is checked by the same parser before you use it. Only your description is sent, never the command you pasted. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between. The converter itself works without AI." },
    ],
    relatedTools: ["http-request-code-generator", "json-formatter", "url-parser", "http-headers-reference", "http-status-codes"],
  },
  {
    id: "http-request-code-generator",
    name: "HTTP Request Code Generator",
    description: "Build a request in a form and get cURL, fetch, Axios, HTTPie, Python, Go or PHP code.",
    category: "Developer",
    href: "/http-request-code-generator",
    icon: "FileCode2",
    status: "implemented",
    seoTitle: "HTTP Request Code Generator (cURL, fetch)",
    seoDescription:
      "Fill in method, URL, headers, auth and body to generate cURL, fetch, Axios, HTTPie, Python, Go and PHP code. Free and private; nothing is sent.",
    keywords: ["http request code generator", "api request generator", "generate curl command", "fetch code generator", "axios request generator", "httpie command", "rest api code snippet", "post request example"],
    seoH1: "HTTP Request Code Generator",
    seoH2s: H2("How to Generate HTTP Request Code"),
    introParagraph:
      "Describe an API call once and get it in the tool you are about to use. Start from one of 25 request templates for common API shapes: a GET with a bearer token, paginated and cursor lists, JSON create, PUT, PATCH and DELETE, multipart upload, OAuth 2.0 client credentials, GraphQL, a signed webhook, server-sent events, an idempotent payment and conditional requests with ETags. Your own API host and token are kept when you switch. Or build it yourself: method, URL, query rows, headers, Basic or Bearer auth and a JSON, form, multipart or raw body. The code updates as you type, in eight flavours: cURL, browser fetch, Node.js fetch, Axios, HTTPie, Python requests, Go net/http and PHP cURL. Query values are percent-encoded, JSON is validated, the Content-Type header is added for you, and multipart requests let the client set the boundary. It is a code generator only: nothing is sent from this page, so you can safely fill in real tokens. Optionally, describe the call in words and AI fills the form using your own key.",
    howTo: {
      name: "How to Generate Request Code",
      description: "Build a request and copy it as code.",
      steps: [
        { name: "Start from a template", text: "Pick an API shape in Request templates, or choose the Method, type the URL and add Query parameters and Headers as rows." },
        { name: "Add auth and body", text: "Pick an Authorization type and a Body type (JSON, Form URL-encoded, Multipart or Raw text) and fill it in." },
        { name: "Choose the output", text: "Click cURL, fetch, Axios, HTTPie, Python, Node.js, Go or PHP above the code." },
        { name: "Copy or download", text: "Copy the snippet or download it as a file and run it in your terminal or app." },
      ],
    },
    faqs: [
      { question: "Does this tool send my request?", answer: "No. It only writes code. Nothing is sent from the page, so there are no CORS errors and your tokens stay on your device. Run the generated command or code yourself." },
      { question: "Should I set Content-Type for multipart/form-data myself?", answer: "No. The boundary in the header must match the one in the body, so let the client generate it. The generated code never hard-codes a multipart Content-Type, and removes one if you added it." },
      { question: "What is the difference between JSON and form URL-encoded bodies?", answer: "A JSON body is sent as application/json text such as {\"name\":\"Ann\"}. A URL-encoded form is sent as application/x-www-form-urlencoded key=value pairs joined with &, like an HTML form. APIs usually document which one they accept." },
      { question: "What request templates are included?", answer: "25 templates in six groups: reading (bearer GET, page-number and cursor pagination, search with filters), writing (JSON create, PUT, PATCH, DELETE, bulk create, JSON:API), auth (API key header, Basic, OAuth 2.0 client credentials and refresh token, form login), files (multipart upload, resumable Range download), protocols (GraphQL, signed webhook, server-sent events, XML) and reliability (Idempotency-Key, If-None-Match, If-Match, HEAD health check). They use example.com hosts and YOUR_API_TOKEN style placeholders; a bearer token goes in the Authorization: Bearer header." },
      { question: "Can AI help me build the request?", answer: "Yes, optionally. Click AI on the Request panel, describe the call, and the method, URL, query, headers, auth type and body are filled in for you to review. Only your description is sent, never the form or its tokens; credentials come back as placeholders. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
      { question: "Can a GET request have a body?", answer: "The HTTP spec gives a GET body no defined meaning, browsers' fetch refuses one, and many servers ignore it. Put GET data in query parameters instead; the tool warns you if you add a body to GET or HEAD." },
    ],
    relatedTools: ["curl-converter", "query-string-builder", "http-headers-reference", "json-formatter"],
  },
  {
    id: "url-parser",
    name: "URL Parser",
    description: "Split a URL into protocol, host, port, path, query and fragment; edit any part and rebuild it.",
    category: "Developer",
    href: "/url-parser",
    icon: "ListTree",
    status: "implemented",
    seoTitle: "URL Parser: Split & Edit URLs Online",
    seoDescription:
      "URL parser that breaks any link into protocol, host, port, path, decoded query and fragment. Edit any part and rebuild the URL. Free, in your browser.",
    keywords: ["url parser", "parse url online", "url decoder", "query string parser", "url breakdown", "split url into parts", "url components", "url editor"],
    seoH1: "URL Parser",
    seoH2s: H2("How to Parse a URL"),
    introParagraph:
      "Long links from ad platforms, redirects and API logs are hard to read with all their percent-encoding. Paste one here and see it laid out: protocol, username and password, host, port, path with its decoded segments, every query parameter in a decoded table, and the #fragment. Repeated keys such as color=red&color=blue stay as separate rows in their original order, and plus signs are read as spaces the way HTML forms send them. Everything is editable. Change the host or port, rename a parameter, untick one to drop it or add new rows, and the rebuilt URL below is re-encoded correctly as you type. The tool also shows the origin and which port is really used when none is written (443 for https, 80 for http). Links without a scheme, such as example.com/page or localhost:3000, are read as https:// so you can paste them straight from a chat. Parsing uses your browser's own URL engine, so it matches how browsers see the link, and nothing is uploaded.",
    howTo: {
      name: "How to Parse and Edit a URL",
      description: "Break a URL into parts and rebuild it.",
      steps: [
        { name: "Paste the URL", text: "Paste a link into the URL box, or click Sample." },
        { name: "Read the parts", text: "See Protocol, Host, Port, Path, Username, Password and Fragment under Parts, and decoded values under Query parameters." },
        { name: "Edit and rebuild", text: "Change any field or parameter row; the Rebuilt URL updates with correct encoding. Copy it, or click Use as input." },
      ],
    },
    faqs: [
      { question: "What are the parts of a URL?", answer: "scheme://user:password@host:port/path?query#fragment. The scheme (https) picks the protocol, the host and port say where to connect, the path names the resource, the query carries key=value parameters, and the fragment after # stays in the browser and is never sent to the server." },
      { question: "Why is the port empty for most URLs?", answer: "Each scheme has a default port, 443 for https and 80 for http, and browsers drop it when it matches. The tool shows the port actually used when none is written." },
      { question: "Is + in a query string a space?", answer: "In query strings produced by HTML forms, yes: + means a space and a literal plus is written %2B. The parser follows that rule when decoding. In the path, + is just a plus sign." },
      { question: "How do I decode %20 and other escapes in a URL?", answer: "Paste the URL and read the Query parameters table and the path Segments: both show decoded text, so %20 appears as a space and %C3%A9 as é." },
      { question: "Can a URL have the same parameter twice?", answer: "Yes. a=1&a=2 is valid and many frameworks read it as a list. The parser keeps both rows in order instead of keeping only the last one." },
    ],
    relatedTools: ["url-cleaner", "query-string-builder", "utm-builder", "github-url-parser"],
  },
  {
    id: "url-cleaner",
    name: "URL Cleaner",
    description: "Strip tracking parameters such as utm_*, fbclid and gclid from links, in bulk.",
    category: "Developer",
    href: "/url-cleaner",
    icon: "Link2Off",
    status: "implemented",
    seoTitle: "URL Cleaner: Remove Tracking From Links",
    seoDescription:
      "Remove tracking parameters like utm_source, fbclid, gclid, mc_eid and si from links in bulk. Keeps every other parameter intact. Free URL cleaner, no upload.",
    keywords: ["url cleaner", "remove tracking from url", "remove fbclid", "remove utm parameters", "clean url", "strip tracking parameters", "link cleaner", "remove si from youtube link"],
    seoH1: "URL Cleaner: Remove Tracking Parameters",
    seoH2s: H2("How to Remove Tracking Parameters From a URL"),
    introParagraph:
      "Shared links often carry more about you than about the page: utm_ campaign tags, Facebook's fbclid, Google's gclid, Mailchimp's mc_eid, HubSpot's _hsenc, Instagram's igsh, the si share ID on YouTube and Spotify links, and a pile of Amazon referral tags. Paste one link, a list, or a whole message or document, and every URL in it is cleaned in place while the rest of the text stays as it was. Parameters that matter, such as a product id, a search term or a video timestamp, are kept byte-for-byte, including their original encoding and order. Tracker groups can be switched on and off, si is removed only on YouTube and Spotify where it is a share ID, and you can add your own keys with a wildcard (aff_*), drop all parameters, or remove the #fragment. A summary tells you exactly what was removed from how many links. It runs entirely in your browser: links are not fetched, expanded or logged.",
    howTo: {
      name: "How to Clean Tracking From Links",
      description: "Remove tracking parameters from one or many URLs.",
      steps: [
        { name: "Paste links or text", text: "Paste URLs one per line, or any text that contains links, into Links or text. You can also open a .txt or .csv file." },
        { name: "Choose what to strip", text: "Under Remove, tick the tracker groups to strip (hover one to see its keys), tick All parameters or #fragment if needed, and add your own keys under Also remove." },
        { name: "Copy the clean links", text: "Read the summary of what was removed, then copy or download the Clean links." },
      ],
    },
    faqs: [
      { question: "What is fbclid in a URL?", answer: "fbclid is a click identifier Facebook adds to outbound links so the destination site's analytics and ad pixels can tie your visit to the click. Removing it does not change the page you see." },
      { question: "Is it safe to remove utm parameters?", answer: "Yes. utm_source, utm_medium, utm_campaign, utm_term, utm_content and utm_id only feed the site owner's analytics. The page loads the same without them." },
      { question: "What does si= mean on YouTube and Spotify links?", answer: "It is a share identifier added when you tap Share, which links the shared URL back to your account. The cleaner removes si only on YouTube and Spotify links, because on other sites a parameter called si can be meaningful." },
      { question: "Will cleaning break the link?", answer: "Only known tracking keys are removed and everything else is kept exactly, so links keep working. The All parameters option is the exception: use it only when you know the page doesn't need its query string." },
      { question: "Does the tool open or expand the links?", answer: "No. It edits the text of the URLs in your browser. It never requests the pages, so short links such as bit.ly are left as they are." },
    ],
    relatedTools: ["url-parser", "utm-builder", "query-string-builder", "remove-pdf-metadata"],
  },
  {
    id: "query-string-builder",
    name: "Query String Builder",
    description: "Turn key/value rows into an encoded query string and back again.",
    category: "Developer",
    href: "/query-string-builder",
    icon: "Rows3",
    status: "implemented",
    seoTitle: "Query String Builder & Encoder Online",
    seoDescription:
      "Build URL query strings from key/value rows or paste one to edit it as rows. Choose %20 or + for spaces and list style. Free, private, live both ways.",
    keywords: ["query string builder", "query string generator", "build query string", "url parameters builder", "query string encoder", "url query builder", "urlencode parameters", "array query string"],
    seoH1: "Query String Builder",
    seoH2s: H2("How to Build a Query String"),
    introParagraph:
      "Writing ?q=red%20shoes&size=9&size=10 by hand is error-prone: one unescaped & or # in a value and the server reads something else. Type parameters as plain key/value rows and the encoded query string appears on the right. It works the other way too: paste a query string, or a whole URL, into the right pane and it is split into decoded rows you can edit. Choose how spaces are written (%20, which suits any URL, or +, which HTML forms use), and how repeated keys become lists: repeated (a=1&a=2, used by most frameworks), brackets (a[]=1&a[]=2, used by PHP and Rails) or comma-joined (a=1,2). You can sort keys, skip empty values, toggle the leading question mark, and add a base URL to get a complete link. Rows can be switched off without deleting them. Encoding follows the URL Standard, the same rules browsers use, and everything happens in your browser.",
    howTo: {
      name: "How to Build or Parse a Query String",
      description: "Convert between rows and an encoded query string.",
      steps: [
        { name: "Add parameters", text: "Type keys and values in the Parameters rows, or paste an existing query string or URL into the Query string pane." },
        { name: "Pick the encoding", text: "Choose Spaces as %20 or +, how Repeated keys are written, and tick Sort keys, Skip empty values or Leading ? as needed." },
        { name: "Copy the result", text: "Copy the query string, or enter a Base URL and click Copy full URL." },
      ],
    },
    faqs: [
      { question: "Should spaces be %20 or + in a query string?", answer: "Both are understood by almost every server. + comes from HTML form encoding (application/x-www-form-urlencoded); %20 is the general URL encoding and is also safe in paths. If in doubt, use %20." },
      { question: "How do I pass an array in a query string?", answer: "There is no single standard. Repeating the key (ids=1&ids=2) works with most frameworks, PHP and Rails expect brackets (ids[]=1&ids[]=2), and some APIs want a comma list (ids=1,2). Check what the server expects and pick the matching style." },
      { question: "Which characters must be encoded in a query value?", answer: "Anything outside letters, digits and - _ . ! ~ * ' ( ) should be percent-encoded, and & = # + must be encoded inside values because they have special meaning. The builder does this for you." },
      { question: "What is the maximum length of a query string?", answer: "HTTP sets no limit, but browsers, servers and proxies do. About 2,000 characters for the whole URL is the safe ceiling; send larger data in a POST body." },
    ],
    relatedTools: ["url-parser", "utm-builder", "http-request-code-generator", "url-cleaner"],
  },
  {
    id: "utm-builder",
    name: "UTM Builder",
    description: "Build campaign URLs with utm_source, utm_medium and utm_campaign, in bulk, with a QR code.",
    category: "Developer",
    href: "/utm-builder",
    icon: "Megaphone",
    status: "implemented",
    seoTitle: "UTM Builder: Campaign URL Generator",
    seoDescription:
      "Free UTM builder for Google Analytics: add utm_source, medium, campaign, term and content to links, use presets, tag links in bulk, get a QR code.",
    keywords: ["utm builder", "campaign url builder", "utm generator", "utm link builder", "google analytics utm", "utm parameters", "utm tag generator", "utm qr code"],
    seoH1: "UTM Builder",
    seoH2s: H2("How to Build a UTM Link"),
    introParagraph:
      "UTM tags tell Google Analytics, Matomo and most other analytics tools where a visit came from. Enter the landing page and pick one of 23 channel templates: email newsletter, onboarding series, Google Ads search, display banners, Facebook and Instagram ads, LinkedIn sponsored posts, Instagram bio link, WhatsApp broadcast, SMS, app push, YouTube description, podcast mention, QR on a flyer, event booth, packaging, affiliate, creator and partner co-marketing. Each sets a consistent source and medium plus an example content or term, and keeps your page and any campaign name you typed. Values are cleaned the way analysts like them: lowercase by default, with spaces turned into underscores, dashes or plus signs. Existing utm_ tags on the URL are replaced instead of duplicated, other parameters and the #fragment are kept. Bulk mode tags several pages for several sources at once and gives you a table to copy or download as CSV. Single links also get a QR code you can download as PNG or SVG. With your own AI key, AI can also suggest consistent names.",
    howTo: {
      name: "How to Build a UTM Campaign URL",
      description: "Tag a link with UTM parameters.",
      steps: [
        { name: "Enter the page", text: "Type the Website URL, or switch Mode to Bulk and list several pages and sources." },
        { name: "Fill the tags", text: "Pick a channel in Channel templates or fill utm_source, utm_medium and utm_campaign, plus utm_id, utm_term or utm_content if you need them." },
        { name: "Tidy the values", text: "Keep Lowercase values on and choose what Spaces become." },
        { name: "Copy or download", text: "Copy the Campaign URL, download the QR code as PNG or SVG, or download the bulk table as CSV." },
      ],
    },
    faqs: [
      { question: "Which UTM parameters are required?", answer: "Only utm_source is strictly required by Google Analytics, but you should always set utm_medium and utm_campaign too, otherwise reports group the traffic poorly. utm_term, utm_content and utm_id are optional." },
      { question: "Why use a channel template instead of typing UTM values?", answer: "Analytics tools treat Email, email and e-mail as three different mediums, and GA4 sorts visits into channels by the medium you send (email, cpc, paid_social, social, affiliate, referral and so on). The 23 templates use one consistent, lowercase source and medium per channel, so every link a team builds lands in the same row and the right default channel. You still choose the campaign name and can edit any value." },
      { question: "Should I add UTM tags to Google Ads links?", answer: "Usually not. With auto-tagging on, Google Ads adds gclid and Analytics reads campaign data from it. Manual UTM tags are useful when auto-tagging is off or for other analytics tools." },
      { question: "Should I use UTM tags on internal links?", answer: "No. Tagging links between pages of your own site starts a new session and overwrites the original source, which corrupts your reports. Use UTM tags only on links from other places to your site." },
      { question: "Can I track printed QR codes with UTM tags?", answer: "Yes. Pick the QR code on a flyer template (source flyer, medium qr), add a campaign name, then download the QR code. Scans then show up as their own source in analytics." },
      { question: "Can AI help me name UTM parameters?", answer: "Yes, optionally. Click AI on the Campaign panel and describe the campaign; you get lowercase source, medium and campaign names that follow GA4's channel rules, which you can apply and then edit. The description, the page URL and the current fields are sent. It uses the AI provider and key you connect in AI settings (Claude, OpenAI, Gemini, DeepSeek, OpenRouter or a compatible endpoint), and the request goes straight from your browser to that provider; KissThePDF has no server in between." },
    ],
    relatedTools: ["url-cleaner", "url-parser", "query-string-builder", "add-qr-code"],
  },
  {
    id: "http-status-codes",
    name: "HTTP Status Codes",
    description: "Searchable list of HTTP status codes with meanings, when to use them and retry advice.",
    category: "Developer",
    href: "/http-status-codes",
    icon: "Server",
    status: "implemented",
    seoTitle: "HTTP Status Codes List & Meanings",
    seoDescription:
      "Every HTTP status code from 100 to 511 explained: what it means, when to return it, whether to retry, if it is cacheable. Plus Cloudflare and nginx codes.",
    keywords: ["http status codes", "http status code list", "http response codes", "what does 404 mean", "429 too many requests", "502 bad gateway", "http error codes", "rest api status codes"],
    seoH1: "HTTP Status Codes",
    seoH2s: H2("How to Use the HTTP Status Code Reference"),
    introParagraph:
      "A quick, searchable reference for every standard HTTP status code, from 100 Continue to 511 Network Authentication Required, written for people building and debugging APIs. Each entry explains what the code means, when a server should return it instead of a similar one (401 or 403? 301 or 308? 400 or 422?), and what a client should do: retry immediately, retry later while honouring Retry-After, or fix the request first. You can also see which responses are cacheable by default under RFC 9110 and which specification defines each code. Common non-standard codes are included and clearly labelled, such as nginx's 499 Client Closed Request and Cloudflare's 520 to 526, because they show up in real logs. Search by number or by words like timeout, redirect or rate limit, or filter by class. It is a static page: no lookups are sent anywhere.",
    howTo: {
      name: "How to Look Up an HTTP Status Code",
      description: "Find what a status code means and what to do about it.",
      steps: [
        { name: "Search", text: "Type a code (404), a class (5xx) or words (rate limit, redirect) into the search box." },
        { name: "Filter", text: "Use the class buttons (1xx Informational to 5xx Server error, or Unofficial) to narrow the list." },
        { name: "Read the details", text: "Open a code to see when to use it, retry guidance, cacheability and the spec, and copy it." },
      ],
    },
    faqs: [
      { question: "What is the difference between 401 and 403?", answer: "401 Unauthorized means the request has no valid credentials: log in or send a token, and the response must include WWW-Authenticate. 403 Forbidden means the server knows who you are but you are not allowed; logging in again won't help." },
      { question: "Should I use 301 or 308 for a permanent redirect?", answer: "Both are permanent and cacheable. 301 lets clients change a POST into a GET when following it; 308 requires the same method and body. Use 308 for API endpoints and 301 for ordinary page moves." },
      { question: "Which HTTP errors should a client retry?", answer: "Retry 408, 429, 502, 503 and 504 with exponential backoff, and honour Retry-After when it is sent. Retry 500 only for idempotent requests. Don't retry other 4xx codes: the request itself must change." },
      { question: "What does 502 Bad Gateway mean?", answer: "A proxy, load balancer or CDN in front of the site got an invalid response, or none, from the server behind it. The fault is usually the upstream application crashing or refusing connections, not your request." },
      { question: "When should an API return 422 instead of 400?", answer: "Use 400 when the request can't be parsed at all, such as malformed JSON. Use 422 Unprocessable Content when it parses but fails validation, such as an email field that isn't an email address." },
    ],
    relatedTools: ["http-headers-reference", "curl-converter", "mime-type-lookup", "http-request-code-generator"],
  },
  {
    id: "mime-type-lookup",
    name: "MIME Type Lookup",
    description: "Find the MIME type for a file extension, or the extensions for a MIME type.",
    category: "Developer",
    href: "/mime-type-lookup",
    icon: "FileType",
    status: "implemented",
    seoTitle: "MIME Type Lookup: Extension to Content-Type",
    seoDescription:
      "Look up the MIME type for any file extension or the extensions for a Content-Type. Nearly 500 extensions, plus drop a file to check its bytes. Free, private.",
    keywords: ["mime type lookup", "mime types list", "file extension to mime type", "content type for file", "what is the mime type of", "mime type checker", "media type list", "mime type of docx"],
    seoH1: "MIME Type Lookup",
    seoH2s: H2("How to Find a MIME Type"),
    introParagraph:
      "Servers send a Content-Type with every file, and getting it wrong breaks things: a script served as text/plain is blocked, a font with the wrong type fails in some browsers, and an upload form that checks types rejects valid files. Type an extension such as .webp, .docx or .mjs to see its MIME type, or type a MIME type such as application/vnd.ms-excel to see every extension that uses it. The bundled table maps nearly 500 extensions to some 370 types across web files, images, audio, video, fonts, documents, office formats, archives, code and data, and marks the preferred type when an extension has more than one in use. You can also drop a file to check it: the tool shows the type implied by its extension, the type your browser reports, and the type detected from the file's first bytes for common formats like PDF, PNG, JPEG, ZIP and MP4, so you can spot a renamed file. Files are read locally and never uploaded.",
    howTo: {
      name: "How to Look Up a MIME Type",
      description: "Convert between file extensions and MIME types.",
      steps: [
        { name: "Search", text: "Type an extension (pdf or .pdf) or a MIME type (image/avif) into the search box." },
        { name: "Narrow down", text: "Filter by group, such as Images, Fonts or Documents, if you are browsing." },
        { name: "Check a file", text: "Drop a file onto the drop zone to compare the type from its extension, the browser and its bytes." },
      ],
    },
    faqs: [
      { question: "What is a MIME type?", answer: "A MIME type, also called a media type or content type, is a label like text/html or image/png that tells software what kind of data a file contains. Web servers send it in the Content-Type header and browsers use it to decide how to handle the response." },
      { question: "What is the MIME type for JavaScript?", answer: "text/javascript is the current standard (RFC 9239) for .js and .mjs files. application/javascript still works but is obsolete." },
      { question: "What MIME type should I use for an unknown binary file?", answer: "application/octet-stream. It tells the browser the data is arbitrary binary, which normally triggers a download." },
      { question: "What is the MIME type of a .docx file?", answer: "application/vnd.openxmlformats-officedocument.wordprocessingml.document. Old .doc files use application/msword." },
      { question: "Can a file's extension lie about its type?", answer: "Yes. The extension is just part of the name. Dropping a file here reads its first bytes (its magic number) to detect common formats, so a PNG renamed to .jpg shows up as a mismatch." },
    ],
    relatedTools: ["http-headers-reference", "hex-viewer", "http-status-codes", "pdf-to-txt"],
  },
  {
    id: "http-headers-reference",
    name: "HTTP Headers Reference",
    description: "Searchable reference of HTTP request and response headers with examples.",
    category: "Developer",
    href: "/http-headers-reference",
    icon: "SearchCode",
    status: "implemented",
    seoTitle: "HTTP Headers List & Reference",
    seoDescription:
      "Searchable list of HTTP headers for caching, CORS, security, cookies, auth and content negotiation, each with a plain description and an example value. Free.",
    keywords: ["http headers", "http headers list", "http request headers", "http response headers", "security headers", "cors headers", "cache-control header", "content-security-policy example"],
    seoH1: "HTTP Headers Reference",
    seoH2s: H2("How to Use the HTTP Headers Reference"),
    introParagraph:
      "A compact reference for the HTTP headers you actually meet when building websites and APIs. Each header is listed with whether it belongs in requests, responses or both, a plain-English description, a realistic example value you can copy, and notes about common mistakes. The list is grouped the way problems arrive: caching (Cache-Control, ETag, Vary), CORS (Access-Control-Allow-Origin and friends), security (Content-Security-Policy, Strict-Transport-Security, Cross-Origin-Opener-Policy, Permissions-Policy, X-Content-Type-Options), cookies, authentication, content negotiation, conditional and range requests, client hints, fetch metadata, redirects and proxies. Search by name or by what you are trying to do, such as clickjacking, preflight or compression, and filter by group or by request and response. Deprecated headers such as X-XSS-Protection and Expect-CT are kept and marked, with what to use instead. It is a static page that runs offline once loaded.",
    howTo: {
      name: "How to Find an HTTP Header",
      description: "Look up what a header does and how to set it.",
      steps: [
        { name: "Search", text: "Type a header name or a task, such as cache, cors or clickjacking, into the search box." },
        { name: "Filter", text: "Pick a group (Caching, CORS, Security…) and Request or Response to narrow the list." },
        { name: "Copy the example", text: "Read the description and notes, then copy the example header line and adapt it." },
      ],
    },
    faqs: [
      { question: "What security headers should every website send?", answer: "At least Strict-Transport-Security, Content-Security-Policy (including frame-ancestors), X-Content-Type-Options: nosniff and Referrer-Policy. Add Permissions-Policy to switch off features you don't use, and Cross-Origin-Opener-Policy if you need cross-origin isolation." },
      { question: "Which headers control CORS?", answer: "The server answers with Access-Control-Allow-Origin, plus Access-Control-Allow-Methods, -Headers and -Credentials for preflight requests. The browser sends Origin, and Access-Control-Request-Method and -Headers in the OPTIONS preflight." },
      { question: "What is the difference between Cache-Control no-cache and no-store?", answer: "no-cache lets a cache store the response but requires it to revalidate with the server before each reuse. no-store forbids storing it at all. Use no-store for sensitive data." },
      { question: "Are HTTP header names case-sensitive?", answer: "No. Header names are case-insensitive, and HTTP/2 and HTTP/3 send them in lowercase. Header values may be case-sensitive depending on the header." },
      { question: "Is X-Frame-Options still needed?", answer: "Content-Security-Policy: frame-ancestors replaces it in modern browsers. Sending X-Frame-Options: DENY as well is harmless and protects very old browsers." },
    ],
    relatedTools: ["http-status-codes", "mime-type-lookup", "curl-converter", "user-agent-parser"],
  },
];

const REQ_GEN = (slug: string, label: string, target: string, def: ToolVariant["definition"]): ToolVariant => ({
  slug,
  baseToolId: "http-request-code-generator",
  label,
  toolProps: { target },
  definition: def,
});

/** Preset pages of the tools above. */
export const httpVariants: ToolVariant[] = [
  {
    slug: "utm-remover",
    baseToolId: "url-cleaner",
    label: "UTM only",
    toolProps: { preset: "utm" },
    definition: {
      name: "UTM Remover",
      description: "Remove utm_source, utm_medium, utm_campaign and other UTM tags from links.",
      seoTitle: "UTM Remover: Strip UTM Tags From URLs",
      seoDescription:
        "Remove utm_source, utm_medium, utm_campaign and every other utm_ tag from one link or hundreds at once, keeping all other parameters. Free and private.",
      keywords: ["utm remover", "remove utm parameters", "strip utm from url", "remove utm_source", "utm cleaner", "delete utm tags from link"],
      seoH1: "UTM Remover",
      introParagraph:
        "Campaign links copied from newsletters, social posts and ads arrive with a tail of utm_source, utm_medium, utm_campaign, utm_term, utm_content and utm_id tags. They are only there for the sender's analytics, and they make links long, ugly and easy to trace back to a mailing. Paste a link, a list of links or a whole document and this page removes every parameter starting with utm_, in place, while keeping the rest of the URL exactly as it was: product ids, search terms, page numbers, encoding and the #fragment. It starts with only the UTM group switched on, so nothing else is touched, but you can also tick the other groups to strip fbclid, gclid, Mailchimp and HubSpot IDs, or add your own keys. A summary shows how many links were changed and which tags went. Handy for cleaning links before you share them, paste them into docs, or import them into a spreadsheet. Runs in your browser.",
      howTo: {
        name: "How to Remove UTM Parameters",
        description: "Strip UTM tags from links in three steps.",
        steps: [
          { name: "Paste links", text: "Paste one URL per line, or text that contains links, into Links or text." },
          { name: "Keep UTM tags ticked", text: "Leave UTM tags ticked under Remove; tick other groups if you also want fbclid, gclid and similar removed." },
          { name: "Copy", text: "Copy or download the Clean links." },
        ],
      },
      faqs: [
        { question: "What are UTM parameters?", answer: "utm_source, utm_medium, utm_campaign, utm_term, utm_content and utm_id are tags added to a link so the destination site's analytics can tell which campaign brought the visit. They don't change the page." },
        { question: "Does removing UTM tags break the link?", answer: "No. Only parameters starting with utm_ are removed; everything else is kept exactly, so the link opens the same page." },
        { question: "Can I remove UTM tags from many links at once?", answer: "Yes. Paste hundreds of links, or a whole document, and every URL in it is cleaned in place." },
        { question: "Will the site owner still know where I came from?", answer: "Not from the link. The Referer header your browser sends may still name the previous site, depending on its Referrer-Policy." },
      ],
    },
  },
  {
    slug: "query-string-parser",
    baseToolId: "query-string-builder",
    label: "Parse",
    toolProps: { mode: "parse" },
    definition: {
      name: "Query String Parser",
      description: "Paste a query string or URL and read its parameters as decoded rows.",
      seoTitle: "Query String Parser: Decode URL Parameters",
      seoDescription:
        "Paste a URL or query string to split it into decoded key/value rows. Handles + and %20, repeated keys and arrays, re-encodes as you edit. Free.",
      keywords: ["query string parser", "parse query string", "decode query string", "url parameters decoder", "query string to json", "url query parser online"],
      seoH1: "Query String Parser",
      introParagraph:
        "Reading a query string such as q=caf%C3%A9+au+lait&size%5B%5D=9&size%5B%5D=10 by eye is slow. Paste it, or the full URL it came from, and each parameter appears as a decoded key/value row: %C3%A9 becomes é, + becomes a space, and size[] lists collapse back to their key with each value on its own row. Duplicate keys keep their order, and malformed escapes are left as typed instead of making the whole thing fail. Then edit: change a value, untick a row, add one, and the encoded string is rebuilt live with your choice of %20 or + for spaces and repeated, bracket or comma style for lists. Add a base URL to get a complete link back. It is useful when debugging redirects, OAuth callbacks, analytics hits and search pages, or when a support ticket contains a long link you need to understand. Everything happens in your browser, so links with tokens stay private.",
      howTo: {
        name: "How to Parse a Query String",
        description: "Decode URL parameters into rows.",
        steps: [
          { name: "Paste", text: "Paste a query string or a full URL into the Query string pane, or click Sample." },
          { name: "Read the rows", text: "Each parameter appears decoded under Parameters. Edit, untick or add rows." },
          { name: "Re-encode", text: "Pick Spaces as and Repeated keys, then copy the rebuilt query string or full URL." },
        ],
      },
      faqs: [
        { question: "How do I decode a query string?", answer: "Split it on &, split each part on the first =, turn + into spaces and decode %XX escapes as UTF-8. This page does all of that as you paste." },
        { question: "What does %5B%5D mean in a URL?", answer: "It is [] percent-encoded. size%5B%5D=9 is size[]=9, the bracket style PHP and Rails use to send a list." },
        { question: "Why does + turn into a space?", answer: "In form-encoded query strings + stands for a space. A real plus sign is sent as %2B." },
        { question: "Can I convert a query string to JSON?", answer: "Parse it here, then copy the rows; repeated keys stay in order so you can map them to an array. For JSON work, use the [JSON Formatter](/json-formatter)." },
      ],
    },
  },
  REQ_GEN("curl-command-generator", "cURL", "curl", {
    name: "cURL Command Generator",
    description: "Build a cURL command from a form: method, headers, auth, JSON or form body.",
    seoTitle: "cURL Command Generator Online",
    seoDescription:
      "Generate a correct cURL command from a simple form: method, URL, query, headers, Basic or Bearer auth, JSON, form or multipart body. Free; nothing is sent.",
    keywords: ["curl command generator", "curl builder", "generate curl command", "curl post json example", "curl with headers", "curl bearer token", "curl multipart upload"],
    seoH1: "cURL Command Generator",
    introParagraph:
      "cURL quoting is easy to get wrong: a single quote inside JSON, a value starting with @, or a forgotten Content-Type and the request fails in confusing ways. Fill in the form and get a ready-to-paste command. Choose the method and URL, add query parameters and headers as rows, pick Basic auth (-u) or a Bearer token, and add a JSON, URL-encoded, multipart or raw body. The generator writes the shortest correct command: it omits -X when curl would infer the method, quotes every argument safely for bash and zsh, uses --data-raw so an @ at the start of your data isn't read as a file, and switches to --form-string for multipart values that contain ; or start with @ or <. File fields become -F name=@path uploads. Tick Follow redirects for -L, or Skip TLS verification for -k when testing against a local certificate. The same request is one click away as fetch, Axios, HTTPie, Python, Go or PHP. Nothing is sent from this page.",
    howTo: {
      name: "How to Generate a cURL Command",
      description: "Fill in the request and copy the command.",
      steps: [
        { name: "Set method and URL", text: "Choose the Method and type the URL; add Query parameters and Headers." },
        { name: "Add auth and body", text: "Pick Basic or Bearer under Authorization and a Body type, then fill it in." },
        { name: "Copy the command", text: "Copy the cURL command and paste it into your terminal." },
      ],
    },
    faqs: [
      { question: "How do I send JSON with cURL?", answer: "curl -H 'Content-Type: application/json' --data-raw '{\"key\":\"value\"}' https://api.example.com. curl 7.82+ also has --json, which sets the Content-Type and Accept headers for you." },
      { question: "How do I add a bearer token to a cURL request?", answer: "Add the header -H 'Authorization: Bearer YOUR_TOKEN'. Pick Bearer token under Authorization and the generator writes it for you." },
      { question: "What is the difference between -d and --data-raw?", answer: "-d treats a value starting with @ as a file to read; --data-raw sends it literally. Both send a POST with the data as the body." },
      { question: "How do I upload a file with cURL?", answer: "Use multipart: -F 'file=@/path/to/photo.jpg'. Choose Multipart, add a field and tick File." },
    ],
  }),
  REQ_GEN("fetch-code-generator", "fetch", "fetch", {
    name: "Fetch Code Generator",
    description: "Generate JavaScript fetch() code for any HTTP request from a form.",
    seoTitle: "Fetch API Code Generator (JavaScript)",
    seoDescription:
      "Generate JavaScript fetch() code from a form: method, headers, query, Basic or Bearer auth, JSON, form or multipart body. Browser and Node.js versions. Free.",
    keywords: ["fetch code generator", "javascript fetch example", "fetch post json", "fetch api generator", "fetch with headers", "fetch bearer token", "fetch formdata upload"],
    seoH1: "Fetch Code Generator",
    introParagraph:
      "Generate a fetch() call you can drop straight into a browser app or a Node.js 18+ script. Fill in the method and URL, add query parameters and headers, pick Basic or Bearer authorization, and choose a body: JSON is written as JSON.stringify of a real object rather than an escaped string, URL-encoded forms are encoded correctly, and multipart uploads use FormData without a hand-set Content-Type, so the boundary is always right. The browser version reads files from an <input type=\"file\">; the Node.js tab uses openAsBlob from node:fs and Buffer for Basic auth. The code awaits the response and prints the status and body, ready for you to switch to response.json(). Things fetch can't do are said plainly in comments, for example that browsers never let you skip TLS verification. The same request is one click away as cURL, Axios, HTTPie, Python, Go or PHP. Nothing is sent from this page.",
    howTo: {
      name: "How to Generate fetch() Code",
      description: "Fill in the request and copy the fetch call.",
      steps: [
        { name: "Describe the request", text: "Choose the Method, type the URL, and add Query parameters and Headers." },
        { name: "Add auth and body", text: "Pick an Authorization type and a Body type and fill them in." },
        { name: "Copy", text: "Use the fetch tab for browsers or Node.js for server code, then copy or download it." },
      ],
    },
    faqs: [
      { question: "How do I POST JSON with fetch?", answer: "fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }). Choose JSON under Body and the generator writes exactly this." },
      { question: "Why does fetch not reject on 404 or 500?", answer: "fetch only rejects on network failures. Check response.ok or response.status yourself and throw if it isn't what you expect." },
      { question: "Should I set Content-Type when sending FormData?", answer: "No. The browser sets multipart/form-data with the right boundary. Setting it yourself breaks the upload." },
      { question: "Can I use fetch in Node.js?", answer: "Yes. Node.js 18 and later include fetch, FormData and Blob globally. Use the Node.js tab for code that reads files with node:fs." },
    ],
  }),
  REQ_GEN("axios-code-generator", "Axios", "axios", {
    name: "Axios Code Generator",
    description: "Generate an Axios request (method, headers, auth, body) from a form.",
    seoTitle: "Axios Request Code Generator",
    seoDescription:
      "Generate Axios request code from a form: method, URL, params, headers, Basic or Bearer auth, JSON, form or multipart data. Ready for Node.js and browsers. Free.",
    keywords: ["axios code generator", "axios post example", "axios request generator", "axios headers example", "axios basic auth", "axios multipart form data", "axios bearer token"],
    seoH1: "Axios Code Generator",
    introParagraph:
      "Build an Axios request without looking up the config shape again. Fill in the method and URL, add query parameters and headers as rows, choose Basic auth (which becomes Axios's auth option) or a Bearer token, and pick a body. JSON bodies are written as plain objects in data, so Axios serialises them and sets the header itself; URL-encoded forms are sent as an encoded string with the right Content-Type; multipart uses FormData with files read through openAsBlob in Node.js, leaving the boundary to the library. Options that differ from Axios's defaults are written out with a comment, such as maxRedirects: 0 when you haven't ticked Follow redirects, or an https.Agent with rejectUnauthorized: false when you skip TLS checks for local testing. The output uses axios.request with async/await and logs the status and data. Switch tabs to get the same request as cURL, fetch, HTTPie, Python, Go or PHP. Nothing is sent from this page.",
    howTo: {
      name: "How to Generate Axios Code",
      description: "Fill in the request and copy the Axios call.",
      steps: [
        { name: "Describe the request", text: "Set the Method and URL and add Query parameters and Headers." },
        { name: "Add auth and body", text: "Choose Basic or Bearer authorization and a Body type." },
        { name: "Copy", text: "Copy the Axios code or download it as a file." },
      ],
    },
    faqs: [
      { question: "How do I send a POST request with Axios?", answer: "await axios.post(url, data, { headers }) or axios.request({ method: 'post', url, data, headers }). An object in data is sent as JSON automatically." },
      { question: "How do I set headers in Axios?", answer: "Pass a headers object in the request config, for example headers: { Authorization: 'Bearer TOKEN' }." },
      { question: "How do I do basic auth with Axios?", answer: "Use auth: { username, password } in the config; Axios builds the Authorization: Basic header for you." },
      { question: "Does Axios follow redirects?", answer: "In Node.js it follows up to 21 redirects by default; set maxRedirects: 0 to stop. In browsers redirects are handled by the browser and can't be turned off." },
    ],
  }),
  REQ_GEN("httpie-command-generator", "HTTPie", "httpie", {
    name: "HTTPie Command Generator",
    description: "Generate an HTTPie (http) command from a request form.",
    seoTitle: "HTTPie Command Generator Online",
    seoDescription:
      "Generate HTTPie commands from a form: method, URL, headers, Basic or Bearer auth, JSON, form, multipart or raw body. Shell-safe quoting, copy and run. Free.",
    keywords: ["httpie command generator", "httpie examples", "httpie post json", "httpie headers", "httpie bearer token", "httpie multipart upload", "curl to httpie"],
    seoH1: "HTTPie Command Generator",
    introParagraph:
      "HTTPie's syntax is friendly once you know it: Header:value for headers, field=value for data, field@file for uploads. This page writes it for you. Fill in the method, URL, query parameters and headers, pick Basic (-a user:pass) or Bearer (-A bearer -a token) authorization, and choose a body. Multipart forms become --multipart with name=value and name@path items; JSON, URL-encoded and raw bodies are passed exactly with --raw so nothing is reinterpreted, with the Content-Type you chose. Every item is quoted safely for bash and zsh, special characters in field names are escaped, and long commands are split across lines with backslashes. Tick Follow redirects for --follow or Skip TLS verification for --verify=no. If you need the request elsewhere, the same form produces cURL, fetch, Axios, Python, Go and PHP. Nothing is sent from this page; run the command in your terminal with HTTPie 3.2 or later.",
    howTo: {
      name: "How to Generate an HTTPie Command",
      description: "Fill in the request and copy the http command.",
      steps: [
        { name: "Describe the request", text: "Choose the Method and URL; add Query parameters and Headers." },
        { name: "Add auth and body", text: "Pick an Authorization type and a Body type and fill them in." },
        { name: "Copy and run", text: "Copy the HTTPie command and run it in your terminal." },
      ],
    },
    faqs: [
      { question: "How do I send JSON with HTTPie?", answer: "Use field=value items (strings) and field:=value (raw JSON), which HTTPie turns into a JSON object, or pass a complete body with --raw '{...}'. The generator uses --raw so your JSON is sent exactly." },
      { question: "How do I add headers in HTTPie?", answer: "Write them as Name:value items after the URL, for example http GET example.com Accept:application/json." },
      { question: "How do I upload a file with HTTPie?", answer: "http --multipart POST example.com/upload file@photo.jpg. Choose Multipart and tick File on the field." },
      { question: "What is the difference between HTTPie and cURL?", answer: "Both send HTTP requests from the terminal. HTTPie has a simpler syntax and formats responses; cURL is installed almost everywhere and supports far more protocols and options." },
    ],
  }),
];
