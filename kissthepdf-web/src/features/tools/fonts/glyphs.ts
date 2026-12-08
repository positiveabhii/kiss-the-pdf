/** Character sets shown in the glyph grid of a family. */
export const LATIN_GLYPHS: { label: string; chars: string }[] = [
  { label: "Uppercase", chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  { label: "Lowercase", chars: "abcdefghijklmnopqrstuvwxyz" },
  { label: "Numbers", chars: "0123456789" },
  { label: "Punctuation and symbols", chars: ".,:;!?¡¿'\"‘’“”«»()[]{}/\\|-–—_*&@#%+×÷=<>~^$€£¥¢§¶†©®™°" },
  { label: "Accented", chars: "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØŒÙÚÛÜÝßàáâãäåæçèéêëìíîïñòóôõöøœùúûüýÿ" },
];

export const SCRIPT_GLYPHS: Record<string, { label: string; chars: string[] }[]> = {
  devanagari: [
    { label: "Vowels", chars: [..."अआइईउऊऋएऐओऔ"] },
    { label: "Consonants", chars: [..."कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह"] },
    { label: "Conjuncts and signs", chars: ["क्ष", "त्र", "ज्ञ", "श्र", "द्ध", "क्त", "कि", "की", "कु", "कृ", "के", "कै", "को", "कौ", "कं", "कः", "ॐ", "।", "₹"] },
    { label: "Numbers", chars: [..."०१२३४५६७८९"] },
  ],
  tamil: [
    { label: "Vowels", chars: [..."அஆஇஈஉஊஎஏஐஒஓஔ"] },
    { label: "Consonants", chars: ["க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம", "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன"] },
    { label: "Syllables", chars: ["கா", "கி", "கீ", "கு", "கூ", "கெ", "கே", "கை", "கொ", "கோ", "கௌ", "க்", "ஸ்ரீ"] },
    { label: "Numbers", chars: [..."௦௧௨௩௪௫௬௭௮௯"] },
  ],
  bengali: [
    { label: "Vowels", chars: [..."অআইঈউঊঋএঐওঔ"] },
    { label: "Consonants", chars: [..."কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ"] },
    { label: "Conjuncts and signs", chars: ["ক্ষ", "জ্ঞ", "ত্র", "কি", "কী", "কু", "কে", "কৈ", "কো", "কৌ", "ং", "ঃ", "ৎ", "৳"] },
    { label: "Numbers", chars: [..."০১২৩৪৫৬৭৮৯"] },
  ],
  gujarati: [
    { label: "Vowels", chars: [..."અઆઇઈઉઊઋએઐઓઔ"] },
    { label: "Consonants", chars: [..."કખગઘઙચછજઝઞટઠડઢણતથદધનપફબભમયરલવશષસહળ"] },
    { label: "Conjuncts and signs", chars: ["ક્ષ", "જ્ઞ", "ત્ર", "કિ", "કી", "કુ", "કે", "કૈ", "કો", "કૌ", "કં", "₹"] },
    { label: "Numbers", chars: [..."૦૧૨૩૪૫૬૭૮૯"] },
  ],
};

export const PANGRAMS = [
  "The quick brown fox jumps over the lazy dog.",
  "Pack my box with five dozen liquor jugs.",
  "Sphinx of black quartz, judge my vow.",
  "How vexingly quick daft zebras jump!",
];
