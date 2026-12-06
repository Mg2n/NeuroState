// Course presentation for the ARTI 402 project paper, in the NeuroState hackathon style.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "deck.pptx";
const IMG = path.join(__dirname, "img"); // PNG renders of figures/paper/*.pdf (220 dpi)
const img = (n) => path.join(IMG, n + ".png");

const HEX = {
  bg: "121A21", cream: "ECE6DA", card: "1B2630", muted: "A9B3BC",
  amber: "F0B45A", blue: "6FA8DC", coral: "E0806A", green: "7CC08B", violet: "B48CD9", line: "2E3A46",
};
const THEME = {
  name: "NeuroState Night",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: HEX.bg, lt1: HEX.cream, dk2: HEX.card, lt2: HEX.muted,
    accent1: HEX.amber, accent2: HEX.blue, accent3: HEX.coral, accent4: HEX.green, accent5: HEX.violet, accent6: HEX.line,
    hlink: HEX.amber, folHlink: HEX.muted,
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "Do EEG Microstates Improve EEGNet?";
pres.author = "ARTI 402 project team";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const BG = C.text1, CREAM = C.background1, CARD = C.text2, MUTED = C.background2;
const AMBER = C.accent1, BLUE = C.accent2, CORAL = C.accent3, GREEN = C.accent4, VIOLET = C.accent5, LINE = C.accent6;
const W = 13.333, M = 0.6;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: HEX.bg },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 1.55, w: 9, h: 0.35, fontSize: 12, bold: true, color: AMBER, charSpacing: 4, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 1.95, w: 11.6, h: 1.2, fontFace: "Cambria", fontSize: 44, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: M, y: 3.3, w: 10.5, h: 0.9, fontSize: 18, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.bg },
  margin: [0.5, 0.6, 0.7, 0.6],
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: M, y: 0.42, w: 10, h: 0.3, fontSize: 11, bold: true, color: AMBER, charSpacing: 4, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.72, w: 12.1, h: 0.75, fontFace: "Cambria", fontSize: 32, color: CREAM, valign: "top", align: "left", margin: 0 }, text: "" } },
    { text: { text: "NeuroState · ARTI 402: Deep Learning", options: { x: M, y: 7.0, w: 6, h: 0.3, fontFace: "Cambria", italic: true, fontSize: 10, color: MUTED, margin: 0 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, color: MUTED, align: "right" },
});

// ---------- helpers ----------
const kick = (s, t) => s.addText(t.toUpperCase(), { placeholder: "kicker" });
// title with one italic amber phrase: parts = ["plain ", ["italic"], " plain"]
function title(s, parts) {
  const runs = parts.map((p) => (Array.isArray(p) ? { text: p[0], options: { italic: true, color: AMBER } } : { text: p, options: {} }));
  s.addText(runs, { placeholder: "title" });
}
let nObj = 0;
const id = (p) => `${p}_${++nObj}`;
function card(s, x, y, w, h, opts = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: opts.fill || CARD }, line: { color: opts.line || LINE, width: opts.lineW || 0.75 }, objectName: id("card"),
  });
}
function text(s, t, o) {
  s.addText(t, Object.assign({ isTextBox: true, margin: 0, fontSize: 14, color: CREAM, valign: "top", objectName: id("text") }, o));
}
// stat card: big number, label
function stat(s, x, y, w, h, num, label, color) {
  card(s, x, y, w, h);
  text(s, num, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.75, fontFace: "Cambria", fontSize: 36, color: color || AMBER });
  text(s, label, { x: x + 0.25, y: y + 0.98, w: w - 0.5, h: h - 1.1, fontSize: 13, color: MUTED });
}
// info card: bold head + body
function info(s, x, y, w, h, head, body, o = {}) {
  card(s, x, y, w, h, o);
  text(s, head, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: 0.35, fontSize: 15, bold: true, color: o.headColor || CREAM });
  text(s, body, { x: x + 0.25, y: y + 0.6, w: w - 0.5, h: h - 0.75, fontSize: 13, color: MUTED });
}
// picture on a light panel (paper figures have white backgrounds)
function figure(s, name, x, y, w, ratio, caption) {
  const h = w / ratio;
  card(s, x - 0.12, y - 0.12, w + 0.24, h + 0.24, { fill: "FFFFFF", line: "FFFFFF" });
  s.addImage({ path: img(name), x, y, w, h, altText: caption || name, objectName: id("figure") });
  return h;
}
// A-D microstate chips
function chips(s, x, y, size) {
  const cols = [BLUE, AMBER, GREEN, CORAL];
  ["A", "B", "C", "D"].forEach((L, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + i * (size + 0.08), y, w: size, h: size, rectRadius: 0.06, fill: { color: cols[i] }, line: { color: cols[i] }, objectName: id("chip") });
    s.addText(L, { isTextBox: true, x: x + i * (size + 0.08), y, w: size, h: size, align: "center", valign: "middle", margin: 0, fontSize: size * 26, bold: true, color: BG, objectName: id("chipL") });
  });
}
const content = (section) => pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", catAxisLabelColor: HEX.cream, valAxisLabelColor: HEX.muted, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11, dataLabelFontSize: 12, dataLabelColor: HEX.cream };

// =============== 1. Title ===============
pres.addSection({ title: "Introduction" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Introduction" });
chips(s, 11.0, 0.55, 0.42);
kick(s, "ARTI 402: Deep Learning · Course project");
s.addText([{ text: "Do EEG microstates improve " }, { text: "EEGNet?", options: { italic: true, color: AMBER } }], { placeholder: "title" });
s.addText("A preregistered, subject-wise comparison for Alzheimer's disease classification from resting-state EEG", { placeholder: "body" });
text(s, [
  { text: "Nawaf Mohammed Alghamdi (Leader)  ·  Mohammed Saeed Alamodi  ·  Abdulaziz Khaled Alhassan  ·  Maan Abdullah Alghamdi  ·  Jaber Saleh Alsaikhan", options: { breakLine: true } },
  { text: "College of Computer Science and IT, Imam Abdulrahman Bin Faisal University, Dammam", options: { color: MUTED } },
], { x: M, y: 4.75, w: 12.1, h: 0.7, fontSize: 13 });
text(s, "github.com/Mg2n/NeuroState", { x: M, y: 6.7, w: 6, h: 0.3, fontSize: 11, color: AMBER });
s.addNotes("Speaker: Nawaf (about 1 minute for slides 1-4: about 3 minutes).\n\nGood morning. We are Nawaf, Mohammed, Abdulaziz, Maan and Jaber. Our project asks one question: if we give a deep network for EEG extra information about microstates, the brain's recurring scalp patterns, does it classify Alzheimer's disease better? We answer it with a strict, preregistered test, and we will show you the honest result, including where our own idea did not win.");

// =============== 2. Problem ===============
s = content("Introduction");
kick(s, "The problem");
title(s, ["EEG is cheap, but results are often ", ["too good to be true"]]);
stat(s, M, 1.85, 3.8, 1.9, "99.8%", "test accuracy when windows from the same person were in both training and test (Brookshire et al. 2024)", CORAL);
stat(s, M + 4.1, 1.85, 3.8, 1.9, "53.0%", "the same CNN when every person was kept on one side of the split", GREEN);
stat(s, M + 8.2, 1.85, 3.9, 1.9, "Many rows", "comparing many variants on the same splits: the best row may simply be lucky", AMBER);
info(s, M, 4.05, 5.95, 2.0, "Why EEG for Alzheimer's?", "Resting-state EEG is non-invasive, low-cost and widely available. AD slows brain rhythms, which EEG can measure. Deep networks such as EEGNet learn features directly from the signal.");
info(s, M + 6.15, 4.05, 5.95, 2.0, "Our two risks to control", "1. Subject leakage: the same person in training and test inflates accuracy.\n2. Selection: picking the best of many variants and reporting it as the result.", { headColor: AMBER });
s.addNotes("Speaker: Nawaf.\n\nEEG is cheap and non-invasive, so it is attractive for Alzheimer's research. But deep learning results on EEG are often inflated. Brookshire and colleagues re-used a published CNN: with windows from the same person in training and test it scored 99.8%; with people kept apart, 53%. A second risk is selection: if you try many variants on the same splits, the best one is partly luck. Our whole design is built to avoid both.");

// =============== 3. Background: microstates ===============
s = content("Introduction");
kick(s, "Background");
title(s, ["Microstates: ", ["four brain states"], " that repeat every few milliseconds"]);
const h5 = figure(s, "fig5_microstate_maps", 0.75, 1.95, 6.6, 1.75, "Group microstate maps A-D from this study (top) vs the published Koenig 2002 maps (bottom)");
text(s, "Our group maps (top) vs the published Koenig 2002 maps (bottom): |r| 0.90 to 0.99", { x: 0.75, y: 1.95 + h5 + 0.25, w: 6.6, h: 0.5, fontSize: 12, color: MUTED });
info(s, 7.75, 1.85, 4.95, 1.5, "What they are", "Brief scalp voltage patterns (A, B, C, D) that the resting brain switches between, each lasting tens of milliseconds.");
info(s, 7.75, 3.5, 4.95, 1.5, "What we measure", "Per state: how long it lasts, how often it appears and how much time it covers, plus 12 transitions: 24 numbers per person.");
info(s, 7.75, 5.15, 4.95, 1.45, "Why they matter", "Microstate changes are reported in AD. They are explainable features a clinician can read.", { headColor: AMBER });
s.addNotes("Speaker: Nawaf.\n\nMicrostates are short scalp voltage patterns. The resting brain keeps switching between about four of them, called A to D. From the sequence we get 24 explainable numbers per person: how long each state lasts, how often it appears, how much time it covers, and which state follows which. Our maps, on the top row, match the published maps from Koenig 2002 on the bottom row very closely.");

// =============== 4. Objectives ===============
pres.addSection({ title: "Project objectives" });
s = content("Project objectives");
kick(s, "Project objectives · research question");
title(s, ["Do microstates ", ["improve a compact EEG network?"]]);
const objs = [
  ["1", "One public dataset", "All subjects and windows kept; settings, seeds and library versions saved with every result."],
  ["2", "Strict subject-wise splits", "Every person on one side only; microstate maps and early stopping from training subjects only."],
  ["3", "A fair comparison", "Microstate baseline vs EEGNet vs our hybrid, reporting every result, even when the hybrid loses."],
  ["4", "Preregistered headline", "Final models and analysis fixed before running them on new, unused splits."],
  ["5", "Measure leakage", "Show how much a random window split would inflate the result."],
];
objs.forEach((o, i) => {
  const x = M + i * 2.46, y = 1.9, w = 2.3, h = 3.6;
  card(s, x, y, w, h);
  text(s, o[0], { x: x + 0.25, y: y + 0.2, w: 0.8, h: 0.7, fontFace: "Cambria", fontSize: 34, color: AMBER });
  text(s, o[1], { x: x + 0.25, y: y + 1.0, w: w - 0.45, h: 0.65, fontSize: 15, bold: true });
  text(s, o[2], { x: x + 0.25, y: y + 1.7, w: w - 0.45, h: h - 1.85, fontSize: 13, color: MUTED });
});
card(s, M, 5.8, 12.1, 0.85, { fill: BG, line: AMBER });
text(s, "No target accuracy was set in advance: the goal is an honest answer to the question, not a particular score.", { x: M + 0.3, y: 5.8, w: 11.5, h: 0.85, valign: "middle", fontSize: 15, italic: true });
s.addNotes("Speaker: Nawaf.\n\nOur research question: do microstate features improve a compact raw-EEG network, EEGNet, under strict subject-wise evaluation? We set five objectives: one public dataset with everything recorded; every person on one side of each split; a fair three-way comparison where we report every result; a preregistered headline run; and a measurement of leakage. We did not set a target accuracy. Mohammed will now explain the data and methods.");

// =============== 5. Data ===============
pres.addSection({ title: "Methodology" });
s = content("Methodology");
kick(s, "Data acquisition and preprocessing");
title(s, ["OpenNeuro ds004504: ", ["resting EEG"], " with eyes closed"]);
stat(s, M, 1.85, 2.85, 1.75, "88", "people: 36 Alzheimer's, 23 frontotemporal dementia, 29 healthy");
stat(s, M + 3.08, 1.85, 2.85, 1.75, "65", "in the main task: 36 AD vs 29 healthy controls (HC)");
stat(s, M + 6.16, 1.85, 2.85, 1.75, "19", "scalp electrodes, recorded at 500 Hz");
stat(s, M + 9.24, 1.85, 2.86, 1.75, "CC0", "open licence; approved by the course coordinator as a non-Kaggle source");
info(s, M, 3.9, 3.9, 2.2, "1 · Already cleaned", "The dataset authors applied a 0.5-45 Hz filter, artifact subspace reconstruction and ICA. We used these files.");
info(s, M + 4.1, 3.9, 3.9, 2.2, "2 · Two copies at 128 Hz", "Fixed channel order, average reference. 1-40 Hz for EEGNet; 2-20 Hz for microstates. All 88 passed our checks.");
info(s, M + 8.2, 3.9, 3.9, 2.2, "3 · Sanity check", "As expected in AD: more theta power (0.214 vs 0.095) and less alpha power (0.225 vs 0.438) than healthy controls.", { headColor: AMBER });
s.addNotes("Speaker: Mohammed (slides 5-7: about 3 minutes).\n\nWe used OpenNeuro ds004504: resting, eyes-closed EEG from 88 people on 19 electrodes. Our main task uses the 65 Alzheimer's and healthy subjects; all 88 appear in a three-class task. The data were already cleaned by the authors. We made two copies at 128 Hz, one filtered for EEGNet and one for microstates. As a sanity check, AD subjects had more slow theta and less alpha power, as the literature expects.");

// =============== 6. Pipeline ===============
s = content("Methodology");
kick(s, "Methodology");
title(s, ["One pipeline: ", ["raw EEG → microstates → CNN → prediction"]]);
const steps = [
  ["1", "Raw EEG", "19 channels, eyes closed, one recording per person."],
  ["2", "Clean", "Average reference, 128 Hz, two filtered copies."],
  ["3", "Microstates", "Four maps fitted on training subjects only (modified k-means)."],
  ["4", "Features", "24 numbers per person + a 4 × time correlation sequence."],
  ["5", "Models", "4-second windows (19 × 512) into EEGNet and the hybrid."],
  ["6", "Prediction", "Window scores averaged into one score per person."],
];
const sw = 1.78, gap = 0.284;
steps.forEach((st, i) => {
  const x = M + i * (sw + gap), y = 1.95;
  card(s, x, y, sw, 2.85, i === 5 ? { line: AMBER, lineW: 1.25 } : {});
  text(s, st[0], { x: x + 0.2, y: y + 0.18, w: 0.6, h: 0.5, fontFace: "Cambria", fontSize: 26, color: AMBER });
  text(s, st[1], { x: x + 0.2, y: y + 0.8, w: sw - 0.35, h: 0.4, fontSize: 15, bold: true, color: i === 5 ? AMBER : CREAM });
  text(s, st[2], { x: x + 0.2, y: y + 1.25, w: sw - 0.35, h: 1.5, fontSize: 13, color: MUTED });
  if (i < 5) text(s, "→", { x: x + sw, y: y + 1.1, w: gap, h: 0.5, align: "center", fontSize: 18, color: AMBER });
});
info(s, M, 5.1, 5.95, 1.5, "No leakage by design", "Maps, early-stopping subjects and any tuning come from the training subjects of each fold only.", { headColor: AMBER });
info(s, M + 6.15, 5.1, 5.95, 1.5, "Validated", "Our microstate code matched our earlier open-source tool, NeuroState-Microstates, at |r| ≥ 0.9996 on two subjects.");
s.addNotes("Speaker: Mohammed.\n\nThis is the whole pipeline. Raw EEG is cleaned, then four microstate maps are fitted, always on the training subjects of each fold only. Every sample is compared with the four maps, which gives the 24 features and a sequence the network can read. The networks see 4-second windows, and a person's score is the average over their windows. We checked our microstate code against our own earlier tool and they agreed almost exactly.");

// =============== 7. Models ===============
s = content("Methodology");
kick(s, "Model development and training");
title(s, ["Four models, from ", ["simple and explainable"], " to deep"]);
const h1 = figure(s, "fig1_architecture", 0.75, 1.95, 7.3, 2.809, "The hybrid model: EEGNet branch plus a microstate branch, joined before the classifier");
text(s, "Our hybrid: EEGNet (top) plus a small 1-D CNN on the microstate sequence (bottom), joined before the classifier.", { x: 0.75, y: 1.95 + h1 + 0.25, w: 7.3, h: 0.6, fontSize: 12, color: MUTED });
const models = [
  ["A · Baseline", "24 microstate features → logistic regression or random forest."],
  ["B · EEGNet", "Compact CNN on raw 4-s windows (19 × 512), in PyTorch."],
  ["C · Hybrid (ours)", "EEGNet + microstate CNN branch, joined before the final layer."],
  ["D · Late fusion", "Average of EEGNet and logistic-regression probabilities, 50/50 fixed in advance."],
];
models.forEach((m, i) => info(s, 8.45, 1.85 + i * 1.2, 4.25, 1.12, m[0], m[1], i === 2 ? { headColor: AMBER, line: AMBER } : {}));
card(s, 0.63, 5.4, 7.54, 1.2);
text(s, [
  { text: "Training: ", options: { bold: true, color: CREAM } },
  { text: "Adam (lr 0.001), cosine schedule, dropout 0.5, class-weighted loss, ≤ 40 epochs with early stopping, random-crop augmentation, 5-seed ensembles.", options: { color: MUTED } },
], { x: 0.88, y: 5.55, w: 7.05, h: 0.95, fontSize: 13 });
s.addNotes("Speaker: Mohammed.\n\nWe compare four models. A, the baseline: the 24 microstate features with logistic regression or a random forest. B, EEGNet, a compact CNN made for EEG, on raw 4-second windows. C, our hybrid: EEGNet plus a small CNN branch that reads the microstate sequence, joined before the classifier. And D, late fusion: simply averaging the probabilities of EEGNet and logistic regression. Networks were trained with Adam and early stopping, and each is an ensemble of five seeds. Abdulaziz will explain how we tested them.");

// =============== 8. Evaluation design ===============
pres.addSection({ title: "Results" });
s = content("Results");
kick(s, "Evaluation design");
title(s, ["Tested the hard way: ", ["by person, and fixed in advance"]]);
const stages = [
  ["Stage 1", "Planned run", "Repeat seeds 0-2: the experiment as designed.", MUTED],
  ["Stage 2", "Exploration", "Variants on the same splits: windows, ensembles, thresholds, inputs.", MUTED],
  ["Stage 3 · preregistered", "Confirmation", "Models, settings and analysis written down with code hashes, then run once on new seeds 3-5.", AMBER],
];
stages.forEach((st, i) => {
  const x = M + i * 4.1, y = 1.9, w = 3.9;
  card(s, x, y, w, 2.45, i === 2 ? { line: AMBER, lineW: 1.5 } : {});
  text(s, st[0].toUpperCase(), { x: x + 0.25, y: y + 0.22, w: 3, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: st[3] });
  text(s, st[1], { x: x + 0.25, y: y + 0.6, w: w - 0.5, h: 0.45, fontFace: "Cambria", fontSize: 22, color: i === 2 ? AMBER : CREAM });
  text(s, st[2], { x: x + 0.25, y: y + 1.15, w: w - 0.5, h: 1.2, fontSize: 13, color: MUTED });
  if (i < 2) text(s, "→", { x: x + w, y: y + 0.95, w: 0.2, h: 0.5, align: "center", fontSize: 16, color: AMBER });
});
stat(s, M, 4.6, 2.9, 2.0, "5 × 3", "subject-wise stratified folds, repeated: 15 test folds");
stat(s, M + 3.07, 4.6, 2.9, 2.0, "13", "test subjects per fold, never seen in training");
stat(s, M + 6.14, 4.6, 2.9, 2.0, "Balanced", "accuracy is the primary metric; AUC and F1 secondary");
stat(s, M + 9.21, 4.6, 2.89, 2.0, "Corrected", "resampled t-test (Nadeau-Bengio), because folds share training subjects");
s.addNotes("Speaker: Abdulaziz (slides 8-10: about 3 minutes).\n\nWe worked in three stages. First the planned experiment. Then exploration on the same splits. Because exploring many variants can produce a lucky winner, the third stage is the one that counts: we wrote down the models, settings and analysis, saved hashes of the code, and ran them once on new splits that no earlier result had used. Every split is by person: 5 folds repeated 3 times, 13 unseen people per test fold. Balanced accuracy is the main metric, and we use a corrected t-test because folds share training subjects.");

// =============== 9. Headline results (native chart) ===============
s = content("Results");
kick(s, "Results · preregistered confirmation run");
title(s, ["Late fusion scored highest; the hybrid ", ["did not beat EEGNet"]]);
card(s, M, 1.8, 7.6, 4.85);
s.addChart(pres.charts.BAR, [{ name: "Balanced accuracy", labels: ["Late fusion (EEGNet + LR)", "Logistic regression (baseline)", "EEGNet ensemble", "Random forest (baseline)", "Hybrid ensemble (ours)"], values: [0.869, 0.831, 0.816, 0.812, 0.791] }], Object.assign({
  x: M + 0.15, y: 1.95, w: 7.3, h: 4.55, barDir: "bar", objectName: "chart_headline",
  chartColors: [HEX.amber, HEX.muted, HEX.blue, HEX.muted, HEX.coral], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000",
  valAxisMinVal: 0.5, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0", catAxisOrientation: "maxMin",
  valGridLine: { color: HEX.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  showTitle: true, title: "Mean balanced accuracy over 15 folds (65 subjects)", titleColor: HEX.cream, titleFontSize: 13, titleFontFace: "+mn-lt", barGapWidthPct: 45,
}, chartText));
info(s, 8.45, 1.8, 4.25, 1.5, "0.869 · late fusion", "Highest mean, and the highest specificity (0.943). Pooled AUC 0.906.", { headColor: AMBER });
info(s, 8.45, 3.47, 4.25, 1.5, "0.791 · our hybrid", "Lowest mean; it missed the most AD subjects (sensitivity 0.694).", { headColor: CORAL });
info(s, 8.45, 5.14, 4.25, 1.5, "0.831 · simple baseline", "24 microstate numbers and logistic regression came close to the networks.");
s.addNotes("Speaker: Abdulaziz.\n\nThese are the headline numbers from the preregistered run, mean balanced accuracy over 15 folds. Late fusion, averaging EEGNet with the microstate baseline, had the highest mean at 0.869, with the best specificity. Our hybrid had the lowest at 0.791. And the simple baseline, just 24 microstate numbers and logistic regression, reached 0.831, close to the deep networks at a fraction of the complexity. The SDs over folds are about 0.08 to 0.10, so the next slide asks whether these gaps are real.");

// =============== 10. Comparisons ===============
s = content("Results");
kick(s, "Results · preregistered comparisons");
title(s, ["None of the planned comparisons was ", ["statistically significant"]]);
const comps = [
  ["Hybrid vs EEGNet", "−0.025", "p = 0.59", "3 folds better · 5 tied · 7 worse", CORAL],
  ["Late fusion vs EEGNet", "+0.053", "p = 0.32", "10 better · 2 tied · 3 worse", AMBER],
  ["Late fusion vs hybrid", "+0.078", "p = 0.12", "10 better · 5 tied · 0 worse", AMBER],
];
comps.forEach((c, i) => {
  const y = 1.85 + i * 1.3;
  card(s, M, y, 6.6, 1.15);
  text(s, c[0], { x: M + 0.25, y: y + 0.18, w: 3.2, h: 0.4, fontSize: 15, bold: true });
  text(s, c[3], { x: M + 0.25, y: y + 0.62, w: 3.4, h: 0.4, fontSize: 12, color: MUTED });
  text(s, c[1], { x: M + 3.7, y: y + 0.2, w: 1.5, h: 0.75, fontFace: "Cambria", fontSize: 28, color: c[4] });
  text(s, c[2], { x: M + 5.15, y: y + 0.32, w: 1.3, h: 0.5, fontSize: 15, color: CREAM });
});
card(s, M, 5.85, 6.6, 0.8, { fill: BG, line: AMBER });
text(s, "Differences in balanced accuracy, paired over 15 folds. A non-significant result does not show the models are equal.", { x: M + 0.25, y: 5.85, w: 6.15, h: 0.8, valign: "middle", fontSize: 13, italic: true });
const h2 = figure(s, "fig2_roc", 7.95, 1.95, 4.5, 1.129, "ROC curves of the four main models, confirmation run");
text(s, "Pooled AUC overlaps widely: fusion 0.906 [0.833, 0.968], EEGNet 0.877, hybrid 0.863.", { x: 7.65, y: 1.95 + h2 + 0.2, w: 5.1, h: 0.45, fontSize: 12, color: MUTED });
s.addNotes("Speaker: Abdulaziz.\n\nWe preregistered three main comparisons. The hybrid was 0.025 below EEGNet, p = 0.59. Late fusion was 0.053 above EEGNet, p = 0.32, and 0.078 above the hybrid, p = 0.12. None is significant. The ROC curves on the right tell the same story: the confidence intervals overlap widely. So in this form, putting microstates inside the network gave no measurable gain. Maan will now show the leakage test and our other experiments.");

// =============== 11. Leakage ===============
s = content("Results");
kick(s, "Results · leakage demonstration");
title(s, ["The wrong split adds ", ["10 points"], " of accuracy for free"]);
card(s, M, 1.8, 6.4, 4.85);
s.addChart(pres.charts.BAR, [{ name: "EEGNet balanced accuracy", labels: ["Random window split\n(same people in both)", "Subject-wise CV\n(no person in both)"], values: [0.956, 0.852] }], Object.assign({
  x: M + 0.15, y: 1.95, w: 6.1, h: 4.55, barDir: "col", objectName: "chart_leakage",
  chartColors: [HEX.coral, HEX.blue], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0.000",
  valAxisMinVal: 0.5, valAxisMaxVal: 1.0, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: "0.0",
  valGridLine: { color: HEX.line, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  showTitle: true, title: "EEGNet balanced accuracy, same run (CPU, one seed)", titleColor: HEX.cream, titleFontSize: 13, titleFontFace: "+mn-lt", barGapWidthPct: 70,
}, chartText));
stat(s, 7.25, 1.8, 5.45, 1.55, "0.956", "balanced accuracy (AUC 0.993) when 4-s windows are split at random, with 2,657 test windows", CORAL);
stat(s, 7.25, 3.5, 5.45, 1.55, "0.852", "the same EEGNet run when each person stays on one side of the split", BLUE);
info(s, 7.25, 5.2, 5.45, 1.45, "Why it matters", "The model partly learns to recognise people, not disease. Splits by person are the only fair test.", { headColor: AMBER });
s.addNotes("Speaker: Maan (slides 11-13: about 3 minutes).\n\nHere is what leakage does on our own data. We trained EEGNet with 4-second windows split at random, so the same people were in training and test: balanced accuracy 0.956, AUC 0.993. The same run with a split by person: 0.852. That is about 10 points of accuracy that come from recognising people, not disease. Our headline EEGNet ensemble is 0.816, so the real gap is, if anything, larger.");

// =============== 12. More experiments ===============
s = content("Results");
kick(s, "Results · further experiments");
title(s, ["Other experiments ", ["point the same way"]]);
info(s, M, 1.85, 3.9, 2.4, "Exploratory variants", "8-s windows, seed ensembles, inner-validation thresholds, other microstate inputs, nested-CV regularisation: none beat its comparator significantly.");
info(s, M + 4.1, 1.85, 3.9, 2.4, "Three classes: AD, FTD, HC", "All 88 subjects, chance 0.333. Hybrid 0.569 vs EEGNet 0.572 (p = 0.97): no difference between models.");
info(s, M + 8.2, 1.85, 3.9, 2.4, "Follow-up: sequence CNN", "A CNN on the A-D label sequence alone vs logistic regression: 0.840 vs 0.831 (p = 0.84). LR was ahead on AUC (0.917 vs 0.901).", { headColor: AMBER });
const h6 = figure(s, "fig6_microstate_features", 0.75, 4.6, 7.0, 3.494, "Microstate features for AD and HC subjects, each point one subject");
info(s, 8.2, 4.48, 4.5, 2.17, "Microstate features (descriptive)", "With our unsmoothed labels, AD subjects showed longer states and fewer occurrences. These differences alone do not make a better classifier.");
s.addNotes("Speaker: Maan.\n\nOur other experiments point the same way. None of the exploratory variants gave a significant gain. On the harder three-class task, Alzheimer's versus frontotemporal dementia versus healthy, the hybrid and EEGNet scored the same, about 0.57 against a chance level of 0.33. In a separately preregistered follow-up, a CNN on the microstate sequence alone was close to logistic regression. And the features themselves do differ between groups, as the plot shows, but group differences alone do not make a better classifier.");

// =============== 13. New data in progress ===============
s = content("Results");
kick(s, "Ongoing work · testing on new data");
title(s, ["Testing on new data is ", ["in progress"]]);
card(s, M, 1.85, 5.95, 4.8, { line: AMBER, lineW: 1.25 });
text(s, "IN PROGRESS · 1", { x: M + 0.3, y: 2.05, w: 3, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: AMBER });
text(s, "External Alzheimer's cohorts", { x: M + 0.3, y: 2.4, w: 5.4, h: 0.5, fontFace: "Cambria", fontSize: 22 });
text(s, [
  { text: "Further public AD vs healthy EEG datasets from other sites and recording systems.", options: { bullet: true, breakLine: true } },
  { text: "Each file checked: hashes, labels, channel order.", options: { bullet: true, breakLine: true } },
  { text: "Duplicates removed across datasets and against ds004504 (ds006036 shares its participant IDs).", options: { bullet: true, breakLine: true } },
  { text: "Our fixed models will be applied with no retraining or tuning.", options: { bullet: true } },
], { x: M + 0.3, y: 3.05, w: 5.4, h: 3.4, fontSize: 14, color: MUTED, paraSpaceAfter: 8 });
card(s, M + 6.15, 1.85, 5.95, 4.8, { line: AMBER, lineW: 1.25 });
text(s, "IN PROGRESS · 2", { x: M + 6.45, y: 2.05, w: 3, h: 0.3, fontSize: 11, bold: true, charSpacing: 3, color: AMBER });
text(s, "A second condition: epilepsy", { x: M + 6.45, y: 2.4, w: 5.4, h: 0.5, fontFace: "Cambria", fontSize: 22 });
text(s, "Temple University Hospital EEG corpus plus external cohorts, preregistered, split by patient.", { x: M + 6.45, y: 3.0, w: 5.4, h: 0.65, fontSize: 14, color: MUTED });
[["701", "epilepsy patients"], ["1,396", "comparison patients"], ["317", "people in Nigeria and Guinea-Bissau"]].forEach((t, i) => {
  const x = M + 6.45 + i * 1.82;
  text(s, t[0], { x, y: 3.85, w: 1.75, h: 0.6, fontFace: "Cambria", fontSize: 28, color: AMBER });
  text(s, t[1], { x, y: 4.5, w: 1.7, h: 0.75, fontSize: 12, color: MUTED });
});
text(s, "Data locked and checked: no patient in both training and test. Model training is under way.", { x: M + 6.45, y: 5.5, w: 5.4, h: 0.9, fontSize: 14, color: CREAM });
s.addNotes("Speaker: Maan.\n\nAll the results you have seen come from one dataset of 65 people. The real test is data the models have never seen, and that work is in progress; no results from it are in our report yet. First, external Alzheimer's datasets from other hospitals: we are verifying each file and removing people who appear in more than one dataset, then we will run our fixed models on them without retraining. Second, we are applying the same pipeline to epilepsy, on the Temple University Hospital EEG corpus and cohorts from Africa: about 700 epilepsy patients and 1,400 comparison patients. The data are locked and checked, and training is under way. Jaber will conclude.");

// =============== 14. Conclusions ===============
pres.addSection({ title: "Conclusions" });
s = content("Conclusions");
kick(s, "Conclusions");
title(s, ["An honest answer: ", ["no gain"], " from microstates inside EEGNet"]);
const concl = [
  ["The hybrid did not win", "0.791 vs 0.816 for EEGNet (p = 0.59). Adding a microstate branch inside the network gave no measurable gain.", CORAL],
  ["Fusion was best, not proven", "Late fusion had the highest mean (0.869) but was not significantly better than either network ensemble.", AMBER],
  ["Simple is competitive", "24 explainable microstate numbers with logistic regression reached 0.831, close to the deep networks.", GREEN],
  ["Method matters most", "A random split inflated accuracy by about 10 points. Splitting by person and preregistering keep results honest.", BLUE],
];
concl.forEach((c, i) => {
  const x = M + (i % 2) * 6.15, y = 1.85 + Math.floor(i / 2) * 2.45, w = 5.95, h = 2.25;
  card(s, x, y, w, h);
  s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.3, w: 0.42, h: 0.42, fill: { color: c[2] }, line: { color: c[2] }, objectName: id("dot") });
  text(s, String(i + 1), { x: x + 0.3, y: y + 0.3, w: 0.42, h: 0.42, align: "center", valign: "middle", fontSize: 15, bold: true, color: BG });
  text(s, c[0], { x: x + 0.95, y: y + 0.32, w: w - 1.2, h: 0.4, fontSize: 17, bold: true });
  text(s, c[1], { x: x + 0.95, y: y + 0.85, w: w - 1.2, h: h - 1.0, fontSize: 14, color: MUTED });
});
s.addNotes("Speaker: Jaber (slides 14-16: about 3 minutes).\n\nTo conclude. Our hybrid did not beat EEGNet: 0.791 against 0.816. Late fusion had the best mean, 0.869, but we cannot claim it is better without new data. A simple, explainable baseline came very close to the deep networks. And the biggest lesson is about method: a wrong split adds about 10 points of accuracy for free, so splitting by person and fixing the analysis in advance matter more than the model.");

// =============== 15. Contributions & limitations ===============
s = content("Conclusions");
kick(s, "Contributions to the field");
title(s, ["What we add, and ", ["what still limits it"]]);
card(s, M, 1.85, 5.95, 4.8);
text(s, "Contributions", { x: M + 0.3, y: 2.05, w: 5, h: 0.45, fontFace: "Cambria", fontSize: 22, color: AMBER });
text(s, [
  { text: "A hybrid EEGNet with a microstate branch, maps fitted on training subjects only.", options: { bullet: true, breakLine: true } },
  { text: "A direct, subject-wise comparison with EEGNet and a microstate baseline.", options: { bullet: true, breakLine: true } },
  { text: "A preregistered confirmation run, so the headline is not the luckiest variant.", options: { bullet: true, breakLine: true } },
  { text: "A measured leakage demonstration on the same data and network.", options: { bullet: true, breakLine: true } },
  { text: "Open code, results and preregistration on GitHub.", options: { bullet: true } },
], { x: M + 0.3, y: 2.65, w: 5.4, h: 3.9, fontSize: 14, color: CREAM, paraSpaceAfter: 8 });
card(s, M + 6.15, 1.85, 5.95, 4.8);
text(s, "Limitations", { x: M + 6.45, y: 2.05, w: 5, h: 0.45, fontFace: "Cambria", fontSize: 22, color: CORAL });
text(s, [
  { text: "Same 65 subjects in all comparisons: not an independent test set.", options: { bullet: true, breakLine: true } },
  { text: "Small sample (13 test subjects per fold) can miss modest differences.", options: { bullet: true, breakLine: true } },
  { text: "One dataset, one site, eyes-closed rest only.", options: { bullet: true, breakLine: true } },
  { text: "The hybrid is one design; others were not ruled out.", options: { bullet: true, breakLine: true } },
  { text: "Research only: not a diagnostic test.", options: { bullet: true } },
], { x: M + 6.45, y: 2.65, w: 5.4, h: 3.9, fontSize: 14, color: CREAM, paraSpaceAfter: 8 });
s.addNotes("Speaker: Jaber.\n\nOur contributions: a hybrid EEGNet with a microstate branch, a fair subject-wise comparison, a preregistered confirmation run, a measured leakage demonstration, and everything open on GitHub. The limitations are just as important: the same 65 people are in every comparison, the sample is small, it is one dataset from one site, and this is research, not a diagnostic test. That is exactly why testing on new data is our next step.");

// =============== 16. Thank you ===============
s = pres.addSlide({ masterName: "TITLE", sectionTitle: "Conclusions" });
chips(s, 11.0, 0.55, 0.42);
kick(s, "Thank you");
s.addText([{ text: "Questions?", options: { italic: true, color: AMBER } }], { placeholder: "title" });
s.addText("Code, results and preregistration: github.com/Mg2n/NeuroState", { placeholder: "body" });
text(s, [
  { text: "Nawaf Mohammed Alghamdi (Leader)  ·  Mohammed Saeed Alamodi  ·  Abdulaziz Khaled Alhassan  ·  Maan Abdullah Alghamdi  ·  Jaber Saleh Alsaikhan", options: { breakLine: true } },
  { text: "Next: testing the fixed models on new data (in progress)", options: { color: AMBER } },
], { x: M, y: 4.75, w: 12.1, h: 0.7, fontSize: 13 });
s.addNotes("Speaker: Jaber.\n\nThank you for listening. Our code, results and preregistration are on GitHub, and testing on new data is in progress. We are happy to take questions.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
