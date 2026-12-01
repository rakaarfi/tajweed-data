import { readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL(".", import.meta.url).pathname;
const golden = JSON.parse(readFileSync(ROOT + "../alquran-api-go/assets/quran_golden_data.json", "utf8"));
const qfV2 = JSON.parse(readFileSync(ROOT + "out/tajweed_v2.json", "utf8"));

const RULE_MAP = {
  hamzat_wasl: "hamzat_wasl",
  madd_2: "mad_tabii",
  madd_6: "mad_lazim",
  madd_muttasil: "mad_wajib_muttashil",
  madd_munfasil: "mad_jaiz_munfashil",
  madd_246: "mad_aridh_lissukun",
  ikhfa: "ikhfa_haqiqi",
  ikhfa_shafawi: "ikhfa_syafawi",
  idghaam_ghunnah: "idgham_bighunnah",
  idghaam_no_ghunnah: "idgham_bilaghunnah",
  idghaam_shafawi: "idgham_syafawi",
  idghaam_mutajanisayn: "idgham_mutajanisain",
  idghaam_mutaqaribayn: "idgham_mutaqaribain",
  iqlab: "iqlab",
  ghunnah: "ghunnah",
  lam_shamsiyyah: "lam_syamsiyyah",
  qalqalah: "qalqalah",
  silent: "_slnt",
};
const NON_RULE = new Set(["_slnt"]);
const HAMZAH = new Set(["ء", "آ", "أ", "إ", "ؤ", "ئ"]);
const HALQI = new Set(["ء", "آ", "أ", "إ", "ؤ", "ئ", "ه", "ع", "ح", "غ", "خ"]);
const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671]/;
const PAUSE = /[\u06D6-\u06DC\u06DE\u06DF\u06E9]/;
const QALQ = new Set(["ق", "ط", "ب", "ج", "د"]);

function isLetter(c) {
  return c !== undefined && LETTER.test(c);
}
function anchorMatch(rule, t, i) {
  const c = t[i];
  const n = t[i + 1];
  switch (rule) {
    case "hamzat_wasl":
      return c === "ٱ";
    case "lam_shamsiyyah":
      return c === "ل" && n === "ّ" === false && t.slice(i + 1, i + 3).includes("ّ");
    case "qalqalah":
      return QALQ.has(c) && (n === "ْ" || n === "ّ");
    case "ghunnah":
      return (c === "ن" || c === "م") && n === "ّ";
    case "ikhfa":
    case "ikhfa_shafawi":
    case "iqlab":
    case "idghaam_ghunnah":
    case "idghaam_no_ghunnah":
    case "idghaam_shafawi":
      return ((c === "ن" || c === "م") && n === "ْ") || c === "ٌ" || c === "ً" || c === "ٍ";
    case "madd_2":
    case "madd_6":
    case "madd_muttasil":
    case "madd_munfasil":
    case "madd_246":
      return c === "ٓ" || c === "ٰ" || c === "ٓ";
    default:
      return null;
  }
}
function reAnchor(rule, t, start, win = 8) {
  const direct = anchorMatch(rule, t, start);
  if (direct) return start;
  for (let d = 1; d <= win; d++) {
    if (anchorMatch(rule, t, start - d)) return start - d;
    if (anchorMatch(rule, t, start + d)) return start + d;
  }
  return -1;
}

const data = {};
const stats = {};
let fixedHa = 0;
let anchored = 0;
let unanchored = 0;
const anomalies = [];

function bump(rule, vk) {
  stats[rule] ??= { occurrences: 0, verses: new Set() };
  stats[rule].occurrences++;
  stats[rule].verses.add(vk);
}

for (const surah of golden) {
  for (const verse of surah.verses) {
    const vk = `${surah.surah_number}:${verse.verse_number}`;
    const text = (verse.text || "").replace(/^\ufeff/, "");
    const words = text.split(" ");
    const wordOf = (idx) => {
      let w = 0;
      for (let i = 0; i < idx && i < text.length; i++) if (text[i] === " ") w++;
      return w;
    };
    const rules = [];

    for (const a of verse.tajweed_rules || []) {
      let rule = RULE_MAP[a.rule];
      if (!rule) {
        anomalies.push({ type: "unknown_rule", vk, rule: a.rule });
        continue;
      }
      if (rule === "mad_wajib_muttashil") {
        const seg = text.slice(a.start_index, a.end_index);
        const nxt = text[a.end_index];
        const prev = text[a.start_index - 2];
        if (seg.includes("ٰ") && seg.includes("ٓ") && HAMZAH.has(nxt) && prev === "ه") {
          rule = "mad_jaiz_munfashil";
          fixedHa++;
        }
      }
      let wi = -1;
      if (rule !== "_slnt") {
        const ai = reAnchor(a.rule, text, a.start_index);
        if (ai >= 0) {
          wi = wordOf(ai);
          anchored++;
        } else unanchored++;
      }
      if (rule === "qalqalah") {
        let i = a.end_index;
        let atEnd = true;
        let hasPause = false;
        while (i < text.length) {
          if (PAUSE.test(text[i])) hasPause = true;
          if (isLetter(text[i])) {
            atEnd = false;
            break;
          }
          i++;
        }
        rule = hasPause || atEnd ? "qalqalah_kubra" : "qalqalah_sughra";
      }
      if (!NON_RULE.has(rule)) {
        rules.push({ rule, wi });
        bump(rule, vk);
      }
    }

    for (let i = 0; i < text.length; i++) {
      const isNunSukun = text[i] === "ن" && text[i + 1] === "ْ";
      const isMimSukun = text[i] === "م" && text[i + 1] === "ْ";
      const isTanween = text[i] === "ٌ" || text[i] === "ً" || text[i] === "ٍ";
      if (!isNunSukun && !isMimSukun && !isTanween) continue;
      const anchor = isTanween ? i - 1 : i;
      let from = isTanween ? i + 1 : i + 2;
      if (isTanween && (text[from] === "ا" || text[from] === "ٱ")) from++;
      let next = null;
      for (let j = from; j < text.length && next === null; j++) if (isLetter(text[j])) next = text[j];
      if (!next) continue;
      if (isMimSukun) {
        if (next !== "ب" && next !== "م") {
          rules.push({ rule: "izhar_syafawi", wi: wordOf(anchor) });
          bump("izhar_syafawi", vk);
        }
      } else if (HALQI.has(next)) {
        rules.push({ rule: "izhar_halqi", wi: wordOf(anchor) });
        bump("izhar_halqi", vk);
      }
      if (isNunSukun) i++;
    }

    for (let i = 0; i < text.length - 1; i++) {
      if (text[i] !== "ٱ" || text[i + 1] !== "ل") continue;
      let j = i + 2;
      let shadda = false;
      while (j < text.length && !isLetter(text[j])) {
        if (text[j] === "ّ") shadda = true;
        j++;
      }
      const c1 = text[j];
      if (c1 === undefined) continue;
      if (c1 === "ل") {
        rules.push({ rule: "lam_syamsiyyah_geminate", wi: wordOf(i) });
        bump("lam_syamsiyyah_geminate", vk);
      } else if (text[j + 1] === "ّ" || shadda) {
        rules.push({ rule: "lam_syamsiyyah", wi: wordOf(i) });
        bump("lam_syamsiyyah_text", vk);
      } else {
        rules.push({ rule: "lam_qamariyyah", wi: wordOf(i) });
        bump("lam_qamariyyah_text", vk);
      }
    }

    const seen = new Set();
    const deduped = [];
    for (const r of rules) {
      const key = `${r.rule}|${r.wi}`;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(r);
    }

    data[vk] = { w: words, r: deduped };
  }
}

const index = {};
for (const [vk, v] of Object.entries(data)) {
  for (const r of v.r) {
    index[r.rule] ??= { occurrences: 0, verses: [] };
    index[r.rule].occurrences++;
  }
}
for (const [rule] of Object.entries(index)) {
  index[rule].verses = Object.entries(data).filter(([, v]) => v.r.some((x) => x.rule === rule)).map(([k]) => k);
}
writeFileSync(ROOT + "out/release_index.json", JSON.stringify(index));

const validation = [];
for (const [rule, s] of Object.entries(stats)) {
  if (rule.startsWith("_")) continue;
  const norm = rule.replace(/_text$/, "");
  const qfRule = norm === "lam_syamsiyyah_geminate" ? "lam_syamsiyyah_geminate" : norm;
  const qfVerses = new Set(
    Object.entries(qfV2).filter(([, v]) => v.r.some((x) => x.rule === qfRule || (qfRule === "lam_syamsiyyah" && x.rule === "lam_syamsiyyah"))).map(([k]) => k),
  );
  let inter = 0;
  for (const v of s.verses) if (qfVerses.has(v)) inter++;
  const union = new Set([...s.verses, ...qfVerses]).size;
  validation.push({ rule: norm, release: s.verses.size, qf: qfVerses.size, jaccard: +(inter / union).toFixed(4) });
}
validation.sort((a, b) => a.jaccard - b.jaccard);

writeFileSync(ROOT + "out/tajweed_release.json", JSON.stringify(data));
const summary = Object.fromEntries(
  Object.entries(stats)
    .filter(([k]) => !k.startsWith("_"))
    .map(([k, v]) => [k, { occurrences: v.occurrences, verses: v.verses.size }])
    .sort((a, b) => b[1].occurrences - a[1].occurrences),
);
writeFileSync(
  ROOT + "out/release_stats.json",
  JSON.stringify({ summary, fixedHa, anchored, unanchored, anomalies: anomalies.length, validation }, null, 2),
);

console.log("verses:", Object.keys(data).length, "| fixedHa:", fixedHa, "| anchored:", anchored, "| unanchored:", unanchored, "| anomalies:", anomalies.length);
console.log("\nvalidasi silang vs QF v2 (Jaccard ayat, terendah dulu):");
for (const v of validation) console.log(" ", v.rule.padEnd(24), "rel", String(v.release).padStart(5), "qf", String(v.qf).padStart(5), "J", v.jaccard);
