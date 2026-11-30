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
    const a = el(hasLink ? "a" : "div", "card reveal");
    if (hasLink) { a.href = p.link; a.target = "_blank"; a.rel = "noopener"; }
    a.style.transitionDelay = `${(i % 3) * 0.1}s`;
    const st = (p.status || "").toLowerCase();
    const stCls = st.includes("розроб") ? "dev" : st.includes("приват") ? "priv" : "";
    a.innerHTML = `
      <div class="card-head"><span>ЕКСП. №${String(i + 1).padStart(3, "0")}</span><span class="status ${stCls}">${esc(p.status || "")}</span></div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("")}</div>
      ${hasLink ? '<span class="card-arrow">ВІДКРИТИ →</span>' : ""}`;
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
  let W, H, lines = [];
  function resize() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
    const n = innerWidth < 700 ? 9 : 16;
    lines = Array.from({ length: n }, (_, i) => ({
      base: (i + 0.5) / n,
      amp: 20 + Math.random() * 50,
      freq: 0.6 + Math.random() * 1.6,
      speed: 0.1 + Math.random() * 0.25,
      phase: Math.random() * 10,
      hot: Math.random() < 0.25,
    }));
  }
  resize();
  addEventListener("resize", resize);

  function draw(t) {
    t = (t || 0) / 1000;
    ctx.clearRect(0, 0, W, H);
    const px = mx * dpr, py = my * dpr, seg = 18 * dpr;
    const parallax = scrollY * 0.15 * dpr;
    for (const L of lines) {
      ctx.beginPath();
      for (let x = 0; x <= W + seg; x += seg) {
        const nx = x / W;
        let y = L.base * H - parallax % H
          + Math.sin(nx * L.freq * 6.283 + t * L.speed + L.phase) * L.amp * dpr
          + Math.sin(nx * 13 + t * 0.7 + L.phase) * 6 * dpr;
        if (mouseActive) {
          const dx = x - px, dy = y - py, d = Math.hypot(dx, dy), R = 180 * dpr;
          if (d < R) y += (dy / (d || 1)) * (R - d) * 0.5;
        }
        if (y < -50) y += H + 100;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = L.hot ? "rgba(255,138,31,.32)" : "rgba(255,179,92,.08)";
      ctx.lineWidth = (L.hot ? 1.4 : 1) * dpr;
      ctx.shadowColor = L.hot ? "rgba(255,120,20,.8)" : "transparent";
      ctx.shadowBlur = L.hot ? 12 * dpr : 0;
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    if (!still()) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
