(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  const $ = (id) => document.getElementById(id);

  const state = {
    lang: localStorage.getItem("portfolio.lang") || "es",
    surface: localStorage.getItem("portfolio.surface") || "dark",
    filter: "all",
    videoId: "dotnotch",
    speed: 1,
    lbIdx: 0,
  };

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2400);
  }

  function applySurface(surface) {
    state.surface = surface === "light" ? "light" : "dark";
    localStorage.setItem("portfolio.surface", state.surface);
    document.documentElement.setAttribute("data-surface", state.surface);
    const dict = DATA.i18n[state.lang] || DATA.i18n.es;
    const btn = $("btn-theme");
    btn.setAttribute("aria-pressed", state.surface === "dark" ? "true" : "false");
    $("theme-label").textContent = state.surface === "dark" ? dict.themeDark : dict.themeLight;
  }

  function applyLang(lang) {
    state.lang = lang === "en" ? "en" : "es";
    localStorage.setItem("portfolio.lang", state.lang);
    document.documentElement.lang = state.lang;
    $("btn-lang").textContent = state.lang.toUpperCase();
    const dict = DATA.i18n[state.lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    $("theme-label").textContent = state.surface === "dark" ? dict.themeDark : dict.themeLight;
    updateVideoUI();
    renderFilters();
    renderProjects();
    renderWorkflow();
  }

  function tickClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    $("nav-clock").textContent = `${hh}:${mm}`;
  }

  /* ---------- Native HTML5 MP4 Video Player ---------- */
  function getCurrentVideo() {
    return DATA.videos.find((v) => v.id === state.videoId) || DATA.videos[0];
  }

  function updateVideoUI() {
    const v = getCurrentVideo();
    const vid = $("demo-video");
    const dict = DATA.i18n[state.lang];
    $("video-status").textContent = state.lang === "en" ? v.enStatus : v.esStatus;
    $("btn-vid-play").textContent = vid.paused ? dict.btnPlay : dict.btnPause;
  }

  function renderVideoTabs() {
    $("reel-tabs").innerHTML = DATA.videos
      .map(
        (v) =>
          `<button type="button" role="tab" aria-selected="${v.id === state.videoId}" class="rtab${v.id === state.videoId ? " is-active" : ""}" data-video-id="${v.id}">${v.name}</button>`
      )
      .join("");
  }

  function selectVideo(id) {
    state.videoId = id;
    const v = getCurrentVideo();
    const vid = $("demo-video");

    $("reel-repo-link").href = v.repo;
    if (v.poster) vid.setAttribute("poster", v.poster);
    else vid.removeAttribute("poster");

    vid.src = v.src;
    vid.playbackRate = state.speed;
    vid.load();
    vid.play().catch(() => {});

    renderVideoTabs();
    updateVideoUI();
  }

  /* ---------- Gallery, Projects, Workflow, Stack ---------- */
  function renderGallery() {
    $("gallery-grid").innerHTML = DATA.gallery
      .map(
        (g, idx) =>
          `<button type="button" class="shot-card" data-lb-idx="${idx}">` +
            `<div class="shot-thumb-wrap"><img class="shot-thumb" src="${g.src}" alt="${g.title}" loading="lazy" /></div>` +
            `<div class="shot-meta"><strong>${g.title}</strong><span>${g.tag}</span></div>` +
          `</button>`
      )
      .join("");
  }

  function renderFilters() {
    const dict = DATA.i18n[state.lang];
    const defs = [
      { id: "all", label: dict.filterAll },
      { id: "tauri", label: dict.filterTauri },
      { id: "dotnet", label: dict.filterDotnet },
      { id: "web", label: dict.filterWeb },
    ];
    $("project-filters").innerHTML = defs
      .map(
        (f) =>
          `<button type="button" class="fpill${state.filter === f.id ? " is-active" : ""}" aria-pressed="${state.filter === f.id}" data-filter="${f.id}">${f.label}</button>`
      )
      .join("");
  }

  function renderProjects() {
    const dict = DATA.i18n[state.lang];
    const list = state.filter === "all" ? DATA.projects : DATA.projects.filter((p) => p.category === state.filter);

    $("projects-grid").innerHTML = list
      .map((p, idx) => {
        let dots = "";
        for (let i = 0; i < 8; i++) dots += `<span class="${i < p.dots ? "on" : ""}"></span>`;
        const desc = state.lang === "en" ? p.en : p.es;
        const starText = p.stars > 0 ? `★ ${p.stars}` : "Open source";
        const isLead = state.filter === "all" && idx === 0 && p.featured;

        const mediaHtml = isLead
          ? `<div class="proj-media"><img src="${p.image}" alt="Captura de ${p.name}" loading="lazy" /></div>`
          : "";

        const actionBtn = p.videoId
          ? `<button type="button" class="ctrl-btn" data-watch-video="${p.videoId}">${dict.btnWatch}</button>`
          : `<button type="button" class="ctrl-btn" data-lb-idx="${p.galleryIdx || 0}">${dict.btnShot}</button>`;

        return (
          `<article class="proj-card${isLead ? " is-featured" : ""}">` +
            mediaHtml +
            `<div class="proj-body">` +
              `<div class="proj-top">` +
                `<span>${p.version}</span>` +
                `<span>${starText}</span>` +
              `</div>` +
              `<h3>${p.name}</h3>` +
              `<p>${desc}</p>` +
              `<div class="proj-tags">${p.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}</div>` +
              `<div class="proj-footer">` +
                `<div class="dot-meter" aria-hidden="true">${dots}</div>` +
                `<div class="proj-links">` +
                  actionBtn +
                  `<a href="${p.repo}" target="_blank" rel="noopener" class="ctrl-btn">${dict.btnRepo}</a>` +
                `</div>` +
              `</div>` +
            `</div>` +
          `</article>`
        );
      })
      .join("");
  }

  function renderWorkflow() {
    const isEn = state.lang === "en";
    $("workflow-grid").innerHTML = DATA.workflow
      .map(
        (w) =>
          `<li class="wf-item">` +
            `<span class="wf-num" aria-hidden="true">${w.num}</span>` +
            `<h3>${isEn ? w.enTitle : w.esTitle}</h3>` +
            `<p>${isEn ? w.enBody : w.esBody}</p>` +
          `</li>`
      )
      .join("");

    $("workflow-notes").innerHTML = DATA.engineeringNotes
      .map(
        (n) =>
          `<article class="note-card">` +
            `<span class="note-label">${n.label}</span>` +
            `<strong>${isEn ? n.enTitle : n.esTitle}</strong>` +
            `<p>${isEn ? n.enBody : n.esBody}</p>` +
          `</article>`
      )
      .join("");
  }

  function renderStack() {
    $("stack-grid").innerHTML = DATA.stack
      .map((col) => {
        const rows = col.items
          .map((it) => {
            let dots = "";
            for (let i = 0; i < 8; i++) dots += `<span class="${i < it.dots ? "on" : ""}"></span>`;
            return `<div class="stack-row"><span>${it.label}</span><div class="dot-meter" aria-hidden="true">${dots}</div></div>`;
          })
          .join("");
        return (
          `<div class="stack-col">` +
            `<h3 class="stack-title">${col.title}</h3>` +
            rows +
          `</div>`
        );
      })
      .join("");
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(idx) {
    state.lbIdx = (idx + DATA.gallery.length) % DATA.gallery.length;
    const item = DATA.gallery[state.lbIdx];
    $("lb-img").src = item.src;
    $("lb-img").alt = item.title;
    $("lb-caption").textContent = `${item.title} (${item.tag})`;
    const dlg = $("lightbox");
    if (!dlg.open) dlg.showModal();
  }

  async function syncGitHub() {
    $("btn-sync-gh").textContent = "Sincronizando…";
    try {
      const [uRes, rRes] = await Promise.all([
        fetch(`https://api.github.com/users/${DATA.username}`),
        fetch(`https://api.github.com/users/${DATA.username}/repos?per_page=100`),
      ]);
      if (!uRes.ok || !rRes.ok) throw new Error("API");
      const user = await uRes.json();
      const repos = await rRes.json();
      let stars = 0;
      const map = {};
      repos.forEach((r) => {
        const s = Number(r.stargazers_count) || 0;
        stars += s;
        map[r.name] = s;
      });
      $("stat-repos").textContent = String(user.public_repos || 25);
      $("stat-stars").textContent = String(stars);
      $("stat-sync-note").textContent = "Sincronizado con api.github.com";
      DATA.projects.forEach((p) => { if (map[p.slug] != null) p.stars = map[p.slug]; });
      renderProjects();
      showToast("Datos sincronizados desde GitHub");
    } catch (_) {
      showToast("No se pudo conectar con GitHub");
    } finally {
      $("btn-sync-gh").textContent = DATA.i18n[state.lang].btnSync;
    }
  }

  function bindEvents() {
    $("btn-theme").addEventListener("click", () => applySurface(state.surface === "dark" ? "light" : "dark"));
    $("btn-lang").addEventListener("click", () => applyLang(state.lang === "es" ? "en" : "es"));
    $("btn-sync-gh").addEventListener("click", syncGitHub);

    const vid = $("demo-video");
    $("btn-vid-play").addEventListener("click", () => {
      if (vid.paused) vid.play().catch(() => {});
      else vid.pause();
    });
    vid.addEventListener("play", updateVideoUI);
    vid.addEventListener("pause", updateVideoUI);

    $("btn-vid-speed").addEventListener("click", () => {
      state.speed = state.speed === 1 ? 1.5 : 1;
      vid.playbackRate = state.speed;
      $("btn-vid-speed").textContent = `${state.speed}×`;
    });

    $("lb-prev").addEventListener("click", () => openLightbox(state.lbIdx - 1));
    $("lb-next").addEventListener("click", () => openLightbox(state.lbIdx + 1));
    $("lb-close").addEventListener("click", () => $("lightbox").close());
    $("lightbox").addEventListener("click", (e) => { if (e.target === $("lightbox")) $("lightbox").close(); });
    $("lightbox").addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") openLightbox(state.lbIdx - 1);
      if (e.key === "ArrowRight") openLightbox(state.lbIdx + 1);
    });

    $("btn-copy-email").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DATA.email);
        showToast(`Copiado: ${DATA.email}`);
      } catch (_) {
        showToast(DATA.email);
      }
    });

    document.addEventListener("click", (e) => {
      const vtab = e.target.closest("[data-video-id]");
      if (vtab) { selectVideo(vtab.dataset.videoId); return; }

      const fpill = e.target.closest("[data-filter]");
      if (fpill) { state.filter = fpill.dataset.filter; renderFilters(); renderProjects(); return; }

      const watch = e.target.closest("[data-watch-video]");
      if (watch) {
        selectVideo(watch.dataset.watchVideo);
        $("reels").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const shot = e.target.closest("[data-lb-idx]");
      if (shot) { openLightbox(Number(shot.dataset.lbIdx)); }
    });
  }

  function init() {
    applySurface(state.surface);
    applyLang(state.lang);
    tickClock();
    setInterval(tickClock, 1000);
    renderGallery();
    renderStack();
    selectVideo("dotnotch");
    bindEvents();
  }

  init();
})();
