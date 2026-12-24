(() => {
  const DISCORD_HANDLE = "radical6879";
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PROJECT_DATA = {
    youtube: {
      kicker: "YouTube Partner Program · @RadBS",
      title: "RadBS",
      metrics: [
        { value: "35K+", label: "Subscribers (organic reach)" },
        { value: "100M+", label: "Total lifetime views" }
      ],
      overview:
        "Built and scaled a short-form gaming channel (@RadBS) into the YouTube Partner Program using YouTube Studio analytics, retention curves, and competitor benchmarking to guide content strategy.",
      highlights: [
        "Tracked audience retention curves, click-through rates, and traffic sources across uploads.",
        "Benchmarked competing creators to refine topic selection, pacing, and publishing cadence.",
        "Reviewed ongoing performance and Partner Program revenue reports to sustain growth."
      ]
    },
    cuddle: {
      kicker: "Co-Founder, Nonprofit",
      title: "Cuddle 911",
      metrics: [
        { value: "$1,000", label: "King County grant secured" },
        { value: "500+", label: "Comfort kits for kids" }
      ],
      overview:
        "Co-founded a grant-funded nonprofit providing comfort kits for kids in crisis. Co-wrote a King County grant, managed supply funds, and partnered with the Redmond Police Department on distribution.",
      highlights: [
        "Co-wrote the grant proposal and secured $1,000 in King County funding.",
        "Managed supply budgeting, line-item spending, and sourcing for comfort kits.",
        "Coordinated assembly and distribution of 500+ comfort kits for kids with the Redmond Police Department.",
        "Instagram: instagram.com/cuddle.911/"
      ]
    }
  };

  // Lightning bolt canvas writes out "RIDLEY"
  const boltIntro = document.getElementById("bolt-intro");
  const boltCanvas = document.getElementById("bolt-canvas");
  const boltCtx = boltCanvas ? boltCanvas.getContext("2d") : null;
  const replayBtn = document.getElementById("replay-intro");
  let introTimer = null;
  let introRaf = null;

  const RIDLEY_STROKES = [
    // R
    [[0, 1], [0, 0], [0.58, 0], [0.72, 0.12], [0.72, 0.36], [0.58, 0.48], [0, 0.48]],
    [[0.4, 0.48], [0.76, 1]],
    // I
    [[1.12, 0], [1.46, 0]],
    [[1.29, 0], [1.29, 1]],
    [[1.12, 1], [1.46, 1]],
    // D
    [[1.86, 1], [1.86, 0], [2.32, 0], [2.58, 0.24], [2.58, 0.76], [2.32, 1], [1.86, 1]],
    // L
    [[2.98, 0], [2.98, 1], [3.58, 1]],
    // E
    [[4.52, 0], [3.94, 0], [3.94, 1], [4.54, 1]],
    [[3.94, 0.48], [4.42, 0.48]],
    // Y
    [[4.9, 0], [5.26, 0.5], [5.62, 0]],
    [[5.26, 0.5], [5.26, 1]]
  ];

  const getIntroColor = () =>
    document.documentElement.getAttribute("data-theme") === "light" ? "#1d4ed8" : "#5cc8e0";

  const drawJaggedSegment = (ctx, x1, y1, x2, y2, jitter, seed) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.floor(dist / 16));
    ctx.moveTo(x1, y1);
    for (let s = 1; s < steps; s += 1) {
      const t = s / steps;
      const n = Math.sin(s * 19.7 + seed * 31.3) * 43758.5453;
      const r = (n - Math.floor(n) - 0.5) * 2;
      const nx = dist > 0 ? -dy / dist : 0;
      const ny = dist > 0 ? dx / dist : 0;
      ctx.lineTo(x1 + dx * t + nx * r * jitter, y1 + dy * t + ny * r * jitter);
    }
    ctx.lineTo(x2, y2);
  };

  const finishIntro = () => {
    if (!boltIntro) return;
    clearTimeout(introTimer);
    if (introRaf) {
      cancelAnimationFrame(introRaf);
      introRaf = null;
    }
    boltIntro.classList.add("is-done");
    document.body.classList.add("intro-ready");
  };

  const playIntro = () => {
    if (!boltIntro || !boltCanvas || !boltCtx || prefersReducedMotion) {
      finishIntro();
      return;
    }
    clearTimeout(introTimer);
    if (introRaf) cancelAnimationFrame(introRaf);
    document.body.classList.remove("intro-ready");
    boltIntro.classList.remove("is-done");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    boltCanvas.width = Math.floor(w * dpr);
    boltCanvas.height = Math.floor(h * dpr);
    boltCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const totalW = Math.min(w * 0.78, 620);
    const scale = totalW / 5.62;
    const letterH = scale * 1.05;
    const startX = (w - totalW) / 2;
    const startY = (h - letterH) / 2;
    const accent = getIntroColor();
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const crispInk = isLight ? "#062942" : "#ffffff";

    const duration = 1650;
    const startTime = performance.now();

    const frame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      boltCtx.clearRect(0, 0, w, h);

      const totalStrokes = RIDLEY_STROKES.length;
      const writeProgress = Math.min(1, t / 0.68);
      const revealedCount = writeProgress * totalStrokes;
      const seed = Math.floor(elapsed / 42);

      // Opening bolt dropping from top edge into the "R"
      if (t < 0.22) {
        const dropT = Math.min(1, t / 0.14);
        const endY = startY * dropT;
        boltCtx.beginPath();
        boltCtx.strokeStyle = accent;
        boltCtx.lineWidth = 2.6;
        drawJaggedSegment(boltCtx, startX, 0, startX, endY, 16, seed);
        boltCtx.stroke();
      }

      // Draw each stroke of "RIDLEY" using electric jagged segments
      const settle = t > 0.68 ? Math.min(1, (t - 0.68) / 0.22) : 0;
      const jitter = (1 - settle) * 5.5;

      let tipX = startX;
      let tipY = startY;

      for (let i = 0; i < totalStrokes; i += 1) {
        const local = Math.max(0, Math.min(1, revealedCount - i));
        if (local <= 0) break;

        const pts = RIDLEY_STROKES[i].map(([px, py]) => [
          startX + px * scale,
          startY + py * letterH
        ]);

        const segCount = pts.length - 1;
        const segProgress = local * segCount;

        boltCtx.beginPath();
        boltCtx.strokeStyle = settle > 0.7 ? crispInk : accent;
        boltCtx.lineWidth = settle > 0.7 ? 3.4 : 2.6;
        boltCtx.lineJoin = "miter";
        boltCtx.lineCap = "square";

        for (let s = 0; s < segCount; s += 1) {
          const st = Math.max(0, Math.min(1, segProgress - s));
          if (st <= 0) break;
          const [x1, y1] = pts[s];
          const [x2, y2] = pts[s + 1];
          const ex = x1 + (x2 - x1) * st;
          const ey = y1 + (y2 - y1) * st;
          drawJaggedSegment(boltCtx, x1, y1, ex, ey, jitter, seed + i * 7 + s);
          tipX = ex;
          tipY = ey;
        }
        boltCtx.stroke();
      }

      // Leading arc spark while writing
      if (t < 0.74) {
        boltCtx.beginPath();
        boltCtx.strokeStyle = crispInk;
        boltCtx.lineWidth = 1.6;
        for (let f = 0; f < 3; f += 1) {
          const ang = ((seed + f * 5) * 2.1) % (Math.PI * 2);
          const len = 14 + (f * 7);
          drawJaggedSegment(
            boltCtx,
            tipX,
            tipY,
            tipX + Math.cos(ang) * len,
            tipY + Math.sin(ang) * len,
            6,
            seed + f
          );
        }
        boltCtx.stroke();
      }

      // Quick crisp strike flash as the full name locks in
      if (t >= 0.7 && t < 0.8) {
        const fAlpha = 0.14 * (1 - (t - 0.7) / 0.1);
        boltCtx.fillStyle = isLight
          ? `rgba(29, 78, 216, ${fAlpha.toFixed(3)})`
          : `rgba(92, 200, 224, ${fAlpha.toFixed(3)})`;
        boltCtx.fillRect(0, 0, w, h);
      }

      if (t < 1) {
        introRaf = requestAnimationFrame(frame);
      } else {
        finishIntro();
      }
    };

    introRaf = requestAnimationFrame(frame);
    introTimer = setTimeout(finishIntro, duration + 200);
  };

  if (boltIntro) {
    boltIntro.addEventListener("click", finishIntro);
    playIntro();
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "auto" });
      playIntro();
    });
  }

  // Dark / Light theme toggle
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-toggle]"));
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const getTheme = () => document.documentElement.getAttribute("data-theme") || "dark";

  const applyTheme = (theme) => {
    const next = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    if (themeMeta) {
      themeMeta.setAttribute("content", next === "light" ? "#e7eef2" : "#07131e");
    }
    themeButtons.forEach((btn) => {
      const isLight = next === "light";
      btn.setAttribute("aria-pressed", String(isLight));
      btn.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
      const label = btn.querySelector(".theme-label");
      if (label) label.textContent = isLight ? "Dark mode" : "Light mode";
    });
    try {
      localStorage.setItem("portfolio-theme", next);
    } catch {}
  };

  let initialTheme = "dark";
  try {
    const saved = localStorage.getItem("portfolio-theme");
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch {}
  applyTheme(initialTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(getTheme() === "light" ? "dark" : "light");
    });
  });

  // Crisp flat click ripples and spark ticks (no blur/glow)
  const fxCanvas = document.getElementById("click-fx-canvas");
  const fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
  const fxButtons = Array.from(document.querySelectorAll("[data-fx-toggle]"));

  let fxEnabled = !prefersReducedMotion;
  try {
    const savedFx = localStorage.getItem("portfolio-click-fx");
    if (savedFx === "on") fxEnabled = true;
    if (savedFx === "off") fxEnabled = false;
  } catch {}

  const syncFxUI = () => {
    fxButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(fxEnabled));
      btn.textContent = fxEnabled ? "FX: ON" : "FX: OFF";
    });
  };
  syncFxUI();

  const rings = [];
  const ticks = [];
  let rafId = null;

  const resizeCanvas = () => {
    if (!fxCanvas || !fxCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const getFxColor = () => (getTheme() === "light" ? "#1d4ed8" : "#5cc8e0");

  const stepFx = () => {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const r = rings[i];
      r.radius += r.speed;
      r.alpha -= r.decay;
      if (r.alpha <= 0) {
        rings.splice(i, 1);
        continue;
      }
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      fxCtx.strokeStyle = r.color;
      fxCtx.globalAlpha = r.alpha;
      fxCtx.lineWidth = r.lineWidth;
      fxCtx.stroke();
    }

    for (let i = ticks.length - 1; i >= 0; i -= 1) {
      const t = ticks[i];
      t.dist += t.speed;
      t.alpha -= t.decay;
      if (t.alpha <= 0) {
        ticks.splice(i, 1);
        continue;
      }
      const x1 = t.x + Math.cos(t.angle) * t.dist;
      const y1 = t.y + Math.sin(t.angle) * t.dist;
      const x2 = t.x + Math.cos(t.angle) * (t.dist + t.len);
      const y2 = t.y + Math.sin(t.angle) * (t.dist + t.len);
      fxCtx.beginPath();
      fxCtx.moveTo(x1, y1);
      fxCtx.lineTo(x2, y2);
      fxCtx.strokeStyle = t.color;
      fxCtx.globalAlpha = t.alpha;
      fxCtx.lineWidth = 1.5;
      fxCtx.stroke();
    }

    fxCtx.globalAlpha = 1;
    rafId = rings.length > 0 || ticks.length > 0 ? requestAnimationFrame(stepFx) : null;
  };

  const spawnBurst = (x, y, strong = false) => {
    if (!fxEnabled || !fxCtx) return;
    const color = getFxColor();

    rings.push({
      x,
      y,
      radius: 4,
      speed: strong ? 2.8 : 2.2,
      alpha: strong ? 0.85 : 0.65,
      decay: 0.035,
      lineWidth: strong ? 1.8 : 1.2,
      color
    });

    const count = strong ? 8 : 6;
    const baseAngle = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i += 1) {
      ticks.push({
        x,
        y,
        angle: baseAngle + (Math.PI * 2 * i) / count,
        dist: 6,
        len: strong ? 8 : 6,
        speed: strong ? 2.6 : 2.0,
        alpha: 0.9,
        decay: 0.045,
        color
      });
    }

    if (!rafId) rafId = requestAnimationFrame(stepFx);
  };

  fxButtons.forEach((btn) => {
    btn.addEventListener("click", (event) => {
      fxEnabled = !fxEnabled;
      syncFxUI();
      try {
        localStorage.setItem("portfolio-click-fx", fxEnabled ? "on" : "off");
      } catch {}
      if (fxEnabled) {
        const rect = btn.getBoundingClientRect();
        spawnBurst(event.clientX || rect.left + rect.width / 2, event.clientY || rect.top + rect.height / 2, true);
      } else if (fxCtx) {
        rings.length = 0;
        ticks.length = 0;
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    });
  });

  document.addEventListener("pointerdown", (event) => {
    if (!fxEnabled || event.button > 0) return;
    if (event.target.closest("[data-fx-toggle]") || event.target.closest("#bolt-intro")) return;
    const isInteractive = Boolean(event.target.closest("a, button, .project-card"));
    spawnBurst(event.clientX, event.clientY, isInteractive);
  });

  // Mobile menu
  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  const closeMobileMenu = () => {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    mobileMenu.hidden = true;
  };

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navToggle.setAttribute(
        "aria-label",
        expanded ? "Open navigation menu" : "Close navigation menu"
      );
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  // Active nav link on scroll
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const active = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", active);
              if (active) {
                link.setAttribute("aria-current", "true");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  // Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  // Interactive hero contour wave canvas and subtle parallax
  const heroSection = document.getElementById("hero");
  const waveCanvas = document.getElementById("wave-canvas");
  const waveCtx = waveCanvas ? waveCanvas.getContext("2d") : null;
  const sigEl = document.getElementById("signature-stroke");
  const wordmarkEl = document.getElementById("hero-wordmark");

  if (heroSection && waveCanvas && waveCtx) {
    let w = 0;
    let h = 0;
    let phase = 0;
    let px = -999;
    let py = -999;
    let targetPx = -999;
    let targetPy = -999;
    let normX = 0;
    let normY = 0;
    let curNormX = 0;
    let curNormY = 0;
    let waveActive = true;

    const resizeWaves = () => {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      waveCanvas.width = Math.floor(w * dpr);
      waveCanvas.height = Math.floor(h * dpr);
      waveCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawWaves = () => {
      waveCtx.clearRect(0, 0, w, h);
      const isLight = getTheme() === "light";
      const strokeBase = isLight ? "29, 78, 216" : "92, 200, 224";

      px += (targetPx - px) * 0.12;
      py += (targetPy - py) * 0.12;
      curNormX += (normX - curNormX) * 0.08;
      curNormY += (normY - curNormY) * 0.08;

      if (sigEl && !prefersReducedMotion) {
        sigEl.style.transform = `translate(calc(-50% + ${(-curNormX * 26).toFixed(1)}px), calc(-50% + ${(-curNormY * 18).toFixed(1)}px)) rotate(${(curNormX * 1.4).toFixed(2)}deg)`;
      }
      if (wordmarkEl && !prefersReducedMotion) {
        wordmarkEl.style.transform = `translate(${(curNormX * 10).toFixed(1)}px, ${(curNormY * 6).toFixed(1)}px)`;
      }

      const lineCount = 7;
      const centerBase = h * 0.42;
      const spacing = Math.max(24, Math.min(38, h * 0.056));
      const step = 34;

      const hash = (a, b) => {
        const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        return s - Math.floor(s);
      };

      const flickerStep = Math.floor(phase * 14);
      const forkSegments = [];

      for (let i = 0; i < lineCount; i += 1) {
        const offset = (i - (lineCount - 1) / 2) * spacing;
        const distFromMid = Math.abs(i - (lineCount - 1) / 2) / ((lineCount - 1) / 2);
        const alpha = (isLight ? 0.24 : 0.26) * (1 - distFromMid * 0.45);

        waveCtx.beginPath();
        waveCtx.strokeStyle = `rgba(${strokeBase}, ${alpha.toFixed(3)})`;
        waveCtx.lineWidth = i === 3 ? 1.4 : 1;

        let prevX = -step;
        let prevY = centerBase + offset;

        for (let x = -step; x <= w + step; x += step) {
          const jitter = (hash(x * 0.13 + i * 7.3, flickerStep * 0.17) - 0.5) * 18;
          let y =
            centerBase +
            offset +
            jitter +
            Math.sin(x * 0.005 + phase * 1.4 + i) * 10;

          if (targetPx > -500) {
            const dx = x - px;
            const dy = y - py;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const radius = 250;
            if (dist < radius) {
              const force = Math.pow(1 - dist / radius, 1.8);
              const snap = (hash(x + flickerStep, i * 19) - 0.5) * 28 * force;
              y += (py - y) * force * 0.34 + snap;
              if (force > 0.36 && hash(x * 3.1, flickerStep + i) > 0.86) {
                forkSegments.push([prevX, prevY, px + (hash(i, flickerStep) - 0.5) * 26, py + (hash(flickerStep, i) - 0.5) * 26, force]);
              }
            }
          }

          if (x === -step) {
            waveCtx.moveTo(x, y);
          } else {
            waveCtx.lineTo(x, y);
          }
          prevX = x;
          prevY = y;
        }
        waveCtx.stroke();
      }

      if (forkSegments.length > 0) {
        for (let k = 0; k < Math.min(forkSegments.length, 4); k += 1) {
          const [x1, y1, x2, y2, force] = forkSegments[k];
          const midX = (x1 + x2) / 2 + (hash(k + flickerStep, 3) - 0.5) * 26;
          const midY = (y1 + y2) / 2 + (hash(3, k + flickerStep) - 0.5) * 26;
          waveCtx.beginPath();
          waveCtx.strokeStyle = `rgba(${strokeBase}, ${(0.35 + force * 0.45).toFixed(3)})`;
          waveCtx.lineWidth = 1.2;
          waveCtx.moveTo(x1, y1);
          waveCtx.lineTo(midX, midY);
          waveCtx.lineTo(x2, y2);
          waveCtx.stroke();
        }
      }

      if (!prefersReducedMotion && waveActive) {
        phase += 0.014;
        requestAnimationFrame(drawWaves);
      }
    };

    resizeWaves();
    window.addEventListener("resize", () => {
      resizeWaves();
      if (prefersReducedMotion) drawWaves();
    });

    heroSection.addEventListener("pointermove", (event) => {
      const rect = heroSection.getBoundingClientRect();
      targetPx = event.clientX - rect.left;
      targetPy = event.clientY - rect.top;
      normX = (targetPx / rect.width - 0.5) * 2;
      normY = (targetPy / rect.height - 0.5) * 2;
    });

    heroSection.addEventListener("pointerleave", () => {
      targetPx = -999;
      targetPy = -999;
      normX = 0;
      normY = 0;
    });

    if ("IntersectionObserver" in window) {
      const waveObserver = new IntersectionObserver(
        (entries) => {
          const wasActive = waveActive;
          waveActive = entries[0].isIntersecting;
          if (waveActive && !wasActive && !prefersReducedMotion) {
            requestAnimationFrame(drawWaves);
          }
        },
        { threshold: 0 }
      );
      waveObserver.observe(heroSection);
    }

    drawWaves();
  }

  // Copy email assembled at click time so plain address is never in markup
  const getEmail = () =>
    [99, 114, 117, 109, 112, 114, 105, 100, 108, 101, 121, 49, 51, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109]
      .map((c) => String.fromCharCode(c))
      .join("");

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const addr = getEmail();
      try {
        await navigator.clipboard.writeText(addr);
      } catch {
        const tempInput = document.createElement("input");
        tempInput.value = addr;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        tempInput.remove();
      }
      showToast("Email copied to clipboard.");
    });
  });

  // Copy Discord handle
  document.querySelectorAll("[data-copy-discord]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(DISCORD_HANDLE);
      } catch {
        const tempInput = document.createElement("input");
        tempInput.value = DISCORD_HANDLE;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        tempInput.remove();
      }
      showToast(`Discord copied: ${DISCORD_HANDLE}`);
    });
  });

  // Project modal with focus trap and restoration
  const projectModal = document.getElementById("project-modal");
  const modalKicker = document.getElementById("project-modal-kicker");
  const modalTitle = document.getElementById("project-modal-title");
  const modalBody = document.getElementById("project-modal-body");
  let activeModal = null;
  let lastFocused = null;

  const getFocusable = (container) =>
    Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hidden && el.offsetParent !== null);

  const closeModal = () => {
    if (!projectModal) return;
    projectModal.hidden = true;
    activeModal = null;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = PROJECT_DATA[btn.getAttribute("data-open-project")];
      if (!data || !projectModal) return;
      lastFocused = document.activeElement;
      modalKicker.textContent = data.kicker;
      modalTitle.textContent = data.title;
      modalBody.innerHTML = `
        <div class="modal-metrics">
          ${data.metrics
            .map(
              (m) => `
              <div class="modal-metric">
                <strong>${m.value}</strong>
                <span>${m.label}</span>
              </div>`
            )
            .join("")}
        </div>
        <p>${data.overview}</p>
        <h4>Highlights</h4>
        <ul>${data.highlights.map((h) => `<li>${h}</li>`).join("")}</ul>
      `;
      projectModal.hidden = false;
      activeModal = projectModal;
      document.body.style.overflow = "hidden";
      const closeBtn = projectModal.querySelector(".modal-close");
      if (closeBtn) closeBtn.focus();
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  if (projectModal) {
    projectModal.addEventListener("click", (event) => {
      if (event.target === projectModal) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      finishIntro();
      closeModal();
      closeMobileMenu();
      return;
    }

    if (event.key === "Tab" && activeModal) {
      const focusables = getFocusable(activeModal);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
