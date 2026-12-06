// Pulls the public Hikka list and rebuilds favorites.js.
// Runs in GitHub Actions every day (see .github/workflows/favorites.yml),
// or locally: node tools/update-favorites.mjs
//
// Order, pedestal and hidden titles come from favorites-order.json
// (edited by hand or produced by rank.html — the tournament page).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const USER = "KypicTuHKA";
const API = "https://api.hikka.io";
const MIN_SCORE = 9;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "favorites-order.json"), "utf8"));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(p, body) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(API + p, body
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : {});
    if (res.ok) return res.json();
    await sleep(1500 * (i + 1));
  }
  throw new Error("Hikka API failed: " + p);
}

// --- stats ---
const statuses = ["completed", "watching", "planned", "on_hold", "dropped"];
const stats = {};
for (const s of statuses) {
  stats[s] = (await api(`/watch/${USER}/list?page=1&size=1`, { watch_status: s })).pagination.total;
  await sleep(300);
}

// --- every title rated MIN_SCORE or higher, any status ---
const rated = [];
for (const s of statuses) {
  for (let page = 1; ; page++) {
    const r = await api(`/watch/${USER}/list?page=${page}&size=100`, { watch_status: s, sort: ["watch_score:desc"] });
    const good = r.list.filter((e) => e.score >= MIN_SCORE);
    rated.push(...good.map((e) => ({ ...e.anime, myScore: e.score, rewatches: e.rewatches })));
    if (good.length < r.list.length || page >= r.pagination.pages) break;
    await sleep(300);
  }
}

// --- group seasons / parts / movies of one story ---
const keyOf = (a) => (a.title_en || a.title_ja || a.slug).toLowerCase().split(/:| -|-| season| part| ii$| the movie| movie/)[0].trim();
const cleanUa = (s) => (s || "").split("Штайнова;Брама").join("Брама Штейна").replace(/\s+-\s+\d+\s+сезон.*$/i, "").replace(/\s+Фільм$/, "").trim();
const groups = new Map();
for (const a of rated) {
  const k = keyOf(a);
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(a);
}

const imgDir = path.join(ROOT, "fav");
fs.mkdirSync(imgDir, { recursive: true });
async function poster(a) {
  const file = a.slug.replace(/[^a-z0-9-]/g, "").slice(0, 60) + ".jpg";
  const out = path.join(imgDir, file);
  if (!fs.existsSync(out) && a.image) {
    const res = await fetch(a.image);
    if (res.ok) fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  }
  return "fav/" + file;
}

const items = [];
for (const list of groups.values()) {
  list.sort((a, b) => (a.year || 0) - (b.year || 0) || (a.media_type === "tv" ? -1 : 1));
  const main = list[0];
  const years = list.map((x) => x.year).filter(Boolean);
  items.push({
    id: main.slug,
    title: cleanUa(main.title_ua) || main.title_en || main.title_ja,
    original: main.title_en || main.title_ja || "",
    score: Math.max(...list.map((x) => x.myScore)),
    years: !years.length ? "" : Math.min(...years) === Math.max(...years) ? String(years[0]) : `${Math.min(...years)}–${Math.max(...years)}`,
    parts: list.length,
    poster: await poster(main),
    link: "https://hikka.io/anime/" + main.slug,
  });
}

// --- apply order: pedestal first, then the tournament order, then the rest by score ---
const hidden = new Set(cfg.hidden || []);
const visible = items.map((i) => (hidden.has(i.id) ? { ...i, hidden: true } : i));
const pos = new Map((cfg.order || []).map((id, i) => [id, i]));
const pedestal = (cfg.pedestal || []).map((id) => visible.find((i) => i.id === id && !i.hidden)).filter(Boolean);
const rest = visible
  .filter((i) => !pedestal.includes(i))
  .sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e6) - (pos.has(b.id) ? pos.get(b.id) : 1e6)
    || b.score - a.score || b.parts - a.parts || a.title.localeCompare(b.title, "uk"));

const date = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(new Date()).replace(" р.", "");
const data = {
  profile: `https://hikka.io/u/${USER}`,
  updated: date,
  stats: { total: statuses.reduce((n, s) => n + stats[s], 0), completed: stats.completed, watching: stats.watching, planned: stats.planned },
  pedestal: { title: cfg.pedestalTitle || "", note: cfg.pedestalNote || "", items: pedestal },
  anime: rest,
  config: cfg,
};
// Keep the old date when nothing but the date would change (no daily empty commits)
try {
  const old = fs.readFileSync(path.join(ROOT, "favorites.js"), "utf8");
  const prev = JSON.parse(old.slice(old.indexOf("{"), old.lastIndexOf("}") + 1));
  if (JSON.stringify({ ...prev, updated: "" }) === JSON.stringify({ ...data, updated: "" })) data.updated = prev.updated;
} catch (_) { /* first run or old format */ }
const js = `// ============================================================
//  Сторінка "Улюблене". ЦЕЙ ФАЙЛ ГЕНЕРУЄТЬСЯ АВТОМАТИЧНО
//  з профілю Hikka (tools/update-favorites.mjs) — руками не міняй.
//  Порядок, п'єдестал і приховані тайтли — у favorites-order.json.
// ============================================================

const FAVORITES = ${JSON.stringify(data, null, 2)};
`;
fs.writeFileSync(path.join(ROOT, "favorites.js"), js);
console.log(`${rated.length} rated titles → ${items.length} stories (${pedestal.length} on the pedestal)`);
