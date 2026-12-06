// Finds public GitHub repos tagged with the topic "divergence-lab" and writes projects-auto.js.
// Only repos the owner tagged on purpose get onto the site (private ones can't be seen at all).
//
// Optional: put a ".lab.json" file in the repo to give the card texts in three languages:
// { "featured": false,
//   "uk": { "title": "...", "description": "..." },
//   "en": { "title": "...", "description": "..." },
//   "es": { "title": "...", "description": "..." } }
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOPIC = "divergence-lab";
const OWNERS = ["divergence-lab-studio", "y-teitelman"];
const headers = { Accept: "application/vnd.github+json", "User-Agent": "divergence-lab-site" };
if (process.env.GITHUB_TOKEN) headers.Authorization = "Bearer " + process.env.GITHUB_TOKEN;

const q = encodeURIComponent(`topic:${TOPIC} ${OWNERS.map((o) => "user:" + o).join(" ")} fork:true`);
const res = await fetch(`https://api.github.com/search/repositories?q=${q}&sort=updated&per_page=50`, { headers }).catch(() => ({ ok: false, status: "network" }));
if (!res.ok) { console.log(`projects: GitHub search failed (HTTP ${res.status}) — keeping the old file`); process.exit(0); }
const repos = ((await res.json()).items || []).filter((r) => !r.private);

const projects = [];
for (const r of repos) {
  let lab = {};
  try {
    const f = await fetch(`https://raw.githubusercontent.com/${r.full_name}/${r.default_branch}/.lab.json`);
    if (f.ok) lab = JSON.parse(await f.text());
  } catch (_) { /* no file or broken JSON — use the GitHub description */ }
  // date of the last real commit (commits about .lab.json are not counted as work)
  let pushed = (r.pushed_at || "").slice(0, 10);
  try {
    const c = await fetch(`https://api.github.com/repos/${r.full_name}/commits?per_page=20`, { headers });
    if (c.ok) {
      const real = (await c.json()).find((x) => !/\.lab\.json/.test(x.commit.message));
      if (real) pushed = real.commit.committer.date.slice(0, 10);
    }
  } catch (_) { /* keep pushed_at */ }
  projects.push({
    name: r.name,
    link: r.html_url,
    description: r.description || "",
    tags: [r.language, ...(r.topics || []).filter((t) => t !== TOPIC)].filter(Boolean).slice(0, 6),
    pushed,
    created: (r.created_at || "").slice(0, 10),
    archived: !!r.archived,
    featured: !!lab.featured,
    text: { uk: lab.uk || null, en: lab.en || null, es: lab.es || null },
  });
}
// Newest first by creation, so a fresh experiment shows up first among the automatic ones
projects.sort((a, b) => b.created.localeCompare(a.created));
// the site repo itself gets daily bot commits, so it never counts as "latest work"
const latest = [...projects].filter((p) => !p.archived && !p.name.endsWith(".github.io")).sort((a, b) => b.pushed.localeCompare(a.pushed))[0] || null;

const data = { projects, latest: latest && { name: latest.name, link: latest.link, pushed: latest.pushed, text: latest.text } };
fs.writeFileSync(path.join(ROOT, "projects-auto.js"), `// Згенеровано автоматично з GitHub (tools/update-projects.mjs) — руками не міняй.
// Щоб проєкт з'явився в "Експериментах", додай репозиторію тег (topic) "${TOPIC}".
const AUTO = ${JSON.stringify(data, null, 2)};
`);
console.log(`projects: ${projects.length} tagged repos` + (latest ? `, latest activity: ${latest.name} (${latest.pushed})` : ""));
