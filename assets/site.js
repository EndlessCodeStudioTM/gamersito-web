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
    "fb.cooldown": "¡Gracias! Podés mandar otro en {0} s.",
    "fb.wait": "Esperá {0} s",
    "fb.human": "Verificando que seas una persona…",
    "fb.blocked": "No pudimos verificar que seas una persona. Recargá la página y probá de nuevo.",
    "fb.daily": "Llegaste al máximo de comentarios por hoy. ¡Gracias!",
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
  // Settings (human check key, cooldown) come from feedback.js.
  function initFeedback() {
    const form = document.getElementById("feedback");
    const status = document.getElementById("fb-status");
    const endpoint = window.GAMERSITO_RELEASE && window.GAMERSITO_RELEASE.feedbackUrl;
    if (!form || !status || !endpoint) return;
    const settings = window.GAMERSITO_FEEDBACK || {};
    const cooldownMs = (Number(settings.cooldownSeconds) || 0) * 1000;
    const button = form.querySelector("button[type=submit]");
    const humanBox = document.getElementById("fb-human");
    const COOLDOWN_KEY = "gamersito.feedbackSentAt";
    const show = (key, kind, value) => {
      status.textContent = t(key).replace("{0}", value ?? "");
      status.className = "feedback-status" + (kind ? " " + kind : "");
    };

    // Cooldown: after a send, the button waits before allowing another one (remembered across reloads).
    let timer = null;
    const sentAt = () => { try { return Number(localStorage.getItem(COOLDOWN_KEY)) || 0; } catch { return 0; } };
    const remaining = () => Math.max(0, Math.ceil((sentAt() + cooldownMs - Date.now()) / 1000));
    const tick = () => {
      const left = remaining();
      button.disabled = left > 0;
      button.textContent = left > 0 ? t("fb.wait").replace("{0}", left) : t("fb.send");
      if (left <= 0 && timer) { clearInterval(timer); timer = null; }
    };
    const startCooldown = () => {
      if (!cooldownMs) return;
      try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch { /* cooldown lasts this visit only */ }
      if (!timer) timer = setInterval(tick, 1000);
      tick();
    };
    if (remaining() > 0) { timer = setInterval(tick, 1000); tick(); }
    document.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", tick));

    // Human check (Cloudflare Turnstile): loaded only when the person starts writing.
    let widget = null;
    let tokenWaiters = [];
    const settleToken = value => { const waiters = tokenWaiters; tokenWaiters = []; waiters.forEach(w => w(value)); };
    const humanCheck = () => {
      if (!settings.turnstileSiteKey || !humanBox || widget !== null) return;
      widget = "loading";
      window.gamersitoTurnstileReady = () => {
        widget = window.turnstile.render(humanBox, {
          sitekey: settings.turnstileSiteKey,
          appearance: "interaction-only",
          language: current === "es" ? "es" : "en",
          callback: value => settleToken(value),
          "error-callback": () => settleToken(""),
        });
      };
      const script = document.createElement("script");
      script.src = settings.turnstileScript + "&onload=gamersitoTurnstileReady";
      script.async = true;
      script.onerror = () => { widget = null; };
      document.head.appendChild(script);
    };
    form.message.addEventListener("focus", humanCheck, { once: true });
    form.addEventListener("pointerdown", humanCheck, { once: true });
    const ready = () => widget !== null && widget !== "loading" && window.turnstile;
    const token = () => ready() ? (window.turnstile.getResponse(widget) || "") : "";
    // Waits for the human check to finish instead of asking the person to click again.
    const waitForToken = () => {
      if (!settings.turnstileSiteKey) return Promise.resolve("");
      humanCheck();
      const now = token();
      if (now) return Promise.resolve(now);
      const timeoutMs = (Number(settings.humanCheckTimeoutSeconds) || 20) * 1000;
      return new Promise(resolve => {
        const timer = setTimeout(() => { tokenWaiters = tokenWaiters.filter(w => w !== done); resolve(token()); }, timeoutMs);
        const done = value => { clearTimeout(timer); resolve(value); };
        tokenWaiters.push(done);
      });
    };
    const freshToken = () => {
      if (ready()) window.turnstile.reset(widget);
      return waitForToken();
    };
    const post = (message, humanToken) => fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        kind: form.kind.value,
        source: "web",
        appVersion: window.GAMERSITO_RELEASE.version,
        language: current,
        website: form.website.value,
        turnstileToken: humanToken,
      }),
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (remaining() > 0) { show("fb.cooldown", "err", remaining()); return; }
      const message = form.message.value.trim();
      if (message.length < 3) { show("fb.short", "err"); form.message.focus(); return; }
      button.disabled = true;
      button.classList.add("busy");
      button.setAttribute("aria-busy", "true");
      show(settings.turnstileSiteKey ? "fb.human" : "fb.sending");
      try {
        let humanToken = await waitForToken();
        if (settings.turnstileSiteKey && !humanToken) { show("fb.blocked", "err"); return; }
        show("fb.sending");
        let response = await post(message, humanToken);
        if (response.status === 403 && settings.turnstileSiteKey) {
          // Tokens are single-use and expire: get a new one and try once more.
          humanToken = await freshToken();
          if (humanToken) response = await post(message, humanToken);
        }
        if (response.ok) {
          form.reset();
          startCooldown();
          show("fb.cooldown", "ok", remaining());
          return;
        }
        const body = await response.json().catch(() => ({}));
        if (response.status === 429) show(body.error === "daily_limit" ? "fb.daily" : "fb.busy", "err");
        else if (response.status === 403) show("fb.blocked", "err");
        else if (response.status === 400) show("fb.short", "err");
        else show("fb.error", "err");
      } catch {
        show("fb.error", "err");
      } finally {
        if (widget !== null && widget !== "loading" && window.turnstile) window.turnstile.reset(widget);
        button.classList.remove("busy");
        button.removeAttribute("aria-busy");
        tick();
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
