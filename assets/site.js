// Language switch (es-AR / en-US), mobile menu, download bar and small touches.
(() => {
  const STORAGE_KEY = "gamersito.lang";
  const LANGS = { es: "es-AR", en: "en-US" };
  const english = window.GAMERSITO_EN || {};

  // The Spanish texts are the page itself: remember them so switching back restores them.
  const texts = [...document.querySelectorAll("[data-i]")];
  const alts = [...document.querySelectorAll("[data-i-alt]")];
  const labels = [...document.querySelectorAll("[data-i-label]")];
  const placeholders = [...document.querySelectorAll("[data-i-placeholder]")];
  const sources = [...document.querySelectorAll("[data-src-en]")];
  const description = document.querySelector('meta[name="description"]');
  // Each page has its own title and description keys ("meta.news.title"); the landing uses "meta.title".
  const page = document.body.dataset.page;
  const metaTitle = page ? `meta.${page}.title` : "meta.title";
  const metaDescription = page ? `meta.${page}.description` : "meta.description";
  const spanish = {
    [metaTitle]: document.title,
    [metaDescription]: description ? description.content : "",
    "download.copy": "Copiar",
    "download.copied": "¡Copiado!",
    "download.copyFailed": "Seleccionalo a mano",
    "fb.sending": "Enviando…",
    "fb.thanks": "¡Gracias! Lo recibimos.",
    "fb.short": "Escribí un poquito más, porfa.",
    "fb.busy": "Muchos seguidos. Probá de nuevo en un minuto.",
    "fb.error": "No salió. Revisá la conexión y probá de nuevo.",
    "road.empty": "Nada por ahora: lo próximo sale de las ideas.",
  };
  texts.forEach(node => { spanish[node.dataset.i] = node.innerHTML; });
  alts.forEach(node => { spanish[node.dataset.iAlt] = node.alt; });
  labels.forEach(node => { spanish[node.dataset.iLabel] = node.getAttribute("aria-label"); });
  placeholders.forEach(node => { spanish[node.dataset.iPlaceholder] = node.placeholder; });

  let current = "es";
  const t = key => (current === "en" ? english[key] : undefined) ?? spanish[key] ?? "";

  function apply(lang) {
    current = lang === "en" ? "en" : "es";
    document.documentElement.lang = LANGS[current];
    texts.forEach(node => { node.innerHTML = t(node.dataset.i); });
    alts.forEach(node => { node.alt = t(node.dataset.iAlt); });
    labels.forEach(node => node.setAttribute("aria-label", t(node.dataset.iLabel)));
    placeholders.forEach(node => { node.placeholder = t(node.dataset.iPlaceholder); });
    sources.forEach(node => {
      const src = current === "en" ? node.dataset.srcEn : node.dataset.srcEs;
      if (node.tagName === "SOURCE") node.srcset = src; else node.src = src;
    });
    fillRelease();
    renderChangelog();
    renderRoadmap();
    document.title = t(metaTitle);
    if (description) description.content = t(metaDescription);
    document.querySelectorAll(".lang button").forEach(button =>
      button.setAttribute("aria-pressed", String(button.dataset.lang === current)));
  }

  // Version, size and checksum come from release.js, so a new installer only changes that file.
  function fillRelease() {
    const release = window.GAMERSITO_RELEASE;
    if (!release) return;
    const values = {
      version: release.version,
      short: release.version.split(".").slice(0, 2).join("."),
      size: String(release.sizeMb),
      sha256: release.sha256,
    };
    document.querySelectorAll("[data-release]").forEach(node => {
      const value = values[node.dataset.release];
      if (value) node.textContent = value;
    });
  }

  // Public roadmap from roadmap.js (generated from the specs, GS-032), in the current language.
  function renderRoadmap() {
    const roadmap = window.GAMERSITO_ROADMAP;
    if (!roadmap) return;
    ["ideas", "progress", "done"].forEach(name => {
      const list = document.getElementById("road-" + name);
      if (!list) return;
      const items = Array.isArray(roadmap[name]) ? roadmap[name] : [];
      if (items.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = t("road.empty");
        list.replaceChildren(empty);
        return;
      }
      list.replaceChildren(...items.map(item => {
        const line = document.createElement("li");
        line.textContent = item[current] || item.es || "";
        return line;
      }));
    });
  }

  // Version history from changelog.js, in the current language.
  function renderChangelog() {
    const list = document.getElementById("changelog");
    const entries = window.GAMERSITO_CHANGELOG;
    if (!list || !Array.isArray(entries)) return;
    const dateFormat = new Intl.DateTimeFormat(LANGS[current], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    list.replaceChildren(...entries.map((entry, index) => {
      const item = document.createElement("li");
      const head = document.createElement("div");
      head.className = "ver";
      const version = document.createElement("b");
      version.textContent = entry.version;
      const date = document.createElement("time");
      date.dateTime = entry.date;
      date.textContent = dateFormat.format(new Date(entry.date + "T00:00:00Z"));
      head.append(version, date);
      if (index === 0) {
        const latest = document.createElement("span");
        latest.className = "latest";
        latest.textContent = current === "en" ? "Latest" : "Última";
        head.append(latest);
      }
      const changes = document.createElement("ul");
      (entry[current] || entry.es || []).forEach(text => {
        const line = document.createElement("li");
        line.textContent = text;
        changes.append(line);
      });
      item.append(head, changes);
      return item;
    }));
  }

  // Feedback form: posts to the feedback service named in release.js. No account, no tracking.
  function initFeedback() {
    const form = document.getElementById("feedback");
    const status = document.getElementById("fb-status");
    const endpoint = window.GAMERSITO_RELEASE && window.GAMERSITO_RELEASE.feedbackUrl;
    if (!form || !status || !endpoint) return;
    const show = (key, kind) => { status.textContent = t(key); status.className = "feedback-status" + (kind ? " " + kind : ""); };
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const message = form.message.value.trim();
      if (message.length < 3) { show("fb.short", "err"); form.message.focus(); return; }
      const button = form.querySelector("button[type=submit]");
      button.disabled = true;
      show("fb.sending");
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            kind: form.kind.value,
            source: "web",
            appVersion: window.GAMERSITO_RELEASE.version,
            language: current,
            website: form.website.value,
          }),
        });
        if (response.ok) { form.reset(); show("fb.thanks", "ok"); }
        else if (response.status === 429) show("fb.busy", "err");
        else if (response.status === 400) show("fb.short", "err");
        else show("fb.error", "err");
      } catch {
        show("fb.error", "err");
      } finally {
        button.disabled = false;
      }
    });
  }

  function initialLanguage() {
    const asked = new URLSearchParams(location.search).get("lang");
    if (asked && asked in LANGS) return asked;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && saved in LANGS) return saved;
    } catch { /* storage blocked: fall back to the browser language */ }
    const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || "es";
    return preferred.toLowerCase().startsWith("es") ? "es" : "en";
  }

  document.querySelectorAll(".lang button").forEach(button => button.addEventListener("click", () => {
    apply(button.dataset.lang);
    try { localStorage.setItem(STORAGE_KEY, current); } catch { /* not remembered, still switched */ }
  }));
  apply(initialLanguage());
  initFeedback();

  // Mobile menu.
  const toggle = document.querySelector(".menu-toggle");
  const panel = document.getElementById("menu");
  const setMenu = open => {
    panel.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setMenu(!panel.classList.contains("open")));
  panel.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") setMenu(false); });
  document.addEventListener("click", event => {
    if (panel.classList.contains("open") && !event.target.closest(".menu-panel, .menu-toggle")) setMenu(false);
  });

  // Copy the installer checksum (landing only).
  const copy = document.getElementById("copySha");
  if (copy) copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("sha").textContent.trim());
      copy.textContent = t("download.copied");
    } catch {
      copy.textContent = t("download.copyFailed");
    }
    setTimeout(() => { copy.textContent = t("download.copy"); }, 2000);
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Reveal on scroll, and the download bar on phones: shown once the hero button is gone,
  // hidden again while the download section itself is on screen.
  const dock = document.getElementById("dock");
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          seen.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal").forEach(item => seen.observe(item));

    const hero = document.getElementById("heroDownload");
    const download = document.getElementById("descargar");
    if (dock && hero && download) {
      let heroVisible = true;
      let downloadVisible = false;
      const updateDock = () => dock.classList.toggle("show", !heroVisible && !downloadVisible);
      new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; updateDock(); }).observe(hero);
      new IntersectionObserver(([entry]) => { downloadVisible = entry.isIntersecting; updateDock(); }).observe(download);
    }
  } else {
    document.querySelectorAll(".reveal").forEach(item => item.classList.add("in"));
  }
})();
