(() => {
  const C = CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover)").matches;

  // ---------- Split text into animated letters ----------
  function split(node, text, baseDelay = 0, step = 0.03) {
    node.classList.add("split");
    node.setAttribute("aria-label", text);
    let i = 0;
    text.split(" ").forEach((w, wi, arr) => {
      const word = el("span", "word");
      word.setAttribute("aria-hidden", "true");
      [...w].forEach((ch) => {
        const c = el("span", "char");
        c.textContent = ch;
        c.style.transitionDelay = `${baseDelay + i++ * step}s`;
        word.appendChild(c);
      });
      node.appendChild(word);
      if (wi < arr.length - 1) node.appendChild(document.createTextNode(" "));
    });
  }

  // ---------- Nixie tube meter ----------
  function buildNixie(node, value) {
    node.innerHTML = "";
    node.setAttribute("aria-label", value);
    [...value].forEach((ch) => {
      const t = el("span", "tube" + (ch === "." ? " dot" : ""));
      t.innerHTML = `<span>${ch === "." ? "." : "0"}</span>`;
      t.dataset.target = ch;
      node.appendChild(t);
    });
  }
  // Rolls digits randomly, then settles them left-to-right. Returns a promise.
  function rollNixie(node, value, duration = 1600) {
    buildNixie(node, value);
    const tubes = $$(".tube", node);
    const digits = tubes.filter((t) => t.dataset.target !== ".");
    return new Promise((resolve) => {
      if (reduced) { tubes.forEach((t) => (t.firstChild.textContent = t.dataset.target)); return resolve(); }
      const t0 = performance.now();
      const frame = (now) => {
        const p = (now - t0) / duration;
        digits.forEach((t, i) => {
          const settleAt = 0.35 + (i / digits.length) * 0.65;
          const s = t.firstChild;
          if (p >= settleAt) { s.textContent = t.dataset.target; s.classList.remove("dim"); }
          else { s.textContent = Math.floor(Math.random() * 10); s.classList.toggle("dim", Math.random() < 0.15); }
        });
        if (p < 1) requestAnimationFrame(frame); else resolve();
      };
      requestAnimationFrame(frame);
    });
  }
  // Random worldline number like 0.571024 / 1.130205
  const SG_VALUE = "1.048596"; // лінія Брами Штейна — тільки в пасхалці
  const randomWorldline = () => {
    let v;
    do v = `${Math.random() < 0.5 ? 0 : 1}.${String(Math.floor(Math.random() * 1e6)).padStart(6, "0")}`; while (v === SG_VALUE);
    return v;
  };
  const startWL = C.worldline && C.worldline !== SG_VALUE ? C.worldline : randomWorldline();
  // Shows a value immediately, without rolling.
  function setNixie(node, value) {
    buildNixie(node, value);
    $$(".tube", node).forEach((t) => (t.firstChild.textContent = t.dataset.target));
  }

  // ---------- Render content ----------
  // ---------- Effects toggle (calm mode) ----------
  const fxBtn = $(".fx-toggle");
  let calm = document.documentElement.classList.contains("calm-boot");
  const applyCalm = () => {
    document.body.classList.toggle("calm", calm);
    fxBtn.setAttribute("aria-pressed", String(!calm));
    fxBtn.textContent = calm ? "FX OFF" : "FX";
  };
  applyCalm();
  fxBtn.addEventListener("click", () => {
    calm = !calm; applyCalm();
    try { localStorage.setItem("calm", calm ? "1" : "0"); } catch (_) {}
    if (calm && sg) setR(false);
    kick();
  });
  const still = () => reduced || calm;

  const T = I18N.t;
  document.title = `${C.name} — ${C.person}, ${C.roles[0]}`;
  { const md = document.querySelector('meta[name="description"]'); if (md) md.content = T("meta.desc"); }
  $(".logo-text").textContent = C.name;
  $(".hero-hi").textContent = T("hero.hi", { name: C.person.toUpperCase() });
  split($(".hero-name"), C.name, 0.15, 0.05);
  $(".hero-tagline").textContent = C.tagline;
  if (C.openToWork) { const ob = $(".open-badge"); ob.hidden = false; ob.textContent = C.openToWork; }

  split($("#now .section-title"), T("now.title"));
  const nowList = $(".now-list");
  // Automatic data from GitHub (projects-auto.js, updated daily)
  const AUTO_DATA = typeof AUTO !== "undefined" ? AUTO : { projects: [], latest: null };
  const daysAgo = (d) => (d ? (Date.now() - new Date(d + "T12:00:00").getTime()) / 864e5 : 1e9);
  const nowItems = [...(C.now?.items || [])];
  const lt = AUTO_DATA.latest;
  const ltName = lt && (((lt.text || {})[I18N.lang] || (lt.text || {}).en || {}).title || lt.name);
  if (lt && daysAgo(lt.pushed) <= 30 && !nowItems.some((t) => t.includes(ltName))) nowItems.push(T("now.auto", { name: ltName }));
  nowItems.forEach((t) => { const li = el("li"); li.textContent = t; nowList.appendChild(li); });
  // "Updated" date: the date of the automatic line if it is shown (always fresher), otherwise the hand-written one
  const autoShown = lt && daysAgo(lt.pushed) <= 30;
  const monthYear = (d) => new Date(d + "T12:00:00").toLocaleDateString({ uk: "uk-UA", en: "en-GB", es: "es-ES" }[I18N.lang] || "en-GB", { month: "long", year: "numeric" }).replace(/s*р.$/, "");
  const upd = autoShown ? monthYear(lt.pushed) : C.now?.updated;
  $(".now-updated").textContent = upd ? T("now.updated", { date: upd.toUpperCase() }) : "";
  $$("[data-mascot]").forEach((c) => window.Mascot && Mascot.mount(c));

  split($("#about .section-title"), C.about.title);
  const aboutText = $(".about-text");
  C.about.text.forEach((t) => { const p = el("p", "reveal"); p.textContent = t; aboutText.appendChild(p); });
  const stats = $(".stats");
  C.about.stats.forEach((s) => {
    stats.appendChild(el("div", "stat reveal", `<div class="stat-num" data-to="${+s.value}" data-suffix="${esc(s.suffix)}">0</div><div class="stat-label">${esc(s.label)}</div>`));
  });

  const skillsHtml = C.skills.map((s) => `<span>${esc(s)}</span>`).join("");
  $(".marquee-track").innerHTML = skillsHtml + skillsHtml;

  split($("#projects .section-title"), T("projects.title"));
  const grid = $(".projects-grid");
  // Hand-written projects first, then repos tagged "divergence-lab" on GitHub that aren't listed by hand
  const norm = (u) => (u || "").toLowerCase().replace(/\/+$/, "");
  const manualLinks = new Set(C.projects.map((p) => norm(p.link)));
  const autoProjects = AUTO_DATA.projects.filter((a) => !manualLinks.has(norm(a.link))).map((a) => {
    const tx = a.text[I18N.lang] || a.text.en || {};
    const age = daysAgo(a.pushed);
    return {
      title: tx.title || a.name,
      description: tx.description || a.description,
      tags: a.tags,
      status: a.archived ? T("status.archived") : age <= 90 ? T("status.dev") : T("status.works"),
      featured: a.featured,
      link: a.link,
    };
  });
  [...C.projects, ...autoProjects].forEach((p, i) => {
    const hasLink = p.link && p.link !== "#";
    const a = el(hasLink ? "a" : "div", "card reveal" + (hasLink ? "" : " static") + (p.featured ? " featured" : ""));
    if (hasLink) { a.href = p.link; if (/^https?:/.test(p.link)) { a.target = "_blank"; a.rel = "noopener"; } }
    a.style.transitionDelay = `${(i % 3) * 0.1}s`;
    const st = (p.status || "").toLowerCase();
    const stCls = /розроб|develop|desarrollo/.test(st) ? "dev" : /приват|private|privad|архів|archiv/.test(st) ? "priv" : /захищ|defended|defendid/.test(st) ? "done" : "";
    a.innerHTML = `
      <div class="card-head"><span>${T("card.exp")} №${String(i + 1).padStart(3, "0")}</span><span class="status ${stCls}">${esc(p.status || "")}</span></div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <div class="card-foot">
        <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${hasLink ? `<span class="card-arrow">${T("card.open")}</span>` : ""}
      </div>`;
    grid.appendChild(a);
  });

  split($("#path .section-title"), T("path.title"));
  const tl = $(".timeline");
  tl.appendChild(el("div", "timeline-fill"));
  C.timeline.forEach((t) => {
    tl.appendChild(el("div", "tl-item reveal", `<span class="tl-year">${esc(t.year)}</span><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p>`));
  });

  split($(".contact-title"), C.contact.title);
  $(".contact-text").textContent = C.contact.text;
  const mail = $("#contact .btn");
  if (C.contact.email) {
    mail.href = `mailto:${C.contact.email}`;
    mail.querySelector("span").textContent = C.contact.email;
  } else if (C.contact.links[0]) {
    mail.href = C.contact.links[0].url; mail.target = "_blank"; mail.rel = "noopener";
    mail.querySelector("span").textContent = `${C.contact.links[0].label} →`;
  } else mail.remove();
  const links = $(".contact-links");
  C.contact.links.forEach((l) => {
    if (l.copy) { // e.g. Discord: a click copies the username
      const b = el("button", "copy-link");
      b.type = "button";
      b.textContent = `${l.label} · ${l.copy}`;
      b.title = T("contact.copyTitle", { v: l.label });
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(l.copy); } catch (_) { prompt(l.label, l.copy); return; }
        b.textContent = T("contact.copied");
        b.classList.add("copied");
        setTimeout(() => { b.textContent = `${l.label} · ${l.copy}`; b.classList.remove("copied"); }, 1800);
      });
      links.appendChild(b);
      return;
    }
    const a = el("a");
    a.href = l.url; a.target = "_blank"; a.rel = "noopener";
    a.textContent = l.label;
    links.appendChild(a);
  });
  const setFooter = (v) => { $(".footer-text").textContent = `© ${new Date().getFullYear()} ${C.name} // ${T("footer.line")} ${v}`; };
  setFooter(startWL);

  // ---------- Preloader ----------
  const pre = $(".preloader"), small = $(".nixie-small");
  buildNixie(small, startWL);
  rollNixie($(".nixie-big"), startWL, calm ? 300 : 2000).then(() => {
    setTimeout(() => {
      pre.classList.add("done");
      document.body.classList.remove("loading");
      $(".hero-name").classList.add("in");
      $$("#hero .reveal").forEach((r, i) => setTimeout(() => r.classList.add("in"), 500 + i * 150));
      startScramble();
      rollNixie(small, startWL, 1200).then(kick);
    }, 500);
  });

  // ---------- Random glitch on hero name ----------
  const heroName = $(".hero-name");
  function glitchName() {
    heroName.classList.remove("glitching");
    void heroName.offsetWidth;
    heroName.classList.add("glitching");
  }
  heroName.addEventListener("animationend", () => heroName.classList.remove("glitching"));
  if (!reduced) setInterval(() => { if (!calm && Math.random() < 0.5) glitchName(); }, 4000);

  // ---------- Easter egg: type the old lab password ----------
  let typed = "";
  addEventListener("keydown", (e) => {
    if (e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-16);
    if (typed.replace(/[^a-z]/g, "").endsWith("elpsykongroo")) {
      typed = "";
      const m = $(".mascot-logo");
      if (window.Mascot && m) Mascot.say(m, sg ? T("egg.already") : T("egg.hello"));
      if (!sg) leap(true);
    }
  });

  // ---------- Scramble roles ----------
  function startScramble() {
    const target = $(".scramble");
    const chars = "!<>-_\\/[]{}=+*^?#01ΔΣΩ";
    let idx = 0;
    const run = () => {
      const to = C.roles[idx % C.roles.length];
      const from = target.textContent;
      const len = Math.max(from.length, to.length);
      const q = [];
      for (let i = 0; i < len; i++) {
        const s = Math.floor(Math.random() * 18), e = s + Math.floor(Math.random() * 18);
        q.push({ from: from[i] || "", to: to[i] || "", s, e });
      }
      let f = 0;
      const step = () => {
        let out = "", done = 0;
        q.forEach((c) => {
          if (f >= c.e) { done++; out += c.to; }
          else if (f >= c.s) out += chars[Math.floor(Math.random() * chars.length)];
          else out += c.from;
        });
        target.textContent = out;
        if (done === q.length) { idx++; setTimeout(run, 2400); }
        else { f++; requestAnimationFrame(step); }
      };
      step();
    };
    run();
  }

  // ---------- Reveal on scroll ----------
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      if (e.target.classList.contains("stat")) countUp(e.target.querySelector(".stat-num"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  $$(".reveal, .split").filter((n) => !n.closest("#hero")).forEach((n) => io.observe(n));

  function countUp(node) {
    const to = +node.dataset.to, suf = node.dataset.suffix, t0 = performance.now(), dur = 1600;
    const f = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      node.textContent = Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  // ---------- Scroll: progress, nav, timeline ----------
  const prog = $(".progress"), nav = $(".nav"), fill = $(".timeline-fill");
  let scrollY = 0;
  const onScroll = () => {
    const h = document.documentElement;
    scrollY = h.scrollTop;
    prog.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
    nav.classList.toggle("scrolled", h.scrollTop > 40);
    const r = tl.getBoundingClientRect();
    fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height))})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Cursor ----------
  const cur = $(".cursor");
  // (cursor & magnetic effects are hidden by CSS in calm mode)
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, mouseActive = false;
  // The cursor eases towards the mouse and stops redrawing once it has caught up.
  let curRaf = 0;
  const curLoop = () => {
    cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
    if (Math.abs(mx - cx) < 0.1 && Math.abs(my - cy) < 0.1) { cx = mx; cy = my; curRaf = 0; }
    else curRaf = requestAnimationFrame(curLoop);
    cur.style.transform = `translate(${cx}px, ${cy}px)`;
  };
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY; mouseActive = true;
    if (fine && !reduced && !curRaf) curRaf = requestAnimationFrame(curLoop);
  });
  if (fine && !reduced) {
    curLoop();
    $$("a, button, .card, .char").forEach((n) => {
      n.addEventListener("mouseenter", () => cur.classList.add("hover"));
      n.addEventListener("mouseleave", () => cur.classList.remove("hover"));
    });

    // Magnetic elements
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.4}px)`;
      });
      b.addEventListener("mouseleave", () => { b.style.transform = ""; });
    });

    // 3D tilt cards
    $$(".card").forEach((c) => {
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 12}deg)`;
        c.style.setProperty("--mx", `${x * 100}%`);
        c.style.setProperty("--my", `${y * 100}%`);
      });
      c.addEventListener("mouseleave", () => { c.style.transform = ""; });
    });
  }

  // ---------- Background: diverging world lines ----------
  const cv = $("#bg"), ctx = cv.getContext("2d");
  let dpr = 1;
  // One trunk line runs across the screen; other lines split off it at
  // divergence points and drift to their own futures. One line is "accented"
  // (the current world line); the time leap spins the accent like a roulette.
  let W, H, branches = [], pulses = [], small_ = false, lastTs = 0, raf = 0;
  let acc = -1; // accented line: -1 = trunk, otherwise a branch index
  const trunk = { glow: 1, label: "" };
  const lineOf = (i) => (i < 0 ? trunk : branches[i]);
  // Steins Gate easter egg state
  let sg = false, sgMix = 0, light = 0, lightTarget = 0;
  let lastW = 0, maxH = 0;
  function resize() {
    // Phones change the viewport height while scrolling (address bar). Keep the
    // canvas at the tallest height seen so the lines don't jump; only a real
    // width change (rotation, window resize) rebuilds the scene.
    const sameW = innerWidth === lastW;
    if (sameW && innerHeight <= maxH) return;
    maxH = sameW ? Math.max(maxH, innerHeight) : innerHeight;
    lastW = innerWidth;
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 2);
    W = cv.width = innerWidth * dpr; H = cv.height = maxH * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = maxH + "px";
    small_ = innerWidth < 700;
    if (sameW && branches.length) return kick();
    const n = small_ ? 7 : 12;
    branches = Array.from({ length: n }, (_, i) => ({
      bx: 0.06 + Math.random() * 0.62,
      target: 0.08 + ((i + Math.random() * 0.6) / n) * 0.86,
      drift: Math.random() * 6.283,
      hot: Math.random() < 0.22,
      label: randomWorldline(),
      glow: 0,
    }));
    acc = -1; trunk.glow = 1;
    pulses = Array.from({ length: small_ ? 4 : 9 }, () => newPulse(true));
    kick();
  }
  const newPulse = (anywhere) => ({
    b: Math.floor(Math.random() * (branches.length + 2)) - 2, // < 0 → trunk
    p: anywhere ? Math.random() : -0.02,
    v: 0.035 + Math.random() * 0.06, // screen widths per second
  });
  const mainY = (nx, t) => H * (0.55 + 0.07 * Math.sin(nx * 3.1 + t * 0.12) + 0.02 * Math.sin(nx * 9 - t * 0.25));
  function lineY(b, nx, t) {
    const m = mainY(nx, t);
    if (b < 0) return m;
    const B = branches[b];
    if (nx <= B.bx) return m;
    const k = (nx - B.bx) / (1 - B.bx), e = k * k * (3 - 2 * k);
    const tgt = H * (B.target + 0.025 * Math.sin(t * 0.18 + B.drift + nx * 4));
    return m + (tgt - m) * e;
  }
  // Canvas text. Drawing text with a web font straight onto the page canvas makes Chrome
  // re-layout the whole document on every frame, so each label is drawn once into a small
  // cached image (glow included) and that image is copied instead. Looks the same.
  let sprites = new Map();
  if (document.fonts) document.fonts.addEventListener("loadingdone", () => { sprites = new Map(); });
  function textSprite(str, px, fill, glow) {
    const key = str + "|" + px + "|" + fill + "|" + glow;
    let sp = sprites.get(key);
    if (sp) return sp;
    if (sprites.size > 300) sprites = new Map();
    const c = document.createElement("canvas"), x = c.getContext("2d");
    const font = `${px}px "JetBrains Mono", monospace`;
    x.font = font;
    const pad = Math.ceil(glow * 2) + 2, w = Math.ceil(x.measureText(str).width) + pad * 2;
    c.width = w; c.height = Math.ceil(px * 1.6) + pad * 2;
    x.font = font; x.fillStyle = fill;
    if (glow) { x.shadowColor = "rgba(255,110,20,.8)"; x.shadowBlur = glow; }
    const base = pad + Math.ceil(px * 1.2);
    x.fillText(str, pad, base);
    sp = { c, w, pad, base };
    sprites.set(key, sp);
    return sp;
  }
  // align: "left" | "right" | "center"; (x, y) is the text baseline point, as with fillText
  function drawText(str, x, y, { size = 10, fill, glow = 0, align = "left" }) {
    const sp = textSprite(str, Math.round(size * dpr * 10) / 10, fill, glow);
    const left = align === "right" ? x - (sp.w - sp.pad) : align === "center" ? x - sp.w / 2 : x - sp.pad;
    ctx.drawImage(sp.c, Math.round(left), Math.round(y - sp.base));
  }
  const meterText = () => $$(".tube span", small).map((s) => s.textContent).join("");
  const approach = (v, to, step) => (v < to ? Math.min(to, v + step) : Math.max(to, v - step));
  const mix = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(",");

  function drawNormal(t, dt) {
    const seg = 12 * dpr;
    const k = still() ? 1 : Math.min(1, dt * 14);
    trunk.glow += ((acc === -1 ? 1 : 0) - trunk.glow) * k;
    branches.forEach((B, i) => (B.glow += ((acc === i ? 1 : 0) - B.glow) * k));

    // All branches, faint
    branches.forEach((B, i) => {
      ctx.beginPath();
      for (let x = B.bx * W; x <= W + seg; x += seg) {
        const y = lineY(i, x / W, t);
        x === B.bx * W ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = B.hot ? "rgba(255,138,31,.24)" : "rgba(255,179,92,.09)";
      ctx.lineWidth = (B.hot ? 1.3 : 1) * dpr;
      ctx.stroke();
      if (B.hot && !small_ && acc !== i) {
        drawText(B.label, W - 80 * dpr, lineY(i, 0.97, t) - 6 * dpr, { fill: "rgba(255,179,92,.24)" });
      }
    });
    // Trunk, faint
    ctx.beginPath();
    for (let x = 0; x <= W + seg; x += seg) { const y = mainY(x / W, t); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = "rgba(255,138,31,.2)"; ctx.lineWidth = 1.2 * dpr; ctx.stroke();

    // Accented line(s): whole path from the left edge, with glow
    for (let i = -1; i < branches.length; i++) {
      const g = lineOf(i).glow;
      if (g < 0.02) continue;
      ctx.beginPath();
      for (let x = 0; x <= W + seg; x += seg) { const y = lineY(i, x / W, t); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = `rgba(255,138,31,${0.55 * g})`;
      ctx.lineWidth = (1 + 0.8 * g) * dpr;
      ctx.shadowColor = "rgba(255,110,20,.9)";
      ctx.shadowBlur = 14 * g * dpr;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    // Divergence nodes
    branches.forEach((B, i) => {
      const x = B.bx * W, y = mainY(B.bx, t);
      ctx.beginPath(); ctx.arc(x, y, 3.2 * dpr, 0, 6.283);
      ctx.fillStyle = "#0a0705"; ctx.fill();
      ctx.strokeStyle = acc === i ? "rgba(255,210,150,1)" : B.hot ? "rgba(255,179,92,.8)" : "rgba(255,179,92,.35)";
      ctx.lineWidth = 1.2 * dpr; ctx.stroke();
    });

    // Pulses
    pulses.forEach((P, i) => {
      P.p += P.v * dt;
      if (P.p > 1.03) { pulses[i] = newPulse(false); return; }
      const b = P.b >= 0 && P.p < branches[P.b].bx ? -1 : P.b;
      const x = P.p * W, y = lineY(b, P.p, t), r = 18 * dpr;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(255,225,180,.95)"); g.addColorStop(0.25, "rgba(255,138,31,.5)"); g.addColorStop(1, "rgba(255,138,31,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    });

    // Background meter: rides the accented line and mirrors the nav meter
    const ly = Math.min(H - 12 * dpr, Math.max(24 * dpr, lineY(acc, 0.96, t) - 9 * dpr));
    drawText(meterText(), W - 16 * dpr, ly, { size: 11, fill: "rgba(255,190,110,.8)", glow: 8 * dpr, align: "right" });
  }

  // Steins Gate: two world lines twisted into a helix (no rungs).
  // light = 0 → Steins Gate line is active (black void, golden line);
  // light = 1 → line R is active (pale void, chalk-white line).
  function drawSG(t, alpha) {
    const L = light * light * (3 - 2 * light);
    ctx.save();
    ctx.globalAlpha = alpha;
    const bgA = mix([0, 0, 0], [230, 226, 218], L).split(",").map(Number);
    ctx.fillStyle = `rgb(${bgA})`;
    ctx.fillRect(0, 0, W, H);

    const tipX = W * (small_ ? 0.9 : 0.84);
    const A = H * (small_ ? 0.07 : 0.1);
    const turns = small_ ? 2.2 : 3.4;
    const seg = 5 * dpr;
    const xs = [];
    for (let x = 0; x < tipX; x += seg) xs.push(x);
    xs.push(tipX);
    const cy = (x) => H * (0.55 + 0.04 * Math.sin((x / W) * 2.4 + t * 0.15));
    const ph = (x) => (x / W) * turns * 6.283 + t * 0.6;
    const Y = (s, x) => cy(x) + A * Math.sin(ph(x) + s * Math.PI);
    const Z = (s, x) => Math.cos(ph(x) + s * Math.PI);

    const strands = [
      { s: 0, act: 1 - L, col: mix([255, 196, 72], [190, 132, 24], L), a0: 0.22 + 0.4 * L, a1: 1 - 0.15 * L,
        w: 2.6 + 2.6 * (1 - L), glowCol: "255,170,40", glow: 1 - L },
      { s: 1, act: L, col: mix([210, 206, 198], [255, 255, 255], L), a0: 0.18 + 0.55 * L, a1: 0.5 + 0.5 * L,
        w: 2.2 + 2.8 * L, glowCol: "70,64,58", glow: L },
    ];
    // Soft glow: one blurred stroke per strand and depth half, drawn under
    // the lines. The lines themselves are split into depth bands so their
    // brightness and width change gradually where they pass behind each other.
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    strands.forEach((S) => {
      if (S.glow < 0.02) return;
      const g = ctx.createLinearGradient(0, 0, tipX, 0);
      g.addColorStop(0, `rgba(${S.col},${S.a0})`); g.addColorStop(1, `rgba(${S.col},${S.a1})`);
      [false, true].forEach((front) => {
        ctx.beginPath();
        let pen = false;
        for (const x of xs) {
          if ((Z(S.s, x) >= 0) !== front) { pen = false; continue; }
          const y = Y(S.s, x);
          pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          pen = true;
        }
        ctx.globalAlpha = alpha * (front ? 1 : 0.45);
        ctx.strokeStyle = g;
        ctx.lineWidth = S.w * dpr;
        ctx.shadowColor = `rgba(${S.glowCol},${S.s === 0 ? 0.95 : 0.6})`;
        ctx.shadowBlur = (S.s === 0 ? 26 : 16) * S.glow * dpr;
        ctx.stroke();
        ctx.shadowBlur = 0;
      });
    });
    const BANDS = 8;
    const band = (s, x) => Math.min(BANDS - 1, Math.floor(((Z(s, x) + 1) / 2) * BANDS));
    const path = (s, b) => {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i < xs.length - 1; i++) {
        const x0 = xs[i], x1 = xs[i + 1];
        if (band(s, (x0 + x1) / 2) !== b) { pen = false; continue; }
        if (!pen) ctx.moveTo(x0, Y(s, x0));
        ctx.lineTo(x1, Y(s, x1));
        pen = true;
      }
    };
    for (let b = 0; b < BANDS; b++) {
      const depth = (b + 0.5) / BANDS; // 0 = far, 1 = near
      const shade = 0.35 + 0.65 * depth, thick = 0.75 + 0.25 * depth;
      strands.forEach((S) => {
        path(S.s, b);
        // Opaque colour pre-mixed with the void: overlapping joints leave no dots
        const cA = S.col.split(",").map(Number), g = ctx.createLinearGradient(0, 0, tipX, 0);
        g.addColorStop(0, `rgb(${mix(bgA, cA, S.a0 * shade)})`); g.addColorStop(1, `rgb(${mix(bgA, cA, S.a1 * shade)})`);
        ctx.strokeStyle = g; ctx.lineCap = "round";
        ctx.globalAlpha = alpha;
        ctx.lineWidth = S.w * thick * dpr; ctx.stroke();
      });
    }

    // Tips: the active line ends in a bright glowing orb
    ctx.globalAlpha = alpha;
    const pulse = 1 + 0.06 * Math.sin(t * 2);
    [...strands].sort((a, b) => a.act - b.act).forEach((S) => {
      const x = tipX, y = Y(S.s, x);
      const r = (7 + 38 * S.act) * dpr * pulse;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (S.s === 0) {
        g.addColorStop(0, `rgba(255,246,215,${0.35 + 0.65 * S.act})`);
        g.addColorStop(0.35, `rgba(255,196,72,${0.25 + 0.6 * S.act})`);
        g.addColorStop(1, "rgba(255,170,40,0)");
      } else {
        g.addColorStop(0, `rgba(255,255,255,${0.3 + 0.7 * S.act})`);
        g.addColorStop(0.4, `rgba(255,255,255,${0.85 * S.act})`);
        g.addColorStop(0.65, `rgba(140,134,126,${0.35 * S.act})`);
        g.addColorStop(1, "rgba(140,134,126,0)");
      }
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    });

    // Background meter above the active tip
    const ay = Y(L > 0.5 ? 1 : 0, tipX);
    drawText(meterText(), tipX, Math.max(24 * dpr, ay - 44 * dpr), { size: 11, fill: `rgba(${mix([255, 200, 110], [70, 64, 58], L)},.85)`, align: "center" });
    ctx.restore();
  }

  function draw(ts) {
    raf = 0;
    ts = ts || performance.now();
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    const t = ts / 1000 + scrollY * 0.002;
    const sp = still() ? 99 : dt;
    sgMix = approach(sgMix, sg ? 1 : 0, sp / 1.2);
    light = approach(light, lightTarget, sp / 1.5);
    ctx.clearRect(0, 0, W, H);
    if (sgMix < 1) drawNormal(t, dt);
    if (sgMix > 0) drawSG(t, sgMix);
    if (!still()) kick();
  }
  function kick() { if (!raf && W) raf = requestAnimationFrame(draw); }
  resize();
  addEventListener("resize", resize);

  // ---------- Time leap: click the small meter ----------
  document.body.appendChild(el("div", "leap-flash"));
  const ROLL = 1700;
  let leaping = false, misses = 0, sgShowing = false, rTimer = 0, flickTimer = 0;

  // Spins the accent over random lines, slowing down like a roulette wheel.
  function roulette(finalIdx, dur) {
    if (still()) { acc = finalIdx; kick(); return; }
    const total = branches.length + 1;
    let elapsed = 0, gap = 55;
    const hop = () => {
      if (elapsed + gap >= dur) { setTimeout(() => { acc = finalIdx; }, Math.max(0, dur - elapsed)); return; }
      let n;
      do n = Math.floor(Math.random() * total) - 1; while (n === acc);
      acc = n;
      elapsed += gap; gap *= 1.17;
      setTimeout(hop, gap);
    };
    hop();
  }

  small.addEventListener("click", () => leap(false));
  function leap(forceSG) {
    if (leaping || sgShowing) return;
    leaping = true;
    const wasSG = sg;
    if (wasSG) exitSG();
    // Rare, but never more than ~18 clicks away: the chance grows with every miss.
    const chance = misses < 2 ? 0 : Math.min(1, (misses - 1) * 0.06);
    const toSG = !wasSG && (forceSG || Math.random() < chance);
    misses = toSG ? 0 : misses + 1;
    const val = toSG ? SG_VALUE : randomWorldline();
    let final;
    do final = Math.floor(Math.random() * (branches.length + 1)) - 1; while (final === acc);
    document.body.classList.add("leap");
    glitchName();
    rollNixie(small, val, ROLL);
    roulette(final, ROLL);
    setFooter(val);
    setTimeout(() => document.body.classList.remove("leap"), 950);
    setTimeout(() => {
      lineOf(final).label = val;
      leaping = false;
      kick();
      if (toSG) enterSG();
    }, ROLL + 80);
  }

  // ---------- Easter egg: Steins Gate world line ----------
  const overlay = el("div", "sg-overlay", '<div class="nixie nixie-sg"></div><p class="sg-motto">El Psy Kongroo</p>');
  overlay.setAttribute("aria-hidden", "true");
  document.body.appendChild(overlay);
  let overlayCanClose = false;

  function enterSG() {
    sgShowing = true; overlayCanClose = false;
    const tubes = $(".nixie-sg", overlay);
    buildNixie(tubes, SG_VALUE);
    overlay.classList.add("on");
    setTimeout(() => {
      sg = true; document.body.classList.add("sg"); kick();
      overlay.classList.add("show-text");
      rollNixie(tubes, SG_VALUE, 1400);
      overlayCanClose = true;
    }, 1300);
    setTimeout(closeOverlay, 6500);
  }
  function closeOverlay() {
    if (!sgShowing || !overlayCanClose) return;
    overlayCanClose = false;
    overlay.classList.remove("on", "show-text");
    setTimeout(() => {
      sgShowing = false;
      const m = $(".mascot-logo");
      if (window.Mascot && m) Mascot.say(m, I18N.t("egg.choice"));
      scheduleR();
    }, 1300);
  }
  overlay.addEventListener("click", closeOverlay);

  function exitSG() {
    sg = false;
    clearTimeout(rTimer);
    stopFlicker();
    lightTarget = 0;
    document.body.classList.remove("sg", "sg-r");
  }
  // Now and then the reading slips to line R (and back). Slow fades only.
  function scheduleR() {
    clearTimeout(rTimer);
    if (sg) rTimer = setTimeout(() => setR(true), 11000 + Math.random() * 6000);
  }
  function setR(on) {
    clearTimeout(rTimer);
    if (!sg) return;
    if (on && still()) return scheduleR();
    lightTarget = on ? 1 : 0;
    document.body.classList.toggle("sg-r", on);
    if (on) { startFlicker(); rTimer = setTimeout(() => setR(false), 13000 + Math.random() * 5000); }
    else { stopFlicker(); scheduleR(); }
    kick();
  }
  // On line R the meter can't get a reading: digits flicker and it sparks.
  function startFlicker() {
    stopFlicker();
    small.classList.add("confused");
    const tubes = $$(".tube", small).filter((t) => t.dataset.target !== ".");
    flickTimer = setInterval(() => {
      tubes.forEach((t) => { const s = t.firstChild; s.textContent = Math.floor(Math.random() * 10); s.classList.toggle("dim", Math.random() < 0.3); });
      if (Math.random() < 0.35) sparks();
    }, 120);
  }
  function stopFlicker() {
    if (!flickTimer) return;
    clearInterval(flickTimer); flickTimer = 0;
    small.classList.remove("confused");
    if (sg) setNixie(small, SG_VALUE);
  }
  function sparks() {
    if (still()) return;
    const r = small.getBoundingClientRect();
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const s = el("span", "spark");
      s.style.left = r.left + Math.random() * r.width + "px";
      s.style.top = r.top + r.height * (0.3 + Math.random() * 0.5) + "px";
      s.style.setProperty("--dx", (Math.random() * 2 - 1) * 40 + "px");
      s.style.setProperty("--dy", (10 + Math.random() * 30) * (Math.random() < 0.5 ? -1 : 1) + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 700);
    }
  }
})();

// ---------- Mobile menu ----------
(() => {
  const btn = document.querySelector(".burger");
  if (!btn) return;
  const set = (open) => { document.body.classList.toggle("menu-open", open); btn.setAttribute("aria-expanded", String(open)); };
  btn.addEventListener("click", () => set(!document.body.classList.contains("menu-open")));
  document.querySelectorAll(".nav nav a").forEach((a) => a.addEventListener("click", () => set(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
})();
