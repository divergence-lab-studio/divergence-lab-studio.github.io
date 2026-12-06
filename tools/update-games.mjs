// Pulls the Steam library (hours + achievements) and writes games.js.
// Needs the STEAM_API_KEY secret (GitHub Actions) — never commit the key.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const KEY = process.env.STEAM_API_KEY;
const VANITY = "KypucTuHKa";
const MIN_HOURS = 3; // games played less than this are not candidates
if (!KEY) { console.log("STEAM_API_KEY is not set — skipping games"); process.exit(0); }

const cfgPath = path.join(ROOT, "games-order.json");
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, "utf8")) : { order: [], hidden: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function steam(p) {
  for (let i = 0; i < 3; i++) {
    const res = await fetch(`https://api.steampowered.com/${p}${p.includes("?") ? "&" : "?"}key=${KEY}`);
    if (res.ok) return res.json();
    if (res.status === 400 || res.status === 403) return null; // e.g. no achievements in this game
    await sleep(1500 * (i + 1));
  }
  return null;
}

const steamid = (await steam(`ISteamUser/ResolveVanityURL/v1/?vanityurl=${VANITY}`)).response.steamid;
const owned = (await steam(`IPlayerService/GetOwnedGames/v1/?steamid=${steamid}&include_appinfo=1&include_played_free_games=1`)).response;
const all = owned.games || [];
const played = all.filter((g) => g.playtime_forever > 0);
const totalHours = Math.round(all.reduce((n, g) => n + g.playtime_forever, 0) / 60);

const software = new Set(cfg.software || []);
const candidates = all.filter((g) => g.playtime_forever >= MIN_HOURS * 60 && !software.has(String(g.appid)));
// Real image paths (newer games keep them under a hashed folder, the plain URL is 404)
const CDN = "https://shared.akamai.steamstatic.com/store_item_assets/";
const art = new Map();
for (let i = 0; i < candidates.length; i += 50) {
  const input = { ids: candidates.slice(i, i + 50).map((g) => ({ appid: g.appid })), context: { language: "english", country_code: "US" }, data_request: { include_assets: true } };
  try {
    const res = await fetch("https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=" + encodeURIComponent(JSON.stringify(input)));
    const items = res.ok ? (await res.json()).response.store_items || [] : [];
    for (const it of items) {
      const as = it.assets; if (!as || !as.asset_url_format) continue;
      const url = (file) => file && CDN + as.asset_url_format.replace("${FILENAME}", file);
      art.set(it.appid, { poster: url(as.library_capsule), fallback: url(as.header) || url(as.main_capsule) });
    }
  } catch (_) {}
  await sleep(300);
}
const games = [];
for (const g of candidates) {
  const a = await steam(`ISteamUserStats/GetPlayerAchievements/v1/?appid=${g.appid}&steamid=${steamid}`);
  const list = a && a.playerstats && a.playerstats.achievements;
  games.push({
    id: String(g.appid),
    title: g.name,
    hours: Math.round(g.playtime_forever / 6) / 10,
    lastPlayed: g.rtime_last_played ? new Date(g.rtime_last_played * 1000).toISOString().slice(0, 10) : "",
    ach: list && list.length ? { done: list.filter((x) => x.achieved).length, total: list.length } : null,
    poster: (art.get(g.appid) || {}).poster || (art.get(g.appid) || {}).fallback || `${CDN}steam/apps/${g.appid}/library_600x900.jpg`,
    fallback: (art.get(g.appid) || {}).fallback || `${CDN}steam/apps/${g.appid}/header.jpg`,
    link: `https://store.steampowered.com/app/${g.appid}/`,
  });
  await sleep(250);
}

const hidden = new Set(cfg.hidden || []);
const pos = new Map((cfg.order || []).map((id, i) => [id, i]));
const visible = games.map((g) => (hidden.has(g.id) ? { ...g, hidden: true } : g))
  .sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e6) - (pos.has(b.id) ? pos.get(b.id) : 1e6) || b.hours - a.hours);

const date = new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(new Date()).replace(" р.", "");
const data = {
  profile: `https://steamcommunity.com/id/${VANITY}/`,
  updated: date,
  stats: { owned: all.length, played: played.length, hours: totalHours },
  games: visible,
  config: cfg,
};
const out = path.join(ROOT, "games.js");
try { // keep the date if nothing else changed
  const old = fs.readFileSync(out, "utf8");
  const prev = JSON.parse(old.slice(old.indexOf("{"), old.lastIndexOf("}") + 1));
  if (JSON.stringify({ ...prev, updated: "" }) === JSON.stringify({ ...data, updated: "" })) data.updated = prev.updated;
} catch (_) {}
fs.writeFileSync(out, `// Згенеровано автоматично зі Steam (tools/update-games.mjs) — руками не міняй.
// Порядок і приховані ігри — у games-order.json.
const GAMES = ${JSON.stringify(data, null, 2)};
`);
console.log(`steam: ${all.length} owned, ${played.length} played, ${totalHours} h total, ${games.length} candidates (≥${MIN_HOURS} h)`);
