(function () {
  "use strict";

  const tauri = window.__TAURI__ || null;
  const invoke = tauri && tauri.core ? tauri.core.invoke : null;
  const $ = (id) => document.getElementById(id);

  const WALLPAPERS = [
    { id: "os5-sage.png", name: "OS 5 Sage", accent: "#18A96B", isDark: false },
    { id: "carbon-red.png", name: "Carbon Red", accent: "#D71921", isDark: true },
    { id: "cobalt-dusk.png", name: "Cobalt Dusk", accent: "#3B82F6", isDark: true },
    { id: "amber-sand.png", name: "Amber Sand", accent: "#D97706", isDark: false },
    { id: "monochrome-dot.png", name: "Mono Dot", accent: "#18181B", isDark: false }
  ];

  const DEMO_NEWS = {
    newsroom: [
      { title: "Nothing OS 5.0: Geist, vidrio translúcido y color adaptativo", meta: "Newsroom · 2h · 48 resp.", url: "https://nothing.community/d/61730-nothing-os-50-new-features-explained" },
      { title: "Nuevo evento de la comunidad este fin de semana", meta: "Newsroom · 20h · 12 resp.", url: "https://nothing.community" },
      { title: "Resultados de la votación de la comunidad", meta: "Newsroom · 7d · 91 resp.", url: "https://nothing.community" }
    ],
    portada: [
      { title: "¿Cómo personalizo los Glyphs por contacto?", meta: "Help · 1h · 3 resp.", url: "https://nothing.community" },
      { title: "Changelog de la app de auriculares", meta: "Updates · 5h · 7 resp.", url: "https://nothing.community" },
      { title: "Review tras un mes de uso diario", meta: "Community · 30h · 64 resp.", url: "https://nothing.community" }
    ],
    populares: [
      { title: "Fondos de pantalla adaptativos para Nothing OS 5.0", meta: "Community · 2d · 120 resp.", url: "https://nothing.community" },
      { title: "Review tras un mes de uso diario", meta: "Community · 30h · 64 resp.", url: "https://nothing.community" },
      { title: "Consejos de batería tras actualizar", meta: "Help · 3d · 35 resp.", url: "https://nothing.community" }
    ]
  };

  const state = {
    mode: "compact", // compact | cal | perf | news | wall
    feed: "newsroom",
    newsItems: DEMO_NEWS.newsroom.slice(),
    tickerIdx: 0,
    activeWall: localStorage.getItem("dotnotch.wall") || "os5-sage.png",
    pinnedTop: localStorage.getItem("dotnotch.pinnedTop") === "true",
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth()
  };

  function escapeHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#D71921").replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) || 215;
    const g = parseInt(clean.slice(2, 4), 16) || 25;
    const b = parseInt(clean.slice(4, 6), 16) || 33;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function applyAdaptiveTheme(accentHex, isDark, wallFile) {
    const root = document.documentElement;
    root.setAttribute("data-surface", isDark ? "dark" : "light");
    root.style.setProperty("--accent", accentHex);
    root.style.setProperty("--accent-soft", hexToRgba(accentHex, isDark ? 0.22 : 0.16));
    if (wallFile) {
      state.activeWall = wallFile;
      localStorage.setItem("dotnotch.wall", wallFile);
      if (!invoke) {
        document.body.style.backgroundImage = `url("wallpapers/${wallFile}")`;
      }
    }
    renderWallpapers();
  }

  /* ---------- Mode & Smooth Downward Expansion ---------- */
  let shrinkTimer = null;

  async function setMode(next) {
    if (shrinkTimer) {
      clearTimeout(shrinkTimer);
      shrinkTimer = null;
    }

    const wasCompact = state.mode === "compact";
    state.mode = next;
    const isCompact = next === "compact";
    const shell = $("drawer-shell");

    const drawers = { cal: $("drawer-cal"), perf: $("drawer-perf"), news: $("drawer-news"), wall: $("drawer-wall") };
    const buttons = { cal: $("seg-clock"), perf: $("seg-perf"), news: $("seg-news"), wall: $("seg-wall") };

    Object.keys(buttons).forEach((k) => {
      buttons[k].classList.toggle("is-active", next === k);
    });

    const heights = {
      compact: 74,
      cal: 334,
      perf: 234,
      news: 344,
      wall: 256
    };

    if (isCompact) {
      shell.classList.remove("is-open");
      $("notch").classList.add("is-compact");
      shrinkTimer = setTimeout(() => {
        Object.keys(drawers).forEach((k) => { drawers[k].hidden = true; });
        if (invoke) invoke("set_notch_size", { height: heights.compact }).catch(() => {});
      }, 300);
      return;
    }

    // Mostrar el drawer solicitado y asegurar el alto de ventana ANTES de lanzar la animación
    Object.keys(drawers).forEach((k) => { drawers[k].hidden = next !== k; });
    $("notch").classList.remove("is-compact");

    if (invoke) {
      try {
        await invoke("set_notch_size", { height: heights[next] || 320 });
      } catch (_) {}
    }

    if (wasCompact) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (state.mode === next) shell.classList.add("is-open");
        });
      });
    } else {
      shell.classList.add("is-open");
    }
  }

  /* ---------- Clock & Calendar ---------- */
  function tickClock() {
    const now = new Date();
    $("clk-h").textContent = String(now.getHours()).padStart(2, "0");
    $("clk-m").textContent = String(now.getMinutes()).padStart(2, "0");
  }

  function renderCalendar() {
    const today = new Date();
    const months = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
    const dows = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

    $("cal-dow").textContent = dows[today.getDay()];
    $("cal-big-day").textContent = String(today.getDate()).padStart(2, "0");
    $("cal-today-sub").textContent = months[today.getMonth()].slice(0, 3).toUpperCase() + " " + today.getFullYear();
    $("cal-title").textContent = months[state.calMonth] + " " + state.calYear;

    const startOffset = (new Date(state.calYear, state.calMonth, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const prevDays = new Date(state.calYear, state.calMonth, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) cells.push(`<span class="cal-day is-muted">${prevDays - i}</span>`);
    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = state.calYear === today.getFullYear() && state.calMonth === today.getMonth() && d === today.getDate();
      cells.push(`<span class="cal-day${isToday ? " is-today" : ""}">${d}</span>`);
    }
    const rem = (7 - (cells.length % 7)) % 7;
    for (let n = 1; n <= rem; n++) cells.push(`<span class="cal-day is-muted">${n}</span>`);
    $("cal-days").innerHTML = cells.join("");
  }

  /* ---------- Performance Telemetry ---------- */
  function renderDotMeter(elId, pct, isAccent) {
    const el = $(elId);
    if (!el) return;
    const lit = Math.round((Math.max(0, Math.min(100, pct || 0)) / 100) * 8);
    const cls = isAccent ? "on-accent" : "on";
    let html = "";
    for (let i = 0; i < 8; i++) html += `<span class="${i < lit ? cls : ""}"></span>`;
    el.innerHTML = html;
  }

  async function refreshStats() {
    let s;
    if (invoke) {
      try {
        s = await invoke("get_system_stats");
      } catch (_) {
        return;
      }
    } else {
      s = {
        cpuPercent: 22 + Math.floor(Math.random() * 14),
        cpuCores: 8,
        cpuFreqGhz: 3.9,
        ramPercent: 56,
        ramUsedGb: 9.0,
        ramTotalGb: 16.0,
        gpuPercent: 31 + Math.floor(Math.random() * 12),
        cpuTempC: 53 + Math.floor(Math.random() * 4)
      };
    }

    $("mini-cpu").textContent = s.cpuPercent + "%";
    $("mini-gpu").textContent = s.gpuPercent != null ? s.gpuPercent + "%" : "N/D";
    $("mini-ram").textContent = s.ramPercent + "%";
    $("mini-temp").textContent = s.cpuTempC != null ? s.cpuTempC + "°C" : "--°C";

    $("d-cpu").textContent = s.cpuPercent + "%";
    $("s-cpu").textContent = `${s.cpuFreqGhz.toFixed(1)} GHz · ${s.cpuCores}C`;
    renderDotMeter("m-cpu", s.cpuPercent, false);

    $("d-gpu").textContent = s.gpuPercent != null ? s.gpuPercent + "%" : "N/D";
    $("s-gpu").textContent = s.gpuPercent != null ? "GPU activa" : "Sin sensor NVML";
    renderDotMeter("m-gpu", s.gpuPercent || 0, false);

    $("d-ram").textContent = s.ramPercent + "%";
    $("s-ram").textContent = `${s.ramUsedGb.toFixed(1)} / ${s.ramTotalGb.toFixed(0)} GB`;
    renderDotMeter("m-ram", s.ramPercent, false);

    $("d-temp").textContent = s.cpuTempC != null ? s.cpuTempC + "°C" : "N/D";
    $("s-temp").textContent = s.cpuTempC != null ? (s.cpuTempC > 75 ? "Alta" : "Óptima") : "Requiere sensor WMI";
    renderDotMeter("m-temp", s.cpuTempC || 0, true);
  }

  /* ---------- Nothing Community Newsroom ---------- */
  const NEWS_CACHE_KEY = "dotnotch.newsCache.v1";
  const NEWS_STALE_MS = 3 * 60 * 1000;
  const feedCache = { newsroom: null, portada: null, populares: null };
  const feedUpdatedAt = { newsroom: 0, portada: 0, populares: 0 };
  const inFlightFeeds = new Map();
  let newsRequestId = 0;

  function restoreNewsCache() {
    try {
      const raw = localStorage.getItem(NEWS_CACHE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      ["newsroom", "portada", "populares"].forEach((k) => {
        if (saved && Array.isArray(saved[k]?.items) && saved[k].items.length > 0) {
          feedCache[k] = saved[k].items;
          feedUpdatedAt[k] = Number(saved[k].updatedAt) || 0;
        }
      });
    } catch (_) {}
  }

  function persistNewsCache() {
    try {
      const payload = {};
      ["newsroom", "portada", "populares"].forEach((k) => {
        if (feedCache[k]) {
          payload[k] = { items: feedCache[k], updatedAt: feedUpdatedAt[k] };
        }
      });
      localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function parseFlarum(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const included = parsed.included || [];
    const tagMap = new Map();
    included.forEach((inc) => {
      if (inc.type === "tags") tagMap.set(inc.id, inc.attributes && inc.attributes.name);
    });
    return (parsed.data || []).map((d) => {
      const attrs = d.attributes || {};
      const tagRel = d.relationships && d.relationships.tags && d.relationships.tags.data && d.relationships.tags.data[0];
      const tagName = (tagRel && tagMap.get(tagRel.id)) || "Community";
      return {
        title: attrs.title || "Discusión",
        meta: `${tagName} · ${attrs.commentCount || 0} resp.`,
        url: `https://nothing.community/d/${d.id}-${attrs.slug || ""}`
      };
    });
  }

  function getFeedParams(feedKey) {
    if (feedKey === "newsroom") return { tag: "newsroom", sort: "-createdAt", limit: 6 };
    if (feedKey === "portada") return { tag: null, sort: "-lastPostedAt", limit: 6 };
    return { tag: null, sort: "-commentCount", limit: 6 };
  }

  function setNewsLoading(loading, softRefresh) {
    const btn = $("btn-news-refresh");
    const list = $("news-list");
    if (btn) btn.classList.toggle("is-spinning", Boolean(loading));
    if (list) {
      list.setAttribute("aria-busy", loading ? "true" : "false");
      list.classList.toggle("is-refreshing", Boolean(loading && softRefresh));
    }
  }

  function renderNewsSkeleton() {
    $("news-list").innerHTML = [1, 2, 3]
      .map(
        () =>
          `<div class="news-row news-skeleton" aria-hidden="true">` +
            `<div class="sk-body"><span class="sk-line sk-title"></span><span class="sk-line sk-meta"></span></div>` +
          `</div>`
      )
      .join("");
  }

  function applyNewsItems(items) {
    state.newsItems = items;
    state.tickerIdx = 0;
    if (state.newsItems[0]) $("news-ticker").textContent = state.newsItems[0].title;
    renderNewsList();
  }

  function fetchFeed(feedKey) {
    if (!invoke) {
      const items = (DEMO_NEWS[feedKey] || DEMO_NEWS.newsroom).slice();
      feedCache[feedKey] = items;
      feedUpdatedAt[feedKey] = Date.now();
      return Promise.resolve(items);
    }

    if (inFlightFeeds.has(feedKey)) return inFlightFeeds.get(feedKey);

    const promise = invoke("fetch_news", getFeedParams(feedKey))
      .then((raw) => {
        const parsed = parseFlarum(raw);
        if (parsed.length > 0) {
          feedCache[feedKey] = parsed;
          feedUpdatedAt[feedKey] = Date.now();
          persistNewsCache();
        }
        return parsed;
      })
      .finally(() => {
        inFlightFeeds.delete(feedKey);
      });

    inFlightFeeds.set(feedKey, promise);
    return promise;
  }

  async function loadNews(feedKey, opts) {
    const force = Boolean(opts && opts.force);
    state.feed = feedKey;
    document.querySelectorAll("[data-feed]").forEach((b) => b.classList.toggle("is-active", b.dataset.feed === feedKey));

    const reqId = ++newsRequestId;
    const cached = feedCache[feedKey];
    const isStale = !cached || Date.now() - (feedUpdatedAt[feedKey] || 0) > NEWS_STALE_MS;

    // Respuesta instantánea (0 ms) si ya tenemos caché para esta pestaña
    if (cached && cached.length > 0 && !force) {
      applyNewsItems(cached);
      if (!isStale) {
        setNewsLoading(false, false);
        return;
      }
      // Refresco silencioso en segundo plano (stale-while-revalidate)
      setNewsLoading(true, false);
      try {
        const fresh = await fetchFeed(feedKey);
        if (reqId === newsRequestId && fresh && fresh.length > 0) {
          applyNewsItems(fresh);
        }
      } catch (_) {
        // Mantenemos los datos cacheados sin molestar al usuario
      } finally {
        if (reqId === newsRequestId) setNewsLoading(false, false);
      }
      return;
    }

    // Sin caché aún o recarga manual: feedback inmediato
    const hasExisting = Boolean(cached && cached.length > 0);
    setNewsLoading(true, hasExisting);
    if (!hasExisting) {
      renderNewsSkeleton();
    }

    try {
      const fresh = await fetchFeed(feedKey);
      if (reqId !== newsRequestId) return;
      if (fresh && fresh.length > 0) {
        applyNewsItems(fresh);
      } else if (hasExisting) {
        applyNewsItems(cached);
      } else {
        applyNewsItems(DEMO_NEWS[feedKey] || DEMO_NEWS.newsroom);
      }
    } catch (_) {
      if (reqId !== newsRequestId) return;
      applyNewsItems(hasExisting ? cached : DEMO_NEWS[feedKey] || DEMO_NEWS.newsroom);
    } finally {
      if (reqId === newsRequestId) setNewsLoading(false, false);
    }
  }

  function prefetchOtherFeeds() {
    ["portada", "populares"].forEach((k) => {
      const isStale = !feedCache[k] || Date.now() - (feedUpdatedAt[k] || 0) > NEWS_STALE_MS;
      if (isStale) fetchFeed(k).catch(() => {});
    });
  }

  function renderNewsList() {
    $("news-list").innerHTML = state.newsItems
      .map(
        (item) =>
          `<button type="button" class="news-row" data-open-url="${escapeHtml(item.url)}">` +
            `<div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.meta)}</span></div>` +
            `<span>↗</span>` +
          `</button>`
      )
      .join("");
  }

  /* ---------- Wallpapers & Adaptive Colour ---------- */
  function renderWallpapers() {
    $("wall-grid").innerHTML = WALLPAPERS.map(
      (w) =>
        `<button type="button" class="wall-card${state.activeWall === w.id ? " is-active" : ""}" data-wall-id="${w.id}">` +
          `<img class="wall-thumb" src="wallpapers/${w.id}" alt="${escapeHtml(w.name)}" />` +
          `<span class="wall-label"><span class="wall-swatch" style="background:${w.accent}"></span>${escapeHtml(w.name)}</span>` +
        `</button>`
    ).join("");
  }

  async function selectWallpaper(wallId) {
    const preset = WALLPAPERS.find((w) => w.id === wallId);
    if (!preset) return;
    applyAdaptiveTheme(preset.accent, preset.isDark, preset.id);
    if (invoke) {
      $("wall-status").textContent = "Aplicando fondo de pantalla en Windows…";
      try {
        await invoke("apply_wallpaper", { filename: preset.id });
        $("wall-status").textContent = `Fondo “${preset.name}” aplicado en Windows.`;
      } catch (err) {
        $("wall-status").textContent = String(err);
      }
    } else {
      $("wall-status").textContent = `Vista previa adaptada a “${preset.name}”.`;
    }
  }

  async function syncCurrentWallpaper() {
    if (!invoke) {
      $("wall-status").textContent = "En la app Windows lee tu fondo actual del escritorio automáticamente.";
      return;
    }
    $("wall-status").textContent = "Analizando color dominante del fondo actual…";
    try {
      const theme = await invoke("detect_current_wallpaper_theme");
      applyAdaptiveTheme(theme.accentHex, theme.isDark, null);
      $("wall-status").textContent = `Color adaptativo aplicado (${theme.accentHex}).`;
    } catch (err) {
      $("wall-status").textContent = String(err);
    }
  }

  function applyPinnedState(pinned, syncBackend) {
    state.pinnedTop = Boolean(pinned);
    localStorage.setItem("dotnotch.pinnedTop", String(state.pinnedTop));

    const bar = $("notch-bar");
    const btn = $("seg-pin");
    if (bar) {
      if (state.pinnedTop) bar.removeAttribute("data-tauri-drag-region");
      else bar.setAttribute("data-tauri-drag-region", "");
    }
    if (btn) {
      btn.classList.toggle("is-active", state.pinnedTop);
      btn.setAttribute("aria-pressed", state.pinnedTop ? "true" : "false");
      btn.title = state.pinnedTop
        ? "Fijo en el centro superior (clic para desbloquear)"
        : "Fijar en el centro superior";
    }
    if (syncBackend && invoke) {
      invoke("set_pinned_top", { pinned: state.pinnedTop }).catch(() => {});
    }
  }

  /* ---------- Events & Init ---------- */
  function bindEvents() {
    $("seg-clock").addEventListener("click", () => setMode(state.mode === "cal" ? "compact" : "cal"));
    $("seg-news").addEventListener("click", () => setMode(state.mode === "news" ? "compact" : "news"));
    $("seg-perf").addEventListener("click", () => setMode(state.mode === "perf" ? "compact" : "perf"));
    $("seg-wall").addEventListener("click", () => setMode(state.mode === "wall" ? "compact" : "wall"));
    $("seg-pin").addEventListener("click", () => applyPinnedState(!state.pinnedTop, true));

    $("cal-prev").addEventListener("click", () => { state.calMonth -= 1; if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; } renderCalendar(); });
    $("cal-next").addEventListener("click", () => { state.calMonth += 1; if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; } renderCalendar(); });
    $("cal-today").addEventListener("click", () => { const t = new Date(); state.calYear = t.getFullYear(); state.calMonth = t.getMonth(); renderCalendar(); });

    document.querySelectorAll("[data-feed]").forEach((b) => b.addEventListener("click", () => loadNews(b.dataset.feed)));
    $("btn-news-refresh").addEventListener("click", () => loadNews(state.feed, { force: true }));
    $("btn-sync-wall").addEventListener("click", syncCurrentWallpaper);

    document.addEventListener("click", (e) => {
      const wallBtn = e.target.closest("[data-wall-id]");
      if (wallBtn) {
        selectWallpaper(wallBtn.getAttribute("data-wall-id"));
        return;
      }
      const urlBtn = e.target.closest("[data-open-url]");
      if (urlBtn) {
        const url = urlBtn.getAttribute("data-open-url");
        if (invoke) invoke("open_url", { url }).catch(() => {});
        else window.open(url, "_blank", "noopener");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.mode !== "compact") setMode("compact");
    });
  }

  async function init() {
    if (!invoke) document.body.classList.add("is-browser-preview");

    const savedPreset = WALLPAPERS.find((w) => w.id === state.activeWall) || WALLPAPERS[0];
    applyAdaptiveTheme(savedPreset.accent, savedPreset.isDark, savedPreset.id);

    restoreNewsCache();
    bindEvents();
    applyPinnedState(state.pinnedTop, true);
    if (tauri && tauri.event && typeof tauri.event.listen === "function") {
      tauri.event.listen("pin-changed", (ev) => applyPinnedState(Boolean(ev.payload), false));
    }
    tickClock();
    renderCalendar();
    renderWallpapers();
    refreshStats();
    loadNews("newsroom");
    prefetchOtherFeeds();

    setInterval(tickClock, 1000);
    setInterval(refreshStats, 2000);
    setInterval(() => {
      if (state.newsItems.length > 1) {
        state.tickerIdx = (state.tickerIdx + 1) % state.newsItems.length;
        $("news-ticker").textContent = state.newsItems[state.tickerIdx].title;
      }
    }, 6000);
  }

  init();
})();
