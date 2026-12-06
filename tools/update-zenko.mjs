// Logs into Zenko (bookmarks there are private) and writes zenko.json.
// Needs ZENKO_EMAIL / ZENKO_PASSWORD secrets (GitHub Actions) — never commit or print them.
// The repo is public, so its Actions logs are too: log only counts, folder names and field names.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "https://api.zenko.online";
const { ZENKO_EMAIL: email, ZENKO_PASSWORD: password } = process.env;
if (!email || !password) { console.log("ZENKO_EMAIL / ZENKO_PASSWORD are not set — skipping Zenko"); process.exit(0); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let cookie = "", bearer = "";
async function call(p, opts = {}) {
  const headers = { Accept: "application/json", Origin: "https://zenko.online", Referer: "https://zenko.online/", ...(opts.body ? { "Content-Type": "application/json" } : {}) };
  if (cookie) headers.Cookie = cookie;
  if (bearer) headers.Authorization = "Bearer " + bearer;
  const res = await fetch(API + p, { ...opts, headers });
  const set = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  if (set.length) cookie = [...new Map([...cookie.split("; ").filter(Boolean), ...set.map((c) => c.split(";")[0])].map((c) => [c.split("=")[0], c])).values()].join("; ");
  const text = await res.text();
  let data = null; try { data = JSON.parse(text); } catch (_) {}
  return { status: res.status, data };
}

// ---------- login ----------
const login = await call("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
if (login.status >= 300) { console.log(`zenko: login failed (HTTP ${login.status}${login.data && login.data.message ? ": " + login.data.message : ""})`); process.exit(1); }
const tok = login.data && (login.data.accessToken || login.data.token || login.data.access_token);
if (tok) bearer = tok;
console.log(`zenko: logged in (cookie: ${cookie ? "yes" : "no"}, token: ${bearer ? "yes" : "no"})`);

// ---------- find every title object in a response, whatever its wrapping ----------
const keysOf = (o) => (o && typeof o === "object" ? Object.keys(o).slice(0, 25).join(",") : typeof o);
function titlesIn(node, out = [], depth = 0) {
  if (!node || typeof node !== "object" || depth > 6) return out;
  if (Array.isArray(node)) { node.forEach((x) => titlesIn(x, out, depth + 1)); return out; }
  const t = node.title && typeof node.title === "object" ? node.title : node;
  if (t.id != null && t.name && ("coverImg" in t || "engName" in t)) { out.push({ t, b: node }); return out; }
  Object.values(node).forEach((v) => titlesIn(v, out, depth + 1));
  return out;
}

// ---------- folders ----------
const folders = await call("/bookmarks/folders");
const list = Array.isArray(folders.data) ? folders.data : (folders.data && (folders.data.data || folders.data.folders || folders.data.items)) || [];
console.log(`zenko: folders HTTP ${folders.status}, ${list.length} folders; fields: ${keysOf(list[0])}`);

// Which folders go to the site, and how they are called there
const FOLDER = (name) => {
  const n = (name || "").toLowerCase();
  if (/улюбл|любим|favou?rite/.test(n)) return "Улюблене";
  if (/прочит|read$|completed|заверш/.test(n)) return "Прочитано";
  if (/читаю|reading/.test(n)) return "Читаю";
  return null; // planned, dropped, etc.
};
const seen = new Map();
for (const f of list) {
  const name = f.name || f.title || "";
  const label = FOLDER(name);
  const r = await call(`/bookmarks/folders/${f.id}`);
  const found = titlesIn(r.data);
  console.log(`zenko: folder "${name}" → ${label || "skip"}: HTTP ${r.status}, ${found.length} titles` + (found[0] ? `; title fields: ${keysOf(found[0].t)}; bookmark fields: ${keysOf(found[0].b)}` : `; response fields: ${keysOf(r.data)}`));
  if (!label) continue;
  for (const { t, b } of found) {
    const id = String(t.id);
    if (seen.has(id)) continue;
    seen.set(id, {
      id: "z" + id,
      title: t.name,
      en: t.engName || "",
      original: t.originalName || "",
      folder: label,
      chapter: (b.lastReadChapter && (b.lastReadChapter.number || b.lastReadChapter.chapterNumber)) || b.chapterNumber || null,
      cover: t.coverImg || "",
      link: `https://zenko.online/titles/${id}`,
      source: "Zenko",
    });
  }
  await sleep(400);
}
if (!seen.size && !list.length) { // fallback: flat bookmarks list
  const r = await call("/bookmarks");
  console.log(`zenko: /bookmarks HTTP ${r.status}; fields: ${keysOf(r.data)}; titles: ${titlesIn(r.data).length}`);
}

// ---------- covers ----------
const dir = path.join(ROOT, "manga");
fs.mkdirSync(dir, { recursive: true });
const items = [];
for (const m of seen.values()) {
  const file = `${m.id}.webp`, out = path.join(dir, file);
  if (m.cover && !fs.existsSync(out)) {
    try {
      const res = await fetch(`https://storage.zenko.online/${m.cover}?optimizer=image&width=300&quality=80&height=auto`);
      if (res.ok) fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
    } catch (_) {}
    await sleep(200);
  }
  const { cover, ...rest } = m;
  items.push({ ...rest, poster: fs.existsSync(out) ? "manga/" + file : "" });
}

if (!items.length && list.length === 0) { console.log("zenko: nothing found — keeping the old zenko.json"); process.exit(0); }
fs.writeFileSync(path.join(ROOT, "zenko.json"), JSON.stringify(items, null, 2) + "\n");
console.log(`zenko: ${items.length} titles saved`);
