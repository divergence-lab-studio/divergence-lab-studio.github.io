// Лаборант — маскот лабораторії (оригінальний дизайн, векторний).
// Вставляє себе в елементи з атрибутом data-mascot і ставить себе іконкою вкладки.
(() => {
  let uid = 0;
  const svg = (id, digit = "1") => `
<svg viewBox="0 0 120 124" xmlns="http://www.w3.org/2000/svg" class="lab-svg" role="img" aria-label="Лаборант">
  <defs>
    <radialGradient id="body${id}" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#9af0e2"/><stop offset=".45" stop-color="#3fbfae"/><stop offset="1" stop-color="#1b6f66"/>
    </radialGradient>
    <radialGradient id="belly${id}" cx="50%" cy="35%" r="70%">
      <stop offset="0" stop-color="#e6fff9"/><stop offset="1" stop-color="#a9e9dd"/>
    </radialGradient>
    <linearGradient id="glass${id}" x1="0" x2="1">
      <stop offset="0" stop-color="#2a170b"/><stop offset=".5" stop-color="#3b2010"/><stop offset="1" stop-color="#1c0f07"/>
    </linearGradient>
    <filter id="glow${id}" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <ellipse class="lab-shadow" cx="60" cy="118" rx="30" ry="4.5" fill="#000" opacity=".35"/>
  <g class="lab-bob">
    <!-- feet -->
    <rect x="38" y="98" width="16" height="14" rx="7" fill="#1f7f74" stroke="#0e2422" stroke-width="2.5"/>
    <rect x="66" y="98" width="16" height="14" rx="7" fill="#1f7f74" stroke="#0e2422" stroke-width="2.5"/>
    <!-- ears -->
    <circle cx="24" cy="42" r="13" fill="url(#body${id})" stroke="#0e2422" stroke-width="2.5"/>
    <circle cx="24" cy="42" r="6.5" fill="#bff5ec"/>
    <circle cx="96" cy="42" r="13" fill="url(#body${id})" stroke="#0e2422" stroke-width="2.5"/>
    <circle cx="96" cy="42" r="6.5" fill="#bff5ec"/>
    <!-- antenna tube -->
    <rect x="57" y="17" width="6" height="10" fill="#6b4a2c" stroke="#0e2422" stroke-width="2"/>
    <rect class="lab-tube" x="50" y="0" width="20" height="21" rx="8" fill="url(#glass${id})" stroke="#0e2422" stroke-width="2.5"/>
    <text class="lab-digit" x="60" y="16" text-anchor="middle" font-family="Oswald, 'Arial Narrow', sans-serif" font-size="15" fill="#ffb35c" filter="url(#glow${id})">${digit}</text>
    <rect x="53" y="2.5" width="4" height="12" rx="2" fill="#fff" opacity=".18"/>
    <!-- body -->
    <circle cx="60" cy="64" r="40" fill="url(#body${id})" stroke="#0e2422" stroke-width="3"/>
    <ellipse cx="60" cy="81" rx="25" ry="17" fill="url(#belly${id})"/>
    <path d="M44 80 h32" stroke="#7fcabd" stroke-width="2" stroke-linecap="round"/>
    <circle cx="48" cy="88" r="1.8" fill="#7fcabd"/><circle cx="72" cy="88" r="1.8" fill="#7fcabd"/>
    <circle cx="60" cy="90" r="4" fill="#ff8a1f" stroke="#0e2422" stroke-width="1.5"/>
    <circle cx="59" cy="89" r="1.2" fill="#fff" opacity=".8"/>
    <!-- shine -->
    <ellipse cx="42" cy="40" rx="11" ry="6" fill="#fff" opacity=".28" transform="rotate(-25 42 40)"/>
    <!-- face -->
    <g class="lab-eyes">
      <circle cx="44" cy="60" r="10.5" fill="#fff" stroke="#0e2422" stroke-width="2.5"/>
      <circle cx="76" cy="60" r="10.5" fill="#fff" stroke="#0e2422" stroke-width="2.5"/>
      <circle class="lab-pupil" cx="45.5" cy="61.5" r="6" fill="#10161a"/>
      <circle class="lab-pupil" cx="77.5" cy="61.5" r="6" fill="#10161a"/>
      <circle cx="48" cy="58.5" r="2.3" fill="#fff"/><circle cx="80" cy="58.5" r="2.3" fill="#fff"/>
      <circle cx="43.5" cy="64.5" r="1" fill="#fff" opacity=".8"/><circle cx="75.5" cy="64.5" r="1" fill="#fff" opacity=".8"/>
    </g>
    <g class="lab-closed" opacity="0">
      <path d="M35 61 q9 6 18 0" stroke="#0e2422" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M67 61 q9 6 18 0" stroke="#0e2422" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <ellipse cx="31" cy="73" rx="6" ry="3.4" fill="#ff8a7a" opacity=".55"/>
    <ellipse cx="89" cy="73" rx="6" ry="3.4" fill="#ff8a7a" opacity=".55"/>
    <path class="lab-mouth" d="M53 72 q3.5 4 7 0 q3.5 4 7 0" stroke="#0e2422" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

  // Favicon
  try {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.type = "image/svg+xml";
    link.href = "data:image/svg+xml," + encodeURIComponent(svg("fav").replace(/<!--.*?-->/g, ""));
  } catch (_) {}

  const LINES = [
    "Лаборант на зв'язку!", "Не тицяй, я калібрую лампу.", "Світова лінія стабільна. Поки що.",
    "Бекенд — там, де живуть справжні герої.", "SELECT * FROM coffee;", "Ще один коміт — і спати.",
    "Я не сплю, я в режимі очікування.", "Хм. Підозріла дивергенція.", "Мої вуха — це антени. Напевно.",
  ];
  const calm = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.Mascot = {
    mount(host, { talk = true } = {}) {
      host.innerHTML = svg(`m${++uid}`);
      const eyes = host.querySelector(".lab-eyes"), closed = host.querySelector(".lab-closed");
      const digit = host.querySelector(".lab-digit");
      const blink = (ms = 130) => { eyes.setAttribute("opacity", "0"); closed.setAttribute("opacity", "1"); setTimeout(() => { eyes.setAttribute("opacity", "1"); closed.setAttribute("opacity", "0"); }, ms); };
      const loop = () => { if (!calm()) blink(); setTimeout(loop, 2600 + Math.random() * 3600); };
      setTimeout(loop, 1800);
      if (!talk) return;
      host.classList.add("talks");
      host.setAttribute("role", "button");
      host.tabIndex = 0;
      host.title = "Лаборант";
      const poke = (e) => {
        e.preventDefault(); e.stopPropagation();
        digit.textContent = String(Math.floor(Math.random() * 10));
        blink(500);
        host.classList.remove("hop"); void host.offsetWidth; host.classList.add("hop");
        window.Mascot.say(host, LINES[Math.floor(Math.random() * LINES.length)]);
      };
      host.addEventListener("click", poke);
      host.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") poke(e); });
    },
    say(anchor, text) {
      document.querySelectorAll(".bubble").forEach((b) => b.remove());
      const b = document.createElement("div");
      b.className = "bubble"; b.textContent = text;
      document.body.appendChild(b);
      const r = anchor.getBoundingClientRect();
      const left = Math.min(Math.max(8, r.left + r.width / 2 - b.offsetWidth / 2), innerWidth - b.offsetWidth - 8);
      b.style.left = left + "px";
      b.style.top = (r.bottom + 10) + "px";
      setTimeout(() => b.classList.add("out"), 2400);
      setTimeout(() => b.remove(), 2800);
    },
  };
})();
