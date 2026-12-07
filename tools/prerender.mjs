// Makes the site readable for bots and AI tools that don't run JavaScript
// (recruiter ATS, ChatGPT/Claude link readers, LinkedIn, search engines).
//
// Writes, in English and with WORK information only (no anime / manga / games):
//   - a static copy of the page text into index.html, resume.html and thesis.html
//     (between <!-- static:begin --> and <!-- static:end -->). People with JavaScript
//     never see it: the inline head script hides .static-copy before the first paint.
//   - schema.org JSON-LD (Person / thesis) in <head>, between <!-- ld:begin/end -->
//   - llms.txt, robots.txt, sitemap.xml
//
// Run: node tools/prerender.mjs   (also runs daily in the GitHub workflow)
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://divergence-lab-studio.github.io";
const rd = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");

// ---------- load content (English merged over Ukrainian, exactly like i18n.js) ----------
const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ["content-en.js", "content.js", "projects-auto.js"]) {
  vm.runInContext(rd(f).replace(/^const (CONTENT|AUTO)\b/m, "var $1"), ctx);
}
const merge = (base, tr) => {
  for (const k of Object.keys(tr)) {
    const b = base[k], v = tr[k];
    if (Array.isArray(v) && Array.isArray(b) && v.every((x) => x && typeof x === "object")) v.forEach((x, i) => (b[i] && typeof b[i] === "object" ? merge(b[i], x) : (b[i] = x)));
    else if (v && typeof v === "object" && !Array.isArray(v) && b && typeof b === "object") merge(b, v);
    else base[k] = v;
  }
};
const C = ctx.CONTENT;
merge(C, ctx.CONTENT_TR.en);
const AUTO = ctx.AUTO || { projects: [] };
const R = C.resume;

// thesis texts live inline in thesis.html (const TX = {...})
const thesisSrc = rd("thesis.html");
const txStart = thesisSrc.indexOf("const TX = ") + "const TX = ".length;
const txEnd = thesisSrc.indexOf("\n      const L = TX");
const TX = vm.runInNewContext("(" + thesisSrc.slice(txStart, txEnd).trim().replace(/;$/, "") + ")");
const TH = TX.en;

// ---------- helpers ----------
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const abs = (u) => (/^https?:/.test(u) ? u : `${SITE}/${u.replace(/^\.?\//, "")}`);
const ul = (items) => `<ul>${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const WORK_LINKS = ["LinkedIn", "GitHub", "Telegram"]; // hobby profiles (Steam, Instagram) stay out
const links = C.contact.links.filter((l) => WORK_LINKS.includes(l.label));
const discord = C.contact.links.find((l) => l.label === "Discord" && l.copy);
const fullName = R.fullName; // English name from content-en.js
const ukName = "Єгор Тейтельман";

// About text without the hobbies sentence
const about = C.about.text.map((p) => p.replace(/\s*Outside of code[^.]*\.?/i, "").trim()).filter(Boolean);

// Hand-written projects + automatic GitHub ones (same dedupe as script.js)
const norm = (u) => (u || "").toLowerCase().replace(/\/+$/, "");
const manual = new Set(C.projects.map((p) => norm(p.link)));
const projects = [
  ...C.projects,
  ...AUTO.projects.filter((a) => !manual.has(norm(a.link))).map((a) => ({
    title: (a.text.en || {}).title || a.name, description: (a.text.en || {}).description || a.description, tags: a.tags, status: "", link: a.link,
  })),
];

const contactBlock = () => `<h2>Contact</h2>
<ul>
<li>Email: <a href="mailto:${esc(C.contact.email)}">${esc(C.contact.email)}</a></li>
${links.map((l) => `<li>${esc(l.label)}: <a href="${esc(l.url)}">${esc(l.url)}</a></li>`).join("\n")}
${discord ? `<li>Discord: ${esc(discord.copy)}</li>` : ""}
</ul>`;

const resumeLinks = `<p>Resume: <a href="${SITE}/resume.html?lang=en">web version</a> · PDF: <a href="${SITE}/resume-en.pdf">English</a>, <a href="${SITE}/resume-es.pdf">Spanish</a>, <a href="${SITE}/resume.pdf">Ukrainian</a></p>`;

const experienceHtml = R.experience.map((e) => `<h3>${esc(e.title)} — ${esc(e.org)} (${esc(e.when)})</h3>${ul(e.points.map(esc))}`).join("\n");
const educationHtml = R.education.map((e) => `<h3>${esc(e.title)} — ${esc(e.org || "")} (${esc(e.when)})</h3>${ul(e.points.map(esc))}`).join("\n");

// ---------- static copies ----------
const indexStatic = `<h1>${esc(fullName)} — ${esc(R.role)}</h1>
<p>${esc(C.openToWork)}</p>
<p>${esc(C.tagline)}</p>
${resumeLinks}
<h2>About</h2>
${about.map((p) => `<p>${esc(p)}</p>`).join("\n")}
${ul(C.about.stats.map((s) => `${esc(s.value)}${esc(s.suffix)} ${esc(s.label)}`))}
<h2>Skills</h2>
<p>${R.skills.map(esc).join(", ")}</p>
<h2>Now</h2>
${ul(C.now.items.filter((t) => !/this lab/i.test(t)).map(esc))}
<h2>Experience</h2>
${experienceHtml}
<h2>Projects</h2>
${projects.map((p) => `<h3>${p.link && p.link !== "#" ? `<a href="${esc(abs(p.link))}">${esc(p.title)}</a>` : esc(p.title)}${p.status ? ` (${esc(p.status)})` : ""}</h3>
<p>${esc(p.description)}</p>
<p>Tech: ${(p.tags || []).map(esc).join(", ")}</p>`).join("\n")}
<h2>Education</h2>
${educationHtml}
<h2>Languages</h2>
<p>${R.languages.map(esc).join(", ")}</p>
${contactBlock()}`;

const resumeStatic = `<h1>${esc(fullName)} — ${esc(R.role)}</h1>
<p>${esc(R.location)}</p>
<p>PDF: <a href="${SITE}/resume-en.pdf">English</a>, <a href="${SITE}/resume-es.pdf">Spanish</a>, <a href="${SITE}/resume.pdf">Ukrainian</a> · Portfolio: <a href="${SITE}/">${SITE.replace("https://", "")}</a></p>
<h2>Profile</h2>
<p>${esc(R.profile)}</p>
<h2>Experience</h2>
${experienceHtml}
<h2>Education</h2>
${educationHtml}
<p>Bachelor's thesis in detail: <a href="${SITE}/thesis.html?lang=en">${esc(TH.title)}</a></p>
<h2>Skills</h2>
<p>${R.skills.map(esc).join(", ")}</p>
<h2>Languages</h2>
<p>${R.languages.map(esc).join(", ")}</p>
${contactBlock()}`;

const thesisStatic = `<h1>${esc(TH.title)} — bachelor's thesis of ${esc(fullName)}</h1>
<p>${esc(TH.kicker)}</p>
<p>${esc(TH.lead)}</p>
<p>Tech: C#, .NET 8, ASP.NET Core, EF Core, PostgreSQL, PostGIS, NetTopologySuite, Grafana, Docker, Swagger</p>
<h2>${esc(TH.hProblem)}</h2>
${TH.problem.map((p) => `<p>${esc(p)}</p>`).join("\n")}
<h2>${esc(TH.hArch)}</h2>
${ul(TH.arch.map(([b, s]) => `${esc(b)}: ${esc(s)}`))}
<p>${esc(TH.flow)}</p>
<p>${esc(TH.archNote)}</p>
<h2>${esc(TH.hAlgo)}</h2>
${TH.algos.map((a) => `<h3>${esc(a.t)}</h3>${ul(a.items.map(esc))}`).join("\n")}
<h2>${esc(TH.hFacts)}</h2>
${ul(TH.facts.map(([b, s]) => `${esc(b)} — ${esc(s)}`))}
<h2>${esc(TH.hResult)}</h2>
${TH.result.map((p) => `<p>${esc(p)}</p>`).join("\n")}
<p>Author: <a href="${SITE}/">${esc(fullName)}</a>, ${esc(R.role)} · <a href="${SITE}/resume.html?lang=en">Resume</a></p>`;

// ---------- JSON-LD ----------
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  alternateName: ukName,
  jobTitle: R.role,
  description: C.tagline,
  url: `${SITE}/`,
  email: `mailto:${C.contact.email}`,
  image: `${SITE}/og.png`,
  address: { "@type": "PostalAddress", addressCountry: "ES" },
  sameAs: links.filter((l) => l.label !== "Telegram").map((l) => l.url),
  knowsAbout: R.skills,
  knowsLanguage: ["uk", "en", "es"],
  worksFor: (() => { const w = R.experience.filter((e) => /present/i.test(e.when)).map((e) => ({ "@type": "Organization", name: e.org })); return w.length ? w : undefined; })(),
  alumniOf: R.education.filter((e) => e.org).map((e) => ({ "@type": "EducationalOrganization", name: e.org })),
};
const thesisLd = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: TH.title,
  description: TH.lead,
  genre: "Bachelor's thesis",
  inLanguage: "en",
  dateCreated: "2026",
  author: { "@type": "Person", name: fullName, url: `${SITE}/` },
  keywords: "GPS telemetry, coverage path planning, Boustrophedon, A*, PostGIS, ASP.NET Core, Grafana, precision agriculture",
  url: `${SITE}/thesis.html`,
};
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

// ---------- write into the pages ----------
const HEAD_BOOT = `<script>document.documentElement.classList.add("js")</script><style>.js .static-copy{display:none}</style><link rel="alternate" type="text/plain" href="llms.txt" title="Summary for AI assistants">`;
function inject(file, staticHtml, ldObj) {
  let s = rd(file);
  const nl = s.includes("\r\n") ? "\r\n" : "\n";
  const block = (name, inner) => `<!-- ${name}:begin -->${inner}<!-- ${name}:end -->`;
  const put = (name, inner, where) => {
    const re = new RegExp(`<!-- ${name}:begin -->[\\s\\S]*?<!-- ${name}:end -->`);
    if (re.test(s)) s = s.replace(re, () => block(name, inner));
    else s = where(s, block(name, inner));
  };
  put("ld", HEAD_BOOT + ld(ldObj), (t, b) => t.replace("</head>", `  ${b}${nl}</head>`));
  const body = `<div class="static-copy" lang="en">${nl}${staticHtml.split("\n").join(nl)}${nl}</div>`;
  put("static", body, (t, b) => t.replace(/<body([^>]*)>/, (m) => `${m}${nl}  ${b}`));
  fs.writeFileSync(path.join(ROOT, file), s);
}
inject("index.html", indexStatic, person);
inject("resume.html", resumeStatic, person);
inject("thesis.html", thesisStatic, thesisLd);

// ---------- llms.txt ----------
const llms = `# ${fullName} — ${R.role}

> ${C.tagline} ${C.openToWork}.

${R.profile}

## Key facts
- Role: ${R.role}
- Location: ${R.location}
- Skills: ${R.skills.join(", ")}
- Languages: ${R.languages.join(", ")}
- Email: ${C.contact.email}
${links.map((l) => `- ${l.label}: ${l.url}`).join("\n")}

## Experience
${R.experience.map((e) => `- ${e.title}, ${e.org} (${e.when}): ${e.points.join(" ")}`).join("\n")}

## Education
${R.education.map((e) => `- ${e.title}${e.org ? ", " + e.org : ""} (${e.when}): ${e.points.join(" ")}`).join("\n")}

## Projects
${projects.map((p) => `- ${p.title}${p.link && p.link !== "#" ? ` (${abs(p.link)})` : ""}: ${p.description} Tech: ${(p.tags || []).join(", ")}.`).join("\n")}

## Pages
- [Resume (web)](${SITE}/resume.html?lang=en): full CV
- [Resume PDF, English](${SITE}/resume-en.pdf)
- [Bachelor's thesis](${SITE}/thesis.html?lang=en): ${TH.lead}
- [Portfolio](${SITE}/?lang=en)
`;
fs.writeFileSync(path.join(ROOT, "llms.txt"), llms);

// ---------- robots.txt & sitemap.xml ----------
fs.writeFileSync(path.join(ROOT, "robots.txt"), `# Work pages are open to everyone, including AI crawlers.
# The hobby pages (anime / manga / games lists) and their data are kept out of search and AI indexes.
User-agent: *
Allow: /
Disallow: /favorites.html
Disallow: /rank.html
Disallow: /favorites.js
Disallow: /games.js
Disallow: /manga.js
Disallow: /zenko.json
Disallow: /fav/
Disallow: /manga/

Sitemap: ${SITE}/sitemap.xml
`);
const today = new Date().toISOString().slice(0, 10);
const page = (p, prio) => `  <url>
    <loc>${SITE}/${p}</loc>
${["en", "uk", "es"].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${p}?lang=${l}"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/${p}"/>
    <lastmod>${today}</lastmod>
    <priority>${prio}</priority>
  </url>`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${page("", "1.0")}
${page("resume.html", "0.9")}
${page("thesis.html", "0.8")}
  <url><loc>${SITE}/resume-en.pdf</loc><lastmod>${today}</lastmod><priority>0.7</priority></url>
  <url><loc>${SITE}/llms.txt</loc><lastmod>${today}</lastmod><priority>0.5</priority></url>
</urlset>
`);
console.log(`prerender: ${projects.length} projects, static copies + JSON-LD in 3 pages, llms.txt, robots.txt, sitemap.xml`);
