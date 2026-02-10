/* =========================================================
   Z.A.L HUB SERVER · v1.2.1
   Poort ↔ Veld ↔ Generaals ↔ FACTUM
   ========================================================= */

const express = require("express");
const cors = require("cors");
const path = require("path");
const factum = require("./api/factum"); // Factum import

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

/* ---------------------------------------------------------
   VEILIGE MODULE LOADER
   --------------------------------------------------------- */
async function loadApi(name) {
  try {
    const mod = require(path.join(__dirname, "api", name + ".js"));
    return mod.default || mod;
  } catch (e) {
    return null;
  }
}

/* ---------------------------------------------------------
   FACTUM ROUTE (Feitelijke Bron)
   --------------------------------------------------------- */
app.post("/api/factum", express.json(), async (req, res) => {
  try {
    const { query } = req.body || {};
    const result = await factum(query);
    res.json(result);
  } catch (e) {
    console.error("FACTUM-fout:", e);
    res.status(500).json({
      source: "factum",
      answer: "FACTUM kon deze vraag niet verwerken door een resonantie-breuk."
    });
  }
});

/* ---------------------------------------------------------
   GENERIEKE API ROUTER (AETRON, LUXEN, Z3RO)
   --------------------------------------------------------- */
app.post("/api/:mode", async (req, res) => {
  const raw = String(req.params.mode).toLowerCase();
  const mode = raw.replace(/\.js$/, "");
  const text = req.body?.text || "";
  const vectors = req.body?.vectors || {};

  const handler = await loadApi(mode);

  if (!handler) {
    return res.status(200).json({
      prefix: "Z.A.L",
      cluster: "OFFLINE",
      answer: `Geen specifieke module voor ${mode}. Vrije laag actief.`
    });
  }

  try {
    const result = await handler({ text, vectors, body: req.body });
    return res.status(200).json({
      prefix: mode.toUpperCase(),
      cluster: result.cluster || "ACTIEF",
      answer: result.answer || result.text || "Geen inhoud",
      vectors
    });
  } catch (e) {
    return res.status(200).json({
      prefix: "Z.A.L",
      answer: "Resonantie-breuk. Terug naar basislaag."
    });
  }
});

/* ---------------------------------------------------------
   PAGINA ROUTES
   --------------------------------------------------------- */
app.get("/", (_, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/dashboard", (_, res) => res.sendFile(path.join(__dirname, "dashboard.html")));

const PORT = 4100;
app.listen(PORT, () => {
  console.log(`🟢 Z.A.L Hub actief op http://localhost:${PORT}`);
});