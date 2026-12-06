// Course presentation (ARTI 402) for the paper in submission/, in the NeuroState epilepsy-meeting style.
// Figures: presentation/img/ (make_dark_figures.py draws them from results/).
//   PPTX_SKILL=<pptx skill dir> node build_presentation.js NeuroState_Presentation.pptx
const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "NeuroState_Presentation.pptx";
const img = (n) => path.join(__dirname, "img", n + ".png");

const HEX = { bg: "121A21", cream: "ECE6DA", card: "1B2630", muted: "A9B3BC", amber: "F0B45A", blue: "6FA8DC", coral: "E0806A", green: "7CC08B", violet: "B48CD9", line: "2E3A46", dim: "5B6B78" };
const THEME = {
  name: "NeuroState Night", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: HEX.bg, lt1: HEX.cream, dk2: HEX.card, lt2: HEX.muted, accent1: HEX.amber, accent2: HEX.blue, accent3: HEX.coral, accent4: HEX.green, accent5: HEX.violet, accent6: HEX.line, hlink: HEX.amber, folHlink: HEX.muted },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Do EEG Microstates Improve EEGNet?";
pres.author = "ARTI 402 project team";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const BG = C.text1, CREAM = C.background1, CARD = C.text2, MUTED = C.background2;
const AMBER = C.accent1, BLUE = C.accent2, CORAL = C.accent3, GREEN = C.accent4, VIOLET = C.accent5, LINE = C.accent6;
const M = 0.6;
const STATE = { A: BLUE, B: AMBER, C: GREEN, D: CORAL };

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: HEX.bg },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.55, w: 9, h: 0.3, fontSize: 11, bold: true, color: AMBER, charSpacing: 4, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 1.0, w: 7.6, h: 1.9, fontFace: "Cambria", italic: true, fontSize: 44, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.0, w: 7.2, h: 0.9, fontSize: 16, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.bg },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.4, w: 9.5, h: 0.3, fontSize: 11, bold: true, color: AMBER, charSpacing: 4, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.72, w: 12.1, h: 0.7, fontFace: "Cambria", italic: true, fontSize: 30, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "tag", type: "body", x: 10.85, y: 0.36, w: 1.9, h: 0.32, fontSize: 9, bold: true, color: CREAM, charSpacing: 3, align: "center", valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 7.05, w: 0.55, h: 0.28, fontSize: 10, color: MUTED, align: "right" },
});

// ---------- helpers ----------
let nObj = 0;
const id = (p) => `${p}_${++nObj}`;
function text(s, t, o) { s.addText(t, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: CREAM, valign: "top", objectName: id("text") }, o)); }
function card(s, x, y, w, h, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r || 0.08, fill: { color: o.fill || CARD }, line: { color: o.line || LINE, width: o.lineW || 0.75 }, objectName: id("card") });
}
function head(s, kicker, ttl, tag) {
  s.addText(kicker.toUpperCase(), { placeholder: "kicker" });
  s.addText(ttl, { placeholder: "title" });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.85, y: 0.36, w: 1.9, h: 0.32, rectRadius: 0.16, fill: { color: BG }, line: { color: MUTED, width: 0.75 }, objectName: id("tagpill") });
  s.addText(tag.toUpperCase(), { placeholder: "tag" });
}
const source = (s, t) => text(s, t, { x: M, y: 7.02, w: 11.2, h: 0.3, fontSize: 9, color: C.background2, italic: true });
function stat(s, x, y, w, h, num, label, color) {
  card(s, x, y, w, h);
  text(s, num, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.75, fontFace: "Cambria", fontSize: 34, color: color || AMBER });
  text(s, label, { x: x + 0.25, y: y + 0.98, w: w - 0.5, h: h - 1.1, fontSize: 13, color: MUTED });
}
function info(s, x, y, w, h, hd, body, o = {}) {
  card(s, x, y, w, h, o);
  text(s, hd, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: 0.35, fontSize: 15, bold: true, color: o.headColor || CREAM });
  text(s, body, { x: x + 0.25, y: y + 0.6, w: w - 0.5, h: h - 0.75, fontSize: 13, color: MUTED });
}
const label = (s, t, x, y, w, color) => text(s, t.toUpperCase(), { x, y, w, h: 0.28, fontSize: 10, bold: true, charSpacing: 3, color: color || AMBER });
// coloured A-D cells; letters: string like "AABBBCDD"
function strip(s, x, y, letters, cw, h, o = {}) {
  [...letters].forEach((L, i) => {
    s.addShape(pres.shapes.RECTANGLE, { x: x + i * (cw + (o.gap ?? 0.04)), y, w: cw, h, fill: { color: STATE[L] }, line: { color: STATE[L] }, objectName: id("cell") });
    if (!o.noLetters) text(s, L, { x: x + i * (cw + (o.gap ?? 0.04)), y, w: cw, h, align: "center", valign: "middle", fontSize: o.fs || Math.min(14, h * 28), bold: true, color: BG });
  });
}
function chip(s, L, x, y, size) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: size, h: size, rectRadius: 0.05, fill: { color: STATE[L] }, line: { color: STATE[L] }, objectName: id("chip") });
  text(s, L, { x, y, w: size, h: size, align: "center", valign: "middle", fontSize: size * 30, bold: true, color: BG });
}
const map = (s, L, x, y, size) => s.addImage({ path: img("map_" + L), x, y, w: size, h: size, altText: `Group microstate map ${L}`, objectName: id("map") });
const arrow = (s, x, y, w) => text(s, "→", { x, y, w: w || 0.3, h: 0.4, align: "center", valign: "middle", fontSize: 18, color: AMBER });
const content = (section) => pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", catAxisLabelColor: HEX.cream, valAxisLabelColor: HEX.muted, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12, dataLabelColor: HEX.cream };
const TEAM = "Nawaf Mohammed Alghamdi (Leader)  ·  Mohammed Saeed Alamodi  ·  Abdulaziz Khaled Alhassan  ·  Maan Abdullah Alghamdi  ·  Jaber Saleh Alsaikhan";

// =============== 1. Title ===============
pres.addSection({ title: "Introduction" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Introduction" });
s.addText("ARTI 402: DEEP LEARNING  ·  COURSE PROJECT", { placeholder: "kicker" });
s.addText("Do EEG microstates improve EEGNet?", { placeholder: "title" });
s.addText("A preregistered, subject-wise comparison for Alzheimer's disease classification from resting-state EEG", { placeholder: "body" });
// right: four real maps + a sequence
["A", "B", "C", "D"].forEach((L, i) => { map(s, L, 8.75 + (i % 2) * 2.05, 0.95 + Math.floor(i / 2) * 2.05, 1.75); chip(s, L, 8.75 + (i % 2) * 2.05, 0.95 + Math.floor(i / 2) * 2.05, 0.36); });
text(s, "maps → sequence", { x: 8.75, y: 5.1, w: 3.8, h: 0.3, fontSize: 11, color: MUTED });
strip(s, 8.75, 5.45, "AABBBCDD", 0.42, 0.42);
text(s, "Our four group microstate maps (65 subjects)", { x: 8.75, y: 5.98, w: 3.9, h: 0.3, fontSize: 10, color: MUTED });
// agenda
[["01", "Microstates and the data", "What microstates are, and the dataset"], ["02", "Models and fair testing", "Four models, tested by person"], ["03", "Results and next steps", "What we found; testing on new data"]].forEach((a, i) => {
  const x = M + i * 2.5;
  text(s, a[0], { x, y: 4.25, w: 2.3, h: 0.3, fontSize: 11, bold: true, color: AMBER });
  s.addShape(pres.shapes.LINE, { x, y: 4.6, w: 2.3, h: 0, line: { color: LINE, width: 0.75 }, objectName: id("rule") });
  text(s, a[1], { x, y: 4.72, w: 2.3, h: 0.35, fontSize: 14, bold: true });
  text(s, a[2], { x, y: 5.1, w: 2.3, h: 0.55, fontSize: 12, color: MUTED });
});
text(s, [{ text: TEAM, options: { breakLine: true } }, { text: "College of Computer Science and IT, Imam Abdulrahman Bin Faisal University, Dammam  ·  github.com/Mg2n/NeuroState", options: { color: MUTED } }], { x: M, y: 6.55, w: 12.1, h: 0.6, fontSize: 11 });
s.addNotes("Speaker: Nawaf (slides 1-4, about 3.5 minutes).\n\nGood morning. We are Nawaf, Mohammed, Abdulaziz, Maan and Jaber. Our project asks one question: if we give a deep network for EEG extra information about microstates, the brain's recurring scalp patterns, does it classify Alzheimer's disease better? The four maps on the right are the ones we found in our data. We will explain what they are, how we tested our models fairly, and what we found, including where our own idea did not win.");

// =============== 2. Problem ===============
s = content("Introduction");
head(s, "Background · the problem", "EEG is cheap, but results are often too good to be true", "Background");
stat(s, M, 1.75, 3.8, 1.9, "99.8%", "test accuracy when windows from the same person were in both training and test", CORAL);
stat(s, M + 4.1, 1.75, 3.8, 1.9, "53.0%", "the same CNN when every person was kept on one side of the split", GREEN);
stat(s, M + 8.2, 1.75, 3.9, 1.9, "Many rows", "trying many variants on the same splits: the best row may simply be lucky", AMBER);
info(s, M, 3.95, 5.95, 2.1, "Why EEG for Alzheimer's?", "Resting-state EEG is safe, cheap and widely available. Alzheimer's slows brain rhythms, which EEG can measure. Deep networks such as EEGNet learn features straight from the signal.");
info(s, M + 6.15, 3.95, 5.95, 2.1, "The two risks we control", "1. Subject leakage: the same person in training and test inflates accuracy.\n2. Selection: picking the best of many variants and reporting it as the result.", { headColor: AMBER });
card(s, M, 6.25, 12.1, 0.6, { fill: BG, line: AMBER });
text(s, [{ text: "Our answer: ", options: { bold: true, color: AMBER } }, { text: "split every test by person, and fix the final models and analysis before running them.", options: {} }], { x: M + 0.3, y: 6.25, w: 11.5, h: 0.6, valign: "middle", fontSize: 14 });
source(s, "Brookshire et al. 2024, Front. Neurosci.: a published CNN re-used on 49 dementia vs 49 subjective cognitive impairment subjects.");
s.addNotes("Speaker: Nawaf.\n\nEEG is cheap and safe, so it is attractive for Alzheimer's research. But deep learning results on EEG are often inflated. Brookshire and colleagues re-used a published CNN: with windows from the same person in training and test it scored 99.8 percent; with people kept apart, 53 percent. A second risk is selection: if you try many variants on the same splits, the best one is partly luck. Our design controls both.");

// =============== 3. What is a microstate ===============
s = content("Introduction");
head(s, "Basics · what is a microstate?", "The scalp pattern holds steady, then switches", "Basics");
const colX = [M, M + 3.1, M + 6.2, M + 9.3];
["1  Many channels", "2  A scalp map at each instant", "3  A few patterns recur", "4  A sequence"].forEach((t, i) => text(s, t, { x: colX[i], y: 1.65, w: 2.9, h: 0.3, fontSize: 13, bold: true }));
s.addImage({ path: img("schematic_eeg"), x: M, y: 2.05, w: 2.6, h: 1.75, altText: "Schematic multichannel EEG traces", objectName: id("schem") });
map(s, "C", colX[1] + 0.55, 2.0, 1.7);
["A", "B", "C", "D"].forEach((L, i) => { map(s, L, colX[2] + i * 0.72, 2.2, 0.68); chip(s, L, colX[2] + i * 0.72 + 0.2, 2.95, 0.28); });
strip(s, colX[3], 2.6, "AABBBCDD", 0.3, 0.36, { gap: 0.03, fs: 11 });
arrow(s, colX[1] - 0.4, 2.7); arrow(s, colX[2] - 0.4, 2.7); arrow(s, colX[3] - 0.4, 2.7);
[["Ordinary multichannel EEG, 19 electrodes, sampled 128 times per second (schematic)"], ["At an instant, all electrodes together form one voltage map over the scalp"], ["About four maps recur; we learn them from the training subjects"], ["Every moment gets the letter of its closest map"]].forEach((t, i) => text(s, t[0], { x: colX[i], y: 3.95, w: 2.85, h: 0.6, fontSize: 12, color: MUTED }));
info(s, M, 4.75, 3.9, 1.95, "What it is", "A brief period, tens of milliseconds, when the voltage pattern over the whole scalp stays roughly the same before switching.");
info(s, M + 4.1, 4.75, 3.9, 1.95, "What we measure", "How long each state lasts, how often it appears, how much time it covers, and which state follows which.");
info(s, M + 8.2, 4.75, 3.9, 1.95, "What it is not", "Not a spike or another waveform sign, and not a diagnosis. It describes how background EEG is organised over time.");
source(s, "Maps: our group maps (all 65 AD and HC subjects). They match the published Koenig 2002 A-D maps at |r| 0.90-0.99. Background: Michel & Koenig 2018.");
s.addNotes("Speaker: Nawaf.\n\nWhat is a microstate? Start with ordinary multichannel EEG. At any instant, all the electrodes together form one voltage map over the scalp. It turns out that about four maps keep coming back, called A to D. If we label every moment with its closest map, the recording becomes a sequence of letters. A microstate is one of these short stable periods, tens of milliseconds long. It is not a spike and not a diagnosis: it describes how the background EEG is organised.");

// =============== 4. Parameters ===============
s = content("Introduction");
head(s, "Basics · microstate parameters", "Four simple numbers describe the sequence", "Basics");
const seq = [["A", 80], ["B", 100], ["C", 90], ["D", 120], ["A", 70], ["C", 100], ["B", 110], ["D", 90], ["A", 80], ["C", 60], ["B", 100]];
const tx = M, tw = 12.1; let acc = 0;
seq.forEach(([L, d]) => {
  const x = tx + (acc / 1000) * tw, w = (d / 1000) * tw;
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.7, w: w - 0.03, h: 0.5, fill: { color: STATE[L] }, line: { color: STATE[L] }, objectName: id("seg") });
  text(s, L, { x, y: 1.7, w: w - 0.03, h: 0.5, align: "center", valign: "middle", fontSize: 14, bold: true, color: BG });
  acc += d;
});
[0, 200, 400, 600, 800, 1000].forEach((t) => text(s, String(t), { x: tx + (t / 1000) * tw - 0.3, y: 2.25, w: 0.6, h: 0.25, align: "center", fontSize: 10, color: MUTED }));
text(s, "Illustrative 1-second sequence (time in ms), to show how each number is counted", { x: tx, y: 2.52, w: 9, h: 0.28, fontSize: 11, color: MUTED, italic: true });
const params = [
  ["Duration", "Average length of one visit", "B: (100+110+100) ÷ 3 ≈ 103 ms"],
  ["Occurrence", "Separate visits per second", "A, B, C: 3 visits · D: 2"],
  ["Coverage", "Share of total time in a state", "B: 310 of 1,000 ms = 31%"],
  ["Transitions", "Which state comes next, as a probability", "After D, always A (2 of 2)"],
];
params.forEach((p, i) => {
  const x = M + i * 3.07, y = 3.0, w = 2.9, h = 2.55;
  card(s, x, y, w, h);
  text(s, p[0], { x: x + 0.25, y: y + 0.22, w: w - 0.5, h: 0.4, fontSize: 17, bold: true, color: AMBER });
  text(s, p[1], { x: x + 0.25, y: y + 0.7, w: w - 0.5, h: 0.6, fontSize: 13, color: MUTED });
  card(s, x + 0.2, y + 1.55, w - 0.4, 0.75, { fill: BG });
  text(s, p[2], { x: x + 0.3, y: y + 1.55, w: w - 0.6, h: 0.75, valign: "middle", fontSize: 12 });
});
card(s, M, 5.8, 12.1, 0.85, { fill: BG, line: AMBER });
text(s, [{ text: "For machine learning: ", options: { bold: true, color: AMBER } }, { text: "4 states × 3 measures + 12 transition probabilities = 24 numbers per person, the features of our baseline model.", options: {} }], { x: M + 0.3, y: 5.8, w: 11.5, h: 0.85, valign: "middle", fontSize: 15 });
source(s, "Illustrative values. Real recordings are computed the same way (Pycrostates 0.6.1).");
s.addNotes("Speaker: Nawaf.\n\nFrom the sequence we compute four kinds of numbers. Duration: how long one visit lasts on average; here state B lasts about 103 milliseconds. Occurrence: how many visits per second. Coverage: the share of time in each state; B covers 31 percent. Transitions: which state follows which; here D is always followed by A. Four states times three measures, plus 12 transition probabilities, gives 24 numbers per person. That is the input of our simplest model. Mohammed will now explain our objectives and methods.");

// =============== 5. Objectives ===============
pres.addSection({ title: "Methodology" });
s = content("Methodology");
head(s, "Project objectives · research question", "Do microstates improve a compact EEG network?", "Objectives");
[["1", "One public dataset", "All subjects and windows kept; settings, seeds and versions saved with every result."],
 ["2", "Strict subject-wise splits", "Every person on one side only; maps and early stopping from training subjects only."],
 ["3", "A fair comparison", "Microstate baseline vs EEGNet vs our hybrid, reporting every result, even when the hybrid loses."],
 ["4", "Preregistered headline", "Final models and analysis fixed before running them on new, unused splits."],
 ["5", "Measure leakage", "Show how much a random window split would inflate the result."]].forEach((o, i) => {
  const x = M + i * 2.46, y = 1.75, w = 2.3, h = 3.75;
  card(s, x, y, w, h);
  text(s, o[0], { x: x + 0.25, y: y + 0.2, w: 0.8, h: 0.7, fontFace: "Cambria", italic: true, fontSize: 34, color: AMBER });
  text(s, o[1], { x: x + 0.25, y: y + 1.0, w: w - 0.45, h: 0.65, fontSize: 15, bold: true });
  text(s, o[2], { x: x + 0.25, y: y + 1.7, w: w - 0.45, h: h - 1.85, fontSize: 13, color: MUTED });
});
card(s, M, 5.8, 12.1, 0.85, { fill: BG, line: AMBER });
text(s, "No target accuracy was set in advance: the goal is an honest answer to the question, not a particular score.", { x: M + 0.3, y: 5.8, w: 11.5, h: 0.85, valign: "middle", fontSize: 15, italic: true });
source(s, "Research question: do EEG microstate features improve a compact raw-EEG CNN for AD vs HC under strict subject-wise evaluation?");
s.addNotes("Speaker: Mohammed (slides 5-8, about 3.5 minutes).\n\nOur research question: do microstate features improve a compact raw-EEG network, EEGNet, under strict subject-wise evaluation? We set five objectives: one public dataset with everything recorded; every person on one side of each split; a fair three-way comparison where we report every result; a preregistered headline run; and a measurement of leakage. We did not set a target accuracy.");

// =============== 6. Data ===============
s = content("Methodology");
head(s, "Data acquisition and preprocessing", "OpenNeuro ds004504: resting EEG with eyes closed", "Data");
stat(s, M, 1.75, 2.85, 1.75, "88", "people: 36 Alzheimer's, 23 frontotemporal dementia, 29 healthy");
stat(s, M + 3.08, 1.75, 2.85, 1.75, "65", "in the main task: 36 AD vs 29 healthy controls (HC)");
stat(s, M + 6.16, 1.75, 2.85, 1.75, "19", "scalp electrodes, recorded at 500 Hz");
stat(s, M + 9.24, 1.75, 2.86, 1.75, "CC0", "open licence; approved by the course coordinator as a non-Kaggle source");
const prep = [["Already cleaned", "The dataset authors applied a 0.5-45 Hz filter, artifact subspace reconstruction and ICA."], ["Average reference", "19 channels in one order; each instant's mean subtracted from every electrode."], ["Two copies at 128 Hz", "1-40 Hz for EEGNet; 2-20 Hz for microstates. All 88 passed our checks."], ["4-second windows", "19 channels × 512 samples: the unit the networks read."]];
prep.forEach((p, i) => {
  const x = M + i * 3.07, y = 3.8, w = 2.75;
  card(s, x, y, w, 1.85, i === 3 ? { line: AMBER } : {});
  text(s, String(i + 1), { x: x + 0.22, y: y + 0.18, w: 0.4, h: 0.4, fontFace: "Cambria", italic: true, fontSize: 20, color: AMBER });
  text(s, p[0], { x: x + 0.6, y: y + 0.22, w: w - 0.8, h: 0.35, fontSize: 14, bold: true });
  text(s, p[1], { x: x + 0.22, y: y + 0.7, w: w - 0.42, h: 1.1, fontSize: 12, color: MUTED });
  if (i < 3) arrow(s, x + w, y + 0.7, 0.32);
});
card(s, M, 5.95, 12.1, 0.75, { fill: BG });
text(s, [{ text: "Sanity check: ", options: { bold: true, color: AMBER } }, { text: "as expected in Alzheimer's, relative theta power was higher (0.214 vs 0.095) and alpha lower (0.225 vs 0.438) than in healthy controls.", options: {} }], { x: M + 0.3, y: 5.95, w: 11.5, h: 0.75, valign: "middle", fontSize: 14 });
source(s, "OpenNeuro ds004504 v1.0.9 (Miltiadous et al. 2023), CC0. Preprocessing with MNE-Python 1.13.2.");
s.addNotes("Speaker: Mohammed.\n\nWe used OpenNeuro ds004504: resting, eyes-closed EEG from 88 people on 19 electrodes. Our main task uses the 65 Alzheimer's and healthy subjects. The authors had already cleaned the data. We put the channels in a fixed order, re-referenced to the average, and made two copies at 128 Hz: one for EEGNet and one for microstates. The networks read 4-second windows. As a sanity check, Alzheimer's subjects had more slow theta and less alpha power, as expected.");

// =============== 7. Pipeline ===============
s = content("Methodology");
head(s, "Methodology · the pipeline", "One pipeline: raw EEG to one prediction per person", "Method");
const steps = [["1", "Raw EEG", "19 channels, eyes closed, one recording per person."], ["2", "Clean", "Average reference, 128 Hz, two filtered copies."], ["3", "Microstates", "Four maps fitted on training subjects only (modified k-means)."], ["4", "Features", "24 numbers per person + a 4 × time map-match sequence."], ["5", "Models", "4-s windows into EEGNet and the hybrid; features into the baseline."], ["6", "Prediction", "Window scores averaged into one score per person."]];
const sw = 1.78, gap = 0.284;
steps.forEach((st, i) => {
  const x = M + i * (sw + gap), y = 1.75;
  card(s, x, y, sw, 2.7, i === 5 ? { line: AMBER, lineW: 1.25 } : {});
  text(s, st[0] + "  " + st[1], { x: x + 0.2, y: y + 0.22, w: sw - 0.35, h: 0.4, fontSize: 15, bold: true, color: i === 5 ? AMBER : CREAM });
  text(s, st[2], { x: x + 0.2, y: y + 0.75, w: sw - 0.35, h: 1.6, fontSize: 13, color: MUTED });
  if (i < 5) arrow(s, x + sw, y + 1.1, gap);
});
// what a window and a person score look like
card(s, M, 4.7, 6.9, 2.0);
label(s, "From window scores to one prediction", M + 0.25, 4.88, 6.4);
[["0.81", AMBER], ["0.64", AMBER], ["0.77", AMBER]].forEach((p, i) => { strip(s, M + 0.25 + i * 1.3, 5.3, "ABBCD", 0.2, 0.36, { gap: 0.02, noLetters: true }); text(s, "p = " + p[0], { x: M + 0.25 + i * 1.3, y: 5.72, w: 1.2, h: 0.3, fontSize: 12, color: MUTED }); });
text(s, [{ text: "(0.81 + 0.64 + 0.77) ÷ 3 = 0.74", options: { breakLine: true } }, { text: "0.74 ≥ 0.5 → predicted AD", options: { color: AMBER, bold: true } }], { x: M + 4.15, y: 5.25, w: 2.6, h: 0.8, fontSize: 13 });
text(s, "Window probabilities here are illustrative.", { x: M + 0.25, y: 6.15, w: 6.4, h: 0.3, fontSize: 11, italic: true, color: MUTED });
info(s, M + 7.1, 4.7, 5.0, 0.95, "No leakage by design", "Maps, early stopping and tuning use training subjects only.", { headColor: AMBER });
info(s, M + 7.1, 5.75, 5.0, 0.95, "Validated", "Our microstate code matched our earlier tool at |r| ≥ 0.9996.");
source(s, "Microstates: Pycrostates 0.6.1, K = 4, fitted on global-field-power peaks of the training subjects of each fold.");
s.addNotes("Speaker: Mohammed.\n\nThis is the whole pipeline. Raw EEG is cleaned, then four microstate maps are fitted, always on the training subjects of each fold only, so no test person leaks in. Every sample is compared with the four maps, which gives the 24 features and a sequence a network can read. The networks see 4-second windows, and a person's score is the average of their window scores: for example 0.81, 0.64 and 0.77 average to 0.74, which is above 0.5, so the prediction is Alzheimer's.");

// =============== 8. Models ===============
s = content("Methodology");
head(s, "Model development and training", "Four models, from simple and explainable to deep", "Method");
// native architecture diagram
card(s, M, 1.7, 7.4, 3.3);
label(s, "Our hybrid network", M + 0.25, 1.85, 4);
const bx = (x, y, w, t, sub, col) => { card(s, x, y, w, 0.82, { fill: BG, line: col, r: 0.06 }); text(s, t, { x: x + 0.1, y: y + 0.08, w: w - 0.2, h: 0.3, fontSize: 12, bold: true, align: "center" }); text(s, sub, { x: x + 0.1, y: y + 0.4, w: w - 0.2, h: 0.38, fontSize: 10, color: MUTED, align: "center" }); };
const rowY1 = 2.3, rowY2 = 3.6, bw = 1.25, bxs = [M + 0.25, M + 1.75, M + 3.25];
[["Raw EEG", "19 × 512"], ["Temporal conv", "8 filters"], ["Spatial conv", "+ separable conv"]].forEach((b, i) => { bx(bxs[i], rowY1, bw, b[0], b[1], BLUE); if (i < 2) arrow(s, bxs[i] + bw, rowY1 + 0.2, 0.25); });
[["Microstates", "4 × 512 |r|"], ["1-D conv", "8 filters"], ["1-D conv", "16 filters"]].forEach((b, i) => { bx(bxs[i], rowY2, bw, b[0], b[1], AMBER); if (i < 2) arrow(s, bxs[i] + bw, rowY2 + 0.2, 0.25); });
arrow(s, M + 4.5, rowY1 + 0.55, 0.35); arrow(s, M + 4.5, rowY2 + 0.05, 0.35);
bx(M + 4.9, 2.95, 1.1, "Join", "256 + 32", CREAM);
arrow(s, M + 6.0, 3.15, 0.25);
bx(M + 6.25, 2.95, 0.95, "Linear", "AD / HC", CREAM);
text(s, "EEGNet branch", { x: M + 0.25, y: 3.15, w: 2, h: 0.25, fontSize: 10, color: BLUE });
text(s, "Microstate branch (ours)", { x: M + 0.25, y: 4.45, w: 3, h: 0.25, fontSize: 10, color: AMBER });
const models = [["A · Baseline", "24 microstate features → logistic regression or random forest.", MUTED], ["B · EEGNet", "Compact CNN on raw 4-s windows (top branch only).", BLUE], ["C · Hybrid (ours)", "EEGNet + a microstate CNN branch, joined at the end.", AMBER], ["D · Late fusion", "Mean of EEGNet and logistic-regression probabilities.", CORAL]];
models.forEach((m, i) => {
  const y = 1.7 + i * 0.85;
  card(s, 8.2, y, 4.5, 0.75, i === 2 ? { line: AMBER } : {});
  s.addShape(pres.shapes.OVAL, { x: 8.38, y: y + 0.26, w: 0.22, h: 0.22, fill: { color: m[2] }, line: { color: m[2] }, objectName: id("dot") });
  text(s, m[0], { x: 8.75, y: y + 0.08, w: 3.8, h: 0.3, fontSize: 13, bold: true });
  text(s, m[1], { x: 8.75, y: y + 0.38, w: 3.85, h: 0.35, fontSize: 11, color: MUTED });
});
card(s, M, 5.25, 12.1, 1.4);
label(s, "Training (all networks)", M + 0.25, 5.42, 5);
text(s, "Adam (learning rate 0.001, weight decay 0.001), cosine schedule, dropout 0.5, class-weighted loss, up to 40 epochs with early stopping on 15% of training subjects, random 4-s crops with amplitude jitter and noise. Every network is an ensemble of 5 seeds.", { x: M + 0.25, y: 5.75, w: 11.6, h: 0.8, fontSize: 13, color: MUTED });
source(s, "EEGNet: Lawhern et al. 2018, re-implemented in PyTorch 2.15. Hybrid, fusion and all experiments: this project.");
s.addNotes("Speaker: Mohammed.\n\nWe compare four models. A, the baseline: the 24 microstate features with logistic regression or a random forest, which is fully explainable. B, EEGNet, a compact CNN made for EEG, on raw 4-second windows: that is the blue top branch. C, our hybrid: EEGNet plus a small CNN branch, in amber, that reads the microstate sequence; the two are joined before the last layer. D, late fusion: simply averaging the probabilities of EEGNet and logistic regression. All networks used the same training settings and are ensembles of five seeds. Abdulaziz will explain how we tested them.");

// =============== 9. Evaluation design ===============
pres.addSection({ title: "Results" });
s = content("Results");
head(s, "Evaluation design", "Tested the hard way: by person, and fixed in advance", "Testing");
[["Stage 1", "Planned run", "Repeat seeds 0-2: the experiment as designed.", MUTED], ["Stage 2", "Exploration", "Variants on the same splits: windows, ensembles, thresholds, inputs.", MUTED], ["Stage 3 · preregistered", "Confirmation", "Models, settings and analysis written down with code hashes, then run once on new seeds 3-5.", AMBER]].forEach((st, i) => {
  const x = M + i * 4.1, y = 1.75, w = 3.9;
  card(s, x, y, w, 2.4, i === 2 ? { line: AMBER, lineW: 1.5 } : {});
  label(s, st[0], x + 0.25, y + 0.22, 3.4, st[3]);
  text(s, st[1], { x: x + 0.25, y: y + 0.6, w: w - 0.5, h: 0.45, fontFace: "Cambria", italic: true, fontSize: 22, color: i === 2 ? AMBER : CREAM });
  text(s, st[2], { x: x + 0.25, y: y + 1.15, w: w - 0.5, h: 1.15, fontSize: 13, color: MUTED });
  if (i < 2) arrow(s, x + w, y + 0.95, 0.2);
});
// one fold, drawn: 65 people as dots, 13 test
card(s, M, 4.4, 6.0, 2.3);
label(s, "One test fold: 65 people", M + 0.25, 4.55, 5);
for (let k = 0; k < 65; k++) {
  const col = k < 13 ? AMBER : (k < 21 ? MUTED : BLUE), r = Math.floor(k / 22), c = k % 22;
  s.addShape(pres.shapes.OVAL, { x: M + 0.3 + c * 0.25, y: 4.95 + r * 0.3, w: 0.17, h: 0.17, fill: { color: col }, line: { color: col }, objectName: id("p") });
}
text(s, [{ text: "● 13 test  ", options: { color: AMBER } }, { text: "● 8 early-stopping  ", options: { color: MUTED } }, { text: "● 44 training", options: { color: BLUE } }], { x: M + 0.3, y: 5.95, w: 5.5, h: 0.3, fontSize: 12 });
text(s, "Nobody is in two groups. Repeated over 5 folds × 3 repeats = 15 test folds.", { x: M + 0.3, y: 6.25, w: 5.5, h: 0.35, fontSize: 11, color: MUTED });
stat(s, M + 6.2, 4.4, 2.85, 2.3, "Balanced", "accuracy is the primary metric (fair when groups differ in size); AUC and F1 secondary");
stat(s, M + 9.25, 4.4, 2.85, 2.3, "Corrected", "resampled t-test (Nadeau-Bengio), because folds share training subjects");
source(s, "5-fold subject-wise stratified cross-validation, repeated 3 times. Preregistration and code hashes: github.com/Mg2n/NeuroState.");
s.addNotes("Speaker: Abdulaziz (slides 9-12, about 3.5 minutes).\n\nWe worked in three stages. First the planned experiment, then exploration on the same splits. Because exploring many variants can produce a lucky winner, the third stage is the one that counts: we wrote down the models, settings and analysis, saved hashes of the code, and ran them once on new splits. The dots show one fold: 13 people are held out for testing, 8 for early stopping, and 44 train the model; nobody is in two groups. We repeat this 15 times, use balanced accuracy as the main metric, and a corrected t-test because folds share training people.");

// =============== 10. Headline results ===============
s = content("Results");
head(s, "Results · preregistered confirmation run", "Late fusion scored highest; the hybrid did not beat EEGNet", "Results");
card(s, M, 1.7, 7.6, 4.95);
s.addChart(pres.charts.BAR, [{ name: "Balanced accuracy", labels: ["Late fusion (EEGNet + LR)", "Logistic regression (baseline)", "EEGNet ensemble", "Random forest (baseline)", "Hybrid ensemble (ours)"], values: [0.869, 0.831, 0.816, 0.812, 0.791] }], Object.assign({
  x: M + 0.15, y: 1.85, w: 7.3, h: 4.65, barDir: "bar", objectName: "chart_headline", chartColors: [HEX.amber, HEX.muted, HEX.blue, HEX.muted, HEX.coral],
  showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000", valAxisMinVal: 0.5, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", catAxisOrientation: "maxMin",
  valGridLine: { color: HEX.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Mean balanced accuracy over 15 folds (65 subjects)", titleColor: HEX.cream, titleFontSize: 13, titleFontFace: "+mn-lt", barGapWidthPct: 45,
}, chartText));
info(s, 8.45, 1.7, 4.25, 1.5, "0.869 · late fusion", "Highest mean and the highest specificity (0.943). Pooled AUC 0.906.", { headColor: AMBER });
info(s, 8.45, 3.42, 4.25, 1.5, "0.791 · our hybrid", "Lowest mean; it missed the most AD subjects (sensitivity 0.694).", { headColor: CORAL });
info(s, 8.45, 5.14, 4.25, 1.5, "0.831 · simple baseline", "24 microstate numbers and logistic regression came close to the networks.");
source(s, "Paper Table I. Repeat seeds 3-5, threshold 0.5. Fold SDs are about 0.08-0.10.");
s.addNotes("Speaker: Abdulaziz.\n\nThese are the headline numbers from the preregistered run, mean balanced accuracy over 15 folds. Late fusion had the highest mean at 0.869, with the best specificity. Our hybrid had the lowest at 0.791 and missed the most Alzheimer's subjects. The simple baseline, just 24 microstate numbers and logistic regression, reached 0.831, close to the deep networks at a fraction of the complexity. The fold-to-fold spread is about 0.08 to 0.10, so the next slide asks whether these gaps are real.");

// =============== 11. Comparisons ===============
s = content("Results");
head(s, "Results · preregistered comparisons", "None of the planned comparisons was significant", "Results");
[["Hybrid vs EEGNet", "−0.025", "p = 0.59", "3 folds better · 5 tied · 7 worse", CORAL], ["Late fusion vs EEGNet", "+0.053", "p = 0.32", "10 better · 2 tied · 3 worse", AMBER], ["Late fusion vs hybrid", "+0.078", "p = 0.12", "10 better · 5 tied · 0 worse", AMBER]].forEach((c, i) => {
  const y = 1.75 + i * 1.3;
  card(s, M, y, 6.6, 1.15);
  text(s, c[0], { x: M + 0.25, y: y + 0.18, w: 3.2, h: 0.4, fontSize: 15, bold: true });
  text(s, c[3], { x: M + 0.25, y: y + 0.62, w: 3.4, h: 0.4, fontSize: 12, color: MUTED });
  text(s, c[1], { x: M + 3.7, y: y + 0.2, w: 1.5, h: 0.75, fontFace: "Cambria", italic: true, fontSize: 28, color: c[4] });
  text(s, c[2], { x: M + 5.15, y: y + 0.32, w: 1.3, h: 0.5, fontSize: 15 });
});
card(s, M, 5.75, 6.6, 0.9, { fill: BG, line: AMBER });
text(s, "Differences in balanced accuracy, paired over 15 folds. A non-significant result does not show the models are equal.", { x: M + 0.25, y: 5.75, w: 6.15, h: 0.9, valign: "middle", fontSize: 13, italic: true });
card(s, 7.45, 1.7, 5.25, 4.95);
s.addImage({ path: img("roc_dark"), x: 7.6, y: 1.8, w: 4.95, h: 4.76, altText: "ROC curves of late fusion, logistic regression, EEGNet and the hybrid", objectName: "roc" });
source(s, "Paper Table II and Fig. 2. Corrected resampled t-test, two-sided, unadjusted. ROC: mean of the per-repeat curves.");
s.addNotes("Speaker: Abdulaziz.\n\nWe preregistered three main comparisons. The hybrid was 0.025 below EEGNet, p = 0.59. Late fusion was 0.053 above EEGNet, p = 0.32, and 0.078 above the hybrid, p = 0.12. None is significant. The ROC curves on the right tell the same story: the curves sit close together. So in this form, putting microstates inside the network gave no measurable gain.");

// =============== 12. Leakage ===============
s = content("Results");
head(s, "Results · leakage demonstration", "The wrong split adds 10 points of accuracy for free", "Results");
card(s, M, 1.7, 6.4, 4.95);
s.addChart(pres.charts.BAR, [{ name: "EEGNet balanced accuracy", labels: ["Random window split\n(same people in both)", "Subject-wise CV\n(no person in both)"], values: [0.956, 0.852] }], Object.assign({
  x: M + 0.15, y: 1.85, w: 6.1, h: 4.65, barDir: "col", objectName: "chart_leakage", chartColors: [HEX.coral, HEX.blue], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000",
  valAxisMinVal: 0.5, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", valGridLine: { color: HEX.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  showTitle: true, title: "EEGNet balanced accuracy, same run (CPU, one seed)", titleColor: HEX.cream, titleFontSize: 13, titleFontFace: "+mn-lt", barGapWidthPct: 70,
}, chartText));
// two split diagrams
const persons = (x, y, cols, split) => cols.forEach((c, i) => strip(s, x + i * 0.62, y, c, 0.13, 0.3, { gap: 0.02, noLetters: true }));
card(s, 7.25, 1.7, 5.45, 1.55);
label(s, "Random window split", 7.5, 1.85, 4, CORAL);
text(s, "Windows of the same person land in both training and test: AUC 0.993, 0.956 balanced accuracy.", { x: 7.5, y: 2.2, w: 5.0, h: 0.9, fontSize: 13, color: MUTED });
card(s, 7.25, 3.4, 5.45, 1.55);
label(s, "Subject-wise split", 7.5, 3.55, 4, BLUE);
text(s, "Each person stays on one side: 0.852 in the same run. The headline EEGNet ensemble is 0.816.", { x: 7.5, y: 3.9, w: 5.0, h: 0.9, fontSize: 13, color: MUTED });
info(s, 7.25, 5.1, 5.45, 1.55, "Why it matters", "The model partly learns to recognise people, not disease. Splitting by person is the only fair test.", { headColor: AMBER });
source(s, "Paper Fig. 4. Random split: 2,657 test windows, 15 epochs, no early stopping.");
s.addNotes("Speaker: Abdulaziz.\n\nHere is what leakage does on our own data. We trained EEGNet with 4-second windows split at random, so the same people were in training and test: balanced accuracy 0.956, AUC 0.993. The same run with a split by person: 0.852. That is about ten points that come from recognising people, not disease. Maan will now show our other experiments and the work in progress.");

// =============== 13. Follow-up learning curve ===============
s = content("Results");
head(s, "Results · follow-up study", "A CNN on the A-D sequence alone: close to the baseline", "Follow-up");
card(s, M, 1.7, 7.0, 4.95);
s.addImage({ path: img("curve_dark"), x: M + 0.2, y: 1.8, w: 6.6, h: 4.33, altText: "Learning curve: sequence CNN vs logistic regression at 20, 35 and 52 training subjects", objectName: "curve" });
text(s, "Bands: ± SD over 15 folds", { x: M + 0.25, y: 6.2, w: 4, h: 0.3, fontSize: 11, color: MUTED, italic: true });
card(s, 7.8, 1.7, 4.9, 1.75);
label(s, "Input: the A-D sequence only", 8.05, 1.85, 4.4);
strip(s, 8.05, 2.25, "AABBBCDDDACCB", 0.3, 0.38, { gap: 0.03, fs: 11 });
text(s, "4 × 512 one-hot input per 4-s window; 6,450 parameters. No voltages.", { x: 8.05, y: 2.75, w: 4.4, h: 0.6, fontSize: 12, color: MUTED });
// small table
const rows = [["Training subjects", "20", "35", "52"], ["Sequence CNN", "0.752", "0.800", "0.840"], ["Logistic regression", "0.788", "0.814", "0.831"]];
s.addTable(rows.map((r, i) => r.map((c, j) => ({ text: c, options: { bold: i === 0 || j === 0, color: i === 0 ? HEX.amber : HEX.cream, fill: { color: i === 0 ? HEX.bg : HEX.card }, fontSize: 12, align: j === 0 ? "left" : "center" } }))), { x: 7.8, y: 3.6, w: 4.9, colW: [2.0, 0.95, 0.95, 1.0], rowH: 0.36, border: { type: "solid", pt: 0.5, color: HEX.line }, objectName: "curve_table" });
info(s, 7.8, 4.85, 4.9, 1.8, "84.0% vs 83.1%, p = 0.84", "A small, uncertain lead; logistic regression was ahead on AUC (0.917 vs 0.901). The CNN improved with more training subjects.", { headColor: AMBER });
source(s, "Paper Follow-up and Table VII: separately preregistered, confirmation splits, primary labels. 20 and 35 = 5 nested draws per fold.");
s.addNotes("Speaker: Maan (slides 13-15, about 3 minutes).\n\nIn a separately preregistered follow-up, we asked whether a CNN that reads only the A-to-D sequence, with no voltages, can beat the 24-feature baseline. We also gave both models 20, 35 and 52 training people. The CNN improved steadily with more data and finished at 0.840 against 0.831, but p = 0.84, and logistic regression was ahead on AUC. So the simpler model remains adequate on this dataset, and a bigger dataset could be worth testing.");

// =============== 14. Features + other experiments ===============
s = content("Results");
head(s, "Results · microstates and further experiments", "Groups differ, but differences alone do not make a better classifier", "Results");
card(s, M, 1.7, 12.1, 3.05);
s.addImage({ path: img("features_dark"), x: M + 0.35, y: 1.78, w: 11.4, h: 2.89, altText: "Coverage, duration and occurrence of states A-D for AD and HC subjects", objectName: "features" });
info(s, M, 4.95, 3.9, 1.7, "Descriptive differences", "AD subjects showed longer states and fewer visits per second than healthy controls (our unsmoothed labels).");
info(s, M + 4.1, 4.95, 3.9, 1.7, "Three classes: AD, FTD, HC", "All 88 subjects, chance 0.333. Hybrid 0.569 vs EEGNet 0.572 (p = 0.97).");
info(s, M + 8.2, 4.95, 3.9, 1.7, "Exploratory variants", "8-s windows, ensembles, thresholds, other inputs, regularisation: none gave a significant gain.");
source(s, "Paper Fig. 6 and Tables IV-VI. Each point is one subject. With a 31 ms minimum-segment rule, the duration difference reverses (82 vs 92 ms).");
s.addNotes("Speaker: Maan.\n\nThe microstate features do differ between groups: on average, Alzheimer's subjects show longer states and fewer visits per second. But these group differences did not translate into a better classifier. On the harder three-class task, Alzheimer's versus frontotemporal dementia versus healthy, the hybrid and EEGNet scored the same, about 0.57 against a chance level of 0.33. And none of our exploratory variants gave a significant gain.");

// =============== 15. New data in progress ===============
s = content("Results");
head(s, "Ongoing work · testing on new data", "Testing on new data is in progress", "In progress");
card(s, M, 1.75, 5.95, 4.9, { line: AMBER, lineW: 1.25 });
label(s, "In progress · 1", M + 0.3, 1.95, 3);
text(s, "External Alzheimer's cohorts", { x: M + 0.3, y: 2.3, w: 5.4, h: 0.5, fontFace: "Cambria", italic: true, fontSize: 22 });
text(s, [
  { text: "Further public AD vs healthy EEG datasets from other sites and recording systems.", options: { bullet: true, breakLine: true } },
  { text: "Each file checked: hashes, labels, channel order.", options: { bullet: true, breakLine: true } },
  { text: "Duplicates removed across datasets and against ds004504 (ds006036 shares its participant IDs).", options: { bullet: true, breakLine: true } },
  { text: "Our fixed models will be applied with no retraining or tuning.", options: { bullet: true } },
], { x: M + 0.3, y: 2.95, w: 5.4, h: 3.5, fontSize: 14, color: MUTED, paraSpaceAfter: 8 });
card(s, M + 6.15, 1.75, 5.95, 4.9, { line: AMBER, lineW: 1.25 });
label(s, "In progress · 2", M + 6.45, 1.95, 3);
text(s, "A second condition: epilepsy", { x: M + 6.45, y: 2.3, w: 5.4, h: 0.5, fontFace: "Cambria", italic: true, fontSize: 22 });
text(s, "Same pipeline on the Temple University Hospital EEG corpus plus external cohorts; preregistered, split by patient.", { x: M + 6.45, y: 2.9, w: 5.4, h: 0.7, fontSize: 14, color: MUTED });
[["701", "epilepsy patients"], ["1,396", "comparison patients"], ["317", "people in Nigeria and Guinea-Bissau"]].forEach((t, i) => {
  const x = M + 6.45 + i * 1.82;
  text(s, t[0], { x, y: 3.85, w: 1.75, h: 0.6, fontFace: "Cambria", italic: true, fontSize: 28, color: AMBER });
  text(s, t[1], { x, y: 4.5, w: 1.7, h: 0.75, fontSize: 12, color: MUTED });
});
text(s, "Data locked and checked: no patient in both training and test. Model training is under way.", { x: M + 6.45, y: 5.5, w: 5.4, h: 0.9, fontSize: 14 });
source(s, "No results from either study are reported in our paper yet.");
s.addNotes("Speaker: Maan.\n\nEverything so far comes from one dataset of 65 people. The real test is data the models have never seen, and that work is in progress. First, external Alzheimer's datasets from other hospitals: we are verifying each file and removing people who appear in more than one dataset, then we will run our fixed models on them without retraining. Second, we are applying the same pipeline to epilepsy, on the Temple University Hospital corpus and cohorts from Africa: about 700 epilepsy patients and 1,400 comparison patients. The data are locked and training is under way. Jaber will conclude.");

// =============== 16. Conclusions ===============
pres.addSection({ title: "Conclusions" });
s = content("Conclusions");
head(s, "Conclusions", "An honest answer: no gain from microstates inside EEGNet", "Conclusions");
[["The hybrid did not win", "0.791 vs 0.816 for EEGNet (p = 0.59). Adding a microstate branch inside the network gave no measurable gain.", CORAL],
 ["Fusion was best, not proven", "Late fusion had the highest mean (0.869) but was not significantly better than either network.", AMBER],
 ["Simple is competitive", "24 explainable microstate numbers with logistic regression reached 0.831, close to the deep networks.", GREEN],
 ["Method matters most", "A random split inflated accuracy by about 10 points. Splitting by person and preregistering keep results honest.", BLUE]].forEach((c, i) => {
  const x = M + (i % 2) * 6.15, y = 1.75 + Math.floor(i / 2) * 2.5, w = 5.95, h = 2.3;
  card(s, x, y, w, h);
  s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.3, w: 0.42, h: 0.42, fill: { color: c[2] }, line: { color: c[2] }, objectName: id("dot") });
  text(s, String(i + 1), { x: x + 0.3, y: y + 0.3, w: 0.42, h: 0.42, align: "center", valign: "middle", fontSize: 15, bold: true, color: BG });
  text(s, c[0], { x: x + 0.95, y: y + 0.32, w: w - 1.2, h: 0.4, fontSize: 17, bold: true });
  text(s, c[1], { x: x + 0.95, y: y + 0.85, w: w - 1.2, h: h - 1.0, fontSize: 14, color: MUTED });
});
source(s, "All values: preregistered confirmation run, 65 subjects, 15 folds.");
s.addNotes("Speaker: Jaber (slides 16-18, about 2.5 minutes).\n\nTo conclude. Our hybrid did not beat EEGNet: 0.791 against 0.816. Late fusion had the best mean, 0.869, but we cannot claim it is better without new data. A simple, explainable baseline came very close to the deep networks. And the biggest lesson is about method: a wrong split adds about ten points of accuracy for free, so splitting by person and fixing the analysis in advance matter more than the model.");

// =============== 17. Contributions & limitations ===============
s = content("Conclusions");
head(s, "Contributions to the field", "What we add, and what still limits it", "Conclusions");
card(s, M, 1.75, 5.95, 4.9);
text(s, "Contributions", { x: M + 0.3, y: 1.95, w: 5, h: 0.45, fontFace: "Cambria", italic: true, fontSize: 22, color: AMBER });
text(s, [
  { text: "A hybrid EEGNet with a microstate branch, maps fitted on training subjects only.", options: { bullet: true, breakLine: true } },
  { text: "A direct, subject-wise comparison with EEGNet and a microstate baseline.", options: { bullet: true, breakLine: true } },
  { text: "A preregistered confirmation run, so the headline is not the luckiest variant.", options: { bullet: true, breakLine: true } },
  { text: "A measured leakage demonstration on the same data and network.", options: { bullet: true, breakLine: true } },
  { text: "Open code, results and preregistration on GitHub.", options: { bullet: true } },
], { x: M + 0.3, y: 2.55, w: 5.4, h: 3.9, fontSize: 14, paraSpaceAfter: 8 });
card(s, M + 6.15, 1.75, 5.95, 4.9);
text(s, "Limitations", { x: M + 6.45, y: 1.95, w: 5, h: 0.45, fontFace: "Cambria", italic: true, fontSize: 22, color: CORAL });
text(s, [
  { text: "Same 65 subjects in all comparisons: not an independent test set.", options: { bullet: true, breakLine: true } },
  { text: "Small sample (13 test subjects per fold) can miss modest differences.", options: { bullet: true, breakLine: true } },
  { text: "One dataset, one site, eyes-closed rest only.", options: { bullet: true, breakLine: true } },
  { text: "The hybrid is one design; others were not ruled out.", options: { bullet: true, breakLine: true } },
  { text: "Research only: not a diagnostic test.", options: { bullet: true } },
], { x: M + 6.45, y: 2.55, w: 5.4, h: 3.9, fontSize: 14, paraSpaceAfter: 8 });
source(s, "Code, results and preregistration: github.com/Mg2n/NeuroState");
s.addNotes("Speaker: Jaber.\n\nOur contributions: a hybrid EEGNet with a microstate branch, a fair subject-wise comparison, a preregistered confirmation run, a measured leakage demonstration, and everything open on GitHub. The limitations matter just as much: the same 65 people are in every comparison, the sample is small, it is one dataset from one site, and this is research, not a diagnostic test. That is why testing on new data is our next step.");

// =============== 18. Thank you ===============
s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Conclusions" });
s.addText("THANK YOU", { placeholder: "kicker" });
s.addText("Questions?", { placeholder: "title" });
s.addText("Code, results and preregistration: github.com/Mg2n/NeuroState", { placeholder: "body" });
["A", "B", "C", "D"].forEach((L, i) => { map(s, L, 8.75 + (i % 2) * 2.05, 0.95 + Math.floor(i / 2) * 2.05, 1.75); chip(s, L, 8.75 + (i % 2) * 2.05, 0.95 + Math.floor(i / 2) * 2.05, 0.36); });
strip(s, 8.75, 5.45, "AABBBCDD", 0.42, 0.42);
card(s, M, 4.3, 7.2, 0.8, { fill: BG, line: AMBER });
text(s, [{ text: "Next: ", options: { bold: true, color: AMBER } }, { text: "testing the fixed models on new data (in progress)", options: {} }], { x: M + 0.3, y: 4.3, w: 6.8, h: 0.8, valign: "middle", fontSize: 15 });
text(s, [{ text: TEAM, options: { breakLine: true } }, { text: "College of Computer Science and IT, Imam Abdulrahman Bin Faisal University, Dammam", options: { color: MUTED } }], { x: M, y: 6.55, w: 12.1, h: 0.6, fontSize: 11 });
s.addNotes("Speaker: Jaber.\n\nThank you for listening. Our code, results and preregistration are on GitHub, and testing on new data is in progress. We are happy to take questions.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
