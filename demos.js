/* 60fps Interactive Video Reel Engine + WebM Recorder for Angel Velasco's Apps */
(function () {
  "use strict";

  const REELS = [
    {
      id: "dotnotch",
      name: "DotNotch",
      duration: 16,
      repo: "https://github.com/angelvear/nothingNotch",
      chapters: [
        { at: 0, label: "01 · Cápsula compacta" },
        { at: 3.2, label: "02 · Calendario Dot Matrix" },
        { at: 6.4, label: "03 · Telemetría CPU / GPU" },
        { at: 9.6, label: "04 · Community Newsroom" },
        { at: 12.8, label: "05 · Fondos & Color adaptativo" },
      ],
    },
    {
      id: "dotexplorer",
      name: "DotExplorer",
      duration: 12,
      repo: "https://github.com/angelvear/dotExplorer",
      chapters: [
        { at: 0, label: "01 · Unidades & Sidebar" },
        { at: 4, label: "02 · Búsqueda instantánea" },
        { at: 8, label: "03 · Vista rápida Rust I/O" },
      ],
    },
    {
      id: "widwatch",
      name: "WidWatch",
      duration: 12,
      repo: "https://github.com/angelvear/Widwatch",
      chapters: [
        { at: 0, label: "01 · Reloj Dot Matrix" },
        { at: 4, label: "02 · Pomodoro en vivo" },
        { at: 8, label: "03 · Clima Open-Meteo" },
      ],
    },
    {
      id: "gestorarchivos",
      name: "gestorArchivos",
      duration: 12,
      repo: "https://github.com/angelvear/gestorArchivos",
      chapters: [
        { at: 0, label: "01 · Escaneo asíncrono .NET 9" },
        { at: 4, label: "02 · Análisis de almacenamiento" },
        { at: 8, label: "03 · Papelera segura" },
      ],
    },
    {
      id: "guiatv",
      name: "Guía TV",
      duration: 12,
      repo: "https://github.com/angelvear/Guia-TV",
      chapters: [
        { at: 0, label: "01 · Streaming .xml.gz" },
        { at: 4, label: "02 · Parrilla en directo" },
        { at: 8, label: "03 · Filtro instantáneo" },
      ],
    },
  ];

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawDotGrid(ctx, w, h, color) {
    ctx.fillStyle = color;
    for (let y = 16; y < h; y += 20) {
      for (let x = 16; x < w; x += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawDotMeter(ctx, x, y, lit, total, color, off) {
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(x + i * 13, y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = i < lit ? color : off;
      ctx.fill();
    }
  }

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }

  function drawBackdrop(ctx, w, h, accent, lightMode) {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (lightMode) {
      grad.addColorStop(0, "#E9EFEA");
      grad.addColorStop(1, "#D8E4DC");
    } else {
      grad.addColorStop(0, "#12141C");
      grad.addColorStop(1, "#090A0F");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, w * 0.45);
    glow.addColorStop(0, accent + "36");
    glow.addColorStop(1, accent + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    drawDotGrid(ctx, w, h, lightMode ? "rgba(18,19,21,0.08)" : "rgba(255,255,255,0.05)");
  }

  function drawDotNotchReel(ctx, w, h, t) {
    const chap = Math.floor(t / 3.2);
    const local = (t % 3.2) / 3.2;
    const isWallSage = chap === 4 && local > 0.35;
    const accent = isWallSage ? "#18A96B" : chap === 3 ? "#3B82F6" : "#D71921";
    drawBackdrop(ctx, w, h, accent, isWallSage);

    // Subtle simulated Windows desktop taskbar at bottom
    ctx.fillStyle = isWallSage ? "rgba(255,255,255,0.55)" : "rgba(18,20,28,0.72)";
    ctx.fillRect(0, h - 44, w, 44);
    for (let i = 0; i < 6; i++) {
      roundRect(ctx, w / 2 - 96 + i * 34, h - 32, 22, 22, 6);
      ctx.fillStyle = i === 0 ? accent : (isWallSage ? "rgba(18,19,21,0.18)" : "rgba(255,255,255,0.18)");
      ctx.fill();
    }

    // Notch dimensions (smooth downward expansion)
    const notchW = 740;
    const notchX = (w - notchW) / 2;
    const notchY = 42;
    const expandProgress = chap === 0 ? 0 : easeOutCubic(Math.min(1, local * 4.5));
    const drawerH = chap === 0 ? 0 : 288 * expandProgress;
    const notchH = 62 + drawerH;

    // Soft contour shadow
    ctx.save();
    ctx.shadowColor = isWallSage ? "rgba(15,18,24,0.18)" : "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    roundRect(ctx, notchX, notchY, notchW, notchH, 28);
    ctx.fillStyle = isWallSage ? "rgba(248,250,248,0.92)" : "rgba(18,20,27,0.92)";
    ctx.fill();
    ctx.restore();

    roundRect(ctx, notchX, notchY, notchW, notchH, 28);
    ctx.strokeStyle = isWallSage ? "rgba(18,19,21,0.14)" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const fg = isWallSage ? "#121315" : "#F4F5F7";
    const muted = isWallSage ? "#5A5E68" : "#9599A6";
    const cardBg = isWallSage ? "#FFFFFF" : "#1C1F2A";

    // Top bar items
    ctx.beginPath();
    ctx.arc(notchX + 26, notchY + 31, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.font = "900 22px 'Doto', 'Geist Mono', monospace";
    ctx.fillStyle = fg;
    ctx.fillText("21:", notchX + 42, notchY + 39);
    ctx.fillStyle = accent;
    ctx.fillText("42", notchX + 82, notchY + 39);

    // News pill
    roundRect(ctx, notchX + 132, notchY + 14, 276, 34, 17);
    ctx.fillStyle = chap === 3 ? accent + "28" : (isWallSage ? "rgba(18,19,21,0.06)" : "rgba(255,255,255,0.07)");
    ctx.fill();
    ctx.font = "600 10.5px 'Geist Mono', monospace";
    ctx.fillStyle = accent;
    ctx.fillText("NEWS", notchX + 146, notchY + 35);
    ctx.font = "500 12.5px 'Geist', sans-serif";
    ctx.fillStyle = fg;
    ctx.fillText("Community updates & releases…", notchX + 188, notchY + 35);

    // Telemetry chips
    const cpu = 24 + Math.round(Math.sin(t * 2.2) * 8);
    const gpu = 32 + Math.round(Math.cos(t * 1.8) * 9);
    ctx.font = "600 11.5px 'Geist Mono', monospace";
    ctx.fillStyle = muted;
    ctx.fillText(`CPU ${cpu}%  GPU ${gpu}%  RAM 54%`, notchX + 426, notchY + 35);

    // Pin & Wallpaper icon circles
    [662, 698].forEach((ox, idx) => {
      ctx.beginPath();
      ctx.arc(notchX + ox, notchY + 31, 14, 0, Math.PI * 2);
      ctx.fillStyle = (idx === 1 && chap === 4) ? accent + "33" : (isWallSage ? "rgba(18,19,21,0.06)" : "rgba(255,255,255,0.08)");
      ctx.fill();
      ctx.fillStyle = (idx === 1 && chap === 4) ? accent : muted;
      ctx.font = "600 12px 'Geist Mono', monospace";
      ctx.fillText(idx === 0 ? "⌖" : "◐", notchX + ox - 4.5, notchY + 35.5);
    });

    // Drawer content
    if (drawerH > 40) {
      ctx.save();
      roundRect(ctx, notchX + 16, notchY + 68, notchW - 32, drawerH - 16, 18);
      ctx.clip();

      const dx = notchX + 20;
      const dy = notchY + 74;

      if (chap === 1) {
        // Calendar Drawer
        roundRect(ctx, dx, dy, 210, 246, 20);
        ctx.fillStyle = cardBg;
        ctx.fill();
        ctx.font = "600 11px 'Geist Mono', monospace";
        ctx.fillStyle = accent;
        ctx.fillText("MARTES", dx + 20, dy + 34);
        ctx.font = "900 72px 'Doto', monospace";
        ctx.fillStyle = fg;
        ctx.fillText("22", dx + 20, dy + 132);
        ctx.font = "600 12px 'Geist Mono', monospace";
        ctx.fillStyle = muted;
        ctx.fillText("DIC 2026", dx + 20, dy + 220);

        roundRect(ctx, dx + 224, dy, 476, 246, 20);
        ctx.fillStyle = cardBg;
        ctx.fill();
        ctx.font = "600 15px 'Geist', sans-serif";
        ctx.fillStyle = fg;
        ctx.fillText("Diciembre 2026", dx + 246, dy + 34);
        for (let d = 1; d <= 28; d++) {
          const col = (d - 1) % 7;
          const row = Math.floor((d - 1) / 7);
          const cx = dx + 266 + col * 62;
          const cy = dy + 82 + row * 42;
          if (d === 22) {
            ctx.beginPath();
            ctx.arc(cx + 6, cy - 5, 16, 0, Math.PI * 2);
            ctx.fillStyle = accent;
            ctx.fill();
            ctx.fillStyle = "#fff";
          } else {
            ctx.fillStyle = fg;
          }
          ctx.font = "500 13px 'Geist Mono', monospace";
          ctx.fillText(String(d).padStart(2, "0"), cx - 2, cy);
        }
      } else if (chap === 2) {
        // Performance Telemetry Bento
        const cards = [
          { k: "PROCESADOR", v: `${cpu}%`, sub: "3.9 GHz · 8C", lit: Math.round(cpu / 12), acc: false },
          { k: "GRÁFICA GPU", v: `${gpu}%`, sub: "NVML Activa", lit: Math.round(gpu / 12), acc: false },
          { k: "MEMORIA RAM", v: "54%", sub: "8.6 / 16 GB", lit: 5, acc: false },
          { k: "TEMP. CPU", v: "54°C", sub: "Óptima", lit: 5, acc: true },
        ];
        cards.forEach((c, i) => {
          const cx = dx + i * 176;
          roundRect(ctx, cx, dy + 10, 164, 224, 20);
          ctx.fillStyle = cardBg;
          ctx.fill();
          ctx.font = "600 10.5px 'Geist Mono', monospace";
          ctx.fillStyle = muted;
          ctx.fillText(c.k, cx + 16, dy + 42);
          ctx.font = "900 34px 'Doto', monospace";
          ctx.fillStyle = c.acc ? accent : fg;
          ctx.fillText(c.v, cx + 16, dy + 108);
          drawDotMeter(ctx, cx + 22, dy + 148, c.lit, 8, c.acc ? accent : fg, isWallSage ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.12)");
          ctx.font = "500 11px 'Geist Mono', monospace";
          ctx.fillStyle = muted;
          ctx.fillText(c.sub, cx + 16, dy + 204);
        });
      } else if (chap === 3) {
        // Newsroom Cached Drawer
        const tabs = ["Newsroom", "Portada", "Populares"];
        const activeTab = Math.floor(local * 3) % 3;
        tabs.forEach((tb, i) => {
          roundRect(ctx, dx + i * 108, dy + 4, 98, 28, 14);
          ctx.fillStyle = i === activeTab ? accent : cardBg;
          ctx.fill();
          ctx.font = "600 11.5px 'Geist Mono', monospace";
          ctx.fillStyle = i === activeTab ? "#fff" : muted;
          ctx.fillText(tb, dx + i * 108 + 16, dy + 22);
        });
        const items = [
          "DotNotch v0.1.0 — Dynamic Notch for Windows",
          "Fast cached community feed with Rust keep-alive",
          "Adaptive wallpaper colour extraction via Win32",
        ];
        items.forEach((title, i) => {
          const ry = dy + 48 + i * 64;
          roundRect(ctx, dx, ry, 700, 54, 14);
          ctx.fillStyle = cardBg;
          ctx.fill();
          ctx.font = "600 14px 'Geist', sans-serif";
          ctx.fillStyle = fg;
          ctx.fillText(title, dx + 18, ry + 26);
          ctx.font = "500 11px 'Geist Mono', monospace";
          ctx.fillStyle = muted;
          ctx.fillText(`${tabs[activeTab]} · Cached 0ms · 48 resp.`, dx + 18, ry + 44);
          ctx.fillStyle = accent;
          ctx.fillText("↗", dx + 672, ry + 32);
        });
      } else if (chap === 4) {
        // 5 Adaptive Wallpapers
        const walls = [
          { name: "Sage", col: "#18A96B" },
          { name: "Carbon Red", col: "#D71921" },
          { name: "Cobalt", col: "#3B82F6" },
          { name: "Amber", col: "#D97706" },
          { name: "Mono Dot", col: "#71717A" },
        ];
        ctx.font = "600 12px 'Geist Mono', monospace";
        ctx.fillStyle = muted;
        ctx.fillText("5 FONDOS 1080P · MOTOR DE COLOR ADAPTATIVO", dx + 6, dy + 24);
        walls.forEach((wl, i) => {
          const wx = dx + i * 141;
          roundRect(ctx, wx, dy + 46, 130, 146, 16);
          ctx.fillStyle = cardBg;
          ctx.fill();
          if ((i === 0 && isWallSage) || (i === 1 && !isWallSage)) {
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          roundRect(ctx, wx + 10, dy + 56, 110, 88, 10);
          ctx.fillStyle = wl.col;
          ctx.fill();
          ctx.font = "600 11.5px 'Geist', sans-serif";
          ctx.fillStyle = fg;
          ctx.fillText(wl.name, wx + 14, dy + 172);
        });
      }
      ctx.restore();
    }
  }

  function drawWindowAppReel(ctx, w, h, t, cfg) {
    drawBackdrop(ctx, w, h, cfg.accent, false);
    const wx = 90, wy = 56, ww = w - 180, wh = h - 108;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    roundRect(ctx, wx, wy, ww, wh, 24);
    ctx.fillStyle = "#14161E";
    ctx.fill();
    ctx.restore();

    roundRect(ctx, wx, wy, ww, wh, 24);
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Window header
    ctx.beginPath();
    ctx.arc(wx + 26, wy + 28, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = cfg.accent;
    ctx.fill();
    ctx.font = "700 15px 'Geist', sans-serif";
    ctx.fillStyle = "#F4F5F7";
    ctx.fillText(cfg.title, wx + 40, wy + 33);

    // Search bar
    roundRect(ctx, wx + 220, wy + 13, 380, 30, 10);
    ctx.fillStyle = "#1E212D";
    ctx.fill();
    ctx.font = "500 12px 'Geist Mono', monospace";
    ctx.fillStyle = "#969AA8";
    const typed = cfg.search.slice(0, Math.floor(((t * 3.5) % (cfg.search.length + 6))));
    ctx.fillText("⌕  " + typed + (Math.floor(t * 2) % 2 ? "|" : ""), wx + 236, wy + 32);

    // Sidebar
    roundRect(ctx, wx + 18, wy + 60, 192, wh - 78, 16);
    ctx.fillStyle = "#1A1D27";
    ctx.fill();
    cfg.sidebar.forEach((s, i) => {
      const sy = wy + 82 + i * 42;
      if (i === Math.floor(t / 4) % cfg.sidebar.length) {
        roundRect(ctx, wx + 28, sy - 16, 172, 32, 10);
        ctx.fillStyle = cfg.accent + "28";
        ctx.fill();
      }
      ctx.font = "500 12.5px 'Geist Mono', monospace";
      ctx.fillStyle = i === Math.floor(t / 4) % cfg.sidebar.length ? cfg.accent : "#C4C8D4";
      ctx.fillText(s, wx + 42, sy + 5);
    });

    // Main content rows
    cfg.rows.forEach((r, i) => {
      const ry = wy + 64 + i * 68;
      roundRect(ctx, wx + 226, ry, ww - 246, 56, 14);
      ctx.fillStyle = "#1C1F2A";
      ctx.fill();
      ctx.font = "600 14px 'Geist', sans-serif";
      ctx.fillStyle = "#F4F5F7";
      ctx.fillText(r.name, wx + 246, ry + 26);
      ctx.font = "500 11px 'Geist Mono', monospace";
      ctx.fillStyle = "#9599A6";
      ctx.fillText(r.meta, wx + 246, ry + 45);
      const pct = Math.min(1, ((t * 0.25 + r.bar) % 1));
      roundRect(ctx, wx + ww - 180, ry + 22, 130, 8, 4);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fill();
      roundRect(ctx, wx + ww - 180, ry + 22, 130 * (r.fixed ? r.bar : pct), 8, 4);
      ctx.fillStyle = cfg.accent;
      ctx.fill();
    });
  }

  function drawWidWatchReel(ctx, w, h, t) {
    drawBackdrop(ctx, w, h, "#D71921", false);
    const chap = Math.floor(t / 4);
    const cx = w / 2, cy = h / 2;

    roundRect(ctx, cx - 260, cy - 170, 520, 340, 36);
    ctx.fillStyle = "#14161D";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = "600 11.5px 'Geist Mono', monospace";
    ctx.fillStyle = "#9599A6";
    const labels = ["WIDWATCH · DOT MATRIX CLOCK", "WIDWATCH · POMODORO TIMER", "WIDWATCH · OPEN-METEO WEATHER"];
    ctx.fillText(labels[chap % 3], cx - 220, cy - 122);

    ctx.beginPath();
    ctx.arc(cx + 216, cy - 126, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#D71921";
    ctx.fill();

    ctx.font = "900 102px 'Doto', 'Geist Mono', monospace";
    if (chap % 3 === 0) {
      ctx.fillStyle = "#F4F5F7";
      ctx.fillText("21:", cx - 210, cy + 20);
      ctx.fillStyle = "#D71921";
      ctx.fillText("42", cx - 10, cy + 20);
      drawDotMeter(ctx, cx - 200, cy + 96, Math.floor((t * 2) % 8) + 1, 8, "#D71921", "rgba(255,255,255,0.14)");
    } else if (chap % 3 === 1) {
      const rem = 25 * 60 - Math.floor(t * 15);
      const mm = String(Math.floor(rem / 60)).padStart(2, "0");
      const ss = String(rem % 60).padStart(2, "0");
      ctx.fillStyle = "#D71921";
      ctx.fillText(`${mm}:${ss}`, cx - 210, cy + 20);
      ctx.font = "600 13px 'Geist Mono', monospace";
      ctx.fillStyle = "#9599A6";
      ctx.fillText("FOCUS SESSION · 25 MIN · ACTIVE", cx - 208, cy + 96);
    } else {
      ctx.fillStyle = "#F4F5F7";
      ctx.fillText("19°C", cx - 196, cy + 20);
      ctx.font = "600 14px 'Geist Mono', monospace";
      ctx.fillStyle = "#18A96B";
      ctx.fillText("DESPEJADO · MADRID · OPEN-METEO", cx - 196, cy + 96);
    }
  }

  function renderFrame(ctx, reelId, t) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    if (reelId === "dotnotch") {
      drawDotNotchReel(ctx, w, h, t);
    } else if (reelId === "dotexplorer") {
      drawWindowAppReel(ctx, w, h, t, {
        title: "DotExplorer · Rust + Tauri v2",
        accent: "#D71921",
        search: "DotNotch_0.1.0_x64-setup.exe",
        sidebar: ["Inicio rápido", "Escritorio", "Documentos", "Descargas", "Disco C: (NVMe)", "Disco D: (Datos)"],
        rows: [
          { name: "📁 DotNotch", meta: "Carpeta · Tauri v2 + Rust · Hoy", bar: 0.78, fixed: true },
          { name: "📁 DotExplorer", meta: "Carpeta · Rust Filesystem · Hoy", bar: 0.62, fixed: true },
          { name: "📦 DotNotch_0.1.0_x64-setup.exe", meta: "Instalador NSIS · 9.25 MB", bar: 0.92, fixed: true },
          { name: "🖼 dotnotch-preview.png", meta: "Imagen PNG · 1920×1080 · 1.98 MB", bar: 0.48, fixed: true },
          { name: "📄 README.md", meta: "Markdown · Bilingüe EN/ES", bar: 0.34, fixed: true },
        ],
      });
    } else if (reelId === "widwatch") {
      drawWidWatchReel(ctx, w, h, t);
    } else if (reelId === "gestorarchivos") {
      drawWindowAppReel(ctx, w, h, t, {
        title: "gestorArchivos · C# / WPF (.NET 9)",
        accent: "#D97706",
        search: "Escaneando C:\\Users\\angel\\Documents...",
        sidebar: ["Unidad C: (68%)", "Unidad D: (41%)", "Archivos grandes", "Duplicados", "Papelera segura"],
        rows: [
          { name: "⚡ Escaneo paralelo Task.Run", meta: "CancellationToken + IProgress · 14,280 archivos", bar: 0.1, fixed: false },
          { name: "📁 Videos / Capturas", meta: "18.4 GB · 34% del volumen", bar: 0.68, fixed: true },
          { name: "📁 Proyectos Rust / target", meta: "6.2 GB · Limpiable", bar: 0.42, fixed: true },
          { name: "🗑 Borrado seguro (Recycle Bin)", meta: "Sin eliminación permanente accidental", bar: 0.85, fixed: true },
          { name: "📊 Resumen de disco", meta: "284 GB libres de 1 TB NVMe", bar: 0.72, fixed: true },
        ],
      });
    } else {
      drawWindowAppReel(ctx, w, h, t, {
        title: "Guía TV · Streaming XMLTV (.xml.gz)",
        accent: "#18A96B",
        search: "La 1 · Antena 3 · Cine",
        sidebar: ["En directo ahora", "La 1 HD", "Antena 3 HD", "Cuatro HD", "Telecinco HD", "La Sexta HD"],
        rows: [
          { name: "🔴 LIVE · La 1 — Telediario 2", meta: "21:00 – 22:05 · DecompressionStream OK", bar: 0.64, fixed: true },
          { name: "🔴 LIVE · Antena 3 — El Hormiguero", meta: "21:45 – 22:50 · 100% cliente", bar: 0.38, fixed: true },
          { name: "🔴 LIVE · Cuatro — First Dates", meta: "21:30 – 22:45 · XMLTV parseado en 42ms", bar: 0.52, fixed: true },
          { name: "🔴 LIVE · La Sexta — El Intermedio", meta: "21:30 – 22:30 · Cero backend", bar: 0.58, fixed: true },
          { name: "🕒 Siguiente · Cine Prime Time", meta: "22:50 – 00:45 · Guardado en localStorage", bar: 0.15, fixed: true },
        ],
      });
    }
  }

  window.REEL_ENGINE = {
    reels: REELS,
    renderFrame,
  };
})();
