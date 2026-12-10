// Language switch (es-AR / en-US), mobile menu, download bar and small touches.
(() => {
  const STORAGE_KEY = "gamersito.lang";
  const LANGS = { es: "es-AR", en: "en-US" };
  const english = window.GAMERSITO_EN || {};

  // The Spanish texts are the page itself: remember them so switching back restores them.
  const texts = [...document.querySelectorAll("[data-i]")];
  const alts = [...document.querySelectorAll("[data-i-alt]")];
  const labels = [...document.querySelectorAll("[data-i-label]")];
  const sources = [...document.querySelectorAll("[data-src-en]")];
  const description = document.querySelector('meta[name="description"]');
  const spanish = {
    "meta.title": document.title,
    "meta.description": description ? description.content : "",
    "download.copy": "Copiar",
    "download.copied": "¡Copiado!",
    "download.copyFailed": "Seleccionalo a mano",
  };
  texts.forEach(node => { spanish[node.dataset.i] = node.innerHTML; });
  alts.forEach(node => { spanish[node.dataset.iAlt] = node.alt; });
  labels.forEach(node => { spanish[node.dataset.iLabel] = node.getAttribute("aria-label"); });

  let current = "es";
  const t = key => (current === "en" ? english[key] : undefined) ?? spanish[key] ?? "";

  function apply(lang) {
    current = lang === "en" ? "en" : "es";
    document.documentElement.lang = LANGS[current];
    texts.forEach(node => { node.innerHTML = t(node.dataset.i); });
    alts.forEach(node => { node.alt = t(node.dataset.iAlt); });
    labels.forEach(node => node.setAttribute("aria-label", t(node.dataset.iLabel)));
    sources.forEach(node => {
      const src = current === "en" ? node.dataset.srcEn : node.dataset.srcEs;
      if (node.tagName === "SOURCE") node.srcset = src; else node.src = src;
    });
    fillRelease();
    document.title = t("meta.title");
    if (description) description.content = t("meta.description");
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

  // Copy the installer checksum.
  const copy = document.getElementById("copySha");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("sha").textContent.trim());
      copy.textContent = t("download.copied");
    } catch {
      copy.textContent = t("download.copyFailed");
    }
    setTimeout(() => { copy.textContent = t("download.copy"); }, 2000);
  });

  document.getElementById("year").textContent = new Date().getFullYear();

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

    let heroVisible = true;
    let downloadVisible = false;
    const updateDock = () => dock.classList.toggle("show", !heroVisible && !downloadVisible);
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; updateDock(); })
      .observe(document.getElementById("heroDownload"));
    new IntersectionObserver(([entry]) => { downloadVisible = entry.isIntersecting; updateDock(); })
      .observe(document.getElementById("descargar"));
  } else {
    document.querySelectorAll(".reveal").forEach(item => item.classList.add("in"));
  }
})();
