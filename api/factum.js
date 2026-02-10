// api/factum.js
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");

// ---------------------------------------------------------
// 1. TIMELINE (offline canon)
// ---------------------------------------------------------
function loadTimeline() {
  try {
    const filePath = path.join(__dirname, "..", "data", "timeline.json");
    const raw = fs.readFileSync(filePath, "utf8");
    const json = JSON.parse(raw);
    return Array.isArray(json.timeline) ? json.timeline : [];
  } catch (e) {
    console.error("FACTUM: kon timeline.json niet laden:", e.message);
    return [];
  }
}

// ---------------------------------------------------------
// 2. WIKIPEDIA BRIDGE
// ---------------------------------------------------------
async function wikiSearch(query) {
  try {
    const url = `https://nl.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = await res.json();
    if (data.extract) {
      return {
        source: "wikipedia",
        answer: data.extract
      };
    }
    return null;
  } catch (e) {
    console.error("FACTUM Wikipedia-fout:", e.message);
    return null;
  }
}

// ---------------------------------------------------------
// 3. NIEUWS / OVERHEID BRIDGE (placeholder)
// ---------------------------------------------------------
async function newsBridge(query) {
  return {
    source: "news",
    answer: "Geen timeline-hit en Wikipedia gaf geen resultaat. Nieuws-bridge volgt."
  };
}

// ---------------------------------------------------------
// 4. FACTUM MAIN
// ---------------------------------------------------------
module.exports = async function factum(query) {
  const q = (query || "").toLowerCase().trim();

  if (!q) {
    return {
      source: "factum",
      answer: "Geen vraag ontvangen in FACTUM."
    };
  }

  const timeline = loadTimeline();

  // 1. Offline timeline match op tags
  const hit = timeline.find(item =>
    Array.isArray(item.tags) &&
    item.tags.some(tag => q.includes(String(tag).toLowerCase()))
  );

  if (hit) {
    return {
      source: "timeline",
      answer: hit.summary
    };
  }

  // 2. Wikipedia poging
  const wiki = await wikiSearch(query);
  if (wiki) return wiki;

  // 3. Nieuws fallback
  return await newsBridge(query);
};
