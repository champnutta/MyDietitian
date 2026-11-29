import { enteralFormulas, enteralFormulaSource } from "./enteral-formula-catalog.js";

type Formula = (typeof enteralFormulas)[number];
type Unit = "scoop" | "gram" | "ml" | "bottle" | "can" | "sachet" | "serving" | "glass";
type Portion = { amount: number; unit: Unit; text: string };
type Draft = { product: string; portion: Portion | null; standardMix: boolean };

export type EnteralMealResult =
  | { kind: "other" }
  | { kind: "clarify"; message: string; draft?: Draft }
  | { kind: "resolved"; analysis: ReturnType<typeof calculateEnteralMeal>; source: typeof enteralFormulaSource & {
    formulaId: string;
    sourcePage: number;
    amount: number;
    unit: Unit;
    standardMix: boolean;
  } };

export class EnteralMealClarification extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnteralMealClarification";
  }
}

const unitPatterns: Record<Unit, string> = {
  scoop: "ช้อนตวง|ช้อน(?:ของ)?ผลิตภัณฑ์|ช้อน|สกู๊ป|scoops?",
  gram: "กรัม|grams?|g|ก\\.",
  ml: "มิลลิลิตร|มล\\.?|ซีซี|ml|cc",
  bottle: "ขวด|bottles?",
  can: "กระป๋อง|cans?",
  sachet: "ซอง|sachets?",
  serving: "หน่วยบริโภค(?:ตามฉลาก)?|เสิร์ฟ|servings?",
  glass: "แก้ว|ถ้วย|cups?|glass(?:es)?"
};
const portionPattern = new RegExp(
  "(ครึ่ง|half|\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d+(?:\\.\\d+)?|\\.\\d+)\\s*" +
  "(?:" + Object.entries(unitPatterns).map(([unit, pattern]) => "(?<" + unit + ">" + pattern + ")").join("|") + ")$",
  "iu"
);
const unitLabels: Record<Unit, string> = {
  scoop: "ช้อนตวง", gram: "กรัม", ml: "มล.", bottle: "ขวด", can: "กระป๋อง",
  sachet: "ซอง", serving: "หน่วยบริโภคตามฉลาก", glass: "แก้ว"
};
const standardMixPattern = /(?:ชง(?:ตาม|เหมือนบน)ฉลาก(?:แล้ว)?|ผสมตามฉลาก|mixed as directed)$/iu;
const categoryPattern = /^(?:สูตรอาหารทางการแพทย์|อาหารทางการแพทย์|อาหารเสริมทางการแพทย์|enteral(?: nutrition)?(?: formula)?(?=$|[\s:：]))/iu;
const formPattern = /\s*(?:\((powder|liquid(?:,\s*bott)?|ready[- ]to[- ]drink)\)|\b(powder|liquid|ready[- ]to[- ]drink)|(?:แบบ)?(ผง|น้ำ|พร้อมดื่ม|ชง))$/iu;

const brandAliases: Record<string, string[]> = {
  ensure: ["เอนชัวร์", "เอนชัว", "เอ็นชัวร์", "เอ็นชัว", "เอนชัวร"],
  glucerna: ["กลูเซอนา", "กลูเซอร์นา", "กลูเซอน่า", "กลูเซอร์น่า", "กลูเซอร์น่า"],
  nepro: ["เนโปร", "นีโปร"],
  boost: ["บูสต์", "บูสท์", "บูส"],
  once: ["วันซ์", "วันซ", "วันส์"],
  fresubin: ["เฟรซูบิน", "ฟรีซูบิน", "เฟรสุบิน"],
  prosure: ["โปรชัวร์", "โปรชัว"]
};

const variantAliases: Array<[string, string]> = [
  ["แพลนท์เบส", "plantbase"], ["แพลนต์เบส", "plantbase"], ["แพลนเบส", "plantbase"],
  ["แอดวานซ์โปร", "advancepro"], ["แอดวานซ์โพร", "advancepro"], ["แอดวานซ์", "advance"],
  ["ทริปเปิ้ลแคร์", "triplecare"], ["ทริปเปิลแคร์", "triplecare"],
  ["กลูโคสคอนโทรล", "glucosecontrol"], ["ออปติมัม", "optimum"], ["ออพติมัม", "optimum"],
  ["โกลด์", "gold"], ["โกลด", "gold"], ["พลัส", "plus"], ["ไฟเบอร์", "fiber"],
  ["คอมพลีท", "complete"], ["คอมพลีต", "complete"],
  ["วานิลลา", "vanilla"], ["วานิลา", "vanilla"], ["วานิลล่า", "vanilla"], ["วนิลา", "vanilla"],
  ["อัลมอนด์", "almond"], ["ช็อกโกแลต", "chocolate"], ["กาแฟ", "coffee"],
  ["เอสอาร์", "sr"], ["เอชพี", "hp"], ["แอลพี", "lp"], ["รีนัล", "renal"],
  ["ไดอะไลซ์", "dialyze"], ["โพร", "pro"], ["โปร", "pro"]
];

const aliases: Record<string, string[]> = {
  "blendera-mf-p2-1": ["blendera", "เบลนเดอร่า", "เบลนเดอรา"],
  "ensure-wheat-less-sweet-powder-p3-1": ["ensure wheat less sweet", "เอนชัวร์วีทหวานน้อย"],
  "boost-optimum-reduce-sugar-19-p4-1": ["boost optimum", "boost optimum reduce sugar"],
  "pan-enteral-p4-3": ["แพนเอนเทอรัล"],
  "isocal-p5-1": ["ไอโซคาล", "ไอโซแคล"],
  "jevity-p5-4": ["เจวิตี้"],
  "ma-beedee-p6-1": ["มาบีดี", "เอ็มเอบีดี"],
  "fresubin-2-kcal-drink-p5-2": ["fresubin 2 kcal"],
  "optifast-p6-2": ["ออปติฟาสต์", "ออพติฟาสต์"],
  "glucerna-sr-triple-care-p7-2": ["glucerna triple care"],
  "gen-dm-mf-p8-2": ["gen dm"],
  "d-care-p9-2": ["ดีแคร์"],
  "aminoleban-oral-p10-1": ["aminoleban", "อะมิโนเลแบน"],
  "neo-mune-p13-1": ["นีโอมูน", "นีโอมูนน์"],
  "oral-impact-p13-2": ["ออรัลอิมแพค", "ออรัลอิมแพคท์"],
  "supportan-p14-3": ["ซัพพอร์แทน"],
  "souvenaid-p15-1": ["ซูวีเนด", "ซูวีเนดด์"],
  "peptamen-hp-p16-1": ["เปปทาเมนเอชพี"],
  "vital-peptide-p16-2": ["ไวทัลเปปไทด์"]
};

function compact(text: string): string {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "");
}

function productKey(text: string): string {
  let key = compact(text);
  // Replace only a leading Thai brand, then transliterate known variant names.
  for (const [brand, spellings] of Object.entries(brandAliases)) {
    const spelling = spellings.map(compact).find((alias) => key.startsWith(alias));
    if (spelling) {
      key = brand + key.slice(spelling.length);
      break;
    }
  }
  for (const [thai, latin] of variantAliases) key = key.replaceAll(compact(thai), latin);
  return key;
}

function productForm(text: string): Formula["physicalForm"] | undefined {
  const form = text.match(formPattern)?.slice(1).find(Boolean);
  if (!form) return;
  return /^(?:ผง|ชง|powder)$/iu.test(form) ? "powder" : "ready-to-drink";
}

const familyKeys = Object.keys(brandAliases);
const entries = enteralFormulas.map((formula) => {
  const names = [formula.name, formula.name.replace(formPattern, ""), ...(aliases[formula.id] ?? [])];
  const flavors = formula.flavor.split(",").map((flavor) => flavor.trim()).filter(Boolean);
  return {
    formula,
    keys: [...names, ...names.flatMap((name) => flavors.map((flavor) => `${name} ${flavor}`))].map(productKey)
  };
});
const mentionTerms = [...new Set([
  ...familyKeys.filter((family) => family !== "once"),
  ...enteralFormulas.map(({ name }) => name.replace(formPattern, "").toLowerCase()),
  ...Object.values(brandAliases).flat(),
  ...Object.values(aliases).flat()
])].map((term) => term.normalize("NFKC"));
const latinMention = new RegExp(
  "(?<![a-z])(?:" + mentionTerms.filter((term) => !/[\u0E00-\u0E7F]/u.test(term))
    .map((term) => term.split(/[\W_]+/u).filter(Boolean).join("[\\s-]*")).join("|") + ")(?![a-z])",
  "iu"
);

function matchingProducts(text: string): Formula[] {
  const form = productForm(text);
  const key = productKey(text.replace(formPattern, ""));
  const exact = entries.filter((entry) => entry.keys.includes(key));
  const labelMatch = form && text.includes("(") ? exact.find(({ formula }) => compact(formula.name) === compact(text)) : undefined;
  if (labelMatch) return [labelMatch.formula];
  const matches = familyKeys.includes(key) || key === "glucernasr"
    ? entries.filter((entry) => entry.keys.some((name) => name.startsWith(key))) : exact;
  return matches.map(({ formula }) => formula).filter((formula) => !form || formula.physicalForm === form);
}

function numericAmount(text: string): number {
  if (/^(?:ครึ่ง|half)$/iu.test(text)) return 0.5;
  const fraction = text.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/u);
  return fraction ? Number(fraction[1] ?? 0) + Number(fraction[2]) / Number(fraction[3]) : Number(text);
}

function readDescription(raw: string): Draft & { category: boolean } {
  let text = raw.normalize("NFKC").toLowerCase().replace(/[๐-๙]/g, (digit) => String(digit.charCodeAt(0) - 0x0e50))
    .replace(/\s*(?:ครับ|ค่ะ|คะ|จ้า)[.!?]*$/u, "").trim()
    .replace(/^(?:(?:บันทึก(?:ว่า)?|ทาน|รับประทาน|กิน|ดื่ม|ชง(?!ตาม|เหมือน)|มื้อนี้|รุ่น)\s*)+/u, "");
  const category = categoryPattern.test(text);
  text = text.replace(categoryPattern, "").replace(/^\s*[:：-]\s*/u, "").trim();
  let standardMix = standardMixPattern.test(text);
  text = text.replace(standardMixPattern, "").replace(/[\s,;·]+$/u, "");
  const match = text.match(portionPattern);
  const unit = (Object.keys(unitPatterns) as Unit[]).find((unit) => match?.groups?.[unit]);
  const portion = match && unit ? { amount: numericAmount(match[1]), unit, text: match[0] } : null;
  if (match && portion) text = text.slice(0, match.index).trim();
  standardMix ||= standardMixPattern.test(text);
  const product = text.replace(standardMixPattern, "").replace(/[\s,;·]+$/u, "");
  return { product, portion, standardMix, category };
}

function servingRatio(formula: Formula, portion: Portion): number | null {
  const { serving } = formula;
  const { amount, unit } = portion;
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (unit === "serving" || unit === serving.packageUnit) return amount;
  if (unit === "scoop" && serving.scoops) return amount / serving.scoops;
  if (unit === "gram" && serving.dryGramPerMeasure) {
    return amount / (serving.dryGramPerMeasure * (serving.scoops ?? 1));
  }
  if (unit === "ml" && serving.volumeMl) return amount / serving.volumeMl;
  return null;
}

function portionExample(formula: Formula): string {
  const { serving } = formula;
  if (serving.scoops) return `${serving.scoops} ช้อนตวง`;
  if (serving.packageUnit) return `1 ${unitLabels[serving.packageUnit]}`;
  return "1 หน่วยบริโภคตามฉลาก";
}

function formulaDisplayName(formula: Formula): string {
  return formula.name === "Prosure"
    ? `Prosure ${formula.physicalForm === "powder" ? "ผง" : "พร้อมดื่ม"}`
    : formula.name;
}

function calculateEnteralMeal(formula: Formula, portion: Portion, ratio: number, standardMix: boolean) {
  const energy = formula.serving.energyKcal * ratio;
  const round = (value: number) => Number(value.toFixed(2));
  const nutrientScale = energy / 1000;
  const name = formulaDisplayName(formula);
  const volumeNote = portion.unit === "ml" && standardMix && formula.physicalForm === "powder" ? " ชงตามฉลาก" : "";
  return {
    analysis_status: "ok" as const,
    dish_name: { th: name, en: name },
    portion_description: `${portion.amount} ${unitLabels[portion.unit]}${volumeNote} · คลัง Enteral Nutrition ของ SIGJ Medicine (หน้า ${formula.sourcePage})\nน้ำตาลรวม: ไม่มีข้อมูลในคลังสูตร`,
    nutrients: {
      calories_kcal: round(energy),
      protein_g: round(formula.serving.proteinG * ratio),
      carbs_g: round(formula.per1000Kcal.carbsG * nutrientScale),
      fat_g: round(formula.per1000Kcal.fatG * nutrientScale),
      fiber_g: round(formula.per1000Kcal.fiberG * nutrientScale),
      sugar_g: null
    },
    health_rating: { score: null, comment: "" }
  };
}

export function resolveEnteralMeal(text: string): EnteralMealResult {
  const draft = readDescription(text);
  const { product, portion, standardMix, category } = draft;
  const candidates = matchingProducts(product);
  if (!candidates.length) {
    const normalized = text.normalize("NFKC");
    const mentionsProduct = latinMention.test(normalized) ||
      mentionTerms.some((term) => /[\u0E00-\u0E7F]/u.test(term) && normalized.includes(term));
    if (!category && !mentionsProduct) return { kind: "other" };
    return {
      kind: "clarify",
      message: "ขอชื่อรุ่นเต็มตามฉลากและปริมาณที่กินจริง 1 รายการต่อข้อความครับ เช่น “อาหารทางการแพทย์ Ensure Gold 6 ช้อนตวง” ยังไม่ได้บันทึกรายการนี้ครับ",
      ...(category && !product ? { draft } : {})
    };
  }
  if (candidates.length > 1) {
    const variants = candidates.map(formulaDisplayName).join(", ");
    return {
      kind: "clarify", draft,
      message: `ขอชื่อรุ่นอาหารทางการแพทย์ตามฉลากครับ รุ่นในคลังที่ตรงกับชื่อนี้ ได้แก่ ${variants} ยังไม่ได้บันทึกรายการนี้ครับ`
    };
  }
  const formula = candidates[0];
  const ratio = portion && servingRatio(formula, portion);
  if (!portion || !ratio || !Number.isFinite(formula.serving.energyKcal * ratio)) {
    return {
      kind: "clarify", draft,
      message: `ขอปริมาณที่กินของ ${formulaDisplayName(formula)} พร้อมหน่วยครับ เช่น ${portionExample(formula)} ยังไม่ได้บันทึกรายการนี้ครับ`
    };
  }
  if (portion.unit === "ml" && formula.physicalForm === "powder" && !standardMix) {
    return {
      kind: "clarify", draft,
      message: `${formulaDisplayName(formula)} ชงตามสัดส่วนบนฉลากไหมครับ ถ้าใช่พิมพ์ “ชงตามฉลาก” ถ้าชงต่างจากฉลาก ขอปริมาณผงที่กินจริงพร้อมหน่วย เช่น ช้อนตวงหรือกรัมครับ ยังไม่ได้บันทึกรายการนี้ครับ`
    };
  }
  return {
    kind: "resolved",
    analysis: calculateEnteralMeal(formula, portion, ratio, standardMix),
    source: {
      ...enteralFormulaSource, formulaId: formula.id, sourcePage: formula.sourcePage,
      amount: portion.amount, unit: portion.unit, standardMix
    }
  };
}

export function canBeEnteralFollowUp(text: string): boolean {
  const reply = readDescription(text);
  if (!reply.product) return Boolean(reply.portion || reply.standardMix);
  const key = productKey(reply.product.replace(formPattern, ""));
  return Boolean(productForm(reply.product) && !key) ||
    (key.length >= 2 && entries.some(({ keys }) =>
      keys.some((name) => name.endsWith(key) || familyKeys.some((family) => name.startsWith(family + key)))));
}

export function completeEnteralMealText(originalText: string, replyText: string): string | null {
  const original = resolveEnteralMeal(originalText);
  if (original.kind !== "clarify" || !original.draft) return null;
  const { draft } = original;
  const reply = readDescription(replyText);
  let product = draft.product;
  if (reply.product) {
    const originalMatches = matchingProducts(draft.product);
    const variants = [reply.product, `${draft.product} ${reply.product}`];
    const match = variants.find((candidate) => {
      const products = matchingProducts(candidate);
      return products.length === 1 &&
        (!draft.product || originalMatches.some((formula) => formula.id === products[0].id));
    });
    if (!match) return null;
    product = match;
  } else if (!reply.portion && !reply.standardMix) {
    return null;
  }
  const portion = reply.portion ?? draft.portion;
  return [product || "อาหารทางการแพทย์", portion?.text, reply.standardMix || draft.standardMix ? "ชงตามฉลาก" : ""]
    .filter(Boolean).join(" ");
}
