(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  const ENGINE = window.REEL_ENGINE;
  const $ = (id) => document.getElementById(id);

  const state = {
    lang: localStorage.getItem("portfolio.lang") || "es",
    preset: localStorage.getItem("portfolio.preset") || "carbon",
    filter: "all",
    reelId: "dotnotch",
    playing: true,
    speed: 1,
    time: 0,
    lbIdx: 0,
    recording: false,
  };

  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2400);
  }

  function applyPreset(key) {
    const p = DATA.presets[key] || DATA.presets.carbon;
    state.preset = key;
    localStorage.setItem("portfolio.preset", key);
    document.documentElement.setAttribute("data-surface", p.surface);
    document.documentElement.style.setProperty("--accent", p.accent);
    document.documentElement.style.setProperty("--accent-soft", p.soft);
    document.querySelectorAll(".swatch").forEach((b) => b.classList.toggle("is-active", b.dataset.preset === key));
  }

  function applyLang(lang) {
    state.lang = lang;
    localStorage.setItem("portfolio.lang", lang);
    document.documentElement.lang = lang;
    $("btn-lang").textContent = lang.toUpperCase();
    const dict = DATA.i18n[lang] || DATA.i18n.es;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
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

  function hydrateDotMeters() {
    document.querySelectorAll(".dot-meter[data-dots]").forEach((el) => {
      const lit = Number(el.getAttribute("data-dots")) || 0;
      let html = "";
      for (let i = 0; i < 8; i++) html += `<span class="${i < lit ? "on" : ""}"></span>`;
      el.innerHTML = html;
    });
  }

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
      .map((f) => `<button type="button" class="fpill${state.filter === f.id ? " is-active" : ""}" data-filter="${f.id}">${f.label}</button>`)
      .join("");
  }

  function renderProjects() {
    const dict = DATA.i18n[state.lang];
    const list = state.filter === "all" ? DATA.projects : DATA.projects.filter((p) => p.category === state.filter);

    $("projects-grid").innerHTML = list
      .map((p) => {
        let dots = "";
        for (let i = 0; i < 8; i++) dots += `<span class="${i < p.dots ? "on" : ""}"></span>`;
        const desc = state.lang === "en" ? p.en : p.es;
        const starText = p.stars > 0 ? `★ ${p.stars}` : "OPEN SOURCE";
        return (
          `<article class="proj-card">` +
            `<div>` +
              `<div class="proj-top">` +
                `<span class="proj-badge"><span class="accent-dot" style="background:${p.accent}"></span> ${p.badge}</span>` +
                `<span class="proj-badge">${starText}</span>` +
              `</div>` +
              `<h3>${p.name}</h3>` +
              `<p>${desc}</p>` +
            `</div>` +
            `<div class="proj-tags">${p.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}</div>` +
            `<div class="proj-footer">` +
              `<div class="dot-meter">${dots}</div>` +
              `<div class="proj-links">` +
                `<button type="button" class="ctrl-btn" data-watch-reel="${p.reelId}">${dict.btnWatch}</button>` +
                `<a href="${p.repo}" target="_blank" rel="noopener" class="ctrl-btn">${dict.btnRepo}</a>` +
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
          `<article class="wf-card">` +
            `<span class="wf-step">${w.step}</span>` +
            `<h3>${isEn ? w.enTitle : w.esTitle}</h3>` +
            `<p>${isEn ? w.enBody : w.esBody}</p>` +
            `<div class="proj-tags">${w.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}</div>` +
          `</article>`
      )
      .join("");

    $("workflow-notes").innerHTML = DATA.engineeringNotes
      .map(
        (n) =>
          `<article class="note-card">` +
            `<span class="eyebrow"><span class="accent-dot"></span> ${n.badge}</span>` +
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
            for (let i = 0; i < 8; i++) {
              dots += `<span class="${i < it.dots ? "on" : ""}" style="${i < it.dots ? `background:${col.accent}` : ""}"></span>`;
            }
            return `<div class="stack-row"><span>${it.label}</span><div class="dot-meter">${dots}</div></div>`;
          })
          .join("");
        return (
          `<div class="bento-card stack-col">` +
            `<span class="eyebrow"><span class="accent-dot" style="background:${col.accent}"></span> ${col.title}</span>` +
            rows +
          `</div>`
        );
      })
      .join("");
  }

  /* ---------- Video Reel Controller ---------- */
  function getCurrentReel() {
    return ENGINE.reels.find((r) => r.id === state.reelId) || ENGINE.reels[0];
  }

  function renderReelTabs() {
    $("reel-tabs").innerHTML = ENGINE.reels
      .map((r) => `<button type="button" class="rtab${r.id === state.reelId ? " is-active" : ""}" data-reel="${r.id}">${r.name}</button>`)
      .join("");
  }

  function renderReelChapters() {
    const reel = getCurrentReel();
    $("reel-repo-link").href = reel.repo;
    $("reel-badge").textContent = `${reel.name.toUpperCase()} · REEL 60FPS`;
    $("reel-chapters").innerHTML = reel.chapters
      .map((c, i) => `<button type="button" class="chap-pill" data-chap-at="${c.at}" data-chap-idx="${i}">${c.label}</button>`)
      .join("");
  }

  function selectReel(id) {
    state.reelId = id;
    state.time = 0;
    state.playing = true;
    $("reel-play").textContent = "⏸";
    renderReelTabs();
    renderReelChapters();
  }

  function fmtTime(sec) {
    const s = Math.floor(sec);
    return `00:${String(s).padStart(2, "0")}`;
  }

  function startReelLoop() {
    const canvas = $("reel-canvas");
    const ctx = canvas.getContext("2d");
    let last = performance.now();

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const reel = getCurrentReel();

      if (state.playing) {
        state.time = (state.time + dt * state.speed) % reel.duration;
      }

      ENGINE.renderFrame(ctx, reel.id, state.time);

      $("reel-scrubber").value = String(Math.round((state.time / reel.duration) * 1000));
      $("reel-time").textContent = `${fmtTime(state.time)} / ${fmtTime(reel.duration)}`;

      let activeIdx = 0;
      reel.chapters.forEach((c, i) => {
        if (state.time >= c.at) activeIdx = i;
      });
      $("reel-chapter-label").textContent = reel.chapters[activeIdx].label;
      document.querySelectorAll(".chap-pill").forEach((el, i) => el.classList.toggle("is-active", i === activeIdx));

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function exportCurrentReelWebm() {
    if (state.recording) return;
    const canvas = $("reel-canvas");
    if (typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      showToast("Tu navegador no soporta grabación .webm");
      return;
    }
    const reel = getCurrentReel();
    state.recording = true;
    state.time = 0;
    state.playing = true;
    $("reel-export").textContent = "⏺ Grabando…";

    const stream = canvas.captureStream(30);
    const chunks = [];
    const rec = new MediaRecorder(stream, { mimeType: "video/webm" });
    rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${reel.id}-demo-reel.webm`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      state.recording = false;
      $("reel-export").textContent = "⬇ .webm";
      showToast(`Vídeo ${reel.id}-demo-reel.webm descargado`);
    };
    rec.start();
    setTimeout(() => rec.stop(), Math.min(8000, reel.duration * 1000));
  }

  /* ---------- Lightbox ---------- */
  function openLightbox(idx) {
    state.lbIdx = (idx + DATA.gallery.length) % DATA.gallery.length;
    const item = DATA.gallery[state.lbIdx];
    $("lb-img").src = item.src;
    $("lb-img").alt = item.title;
    $("lb-caption").textContent = `${item.title} · ${item.tag}`;
    const dlg = $("lightbox");
    if (!dlg.open) dlg.showModal();
  }

  async function syncGitHub() {
    $("btn-sync-gh").textContent = "↻ Sincronizando…";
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
      $("stat-repos").textContent = String(user.public_repos || 24);
      $("stat-stars").textContent = String(stars);
      $("stat-sync-note").textContent = "Sync en vivo · OK";
      DATA.projects.forEach((p) => { if (map[p.slug] != null) p.stars = map[p.slug]; });
      renderProjects();
      showToast("Métricas sincronizadas desde GitHub");
    } catch (_) {
      showToast("No se pudo conectar con api.github.com");
    } finally {
      $("btn-sync-gh").textContent = DATA.i18n[state.lang].btnSync;
    }
  }

  function bindEvents() {
    document.querySelectorAll(".swatch").forEach((b) => b.addEventListener("click", () => applyPreset(b.dataset.preset)));
    $("btn-lang").addEventListener("click", () => applyLang(state.lang === "es" ? "en" : "es"));
    $("btn-sync-gh").addEventListener("click", syncGitHub);

    $("reel-play").addEventListener("click", () => {
      state.playing = !state.playing;
      $("reel-play").textContent = state.playing ? "⏸" : "▶";
    });
    $("reel-speed").addEventListener("click", () => {
      state.speed = state.speed === 1 ? 1.5 : 1;
      $("reel-speed").textContent = `${state.speed}×`;
    });
    $("reel-scrubber").addEventListener("input", (e) => {
      const reel = getCurrentReel();
      state.time = (Number(e.target.value) / 1000) * reel.duration;
    });
    $("reel-export").addEventListener("click", exportCurrentReelWebm);

    $("lb-prev").addEventListener("click", () => openLightbox(state.lbIdx - 1));
    $("lb-next").addEventListener("click", () => openLightbox(state.lbIdx + 1));
    $("lb-close").addEventListener("click", () => $("lightbox").close());
    $("lightbox").addEventListener("click", (e) => { if (e.target === $("lightbox")) $("lightbox").close(); });

    $("btn-copy-email").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DATA.email);
        showToast(`Copiado: ${DATA.email}`);
      } catch (_) {
        showToast(DATA.email);
      }
    });

    document.addEventListener("click", (e) => {
      const rtab = e.target.closest("[data-reel]");
      if (rtab) { selectReel(rtab.dataset.reel); return; }

      const chap = e.target.closest("[data-chap-at]");
      if (chap) { state.time = Number(chap.dataset.chapAt) || 0; return; }

      const fpill = e.target.closest("[data-filter]");
      if (fpill) { state.filter = fpill.dataset.filter; renderFilters(); renderProjects(); return; }

      const watch = e.target.closest("[data-watch-reel]");
      if (watch) {
        selectReel(watch.dataset.watchReel);
        $("reels").scrollIntoView({ behavior: "smooth" });
        return;
      }

      const shot = e.target.closest("[data-lb-idx]");
      if (shot) { openLightbox(Number(shot.dataset.lbIdx)); }
    });
  }

  function init() {
    applyPreset(state.preset);
    applyLang(state.lang);
    tickClock();
    setInterval(tickClock, 1000);
    hydrateDotMeters();
    renderGallery();
    renderStack();
    renderReelTabs();
    renderReelChapters();
    bindEvents();
    startReelLoop();
  }

  init();
})();
