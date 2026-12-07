// ============================================================
//  Versión en ESPAÑOL de los textos de content.js.
//  Aquí solo va el texto; enlaces, etiquetas y números vienen de content.js.
//  Los elementos de las listas (proyectos, trayectoria...) van en el mismo orden.
// ============================================================
window.CONTENT_TR = window.CONTENT_TR || {};
CONTENT_TR.es = {
  person: "Yehor",
  openToWork: "Abierto a ofertas · en remoto desde España",
  tagline: "Desarrollador backend. Me encantan las API REST, las bases de datos y el procesamiento de datos: todo lo que funciona bajo el capó. En mis proyectos programo en C# y .NET.",

  about: {
    title: "Diario del laboratorio",
    text: [
      "Hola, soy Yehor, desarrollador backend de Ucrania. Ahora vivo en España. Mis herramientas son C# / .NET, PostgreSQL, Docker y API REST, y también me manejo bastante bien con C y C++.",
      "Lo que más me gusta es automatizar la rutina y crear aplicaciones de escritorio y servicios: todo lo que no es visual siempre me ha salido mejor (sí, esta web es la excepción).",
      "Tranquilo, tenaz, curioso y con sentido del humor. Siempre termino lo que empiezo. Fuera del código: anime, manga, novelas visuales, videojuegos y hardware.",
    ],
    stats: [
      { label: "año de desarrollo profesional" },
      { label: "títulos en ingeniería de software" },
      { label: "años programando" },
    ],
  },

  now: {
    updated: "diciembre de 2026",
    items: [
      "Busco mi próximo puesto de backend: abierto a ofertas en remoto.",
      "Me estoy adaptando a España y mejorando mi español.",
      "Desarrollo SyncWave: lo siguiente es la API y la sincronización en tiempo real.",
      "Voy llenando este laboratorio.",
    ],
  },

  projects: [
    {
      title: "Telemetría de maquinaria agrícola",
      description: "Trabajo de fin de grado: un servidor que recoge en tiempo real las coordenadas GPS de tractores y cosechadoras y optimiza sus rutas para que hagan menos trayectos en vacío y pisen menos el suelo. API REST, consultas espaciales, simulación del movimiento dentro de un campo y mapas en Grafana.",
      status: "Defendido · 2026",
    },
    {
      description: "Un servicio para ver contenido juntos: envías a tus amigos el enlace de una sala y todos ven y oyen lo mismo en el mismo segundo. Sin instalar nada y con herramientas gratuitas. De momento está listo el núcleo de la lógica con tests.",
      status: "En desarrollo",
    },
    {
      description: "Una mascota tsundere pixelada que vive junto al chat de Claude Code: pasea, duerme, se sonroja con los clics y comenta las tareas. Hecha junto con IA: la idea, el carácter y las pruebas son míos.",
      tags: ["TypeScript", "Pixel art", "Hecho con IA"],
      status: "Funciona",
    },
    {
      title: "Esta web",
      description: "Un laboratorio personal con un contador de tubos nixie, líneas de mundo, una mascota y un montón de animaciones. Sin frameworks, HTML/CSS/JS puro, hecha junto con Claude.",
      tags: ["HTML", "CSS", "JS", "Hecho con IA"],
      status: "Funciona",
    },
    {
      title: "Gestión de almacén",
      description: "Proyecto final del ciclo de técnico: un programa comercial para llevar el control de la mercancía de un almacén.",
      status: "Defendido · 2023",
    },
  ],

  timeline: [
    { title: "Apertura del laboratorio", text: "Mi propia web: por fin un sitio propio en internet." },
    { title: "Mudanza a España", text: "Un país nuevo, un idioma nuevo y el mismo amor por el backend." },
    { title: "Grado en Ingeniería de Software", text: "Universidad Tecnológica de Dnipró. Defendí un trabajo sobre la recogida de telemetría y la optimización de rutas de maquinaria agrícola." },
    { title: "Software Developer · AFINA Group", text: "Desarrollé el backend de los terminales de almacén. Mis nuevos flujos de trabajo y formularios de impresión se usan en el 30–40 % de las operaciones del almacén. Integré el sistema nacional eExcise de Ucrania en el WMS de la empresa y creé el procesamiento correspondiente para los terminales portátiles del almacén." },
    { title: "Técnico en Ingeniería de Software", text: "Colegio de Tecnología Aeroespacial de la Universidad Nacional Oles Hónchar de Dnipró. Proyecto final: un programa de gestión de almacén en C++." },
    { year: "colegio", title: "Punto de divergencia", text: "Una clase de informática, Pascal ABC y un pequeño array bidimensional. Ahí empezó todo." },
  ],

  contact: {
    title: "Enviar un mensaje",
    text: "Al pasado no se puede escribir, pero a mí sí. Abierto a ofertas de cualquier país si el stack encaja: trabajo en remoto desde España.",
  },

  resume: {
    fullName: "Yehor Teitelman",
    location: "España · en remoto, abierto a ofertas de cualquier país",
    profile: "Desarrollador backend con más de un año de experiencia profesional en logística de almacenes. En mis proyectos trabajo con C# y .NET (ASP.NET Core, EF Core), PostgreSQL / PostGIS y Docker: API REST, procesamiento de datos, optimización de consultas y Clean Architecture.",
    experience: [
      {
        when: "jul. 2025 — oct. 2026",
        points: [
          "Mantuve y desarrollé un backend legacy para terminales portátiles de almacén y corregí incidencias en producción.",
          "Creé nuevos flujos de trabajo y formularios de impresión que se usan en ~30–40 % de las operaciones del almacén.",
          "Integré el sistema nacional eExcise de Ucrania en el WMS de la empresa y creé el procesamiento correspondiente para los terminales portátiles del almacén.",
        ],
      },
    ],
    education: [
      {
        when: "sept. 2023 — jul. 2026", title: "Grado en Ingeniería de Software (121)", org: "Universidad Tecnológica de Dnipró",
        points: [
          "TFG: servicio de servidor para recoger telemetría y optimizar las trayectorias de la maquinaria agrícola.",
          "API REST para telemetría GPS en tiempo real, simulación del movimiento dentro del polígono de un campo y consultas espaciales.",
          "Stack: C# / .NET, PostgreSQL / MySQL, PostGIS, Grafana (Geomap), Docker Compose, Git.",
        ],
      },
      {
        when: "sept. 2019 — jun. 2023", title: "Técnico en Ingeniería de Software", org: "Colegio de Tecnología Aeroespacial de la Universidad Nacional Oles Hónchar de Dnipró",
        points: ["Proyecto final: programa comercial de gestión de almacén (C++)."],
      },
    ],
    skills: ["C# / .NET (ASP.NET Core)", "Entity Framework Core", "API REST", "Clean Architecture / CQRS", "PostgreSQL / PostGIS", "SQL / MySQL", "Optimización de BD e índices", "Docker / Docker Compose", "Git / GitHub", "Grafana", "Postman / Swagger", "POO", "Estructuras de datos y algoritmos", "Multihilo y async", "C / C++"],
    languages: ["Ucraniano — nativo", "Inglés — B2", "Español — A1"],
  },
};
