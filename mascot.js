// Лаборант — піксельний маскот лабораторії (оригінальний дизайн).
// Малює себе на <canvas data-mascot> і ставить себе іконкою вкладки.
(() => {
  const PAL = {
    K: "#0e2422", T: "#3fbfae", L: "#8fe8da", D: "#23857a",
    W: "#f4ece2", E: "#10161a", A: "#ff8a1f", Y: "#ffd08a",
  };
  const OPEN = [
    ".......YY.......",
    "......YAAY......",
    ".......AA.......",
    ".......KK.......",
    ".....KKKKKK.....",
    "...KKLLLLTTKK...",
    "..KLLTTTTTTTDK..",
    "..KLWWTTTTWWDK..",
    ".KTWEWTTTTWEWDK.",
    ".KTWWWTTTTWWWDK.",
    ".KTTTTTKKTTTTDK.",
    ".KTTTTTTTTTTDDK.",
    "..KTTTTTTTTDDK..",
    "...KKDDDDDDKK...",
    "....KDK..KDK....",
    ".....K....K.....",
  ];
  const BLINK = OPEN.map((r, i) => (i === 7 || i === 9 ? r.replace(/W/g, "T") : i === 8 ? r.replace(/WEW/g, "KKK") : r));
  const HAPPY = OPEN.map((r, i) => (i === 10 ? ".KTTTTKTTKTTTDK." : r));

  function draw(ctx, map, glow) {
    ctx.clearRect(0, 0, 16, 16);
    map.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === ".") return;
      ctx.fillStyle = (ch === "A" || ch === "Y") && glow ? (ch === "A" ? "#ffb35c" : "#fff1d6") : PAL[ch];
      ctx.fillRect(x, y, 1, 1);
    }));
  }

  // Favicon
  try {
    const c = document.createElement("canvas"); c.width = c.height = 16;
    draw(c.getContext("2d"), OPEN, false);
    let link = document.querySelector('link[rel="icon"]');
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.href = c.toDataURL("image/png");
  } catch (_) {}

  const LINES = [
    "Лаборант на зв'язку!", "Не тицяй, я калібрую лампи.", "Світова лінія стабільна. Поки що.",
    "Бекенд — це там, де живуть справжні герої.", "SELECT * FROM coffee;", "Ще один коміт — і спати.",
    "Я не сплю, я в режимі очікування.", "Хм. Підозріла дивергенція.",
  ];

  window.Mascot = {
    mount(canvas, { talk = true } = {}) {
      canvas.width = canvas.height = 16;
      const ctx = canvas.getContext("2d");
      let glow = false;
      draw(ctx, OPEN, glow);
      const calm = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
      setInterval(() => {
        if (calm()) return;
        glow = !glow; draw(ctx, OPEN, glow);
      }, 900);
      const blink = () => {
        if (!calm()) { draw(ctx, BLINK, glow); setTimeout(() => draw(ctx, OPEN, glow), 140); }
        setTimeout(blink, 2500 + Math.random() * 3500);
      };
      setTimeout(blink, 2000);
      if (talk) {
        canvas.style.cursor = "pointer";
        canvas.title = "Лаборант";
        canvas.addEventListener("click", (e) => {
          e.preventDefault(); e.stopPropagation();
          draw(ctx, HAPPY, glow);
          canvas.classList.remove("hop"); void canvas.offsetWidth; canvas.classList.add("hop");
          setTimeout(() => draw(ctx, OPEN, glow), 700);
          window.Mascot.say(canvas, LINES[Math.floor(Math.random() * LINES.length)]);
        });
      }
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
      setTimeout(() => b.classList.add("out"), 2200);
      setTimeout(() => b.remove(), 2600);
    },
  };
})();
