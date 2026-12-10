// Legal pages: show the article in the language chosen on the main page (or the browser's), with the same switch.
(() => {
  const STORAGE_KEY = "gamersito.lang";
  const LANGS = { es: "es-AR", en: "en-US" };
  const query = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* private mode */ }
  const browser = (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
  const apply = lang => {
    const current = lang === "en" ? "en" : "es";
    document.documentElement.lang = LANGS[current];
    document.documentElement.dataset.lang = current;
    document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === current)));
    const article = document.querySelector(`article[lang="${current}"] h1`);
    if (article) document.title = `${article.textContent} — Gamersito`;
    try { localStorage.setItem(STORAGE_KEY, current); } catch { /* not remembered */ }
  };
  document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => apply(b.dataset.lang)));
  apply(query || saved || browser);
})();