// Pulls public MangaLib bookmarks and writes manga.js.
// Titles from Zenko (its lists are private) can be added by hand
// in manga-order.json → "extra".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USER_ID = 247436;
// MangaLib folders that count as "liked enough to rank"
// (checked in this order; the first folder a title is found in wins)
const BASE_FOLDERS = [[5, "Улюблене"], [4, "Прочитано"], [1, "Читаю"]];
const SG = "Брама Штейна"; // the user's own "Врата Штейна!!!" folder → a separate block on the site
const TYPES = { "Манга": "Манга", "Манхва": "Манхва", "Маньхуа": "Маньхуа", "Комикс западный": "Комікс", "OEL-манга": "OEL-манга", "Руманга": "Руманга" };

const cfgPath = path.join(ROOT, "manga-order.json");
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : { order: [], hidden: [], extra: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function lib(p) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch("https://api.lib.social/api/" + p, { headers: { "Site-Id": "1", Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
    if (res.ok) return res.json();
    await sleep(2000 * (i + 1));
  }
  throw new Error("MangaLib API failed: " + p);
}

const folders = (await lib(`bookmarks/folder/${USER_ID}`)).data;
const count = (id) => (folders.find((f) => f.id === id) || {}).count || 0;
const sgFolder = folders.find((f) => /штейн|stein/i.test(f.name || ""));
const FOLDERS = [...(sgFolder ? [[sgFolder.id, SG]] : []), ...BASE_FOLDERS];

const imgDir = path.join(ROOT, "manga");
fs.mkdirSync(imgDir, { recursive: true });
async function cover(m) {
  const url = m.cover && (m.cover.md || m.cover.default || m.cover.thumbnail);
  const file = String(m.id) + ".jpg";
  const out = path.join(imgDir, file);
  if (!fs.existsSync(out) && url) {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0", Referer: "https://mangalib.me/" } });
    if (res.ok) fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  }
  return "manga/" + file;
}

const seen = new Map();
for (const [fid, label] of FOLDERS) {
  for (let page = 1; ; page++) {
    const r = await lib(`bookmarks?user_id=${USER_ID}&status=${fid}&page=${page}`);
    for (const b of r.data) {
      const m = b.media;
      if (!m || seen.has(String(m.id))) continue; // the first (best) folder wins
      seen.set(String(m.id), {
        id: String(m.id),
        title: m.eng_name || m.name,
        original: m.name && m.name !== m.eng_name ? m.name : "",
        kind: TYPES[m.type && m.type.label] || (m.type && m.type.label) || "",
        folder: label,
        chapter: b.meta && b.meta.item_number ? b.meta.item_number : null,
        poster: await cover(m),
        link: `https://mangalib.me/ru/manga/${m.slug_url}`,
        source: "MangaLib",
      });
    }
    if (r.data.length < 25) break;
    await sleep(400);
  }
}
for (const x of cfg.extra || []) seen.set(String(x.id), { folder: "Улюблене", source: "Zenko", ...x, id: String(x.id) });

// ---------- Ukrainian titles: manual ones first, then the Hikka catalogue ----------
const norm = (s) => (s || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const bigrams = (s) => { const t = norm(s).replace(/ /g, ""), out = new Map(); for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); out.set(g, (out.get(g) || 0) + 1); } return out; };
const similar = (a, b) => { // Dice coefficient, 0..1
  const A = bigrams(a), B = bigrams(b); let both = 0, n = 0;
  A.forEach((c, g) => { both += Math.min(c, B.get(g) || 0); n += c; }); B.forEach((c) => (n += c));
  return n ? (2 * both) / n : 0;
};
async function hikkaUa(names) {
  for (const q of names.filter(Boolean)) {
    try {
      const res = await fetch("https://api.hikka.io/manga?page=1&size=5", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: q.slice(0, 100) }) });
      if (!res.ok) continue;
      const list = (await res.json()).list || [];
      let best = null, bestScore = 0;
      for (const h of list) {
        const s = Math.max(...names.filter(Boolean).flatMap((n) => [h.title_original, h.title_en].filter(Boolean).map((t) => similar(n, t))));
        if (s > bestScore) { best = h; bestScore = s; }
      }
      if (best && best.title_ua && bestScore >= 0.72) return best.title_ua;
    } catch (_) {}
    await sleep(300);
  }
  return null;
}
for (const m of seen.values()) {
  const manual = (cfg.titles || {})[m.id];
  const ua = manual || (m.source === "MangaLib" ? await hikkaUa([m.original || m.title, m.title]) : null);
  if (ua) {
    m.en = m.en || m.title;
    m.title = ua;
    m.uaSource = manual ? "manual" : "hikka";
  }
}

const rank = { [SG]: -1, "Улюблене": 0, "Прочитано": 1, "Читаю": 2 };
// ---------- Zenko (tools/update-zenko.mjs) — skip titles already on MangaLib ----------
// Compared after Ukrainian titles are known: by English, original and Ukrainian names.
const zPath = path.join(ROOT, "zenko.json");
const zenko = fs.existsSync(zPath) ? JSON.parse(fs.readFileSync(zPath, "utf8")) : [];
const libItems = [...seen.values()];
const same = (x, y) => {
  const p = norm(x).replace(/ /g, ""), q = norm(y).replace(/ /g, "");
  if (!p || !q) return false;
  if (Math.min(p.length, q.length) >= 10 && (p.includes(q) || q.includes(p))) return true;
  return similar(x, y) >= 0.8;
};
let zAdded = 0;
for (const z0 of zenko) {
  const z = { ...z0, title: z0.title.trim(), en: (z0.en || "").trim() };
  const manual = (cfg.titles || {})[z.id];
  if (manual) { z.en = z.en || z.title; z.title = manual; }
  const mine = [z.title, z.en, z.original].filter(Boolean);
  const twin = libItems.find((m) => mine.some((x) => [m.title, m.en, m.original].filter(Boolean).some((y) => same(x, y))));
  if (twin) { if ((rank[z.folder] ?? 3) < (rank[twin.folder] ?? 3)) twin.folder = z.folder; continue; } // keep the better folder
  if (!seen.has(z.id)) { seen.set(z.id, z); zAdded++; }
}
if (zenko.length) console.log(`zenko: ${zenko.length} titles, ${zAdded} not on MangaLib`);

const hidden = new Set(cfg.hidden || []);
const pos = new Map((cfg.order || []).map((id, i) => [id, i]));
const all = [...seen.values()].map((m) => (hidden.has(m.id) ? { ...m, hidden: true } : m))
  .sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e6) - (pos.has(b.id) ? pos.get(b.id) : 1e6)
    || (rank[a.folder] ?? 3) - (rank[b.folder] ?? 3) || (a.folder === SG ? 0 : a.title.localeCompare(b.title)));
// The site calls the series "Брама Штейна" everywhere (Hikka: "Штайнова;Брама"); main story and 0 first
for (const m of all) m.title = m.title.replace(/Штайнова;s*Брама/g, SG);
const sgRank = (m) => (/^steins;?s*gate$/i.test((m.original || m.en || "").trim()) ? 0 : /0$/.test((m.original || m.en || "").trim()) ? 1 : 2);
const pedestal = all.filter((m) => m.folder === SG && !m.hidden).sort((x, y) => sgRank(x) - sgRank(y));
const list = all.filter((m) => m.folder !== SG);

const date = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(new Date()).replace(" р.", "");
const data = {
  profile: `https://mangalib.me/ru/user/${USER_ID}`,
  updated: date,
  stats: { reading: count(1), read: count(4), favorite: count(5), planned: count(2) },
  pedestal: { title: SG, items: pedestal },
  manga: list,
  config: cfg,
};
const out = path.join(ROOT, "manga.js");
try {
  const old = fs.readFileSync(out, "utf8");
  const prev = JSON.parse(old.slice(old.indexOf("{"), old.lastIndexOf("}") + 1));
  if (JSON.stringify({ ...prev, updated: "" }) === JSON.stringify({ ...data, updated: "" })) data.updated = prev.updated;
} catch (_) {}
fs.writeFileSync(out, `// Згенеровано автоматично з MangaLib (tools/update-manga.mjs) — руками не міняй.
// Порядок, приховані тайтли і ручні тайтли з Zenko — у manga-order.json.
const MANGA = ${JSON.stringify(data, null, 2)};
`);
console.log(`manga: ${list.length} titles + ${pedestal.length} in "${SG}"`);
