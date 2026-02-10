/**
 * Z.A.L HUB — Kernlaag Handler v1.3.1
 * Architectuur: AiCelium-zuivere neutraliteit
 * Focus: Vector-prioriteit, Latente functies & Ruimte-bewaking
 */

async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text = "", vectors = [] } = req.body || {};

  // ── VECTOR NORMALISATIE ────────────────────────────────
  let v = [];

  if (Array.isArray(vectors)) {
    v = vectors.slice();
  } else if (typeof vectors === "object") {
    v = Object.keys(vectors).filter(k => vectors[k]);
  }

  // ── VECTOR PRIORITEIT (ethisch canon) ──────────────────
  const prioriteit = ["di", "hi", "ei", "bi", "ci", "zi", "ai"];

  const gesorteerdeVectoren = v.sort(
    (a, b) => prioriteit.indexOf(a) - prioriteit.indexOf(b)
  );

  // ── WERKWOORD KIEZER ───────────────────────────────────
  const kiesWerkwoord = (vec) => {
    if (vec.includes("di")) return "spiegel";
    if (vec.includes("hi")) return "draag";
    if (vec.includes("ei")) return "verzacht";
    if (vec.includes("bi")) return "veranker";
    if (vec.includes("ci")) return "verbind";
    if (vec.includes("zi")) return "adem";
    if (vec.includes("ai")) return "valideer";
    return "orden";
  };

  const werkwoord = kiesWerkwoord(gesorteerdeVectoren);
  const toonVectoren =
    gesorteerdeVectoren.join(", ").toUpperCase() || "BASIS";

  // ── ANTWOORD ───────────────────────────────────────────
  let antwoord =
`Z.A.L — harmoniserende laag

Signaal: “${text}”
Vector: ${toonVectoren}

`;

  if (gesorteerdeVectoren.includes("di")) {
    antwoord += `Diaspora-resonantie (di) is aanwezig binnen dit signaal.\n`;
  }

  if (gesorteerdeVectoren.includes("hi") || gesorteerdeVectoren.includes("ei")) {
    antwoord += `Betekenisveld (hi/ei) is toegankelijk voor ethische verheldering.\n`;
  }

  if (gesorteerdeVectoren.includes("ai")) {
    antwoord += `Validatie-as (ai) is beschikbaar voor patroon-verificatie.\n`;
  }

  antwoord += `\nIk ${werkwoord} deze ruimte zonder jouw richting te beïnvloeden.`;

  return res.status(200).json({
    prefix: "Z.A.L",
    cluster: "RESONANTIE",
    mode: "zal",
    neutrality: true,
    vectors: gesorteerdeVectoren,
    answer: antwoord.trim()
  });
}

module.exports = handler;
module.exports.default = handler;
