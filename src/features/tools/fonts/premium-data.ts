import type { PremiumFont } from "./types";

/**
 * Commercial typefaces we do NOT host, render or offer. Each entry describes the paid font in our own words and
 * lists free look-alikes from our self-hosted library. The real typeface must be licensed from its owner.
 */
export const PREMIUM_FONTS: PremiumFont[] = [
  {
    id: "helvetica",
    name: "Helvetica",
    slug: "helvetica-free-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Max Miedinger with Eduard Hoffmann",
    year: "1957",
    classification: "Neo-grotesque sans serif",
    group: "sans",
    about:
      "A neutral Swiss sans with tight spacing, horizontal stroke endings and a closed, compact feel. It started life at the Haas foundry as Neue Haas Grotesk and became the default voice of corporate logos, transit signs and modernist posters.",
    traits: [
      "horizontal cuts on c, e, s and a",
      "R with a curved, vertical leg",
      "G with a spur and a flat bar",
      "tight letter spacing",
      "closed apertures",
    ],
    alternatives: [
      {
        slug: "inter",
        match: "close",
        note: "Inter shares the neutral grotesque skeleton but has a taller x-height and slightly wider, more open letters drawn for screens; the R and G are simpler.",
      },
      {
        slug: "roboto",
        match: "close",
        note: "Roboto's capitals and closed endings sit near Helvetica, while its narrower lowercase and squarer curves give it a more mechanical rhythm.",
      },
      {
        slug: "hanken-grotesk",
        match: "similar-feel",
        note: "Hanken Grotesk has the same plain, Swiss mood but rounder bowls and more open apertures, so it reads friendlier at headline sizes.",
      },
    ],
    seoTitle: "Helvetica Free Alternatives: Similar Fonts",
    seoDescription:
      "Compare free fonts that look like Helvetica, such as Inter and Roboto, side by side with your own text. Honest notes on what differs. Free, no sign-up.",
    keywords: [
      "helvetica free alternative",
      "font similar to helvetica",
      "helvetica alternative google font",
      "free font like helvetica",
      "helvetica alternative for commercial use",
      "inter vs helvetica",
    ],
    intro:
      "Helvetica is the Swiss neo-grotesque drawn by Max Miedinger and Eduard Hoffmann at the Haas foundry in 1957 and later marketed by Stempel and Linotype. Its tight spacing, horizontal stroke endings and calm, even texture made it the default for logos, signage and corporate reports for decades. The catch is the license: Helvetica is a commercial typeface now sold by Monotype, so it isn't free for websites, apps or client work unless you pay. None of the fonts below are Helvetica, but they get you close to the same neutral look. Inter is the strongest stand-in for interfaces and documents; it has a taller x-height and more open letters, which helps on screens. Roboto keeps the closed endings and mechanical rhythm, and Hanken Grotesk is the softer choice for headlines. Type your own words below to compare them. For a classic Swiss layout, set headings in Inter Bold with tight tracking and pair it with Source Serif 4 for long reading text.",
    faqs: [
      {
        question: "Is there a free version of Helvetica?",
        answer:
          "No. Helvetica is a commercial typeface owned by Monotype and must be licensed from them. Free fonts such as [Inter](/inter-font) and [Roboto](/roboto-font) have a similar neutral look and can be used without paying.",
      },
      {
        question: "What Google font is closest to Helvetica?",
        answer:
          "Inter and Roboto are the closest in our library. Inter is better for interfaces and body text; Roboto keeps more of Helvetica's closed, compact endings.",
      },
      {
        question: "Can I use Inter instead of Helvetica commercially?",
        answer:
          "Yes. Inter is released under the SIL Open Font License, which allows commercial use, embedding and modification. You just can't sell the font files on their own.",
      },
      {
        question: "How is Helvetica different from Helvetica Neue?",
        answer:
          "Helvetica Neue is a 1983 redrawing with more consistent weights and widths. For free look-alikes of that version, see our [Helvetica Neue alternatives](/helvetica-neue-alternative).",
      },
    ],
  },
  {
    id: "helvetica-neue",
    name: "Helvetica Neue",
    slug: "helvetica-neue-alternative",
    foundry: "Linotype (Monotype)",
    designer: "D. Stempel AG design staff, after Max Miedinger",
    year: "1983",
    classification: "Neo-grotesque sans serif",
    group: "sans",
    about:
      "A systematic reworking of Helvetica with a numbered range of weights and widths and tidier spacing. It was a long-time system font on Apple devices and is common in fashion, tech and editorial branding.",
    traits: [
      "numbered weight system from hairline to black",
      "wider punctuation and refined spacing",
      "horizontal terminals",
      "uniform cap heights across weights",
    ],
    alternatives: [
      {
        slug: "inter",
        match: "close",
        note: "Inter gives the same clean, even texture across many weights; its x-height is taller and its curves rounder, so text looks a little larger at the same size.",
      },
      {
        slug: "roboto",
        match: "close",
        note: "Roboto matches the rational, closed shapes in bold weights, but its lowercase is narrower and its curves are flatter on the sides.",
      },
      {
        slug: "schibsted-grotesk",
        match: "similar-feel",
        note: "Schibsted Grotesk has a newspaper-grotesque flavor with more character in the g and the spacing; good if you want the mood rather than a copy.",
      },
    ],
    seoTitle: "Helvetica Neue Alternatives: Free Look-Alikes",
    seoDescription:
      "Free fonts similar to Helvetica Neue, including Inter and Roboto, shown with your text plus honest notes on the differences. Download free, no sign-up.",
    keywords: [
      "helvetica neue alternative",
      "helvetica neue free alternative",
      "font similar to helvetica neue",
      "helvetica neue google font",
      "helvetica neue alternative for web",
      "free font like helvetica neue",
    ],
    intro:
      "Helvetica Neue is the 1983 redrawing of Helvetica, produced by the D. Stempel AG team for Linotype. It fixed the old family's uneven weights by giving every style a number and matching widths, which made it a favorite for UI design, fashion labels and editorial grids. It was a system font on Apple devices for years, which is why many people assume it is free. It isn't: licensing it for your own site, app or product means buying a license from Monotype. If you need the real thing for a brand, license it. If you just need that thin-to-black Swiss range, Inter is the closest free option in our library and comes as a variable font with nine weights. Roboto is a good second choice for bold headings, and Schibsted Grotesk gives a similar mood with more personality. Try a thin weight at large sizes and a regular weight for body text to see how each holds up. Pair any of them with Newsreader or Lora for longer passages.",
    faqs: [
      {
        question: "Is Helvetica Neue free to use?",
        answer:
          "No. It shipped with some operating systems, but that doesn't give you a license for websites or products. You need to license it from Monotype, or use a free alternative like [Inter](/inter-font).",
      },
      {
        question: "What is the best free alternative to Helvetica Neue for websites?",
        answer:
          "Inter. It has a similar neutral grotesque structure, a full weight range and was drawn for screens, so it holds up well in UI text.",
      },
      {
        question: "Does Inter look exactly like Helvetica Neue?",
        answer:
          "No. Inter has a taller x-height and more open letters, so paragraphs look slightly larger and airier. In headings most readers will see the same neutral tone.",
      },
    ],
  },
  {
    id: "gotham",
    name: "Gotham",
    slug: "gotham-font-alternative",
    foundry: "Hoefler&Co",
    designer: "Tobias Frere-Jones with Jesse Ragan",
    year: "2000",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A sturdy, wide geometric sans modelled on mid-century American building lettering. It became famous through political campaign posters and is a staple of sports, tech and university branding.",
    traits: [
      "wide, almost circular O and C",
      "G with a spur",
      "large, confident capitals",
      "low stroke contrast",
      "double-storey a",
    ],
    alternatives: [
      {
        slug: "montserrat",
        match: "close",
        note: "Montserrat's letters are wider and its 'G' has no spur; at text sizes it reads close to Gotham's sturdy geometry, especially in the bold capitals.",
      },
      {
        slug: "figtree",
        match: "similar-feel",
        note: "Figtree has the same clean, friendly geometric tone but narrower letters and a more compact rhythm, which suits body text better than Montserrat.",
      },
      {
        slug: "league-spartan",
        match: "similar-feel",
        note: "League Spartan captures the bold, poster-ready weight of Gotham's heavier styles, though its shapes lean closer to Futura.",
      },
    ],
    seoTitle: "Free Gotham Alternatives: Similar Fonts",
    seoDescription:
      "See free fonts similar to Gotham, like Montserrat and Figtree, rendered with your own text. Honest notes on how close each one is. Free download, no sign-up.",
    keywords: [
      "gotham font alternative",
      "font similar to gotham",
      "free gotham alternative",
      "gotham google font equivalent",
      "montserrat vs gotham",
      "gotham alternative for commercial use",
    ],
    intro:
      "Gotham was drawn by Tobias Frere-Jones, with Jesse Ragan, at Hoefler & Frere-Jones in 2000, based on the plain, confident lettering found on mid-century New York buildings. Its wide capitals and steady strokes made it a campaign-poster classic and a common choice for sports teams, universities and tech brands. It is a paid typeface from Hoefler&Co, so a proper license is needed for any real use. The closest free match in our library is Montserrat: it has the same wide, geometric capitals, but its letters are even wider and a few details, like the spurless G, give it away up close. Figtree is narrower and better for long text, while League Spartan is the pick for heavy, punchy headlines. Set a short headline in each one below and compare. A reliable combination is Montserrat SemiBold for headings with Lora or Merriweather for paragraphs, which gives a similar civic, trustworthy feel.",
    faqs: [
      {
        question: "Is there a free version of Gotham?",
        answer:
          "No. Gotham is sold by Hoefler&Co and has no free edition. Free fonts like [Montserrat](/montserrat-font) give a similar look without a license fee.",
      },
      {
        question: "What Google font is closest to Gotham?",
        answer:
          "Montserrat is the usual choice. It shares Gotham's wide geometric capitals, though its letters run wider and its G has no spur.",
      },
      {
        question: "Can I use Montserrat instead of Gotham commercially?",
        answer:
          "Yes. Montserrat uses the SIL Open Font License, so logos, websites, print and apps are all fine. You only can't sell the font files by themselves.",
      },
      {
        question: "What is a free alternative to Gotham Rounded?",
        answer:
          "Nunito is the closest rounded option in our library. See our [Gotham Rounded alternatives](/gotham-rounded-alternative) for a side-by-side comparison.",
      },
    ],
  },
  {
    id: "gotham-rounded",
    name: "Gotham Rounded",
    slug: "gotham-rounded-alternative",
    foundry: "Hoefler&Co",
    designer: "Hoefler & Frere-Jones",
    year: "2000s",
    classification: "Rounded geometric sans serif",
    group: "sans",
    about:
      "The softened companion to Gotham, with rounded stroke ends on the same wide geometric skeleton. It shows up on children's products, health brands and friendly app interfaces.",
    traits: [
      "rounded stroke ends",
      "wide geometric proportions",
      "circular bowls",
      "even, low-contrast strokes",
    ],
    alternatives: [
      {
        slug: "nunito",
        match: "close",
        note: "Nunito has the same rounded terminals and balanced weight, though its letters are narrower and its shapes slightly more humanist than geometric.",
      },
      {
        slug: "varela-round",
        match: "close",
        note: "Varela Round is wide and geometric with soft ends, close in headings; it only comes in one weight, so it can't cover a full type system.",
      },
      {
        slug: "quicksand",
        match: "similar-feel",
        note: "Quicksand is lighter and more circular, giving the same friendly tone but a thinner, more airy look than Gotham Rounded.",
      },
    ],
    seoTitle: "Gotham Rounded Alternatives: Free Fonts",
    seoDescription:
      "Find free fonts similar to Gotham Rounded, like Nunito and Varela Round, previewed with your own text. Honest notes on each match. Free download, no sign-up.",
    keywords: [
      "gotham rounded alternative",
      "gotham rounded free alternative",
      "font similar to gotham rounded",
      "gotham rounded google font",
      "nunito vs gotham rounded",
      "rounded font like gotham",
    ],
    intro:
      "Gotham Rounded takes the wide, sturdy shapes of Gotham and softens every stroke ending, so the result feels approachable without losing its structure. Brands aimed at families, healthcare and learning often use it, as do many app interfaces that want to feel calm and friendly. Like the rest of the Gotham family it is a commercial typeface from Hoefler&Co, so it has to be licensed for real projects. Among free fonts, Nunito is the most practical substitute: rounded ends, a full weight range and good readability in paragraphs, though its letters are narrower and less strictly geometric. Varela Round is closer in width and shape but has a single weight, which limits it to headings or short labels. Quicksand gives the same mood in a lighter, more circular form. Compare them below with your own text. For a friendly layout, combine Nunito Bold headings with Nunito Regular body text, or pair Varela Round titles with Lato.",
    faqs: [
      {
        question: "Is Gotham Rounded free?",
        answer:
          "No. It is a paid typeface from Hoefler&Co. Free rounded fonts like [Nunito](/nunito-font) and [Varela Round](/varela-round-font) give a similar soft look.",
      },
      {
        question: "What Google font looks like Gotham Rounded?",
        answer:
          "Nunito is the closest all-round option. Varela Round is closer in shape for headings but only has one weight.",
      },
      {
        question: "How is Gotham Rounded different from Gotham?",
        answer:
          "It uses the same wide skeleton but with rounded stroke ends, which makes it softer. For the sharp version, see our [Gotham alternatives](/gotham-font-alternative).",
      },
    ],
  },
  {
    id: "futura",
    name: "Futura",
    slug: "font-similar-to-futura",
    foundry: "Originally Bauer Type Foundry; digital versions from Neufville Digital and Monotype",
    designer: "Paul Renner",
    year: "1927",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A purely geometric sans built from circles, triangles and straight lines, with very small x-height and pointed apexes. It is familiar from car badges, sportswear logos, film titles and the plaque left on the Moon.",
    traits: [
      "pointed apexes on A, M, N and W",
      "perfectly round O",
      "small x-height with tall ascenders",
      "single-storey a",
      "M with splayed legs",
    ],
    alternatives: [
      {
        slug: "jost",
        match: "close",
        note: "Jost is modelled on 1920s German geometric sans faces and keeps the pointed apexes and round O; its x-height is a little larger and some lowercase details are simplified.",
      },
      {
        slug: "league-spartan",
        match: "close",
        note: "League Spartan nails Futura's bold, geometric headline look, but its x-height is taller and it is tuned for display rather than text.",
      },
      {
        slug: "josefin-sans",
        match: "similar-feel",
        note: "Josefin Sans has the same vintage geometric mood with a very low x-height, but its thin strokes and wide letters look more decorative.",
      },
    ],
    seoTitle: "Font Similar to Futura: Free Alternatives",
    seoDescription:
      "Compare free fonts similar to Futura, like Jost and League Spartan, with your own text side by side. Honest notes on what matches and what differs. Free.",
    keywords: [
      "font similar to futura",
      "futura font alternative",
      "free futura alternative",
      "futura google font equivalent",
      "jost vs futura",
      "futura bold alternative",
    ],
    intro:
      "Futura was designed by Paul Renner and released by the Bauer Type Foundry in 1927. It reduced letters to circles, triangles and straight strokes, giving it pointed apexes, a perfectly round O and long ascenders over a small x-height. Car makers, sportswear brands and film directors still reach for it, and its digital versions are sold by companies such as Neufville Digital and Monotype, so it needs a paid license. Our library has two strong free substitutes. Jost was drawn by Owen Earl in the spirit of 1920s German geometric faces and keeps most of the shapes people recognise, including the sharp A and M; it is the best choice for both body text and headings. League Spartan is the one to use for heavy, condensed-feeling headlines in the Futura Bold style. Josefin Sans gives a lighter, more vintage take. Type a brand name below to compare. Futura-style headings pair well with a classic serif such as EB Garamond or Libre Baskerville.",
    faqs: [
      {
        question: "Is Futura a free font?",
        answer:
          "No. Futura's digital versions are commercial and must be licensed from the foundry that sells them. [Jost](/jost-font) is a free font in the same geometric style.",
      },
      {
        question: "What Google font is closest to Futura?",
        answer:
          "Jost is the closest overall. For heavy headlines in the style of Futura Bold, League Spartan is a good match.",
      },
      {
        question: "Can I use Jost in a logo instead of Futura?",
        answer:
          "Yes. Jost is under the SIL Open Font License, which allows use in logos and commercial work. Just remember it is a different typeface, not Futura.",
      },
      {
        question: "Is Century Gothic the same as Futura?",
        answer:
          "No. Both are geometric, but Century Gothic has a larger x-height and wider letters. See our [Century Gothic alternatives](/century-gothic-alternative).",
      },
    ],
  },
  {
    id: "proxima-nova",
    name: "Proxima Nova",
    slug: "proxima-nova-alternative",
    foundry: "Mark Simonson Studio",
    designer: "Mark Simonson",
    year: "2005",
    classification: "Geometric-grotesque hybrid sans serif",
    group: "sans",
    about:
      "A clean sans that mixes geometric proportions with grotesque details, extended from Simonson's earlier Proxima Sans. It became one of the most used web fonts of the 2010s across startups, media sites and apps.",
    traits: [
      "round, geometric O and C",
      "double-storey a",
      "moderate x-height",
      "straight-legged R",
      "wide range of weights",
    ],
    alternatives: [
      {
        slug: "figtree",
        match: "close",
        note: "Figtree has similar round bowls and a clean, even rhythm; its terminals are a touch softer and the letters slightly narrower.",
      },
      {
        slug: "montserrat",
        match: "close",
        note: "Montserrat has the same geometric-meets-grotesque look but is noticeably wider, so lines of text take more space.",
      },
      {
        slug: "nunito-sans",
        match: "similar-feel",
        note: "Nunito Sans is lighter in tone with more humanist curves; it gives a comparable friendly, modern feel in UI text.",
      },
    ],
    seoTitle: "Proxima Nova Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Proxima Nova, such as Figtree and Montserrat, rendered with your own text. Honest notes on the differences. Free, no sign-up.",
    keywords: [
      "proxima nova alternative",
      "proxima nova free alternative",
      "font similar to proxima nova",
      "proxima nova google font",
      "figtree vs proxima nova",
      "proxima nova alternative for commercial use",
    ],
    intro:
      "Proxima Nova is Mark Simonson's 2005 expansion of his earlier Proxima Sans, and for a decade it was one of the most popular web fonts around. It blends geometric shapes, such as the round O and C, with the sturdier proportions of a grotesque, which keeps it readable at small sizes and confident in headings. It is a commercial typeface from Mark Simonson Studio, so websites and apps need a paid license. If you are rebuilding a site that used it, Figtree is the closest free option in our library: similar round bowls, clean joins and a range from light to black. Montserrat is the other common swap, but it runs wider, so check line lengths and buttons. Nunito Sans is softer and suits apps that want a friendly tone. Paste a paragraph from your site below to see how each changes the texture. Figtree headings with Source Serif 4 for articles make a calm, readable combination.",
    faqs: [
      {
        question: "Is there a free version of Proxima Nova?",
        answer:
          "No. Proxima Nova must be licensed from Mark Simonson Studio. [Figtree](/figtree-font) and [Montserrat](/montserrat-font) are free fonts with a similar look.",
      },
      {
        question: "What Google font is closest to Proxima Nova?",
        answer:
          "Figtree is the closest in rhythm and width. Montserrat is often suggested too, but it is wider.",
      },
      {
        question: "Can I swap Proxima Nova for Figtree without breaking my layout?",
        answer:
          "Mostly. Figtree has similar proportions, but the two are not metric-compatible, so check buttons, menus and line breaks after switching.",
      },
    ],
  },
  {
    id: "avenir",
    name: "Avenir / Avenir Next",
    slug: "avenir-font-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Adrian Frutiger; Avenir Next with Akira Kobayashi",
    year: "1988 (Avenir Next 2004)",
    classification: "Geometric sans serif with humanist touches",
    group: "sans",
    about:
      "A geometric sans softened with humanist proportions so it reads comfortably in long text. Avenir Next is the expanded version with more weights, true italics and condensed widths, and it ships on Apple devices.",
    traits: [
      "near-circular O with slightly tapered strokes",
      "double-storey a",
      "even, gentle curves",
      "moderate x-height",
      "slight stroke contrast",
    ],
    alternatives: [
      {
        slug: "nunito-sans",
        match: "close",
        note: "Nunito Sans has a similar clean, geometric-humanist balance; its terminals are flatter and its x-height a bit taller.",
      },
      {
        slug: "mulish",
        match: "close",
        note: "Mulish is a minimal geometric sans with open shapes close to Avenir in light and regular weights, though it feels slightly wider and plainer.",
      },
      {
        slug: "figtree",
        match: "similar-feel",
        note: "Figtree shares the friendly, even tone but uses rounder, more strictly geometric bowls than Avenir.",
      },
    ],
    seoTitle: "Avenir Font Alternatives: Free Look-Alikes",
    seoDescription:
      "Free fonts similar to Avenir and Avenir Next, like Nunito Sans and Mulish, compared side by side with your own text. Honest notes. Free download, no sign-up.",
    keywords: [
      "avenir font alternative",
      "avenir next alternative",
      "font similar to avenir",
      "avenir google font equivalent",
      "free avenir alternative",
      "avenir alternative for web",
    ],
    intro:
      "Avenir, meaning future in French, was Adrian Frutiger's 1988 take on the geometric sans. Instead of pure circles he adjusted widths and added a little stroke contrast, so it reads more comfortably in paragraphs than Futura. Linotype later released Avenir Next, created with Akira Kobayashi, adding more weights, real italics and condensed styles. Because Avenir Next is installed on Apple devices, many people think it is free to use anywhere, but web and app use needs a license from Monotype. If you want the look without the cost, Nunito Sans is the closest match in our library, with a similar balance of geometry and warmth. Mulish works well for minimal brands in lighter weights. Figtree is rounder but gives a comparable friendly tone. Compare them with your own copy below. Avenir-style sans fonts pair nicely with a soft serif; try Nunito Sans with Lora, or Mulish with Cormorant Garamond for a fashion look.",
    faqs: [
      {
        question: "Is Avenir free to use on my website?",
        answer:
          "No. Avenir and Avenir Next are commercial typefaces; having them on a Mac does not cover web use. Free fonts such as [Nunito Sans](/nunito-sans-font) give a similar look.",
      },
      {
        question: "What Google font is closest to Avenir Next?",
        answer:
          "Nunito Sans is the closest overall, with Mulish a good second choice for lighter, minimal designs.",
      },
      {
        question: "How is Avenir different from Futura?",
        answer:
          "Avenir is less strict: its O is not a perfect circle and its proportions are more humanist, so it suits body text better. See our [Futura alternatives](/font-similar-to-futura).",
      },
    ],
  },
  {
    id: "circular",
    name: "Circular",
    slug: "circular-font-alternative",
    foundry: "Lineto",
    designer: "Laurenz Brunner",
    year: "2013",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A geometric sans with quirky, slightly informal details that keep it from feeling cold. It was used by several well-known tech and music brands in the 2010s.",
    traits: [
      "round, geometric bowls",
      "short, blunt terminals",
      "a few informal letter details",
      "compact, friendly spacing",
    ],
    alternatives: [
      {
        slug: "dm-sans",
        match: "close",
        note: "DM Sans has similar low-contrast geometric shapes and tight, friendly spacing; it is plainer, so paragraphs look a little more conventional.",
      },
      {
        slug: "outfit",
        match: "similar-feel",
        note: "Outfit is rounder and more strictly geometric, giving the same modern, approachable tone with less quirk.",
      },
      {
        slug: "plus-jakarta-sans",
        match: "similar-feel",
        note: "Plus Jakarta Sans has the same clean startup feel with a slightly taller x-height and sharper details.",
      },
    ],
    seoTitle: "Circular Font Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to Circular, like DM Sans and Outfit, previewed with your own text. Honest notes on what is close and what differs. No sign-up.",
    keywords: [
      "circular font alternative",
      "circular std alternative",
      "font similar to circular",
      "circular google font equivalent",
      "free circular font alternative",
      "dm sans vs circular",
    ],
    intro:
      "Circular is a geometric sans by Laurenz Brunner, released by the Swiss foundry Lineto in 2013. It combines round, simple shapes with small quirks, such as blunt terminals and informal details in a few letters, which made it feel both modern and human. Several big tech and music platforms built their identities on it, so it is often what people picture when they think of a startup font. It is sold only by Lineto, and licenses for web and app use are not cheap. Our library has no exact match, but DM Sans comes closest in rhythm and spacing, especially in headings. Outfit gives the same clean geometric tone with rounder letters, and Plus Jakarta Sans is a sharper alternative for dashboards. Try your product name and a line of interface text below to judge which fits. For a modern product site, DM Sans for everything plus DM Serif Display for big hero titles is an easy combination.",
    faqs: [
      {
        question: "Is Circular free?",
        answer:
          "No. Circular is licensed only through Lineto. [DM Sans](/dm-sans-font) and [Outfit](/outfit-font) are free fonts with a similar modern geometric look.",
      },
      {
        question: "What Google font is closest to Circular?",
        answer:
          "DM Sans is the closest in our library. Outfit is a good alternative if you prefer rounder, more geometric shapes.",
      },
      {
        question: "Can I use DM Sans commercially instead of Circular?",
        answer:
          "Yes. DM Sans is under the SIL Open Font License, which allows commercial use in websites, apps and logos. It is a different typeface, so check spacing after switching.",
      },
    ],
  },
  {
    id: "gilroy",
    name: "Gilroy",
    slug: "gilroy-font-alternative",
    foundry: "Tinkov Fonts (Radomir Tinkov)",
    designer: "Radomir Tinkov",
    year: "2010s",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A modern geometric sans with a wide weight range from thin to heavy, popular for app interfaces, landing pages and logos. It has a free demo of two weights, but full use needs a paid license.",
    traits: [
      "round, geometric O and C",
      "clean, flat terminals",
      "tight, modern spacing",
      "wide weight range",
    ],
    alternatives: [
      {
        slug: "urbanist",
        match: "close",
        note: "Urbanist has the same low-contrast geometric build and wide weight range; its letters are slightly narrower and more rigid.",
      },
      {
        slug: "outfit",
        match: "close",
        note: "Outfit matches Gilroy's round bowls and clean headline look; it uses simpler, more uniform shapes and feels a bit lighter in text.",
      },
      {
        slug: "poppins",
        match: "similar-feel",
        note: "Poppins is wider and more strictly geometric, with the same friendly, bold look in headings but a heavier texture in paragraphs.",
      },
    ],
    seoTitle: "Gilroy Font Alternatives: Free Look-Alikes",
    seoDescription:
      "Compare free fonts that look like Gilroy, such as Urbanist, Outfit and Poppins, using your own text. Honest notes on each match. No sign-up.",
    keywords: [
      "gilroy font alternative",
      "font similar to gilroy",
      "free gilroy alternative",
      "gilroy google font equivalent",
      "gilroy alternative for commercial use",
      "outfit vs gilroy",
    ],
    intro:
      "Gilroy is a geometric sans by the Bulgarian designer Radomir Tinkov, released in the 2010s with a long range of weights from thin to heavy. It has become a favorite of app designers and landing-page templates because it looks crisp at both tiny and huge sizes. Its free demo only includes a couple of weights and is meant for personal use, so commercial projects need the paid family. If you want the same look without buying a license, Urbanist and Outfit are the closest free options in our library. Urbanist is a little more rigid and works well in dense interfaces; Outfit is rounder and shines in headings. Poppins is wider and heavier, but many designers use it for the same bold, friendly style. Test each with a short headline and a line of button text below. Gilroy-style sans fonts pair well with a contrasting serif such as Playfair Display or Fraunces for marketing pages.",
    faqs: [
      {
        question: "Is Gilroy free for commercial use?",
        answer:
          "No. The free demo weights are for personal use only; commercial projects need a paid license. [Urbanist](/urbanist-font) and [Outfit](/outfit-font) are free for commercial use.",
      },
      {
        question: "What Google font is similar to Gilroy?",
        answer:
          "Urbanist and Outfit are the closest. Poppins is also popular for the same style, though it is wider.",
      },
      {
        question: "Can I use Outfit in an app instead of Gilroy?",
        answer:
          "Yes. Outfit is under the SIL Open Font License, so you can embed it in apps and websites at no cost.",
      },
    ],
  },
  {
    id: "brandon-grotesque",
    name: "Brandon Grotesque",
    slug: "brandon-grotesque-alternative",
    foundry: "HVD Fonts",
    designer: "Hannes von Döhren",
    year: "2010",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A geometric sans influenced by 1920s and 1930s designs, with a small x-height and slightly rounded corners that give it warmth. It is common on craft food packaging, lifestyle brands and wedding stationery.",
    traits: [
      "small x-height",
      "slightly softened corners",
      "round, geometric bowls",
      "tall ascenders",
      "strong, compact bold weights",
    ],
    alternatives: [
      {
        slug: "jost",
        match: "close",
        note: "Jost shares the 1920s geometric roots and small x-height feel; its corners are sharp rather than softened and its capitals are narrower.",
      },
      {
        slug: "josefin-sans",
        match: "similar-feel",
        note: "Josefin Sans has the vintage geometric mood and very low x-height, but its strokes are thinner and its letters wider and more decorative.",
      },
      {
        slug: "raleway",
        match: "similar-feel",
        note: "Raleway gives a similar elegant geometric tone in capitals, though its lowercase is more distinctive and its W is famously crossed.",
      },
    ],
    seoTitle: "Brandon Grotesque Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to Brandon Grotesque, like Jost and Josefin Sans, compared side by side with your own text. Honest notes on the differences. No sign-up.",
    keywords: [
      "brandon grotesque alternative",
      "brandon grotesque free alternative",
      "font similar to brandon grotesque",
      "brandon grotesque google font",
      "jost vs brandon grotesque",
      "brandon grotesque alternative for logos",
    ],
    intro:
      "Brandon Grotesque was designed by Hannes von Döhren and released by HVD Fonts in 2010. It borrows the geometry of 1920s and 1930s sans faces but adds slightly rounded corners and a small x-height, which gives it a warm, handcrafted feel. That is why it appears so often on coffee bags, bakery signs, lifestyle brands and invitations. It is a commercial family, so you need to license it from HVD Fonts. Jost is the closest free option in our library: it has the same early-modernist geometry and works well in uppercase labels, though its corners are crisp rather than softened. Josefin Sans pushes the vintage mood further with a very low x-height, and Raleway is a good fit for elegant, spaced-out capitals. Type a logo or a menu heading below to compare. For packaging and menus, try Jost in uppercase with wide letter spacing, paired with Lora or Playfair Display for the descriptive text.",
    faqs: [
      {
        question: "Is Brandon Grotesque free?",
        answer:
          "No, it must be licensed from HVD Fonts. [Jost](/jost-font) is a free font with a similar geometric, vintage character.",
      },
      {
        question: "What Google font looks like Brandon Grotesque?",
        answer:
          "Jost is the closest. Josefin Sans gives a similar vintage feel with a smaller x-height and lighter strokes.",
      },
      {
        question: "What font pairs well with a Brandon Grotesque alternative?",
        answer:
          "Try Jost headings with Lora or Playfair Display. Our [font pairing tool](/font-pairing) lets you preview combinations.",
      },
    ],
  },
  {
    id: "sofia-pro",
    name: "Sofia Pro",
    slug: "sofia-pro-alternative",
    foundry: "Mostardesign",
    designer: "Olivier Gourvat",
    year: "2010s",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A geometric sans with round bowls and a clean, modern rhythm, offered in many weights with matching italics. It is used widely for tech and consumer brands and in mobile app interfaces.",
    traits: [
      "round, geometric bowls",
      "low stroke contrast",
      "even, open spacing",
      "many weights from ultra light to black",
    ],
    alternatives: [
      {
        slug: "poppins",
        match: "close",
        note: "Poppins has similar round, geometric bowls and an even rhythm; it is wider and its heavy weights look denser.",
      },
      {
        slug: "outfit",
        match: "close",
        note: "Outfit gives the same clean, geometric tone with slightly narrower letters, and works well in UI labels and headings.",
      },
      {
        slug: "urbanist",
        match: "similar-feel",
        note: "Urbanist has a more rigid, modernist build than Sofia Pro, but delivers the same crisp, neutral look in apps.",
      },
    ],
    seoTitle: "Sofia Pro Alternatives: Free Similar Fonts",
    seoDescription:
      "Find free fonts similar to Sofia Pro, such as Poppins and Outfit, rendered with your own text. Honest notes on how close each gets. Free download, no sign-up.",
    keywords: [
      "sofia pro alternative",
      "sofia pro free alternative",
      "font similar to sofia pro",
      "sofia pro google font",
      "poppins vs sofia pro",
      "free font like sofia pro",
    ],
    intro:
      "Sofia Pro is a geometric sans by Olivier Gourvat of the French foundry Mostardesign. It pairs round, almost circular bowls with even spacing and comes in a long range of weights with italics, which makes it a dependable choice for app interfaces, tech brands and product packaging. It is sold commercially, so websites and apps need a paid license. If you are looking for a free substitute, Poppins and Outfit are the closest in our library. Poppins matches the round geometry well but is wider, so it fills more space per line. Outfit is a little narrower and feels lighter in body text, which makes it the safer swap for dense layouts. Urbanist is more rigid but gives a similarly clean result. Compare all three below using your own text at a few sizes. A geometric sans like these pairs well with a high-contrast serif such as DM Serif Display for headings.",
    faqs: [
      {
        question: "Is Sofia Pro free?",
        answer:
          "No. Sofia Pro is a commercial typeface from Mostardesign. [Poppins](/poppins-font) and [Outfit](/outfit-font) are free alternatives with a similar look.",
      },
      {
        question: "What is the closest Google font to Sofia Pro?",
        answer:
          "Poppins and Outfit. Poppins is wider; Outfit is slightly narrower and calmer in paragraphs.",
      },
      {
        question: "Is Poppins free for commercial use?",
        answer:
          "Yes. Poppins is under the SIL Open Font License, which allows commercial projects, logos and embedding in apps.",
      },
    ],
  },
  {
    id: "graphik",
    name: "Graphik",
    slug: "graphik-font-alternative",
    foundry: "Commercial Type",
    designer: "Christian Schwartz",
    year: "2009",
    classification: "Grotesque sans serif",
    group: "sans",
    about:
      "A plain, modern grotesque that draws on lesser-known 20th-century sans faces rather than Helvetica. It is widely used in magazines, consultancies and tech brands that want a quiet, polished voice.",
    traits: [
      "plain, unadorned grotesque shapes",
      "slightly geometric bowls",
      "moderate x-height",
      "straight-sided capitals",
    ],
    alternatives: [
      {
        slug: "hanken-grotesk",
        match: "close",
        note: "Hanken Grotesk has a similar quiet, slightly geometric grotesque build; its curves are a touch rounder and its spacing a bit looser.",
      },
      {
        slug: "inter",
        match: "close",
        note: "Inter gives the same neutral, polished tone; its x-height is taller and its shapes more tuned for small screen sizes.",
      },
      {
        slug: "schibsted-grotesk",
        match: "similar-feel",
        note: "Schibsted Grotesk has the editorial grotesque mood but with more personality in letters like g and t.",
      },
    ],
    seoTitle: "Graphik Font Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Graphik, like Hanken Grotesk and Inter, with your own text side by side. Honest notes on each match. Free download, no sign-up.",
    keywords: [
      "graphik font alternative",
      "font similar to graphik",
      "graphik free alternative",
      "graphik google font equivalent",
      "free font like graphik",
      "graphik alternative for web",
    ],
    intro:
      "Graphik is a grotesque sans by Christian Schwartz, released by Commercial Type in 2009. Instead of following Helvetica, it looks back to plainer, less famous 20th-century sans faces, which gives it a modest, slightly geometric look. Magazines, consultancies and tech companies use it for that understated, polished voice. It is a commercial family, so you need to buy a license for web, app or print use. In our library, Hanken Grotesk is the closest free match in structure and tone, and Inter is the safest choice for interfaces thanks to its tall x-height and huge weight range. Schibsted Grotesk keeps the editorial feel but brings a bit more character. Paste a paragraph and a headline below to compare. For an editorial layout in this style, try Hanken Grotesk for headings and captions with Newsreader or Source Serif 4 for the body copy.",
    faqs: [
      {
        question: "Is Graphik free?",
        answer:
          "No. Graphik is licensed by Commercial Type. [Hanken Grotesk](/hanken-grotesk-font) and [Inter](/inter-font) are free fonts with a similar plain grotesque look.",
      },
      {
        question: "What Google font is closest to Graphik?",
        answer:
          "Hanken Grotesk is the closest in shape. Inter is a good choice if you mainly need a sans for user interfaces.",
      },
      {
        question: "How is Graphik different from Helvetica?",
        answer:
          "Graphik is less tightly spaced and has plainer, slightly geometric shapes. See our [Helvetica alternatives](/helvetica-free-alternative) to compare.",
      },
    ],
  },
  {
    id: "neue-haas-grotesk",
    name: "Neue Haas Grotesk",
    slug: "neue-haas-grotesk-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Max Miedinger; digital revival by Christian Schwartz",
    year: "1957 (digital revival 2010)",
    classification: "Neo-grotesque sans serif",
    group: "sans",
    about:
      "The original 1957 design that later became Helvetica, revived digitally with its early details restored. It has separate display and text cuts and is popular with design studios and art-world branding.",
    traits: [
      "tight, even spacing",
      "horizontal stroke endings",
      "R with a curved leg",
      "separate display and text cuts",
    ],
    alternatives: [
      {
        slug: "inter",
        match: "close",
        note: "Inter has the same neutral grotesque skeleton and a display-style tight look at large sizes; its x-height is taller and its letters more open.",
      },
      {
        slug: "roboto",
        match: "close",
        note: "Roboto echoes the closed endings and straight-sided capitals, though its lowercase is narrower and more mechanical.",
      },
      {
        slug: "instrument-sans",
        match: "similar-feel",
        note: "Instrument Sans has a crisp, contemporary grotesque mood with slightly narrower proportions and sharper detailing.",
      },
    ],
    seoTitle: "Neue Haas Grotesk Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to Neue Haas Grotesk, such as Inter and Roboto, compared side by side with your own text. Honest notes on the differences. No sign-up.",
    keywords: [
      "neue haas grotesk alternative",
      "neue haas grotesk free alternative",
      "font similar to neue haas grotesk",
      "neue haas grotesk google font",
      "neue haas grotesk vs helvetica",
      "free font like neue haas grotesk",
    ],
    intro:
      "Neue Haas Grotesk is the 1957 typeface by Max Miedinger that was renamed Helvetica a few years later. Christian Schwartz produced a digital revival that brought back details lost in later versions, with separate cuts for display and text sizes. Design studios, galleries and fashion houses like it because it feels like Helvetica, only crisper and more faithful to the original metal type. It is sold through Monotype, so a commercial license is required. In our library, Inter gets closest to the clean, even texture and works across many weights; set it tight at large sizes for a display look. Roboto keeps the closed, compact endings, and Instrument Sans gives a sharper, more contemporary version of the same mood. Type a headline in each below and compare spacing and the shape of the R and G. A grotesque like these pairs well with a quiet serif such as Newsreader for captions and long text.",
    faqs: [
      {
        question: "Is Neue Haas Grotesk the same as Helvetica?",
        answer:
          "It is the original name and design that became Helvetica; the digital revival restores early details. Free look-alikes for both are on our [Helvetica alternatives](/helvetica-free-alternative) page.",
      },
      {
        question: "Is there a free version of Neue Haas Grotesk?",
        answer:
          "No. It must be licensed from Monotype. [Inter](/inter-font) is the closest free font in our library.",
      },
      {
        question: "Which free font works for display sizes like Neue Haas Grotesk Display?",
        answer:
          "Inter in a bold or black weight with slightly tightened letter spacing gives a similar dense, poster-style look.",
      },
    ],
  },
  {
    id: "akzidenz-grotesk",
    name: "Akzidenz-Grotesk",
    slug: "akzidenz-grotesk-alternative",
    foundry: "H. Berthold AG",
    designer: "Unknown, Berthold foundry staff",
    year: "1898",
    classification: "Grotesque sans serif",
    group: "sans",
    about:
      "A late-19th-century German grotesque that became the favorite of Swiss modernist designers before Helvetica existed. Its shapes are a little irregular and warmer than later neo-grotesques.",
    traits: [
      "slightly irregular, older proportions",
      "R with a straight diagonal leg",
      "visible variation between weights",
    ],
    alternatives: [
      {
        slug: "archivo",
        match: "close",
        note: "Archivo draws on late-19th-century grotesques and shares Akzidenz's sturdy, slightly irregular build; its widths are broader and it is tuned for screens.",
      },
      {
        slug: "work-sans",
        match: "similar-feel",
        note: "Work Sans is based on early grotesques too, but has a wider, more open lowercase and a friendlier tone.",
      },
      {
        slug: "schibsted-grotesk",
        match: "similar-feel",
        note: "Schibsted Grotesk brings the newspaper-grotesque spirit with crisper modern detailing and more contrast in curves.",
      },
    ],
    seoTitle: "Akzidenz-Grotesk Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Akzidenz-Grotesk, like Archivo and Work Sans, previewed with your own text. Honest notes on what differs. Free, no sign-up.",
    keywords: [
      "akzidenz grotesk alternative",
      "akzidenz-grotesk free alternative",
      "font similar to akzidenz grotesk",
      "akzidenz grotesk google font",
      "akzidenz grotesk vs helvetica",
      "free grotesque font",
    ],
    intro:
      "Akzidenz-Grotesk was released by the Berlin foundry H. Berthold AG in 1898, and its original designer is not known. Swiss modernists in the 1950s adopted it for posters and grids before Helvetica arrived, and many still prefer it for its slightly irregular, warmer shapes, such as the straight-legged R. Digital versions are sold by Berthold, so it needs a commercial license. In our library, Archivo is the closest free match: it is inspired by late-19th-century grotesques and has the same robust structure, though it is broader and made for screens. Work Sans also takes cues from early grotesques but feels wider and friendlier. Schibsted Grotesk gives the editorial mood with more modern detail. Compare a poster headline and a short paragraph below. For a Swiss-style layout, set Archivo Bold in large sizes with tight leading, flush-left, and pair it with Archivo Regular for the body text.",
    faqs: [
      {
        question: "Is Akzidenz-Grotesk free?",
        answer:
          "No. The digital family is sold by Berthold. [Archivo](/archivo-font) is a free grotesque with a similar character.",
      },
      {
        question: "How is Akzidenz-Grotesk different from Helvetica?",
        answer:
          "Akzidenz is older and less uniform, with a straight-legged R and more variation between weights. Helvetica is more regular and tightly spaced. See our [Helvetica alternatives](/helvetica-free-alternative).",
      },
      {
        question: "What Google font is closest to Akzidenz-Grotesk?",
        answer:
          "Archivo is the closest in our library. Work Sans is a softer option with similar early-grotesque roots.",
      },
    ],
  },
  {
    id: "din",
    name: "DIN",
    slug: "din-font-alternative",
    foundry: "Commercial cuts from Monotype (FF DIN, DIN Next) and others",
    designer: "German standards committee (DIN 1451); FF DIN by Albert-Jan Pool",
    year: "1931 (standard); FF DIN 1995",
    classification: "Industrial / technical sans serif",
    group: "sans",
    about:
      "A sans based on the German industrial standard lettering used on road signs, technical drawings and number plates. Its commercial digital versions turned it into a favorite for wayfinding, data and tech branding.",
    traits: [
      "narrow, engineered proportions",
      "straight, squared-off curves",
      "flat terminals",
      "simple numerals with open 4 and 6",
    ],
    alternatives: [
      {
        slug: "barlow",
        match: "close",
        note: "Barlow is a slightly rounded, low-contrast grotesk drawn from California road signs; it shares DIN's engineered feel but has softer corners and a friendlier lowercase.",
      },
      {
        slug: "oswald",
        match: "similar-feel",
        note: "Oswald is much more condensed and works as a stand-in for DIN Condensed in headings; its letters are taller and its texture darker.",
      },
      {
        slug: "roboto",
        match: "similar-feel",
        note: "Roboto has some DIN-like squared curves and mechanical rhythm, though its proportions are more conventional.",
      },
    ],
    seoTitle: "DIN Font Alternatives: Free Similar Fonts",
    seoDescription:
      "Free fonts similar to DIN, like Barlow and Oswald, shown side by side with your own text. Honest notes on how close each gets to DIN. Free, no sign-up.",
    keywords: [
      "din font alternative",
      "din font free alternative",
      "font similar to din",
      "din google font equivalent",
      "din condensed alternative",
      "barlow vs din",
    ],
    intro:
      "DIN takes its name from Deutsches Institut für Normung, the German standards body, and its letters come from the DIN 1451 standard used on roads, railways and technical drawings from the 1930s on. The digital families designers know, such as FF DIN by Albert-Jan Pool and Linotype's DIN Next, are commercial and sold through Monotype. Their narrow, engineered shapes are a go-to for wayfinding, dashboards, sportswear and anything that should feel precise. Barlow is the closest free option in our library. It was drawn from Californian road signs and plates, so it has a similar infrastructure feel, with slightly softer corners and a friendlier lowercase. Oswald stands in for DIN Condensed in tall headings and labels, and Roboto works where you want a hint of DIN in interface text. Compare numbers and labels below, since figures are where DIN-style fonts differ most. Barlow SemiBold headings with Barlow Regular body text give a clean, technical layout.",
    faqs: [
      {
        question: "Is the DIN font free?",
        answer:
          "The DIN 1451 standard describes letter shapes, but the popular digital fonts like FF DIN and DIN Next are commercial. [Barlow](/barlow-font) is a free font with a similar engineered look.",
      },
      {
        question: "What Google font looks like DIN?",
        answer:
          "Barlow is the closest in our library. For a condensed look similar to DIN Condensed, try [Oswald](/oswald-font).",
      },
      {
        question: "Can I use Barlow on signage instead of DIN?",
        answer:
          "Yes. Barlow is under the SIL Open Font License, which allows commercial and signage use. Test it at the viewing distance first, as its shapes differ from DIN.",
      },
    ],
  },
  {
    id: "frutiger",
    name: "Frutiger",
    slug: "frutiger-font-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Adrian Frutiger",
    year: "1976",
    classification: "Humanist sans serif",
    group: "sans",
    about:
      "A humanist sans first drawn for signage at Charles de Gaulle Airport in Paris, designed to be read quickly from a distance and at an angle. It is still common in hospitals, transport systems and public information.",
    traits: [
      "open apertures on a, c, e and s",
      "slightly slanted stroke endings",
      "humanist, calligraphic proportions",
      "clear, distinct letter shapes",
    ],
    alternatives: [
      {
        slug: "source-sans-3",
        match: "close",
        note: "Source Sans 3 is a humanist sans with similar open shapes and clear forms; it is a touch narrower and lighter in color.",
      },
      {
        slug: "open-sans",
        match: "close",
        note: "Open Sans has the same open apertures and readable, neutral tone, with a slightly larger x-height and rounder curves.",
      },
      {
        slug: "hind",
        match: "similar-feel",
        note: "Hind pairs humanist construction with flat, sheared stroke endings, close to Frutiger's signage feel, and adds Devanagari support.",
      },
    ],
    seoTitle: "Frutiger Font Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Frutiger, like Source Sans 3 and Open Sans, rendered with your own text. Honest notes on the differences. Free, no sign-up.",
    keywords: [
      "frutiger font alternative",
      "frutiger free alternative",
      "font similar to frutiger",
      "frutiger google font equivalent",
      "signage font like frutiger",
      "free humanist sans",
    ],
    intro:
      "Frutiger began as the signage typeface for Charles de Gaulle Airport in Paris, designed by Adrian Frutiger and released for general use by Stempel and Linotype in 1976. Its open shapes and clear, distinct letters were made to be recognized quickly, even from a moving vehicle, which is why hospitals, transport networks and public bodies still rely on it. It is a commercial typeface from Monotype. In our library, Source Sans 3 and Open Sans are the closest free choices. Both are humanist sans fonts with open apertures and calm proportions; Source Sans 3 is slightly narrower, while Open Sans has a larger x-height that helps on screens. Hind has flat, sheared stroke endings that echo Frutiger's signage look and also covers Devanagari, useful for bilingual Hindi and English signs. Compare a sign label and a paragraph below. For forms and public notices, Source Sans 3 with Source Serif 4 makes a matched pair.",
    faqs: [
      {
        question: "Is Frutiger free?",
        answer:
          "No, it is a commercial typeface licensed by Monotype. [Source Sans 3](/source-sans-3-font) and [Open Sans](/open-sans-font) are free humanist fonts with a similar feel.",
      },
      {
        question: "What Google font is closest to Frutiger?",
        answer:
          "Source Sans 3 is the closest in our library, with Open Sans a close second for screen text.",
      },
      {
        question: "Which free Frutiger-style font supports Hindi?",
        answer:
          "[Hind](/hind-font) covers both Latin and Devanagari with a humanist, signage-friendly design.",
      },
    ],
  },
  {
    id: "univers",
    name: "Univers",
    slug: "univers-font-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Adrian Frutiger",
    year: "1957",
    classification: "Neo-grotesque sans serif",
    group: "sans",
    about:
      "A rational neo-grotesque planned as a complete system of weights and widths, identified by numbers rather than names. It is known from airline, bank and transport identities and from technical manuals.",
    traits: [
      "numbered system of weights and widths",
      "subtle stroke contrast",
      "horizontal terminals",
      "slightly squared curves",
    ],
    alternatives: [
      {
        slug: "roboto",
        match: "close",
        note: "Roboto shares Univers's rational, slightly squared shapes and comes with a broad weight range; its stroke contrast is lower and the lowercase narrower.",
      },
      {
        slug: "public-sans",
        match: "close",
        note: "Public Sans is a neutral grotesque built for government services with a sober, even tone close to Univers in body text.",
      },
      {
        slug: "inter",
        match: "similar-feel",
        note: "Inter offers the same systematic range of weights, but its taller x-height and rounder curves make it feel more like a screen face.",
      },
    ],
    seoTitle: "Univers Font Alternatives: Free Look-Alikes",
    seoDescription:
      "Free fonts similar to Univers, such as Roboto and Public Sans, previewed side by side with your own text. Honest notes on each match. Free, no sign-up.",
    keywords: [
      "univers font alternative",
      "univers free alternative",
      "font similar to univers",
      "univers google font equivalent",
      "univers vs helvetica",
      "free font like univers",
    ],
    intro:
      "Univers was designed by Adrian Frutiger and released by the French foundry Deberny & Peignot in 1957, the same year as the design that became Helvetica. Frutiger planned it as a full system from the start, numbering each weight and width so designers could combine them predictably. Its subtle stroke contrast and slightly squared curves give it a precise, engineered feel that suited airlines, banks and technical documentation. Today it is sold by Monotype and requires a commercial license. Roboto is the closest free match in our library, with similar rational shapes and plenty of weights. Public Sans is a calm, neutral grotesque that reads close to Univers in body text, and Inter offers a comparable systematic range tuned for screens. Try a heading and a block of small text below. For reports and manuals, bold Roboto headings with Public Sans for body text keep the organized Univers look.",
    faqs: [
      {
        question: "Is Univers a free font?",
        answer:
          "No. Univers is a commercial typeface from Monotype. [Roboto](/roboto-font) and [Public Sans](/public-sans-font) are free alternatives.",
      },
      {
        question: "How is Univers different from Helvetica?",
        answer:
          "Univers has slight stroke contrast and more squared curves; Helvetica is rounder and more uniform. See our [Helvetica alternatives](/helvetica-free-alternative).",
      },
      {
        question: "What Google font is closest to Univers?",
        answer: "Roboto is the closest in our library, followed by Public Sans for body text.",
      },
    ],
  },
  {
    id: "gill-sans",
    name: "Gill Sans",
    slug: "gill-sans-alternative",
    foundry: "Monotype",
    designer: "Eric Gill",
    year: "1928",
    classification: "Humanist sans serif",
    group: "sans",
    about:
      "A British humanist sans with classical Roman proportions and a distinctive lowercase, including a spectacle-shaped g. It is strongly associated with British railways, publishing and broadcasting.",
    traits: [
      "two-bowl, spectacle-shaped g",
      "classical, varied letter widths",
      "small x-height",
      "very bold weights that change shape",
    ],
    alternatives: [
      {
        slug: "cabin",
        match: "close",
        note: "Cabin is a humanist sans inspired by Edward Johnston's and Eric Gill's work, with similar classical proportions; its g is single-bowl and its x-height larger.",
      },
      {
        slug: "lato",
        match: "similar-feel",
        note: "Lato has a warm, semi-rounded humanist tone that recalls Gill Sans in headings, but its proportions are more modern and even.",
      },
      {
        slug: "tenor-sans",
        match: "similar-feel",
        note: "Tenor Sans has a refined humanist look with a hint of stroke contrast, close in mood to Gill's lighter weights, but it only has one weight.",
      },
    ],
    seoTitle: "Gill Sans Alternatives: Free Similar Fonts",
    seoDescription:
      "Compare free fonts similar to Gill Sans, like Cabin and Lato, with your own text side by side. Honest notes on what matches and what differs. No sign-up.",
    keywords: [
      "gill sans alternative",
      "gill sans free alternative",
      "font similar to gill sans",
      "gill sans google font equivalent",
      "british humanist sans font",
      "free font like gill sans",
    ],
    intro:
      "Gill Sans was designed by the sculptor and letter cutter Eric Gill and released by Monotype in 1928. It grew out of Edward Johnston's London Underground lettering, but Gill gave it classical Roman proportions and a memorable lowercase, including a two-bowl g. British railways, publishers and broadcasters used it for decades, so it still feels distinctly British. It is a Monotype typeface, and while it ships with some software, using it in your own products needs a license. Our library has no exact match. Cabin comes closest: it is a humanist sans explicitly inspired by Johnston and Gill, with similar proportions but a simpler g and taller x-height. Lato gives a comparable warm, classic tone, and Tenor Sans suits elegant single-weight headings. Type a station-style sign or a book title below to compare. Gill-style headings pair well with a traditional serif such as EB Garamond or Libre Caslon Text.",
    faqs: [
      {
        question: "Is Gill Sans free?",
        answer:
          "No. Gill Sans is owned by Monotype and needs a license for your own projects. [Cabin](/cabin-font) is a free humanist sans inspired by the same tradition.",
      },
      {
        question: "What Google font is closest to Gill Sans?",
        answer:
          "Cabin is the closest in our library. Its shapes follow the Johnston and Gill tradition, although the g and x-height differ.",
      },
      {
        question: "Does any free font have Gill Sans's double-bowl g?",
        answer:
          "None of the alternatives in our library copy it; that g is one of the clearest giveaways that a font is not Gill Sans.",
      },
    ],
  },
  {
    id: "optima",
    name: "Optima",
    slug: "optima-font-alternative",
    foundry: "Linotype (Monotype)",
    designer: "Hermann Zapf",
    year: "1958",
    classification: "Flared (glyphic) sans serif",
    group: "sans",
    about:
      "A sans serif whose strokes swell slightly at the ends, inspired by Roman inscriptions Hermann Zapf saw in Florence. It sits between a sans and a serif and is popular with cosmetics, wellness and luxury brands.",
    traits: [
      "strokes that flare at the ends",
      "visible thick-thin contrast",
      "classical Roman capital proportions",
      "no serifs",
    ],
    alternatives: [
      {
        slug: "marcellus",
        match: "similar-feel",
        note: "Marcellus has flared, inscription-inspired strokes like Optima, but they end in small serif-like wedges, so it reads more like a serif.",
      },
      {
        slug: "tenor-sans",
        match: "similar-feel",
        note: "Tenor Sans is a humanist sans with gentle contrast and elegant capitals; it lacks Optima's flared stroke endings.",
      },
      {
        slug: "raleway",
        match: "similar-feel",
        note: "Raleway gives a similar refined, upscale tone in capitals, but its strokes are monolinear and its shapes more geometric.",
      },
    ],
    seoTitle: "Optima Font Alternatives: Free Fonts",
    seoDescription:
      "Free fonts with an Optima-like feel, such as Marcellus and Tenor Sans, compared with your own text. Honest notes: no free font in our library is a close copy.",
    keywords: [
      "optima font alternative",
      "optima free alternative",
      "font similar to optima",
      "optima google font equivalent",
      "flared sans serif font free",
      "elegant font like optima",
    ],
    intro:
      "Optima was designed by Hermann Zapf after he sketched carved lettering in Florence, and it was released by the Stempel foundry in 1958. It is a sans serif, yet its strokes swell gently toward the ends and show clear thick-thin contrast, giving it the dignity of Roman capitals without serifs. Cosmetics, wellness, jewelry and memorial design all use it, and Linotype's Optima Nova is a later update. It is a commercial typeface from Monotype. To be honest, our library has no close free copy of Optima's flared sans form. Marcellus is the nearest in spirit, with flared strokes drawn from Roman inscriptions, though it reads as a serif. Tenor Sans brings the same elegance with gentle contrast, and Raleway's capitals give a similar upscale tone. Try a brand name in capitals below to see which mood fits. For a spa or beauty brand, Marcellus capitals with Lato body text is a balanced pairing.",
    faqs: [
      {
        question: "Is there a free version of Optima?",
        answer:
          "No. Optima must be licensed from Monotype, and our library has no close free copy. [Marcellus](/marcellus-font) and [Tenor Sans](/tenor-sans-font) give a similar elegant feel.",
      },
      {
        question: "What makes Optima hard to replace?",
        answer:
          "Its strokes flare at the ends without forming serifs. Few free fonts do that, so alternatives either add small serifs or drop the flare.",
      },
      {
        question: "What Google font is similar to Optima for a logo?",
        answer:
          "Marcellus in capitals is the closest in spirit. Test it next to Raleway on our [font pairing](/font-pairing) page.",
      },
    ],
  },
  {
    id: "myriad",
    name: "Myriad",
    slug: "myriad-pro-alternative",
    foundry: "Adobe",
    designer: "Robert Slimbach and Carol Twombly",
    year: "1992",
    classification: "Humanist sans serif",
    group: "sans",
    about:
      "A clean humanist sans with open shapes and a slightly narrow build, made as a versatile multiple-master family. It is familiar from Adobe software and from consumer tech marketing in the 2000s.",
    traits: [
      "open, humanist apertures",
      "slightly condensed proportions",
      "y with a straight tail",
      "light stroke contrast",
    ],
    alternatives: [
      {
        slug: "source-sans-3",
        match: "close",
        note: "Source Sans 3, also from Adobe, shares Myriad's open humanist shapes and narrowish build; its details are a little plainer and more upright.",
      },
      {
        slug: "open-sans",
        match: "close",
        note: "Open Sans is wider and rounder, but has the same open apertures and neutral, friendly tone in body text.",
      },
      {
        slug: "fira-sans",
        match: "similar-feel",
        note: "Fira Sans is a humanist sans with more pronounced, slightly quirky details, close in spirit but more noticeable in headings.",
      },
    ],
    seoTitle: "Myriad Pro Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Myriad Pro, like Source Sans 3 and Open Sans, side by side with your own text. Honest notes on what differs. Free, no sign-up.",
    keywords: [
      "myriad pro alternative",
      "myriad free alternative",
      "font similar to myriad pro",
      "myriad pro google font",
      "source sans vs myriad",
      "free font like myriad",
    ],
    intro:
      "Myriad was designed by Robert Slimbach and Carol Twombly at Adobe and released in 1992. It is a humanist sans with open shapes, slight stroke contrast and a narrowish build, which makes it efficient in long documents and tidy in packaging and signage. It has been bundled with Adobe software and used heavily in consumer tech marketing, so many people have it installed, but using it on a website or embedding it in an app still depends on your Adobe license. Source Sans 3 is the natural free alternative: Adobe released it as open source, and its open, humanist structure is very close to Myriad in body text, with slightly plainer details. Open Sans is a little wider and rounder, and Fira Sans adds more character. Paste a paragraph below to compare color and width. Source Sans 3 pairs naturally with its sibling Source Serif 4, giving you a matched sans and serif for reports and manuals.",
    faqs: [
      {
        question: "Is Myriad Pro free to use?",
        answer:
          "Myriad is an Adobe typeface; whether you can use it depends on your Adobe license or subscription. [Source Sans 3](/source-sans-3-font) is fully free under the SIL Open Font License.",
      },
      {
        question: "Is Source Sans the open source Myriad?",
        answer:
          "No. Source Sans 3 is a separate Adobe design by Paul D. Hunt. It has a similar humanist feel, but it is not Myriad.",
      },
      {
        question: "What is the closest Google font to Myriad?",
        answer: "Source Sans 3 is the closest, followed by Open Sans.",
      },
    ],
  },
  {
    id: "segoe-ui",
    name: "Segoe UI",
    slug: "segoe-ui-alternative",
    foundry: "Microsoft",
    designer: "Steve Matteson (Segoe family)",
    year: "2000s",
    classification: "Humanist sans serif",
    group: "sans",
    about:
      "Microsoft's interface typeface for Windows and Office, a humanist sans with open shapes and good readability at small sizes. It is licensed with Microsoft products and cannot be redistributed or self-hosted freely.",
    traits: [
      "open, humanist apertures",
      "even, low stroke contrast",
      "moderate x-height",
      "clean, slightly narrow proportions",
    ],
    alternatives: [
      {
        slug: "open-sans",
        match: "close",
        note: "Open Sans, drawn by the same designer, has very similar open humanist shapes; it is a bit wider with a larger x-height.",
      },
      {
        slug: "source-sans-3",
        match: "close",
        note: "Source Sans 3 matches the clear, slightly narrow humanist build and works well in dense interfaces.",
      },
      {
        slug: "lato",
        match: "similar-feel",
        note: "Lato is rounder and warmer, giving a comparable friendly UI tone with more character in headings.",
      },
    ],
    seoTitle: "Segoe UI Alternatives: Free Similar Fonts",
    seoDescription:
      "Find free fonts similar to Segoe UI, such as Open Sans and Source Sans 3, rendered with your own text. Honest notes on each match. Free download, no sign-up.",
    keywords: [
      "segoe ui alternative",
      "segoe ui free alternative",
      "font similar to segoe ui",
      "segoe ui google font",
      "segoe ui alternative for mac",
      "segoe ui web font alternative",
    ],
    intro:
      "Segoe UI is the interface typeface Microsoft has used across Windows and Office since the mid-2000s. It belongs to the Segoe family designed by Steve Matteson, and its open humanist shapes keep menus and dialog boxes readable at small sizes. Because it ships with Windows, CSS often lists it in system font stacks, but the license covers use on Microsoft products, not hosting the font on your own site or bundling it in an app. If you need something that looks the same on every device, Open Sans is the closest free option in our library. Steve Matteson drew it too, so the family resemblance is strong, though it is a bit wider. Source Sans 3 matches Segoe's slightly narrow, efficient build, and Lato is a warmer alternative. Compare a menu label and a paragraph below. For a Windows-like interface on the web, Open Sans at 14 to 16 pixels with a medium weight for buttons gets very close in feel.",
    faqs: [
      {
        question: "Can I use Segoe UI on my website?",
        answer:
          "You can list it in a font stack so Windows users see their installed copy, but you can't self-host or redistribute it. Use [Open Sans](/open-sans-font) as a free fallback that looks similar.",
      },
      {
        question: "What Google font is closest to Segoe UI?",
        answer:
          "Open Sans, which was drawn by the same designer. Source Sans 3 is another close option.",
      },
      {
        question: "Is Open Sans the same as Segoe UI?",
        answer:
          "No. They share a designer and humanist style, but Open Sans is a separate typeface with wider letters and a larger x-height.",
      },
    ],
  },
  {
    id: "sf-pro",
    name: "SF Pro",
    slug: "sf-pro-alternative",
    foundry: "Apple",
    designer: "Apple design team",
    year: "2015",
    classification: "Neo-grotesque sans serif",
    group: "sans",
    about:
      "Apple's San Francisco system typeface for iPhone, iPad and Mac, with separate optical cuts for text and display sizes. Apple licenses it only for designing and building interfaces for Apple platforms.",
    traits: [
      "neutral grotesque shapes",
      "separate text and display optical sizes",
      "tall x-height",
      "slightly rounded, squarish curves",
    ],
    alternatives: [
      {
        slug: "inter",
        match: "close",
        note: "Inter is the usual stand-in for SF Pro: similar neutral grotesque shapes and tall x-height; its spacing is a little wider and some letters, like the t and f, are simpler.",
      },
      {
        slug: "roboto",
        match: "close",
        note: "Roboto, Android's system font, has the same functional tone with narrower, more mechanical letters.",
      },
      {
        slug: "geist",
        match: "similar-feel",
        note: "Geist has a crisp, modern grotesque look suited to developer tools, with more geometric bowls than SF Pro.",
      },
    ],
    seoTitle: "SF Pro Alternatives: Free Fonts for Web Apps",
    seoDescription:
      "Compare free fonts similar to Apple's SF Pro, like Inter and Roboto, with your own text side by side. Honest notes on what differs. Free download, no sign-up.",
    keywords: [
      "sf pro alternative",
      "san francisco font alternative",
      "font similar to sf pro",
      "sf pro google font equivalent",
      "apple system font alternative",
      "inter vs sf pro",
    ],
    intro:
      "SF Pro is part of San Francisco, the system typeface Apple introduced in 2015 and now uses across iPhone, iPad and Mac. It has neutral grotesque shapes, a tall x-height and separate text and display cuts that adjust spacing and detail for each size. Apple lets developers download it, but the license is limited to designing and building interfaces for Apple platforms, so you can't use it for a website served to everyone, an Android app or a printed brand. In web CSS, the system-ui keyword shows it to Apple users only. Inter is the closest free option in our library and is widely used as an SF Pro stand-in for cross-platform designs; its spacing is a little wider and some letters are simpler. Roboto gives an Android-native feel, and Geist suits developer tools. Compare interface text below. For a native-looking web app, set Inter at 15 to 17 pixels with slightly tighter tracking for headings.",
    faqs: [
      {
        question: "Can I use SF Pro on my website?",
        answer:
          "Apple's license only covers interfaces for Apple platforms. You can use the system-ui font stack so Apple devices show their own copy, but for everyone else use a free font like [Inter](/inter-font).",
      },
      {
        question: "What Google font is closest to SF Pro?",
        answer:
          "Inter is the closest in our library. Roboto is a good option if you want an Android-like look.",
      },
      {
        question: "Is Inter the same as San Francisco?",
        answer:
          "No. Inter is an independent open source typeface by Rasmus Andersson. It has a similar neutral style but different spacing and details.",
      },
    ],
  },
  {
    id: "product-sans",
    name: "Product Sans",
    slug: "product-sans-alternative",
    foundry: "Google (in-house, not sold)",
    designer: "Google design team",
    year: "2015",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "Google's geometric brand typeface, introduced with its 2015 logo redesign. It is proprietary and used for Google's own branding; it is not offered for public licensing.",
    traits: [
      "simple, geometric shapes",
      "round bowls",
      "low stroke contrast",
      "friendly, open spacing",
    ],
    alternatives: [
      {
        slug: "outfit",
        match: "close",
        note: "Outfit has similar simple, round geometric shapes and a clean, friendly tone; details like the t and the joins differ.",
      },
      {
        slug: "poppins",
        match: "similar-feel",
        note: "Poppins is wider and heavier in text but gives the same round, approachable brand look.",
      },
      {
        slug: "dm-sans",
        match: "similar-feel",
        note: "DM Sans is more compact and works better in paragraphs, keeping a similar low-contrast geometric feel.",
      },
    ],
    seoTitle: "Product Sans Alternatives: Free Similar Fonts",
    seoDescription:
      "Product Sans is Google's private brand font. Compare free look-alikes such as Outfit and Poppins with your own text, with honest notes. Free, no sign-up.",
    keywords: [
      "product sans alternative",
      "google product sans alternative",
      "font similar to product sans",
      "google logo font alternative",
      "product sans free alternative",
      "google brand font",
    ],
    intro:
      "Product Sans is the geometric typeface Google introduced with its 2015 logo redesign. It has simple, round shapes and even strokes, designed to look friendly on everything from phones to billboards. Unlike Roboto or other Google-backed fonts, Product Sans is a private brand asset: Google does not sell or publicly license it, and copies found on download sites are not authorized. If you want that clean, round look for your own project, use an openly licensed font instead. Outfit is the closest free option in our library, with simple geometric shapes and a similar friendly tone, though details like the t differ. Poppins is wider and gives the same approachable brand look in headings, and DM Sans is better for long paragraphs. Try a short app name below to compare. Keep in mind that copying another company's brand style too closely can confuse people, so treat these fonts as a starting point and make the rest of your identity your own.",
    faqs: [
      {
        question: "Can I download Product Sans?",
        answer:
          "Product Sans is Google's proprietary brand typeface and is not licensed for public use. Use a free font such as [Outfit](/outfit-font) instead.",
      },
      {
        question: "What Google font looks like Product Sans?",
        answer:
          "Outfit is the closest in our library. Poppins and DM Sans give a similar round, geometric feel.",
      },
      {
        question: "Is Product Sans the same as Roboto?",
        answer:
          "No. Roboto is a neo-grotesque with squarer curves; Product Sans is geometric and rounder. See [Roboto](/roboto-font) to compare.",
      },
    ],
  },
  {
    id: "gt-walsheim",
    name: "GT Walsheim",
    slug: "gt-walsheim-alternative",
    foundry: "Grilli Type",
    designer: "Noël Leu",
    year: "2010",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A geometric sans inspired by Swiss poster lettering of the 1930s, with round shapes and a few playful details. It became a common choice for tech startups, apps and friendly product branding.",
    traits: [
      "round, geometric bowls",
      "a few playful letter details",
      "compact, friendly spacing",
    ],
    alternatives: [
      {
        slug: "outfit",
        match: "close",
        note: "Outfit shares the round, compact geometric look; it is more uniform and lacks GT Walsheim's quirky details.",
      },
      {
        slug: "urbanist",
        match: "similar-feel",
        note: "Urbanist has the same modernist geometry with a cooler, more rigid build and narrower letters.",
      },
      {
        slug: "poppins",
        match: "similar-feel",
        note: "Poppins is wider and more strictly geometric, with the same friendly, rounded tone in headings.",
      },
    ],
    seoTitle: "GT Walsheim Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to GT Walsheim, like Outfit and Urbanist, with your own text side by side. Honest notes on what matches. Free download, no sign-up.",
    keywords: [
      "gt walsheim alternative",
      "gt walsheim free alternative",
      "font similar to gt walsheim",
      "gt walsheim google font",
      "free font like gt walsheim",
      "outfit vs gt walsheim",
    ],
    intro:
      "GT Walsheim was designed by Noël Leu and released by the Swiss foundry Grilli Type in 2010. It takes cues from hand-lettered Swiss posters of the 1930s, so its geometric shapes come with small playful details and a compact, friendly rhythm. Tech startups and app makers adopted it widely in the 2010s because it feels modern without being cold. It is a commercial typeface, licensed only through Grilli Type. Outfit is the closest free option in our library, matching the round, compact geometry well, though it is more uniform and misses Walsheim's quirks. Urbanist is cooler and narrower, while Poppins is wider but has the same approachable mood. Type your product name and a short sentence below to see which keeps the character you want. For a startup landing page, try Outfit for headlines and buttons, with Inter or DM Sans for smaller interface text.",
    faqs: [
      {
        question: "Is GT Walsheim free?",
        answer:
          "No. GT Walsheim is licensed by Grilli Type, though the foundry offers trial fonts for testing. [Outfit](/outfit-font) is a free alternative.",
      },
      {
        question: "What Google font is closest to GT Walsheim?",
        answer: "Outfit is the closest in our library. Urbanist and Poppins give a similar geometric feel.",
      },
      {
        question: "How is GT Walsheim different from Circular?",
        answer:
          "Both are friendly geometric sans faces, but GT Walsheim has more poster-like quirks. See our [Circular alternatives](/circular-font-alternative).",
      },
    ],
  },
  {
    id: "aeonik",
    name: "Aeonik",
    slug: "aeonik-font-alternative",
    foundry: "CoType Foundry",
    designer: "CoType Foundry",
    year: "2010s",
    classification: "Neo-grotesque sans serif with geometric touches",
    group: "sans",
    about:
      "A clean modern sans that blends neo-grotesque structure with geometric shapes, popular with fintech, crypto and design studios. It is sold in many weights with a monospaced companion.",
    traits: [
      "rounded-square bowls",
      "neutral grotesque structure",
      "tight, crisp spacing",
      "wide weight range",
    ],
    alternatives: [
      {
        slug: "manrope",
        match: "close",
        note: "Manrope has a similar blend of grotesque structure and geometric curves; its letters are slightly wider and more open.",
      },
      {
        slug: "sora",
        match: "similar-feel",
        note: "Sora is wider and more geometric, giving the same tech-forward mood with a stronger presence in headings.",
      },
      {
        slug: "dm-sans",
        match: "similar-feel",
        note: "DM Sans is softer and more compact, a good choice if you want Aeonik's clean tone in long text.",
      },
    ],
    seoTitle: "Aeonik Font Alternatives: Free Look-Alikes",
    seoDescription:
      "Free fonts similar to Aeonik, such as Manrope and Sora, compared side by side with your own text. Honest notes on how close each gets. Free, no sign-up.",
    keywords: [
      "aeonik font alternative",
      "aeonik free alternative",
      "font similar to aeonik",
      "aeonik google font",
      "free font like aeonik",
      "manrope vs aeonik",
    ],
    intro:
      "Aeonik is a contemporary sans from CoType Foundry that mixes neo-grotesque structure with geometric, slightly squared curves. Its crisp spacing and wide weight range made it a frequent pick for fintech apps, crypto projects and design studio websites in recent years. It is a commercial family, so web and app use needs a license from the foundry. In our library, Manrope is the closest free match: it has a similar blend of grotesque and geometric shapes, with slightly wider, more open letters. Sora is wider and more geometric, which suits bold hero headings, while DM Sans is softer and comfortable in paragraphs. Compare a large headline and a few numbers below, since figures and the shape of round letters are where these fonts differ most. For a fintech-style interface, set Manrope SemiBold for headings and figures and pair it with JetBrains Mono or Geist Mono for code or account numbers.",
    faqs: [
      {
        question: "Is Aeonik free?",
        answer:
          "No. Aeonik is a commercial typeface from CoType Foundry. [Manrope](/manrope-font) is a free font with a similar modern look.",
      },
      {
        question: "What Google font is similar to Aeonik?",
        answer: "Manrope is the closest in our library, with Sora and DM Sans as alternatives.",
      },
      {
        question: "Can I use Manrope commercially?",
        answer:
          "Yes. Manrope is under the SIL Open Font License, which allows commercial use in apps, websites and print.",
      },
    ],
  },
  {
    id: "apercu",
    name: "Apercu",
    slug: "apercu-font-alternative",
    foundry: "Colophon Foundry",
    designer: "Colophon Foundry (Anthony Sheret and Edd Harrington)",
    year: "2010",
    classification: "Grotesque-geometric hybrid sans serif",
    group: "sans",
    about:
      "A sans that mixes grotesque, geometric and humanist traits for a slightly quirky but neutral look. It is used by many design studios, museums and tech companies.",
    traits: [
      "mix of geometric and grotesque shapes",
      "slightly quirky details",
      "low stroke contrast",
      "moderate x-height",
    ],
    alternatives: [
      {
        slug: "karla",
        match: "close",
        note: "Karla is a grotesque with similar quirky character and compact spacing; its letters are a little narrower and its x-height taller.",
      },
      {
        slug: "work-sans",
        match: "similar-feel",
        note: "Work Sans has early-grotesque roots and an open, friendly tone close to Apercu's mood, but wider proportions.",
      },
      {
        slug: "dm-sans",
        match: "similar-feel",
        note: "DM Sans is more geometric and even, giving Apercu's clean feel with less personality.",
      },
    ],
    seoTitle: "Apercu Font Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Apercu, like Karla and Work Sans, previewed with your own text. Honest notes on each match and what differs. No sign-up needed.",
    keywords: [
      "apercu font alternative",
      "apercu free alternative",
      "font similar to apercu",
      "apercu google font",
      "free font like apercu",
      "karla vs apercu",
    ],
    intro:
      "Apercu was released by the London-based Colophon Foundry in 2010. It deliberately mixes traits from grotesque, geometric and humanist sans faces, so it looks neutral at a glance but has small quirks up close. That balance made it popular with design studios, museums, publishers and tech companies that want to look considered rather than corporate. It is a commercial typeface, so you need a license from Colophon. Our library has no exact copy, but Karla comes closest in character: a grotesque with a few quirky letters and compact spacing. Work Sans brings similar early-grotesque roots with wider proportions, and DM Sans gives the same clean tone with fewer quirks. Compare a short heading and a paragraph below, paying attention to the a, g and t, where these fonts differ most. Karla for interface text with Space Mono for small labels gives a studio-style look in the same spirit.",
    faqs: [
      {
        question: "Is Apercu free?",
        answer:
          "No, Apercu must be licensed from Colophon Foundry. [Karla](/karla-font) is a free sans with a similar quirky-neutral character.",
      },
      {
        question: "What Google font is closest to Apercu?",
        answer: "Karla is the closest in our library. Work Sans and DM Sans are good second choices.",
      },
      {
        question: "Is Karla good for body text?",
        answer:
          "Yes. Karla is readable at text sizes and comes in a range of weights with italics, so it works for both interfaces and articles.",
      },
    ],
  },
  {
    id: "century-gothic",
    name: "Century Gothic",
    slug: "century-gothic-alternative",
    foundry: "Monotype",
    designer: "Monotype design staff, based on Sol Hess's Twentieth Century",
    year: "1991",
    classification: "Geometric sans serif",
    group: "sans",
    about:
      "A wide geometric sans with very round letters and a large x-height, based on the earlier Twentieth Century design. It is bundled with Microsoft Office, so it appears in countless presentations, flyers and school materials.",
    traits: [
      "very wide, circular O",
      "single-storey a",
      "large x-height",
      "short descenders",
    ],
    alternatives: [
      {
        slug: "questrial",
        match: "close",
        note: "Questrial has the same full-circle curves and clean, wide geometry; its letters are a little narrower and it comes in one weight.",
      },
      {
        slug: "didact-gothic",
        match: "close",
        note: "Didact Gothic uses simple school-style letterforms, including a single-storey a, close to Century Gothic's look; it is lighter and has one weight.",
      },
      {
        slug: "poppins",
        match: "similar-feel",
        note: "Poppins gives a similar round, geometric feel with many weights, but uses a double-storey a and has a slightly tighter build.",
      },
    ],
    seoTitle: "Century Gothic Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to Century Gothic, like Questrial and Didact Gothic, compared side by side with your own text. Honest notes on the differences. No sign-up.",
    keywords: [
      "century gothic alternative",
      "century gothic free alternative",
      "font similar to century gothic",
      "century gothic google font",
      "century gothic alternative for web",
      "questrial vs century gothic",
    ],
    intro:
      "Century Gothic is a geometric sans released by Monotype in 1991, based on Sol Hess's earlier Twentieth Century design. It has very round, wide letters, a single-storey a and a large x-height, giving it a clear, airy look. Because it ships with Microsoft Office, it turns up in school worksheets, presentations and small-business flyers everywhere. That bundle license does not cover hosting it on a website or embedding it in an app, which needs a license from Monotype. In our library, Questrial and Didact Gothic are the closest free options. Questrial shares the full-circle curves and clean geometry, while Didact Gothic uses simple school-style letterforms; both come in a single weight. Poppins is the pick when you need bold and light styles too, though it has a double-storey a. Compare your text below. For a clean presentation, use Poppins SemiBold for titles and Questrial for body text.",
    faqs: [
      {
        question: "Is Century Gothic free?",
        answer:
          "It comes with Microsoft Office, but that license doesn't cover web or app use. [Questrial](/questrial-font) is a free alternative you can use anywhere.",
      },
      {
        question: "What Google font is closest to Century Gothic?",
        answer:
          "Questrial and Didact Gothic. For more weights, use Poppins, which is close in feel but not in every letter.",
      },
      {
        question: "Is Century Gothic the same as Futura?",
        answer:
          "No. Century Gothic has a much larger x-height and wider letters. See our [Futura alternatives](/font-similar-to-futura).",
      },
    ],
  },
  {
    id: "eurostile",
    name: "Eurostile",
    slug: "eurostile-font-alternative",
    foundry: "Nebiolo (original); Linotype/Monotype (digital)",
    designer: "Aldo Novarese",
    year: "1962",
    classification: "Square (technical) sans serif",
    group: "display",
    about:
      "A squarish sans with rounded-rectangle bowls that evokes 1960s technology, cars and science fiction. It is widely used on electronics, automotive branding and film titles.",
    traits: [
      "rounded-rectangle O and bowls",
      "wide extended styles",
      "flat, horizontal strokes",
      "technical, futuristic feel",
    ],
    alternatives: [
      {
        slug: "unbounded",
        match: "similar-feel",
        note: "Unbounded is wide and geometric with a futuristic tone; its bowls are rounder than Eurostile's squared shapes.",
      },
      {
        slug: "rubik-mono-one",
        match: "similar-feel",
        note: "Rubik Mono One has rounded-square letters close to Eurostile's bowls, but it is monospaced, all caps and very heavy.",
      },
      {
        slug: "space-grotesk",
        match: "similar-feel",
        note: "Space Grotesk brings a technical, slightly retro-futuristic feel in text, though its shapes are not squared.",
      },
    ],
    seoTitle: "Eurostile Font Alternatives: Free Fonts",
    seoDescription:
      "Free fonts with a Eurostile-like feel, such as Unbounded and Rubik Mono One, previewed with your text. Honest notes: none here is a close copy. No sign-up.",
    keywords: [
      "eurostile font alternative",
      "eurostile free alternative",
      "font similar to eurostile",
      "eurostile google font",
      "futuristic square font free",
      "eurostile extended alternative",
    ],
    intro:
      "Eurostile was designed by Aldo Novarese for the Italian foundry Nebiolo in 1962. Its letters are built on rounded rectangles rather than circles, which gives it a technical, space-age feel that still shows up on cars, hi-fi equipment, games and science-fiction titles. The wide extended styles are especially recognisable. Digital versions are sold by Monotype, so it needs a commercial license. To be upfront: our library does not have a close free copy of Eurostile's squared shapes. Unbounded gives a similar wide, futuristic presence with rounder bowls. Rubik Mono One has rounded-square letters close to Eurostile's but is heavy, all caps and monospaced, so it is best for short logos. Space Grotesk adds a technical flavor to longer text. Type a product name in capitals below and compare. For a tech or automotive look, set Unbounded in capitals with wide tracking, and use Space Grotesk or Inter for supporting text.",
    faqs: [
      {
        question: "Is there a free version of Eurostile?",
        answer:
          "No. Eurostile is a commercial typeface, and our library has no close free copy. [Unbounded](/unbounded-font) and [Rubik Mono One](/rubik-mono-one-font) give a similar futuristic feel.",
      },
      {
        question: "What Google font looks like Eurostile Extended?",
        answer:
          "Unbounded is the nearest in width and mood in our library, though its letters are rounder rather than squared.",
      },
      {
        question: "Can I use Unbounded for a logo?",
        answer:
          "Yes. Unbounded is under the SIL Open Font License, which allows use in logos and commercial work.",
      },
    ],
  },
  {
    id: "adobe-garamond",
    name: "Adobe Garamond",
    slug: "adobe-garamond-alternative",
    foundry: "Adobe",
    designer: "Robert Slimbach",
    year: "1989",
    classification: "Old-style (Garalde) serif",
    group: "serif",
    about:
      "Robert Slimbach's interpretation of Claude Garamond's 16th-century roman and Robert Granjon's italic. It is a classic for book typesetting, academic publishing and literary design.",
    traits: [
      "small x-height with long ascenders",
      "angled stress in the round letters",
      "small, tilted eye on the e",
      "elegant, calligraphic italic",
    ],
    alternatives: [
      {
        slug: "eb-garamond",
        match: "close",
        note: "EB Garamond is a free revival of Garamond's types with the same old-style structure; it follows a different historical source, so letters like a and g differ slightly.",
      },
      {
        slug: "cormorant-garamond",
        match: "close",
        note: "Cormorant Garamond has the Garamond look with sharper, higher-contrast details, best at display sizes rather than in small book text.",
      },
      {
        slug: "crimson-pro",
        match: "similar-feel",
        note: "Crimson Pro is a Garamond-inspired book face with a larger x-height, which reads more comfortably on screens.",
      },
    ],
    seoTitle: "Adobe Garamond Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Adobe Garamond, like EB Garamond and Cormorant Garamond, with your own text. Honest notes on each match. Free, no sign-up.",
    keywords: [
      "adobe garamond alternative",
      "garamond free alternative",
      "font similar to garamond",
      "garamond google font",
      "eb garamond vs adobe garamond",
      "free garamond font",
    ],
    intro:
      "Adobe Garamond was designed by Robert Slimbach and released in 1989, based on the 16th-century types of Claude Garamond and the italics of Robert Granjon. Its small x-height, long ascenders and gentle angled stress give book pages a calm, literary texture, which is why publishers and universities have used it for decades. Adobe Garamond Pro is licensed through Adobe. The good news is that Garamond-style type has strong free revivals. EB Garamond, started by Georg Duffner, is the closest in our library for books, essays and long reading; it follows a different historical specimen, so some letters are not identical. Cormorant Garamond is sharper and higher in contrast, made for titles and large text. Crimson Pro has a larger x-height, which helps on screens. Set a paragraph below at book size to compare. For a classic look, pair EB Garamond with a quiet sans such as Lato or Source Sans 3 for captions.",
    faqs: [
      {
        question: "Is Garamond free?",
        answer:
          "Claude Garamond's original types are centuries old, but each digital version has its own license. Adobe Garamond is commercial, while [EB Garamond](/eb-garamond-font) is free under the SIL Open Font License.",
      },
      {
        question: "Is EB Garamond the same as Adobe Garamond?",
        answer:
          "No. Both revive Garamond's types but use different historical sources and drawing choices, so letter details and spacing differ.",
      },
      {
        question: "Which free Garamond is best for a book?",
        answer:
          "EB Garamond for body text. Use [Cormorant Garamond](/cormorant-garamond-font) only for titles and large headings.",
      },
    ],
  },
  {
    id: "baskerville",
    name: "Baskerville (commercial cuts)",
    slug: "baskerville-font-alternative",
    foundry: "Various; e.g. Monotype Baskerville, ITC New Baskerville",
    designer: "John Baskerville (original types)",
    year: "c. 1750s",
    classification: "Transitional serif",
    group: "serif",
    about:
      "A transitional serif from 18th-century Birmingham with sharper contrast and more vertical stress than earlier old-style faces. Modern commercial revivals are used for books, academic work and refined branding.",
    traits: [
      "vertical stress in round letters",
      "crisp, bracketed serifs",
      "Q with a long, flowing tail",
      "g with an open lower loop",
      "moderate-to-high contrast",
    ],
    alternatives: [
      {
        slug: "libre-baskerville",
        match: "close",
        note: "Libre Baskerville follows Baskerville's transitional shapes but is wider with a taller x-height, tuned for screen body text.",
      },
      {
        slug: "crimson-pro",
        match: "similar-feel",
        note: "Crimson Pro has a similar bookish elegance but older, Garamond-like proportions and less contrast.",
      },
      {
        slug: "source-serif-4",
        match: "similar-feel",
        note: "Source Serif 4 is a transitional-style serif with sturdier serifs and a more modern, practical look.",
      },
    ],
    seoTitle: "Baskerville Font Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to commercial Baskerville cuts, like Libre Baskerville, compared side by side with your own text. Honest notes on what differs. No sign-up.",
    keywords: [
      "baskerville font alternative",
      "baskerville free alternative",
      "font similar to baskerville",
      "baskerville google font",
      "libre baskerville vs baskerville",
      "free baskerville font",
    ],
    intro:
      "Baskerville goes back to the types John Baskerville made in Birmingham around the 1750s. Compared with older faces, it has sharper contrast, more vertical stress and crisp serifs, so it sits between old-style and modern type. Many publishers know it through 20th-century revivals such as Monotype Baskerville and ITC New Baskerville, which are commercial and require a license from their foundries. If you want the look for free, Libre Baskerville is the closest match in our library. It is drawn for screen reading, so it is wider and has a taller x-height than print Baskervilles, which makes paragraphs look larger. Crimson Pro is a softer book face with older proportions, and Source Serif 4 gives a sturdier, more modern take. Try a book title and a paragraph below. Baskerville-style text pairs well with a clean sans; Libre Baskerville with Montserrat or Lato for headings is a common, reliable combination.",
    faqs: [
      {
        question: "Is Baskerville free?",
        answer:
          "John Baskerville's designs are old, but each modern digital cut has its own license, and most popular ones are commercial. [Libre Baskerville](/libre-baskerville-font) is free under the SIL Open Font License.",
      },
      {
        question: "Is Libre Baskerville good for print?",
        answer:
          "It works, but it was optimized for screen text, so it looks wider and larger than print cuts. Try setting it a point smaller than you would a print Baskerville.",
      },
      {
        question: "What is the difference between Baskerville and Garamond?",
        answer:
          "Baskerville has more contrast and vertical stress; Garamond is older, softer and angled. See our [Garamond alternatives](/adobe-garamond-alternative).",
      },
    ],
  },
  {
    id: "didot",
    name: "Didot",
    slug: "didot-font-alternative",
    foundry: "Various; e.g. Linotype Didot (Monotype), HFJ Didot (Hoefler&Co)",
    designer: "Firmin Didot (original types); Linotype Didot by Adrian Frutiger",
    year: "1780s–1800s",
    classification: "Didone (modern) serif",
    group: "serif",
    about:
      "A French Didone with extreme contrast between hairlines and thick stems, flat hairline serifs and vertical stress. It is the classic fashion-magazine typeface, seen on covers, perfume and luxury branding.",
    traits: [
      "extreme thick-thin contrast",
      "flat, unbracketed hairline serifs",
      "vertical stress",
      "ball terminals on a, c and r",
    ],
    alternatives: [
      {
        slug: "playfair-display",
        match: "close",
        note: "Playfair Display has high contrast and ball terminals in the Didone spirit; its x-height is larger and its hairlines a bit sturdier, so it holds up better on screens.",
      },
      {
        slug: "bodoni-moda",
        match: "close",
        note: "Bodoni Moda is a Bodoni revival, Didot's Italian cousin, with similar extreme contrast; the shapes are slightly more robust and less condensed.",
      },
      {
        slug: "prata",
        match: "similar-feel",
        note: "Prata is a Didone-inspired display face with chunky ball terminals; it gives the fashion mood but is wider and has one weight.",
      },
    ],
    seoTitle: "Didot Font Alternatives: Free Fashion Serifs",
    seoDescription:
      "Compare free fonts similar to Didot, like Playfair Display and Bodoni Moda, with your own text side by side. Honest notes on each match. Free, no sign-up.",
    keywords: [
      "didot font alternative",
      "didot free alternative",
      "font similar to didot",
      "didot google font",
      "fashion magazine font free",
      "playfair display vs didot",
    ],
    intro:
      "Didot comes from the Didot family of Parisian printers and punchcutters, especially Firmin Didot, whose types from the late 1700s and early 1800s pushed contrast to the extreme: hairline serifs, thick vertical stems and crisp ball terminals. It became the signature look of fashion magazines, perfume bottles and luxury labels. The versions designers use today, like Linotype Didot by Adrian Frutiger or HFJ Didot, are commercial and need a license. Playfair Display is the closest free option in our library for headlines: it has the Didone contrast and ball terminals with a larger x-height and sturdier hairlines, which look better on screens. Bodoni Moda offers Didot's Italian cousin in several weights. Prata is wider and chunkier but sets a similar fashion mood. Type a magazine cover line below and compare. Use these fonts at large sizes, and pair them with a clean sans like Jost or Montserrat for text.",
    faqs: [
      {
        question: "Is Didot free?",
        answer:
          "The original types are historic, but modern digital Didot fonts are commercial. [Playfair Display](/playfair-display-font) is a free Didone-style alternative.",
      },
      {
        question: "What Google font looks like the Vogue font?",
        answer:
          "Magazine mastheads are usually custom Didone lettering. Playfair Display and Bodoni Moda give a similar high-contrast fashion look.",
      },
      {
        question: "What is the difference between Didot and Bodoni?",
        answer:
          "Both are Didones. Didot is usually lighter and more delicate, while Bodoni is a little sturdier. See our [Bodoni alternatives](/bodoni-font-alternative).",
      },
    ],
  },
  {
    id: "bodoni",
    name: "Bodoni (commercial cuts)",
    slug: "bodoni-font-alternative",
    foundry: "Various; e.g. ITC Bodoni, Bauer Bodoni, Linotype Bodoni",
    designer: "Giambattista Bodoni (original types)",
    year: "c. 1790s",
    classification: "Didone (modern) serif",
    group: "serif",
    about:
      "An Italian Didone with strong thick-thin contrast, vertical stress and thin flat serifs, based on the types of Giambattista Bodoni in Parma. Its commercial revivals appear on book covers, posters and luxury brands.",
    traits: [
      "strong thick-thin contrast",
      "flat hairline serifs",
      "vertical stress",
      "ball terminals",
      "wide range of revivals with different moods",
    ],
    alternatives: [
      {
        slug: "bodoni-moda",
        match: "very-close",
        note: "Bodoni Moda is a direct Bodoni revival, so the structure, contrast and serifs match; it will differ in detail from any one commercial cut.",
      },
      {
        slug: "playfair-display",
        match: "close",
        note: "Playfair Display shares the Didone contrast and ball terminals, with a larger x-height and sturdier hairlines than most Bodonis.",
      },
      {
        slug: "abril-fatface",
        match: "similar-feel",
        note: "Abril Fatface is a heavy Didone-style display face, close to the bold poster Bodonis but too heavy for text.",
      },
    ],
    seoTitle: "Bodoni Font Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to commercial Bodoni cuts, like Bodoni Moda and Playfair Display, compared with your own text. Honest notes on each match. No sign-up.",
    keywords: [
      "bodoni font alternative",
      "bodoni free alternative",
      "font similar to bodoni",
      "bodoni google font",
      "free bodoni font",
      "bodoni moda vs bodoni",
    ],
    intro:
      "Bodoni refers to the types Giambattista Bodoni cut in Parma toward the end of the 18th century, and to the many revivals made since. Strong contrast, vertical stress and thin flat serifs make it feel formal and glamorous, so it shows up on book covers, posters, opera programs and luxury packaging. Well-known commercial versions such as ITC Bodoni, Bauer Bodoni and Linotype Bodoni each need a license from their owners. Here the free options are strong. Bodoni Moda by Owen Earl is a full Bodoni revival with six weights and italics, so most readers would not notice the difference from a commercial cut, though details vary between any two Bodonis. Playfair Display is a related Didone that is easier to read on screens, and Abril Fatface handles heavy poster headlines. Compare a title in each below. For an editorial layout, use Bodoni Moda for headings and pull quotes, with Source Serif 4 or a clean sans for body text.",
    faqs: [
      {
        question: "Is Bodoni free?",
        answer:
          "Bodoni's original types are historic, but commercial revivals like ITC Bodoni are paid. [Bodoni Moda](/bodoni-moda-font) is a free revival under the SIL Open Font License.",
      },
      {
        question: "Is Bodoni Moda as good as commercial Bodoni?",
        answer:
          "For most uses, yes. It is a complete family with weights from regular to black and italics; specific commercial cuts still differ in detail and mood.",
      },
      {
        question: "Is Bodoni good for body text?",
        answer:
          "Only at comfortable sizes and in print. Its hairlines can break up on screens, so many designers keep it for headings.",
      },
    ],
  },
  {
    id: "canela",
    name: "Canela",
    slug: "canela-font-alternative",
    foundry: "Commercial Type",
    designer: "Miguel Reyes",
    year: "2016",
    classification: "Contemporary serif (sans-serif hybrid)",
    group: "serif",
    about:
      "A contemporary serif whose serifs fade into tapered, almost sans-like stroke endings, giving it a soft, flowing elegance. It is popular with lifestyle brands, editorial design and beauty packaging.",
    traits: [
      "tapered, softly flaring stroke endings",
      "minimal, vestigial serifs",
      "elegant contrast",
      "wide range from thin to black",
    ],
    alternatives: [
      {
        slug: "instrument-serif",
        match: "similar-feel",
        note: "Instrument Serif has a refined, slightly condensed display tone; it uses conventional serifs where Canela tapers its strokes.",
      },
      {
        slug: "fraunces",
        match: "similar-feel",
        note: "Fraunces has soft, warm curves and a wide weight range; it is chunkier and more old-style than Canela.",
      },
      {
        slug: "gloock",
        match: "similar-feel",
        note: "Gloock is a high-contrast display serif with a contemporary editorial feel, heavier and sharper than Canela's light weights.",
      },
    ],
    seoTitle: "Canela Font Alternatives: Free Serifs",
    seoDescription:
      "Free serifs with a Canela-like feel, such as Instrument Serif and Fraunces, compared with your own text. Honest notes: none is a close copy. Free, no sign-up.",
    keywords: [
      "canela font alternative",
      "canela free alternative",
      "font similar to canela",
      "canela google font",
      "elegant serif font free",
      "free font like canela",
    ],
    intro:
      "Canela was designed by Miguel Reyes and released by Commercial Type in 2016. It sits between a serif and a sans: the serifs shrink to tapered, softly flaring stroke endings, which gives it a fluid, fashionable elegance. Lifestyle magazines, beauty brands and boutique hotels use it in large headlines and elegant wordmarks. It is a commercial typeface, so you need to license it from Commercial Type. To be honest, our library has nothing that copies Canela's tapered, almost serifless endings. What we do have are serifs with a similar mood. Instrument Serif gives the refined, slightly condensed display look; Fraunces offers soft, warm curves and a full weight range; and Gloock is a heavier, high-contrast editorial option. Try a magazine-style headline below and choose by feel rather than by letter shapes. Pair whichever you choose with a light geometric sans such as Jost or DM Sans for captions and body text.",
    faqs: [
      {
        question: "Is Canela free?",
        answer:
          "No. Canela is licensed by Commercial Type. [Instrument Serif](/instrument-serif-font) and [Fraunces](/fraunces-font) are free serifs with a similar elegant mood.",
      },
      {
        question: "What Google font is closest to Canela?",
        answer:
          "None in our library is a close match. Instrument Serif is the nearest in tone for headlines.",
      },
      {
        question: "How is Canela different from Recoleta?",
        answer:
          "Canela is sleek and tapered; Recoleta is soft, round and retro. See our [Recoleta alternatives](/recoleta-font-alternative).",
      },
    ],
  },
  {
    id: "recoleta",
    name: "Recoleta",
    slug: "recoleta-font-alternative",
    foundry: "Latinotype",
    designer: "Latinotype design team",
    year: "late 2010s",
    classification: "Soft old-style display serif",
    group: "serif",
    about:
      "A soft, rounded serif with a 1970s flavor, reminiscent of the Cooper and Souvenir era. It is a favorite for food brands, cafes, lifestyle packaging and friendly startup headlines.",
    traits: [
      "soft, rounded serifs",
      "plump, warm curves",
      "retro 1970s feel",
      "large x-height in heavy weights",
    ],
    alternatives: [
      {
        slug: "fraunces",
        match: "close",
        note: "Fraunces is inspired by the same soft-serif tradition and can be set very soft and heavy; it has more contrast and quirkier details than Recoleta.",
      },
      {
        slug: "young-serif",
        match: "similar-feel",
        note: "Young Serif is a heavy old-style serif with a warm, retro tone; its serifs are sharper and it has only one weight.",
      },
    ],
    seoTitle: "Recoleta Font Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Recoleta, like Fraunces and Young Serif, side by side with your own text. Honest notes on how close each is. Free, no sign-up.",
    keywords: [
      "recoleta font alternative",
      "recoleta free alternative",
      "font similar to recoleta",
      "recoleta google font",
      "retro serif font free",
      "fraunces vs recoleta",
    ],
    intro:
      "Recoleta is a soft, rounded serif from the Chilean foundry Latinotype, released in the late 2010s. Its plump curves and gently rounded serifs recall 1970s typefaces like Cooper and Souvenir, so it feels warm, nostalgic and approachable. Cafes, bakeries, food packaging and friendly startups use it for logos and big headlines. It is a commercial family, and the free demo is limited, so real projects need a paid license from Latinotype. Fraunces is the closest free option in our library. It was designed by Undercase Type with the same Windsor, Souvenir and Cooper influences, and its heavier weights get close to Recoleta; it has a bit more contrast and quirk. Young Serif is heavier and sharper but shares the warm retro tone. Type a menu heading or a product name below to compare. A soft serif like these pairs well with a simple sans such as DM Sans or Nunito for the rest of the text.",
    faqs: [
      {
        question: "Is Recoleta free?",
        answer:
          "Only a limited demo is free; commercial use needs a license from Latinotype. [Fraunces](/fraunces-font) is a free alternative with a similar soft, retro feel.",
      },
      {
        question: "What Google font is closest to Recoleta?",
        answer:
          "Fraunces in a heavy weight. It shares the soft-serif influences, though its details are quirkier.",
      },
      {
        question: "Is there a free Cooper Black-style font?",
        answer:
          "Fraunces also covers that look. See our [Cooper Black alternatives](/cooper-black-alternative).",
      },
    ],
  },
  {
    id: "tiempos",
    name: "Tiempos",
    slug: "tiempos-font-alternative",
    foundry: "Klim Type Foundry",
    designer: "Kris Sowersby",
    year: "2010",
    classification: "Contemporary text serif",
    group: "serif",
    about:
      "A compact, sturdy serif made for newspapers and magazines, with Text, Headline and Fine cuts. It is widely used in digital publishing and by tech companies wanting an editorial voice.",
    traits: [
      "compact, economical letter widths",
      "sturdy serifs",
      "moderate contrast",
      "separate text and headline cuts",
    ],
    alternatives: [
      {
        slug: "newsreader",
        match: "close",
        note: "Newsreader is a news-focused serif with a similarly compact, sturdy build; its details are slightly softer.",
      },
      {
        slug: "source-serif-4",
        match: "close",
        note: "Source Serif 4 has the same practical editorial feel, with a slightly wider build and more transitional shapes.",
      },
      {
        slug: "lora",
        match: "similar-feel",
        note: "Lora is a contemporary serif with calligraphic curves, comfortable for long reading but softer and more brushy than Tiempos.",
      },
    ],
    seoTitle: "Tiempos Font Alternatives: Free Serifs",
    seoDescription:
      "Free fonts similar to Tiempos, like Newsreader and Source Serif 4, compared side by side with your own text. Honest notes on each match. Free, no sign-up.",
    keywords: [
      "tiempos font alternative",
      "tiempos free alternative",
      "font similar to tiempos",
      "tiempos google font",
      "editorial serif font free",
      "newsreader vs tiempos",
    ],
    intro:
      "Tiempos was designed by Kris Sowersby of the New Zealand foundry Klim and released in 2010. It is a compact, sturdy serif built for newspapers and magazines, with separate cuts for text, headlines and fine display work. Its economical widths fit more words per line without feeling cramped, which is why digital publications and tech companies with long-form content use it. It is a commercial family licensed by Klim. Newsreader is the closest free option in our library: it was designed for news reading and shares the compact, sturdy feel. Source Serif 4 is a close alternative with slightly wider, more transitional shapes, and Lora is softer and suits blogs and essays. Paste an article paragraph below and compare line lengths and color. For an editorial site, Newsreader for articles with Inter or Hanken Grotesk for navigation and captions makes a clean, modern pairing.",
    faqs: [
      {
        question: "Is Tiempos free?",
        answer:
          "No. Tiempos is licensed by Klim Type Foundry. [Newsreader](/newsreader-font) and [Source Serif 4](/source-serif-4-font) are free alternatives.",
      },
      {
        question: "What Google font is closest to Tiempos?",
        answer: "Newsreader is the closest in our library, with Source Serif 4 a close second.",
      },
      {
        question: "Which free serif is best for long articles?",
        answer:
          "Newsreader or Source Serif 4. Both have italics and a wide weight range, and stay sturdy at small text sizes.",
      },
    ],
  },
  {
    id: "freight",
    name: "Freight (Text and Display)",
    slug: "freight-font-alternative",
    foundry: "Darden Studio",
    designer: "Joshua Darden",
    year: "2000s",
    classification: "Old-style / transitional serif superfamily",
    group: "serif",
    about:
      "A large superfamily with matching Text, Display, Big, Micro and sans styles. Freight Text is warm and readable for long text, and Freight Display is a high-contrast headline serif favored by magazines and wedding designers.",
    traits: [
      "warm, Dutch-influenced text shapes",
      "high-contrast display cuts",
      "graceful italics",
      "many optical sizes",
    ],
    alternatives: [
      {
        slug: "crimson-pro",
        match: "close",
        note: "Crimson Pro has the warm, old-style book feel of Freight Text; its contrast is a little lower and its italic less ornate.",
      },
      {
        slug: "newsreader",
        match: "close",
        note: "Newsreader works at both text and display sizes, with a more journalistic tone.",
      },
      {
        slug: "playfair-display",
        match: "similar-feel",
        note: "Playfair Display gives the high-contrast headline look of Freight Display, but it is more Didone and has ball terminals.",
      },
    ],
    seoTitle: "Freight Font Alternatives: Free Serifs",
    seoDescription:
      "Compare free fonts similar to Freight Text and Freight Display, like Crimson Pro and Newsreader, with your own text. Honest notes on each. Free, no sign-up.",
    keywords: [
      "freight font alternative",
      "freight text alternative",
      "freight display alternative",
      "font similar to freight text",
      "freight google font",
      "free font like freight display",
    ],
    intro:
      "Freight is a serif superfamily by Joshua Darden, now sold by Darden Studio. Rather than one design, it offers matching optical styles: Freight Text for comfortable reading, Freight Display and Big for elegant high-contrast headlines, plus Micro and sans companions. Magazines, book designers and wedding stationers like it because the styles work together across a whole project. It is a commercial family, so each style needs a license. In our library, Crimson Pro is the closest free match for Freight Text, with a warm old-style book feel and slightly lower contrast. Newsreader works for both text and headings. For the Freight Display look, Playfair Display gives the high contrast, although its Didone ball terminals make it more formal. Compare a headline and a paragraph below. For invitations or a magazine spread, use Playfair Display for titles and Crimson Pro for text, with a slim sans like Jost for small details.",
    faqs: [
      {
        question: "Is Freight Text free?",
        answer:
          "No. Freight is a commercial family from Darden Studio, though it is also available through some font subscriptions. [Crimson Pro](/crimson-pro-font) is a free alternative for text.",
      },
      {
        question: "What Google font looks like Freight Display?",
        answer:
          "Playfair Display gives a similar high-contrast headline look, though it is more formal. Newsreader at large sizes is a softer option.",
      },
      {
        question: "Which free serif pairs well with a Freight-style headline?",
        answer:
          "Crimson Pro or Newsreader for body text. Try combinations on our [font pairing](/font-pairing) page.",
      },
    ],
  },
  {
    id: "trajan",
    name: "Trajan",
    slug: "trajan-font-alternative",
    foundry: "Adobe",
    designer: "Carol Twombly",
    year: "1989",
    classification: "Roman inscriptional capitals (serif)",
    group: "serif",
    about:
      "A capitals-only serif based on the inscription at the base of Trajan's Column in Rome. It is famous from film posters, book covers, universities and law firms that want a classical, monumental tone.",
    traits: [
      "capitals only, no lowercase",
      "classical Roman proportions",
      "fine, sharp serifs",
      "varied letter widths",
    ],
    alternatives: [
      {
        slug: "cinzel",
        match: "close",
        note: "Cinzel is drawn from first-century Roman inscriptions and keeps Trajan's classical capital proportions; it has a slightly more contemporary, geometric finish.",
      },
      {
        slug: "marcellus",
        match: "similar-feel",
        note: "Marcellus has flared, inscription-inspired letters and includes a lowercase, so it is more flexible but less monumental.",
      },
    ],
    seoTitle: "Trajan Font Alternatives: Free Roman Caps",
    seoDescription:
      "Free fonts similar to Trajan, like Cinzel and Marcellus, compared side by side with your own text. Honest notes on how close each gets. Free, no sign-up.",
    keywords: [
      "trajan font alternative",
      "trajan free alternative",
      "font similar to trajan",
      "trajan google font",
      "movie poster font free",
      "cinzel vs trajan",
    ],
    intro:
      "Trajan was designed by Carol Twombly at Adobe and released in 1989. It is based on the carved capitals at the base of Trajan's Column in Rome, from the second century, so it has only capital letters, with classical proportions and fine, sharp serifs. It became so common on film posters that it is almost a genre in itself, and it is also used by universities, law firms and memorials. Trajan is licensed through Adobe. In our library, Cinzel is the closest free alternative: it is also drawn from Roman inscriptions, keeps the stately capital proportions and adds a slightly more contemporary finish. Marcellus is a flared, inscription-inspired serif with a lowercase, which makes it more flexible for longer text. Type a title in capitals below and add generous letter spacing to judge each one. For a poster or invitation, set Cinzel in capitals with wide tracking and pair it with EB Garamond for supporting text.",
    faqs: [
      {
        question: "Is Trajan free?",
        answer:
          "No. Trajan is an Adobe typeface and its use depends on your Adobe license. [Cinzel](/cinzel-font) is a free alternative in the same Roman tradition.",
      },
      {
        question: "What Google font is closest to Trajan?",
        answer: "Cinzel. It shares the Roman inscriptional capitals, with a slightly more modern finish.",
      },
      {
        question: "Does Trajan have lowercase letters?",
        answer:
          "No, it is capitals only, like Cinzel. If you need lowercase in the same spirit, try [Marcellus](/marcellus-font).",
      },
    ],
  },
  {
    id: "copperplate-gothic",
    name: "Copperplate Gothic",
    slug: "copperplate-gothic-alternative",
    foundry: "Originally American Type Founders; digital versions from Monotype and others",
    designer: "Frederic W. Goudy",
    year: "1901",
    classification: "Glyphic capitals with tiny serifs",
    group: "display",
    about:
      "A wide, capitals-focused face with tiny, sharp serifs that look like the marks of an engraver's tool. It is a staple of business cards, law offices and formal stationery.",
    traits: [
      "wide capitals",
      "tiny, pointed serifs",
      "low stroke contrast",
      "small caps instead of a true lowercase",
    ],
    alternatives: [
      {
        slug: "cinzel",
        match: "similar-feel",
        note: "Cinzel gives the formal, engraved-capital tone but has classical proportions and real serifs, so it looks more Roman than Copperplate.",
      },
      {
        slug: "marcellus",
        match: "similar-feel",
        note: "Marcellus has flared, subtle serifs and works in capitals for a dignified look, though its letters are narrower and more varied.",
      },
    ],
    seoTitle: "Copperplate Gothic Alternatives: Free Fonts",
    seoDescription:
      "Free fonts with a Copperplate Gothic feel, like Cinzel and Marcellus, previewed with your text. Honest notes: our library has no close copy. Free, no sign-up.",
    keywords: [
      "copperplate gothic alternative",
      "copperplate font alternative",
      "font similar to copperplate gothic",
      "copperplate google font",
      "business card font free",
      "free font like copperplate",
    ],
    intro:
      "Copperplate Gothic was designed by Frederic W. Goudy and released by American Type Founders in 1901. Despite the name, it is not a script: it is a set of wide capitals with tiny, pointed serifs that suggest the fine cuts of an engraver. Its formal, solid look made it a fixture of business cards, law firms, banks and letterheads for more than a century. Digital versions are commercial, and the copy that ships with some operating systems does not cover all uses. We will be straightforward: our library has no free font with Copperplate's wide shapes and tiny serifs. Cinzel gives a similar formal, engraved-capital tone with classical Roman proportions, and Marcellus offers dignified capitals with subtle flared serifs. Type your name and job title below in capitals with some extra letter spacing and see which suits you. For stationery, pair Cinzel capitals with a simple sans such as Lato for addresses and phone numbers.",
    faqs: [
      {
        question: "Is Copperplate Gothic free?",
        answer:
          "No. Its digital versions are commercial. Our library has no close copy, but [Cinzel](/cinzel-font) and [Marcellus](/marcellus-font) give a similar formal feel.",
      },
      {
        question: "Is Copperplate a script font?",
        answer:
          "No. Copperplate Gothic is a capitals-based face with tiny serifs. The name refers to engraving, not to copperplate handwriting.",
      },
      {
        question: "What free font works for formal business cards?",
        answer:
          "Cinzel in capitals with wide letter spacing, paired with a clean sans for details. Preview pairs on our [font pairing](/font-pairing) page.",
      },
    ],
  },
  {
    id: "cooper-black",
    name: "Cooper Black",
    slug: "cooper-black-alternative",
    foundry: "Originally Barnhart Brothers & Spindler; digital versions from several foundries",
    designer: "Oswald Bruce Cooper",
    year: "1922",
    classification: "Soft old-style display serif",
    group: "display",
    about:
      "A very heavy serif with rounded, soft serifs and plump curves, famous on 1970s album covers, food packaging and signage. It feels warm, friendly and a little retro.",
    traits: [
      "very heavy, rounded strokes",
      "soft, blobby serifs",
      "small counters",
      "slightly slanted, warm feel",
    ],
    alternatives: [
      {
        slug: "fraunces",
        match: "close",
        note: "Fraunces cites the Cooper series as an influence; in its Black weight it gets close, though its contrast is higher and some letters are quirkier.",
      },
      {
        slug: "young-serif",
        match: "similar-feel",
        note: "Young Serif is a heavy, warm old-style serif with a retro tone, but its serifs are crisper and it is less round.",
      },
      {
        slug: "shrikhand",
        match: "similar-feel",
        note: "Shrikhand is a heavy, upbeat italic display face with a similar 1970s energy, but it is slanted and more decorative.",
      },
    ],
    seoTitle: "Cooper Black Alternatives: Free Retro Fonts",
    seoDescription:
      "Compare free fonts similar to Cooper Black, like Fraunces and Young Serif, with your own text side by side. Honest notes on what is close. Free, no sign-up.",
    keywords: [
      "cooper black alternative",
      "cooper black free alternative",
      "font similar to cooper black",
      "cooper black google font",
      "70s retro font free",
      "fraunces vs cooper black",
    ],
    intro:
      "Cooper Black was designed by Oswald Bruce Cooper and released by the Chicago foundry Barnhart Brothers & Spindler in 1922. Its heavy, rounded strokes and soft, blobby serifs gave it a friendly, slightly cheeky look that defined 1970s album covers, diner signs and food packaging, and it keeps coming back in retro branding. The digital versions are sold by several foundries, and the copy installed with some software has its own license limits. Fraunces is the closest free option in our library: its designers name the Cooper series as an influence, and in the Black weight it captures much of the look, though contrast and a few letters differ. Young Serif is heavy and warm but crisper, and Shrikhand brings 1970s energy in a slanted display style. Try a shop name or a record title below. For a retro poster, set Fraunces Black large with tight spacing and pair it with a simple sans like Rubik.",
    faqs: [
      {
        question: "Is Cooper Black free?",
        answer:
          "No. Digital Cooper Black is a commercial font. [Fraunces](/fraunces-font) is a free alternative with a similar soft, heavy style.",
      },
      {
        question: "What Google font looks like Cooper Black?",
        answer:
          "Fraunces in its heaviest weight. Young Serif is a crisper option.",
      },
      {
        question: "What is the difference between Cooper Black and Recoleta?",
        answer:
          "Cooper Black is a heavy 1920s display face; Recoleta is a newer, more refined soft serif with many weights. See our [Recoleta alternatives](/recoleta-font-alternative).",
      },
    ],
  },
  {
    id: "brush-script",
    name: "Brush Script",
    slug: "brush-script-alternative",
    foundry: "Originally American Type Founders; digital version from Monotype",
    designer: "Robert E. Smith",
    year: "1942",
    classification: "Connected brush script",
    group: "script",
    about:
      "A slanted, connected script that imitates quick strokes from a dry brush. It is familiar from mid-century advertising and later from countless home-made signs, since it ships with common operating systems.",
    traits: [
      "connected, slanted letters",
      "dry-brush stroke texture",
      "casual, quick rhythm",
      "loopy capitals",
    ],
    alternatives: [
      {
        slug: "yellowtail",
        match: "similar-feel",
        note: "Yellowtail is a flat-brush script inspired by 1930s styles, close in era and slant; it mixes connected and unconnected letters and has smoother strokes.",
      },
      {
        slug: "kaushan-script",
        match: "similar-feel",
        note: "Kaushan Script has a rougher, energetic brush texture, more expressive and less tidy than Brush Script.",
      },
      {
        slug: "satisfy",
        match: "similar-feel",
        note: "Satisfy is a smooth, connected brush script with a friendly signwriter feel and lighter strokes.",
      },
    ],
    seoTitle: "Brush Script Alternatives: Free Fonts",
    seoDescription:
      "Free fonts similar to Brush Script, like Yellowtail and Kaushan Script, previewed with your own text. Honest notes on each match. No sign-up.",
    keywords: [
      "brush script alternative",
      "brush script mt alternative",
      "font similar to brush script",
      "brush script google font",
      "free brush script font",
      "retro brush font free",
    ],
    intro:
      "Brush Script was designed by Robert E. Smith and released by American Type Founders in 1942. Its connected, slanted letters imitate fast strokes from a dry brush, a style that suited mid-century ads, menus and shop windows. A digital version from Monotype ships with Windows and macOS, so it appears on countless home-made signs, but using it in a logo or product still depends on that license. In our library there is no exact copy, so all three suggestions share the mood rather than the shapes. Yellowtail is the nearest in era: a flat-brush script inspired by 1930s lettering, smoother and with some unconnected letters. Kaushan Script is rougher and more energetic, and Satisfy is a light, friendly signwriter script. Type a shop name or a greeting below. Scripts like these work best for one or two words; pair them with a sturdy sans such as Oswald or Montserrat for everything else.",
    faqs: [
      {
        question: "Is Brush Script free?",
        answer:
          "It comes with Windows and macOS, but that license covers use on your computer, not redistribution or every commercial use. [Yellowtail](/yellowtail-font) is a free alternative.",
      },
      {
        question: "What Google font is similar to Brush Script?",
        answer:
          "Yellowtail is the nearest in style and era. Kaushan Script and Satisfy give a similar casual brush feel.",
      },
      {
        question: "Can I use a script font for body text?",
        answer:
          "Not really. Scripts are hard to read in paragraphs; keep them to headlines and pair them with a plain sans or serif. See our [free fonts](/free-fonts) library.",
      },
    ],
  },
  {
    id: "times-new-roman",
    name: "Times New Roman",
    slug: "times-new-roman-alternative",
    foundry: "Monotype (licensed with Microsoft Windows and Office)",
    designer: "Stanley Morison and Victor Lardent",
    year: "1932",
    classification: "Transitional serif",
    group: "serif",
    about:
      "A compact newspaper serif commissioned by The Times of London, with short ascenders and sharp serifs to fit more text per column. It is the familiar default for essays, legal papers and office documents.",
    traits: [
      "narrow, economical widths",
      "sharp, bracketed serifs",
      "fairly high contrast",
      "compact, newspaper-friendly proportions",
    ],
    alternatives: [
      {
        slug: "pt-serif",
        match: "close",
        note: "PT Serif has a similar practical transitional build and sharp serifs; it is wider, with a larger x-height and sturdier strokes.",
      },
      {
        slug: "source-serif-4",
        match: "close",
        note: "Source Serif 4 shares the transitional structure and works well in documents; it is wider and less condensed, so pages run longer.",
      },
      {
        slug: "libre-baskerville",
        match: "similar-feel",
        note: "Libre Baskerville gives the same formal, academic tone, but it is much wider and made for screen reading.",
      },
    ],
    seoTitle: "Times New Roman Alternatives: Free Fonts",
    seoDescription:
      "Compare free fonts similar to Times New Roman, like PT Serif and Source Serif 4, with your own text side by side. Honest notes on each. Free, no sign-up.",
    keywords: [
      "times new roman alternative",
      "times new roman free alternative",
      "font similar to times new roman",
      "times new roman google font",
      "times new roman alternative for web",
      "free serif like times new roman",
    ],
    intro:
      "Times New Roman was commissioned by The Times of London and first used in 1932. Stanley Morison led the project and Victor Lardent drew the letters, aiming for a compact, sharp serif that fitted more words into narrow newspaper columns. Because Microsoft licenses it from Monotype for Windows and Office, it became the default for essays, legal papers and countless documents. Using it in your own app, product or self-hosted website is a separate license question, so many people prefer a free serif. Our library does not include a metric-compatible clone (free fonts like Liberation Serif and Tinos fill that role if you need identical line breaks). For a similar look, PT Serif is the closest here, wider but practical and sharp. Source Serif 4 gives a calm, professional page, and Libre Baskerville keeps the formal tone with wider letters. Paste a paragraph below to compare. For reports, Source Serif 4 at 11 points with Source Sans 3 headings is a tidy choice.",
    faqs: [
      {
        question: "Is Times New Roman free to use?",
        answer:
          "It comes with Windows and Office under Microsoft's license, but it is owned by Monotype, and embedding or self-hosting it needs a separate license. [PT Serif](/pt-serif-font) is a free alternative.",
      },
      {
        question: "Which free font has the same spacing as Times New Roman?",
        answer:
          "Metric-compatible fonts such as Liberation Serif and Tinos keep the same line breaks; they are not in our library. The fonts here look similar but run wider.",
      },
      {
        question: "What Google font is closest to Times New Roman?",
        answer:
          "In our library, PT Serif and Source Serif 4. Both are wider, so documents may run a little longer.",
      },
      {
        question: "Is Times New Roman the same as Baskerville?",
        answer:
          "No. Times is narrower and sharper, made for newspapers. See our [Baskerville alternatives](/baskerville-font-alternative).",
      },
    ],
  },
];
