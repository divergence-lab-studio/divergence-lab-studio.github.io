// ============================================================
//  Мови сайту: українська (uk), англійська (en), іспанська (es).
//  Мова вибирається так: ?lang=xx у посиланні → вибір відвідувача
//  (перемикач UA / EN / ES) → мова браузера → англійська.
//  Тексти кнопок і підписів — тут, у UI. Тексти про мене —
//  у content.js (українська), content-en.js і content-es.js.
// ============================================================
(() => {
  const SUPPORTED = ["en", "uk", "es"];
  const fromBrowser = () => {
    for (const l of navigator.languages || [navigator.language || ""]) {
      const c = String(l).toLowerCase().split("-")[0];
      if (c === "uk" || c === "ru" || c === "be") return "uk"; // Ukrainians often have a Russian browser
      if (c === "es" || c === "ca" || c === "gl" || c === "eu") return "es";
      if (c === "en") return "en";
    }
    return "en";
  };
  let lang = null;
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (SUPPORTED.includes(q)) { lang = q; localStorage.setItem("lang", q); }
    else { const s = localStorage.getItem("lang"); if (SUPPORTED.includes(s)) lang = s; }
  } catch (_) {}
  lang = lang || fromBrowser();
  document.documentElement.lang = lang;

  const UI = {
    uk: {
      "meta.desc": "Divergence Lab — сайт Єгора, backend-розробника на C# / .NET: проєкти, шлях, контакти.",
      "pre": "ВИЗНАЧЕННЯ СВІТОВОЇ ЛІНІЇ…",
      "nav.about": "Журнал", "nav.now": "Зараз", "nav.projects": "Експерименти", "nav.path": "Світові лінії",
      "nav.resume": "Резюме", "nav.fav": "Улюблене", "nav.contact": "Зв'язок",
      "fx.title": "Увімкнути / вимкнути ефекти", "leap.title": "Стрибнути на іншу світову лінію", "menu": "Меню",
      "hero.projects": "Дивитись експерименти", "hero.resume": "Резюме",
      "hero.hi": "// ЛАБОРАТОРІЯ ВІДКРИТА · ПРИВІТ, Я {name}",
      "k.about": "01 // ЖУРНАЛ", "k.now": "02 // ЗАРАЗ", "k.projects": "03 // ЕКСПЕРИМЕНТИ", "k.path": "04 // СВІТОВІ ЛІНІЇ", "k.contact": "05 // ЗВ'ЯЗОК",
      "now.title": "Зараз", "now.updated": "ОНОВЛЕНО: {date}",
      "projects.title": "Експерименти", "card.exp": "ЕКСП.", "card.open": "ВІДКРИТИ →",
      "path.title": "Світові лінії", "footer.line": "СВІТОВА ЛІНІЯ",
      "now.auto": "Останні коміти — у {name}.", "status.dev": "У розробці", "status.works": "Працює", "status.archived": "Архів",
      "contact.copyTitle": "Скопіювати нікнейм у {v}", "contact.copied": "Нікнейм скопійовано ✓",
      "egg.already": "Ми вже на лінії Брами Штейна.", "egg.hello": "Ель Псай Конгру. Зв'язок із минулим встановлено.", "egg.choice": "Це вибір Брами Штейна.",
      "mascot.name": "Лаборант",
      "mascot.lines": ["Лаборант на зв'язку!", "Не тицяй, я калібрую лампу.", "Світова лінія стабільна. Поки що.", "Бекенд — там, де живуть справжні герої.", "SELECT * FROM coffee;", "Ще один коміт — і спати.", "Я не сплю, я в режимі очікування.", "Хм. Підозріла дивергенція.", "Мої вуха — це антени. Напевно."],
      "back": "← До лабораторії",
      "cv.pdf": "Завантажити PDF", "cv.profile": "Профіль", "cv.exp": "Досвід роботи", "cv.edu": "Освіта", "cv.skills": "Навички", "cv.langs": "Мови",
      "fav.title": "Улюблене", "fav.kicker": "// АРХІВ СПОСТЕРЕЖЕНЬ", "fav.desc": "Архів спостережень Divergence Lab: улюблене аніме, манга та ігри.",
      "sg.name": "Брама Штейна", "fav.pedKicker": "// ПОЗА КОНКУРЕНЦІЄЮ", "fav.sgKicker": "// ОКРЕМА СВІТОВА ЛІНІЯ",
      "fav.sgCount": "{n} {titles} цієї світової лінії", "fav.titles": ["тайтл", "тайтли", "тайтлів"], "fav.parts": ["частина", "частини", "частин"],
      "fav.all": "Усе", "fav.filter": "Фільтр за оцінкою", "fav.tour": "Турнір: розставити порядок →",
      "fav.chapter": "розділ {n}", "fav.hours": "{n} год", "fav.ach": "досягнення {a}/{b}", "fav.last": "востаннє: {date}", "fav.updated": "Оновлено: {date}",
      "tab.anime": "Аніме", "tab.manga": "Манга", "tab.games": "Ігри",
      "fav.profile.hikka": "Профіль на Hikka ↗", "fav.profile.mangalib": "Профіль на MangaLib ↗", "fav.profile.steam": "Профіль у Steam ↗",
      "fav.intro.anime": "Аніме, яке я подивився й оцінив на 9 або 10, у моєму особистому порядку. Сезони однієї історії зібрані в одну картку. Список сам оновлюється з Hikka.",
      "fav.intro.manga": "Манга, манхва й маньхуа, які я прочитав або читаю зараз. Список сам оновлюється з MangaLib і Zenko.",
      "fav.intro.games": "Ігри зі Steam, у які я награв найбільше й до яких повертаюся. Години й досягнення оновлюються самі.",
      "st.total": "тайтлів у списку", "st.completed": "переглянуто", "st.watching": "дивлюсь зараз", "st.planned": "у планах",
      "st.read": "прочитано", "st.reading": "читаю зараз", "st.favorite": "в улюбленому",
      "st.owned": "ігор у бібліотеці", "st.played": "запущено", "st.hours": "годин загалом",
      "kind": {}, "folder": {},
    },
    en: {
      "meta.desc": "Divergence Lab — the site of Yehor, a C# / .NET backend developer: projects, path, contacts.",
      "pre": "DETERMINING THE WORLD LINE…",
      "nav.about": "Journal", "nav.now": "Now", "nav.projects": "Experiments", "nav.path": "World lines",
      "nav.resume": "Resume", "nav.fav": "Favorites", "nav.contact": "Contact",
      "fx.title": "Turn effects on / off", "leap.title": "Jump to another world line", "menu": "Menu",
      "hero.projects": "See the experiments", "hero.resume": "Resume",
      "hero.hi": "// LAB IS OPEN · HI, I'M {name}",
      "k.about": "01 // JOURNAL", "k.now": "02 // NOW", "k.projects": "03 // EXPERIMENTS", "k.path": "04 // WORLD LINES", "k.contact": "05 // CONTACT",
      "now.title": "Now", "now.updated": "UPDATED: {date}",
      "projects.title": "Experiments", "card.exp": "EXP.", "card.open": "OPEN →",
      "path.title": "World lines", "footer.line": "WORLD LINE",
      "now.auto": "My latest commits went to {name}.", "status.dev": "In development", "status.works": "Working", "status.archived": "Archived",
      "contact.copyTitle": "Copy my {v} username", "contact.copied": "Username copied ✓",
      "egg.already": "We're already on the Steins Gate line.", "egg.hello": "El Psy Kongroo. Connection to the past established.", "egg.choice": "This is the choice of Steins Gate.",
      "mascot.name": "Lab Assistant",
      "mascot.lines": ["Lab Assistant online!", "Don't poke me, I'm calibrating the tube.", "The world line is stable. For now.", "Backend is where the real heroes live.", "SELECT * FROM coffee;", "One more commit and then bed.", "I'm not sleeping, I'm on standby.", "Hmm. Suspicious divergence.", "My ears are antennas. Probably."],
      "back": "← Back to the lab",
      "cv.pdf": "Download PDF", "cv.profile": "Profile", "cv.exp": "Experience", "cv.edu": "Education", "cv.skills": "Skills", "cv.langs": "Languages",
      "fav.title": "Favorites", "fav.kicker": "// OBSERVATION ARCHIVE", "fav.desc": "Divergence Lab observation archive: favorite anime, manga and games.",
      "sg.name": "Steins;Gate", "fav.pedKicker": "// BEYOND COMPETITION", "fav.sgKicker": "// A WORLD LINE OF ITS OWN",
      "fav.sgCount": "{n} {titles} from this world line", "fav.titles": ["title", "titles"], "fav.parts": ["part", "parts"],
      "fav.all": "All", "fav.filter": "Filter by score", "fav.tour": "Tournament: set the order →",
      "fav.chapter": "chapter {n}", "fav.hours": "{n} h", "fav.ach": "achievements {a}/{b}", "fav.last": "last played: {date}", "fav.updated": "Updated: {date}",
      "tab.anime": "Anime", "tab.manga": "Manga", "tab.games": "Games",
      "fav.profile.hikka": "Profile on Hikka ↗", "fav.profile.mangalib": "Profile on MangaLib ↗", "fav.profile.steam": "Steam profile ↗",
      "fav.intro.anime": "Anime I've watched and rated 9 or 10, in my personal order. Seasons of one story share a single card. The list updates itself from Hikka.",
      "fav.intro.manga": "Manga, manhwa and manhua I've read or am reading now. The list updates itself from MangaLib and Zenko.",
      "fav.intro.games": "Steam games I've played the most and keep coming back to. Hours and achievements update automatically.",
      "st.total": "titles in the list", "st.completed": "completed", "st.watching": "watching now", "st.planned": "planned",
      "st.read": "read", "st.reading": "reading now", "st.favorite": "favorites",
      "st.owned": "games in library", "st.played": "launched", "st.hours": "hours in total",
      "kind": { "Манга": "Manga", "Манхва": "Manhwa", "Маньхуа": "Manhua", "Комікс": "Comic" },
      "folder": { "Улюблене": "Favorite", "Прочитано": "Read", "Читаю": "Reading" },
    },
    es: {
      "meta.desc": "Divergence Lab: la web de Yehor, desarrollador backend en C# / .NET: proyectos, trayectoria y contacto.",
      "pre": "DETERMINANDO LA LÍNEA DE MUNDO…",
      "nav.about": "Diario", "nav.now": "Ahora", "nav.projects": "Experimentos", "nav.path": "Líneas de mundo",
      "nav.resume": "CV", "nav.fav": "Favoritos", "nav.contact": "Contacto",
      "fx.title": "Activar / desactivar efectos", "leap.title": "Saltar a otra línea de mundo", "menu": "Menú",
      "hero.projects": "Ver los experimentos", "hero.resume": "CV",
      "hero.hi": "// LABORATORIO ABIERTO · HOLA, SOY {name}",
      "k.about": "01 // DIARIO", "k.now": "02 // AHORA", "k.projects": "03 // EXPERIMENTOS", "k.path": "04 // LÍNEAS DE MUNDO", "k.contact": "05 // CONTACTO",
      "now.title": "Ahora", "now.updated": "ACTUALIZADO: {date}",
      "projects.title": "Experimentos", "card.exp": "EXP.", "card.open": "ABRIR →",
      "path.title": "Líneas de mundo", "footer.line": "LÍNEA DE MUNDO",
      "now.auto": "Mis últimos commits van a {name}.", "status.dev": "En desarrollo", "status.works": "Funciona", "status.archived": "Archivado",
      "contact.copyTitle": "Copiar mi usuario de {v}", "contact.copied": "Usuario copiado ✓",
      "egg.already": "Ya estamos en la línea de Steins Gate.", "egg.hello": "El Psy Kongroo. Conexión con el pasado establecida.", "egg.choice": "Es la elección de Steins Gate.",
      "mascot.name": "Ayudante",
      "mascot.lines": ["¡Ayudante de laboratorio al habla!", "No me toques, estoy calibrando el tubo.", "La línea de mundo es estable. Por ahora.", "El backend es donde viven los verdaderos héroes.", "SELECT * FROM coffee;", "Un commit más y a dormir.", "No duermo, estoy en espera.", "Hmm. Divergencia sospechosa.", "Mis orejas son antenas. Creo."],
      "back": "← Volver al laboratorio",
      "cv.pdf": "Descargar PDF", "cv.profile": "Perfil", "cv.exp": "Experiencia", "cv.edu": "Formación", "cv.skills": "Habilidades", "cv.langs": "Idiomas",
      "fav.title": "Favoritos", "fav.kicker": "// ARCHIVO DE OBSERVACIONES", "fav.desc": "Archivo de observaciones de Divergence Lab: anime, manga y videojuegos favoritos.",
      "sg.name": "Steins;Gate", "fav.pedKicker": "// FUERA DE CONCURSO", "fav.sgKicker": "// UNA LÍNEA DE MUNDO APARTE",
      "fav.sgCount": "{n} {titles} de esta línea de mundo", "fav.titles": ["título", "títulos"], "fav.parts": ["parte", "partes"],
      "fav.all": "Todo", "fav.filter": "Filtrar por nota", "fav.tour": "Torneo: ordenar →",
      "fav.chapter": "capítulo {n}", "fav.hours": "{n} h", "fav.ach": "logros {a}/{b}", "fav.last": "última vez: {date}", "fav.updated": "Actualizado: {date}",
      "tab.anime": "Anime", "tab.manga": "Manga", "tab.games": "Juegos",
      "fav.profile.hikka": "Perfil en Hikka ↗", "fav.profile.mangalib": "Perfil en MangaLib ↗", "fav.profile.steam": "Perfil de Steam ↗",
      "fav.intro.anime": "Anime que he visto y puntuado con un 9 o un 10, en mi orden personal. Las temporadas de una misma historia comparten tarjeta. La lista se actualiza sola desde Hikka.",
      "fav.intro.manga": "Manga, manhwa y manhua que he leído o estoy leyendo. La lista se actualiza sola desde MangaLib y Zenko.",
      "fav.intro.games": "Los juegos de Steam a los que más he jugado y a los que vuelvo. Las horas y los logros se actualizan solos.",
      "st.total": "títulos en la lista", "st.completed": "vistos", "st.watching": "viendo ahora", "st.planned": "pendientes",
      "st.read": "leídos", "st.reading": "leyendo ahora", "st.favorite": "favoritos",
      "st.owned": "juegos en la biblioteca", "st.played": "jugados", "st.hours": "horas en total",
      "kind": { "Манга": "Manga", "Манхва": "Manhwa", "Маньхуа": "Manhua", "Комікс": "Cómic" },
      "folder": { "Улюблене": "Favorito", "Прочитано": "Leído", "Читаю": "Leyendo" },
    },
  };

  const t = (key, vars) => {
    let v = UI[lang][key];
    if (v === undefined) v = UI.uk[key];
    if (v === undefined) return key;
    if (typeof v === "string" && vars) v = v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
    return v;
  };
  // Plural form from a list: uk [one, few, many], en/es [one, other]
  const plural = (n, forms) => {
    const r = new Intl.PluralRules(lang).select(n);
    if (lang === "uk") return forms[r === "one" ? 0 : r === "few" ? 1 : 2];
    return forms[r === "one" ? 0 : 1];
  };
  const MONTHS_UK = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
  // "6 грудня 2026" (from the generators) or "2026-12-06" → a date in the current language
  const date = (s) => {
    if (!s) return "";
    let d = null;
    const m = String(s).match(/^(\d{1,2}) (\S+) (\d{4})/);
    if (m && MONTHS_UK.includes(m[2])) d = new Date(+m[3], MONTHS_UK.indexOf(m[2]), +m[1]);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(s)) d = new Date(s + "T12:00:00");
    if (!d) return s;
    return new Intl.DateTimeFormat(lang === "uk" ? "uk-UA" : lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d).replace(" р.", "");
  };
  // Fills [data-i18n], [data-i18n-title], [data-i18n-aria]
  const apply = (root = document) => {
    root.querySelectorAll("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n)));
    root.querySelectorAll("[data-i18n-title]").forEach((e) => (e.title = t(e.dataset.i18nTitle)));
    root.querySelectorAll("[data-i18n-aria]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.i18nAria)));
  };
  // Language buttons: <div data-lang-switch></div>
  const switcher = (box) => {
    box.classList.add("lang-switch");
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Language");
    [["uk", "UA"], ["en", "EN"], ["es", "ES"]].forEach(([code, label]) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.lang = code;
      b.setAttribute("aria-pressed", String(code === lang));
      b.onclick = () => {
        if (code === lang) return;
        try { localStorage.setItem("lang", code); } catch (_) {}
        const u = new URL(location.href); u.searchParams.set("lang", code); location.replace(u.href);
      };
      box.append(b);
    });
  };
  // Merge the translation into CONTENT (objects key by key, arrays of objects item by item)
  const merge = (base, tr) => {
    for (const k of Object.keys(tr)) {
      const b = base[k], v = tr[k];
      if (Array.isArray(v) && Array.isArray(b) && v.every((x) => x && typeof x === "object")) v.forEach((x, i) => (b[i] && typeof b[i] === "object" ? merge(b[i], x) : (b[i] = x)));
      else if (v && typeof v === "object" && !Array.isArray(v) && b && typeof b === "object") merge(b, v);
      else base[k] = v;
    }
  };
  if (typeof CONTENT !== "undefined" && lang !== "uk" && window.CONTENT_TR && CONTENT_TR[lang]) merge(CONTENT, CONTENT_TR[lang]);

  window.I18N = { lang, t, plural, date, apply, switcher };
  const ready = () => { apply(); document.querySelectorAll("[data-lang-switch]").forEach(switcher); };
  // Loaded at the end of <body>, so the page above is already there
  if (document.body) ready(); else document.addEventListener("DOMContentLoaded", ready);
})();
