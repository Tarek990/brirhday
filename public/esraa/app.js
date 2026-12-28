/* ==========================================================================
   عيد ميلاد إسراء — الحركة كلها هنا
   مفيش مكتبات: IntersectionObserver + rAF + CSS transitions
   ========================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => reduceQuery.matches;
  const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ------------------------------------------------------------------ *
   * 1) البوابة → الصفحة
   * ------------------------------------------------------------------ */
  const gate = $("#gate");
  const loveBtn = $("#love-btn");
  const notBtn = $("#not-btn");
  const choices = $("#choices");
  const hero = $("#hero");
  const progressBar = $("#progress");
  let opened = false;

  const flash = document.createElement("div");
  flash.className = "flash";
  document.body.appendChild(flash);
  flash.addEventListener("animationend", () => flash.classList.remove("is-on"));

  function openPage(event) {
    if (event) event.preventDefault();
    if (opened) return;
    opened = true;

    const rect = loveBtn.getBoundingClientRect();
    flash.style.setProperty("--fx", `${rect.left + rect.width / 2}px`);
    flash.style.setProperty("--fy", `${rect.top + rect.height / 2}px`);

    if (!reduced()) {
      flash.classList.add("is-on");
      burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 46, 0.9, 11);
    }

    root.classList.remove("act-one");
    root.classList.add("act-two");
    const prevBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prevBehavior;

    window.setTimeout(() => {
      gate.setAttribute("aria-hidden", "true");
      if ("inert" in gate) gate.inert = true;
    }, 820);

    // الهيرو بيبدأ بعد ما الصفحة تظهر فعليًا
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hero.classList.add("is-in");
        const title = $(".hero-title");
        if (title) {
          title.setAttribute("tabindex", "-1");
          window.setTimeout(() => title.focus({ preventScroll: true }), 300);
        }
      });
    });
  }

  loveBtn.addEventListener("click", openPage);

  /* ------------------------------------------------------------------ *
   * 2) زر "Not Love" اللي بيهرب
   * ------------------------------------------------------------------ */
  let dx = 0;
  let dy = 0;
  let dodges = 0;
  let base = null;

  const setOffset = (x, y) => {
    dx = x;
    dy = y;
    const shrink = dodges > 6 ? 0.9 : 1;
    notBtn.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${shrink})`;
  };

  // مكان الزر الأصلي من غير أي transform — بنقيسه مرة ونعتمد عليه،
  // عشان لو الحركة لسه شغالة ما نغلطش في الحساب.
  function measureBase() {
    if (!notBtn) return;
    const prevTransform = notBtn.style.transform;
    const prevTransition = notBtn.style.transition;
    notBtn.style.transition = "none";
    notBtn.style.transform = "none";
    const rect = notBtn.getBoundingClientRect();
    notBtn.style.transform = prevTransform;
    notBtn.style.transition = prevTransition;
    base = { left: rect.left, top: rect.top, w: rect.width, h: rect.height };
  }

  function dodge(pointerX, pointerY) {
    if (reduced() || !base) return;
    dodges += 1;

    const pad = 14;
    const halfW = base.w / 2;
    const halfH = base.h / 2;
    const minX = pad + halfW;
    const maxX = Math.max(minX, window.innerWidth - pad - halfW);
    const minY = pad + halfH;
    const maxY = Math.max(minY, window.innerHeight - pad - halfH);

    let bestX = minX;
    let bestY = minY;
    let bestScore = -1;
    for (let i = 0; i < 10; i += 1) {
      const cx = minX + Math.random() * (maxX - minX);
      const cy = minY + Math.random() * (maxY - minY);
      const distance = Math.hypot(cx - pointerX, cy - pointerY);
      if (distance > bestScore) {
        bestScore = distance;
        bestX = cx;
        bestY = cy;
      }
    }

    setOffset(bestX - (base.left + halfW), bestY - (base.top + halfH));
    notBtn.classList.toggle("is-dodging", dodges > 2);
  }

  function teaseLove() {
    choices.classList.remove("is-wrong");
    void choices.offsetWidth;
    choices.classList.add("is-wrong");
    window.setTimeout(() => choices.classList.remove("is-wrong"), 700);
  }

  if (notBtn) {
    notBtn.style.transform = "translate3d(0,0,0)";
    measureBase();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureBase);

    notBtn.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch" || dodges > 6) return;
      dodge(event.clientX, event.clientY);
    });

    notBtn.addEventListener(
      "pointerdown",
      (event) => {
        if (event.pointerType === "touch" && dodges <= 6) {
          event.preventDefault();
          dodge(event.clientX, event.clientY);
        }
      },
      { passive: false }
    );

    notBtn.addEventListener("click", (event) => {
      if (event.detail === 0 || dodges > 6) {
        teaseLove();
        return;
      }
      dodge(event.clientX, event.clientY);
    });

    window.addEventListener(
      "resize",
      () => {
        setOffset(0, 0);
        measureBase();
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------ *
   * 3) الظهور عند التمرير
   * ------------------------------------------------------------------ */
  const revealables = $$("[data-reveal]");

  if ("IntersectionObserver" in window && !reduced()) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-in"));
  }

  /* ------------------------------------------------------------------ *
   * 4) البارالاكس + شريط التقدم (حلقة واحدة)
   * ------------------------------------------------------------------ */
  const parallaxEls = $$("[data-parallax]");
  let ticking = false;

  function onFrame() {
    ticking = false;
    const y = window.scrollY;

    for (const el of parallaxEls) {
      const speed = parseFloat(el.dataset.parallax) || 0;
      const box = el.parentElement.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) continue;
      el.style.transform = `translate3d(0, ${(y * speed).toFixed(2)}px, 0)`;
    }

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${p})`;
    }
  }

  function requestFrame() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onFrame);
  }

  if (!reduced()) {
    window.addEventListener("scroll", requestFrame, { passive: true });
    window.addEventListener("resize", requestFrame, { passive: true });
    onFrame();
  }

  /* ------------------------------------------------------------------ *
   * 5) أثر المؤشر
   * ------------------------------------------------------------------ */
  const trail = $("#trail");
  const symbols = ["💗", "💕", "✨"];
  let lastSpawn = 0;
  let spawnCount = 0;

  if (trail && !reduced() && finePointer()) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType === "touch") return;
        const now = performance.now();
        if (now - lastSpawn < 95) return;
        if (trail.childElementCount > 10) return;
        lastSpawn = now;

        const dot = document.createElement("i");
        dot.textContent = symbols[spawnCount % symbols.length];
        spawnCount += 1;
        dot.style.left = `${event.clientX}px`;
        dot.style.top = `${event.clientY}px`;
        trail.appendChild(dot);
        dot.addEventListener("animationend", () => dot.remove(), { once: true });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------ *
   * 6) معرض الصور + اللايت بوكس
   * ------------------------------------------------------------------ */
  const shots = [
    { src: "assets/photos/photo-1-896.webp", w: 896, h: 1200 },
    { src: "assets/photos/photo-2-896.webp", w: 896, h: 1200 },
    { src: "assets/photos/photo-3-941.webp", w: 941, h: 1672 }
  ];

  const dialog = $("#lightbox");
  const lbImg = $("#lb-img");
  const lbCap = $("#lb-cap");
  let current = 0;
  let lastFocused = null;

  function renderSlide(index) {
    const total = shots.length;
    current = (index + total) % total;
    const data = shots[current];
    lbImg.src = data.src;
    lbImg.width = data.w;
    lbImg.height = data.h;
    const capEl = $$(".shot-cap")[current];
    const imgEl = $$(".shot-frame img")[current];
    lbCap.textContent = capEl ? capEl.textContent : "";
    lbImg.alt = imgEl ? imgEl.alt : "";
    // إعادة تشغيل أنيميشن الدخول
    lbImg.style.animation = "none";
    void lbImg.offsetWidth;
    lbImg.style.animation = "";
  }

  function openLightbox(index) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    lastFocused = document.activeElement;
    renderSlide(index);
    dialog.showModal();
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!dialog || !dialog.open) return;
    dialog.close();
    document.body.style.overflow = "";
    if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
  }

  $$(".shot-btn").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(Number(btn.dataset.index) || 0));
  });

  if (dialog) {
    $("#lb-close").addEventListener("click", closeLightbox);
    $("#lb-prev").addEventListener("click", () => renderSlide(current - 1));
    $("#lb-next").addEventListener("click", () => renderSlide(current + 1));

    dialog.addEventListener("close", () => {
      document.body.style.overflow = "";
    });

    // الضغط على الخلفية يقفل
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeLightbox();
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(current - 1);
      }
    });

    // سحب بالإصبع
    let startX = 0;
    let startY = 0;
    dialog.addEventListener(
      "touchstart",
      (event) => {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      },
      { passive: true }
    );
    dialog.addEventListener(
      "touchend",
      (event) => {
        const touch = event.changedTouches[0];
        const dX = touch.clientX - startX;
        const dY = touch.clientY - startY;
        if (Math.abs(dX) < 46 || Math.abs(dX) < Math.abs(dY)) return;
        renderSlide(current + (dX < 0 ? 1 : -1));
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------ *
   * 7) الهدية
   * ------------------------------------------------------------------ */
  const giftBtn = $("#gift-btn");
  const giftArt = $("#gift-art");
  const giftMessage = $("#gift-message");
  const giftLabel = $("#gift-btn-label");
  let giftOpen = false;

  if (giftArt && !reduced()) giftArt.classList.add("is-breathe");

  function toggleGift() {
    giftOpen = !giftOpen;
    giftBtn.setAttribute("aria-expanded", String(giftOpen));
    giftMessage.setAttribute("aria-hidden", String(!giftOpen));
    giftMessage.classList.toggle("is-open", giftOpen);
    giftArt.classList.toggle("is-open", giftOpen);
    giftLabel.textContent = giftOpen ? "Close Your Gift" : "Open Your Gift";

    if (giftOpen && !reduced()) {
      const box = giftArt.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.height / 2, 120, 1.15, 15);
      window.setTimeout(() => {
        burst(0, window.innerHeight * 0.82, 50, 0.7, 13, 55);
        burst(window.innerWidth, window.innerHeight * 0.82, 50, 0.7, 13, 125);
      }, 180);
    }
  }

  if (giftBtn) giftBtn.addEventListener("click", toggleGift);

  /* ------------------------------------------------------------------ *
   * 8) الكونفيتي — كوده هنا، مش مكتبة
   * ------------------------------------------------------------------ */
  const canvas = $("#confetti");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const COLORS = ["#C2446A", "#E4698C", "#F0C3CD", "#E3C69A", "#B0823F", "#FFF3E9"];
  let particles = [];
  let animation = null;
  let lastTime = 0;

  function sizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function burst(x, y, count, spread, power, angleDeg) {
    if (!ctx || reduced()) return;
    sizeCanvas();
    canvas.classList.add("is-on");

    for (let i = 0; i < count; i += 1) {
      const angle =
        angleDeg === undefined
          ? -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * spread
          : (angleDeg * Math.PI) / 180 + (Math.random() - 0.5) * spread;
      const speed = power * (0.45 + Math.random() * 0.85);
      const size = 5 + Math.random() * 7;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.2,
        w: size,
        h: size * (0.45 + Math.random() * 0.9),
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.28,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        round: Math.random() < 0.25,
        life: 1,
        decay: 0.006 + Math.random() * 0.006
      });
    }

    if (!animation) {
      lastTime = 0;
      animation = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    if (!ctx) return;
    const dt = lastTime ? Math.min((now - lastTime) / 16.667, 2.4) : 1;
    lastTime = now;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.34 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.life -= p.decay * dt;

      if (p.life <= 0 || p.y > window.innerHeight + 60) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.6);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    if (particles.length) {
      animation = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(animation);
      animation = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      canvas.classList.remove("is-on");
    }
  }

  /* ------------------------------------------------------------------ *
   * 9) تفاصيل صغيرة
   * ------------------------------------------------------------------ */
  // الزينة بتقف لما التاب مش ظاهر (توفير بطارية)
  document.addEventListener("visibilitychange", () => {
    $$(".amb-i").forEach((petal) => {
      petal.style.animationPlayState = document.hidden ? "paused" : "running";
    });
  });

  // مفيش طلبات خارجية، بس نتأكد إن الخطوط اتحملت قبل ما نبدأ الحركة الثقيلة
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => root.classList.add("fonts-ready"));
  }
})();
