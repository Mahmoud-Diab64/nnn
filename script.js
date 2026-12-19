(() => {
  const cfg = window.MARIAM_CONFIG || {};

  // =========================================================
  // 1. Populate Content from config.js
  // =========================================================
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && text) el.textContent = text;
  };

  document.title = `إلى ${cfg.herName || "مريم"} 🤍`;
  setText("envelope-top-label", cfg.envelopeTopLabel);
  setText("envelope-name", cfg.herName);
  setText("envelope-subtitle", cfg.envelopeSubtitle);
  setText("hero-title", cfg.heroTitle);
  setText("hero-subtitle", cfg.heroSubtitle);
  setText("letter-greeting", cfg.letterGreeting);
  setText("letter-sign-name", cfg.yourName);
  setText("footer-name", cfg.herName);
  setText("forgiven-title", cfg.forgivenTitle);
  setText("forgiven-message", cfg.forgivenMessage);

  // Wax seal initial letter
  const sealLetter = document.querySelector(".seal-letter");
  if (sealLetter && cfg.herName) {
    sealLetter.textContent = cfg.herName.trim().charAt(0);
  }

  // Letter paragraphs
  const letterBody = document.getElementById("letter-body");
  if (letterBody && Array.isArray(cfg.letterParagraphs)) {
    cfg.letterParagraphs.forEach((para) => {
      const p = document.createElement("p");
      p.textContent = para;
      letterBody.appendChild(p);
    });
  }

  // WhatsApp link if configured
  const whatsappBtn = document.getElementById("whatsapp-btn");
  if (whatsappBtn && cfg.whatsappNumber && cfg.whatsappNumber.trim()) {
    const cleanPhone = cfg.whatsappNumber.replace(/[^\d]/g, "");
    const msg = encodeURIComponent(cfg.whatsappMessage || "شفت الموقع 🤍");
    whatsappBtn.href = `https://wa.me/${cleanPhone}?text=${msg}`;
    whatsappBtn.hidden = false;
  }

  // =========================================================
  // 2. Gentle Procedural Web Audio Music Box (No external files!)
  // =========================================================
  class MusicBox {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.timer = null;
      this.step = 0;
      // Soft romantic melody notes (Hz) - A minor / F major / C major / G major arpeggio
      this.melody = [
        440.0, 523.25, 659.25, 523.25,
        349.23, 440.0, 523.25, 440.0,
        392.0, 493.88, 587.33, 493.88,
        329.63, 392.0, 523.25, 493.88
      ];
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playNote(freq, duration = 1.6, volume = 0.055, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = "triangle";
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.16, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + duration + 0.05);
      overtone.stop(now + duration + 0.05);
    }

    playChime() {
      this.playNote(659.25, 0.9, 0.05, 0);
      this.playNote(880.0, 1.1, 0.04, 0.09);
    }

    playCelebrationChord() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, idx) => this.playNote(n, 2.2, 0.06, idx * 0.1));
    }

    start() {
      if (this.isPlaying) return;
      if (!this.ensureContext()) return;
      this.isPlaying = true;
      const tick = () => {
        if (!this.isPlaying) return;
        const note = this.melody[this.step % this.melody.length];
        this.playNote(note, 1.85, 0.048);
        this.step++;
        this.timer = window.setTimeout(tick, 680);
      };
      tick();
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
      return this.isPlaying;
    }
  }

  const musicBox = new MusicBox();
  const soundToggle = document.getElementById("sound-toggle");
  const updateSoundButton = (playing) => {
    if (!soundToggle) return;
    soundToggle.classList.toggle("playing", playing);
    const lbl = soundToggle.querySelector(".sound-label");
    if (lbl) lbl.textContent = playing ? "إيقاف الموسيقى" : "موسيقى هادئة";
  };

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      const playing = musicBox.toggle();
      updateSoundButton(playing);
    });
  }

  // =========================================================
  // 3. Ambient Background Canvas (Stars + Drifting Rose Petals)
  // =========================================================
  const ambientCanvas = document.getElementById("ambient-canvas");
  const aCtx = ambientCanvas.getContext("2d");
  let w = 0;
  let h = 0;
  const pointer = { x: -999, y: -999 };

  const stars = [];
  const petals = [];

  const resizeCanvas = (canvas, ctx) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const initAmbientParticles = () => {
    stars.length = 0;
    petals.length = 0;
    const starCount = Math.min(85, Math.floor((w * h) / 14000));
    const petalCount = Math.min(24, Math.max(12, Math.floor(w / 65)));

    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.7 + 0.5,
        alpha: Math.random() * 0.65 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005,
        warm: Math.random() > 0.45
      });
    }

    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 7 + 5,
        vy: Math.random() * 0.55 + 0.25,
        vx: (Math.random() - 0.5) * 0.35,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.018,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.32 + 0.14
      });
    }
  };

  const drawAmbient = () => {
    aCtx.clearRect(0, 0, w, h);

    // Twinkling stars
    for (const s of stars) {
      s.phase += s.speed;
      const a = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
      aCtx.beginPath();
      aCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      aCtx.fillStyle = s.warm
        ? `rgba(236, 201, 139, ${a})`
        : `rgba(248, 214, 226, ${a})`;
      aCtx.fill();
    }

    // Soft floating rose petals
    for (const p of petals) {
      p.swayPhase += 0.014;
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.42;
      p.angle += p.spin;

      // Subtle mouse drift
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 1) {
        p.x += (dx / dist) * 0.9;
        p.y += (dy / dist) * 0.9;
      }

      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      if (p.x > w + 20) p.x = -20;
      if (p.x < -20) p.x = w + 20;

      aCtx.save();
      aCtx.translate(p.x, p.y);
      aCtx.rotate(p.angle);
      aCtx.beginPath();
      aCtx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      aCtx.fillStyle = `rgba(240, 134, 165, ${p.alpha})`;
      aCtx.fill();
      aCtx.restore();
    }

    requestAnimationFrame(drawAmbient);
  };

  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });

  // =========================================================
  // 4. Celebration Canvas (Hearts + Golden Sparkles)
  // =========================================================
  const celebCanvas = document.getElementById("celebration-canvas");
  const cCtx = celebCanvas.getContext("2d");
  const burstParticles = [];
  let celebAnimating = false;

  const drawHeartShape = (ctx, x, y, size) => {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(
      x - size / 2,
      y + (size + topCurveHeight) / 2,
      x,
      y + (size + topCurveHeight) / 1.15,
      x,
      y + size
    );
    ctx.bezierCurveTo(
      x,
      y + (size + topCurveHeight) / 1.15,
      x + size / 2,
      y + (size + topCurveHeight) / 2,
      x + size / 2,
      y + topCurveHeight
    );
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.closePath();
    ctx.fill();
  };

  const launchCelebration = (originX = w / 2, originY = h * 0.55, count = 95) => {
    const palette = ["#f27c9d", "#ecc98b", "#ffd6e2", "#e85d82", "#fff5e6"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9.5 + 3;
      burstParticles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4.5,
        gravity: 0.14 + Math.random() * 0.06,
        drag: 0.985,
        size: Math.random() * 11 + 6,
        color: palette[Math.floor(Math.random() * palette.length)],
        type: Math.random() > 0.42 ? "heart" : "spark",
        alpha: 1,
        decay: Math.random() * 0.008 + 0.006,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.12
      });
    }

    if (!celebAnimating) {
      celebAnimating = true;
      animateCelebration();
    }
  };

  const animateCelebration = () => {
    cCtx.clearRect(0, 0, w, h);

    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.globalAlpha = p.alpha;
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;

      if (p.type === "heart") {
        drawHeartShape(cCtx, 0, -p.size / 2, p.size);
      } else {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size * 0.32, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();
    }

    if (burstParticles.length > 0) {
      requestAnimationFrame(animateCelebration);
    } else {
      celebAnimating = false;
      cCtx.clearRect(0, 0, w, h);
    }
  };

  const handleResize = () => {
    resizeCanvas(ambientCanvas, aCtx);
    resizeCanvas(celebCanvas, cCtx);
    initAmbientParticles();
  };

  handleResize();
  drawAmbient();
  window.addEventListener("resize", handleResize);

  // =========================================================
  // 5. Envelope Opening Interaction
  // =========================================================
  const introScreen = document.getElementById("intro-screen");
  const envelope = document.getElementById("envelope");
  const waxSeal = document.getElementById("wax-seal");
  const mainContent = document.getElementById("main-content");
  let opened = false;

  const openEnvelope = () => {
    if (opened) return;
    opened = true;

    envelope.classList.add("opening");
    musicBox.playChime();
    musicBox.start();
    updateSoundButton(true);

    const rect = waxSeal.getBoundingClientRect();
    launchCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);

    window.setTimeout(() => {
      introScreen.classList.add("hidden");
      document.body.classList.remove("locked");
      mainContent.classList.add("visible");
      mainContent.setAttribute("aria-hidden", "false");
      observeReveals();
    }, 1050);
  };

  if (envelope) {
    envelope.addEventListener("click", openEnvelope);
    envelope.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });
  }

  // =========================================================
  // 6. Build 3D Interactive Flip Cards
  // =========================================================
  const cardsGrid = document.getElementById("cards-grid");
  const cardsCounter = document.getElementById("cards-counter");
  const bonusBanner = document.getElementById("all-cards-bonus");
  const openedSet = new Set();
  const reasons = Array.isArray(cfg.reasons) ? cfg.reasons : [];

  const updateCardsCounter = () => {
    if (cardsCounter) {
      cardsCounter.textContent = `فتحتي ${openedSet.size} من ${reasons.length} رسائل`;
    }
    if (bonusBanner && openedSet.size === reasons.length && reasons.length > 0) {
      bonusBanner.classList.add("show");
    }
  };

  if (cardsGrid) {
    reasons.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flip-card reveal-item";
      btn.style.transitionDelay = `${index * 70}ms`;
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = `
        <span class="flip-card-inner">
          <span class="flip-face flip-front">
            <span class="card-icon" aria-hidden="true">${item.icon || "✨"}</span>
            <span class="card-front-title">${item.front}</span>
            <span class="card-tap-label">اضغطي للفتح</span>
          </span>
          <span class="flip-face flip-back">
            <span class="card-back-text">${item.back}</span>
          </span>
        </span>
      `;

      btn.addEventListener("click", () => {
        const isNowFlipped = btn.classList.toggle("flipped");
        btn.setAttribute("aria-pressed", String(isNowFlipped));
        musicBox.playNote(523.25 + index * 55, 0.8, 0.04);

        if (!openedSet.has(index)) {
          openedSet.add(index);
          updateCardsCounter();
          if (openedSet.size === reasons.length) {
            const rect = btn.getBoundingClientRect();
            launchCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2, 48);
          }
        }
      });

      cardsGrid.appendChild(btn);
    });
    updateCardsCounter();
  }

  // =========================================================
  // 7. Interactive Heartbeat Tapper
  // =========================================================
  const heartBtn = document.getElementById("interactive-heart");
  const floatingLayer = document.getElementById("floating-hearts-layer");
  const thoughtEl = document.getElementById("heartbeat-thought");
  const thoughts = Array.isArray(cfg.heartbeatThoughts) ? cfg.heartbeatThoughts : [];
  let thoughtIndex = 0;

  if (heartBtn) {
    heartBtn.addEventListener("click", () => {
      heartBtn.classList.add("pop");
      setTimeout(() => heartBtn.classList.remove("pop"), 170);

      musicBox.playNote(440 + (thoughtIndex % 5) * 66, 0.7, 0.045);

      // Spawn floating micro-hearts
      const icons = ["🤍", "💗", "✨", "🌸"];
      for (let i = 0; i < 6; i++) {
        const span = document.createElement("span");
        span.className = "micro-heart";
        span.textContent = icons[Math.floor(Math.random() * icons.length)];
        span.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`);
        span.style.setProperty("--dy", `${80 + Math.random() * 90}px`);
        span.style.setProperty("--rot", `${(Math.random() - 0.5) * 45}deg`);
        floatingLayer.appendChild(span);
        setTimeout(() => span.remove(), 1400);
      }

      if (thoughtEl && thoughts.length > 0) {
        thoughtEl.classList.add("switching");
        setTimeout(() => {
          thoughtEl.textContent = thoughts[thoughtIndex % thoughts.length];
          thoughtIndex++;
          thoughtEl.classList.remove("switching");
        }, 180);
      }
    });
  }

  // =========================================================
  // 8. Build Promises Timeline & Scroll Progress Fill
  // =========================================================
  const promisesList = document.getElementById("promises-list");
  const timeline = document.getElementById("promises-timeline");
  const timelineFill = document.getElementById("timeline-fill");

  if (promisesList && Array.isArray(cfg.promises)) {
    cfg.promises.forEach((promise, idx) => {
      const card = document.createElement("div");
      card.className = "promise-item reveal-item";
      card.style.transitionDelay = `${idx * 80}ms`;
      card.innerHTML = `
        <span class="promise-dot" aria-hidden="true"></span>
        <h3 class="promise-title">${promise.title}</h3>
        <p class="promise-text">${promise.text}</p>
      `;
      promisesList.appendChild(card);
    });
  }

  const updateTimelineFill = () => {
    if (!timeline || !timelineFill) return;
    const rect = timeline.getBoundingClientRect();
    const viewH = window.innerHeight;
    const progress = (viewH * 0.72 - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(1, progress));
    timelineFill.style.height = `${clamped * 100}%`;
  };

  window.addEventListener("scroll", updateTimelineFill, { passive: true });

  // =========================================================
  // 9. Finale Buttons & Celebration Overlay
  // =========================================================
  const btnForgive = document.getElementById("btn-forgive");
  const btnUpset = document.getElementById("btn-upset");
  const finaleResponse = document.getElementById("finale-response-text");
  const forgivenOverlay = document.getElementById("forgiven-overlay");
  const replayBtn = document.getElementById("replay-celebration-btn");
  const closeForgivenBtn = document.getElementById("close-forgiven-btn");

  const upsetReplies = Array.isArray(cfg.stillUpsetReplies) ? cfg.stillUpsetReplies : [];
  let upsetClicks = 0;

  if (btnUpset) {
    btnUpset.addEventListener("click", () => {
      if (upsetReplies.length > 0 && finaleResponse) {
        finaleResponse.style.opacity = "0";
        setTimeout(() => {
          finaleResponse.textContent = upsetReplies[upsetClicks % upsetReplies.length];
          finaleResponse.style.opacity = "1";
        }, 180);
      }
      upsetClicks++;
      musicBox.playNote(392, 0.8, 0.04);

      // Gently enlarge the "Forgive" button slightly as a cute visual cue
      const scale = Math.min(1.22, 1 + upsetClicks * 0.055);
      if (btnForgive) {
        btnForgive.style.transform = `scale(${scale})`;
      }

      if (upsetClicks >= upsetReplies.length) {
        btnUpset.textContent = "طب نتكلم الأول 🤍";
      }
    });
  }

  const triggerFullCelebration = () => {
    musicBox.playCelebrationChord();
    launchCelebration(w * 0.5, h * 0.5, 110);
    setTimeout(() => launchCelebration(w * 0.25, h * 0.45, 65), 260);
    setTimeout(() => launchCelebration(w * 0.75, h * 0.45, 65), 480);
  };

  if (btnForgive && forgivenOverlay) {
    btnForgive.addEventListener("click", () => {
      forgivenOverlay.classList.add("active");
      forgivenOverlay.setAttribute("aria-hidden", "false");
      triggerFullCelebration();
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", triggerFullCelebration);
  }

  if (closeForgivenBtn && forgivenOverlay) {
    closeForgivenBtn.addEventListener("click", () => {
      forgivenOverlay.classList.remove("active");
      forgivenOverlay.setAttribute("aria-hidden", "true");
    });
  }

  // =========================================================
  // 10. Scroll Reveal Observer
  // =========================================================
  const observeReveals = () => {
    const items = document.querySelectorAll(".reveal-item");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );

    items.forEach((el) => observer.observe(el));
    updateTimelineFill();
  };
})();
