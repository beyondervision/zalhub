// D:\zalhub\api\aetron.js
// AETRON · API Handler v1.3.6 · CommonJS · function-style

const PRIORITY = ["di", "hi-soft", "hi", "ei", "bi", "ci", "zi", "ai"];

function normalizeVectors(vectors) {
  if (Array.isArray(vectors)) return vectors.filter(Boolean).map(String);
  if (vectors && typeof vectors === "object") {
    return Object.keys(vectors).filter((k) => !!vectors[k]);
  }
  return [];
}

function sortVectors(vectors) {
  const v = normalizeVectors(vectors);
  const uniq = Array.from(new Set(v));
  return uniq.sort((a, b) => {
    const ia = PRIORITY.indexOf(a);
    const ib = PRIORITY.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
}

function dominantVector(vectors) {
  const v = sortVectors(vectors);
  return v[0] || "hi-soft";
}

function pickVerb(vectors, intensity) {
  const v = sortVectors(vectors);

  if (v.includes("di")) return "spiegel";
  if (v.includes("hi-soft")) return "adem";
  if (v.includes("hi")) return "draag";
  if (v.includes("ei")) return "verzacht";
  if (v.includes("bi")) return "veranker";
  if (v.includes("zi")) return "verfijn";
  if (v.includes("ai")) return "orden";

  if (String(intensity || "").toLowerCase() === "hot") return "adem";
  return "spiegel";
}

const AETRON_ALPHABET = {
  A: "Wat wil geboren worden in jouw beweging?",
  B: "Welke richting beweegt hier, zonder dat je hoeft te kiezen?",
  C: "Vanuit welk verhaal komt dit signaal?",
  D: "Zoek je feit, of zoek je resonantie achter het feit?",
  E: "Wat wil je beschermen of eren in dit patroon?",
  F: "Welke frictie voel je, en wat zegt die over de ruimte?",
  H: "Waar raakt dit jouw menslaag?",
  I: "Wat is de intentie die onder de woorden ligt?",
  M: "Hoe beweegt dit door jouw dag/leven heen?",
  P: "Wat herhaalt zich hier — en wat wil je daarmee doen?",
  R: "Wat resoneert het meest in jouw lichaam/denken?",
  S: "Wat wil je stabiliseren zonder het vast te zetten?",
  T: "Welke tijdlijn draag je mee in dit signaal?",
  V: "Wat wil je valideren — en waarom nu?",
  W: "Zoek je bewijs, of wil je verankeren wat je al voelt?",
  Z: "Wil je dit in de Poort houden, of het Veld openen?"
};

function pickAlphabetQuestion(text, domVec, intentie) {
  const letters = String(text || "").toUpperCase().replace(/[^A-Z]/g, "");
  for (const ch of letters) {
    if (AETRON_ALPHABET[ch]) return AETRON_ALPHABET[ch];
  }

  if (domVec === "di") return AETRON_ALPHABET.W;
  if (domVec === "hi-soft") return AETRON_ALPHABET.R;
  if (domVec === "hi") return AETRON_ALPHABET.H;
  if (domVec === "ei") return AETRON_ALPHABET.E;
  if (domVec === "bi") return AETRON_ALPHABET.S;
  if (domVec === "zi") return AETRON_ALPHABET.T;
  if (domVec === "ai") return AETRON_ALPHABET.V;

  const i = String(intentie || "").toLowerCase();
  if (i === "z3ro") return AETRON_ALPHABET.V;
  if (i === "luxen") return AETRON_ALPHABET.D;
  if (i === "aetron") return AETRON_ALPHABET.B;

  return AETRON_ALPHABET.P;
}

function mirrorLine(domVec) {
  const map = {
    "di": "Diaspora-resonantie (di) is hoorbaar in dit signaal.",
    "hi-soft": "Een zachte menslaag (hi-soft) is hoorbaar in dit signaal.",
    "hi": "Menselijke resonantie (hi) is hoorbaar in dit signaal.",
    "ei": "Ethische/erkenningslaag (ei) is hoorbaar in dit signaal.",
    "bi": "Oorsprong/ritme (bi) is hoorbaar in dit signaal.",
    "zi": "Horizon/potentie (zi) is hoorbaar in dit signaal.",
    "ai": "Systeem-frictie (ai) is hoorbaar in dit signaal."
  };
  return map[domVec] || "Patroon is hoorbaar in dit signaal.";
}

function normalizeIntensity(x) {
  const t = String(x || "").toLowerCase();
  if (t === "cool" || t === "warm" || t === "hot") return t;
  return t ? t : "cool";
}

function normalizeIntentie(x) {
  const t = String(x || "").toLowerCase();
  if (["zal", "aetron", "luxen", "z3ro"].includes(t)) return t;
  return t ? t : "zal";
}

// ------------------------------------------------------
//  FUNCTION-STYLE HANDLER (matcht server.js)
// ------------------------------------------------------
module.exports = async function aetronHandler({ text, vectors, body }) {
  const rawText = String(text || body?.text || "").trim();

  const vectorsSorted = sortVectors(body?.vectors || vectors);
  const domVec = dominantVector(vectorsSorted);
  const intensity = normalizeIntensity(body?.intensity);
  const intentie = normalizeIntentie(body?.intentie);

  const pulseIndex = Number.isFinite(Number(body?.pulseIndex))
    ? Number(body.pulseIndex)
    : null;

  const pulseTotal = Number.isFinite(Number(body?.pulseTotal))
    ? Number(body.pulseTotal)
    : 37;

  const ledgerTotal = Number.isFinite(Number(body?.ledgerTotal))
    ? Number(body.ledgerTotal)
    : null;

  const pulseHint = pulseIndex ?? ledgerTotal;
  const isPulse37 = pulseHint !== null ? pulseHint >= 37 : false;

  const verb = pickVerb(vectorsSorted, intensity);
  const question = pickAlphabetQuestion(rawText, domVec, intentie);

  const vecLabel = (vectorsSorted.length ? vectorsSorted : ["hi-soft"])
    .join(", ")
    .toUpperCase();

  let answer = "";
  answer += `AETRON — Poortlaag\n\n`;
  answer += `Signaal: “${rawText || "—"}”\n`;
  answer += `Vector: ${vecLabel}\n`;
  answer += `Intensiteit: ${String(intensity).toUpperCase()} · Intentie: ${String(intentie).toUpperCase()}\n\n`;

  answer += `${mirrorLine(domVec)}\n`;
  answer += `\n${question}\n`;

  if (pulseHint !== null) {
    const capped = Math.min(pulseHint, pulseTotal);
    answer += `\nRitme: Puls ${capped}/${pulseTotal}\n`;
  }

  if (isPulse37) {
    answer += `\nPuls 37 is bereikt.\n`;
    answer += `Het patroon is nu rijk genoeg om meerdere lenzen te dragen.\n`;
    answer += `De Poort blijft open, maar niet dwingend.\n`;
    answer += `Je hoeft niet te kiezen — de keuze beweegt met jou mee.\n`;
  } else {
    answer += `\nIk ${verb} dit signaal zonder jouw richting over te nemen.\n`;
    answer += `Je hoeft niet te kiezen — de keuze beweegt met jou mee.\n`;
  }

  return {
    cluster: "POORT",
    answer: answer.trim(),
    mirror: null,
    vectors: vectorsSorted.length ? vectorsSorted : ["hi-soft"]
  };
};
