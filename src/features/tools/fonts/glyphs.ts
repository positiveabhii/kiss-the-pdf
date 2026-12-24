/** Character sets shown in the glyph grid of a family. */
import { msg } from "@/i18n/msg";
export const LATIN_GLYPHS: { label: string; chars: string }[] = [
  { label: msg("Uppercase"), chars: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  { label: msg("Lowercase"), chars: "abcdefghijklmnopqrstuvwxyz" },
  { label: msg("Numbers"), chars: "0123456789" },
  { label: msg("Punctuation and symbols"), chars: ".,:;!?¡¿'\"‘’“”«»()[]{}/\\|-–—_*&@#%+×÷=<>~^$€£¥¢§¶†©®™°" },
  { label: msg("Accented"), chars: "ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØŒÙÚÛÜÝßàáâãäåæçèéêëìíîïñòóôõöøœùúûüýÿ" },
];

export const SCRIPT_GLYPHS: Record<string, { label: string; chars: string[] }[]> = {
  devanagari: [
    { label: msg("Vowels"), chars: [..."अआइईउऊऋएऐओऔ"] },
    { label: msg("Consonants"), chars: [..."कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह"] },
    { label: msg("Conjuncts and signs"), chars: ["क्ष", "त्र", "ज्ञ", "श्र", "द्ध", "क्त", "कि", "की", "कु", "कृ", "के", "कै", "को", "कौ", "कं", "कः", "ॐ", "।", "₹"] },
    { label: msg("Numbers"), chars: [..."०१२३४५६७८९"] },
  ],
  tamil: [
    { label: msg("Vowels"), chars: [..."அஆஇஈஉஊஎஏஐஒஓஔ"] },
    { label: msg("Consonants"), chars: ["க", "ங", "ச", "ஞ", "ட", "ண", "த", "ந", "ப", "ம", "ய", "ர", "ல", "வ", "ழ", "ள", "ற", "ன"] },
    { label: msg("Syllables"), chars: ["கா", "கி", "கீ", "கு", "கூ", "கெ", "கே", "கை", "கொ", "கோ", "கௌ", "க்", "ஸ்ரீ"] },
    { label: msg("Numbers"), chars: [..."௦௧௨௩௪௫௬௭௮௯"] },
  ],
  bengali: [
    { label: msg("Vowels"), chars: [..."অআইঈউঊঋএঐওঔ"] },
    { label: msg("Consonants"), chars: [..."কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ"] },
    { label: msg("Conjuncts and signs"), chars: ["ক্ষ", "জ্ঞ", "ত্র", "কি", "কী", "কু", "কে", "কৈ", "কো", "কৌ", "ং", "ঃ", "ৎ", "৳"] },
    { label: msg("Numbers"), chars: [..."০১২৩৪৫৬৭৮৯"] },
  ],
  gujarati: [
    { label: msg("Vowels"), chars: [..."અઆઇઈઉઊઋએઐઓઔ"] },
    { label: msg("Consonants"), chars: [..."કખગઘઙચછજઝઞટઠડઢણતથદધનપફબભમયરલવશષસહળ"] },
    { label: msg("Conjuncts and signs"), chars: ["ક્ષ", "જ્ઞ", "ત્ર", "કિ", "કી", "કુ", "કે", "કૈ", "કો", "કૌ", "કં", "₹"] },
    { label: msg("Numbers"), chars: [..."૦૧૨૩૪૫૬૭૮૯"] },
  ],
};

export const PANGRAMS = [
  "The quick brown fox jumps over the lazy dog.",
  "Pack my box with five dozen liquor jugs.",
  "Sphinx of black quartz, judge my vow.",
  "How vexingly quick daft zebras jump!",
];
