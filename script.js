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
  const randomWorldline = () => `${Math.random() < 0.5 ? 0 : 1}.${String(Math.floor(Math.random() * 1e6)).padStart(6, "0")}`;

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
    if (!calm) requestAnimationFrame(draw);
  });
  const still = () => reduced || calm;

  document.title = `${C.name} — ${C.person}, ${C.roles[0]}`;
  $(".logo-text").textContent = C.name;
  $(".hero-hi").textContent = `// ЛАБОРАТОРІЯ ВІДКРИТА · ПРИВІТ, Я ${C.person.toUpperCase()}`;
  split($(".hero-name"), C.name, 0.15, 0.05);
  $(".hero-tagline").textContent = C.tagline;
  if (C.openToWork) { const ob = $(".open-badge"); ob.hidden = false; ob.textContent = C.openToWork; }

  split($("#now .section-title"), "Зараз");
  const nowList = $(".now-list");
  (C.now?.items || []).forEach((t) => { const li = el("li"); li.textContent = t; nowList.appendChild(li); });
  $(".now-updated").textContent = C.now?.updated ? `ОНОВЛЕНО: ${C.now.updated.toUpperCase()}` : "";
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

  split($("#projects .section-title"), "Експерименти");
  const grid = $(".projects-grid");
  C.projects.forEach((p, i) => {
    const hasLink = p.link && p.link !== "#";
    const a = el(hasLink ? "a" : "div", "card reveal" + (hasLink ? "" : " static") + (p.featured ? " featured" : ""));
    if (hasLink) { a.href = p.link; a.target = "_blank"; a.rel = "noopener"; }
    a.style.transitionDelay = `${(i % 3) * 0.1}s`;
    const st = (p.status || "").toLowerCase();
    const stCls = st.includes("розроб") ? "dev" : st.includes("приват") ? "priv" : st.includes("захищ") ? "done" : "";
    a.innerHTML = `
      <div class="card-head"><span>ЕКСП. №${String(i + 1).padStart(3, "0")}</span><span class="status ${stCls}">${esc(p.status || "")}</span></div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <div class="card-foot">
        <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        ${hasLink ? '<span class="card-arrow">ВІДКРИТИ →</span>' : ""}
      </div>`;
    grid.appendChild(a);
  });

  split($("#path .section-title"), "Світові лінії");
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
    const a = el("a");
    a.href = l.url; a.target = "_blank"; a.rel = "noopener";
    a.textContent = l.label;
    links.appendChild(a);
  });
  $(".footer-text").textContent = `© ${new Date().getFullYear()} ${C.name} // СВІТОВА ЛІНІЯ ${C.worldline}`;

  // ---------- Preloader ----------
  const pre = $(".preloader"), small = $(".nixie-small");
  buildNixie(small, C.worldline);
  rollNixie($(".nixie-big"), C.worldline, calm ? 300 : 2000).then(() => {
    setTimeout(() => {
      pre.classList.add("done");
      document.body.classList.remove("loading");
      $(".hero-name").classList.add("in");
      $$("#hero .reveal").forEach((r, i) => setTimeout(() => r.classList.add("in"), 500 + i * 150));
      startScramble();
      rollNixie(small, C.worldline, 1200);
    }, 500);
  });

  // ---------- Time leap (click the small meter) ----------
  document.body.appendChild(el("div", "leap-flash"));
  let leaping = false;
  small.addEventListener("click", () => {
    if (leaping) return;
    leaping = true;
    const val = randomWorldline();
    document.body.classList.add("leap");
    glitchName();
    rollNixie(small, val, 900);
    $(".footer-text").textContent = `© ${new Date().getFullYear()} ${C.name} // СВІТОВА ЛІНІЯ ${val}`;
    setTimeout(() => { document.body.classList.remove("leap"); leaping = false; }, 950);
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
      if (window.Mascot && m) Mascot.say(m, "Ель Псай Конгру. Зв'язок із минулим встановлено.");
      if (!leaping) small.click();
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
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; mouseActive = true; });
  if (fine && !reduced) {
    (function loop() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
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
  const dpr = Math.min(devicePixelRatio || 1, 2);
  // One "current" world line runs across the screen; other lines split off it
  // at divergence points (glowing nodes) and drift to their own futures.
  // Pulses of light travel along the lines. No pointer interaction.
  let W, H, branches = [], pulses = [], small_ = false, lastTs = 0;
  const rndWL = () => `${Math.random() < 0.5 ? 0 : 1}.${String(Math.floor(Math.random() * 1e6)).padStart(6, "0")}`;
  function resize() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    small_ = innerWidth < 700;
    const n = small_ ? 7 : 12;
    branches = Array.from({ length: n }, (_, i) => ({
      bx: 0.06 + Math.random() * 0.62,
      target: 0.08 + ((i + Math.random() * 0.6) / n) * 0.86,
      drift: Math.random() * 6.283,
      hot: Math.random() < 0.22,
      label: rndWL(),
    }));
    pulses = Array.from({ length: small_ ? 4 : 9 }, () => newPulse(true));
  }
  const newPulse = (anywhere) => ({
    b: Math.floor(Math.random() * (branches.length + 2)) - 2, // < 0 → main line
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
  resize();
  addEventListener("resize", resize);

  function draw(ts) {
    ts = ts || 0;
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    const t = ts / 1000 + scrollY * 0.002;
    const seg = 12 * dpr;
    ctx.clearRect(0, 0, W, H);

    // Branches
    branches.forEach((B, i) => {
      ctx.beginPath();
      for (let x = B.bx * W; x <= W + seg; x += seg) {
        const y = lineY(i, x / W, t);
        x === B.bx * W ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = B.hot ? "rgba(255,138,31,.28)" : "rgba(255,179,92,.09)";
      ctx.lineWidth = (B.hot ? 1.3 : 1) * dpr;
      ctx.stroke();
      if (B.hot && !small_) {
        ctx.font = `${10 * dpr}px "JetBrains Mono", monospace`;
        ctx.fillStyle = "rgba(255,179,92,.28)";
        ctx.fillText(B.label, W - 80 * dpr, lineY(i, 0.97, t) - 6 * dpr);
      }
    });

    // Main line with glow
    ctx.beginPath();
    for (let x = 0; x <= W + seg; x += seg) { const y = mainY(x / W, t); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = "rgba(255,138,31,.45)";
    ctx.lineWidth = 1.6 * dpr;
    ctx.shadowColor = "rgba(255,110,20,.9)";
    ctx.shadowBlur = 14 * dpr;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Divergence nodes
    branches.forEach((B) => {
      const x = B.bx * W, y = mainY(B.bx, t);
      ctx.beginPath(); ctx.arc(x, y, 3.2 * dpr, 0, 6.283);
      ctx.fillStyle = "#0a0705"; ctx.fill();
      ctx.strokeStyle = B.hot ? "rgba(255,179,92,.9)" : "rgba(255,179,92,.35)"; ctx.lineWidth = 1.2 * dpr; ctx.stroke();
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

    if (!still()) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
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
