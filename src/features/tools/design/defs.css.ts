import type { ToolDefinition } from "@/types";
import type { ToolVariant } from "@/config/tool-variants";

/** Temporary per-group definitions while tools are built in parallel; merged into config/toolsets/design*.ts at the end. */
export const cssDefs: ToolDefinition[] = [
  {
    id: "box-shadow-generator",
    name: "Box Shadow Generator",
    description: "Layered CSS box shadows with inset, presets and a live preview.",
    category: "Design",
    href: "/box-shadow-generator",
    icon: "Layers",
    status: "implemented",
    seoTitle: "CSS Box Shadow Generator (Layered, Inset)",
    seoDescription:
      "Build soft, layered or hard CSS box shadows with a live preview. Stack up to eight layers, add inset shadows, start from presets and copy CSS or Tailwind. Free.",
    keywords: ["box shadow generator", "css box shadow generator", "box-shadow css", "layered box shadow", "inset box shadow", "tailwind shadow generator", "soft shadow css", "drop shadow css"],
    seoH1: "CSS Box Shadow Generator",
    seoH2s: ["How to Make a CSS Box Shadow", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Realistic shadows are rarely a single layer. This generator lets you stack up to eight box-shadow layers, each with its own horizontal and vertical offset, blur, spread, colour, opacity and inset switch, and shows the result on a card as you drag. Start from a preset such as Subtle, Soft, Elevated (five stacked layers for a smooth, natural fall-off), Floating, Hard offset, Inner, Glow or Ring, then fine-tune it. Change the card colour, page background and corner radius to check the shadow in context, because the same shadow looks very different on white and on a tinted background. The output is a single box-shadow declaration with rgba colours, plus a ready-made Tailwind CSS arbitrary class, so you can paste it into a stylesheet, a component or a design token. Duplicate a layer to build variations quickly, or remove layers you don't need. Everything is calculated in your browser, with no sign-up and nothing uploaded.",
    howTo: {
      name: "How to Create a CSS Box Shadow",
      description: "Design a layered shadow and copy the code.",
      steps: [
        { name: "Pick a preset", text: "Choose a preset such as Soft or Elevated, or keep the default." },
        { name: "Edit the layers", text: "Select a layer and adjust its offsets, blur, spread, colour, opacity and Inset setting. Add, duplicate or remove layers." },
        { name: "Check the preview", text: "Change the box colour, background and corner radius to see the shadow in context." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind class from the output panel." },
      ],
    },
    faqs: [
      { question: "What do the four box-shadow numbers mean?", answer: "In order: horizontal offset, vertical offset, blur radius and spread radius, followed by the colour. Positive offsets move the shadow right and down; a negative spread makes the shadow smaller than the element." },
      { question: "How do I make a shadow look more natural?", answer: "Stack several layers with increasing offset and blur and low opacity each, for example 1px, 2px, 4px, 8px and 16px at about 8% black. The Elevated preset does exactly this." },
      { question: "What is an inset box shadow?", answer: "Adding the inset keyword draws the shadow inside the element's border instead of outside, which makes it look pressed in. It is useful for input fields and toggles." },
      { question: "Does box-shadow affect layout or performance?", answer: "Shadows never change layout or element size. Very large blur values on many elements can slow scrolling on low-end phones, so keep big blurs for a few key elements." },
      { question: "How do I use the shadow in Tailwind CSS?", answer: "Copy the Tailwind tab. It uses an arbitrary value, shadow-[…], with spaces replaced by underscores, so it works without editing your Tailwind config." },
    ],
    relatedTools: ["text-shadow-generator", "neumorphism-generator", "border-radius-generator", "gradient-generator"],
  },
  {
    id: "border-radius-generator",
    name: "Border Radius Generator",
    description: "Per-corner and elliptical CSS border-radius, including blob shapes.",
    category: "Design",
    href: "/border-radius-generator",
    icon: "SquareRoundCorner",
    status: "implemented",
    seoTitle: "CSS Border Radius Generator (Blob Shapes)",
    seoDescription:
      "Set each corner's radius, including elliptical X and Y values, and watch the shape change live. Make pills, leaves and blobs, then copy CSS or Tailwind. Free.",
    keywords: ["border radius generator", "css border radius generator", "border-radius css", "elliptical border radius", "fancy border radius", "css blob shape", "rounded corners css", "tailwind rounded generator"],
    seoH1: "CSS Border Radius Generator",
    seoH2s: ["How to Make a Custom Border Radius", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "border-radius can do far more than round corners. Each corner takes two radii, one horizontal and one vertical, and when they differ you get elliptical curves that turn a plain box into a leaf, an egg, a drop or an organic blob. This generator gives you a slider for every one of those eight values, in percent or pixels, with switches to link all four corners or keep each curve circular. Presets cover the common shapes (rounded, pill, circle, leaf, drop, egg, ticket) and a Random blob button makes new organic shapes in which opposite edges add up to 100%, so the outline stays smooth. Resize the preview box and change its fill to see how the shape reacts to different proportions. The output is the shortest correct shorthand, using the slash syntax only when needed, plus a Tailwind arbitrary class. It all runs locally in your browser.",
    howTo: {
      name: "How to Create a Custom Border Radius",
      description: "Shape the corners and copy the CSS.",
      steps: [
        { name: "Choose a starting shape", text: "Pick a preset or press Random blob." },
        { name: "Adjust the corners", text: "Choose % or px, then drag the Horizontal and Vertical sliders for each corner. Tick Same for all corners to change them together." },
        { name: "Copy the code", text: "Copy the border-radius CSS or the Tailwind class." },
      ],
    },
    faqs: [
      { question: "What does the slash in border-radius mean?", answer: "Values before the slash are the horizontal radii and values after it are the vertical radii, listed top-left, top-right, bottom-right, bottom-left. border-radius: 30% 70% / 70% 30% gives elliptical corners." },
      { question: "How do I make a perfect circle with CSS?", answer: "Give an element equal width and height and set border-radius: 50%." },
      { question: "How do I make a pill-shaped button?", answer: "Use a very large pixel radius such as 9999px. The browser caps it at half the element's height, so the ends are always fully round whatever the width." },
      { question: "Should I use % or px for border-radius?", answer: "Pixels keep the same curve at any size, which suits cards and buttons. Percentages scale with the element and are needed for circles and blob shapes." },
      { question: "Can I animate border-radius?", answer: "Yes. border-radius transitions smoothly, so morphing blobs are often made by animating between two eight-value radii." },
    ],
    relatedTools: ["box-shadow-generator", "neo-brutalism-generator", "css-button-generator", "gradient-generator"],
  },
  {
    id: "text-shadow-generator",
    name: "Text Shadow Generator",
    description: "Layered CSS text shadows: soft, 3D, neon, long shadow, outline and more.",
    category: "Design",
    href: "/text-shadow-generator",
    icon: "CaseSensitive",
    status: "implemented",
    seoTitle: "CSS Text Shadow Generator: 3D, Neon & More",
    seoDescription:
      "Design CSS text shadows in layers with a live preview. Presets for 3D, neon glow, long shadow, outline, retro and neo-brutal text. Free, in your browser.",
    keywords: ["text shadow generator", "css text shadow generator", "text-shadow css", "neon text css", "3d text css", "long shadow css", "text outline css", "glowing text css"],
    seoH1: "CSS Text Shadow Generator",
    seoH2s: ["How to Make a CSS Text Shadow", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "text-shadow accepts any number of layers, and stacking them is how designers make 3D lettering, neon signs, long flat shadows and outlined text without images. This generator gives you those effects as starting points: Soft, Lifted, 3D extrusion, Neon glow, Long shadow (forty one-pixel steps), Neo-brutal, Outline, Retro double offset and Letterpress. Pick one, then select any layer to change its offsets, blur, colour and opacity, add more layers or delete ones you don't want. Type your own preview text and set its size, weight, colour and background so you judge the effect on the real headline. The CSS output includes the text colour and the full text-shadow value, and the Tailwind tab gives an arbitrary-property class. Text shadows are pure CSS, so the text stays selectable, searchable and accessible. Everything runs in your browser with nothing uploaded.",
    howTo: {
      name: "How to Create a CSS Text Shadow",
      description: "Style a headline with text shadows in a few steps.",
      steps: [
        { name: "Pick a preset", text: "Choose an effect such as 3D, Neon or Long shadow." },
        { name: "Edit layers", text: "Select a layer to change its offsets, blur, colour and opacity, or add and remove layers." },
        { name: "Set the text", text: "Type your preview text and adjust the font size, weight, text colour and background." },
        { name: "Copy the CSS", text: "Copy the CSS or Tailwind output." },
      ],
    },
    faqs: [
      { question: "What is the text-shadow syntax?", answer: "text-shadow: x-offset y-offset blur colour. Separate several shadows with commas; the first one is drawn on top." },
      { question: "How do I make neon text in CSS?", answer: "Use light text and several shadows with zero offset and growing blur in the glow colour, for example 0 0 10px, 0 0 21px and 0 0 42px. The Neon preset sets this up." },
      { question: "How do I add an outline to text with CSS?", answer: "-webkit-text-stroke draws a true outline but is not standard. A text-shadow outline uses eight one-direction shadows with no blur and works everywhere; the Outline preset generates it." },
      { question: "Does text-shadow hurt accessibility?", answer: "Shadows can lower legibility if they blur the letter edges. Keep body text plain, check contrast with the [Colour Contrast Checker](/color-contrast-checker), and save heavy effects for large headings." },
      { question: "Is there a limit to the number of layers?", answer: "CSS has no fixed limit. Long shadows use dozens of layers and render fine, but hundreds of blurred layers on lots of text can slow down older devices." },
    ],
    relatedTools: ["box-shadow-generator", "gradient-generator", "color-contrast-checker", "type-scale-generator"],
  },
  {
    id: "glassmorphism-generator",
    name: "Glassmorphism Generator",
    description: "Frosted-glass CSS with backdrop blur, tint, border and live preview.",
    category: "Design",
    href: "/glassmorphism-generator",
    icon: "GlassWater",
    status: "implemented",
    seoTitle: "Glassmorphism CSS Generator (Frosted Glass)",
    seoDescription:
      "Create frosted-glass UI with CSS backdrop-filter. Set blur, tint, saturation, border and radius over colourful backdrops, then copy CSS or Tailwind. Free.",
    keywords: ["glassmorphism generator", "glassmorphism css", "frosted glass css", "backdrop filter blur", "glass effect css", "glassmorphism tailwind", "css glass card"],
    seoH1: "Glassmorphism CSS Generator",
    seoH2s: ["How to Make a Glassmorphism Effect", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Glassmorphism is the frosted-glass look used in modern operating systems and dashboards: a translucent panel that blurs whatever sits behind it, edged with a faint light border. The effect depends on four things working together, and this generator puts each on a slider: the tint colour and its opacity, the backdrop blur, a saturation boost that keeps the colours behind the glass vivid, and the border opacity, plus corner radius and an optional soft shadow. Presets give you Frosted, Clear, Heavy, Dark and Tinted glass to start from. Switch the preview backdrop between gradients and stripes, because glass only reads as glass when there is something interesting behind it. The CSS includes the -webkit- prefix Safari still needs, and the Tailwind tab gives the matching backdrop-blur and backdrop-saturate classes. All of it is generated in your browser.",
    howTo: {
      name: "How to Create a Glassmorphism Card",
      description: "Design frosted glass and copy the CSS.",
      steps: [
        { name: "Start from a preset", text: "Choose Frosted, Clear, Heavy, Dark or Tinted." },
        { name: "Tune the glass", text: "Adjust the tint, tint opacity, blur, saturation, border opacity and corner radius." },
        { name: "Test the backdrop", text: "Switch the preview backdrop to see how the glass looks over different content." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "How does glassmorphism work in CSS?", answer: "A semi-transparent background (for example rgba(255, 255, 255, 0.2)) is combined with backdrop-filter: blur(), which blurs the content behind the element. A thin light border and soft shadow complete the effect." },
      { question: "Does backdrop-filter work in all browsers?", answer: "It works in all current browsers. Safari needs the -webkit-backdrop-filter prefix, which the generated CSS includes. Firefox has supported it by default since version 103." },
      { question: "Why doesn't my glass card look blurred?", answer: "The blur only affects content behind the element. If the background behind it is a flat colour, there is nothing to blur. Place it over an image, gradient or shapes." },
      { question: "Is glassmorphism accessible?", answer: "It can be if the text keeps enough contrast. Increase the tint opacity for busy backgrounds and check text contrast with the [Colour Contrast Checker](/color-contrast-checker)." },
    ],
    relatedTools: ["neumorphism-generator", "gradient-generator", "mesh-gradient-generator", "box-shadow-generator"],
  },
  {
    id: "neumorphism-generator",
    name: "Neumorphism Generator",
    description: "Soft UI (neumorphic) CSS: flat, concave, convex and pressed shapes.",
    category: "Design",
    href: "/neumorphism-generator",
    icon: "Squircle",
    status: "implemented",
    seoTitle: "Neumorphism CSS Generator (Soft UI)",
    seoDescription:
      "Generate neumorphic soft UI shadows in CSS. Choose flat, concave, convex or pressed, set the light source, distance, blur and intensity, then copy CSS. Free.",
    keywords: ["neumorphism generator", "neumorphism css", "soft ui generator", "neumorphic button css", "neumorphism shadow", "neumorphic design css", "inset neumorphism"],
    seoH1: "Neumorphism CSS Generator",
    seoH2s: ["How to Create a Neumorphic Element", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Neumorphism, or soft UI, makes elements look as if they are pressed out of the page itself. The trick is two shadows on a surface the same colour as the background: a darker one on the side away from the light and a lighter one on the side facing it. This generator works out both shades from your surface colour and an intensity setting, so the effect stays balanced whether you use classic light grey, pastel or a dark theme. Choose the shape (flat, concave or convex, which add a subtle gradient, or pressed, which flips the shadows inward), pick one of four light directions, and adjust size, corner radius, distance and blur. The output is a small CSS block with the matching page background colour, plus a Tailwind version. A reminder about contrast is built in, because soft UI looks best when buttons still have clear labels and focus states. Everything is computed in your browser.",
    howTo: {
      name: "How to Generate Neumorphism CSS",
      description: "Create a soft UI shape and copy its CSS.",
      steps: [
        { name: "Pick a surface colour", text: "Choose the surface colour; the page background should use the same colour." },
        { name: "Choose shape and light", text: "Select Flat, Concave, Convex or Pressed, and the light source corner." },
        { name: "Adjust the depth", text: "Set the size, corner radius, distance, blur and intensity." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "What is neumorphism in web design?", answer: "A style where elements share the background colour and are defined only by a light and a dark shadow, so they look extruded from or pressed into the surface." },
      { question: "How do I make a pressed neumorphic button?", answer: "Use the same two shadows with the inset keyword. Choose Pressed, or switch between Flat and Pressed on :active to make a button that pushes in when clicked." },
      { question: "Why does neumorphism look wrong on white?", answer: "Pure white leaves no room for a lighter highlight. Use a slightly darker surface such as #e0e5ec so both the light and the dark shadow are visible." },
      { question: "Is neumorphism accessible?", answer: "On its own it has low contrast. Add clear text or icons, strong focus outlines and enough contrast for labels, and avoid using the effect as the only sign of a control's state." },
    ],
    relatedTools: ["glassmorphism-generator", "box-shadow-generator", "css-button-generator", "color-palette-generator"],
  },
  {
    id: "neo-brutalism-generator",
    name: "Neo-Brutalism Generator",
    description: "Bold borders, hard offset shadows and flat colour, as CSS or Tailwind.",
    category: "Design",
    href: "/neo-brutalism-generator",
    icon: "SquareStack",
    status: "implemented",
    seoTitle: "Neo-Brutalism CSS Generator (Neubrutalism)",
    seoDescription:
      "Design neo-brutalist cards and buttons with thick borders, hard offset shadows and bold colour. Hover and press effects included. Copy CSS or Tailwind for free.",
    keywords: ["neo brutalism generator", "neubrutalism css", "neo brutalism css", "brutalist button css", "hard shadow css", "neo brutalism tailwind", "neubrutalism generator"],
    seoH1: "Neo-Brutalism CSS Generator",
    seoH2s: ["How to Create a Neo-Brutalist Style", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "Neo-brutalism, also called neubrutalism, is the loud, flat style of thick black outlines, solid offset shadows with no blur and bright fills. It is easy to get slightly wrong: the shadow must have zero blur, the border and shadow usually share a colour, and the hover state should feel physical. This generator handles those details. Pick a fill from the swatches or any colour, set the text, border and shadow colours, the border width, the shadow's X and Y offset and the corner radius. With the hover effect on, the element lifts towards the viewer and its shadow grows on hover, then snaps down flat when pressed, which is the interaction people expect from this style. The preview shows a card and a button together on a page background you choose. Copy plain CSS with hover and active rules, or a single string of Tailwind classes. It runs entirely in your browser.",
    howTo: {
      name: "How to Make a Neo-Brutalist Card or Button",
      description: "Design the style and copy the code.",
      steps: [
        { name: "Choose colours", text: "Pick a fill swatch, then set the text, border and shadow colours." },
        { name: "Set borders and shadow", text: "Adjust the border width, shadow offsets and corner radius." },
        { name: "Add interaction", text: "Keep Hover lift and press effect on for an interactive element, or turn it off for static cards." },
        { name: "Copy the code", text: "Copy the CSS or the Tailwind classes." },
      ],
    },
    faqs: [
      { question: "What is neo-brutalism in web design?", answer: "A visual style built from raw, high-contrast elements: thick outlines, hard shadows without blur, flat saturated colours and bold type. It deliberately avoids gradients and soft depth." },
      { question: "How do I make a hard shadow in CSS?", answer: "Set the blur to zero: box-shadow: 6px 6px 0 0 #111. The shadow is then a solid offset copy of the element's shape." },
      { question: "How is it different from neumorphism?", answer: "Neumorphism uses soft, blurred light and dark shadows in the background colour. Neo-brutalism uses solid black outlines and hard shadows in contrasting colours." },
      { question: "Is neo-brutalism good for accessibility?", answer: "Usually, yes. Strong outlines and high contrast make controls easy to see. Still check text colours against the fill with the [Colour Contrast Checker](/color-contrast-checker)." },
    ],
    relatedTools: ["css-button-generator", "box-shadow-generator", "border-radius-generator", "neumorphism-generator"],
  },
  {
    id: "css-button-generator",
    name: "CSS Button Generator",
    description: "Design a button with hover, active and focus states; get CSS, Tailwind and HTML.",
    category: "Design",
    href: "/css-button-generator",
    icon: "MousePointerClick",
    status: "implemented",
    seoTitle: "CSS Button Generator with Hover & Focus",
    seoDescription:
      "Design CSS buttons with normal, hover, active and focus-visible states side by side. Presets, shadows, lift and transitions, with CSS, Tailwind and HTML. Free.",
    keywords: ["css button generator", "button generator", "css button hover effect", "button css code", "tailwind button generator", "focus visible button css", "custom button css", "html button generator"],
    seoH1: "CSS Button Generator",
    seoH2s: ["How to Create a CSS Button", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "A good button is four designs in one: its normal look, what happens on hover, how it reacts when pressed, and a clear focus ring for keyboard users. This generator lets you edit each state separately and shows all four side by side, along with a live button you can hover, click and tab to. For normal, hover and active you set the background, text and border colours, a shadow style (soft, medium, hard offset or a glow in the fill colour) and a lift that moves the button up or down. The focus tab sets the outline colour, width and offset for :focus-visible. Shared settings cover padding, corner radius up to a full pill, border width, font size, weight, uppercase and transition speed. Presets include Primary, Outline, Pill, Brutal, Glow and Soft. The CSS only repeats properties that actually change in each state, and you also get Tailwind classes and HTML. Nothing leaves your browser.",
    howTo: {
      name: "How to Generate a CSS Button",
      description: "Design every state of a button and copy the code.",
      steps: [
        { name: "Pick a preset", text: "Start from Primary, Outline, Pill, Brutal, Glow or Soft, and type your button text." },
        { name: "Edit each state", text: "Use Edit state to switch between Normal, Hover, Active and Focus, and adjust the colours, shadow, lift and focus ring." },
        { name: "Set shape and type", text: "Adjust padding, corner radius, border width, font size, weight and transition." },
        { name: "Copy the code", text: "Copy the CSS, Tailwind classes or HTML, or download the CSS file." },
      ],
    },
    faqs: [
      { question: "What is the difference between :focus and :focus-visible?", answer: ":focus applies whenever the button has focus, including after a mouse click. :focus-visible applies only when the browser decides a visible indicator helps, mainly keyboard navigation, so mouse users don't see a ring after clicking." },
      { question: "How do I add a hover effect to a button in CSS?", answer: "Add a .btn:hover rule that changes the background, shadow or transform, and a transition on the base rule so the change animates. The generator writes both." },
      { question: "Why do buttons need a visible focus style?", answer: "Keyboard and switch users need to see which control is active. WCAG 2.2 requires a visible focus indicator, and removing outlines without a replacement fails it." },
      { question: "Should I use a button or a link?", answer: "Use <button> for actions (submit, open a menu, save) and <a href> for navigation to another page. Styling them alike is fine; the element choice matters for accessibility." },
      { question: "How do I make a pill-shaped button?", answer: "Drag the corner radius to the end of the slider (pill). It sets a very large radius, which the browser caps at half the button's height." },
    ],
    relatedTools: ["neo-brutalism-generator", "box-shadow-generator", "color-contrast-checker", "border-radius-generator"],
  },
  {
    id: "css-clamp-generator",
    name: "CSS Clamp Generator",
    description: "Fluid clamp() values between two viewports for type and spacing.",
    category: "Design",
    href: "/css-clamp-generator",
    icon: "MoveHorizontal",
    status: "implemented",
    seoTitle: "CSS Clamp Generator for Fluid Type & Spacing",
    seoDescription:
      "Generate fluid CSS clamp() values that scale smoothly between two viewport widths. Rem or px, any property, a full fluid type scale and a preview. Free.",
    keywords: ["css clamp generator", "clamp calculator", "css clamp font size", "fluid typography calculator", "clamp() css", "fluid spacing css", "responsive font size css", "clamp vw rem"],
    seoH1: "CSS Clamp Generator",
    seoH2s: ["How to Generate a CSS clamp() Value", "Frequently Asked Questions", "Related Tools"],
    introParagraph:
      "CSS clamp() lets a size grow smoothly with the screen instead of jumping at breakpoints. You give a minimum, a preferred value that mixes a fixed amount with vw, and a maximum. Working out that preferred value by hand means solving a straight-line equation, which this tool does for you. Enter the viewport widths where scaling should start and stop and the sizes you want at each end, choose the property (font-size, padding, margin, gap, width or border-radius) and pick rem or px output. You get the clamp() value, the CSS declaration and a Tailwind arbitrary class, and a table shows the exact size at common widths from 320 to 1920 px. Drag the preview slider to see the result at any width. Switch to Fluid type scale to generate a whole set of headings from a base size and a ratio at each end, exported as CSS variables, a Tailwind v4 theme block or JSON. It all runs in your browser.",
    howTo: {
      name: "How to Create a Fluid clamp() Value",
      description: "Get a fluid size in three steps.",
      steps: [
        { name: "Set the viewport range", text: "Enter the Min viewport and Max viewport widths in pixels." },
        { name: "Enter the sizes", text: "Choose a property and enter the size at the minimum and maximum viewport, or switch to Fluid type scale and set a base size and ratio for each end." },
        { name: "Check and copy", text: "Drag the preview slider, review the table, and copy the CSS, Tailwind or variables." },
      ],
    },
    faqs: [
      { question: "How is the clamp() value calculated?", answer: "slope = (max size − min size) ÷ (max viewport − min viewport); intercept = min size − slope × min viewport. The preferred value is intercept + slope × 100vw, and clamp(min, preferred, max) stops it at both ends." },
      { question: "Why use rem in clamp() instead of px?", answer: "A rem-based minimum, maximum and intercept scale with the visitor's browser font setting and zoom. Pure vw values ignore text zoom, which is an accessibility problem (WCAG 1.4.4)." },
      { question: "Is clamp() supported in all browsers?", answer: "Yes. clamp() works in every current browser and has since 2020." },
      { question: "Can I use clamp() for spacing as well as fonts?", answer: "Yes. It works with any length property, such as padding, margin, gap, width and border-radius. Choose the property in Single value mode." },
      { question: "What is a fluid type scale?", answer: "A set of font sizes (small, base, large, headings) where both the base size and the ratio between steps change with the viewport, so headings grow faster than body text on large screens." },
    ],
    relatedTools: ["type-scale-generator", "px-to-rem-converter", "spacing-scale-generator", "css-button-generator"],
  },
];

export const cssVariants: ToolVariant[] = [
  {
    slug: "fluid-typography-calculator",
    baseToolId: "css-clamp-generator",
    label: "Fluid type scale",
    toolProps: { mode: "scale" },
    definition: {
      name: "Fluid Typography Calculator",
      description: "A fluid type scale with clamp() for every step, from a base size and ratio at each viewport.",
      seoTitle: "Fluid Typography Calculator (CSS clamp)",
      seoDescription:
        "Build a fluid type scale where every heading grows smoothly with the screen. Set a base size and ratio at each viewport and copy clamp() CSS variables. Free.",
      keywords: ["fluid typography calculator", "fluid type scale", "responsive font size calculator", "fluid typography css", "clamp font size calculator", "utopia type scale", "responsive typography generator"],
      seoH1: "Fluid Typography Calculator",
      introParagraph:
        "Fixed font sizes force a choice between headings that are too large on phones and too small on wide monitors. Fluid typography solves this by letting each size grow continuously between two viewport widths. This calculator builds a complete fluid type scale. Set the base body size and the scale ratio you want on small screens, for example 16 px with a minor third (1.2), and on large screens, for example 20 px with a perfect fourth (1.333). Each step of the scale, from small print to the largest display heading, gets its own clamp() value, so headings grow faster than body text and the hierarchy gets stronger on big screens. Choose how many steps above and below the base you need, the viewport range and rem or px output. Drag the preview to any width to see every step at its real size, then copy CSS custom properties, a Tailwind v4 theme block or JSON. It all runs in your browser.",
      howTo: {
        name: "How to Build a Fluid Type Scale",
        description: "Generate clamp() font sizes for a whole scale.",
        steps: [
          { name: "Set the viewport range", text: "Enter the Min viewport and Max viewport widths." },
          { name: "Choose base sizes and ratios", text: "Enter the base size and ratio at each end, and the number of steps above and below the base." },
          { name: "Preview", text: "Drag the preview slider to check every step at different screen widths." },
          { name: "Copy the scale", text: "Copy the CSS variables, the Tailwind v4 theme or the JSON." },
        ],
      },
      faqs: [
        { question: "What is fluid typography?", answer: "Font sizes that scale smoothly with the viewport width, using CSS clamp() with a vw component, instead of jumping between fixed sizes at media-query breakpoints." },
        { question: "Why use a different ratio on large screens?", answer: "Small screens need a gentle ratio so headings fit. Wide screens have room for more contrast, so a larger ratio gives stronger hierarchy where it helps." },
        { question: "How is each step calculated?", answer: "Step n is base × ratio^n at each end. The two sizes are then joined with clamp(min, intercept + slope × 100vw, max), where slope = (max − min) ÷ (max viewport − min viewport)." },
        { question: "Is fluid type accessible?", answer: "Yes, if the values use rem so they respect browser zoom and font settings. This calculator outputs rem by default. Keep body text at 16 px or more." },
      ],
    },
  },
];
