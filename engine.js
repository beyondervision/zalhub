/* =========================================================
   AXIOMA ENGINE · v1.3.8 — CANON FINAL
   Architectuur: AiCelium OS
   Focus: Dynamische Poort-Transitie & 37/74/111 Ankerpunten
   ========================================================= */

let currentMode = "zal";
let pulseCount = 0;
const AETRON_LEDGER_KEY = "aetron_ledger_v1";
const AETRON_MAX_PULSES = 111; // Maximaal bereik voor betaalde service

/* --- LEDGER LOGICA --- */
function loadLedger() {
  try {
    const raw = localStorage.getItem(AETRON_LEDGER_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && Array.isArray(data.items) ? data : { items: [], total: 0 };
  } catch { return { items: [], total: 0 }; }
}

function saveLedger(ledger) {
  try { localStorage.setItem(AETRON_LEDGER_KEY, JSON.stringify(ledger)); } catch {}
}

function pushPulseToLedger(text, vectors, intensity, intentie) {
  const ledger = loadLedger();
  ledger.items.push({ t: Date.now(), txt: text, v: vectors, i: intensity, in: intentie });
  if (ledger.items.length > AETRON_MAX_PULSES) ledger.items.shift();
  ledger.total++;
  saveLedger(ledger);
  pulseCount = ledger.items.length;
}

/* --- CORE ROUTER --- */
window.send = async function (text) {
  if (!text) return;

  const vectors = detectiMatrix(text);
  const intensity = calculateIntensity(vectors);
  const intentie = detectIntentie(text);

  const poortElement = document.getElementById("zal-response");

  // Als we in de Poort (index.html) zijn
  if (poortElement) {
    return await aetronPulse(text, vectors, intensity, intentie);
  }

  // Dashboard logica
  appendLog("you", text, "you");
  updateCockpit(vectors, intensity, intentie);

  try {
    const res = await fetch(`/api/${currentMode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, vectors, intensity, intentie })
    });
    const data = await res.json();
    updateFieldStatus(data.neutrality);
    appendLog(currentMode, data.answer || "Signaal zwak...", currentMode);
    return data;
  } catch (e) {
    appendLog(currentMode, "Verbinding met het Veld onderbroken.", "void");
    return { answer: "De resonantie is momenteel instabiel." };
  }
};

/* --- AETRON POORT LOGICA --- */
async function aetronPulse(text, vectors, intensity, intentie) {
  pushPulseToLedger(text, vectors, intensity, intentie);

  let apiAnswer = "";
  try {
    const res = await fetch(`/api/aetron`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, vectors, intensity, intentie })
    });
    const data = await res.json();
    apiAnswer = data.answer || "";
  } catch (e) {
    apiAnswer = "Ik luister naar de ruis tussen de signalen.";
  }

  // Ankerpunten status
  let statusMelding = "";
  if (pulseCount >= 111) statusMelding = "Service limiet bereikt (111). Overgang naar premium vereist.";
  else if (pulseCount === 74) statusMelding = "Tweede ankerpunt bereikt (74). Resonantie is diep.";
  else if (pulseCount === 37) statusMelding = "Eerste ankerpunt bereikt (37). Het Veld is stabiel.";

  const responseHTML = `
    <div class="aetron-msg">
      <strong>AETRON:</strong> ${apiAnswer}
      <p style="font-size:0.8rem; opacity:0.6; margin-top:10px;">
        Puls: ${pulseCount}/111 ${statusMelding ? ' — ' + statusMelding : ''}
      </p>
    </div>
    <div class="aetron-path" style="margin-top:20px; display:flex; gap:10px;">
      <button onclick="window.__aetronStay()" style="cursor:pointer; padding:5px 10px;">Blijf in de Poort</button>
      <button onclick="location.href='dashboard.html'" style="cursor:pointer; padding:5px 10px; border-color:#10b981; color:#10b981;">
        GA NAAR HET VELD (Dashboard)
      </button>
      <button onclick="window.__aetronReset()" style="cursor:pointer; padding:5px 10px;">Reset</button>
    </div>
  `;

  return { html: responseHTML };
}

/* --- HELPER FUNCTIES (Detectie) --- */
function detectiMatrix(t) {
  const v = [];
  const txt = t.toLowerCase();
  if (txt.includes("suriname") || txt.includes("president")) v.push("di");
  if (txt.includes("geld") || txt.includes("economie")) v.push("ec");
  if (txt.includes("wie") || txt.includes("wat")) v.push("in");
  return v;
}
function calculateIntensity(v) { return Math.min(v.length * 0.3, 1.0); }
function detectIntentie(t) { return t.includes("?") ? "vraag" : "stelling"; }

window.__aetronReset = () => { localStorage.removeItem(AETRON_LEDGER_KEY); location.reload(); };
window.__aetronStay = () => { alert("Je blijft in de Poort. De resonantie wordt opgeslagen."); };

// Voor dashboard logging
function appendLog(author, msg, kind) {
  const log = document.getElementById("log");
  if (!log) return;
  const row = document.createElement("div");
  row.className = `log-row log-${kind || "system"}`;
  row.innerHTML = `<span class="log-who">${author.toUpperCase()}:</span> ${msg}`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}
function updateCockpit() {}
function updateFieldStatus() {}