const assert = require("node:assert/strict");
const { test } = require("node:test");
const { enteralFormulas } = require("../services/backend/lib/enteral-formula-catalog.js");
const {
  canBeEnteralFollowUp,
  completeEnteralMealText,
  resolveEnteralMeal
} = require("../services/backend/lib/enteral-meal.js");

test("all 41 SIGJ products can be selected at their documented serving", () => {
  assert.equal(enteralFormulas.length, 41);
  for (const formula of enteralFormulas) {
    const label = formula.name === "Prosure"
      ? `Prosure ${formula.physicalForm === "powder" ? "ผง" : "พร้อมดื่ม"}` : formula.name;
    const result = resolveEnteralMeal(`${label} 1 serving`);
    assert.equal(result.kind, "resolved", label);
    assert.equal(result.source.formulaId, formula.id, label);
    assert.equal(result.source.sourcePage, formula.sourcePage, label);
    assert.equal(result.analysis.nutrients.calories_kcal, formula.serving.energyKcal, label);
    assert.equal(result.analysis.nutrients.protein_g, formula.serving.proteinG, label);
    assert.equal(result.analysis.nutrients.sugar_g, null, label);
    assert.equal(result.analysis.health_rating.score, null, label);
  }
});

test("uses exact formula and the matching serving unit", () => {
  const cases = [
    ["Ensure Gold 6 ช้อน", "ensure-gold-p3-2", 262, 10.5],
    ["เอนชัวร์โกลด์วานิลลา ๓ ช้อนตวงครับ", "ensure-gold-p3-2", 131, 5.25],
    ["อาหารทางการแพทย์เอนชัวร์โกลด์ 6 ช้อน", "ensure-gold-p3-2", 262, 10.5],
    ["Ensure Gold 60.6 กรัม", "ensure-gold-p3-2", 262, 10.5],
    ["กิน Glucerna SR Liquid 1/2 ขวด", "glucerna-sr-liquid-bott-p7-1", 106.5, 4.85],
    ["Prosure พร้อมดื่ม 110 มล.", "prosure-p14-2", 140, 7.3],
    ["Nepro HP 1 กระป๋อง", "nepro-hp-liquid-p12-2", 425, 19.1],
    ["Optifast ครึ่งซอง", "optifast-p6-2", 107.5, 10]
  ];
  for (const [input, formulaId, calories, protein] of cases) {
    const result = resolveEnteralMeal(input);
    assert.equal(result.kind, "resolved", input);
    assert.equal(result.source.formulaId, formulaId, input);
    assert.equal(result.analysis.nutrients.calories_kcal, calories, input);
    assert.equal(result.analysis.nutrients.protein_g, protein, input);
  }
  assert.deepEqual(resolveEnteralMeal("Ensure Gold 6 ช้อน").analysis.nutrients, {
    calories_kcal: 262, protein_g: 10.5, carbs_g: 34.19, fat_g: 8.49, fiber_g: 2.41, sugar_g: null
  });
});

test("asks when product, preparation or consumption amount is ambiguous", () => {
  for (const input of [
    "Ensure 1 แก้ว", "Ensure 6 ช้อน", "Ensure Gold", "Ensure Gold 0 ช้อน",
    "Ensure Gold 6-7 ช้อน", "Ensure Gold 230 มล.", "Ensure Gold 6 ช้อนกับไข่ต้ม",
    "Ensure Gold Ultra 6 ช้อน", "อาหารทางการแพทย์ XYZ 200 มล.",
    "Nepro 1 กระป๋อง", "Prosure 1 ขวด", "Glucerna SR 1 serving",
    "Oral Impact 250 มล.", "Nepro HP 1 ช้อน"
  ]) {
    const result = resolveEnteralMeal(input);
    assert.equal(result.kind, "clarify", input);
    assert.match(result.message, /ยังไม่ได้บันทึก/, input);
  }
  for (const input of ["ข้าวกับหมูผัด 1 จาน", "วิตามิน D 1 เม็ด", "นมจืด 200 มล.", "Once upon a time"]) {
    assert.equal(resolveEnteralMeal(input).kind, "other", input);
    assert.equal(canBeEnteralFollowUp(input), false, input);
  }
});

test("missing details can be supplied in a reply while retaining the original details", () => {
  const cases = [
    ["Ensure 6 ช้อน", "Gold", "ensure-gold-p3-2", 262],
    ["Ensure Gold", "6 ช้อน", "ensure-gold-p3-2", 262],
    ["Ensure Gold 230 มล.", "ชงตามฉลาก", "ensure-gold-p3-2", 262],
    ["Prosure", "พร้อมดื่ม ครึ่งขวด", "prosure-p14-2", 140],
    ["Fresubin DM Drink", "1/2 ขวด", "fresubin-dm-drink-p9-1", 150]
  ];
  for (const [first, reply, formulaId, calories] of cases) {
    assert.equal(canBeEnteralFollowUp(reply), true, reply);
    const result = resolveEnteralMeal(completeEnteralMealText(first, reply));
    assert.equal(result.kind, "resolved", reply);
    assert.equal(result.source.formulaId, formulaId, reply);
    assert.equal(result.analysis.nutrients.calories_kcal, calories, reply);
  }
  assert.equal(completeEnteralMealText("Ensure Gold", "Nepro HP 1 กระป๋อง"), null);
  assert.equal(completeEnteralMealText("Ensure Gold 6 ช้อนกับไข่ต้ม", "3 ช้อน"), null);
});

test("image prompt carries the Thai evidence rule and existing sauce/correction guidance", async (t) => {
  const { callGeminiMealAnalysis } = require("../services/backend/lib/ai-provider.js");
  const prompts = [];
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    const body = JSON.parse(options.body);
    prompts.push(body.contents[0].parts[0].text);
    const analysis = {
      analysis_status: "ok",
      dish_name: { th: "ข้าวกับหมูผัด", en: "Rice with stir-fried pork" },
      portion_description: "มีซอสสีเข้มเล็กน้อย",
      nutrients: { calories_kcal: 300, protein_g: 20, carbs_g: 35, fat_g: 9 },
      health_rating: { score: 5, comment: "" }
    };
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(analysis) }] } }] });
  });
  const agent = { agentId: "mealAnalysis", provider: "gemini", model: "test", promptVersion: "test", temperature: 0, enabled: true };
  const request = { userId: "test", source: "line", inputType: "image", imageBase64: "dGVzdA==" };
  await callGeminiMealAnalysis({ ...request, userCorrection: "ใส่ซอสหอยนางรม" }, { gemini: "mock" }, agent);
  assert.match(prompts[0], /Dark sauce, chili, minced meat.*do not establish ผัดกะเพรา/);
  assert.match(prompts[0], /มีซอสสีเข้มเล็กน้อย/);
  assert.match(prompts[0], /balsamic glaze, syrup, honey, soy, and oil/);
  assert.match(prompts[0], /USER CORRECTION.*ใส่ซอสหอยนางรม/);
  await callGeminiMealAnalysis({ ...request, inputType: "text", imageBase64: undefined, text: "ไข่ต้ม" }, { gemini: "mock" }, agent);
  assert.doesNotMatch(prompts[1], /do not establish ผัดกะเพรา/);
});
