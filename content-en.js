// ============================================================
//  ENGLISH version of the texts from content.js.
//  Only the text is here; links, tags and numbers come from content.js.
//  Items in lists (projects, timeline...) go in the same order as there.
// ============================================================
window.CONTENT_TR = window.CONTENT_TR || {};
CONTENT_TR.en = {
  person: "Yehor",
  openToWork: "Open to offers · remote from Spain",
  tagline: "Backend developer. I love REST APIs, databases and data processing — everything that runs under the hood. In my own projects I write C# and .NET.",

  about: {
    title: "Lab journal",
    text: [
      "Hi, I'm Yehor, a backend developer from Ukraine, now living in Spain. My tools are C# / .NET, PostgreSQL, Docker and REST APIs, and I know C and C++ pretty well too.",
      "What I enjoy most is automating routine and building desktop apps and services: anything non-visual has somehow always turned out best for me (yes, this site is the exception).",
      "Calm, stubborn, curious, with a sense of humour. I always finish what I start. Outside of code — anime, manga, visual novels, games and hardware.",
    ],
    stats: [
      { label: "year of commercial development" },
      { label: "degrees in software engineering" },
      { label: "years of programming" },
    ],
  },

  now: {
    updated: "December 2026",
    items: [
      "Looking for my next backend role: open to remote offers.",
      "Settling in Spain and brushing up my Spanish.",
      "Developing SyncWave: an API and real-time sync are next.",
      "Filling up this lab.",
    ],
  },

  projects: [
    {
      title: "Farm machinery telemetry",
      description: "Bachelor's thesis: a server that collects GPS coordinates of tractors and combines in real time and optimises their routes, so they drive empty less and trample less soil. REST API, spatial queries, movement simulation within a field, maps in Grafana.",
      status: "Defended · 2026",
    },
    {
      description: "A watch-together service: send friends a room link, and everyone sees and hears the same thing at the same second. Nothing to install, built on free tools. For now the core logic with tests is ready.",
      status: "In development",
    },
    {
      description: "A pixel tsundere pet that lives next to the Claude Code chat: it walks, sleeps, blushes when clicked and comments on tasks. Made together with AI: the idea, character and testing are mine.",
      tags: ["TypeScript", "Pixel art", "Made with AI"],
      status: "Working",
    },
    {
      title: "This site",
      description: "A personal lab with a nixie-tube meter, world lines, a mascot and lots of animations. No frameworks, pure HTML/CSS/JS, built together with Claude.",
      tags: ["HTML", "CSS", "JS", "Made with AI"],
      status: "Working",
    },
    {
      title: "Warehouse accounting",
      description: "Junior specialist diploma: a commercial program for keeping track of goods in a warehouse.",
      status: "Defended · 2023",
    },
  ],

  timeline: [
    { title: "Lab launch", text: "My own website — finally a place of my own on the internet." },
    { title: "Moving to Spain", text: "A new country, a new language, the same love for backend." },
    { title: "BSc in Software Engineering", text: "Dnipro University of Technology. Defended a thesis on collecting telemetry and optimising the routes of farm machinery." },
    { title: "Software Developer · AFINA Group", text: "Developed the backend for warehouse terminals. My new workflows and print forms run in 30–40% of warehouse operations. Integrated Ukraine's national eExcise system into the company's WMS and built the related processing for warehouse handheld terminals." },
    { title: "Junior Specialist", text: "Rocket and Space College of Oles Honchar Dnipro National University. Diploma — a warehouse accounting program in C++." },
    { year: "school", title: "Point of divergence", text: "A computer science lesson, Pascal ABC and a small two-dimensional array. That's where it all started." },
  ],

  contact: {
    title: "Send a message",
    text: "You can't text the past, but you can text me. Open to offers from any country if the stack fits: I work remotely from Spain.",
  },

  resume: {
    fullName: "Yehor Teitelman",
    location: "Spain · remote, open to offers from any country",
    profile: "Backend developer with over a year of commercial experience in warehouse logistics. In projects I work with C# and .NET (ASP.NET Core, EF Core), PostgreSQL / PostGIS and Docker: REST APIs, data processing, query optimisation, Clean Architecture.",
    experience: [
      {
        when: "Jul 2025 — Oct 2026",
        points: [
          "Maintained and developed a legacy backend for warehouse handheld terminals and fixed production defects.",
          "Built new workflows and print forms used in ~30–40% of warehouse operations.",
          "Integrated Ukraine's national eExcise system into the company's WMS and built the related processing for warehouse handheld terminals.",
        ],
      },
    ],
    education: [
      {
        when: "Sep 2023 — Jul 2026", title: "Bachelor's, Software Engineering (121)", org: "Dnipro University of Technology",
        points: [
          "Thesis: a server-side service for collecting telemetry and optimising the movement paths of agricultural machinery.",
          "REST API for real-time GPS telemetry, movement simulation within a field polygon, spatial queries.",
          "Stack: C# / .NET, PostgreSQL / MySQL, PostGIS, Grafana (Geomap), Docker Compose, Git.",
        ],
      },
      {
        when: "Sep 2019 — Jun 2023", title: "Junior Specialist, Software Engineering", org: "Rocket and Space College of Oles Honchar Dnipro National University",
        points: ["Diploma: a commercial warehouse accounting program (C++)."],
      },
    ],
    skills: ["C# / .NET (ASP.NET Core)", "Entity Framework Core", "REST API", "Clean Architecture / CQRS", "PostgreSQL / PostGIS", "SQL / MySQL", "Database optimisation and indexes", "Docker / Docker Compose", "Git / GitHub", "Grafana", "Postman / Swagger", "OOP", "Data structures and algorithms", "Multithreading and async", "C / C++"],
    languages: ["Ukrainian — native", "English — B2", "Spanish — A1"],
  },
};
