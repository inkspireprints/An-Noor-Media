/* ==========================================================================
   AN-NOORIAN MEDIA — INTERACTIVE LANDING SCRIPT
   ========================================================================== */

(function () {
  const STORAGE_KEY = "annoorian_media_joined_channels_v1";

  const toastBanner = document.getElementById("toastBanner");
  let toastTimer = null;

  function showToast(message) {
    if (!toastBanner) return;
    toastBanner.textContent = message;
    toastBanner.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastBanner.classList.remove("show");
    }, 3000);
  }

  // --------------------------------------------------------------------------
  // 1. Scroll Reveal Animations
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("active"));
  }

  // --------------------------------------------------------------------------
  // 2. Community Supporter Checklist (Persisted in localStorage)
  // --------------------------------------------------------------------------
  const trackerCount = document.getElementById("trackerCount");
  const trackerFill = document.getElementById("trackerFill");
  const trackerHint = document.getElementById("trackerHint");
  const visitLinks = document.querySelectorAll("[data-visit]");

  function loadJoinedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        facebook: Boolean(parsed.facebook),
        instagram: Boolean(parsed.instagram),
        youtube: Boolean(parsed.youtube)
      };
    } catch {
      return { facebook: false, instagram: false, youtube: false };
    }
  }

  function saveJoinedState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be unavailable in private browsing
    }
  }

  let joinedState = loadJoinedState();
  let celebratedAllThree = joinedState.facebook && joinedState.instagram && joinedState.youtube;

  function updateTrackerUI() {
    const count = ["facebook", "instagram", "youtube"].filter((key) => joinedState[key]).length;
    const pct = Math.round((count / 3) * 100);

    if (trackerCount) {
      trackerCount.textContent = count === 3 ? "3 / 3 Joined — JazakAllahu Khairan!" : `${count} / 3 Joined`;
    }
    if (trackerFill) {
      trackerFill.style.width = `${pct}%`;
    }
    if (trackerHint) {
      if (count === 0) {
        trackerHint.textContent = "Tap Follow & Subscribe on each channel above to show your support!";
      } else if (count < 3) {
        trackerHint.textContent = `Awesome! ${3 - count} more channel${3 - count === 1 ? "" : "s"} left to complete your support.`;
      } else {
        trackerHint.textContent = "Official An-Noorian Supporter! Thank you for supporting our students & school.";
      }
    }

    if (count === 3 && !celebratedAllThree) {
      celebratedAllThree = true;
      burstCelebrationParticles();
      showToast("All 3 channels joined! Thank you for supporting An-Noorian Media!");
    } else if (count < 3) {
      celebratedAllThree = false;
    }
  }

  function setChannelJoined(platform, value) {
    if (!platform || !(platform in joinedState)) return;
    joinedState[platform] = value;
    saveJoinedState(joinedState);
    updateTrackerUI();
  }

  visitLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const platform = link.getAttribute("data-visit");
      setChannelJoined(platform, true);
    });
  });

  updateTrackerUI();

  // --------------------------------------------------------------------------
  // 3. Ambient Royal-Blue & Gold Stardust Canvas
  // --------------------------------------------------------------------------
  const canvas = document.getElementById("particlesCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let particles = [];
  let burstParticles = [];

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createAmbientParticle() {
    const isGold = Math.random() > 0.42;
    return {
      x: Math.random() * (canvas ? canvas.width : window.innerWidth),
      y: Math.random() * (canvas ? canvas.height : window.innerHeight),
      r: Math.random() * 2 + 0.8,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(Math.random() * 0.35 + 0.1),
      alpha: Math.random() * 0.45 + 0.15,
      color: isGold ? "240, 185, 41" : "59, 147, 224"
    };
  }

  function burstCelebrationParticles() {
    if (!canvas || prefersReducedMotion) return;
    const cx = canvas.width / 2;
    const cy = Math.min(canvas.height * 0.45, 360);
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      const speed = Math.random() * 4.5 + 2;
      const isGold = i % 2 === 0;
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: Math.random() * 3.2 + 2,
        life: 1,
        color: isGold ? "240, 185, 41" : "59, 147, 224"
      });
    }
  }

  function animateCanvas() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fill();
    }

    burstParticles = burstParticles.filter((b) => b.life > 0.02);
    for (const b of burstParticles) {
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.life *= 0.96;

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${b.color}, ${b.life})`;
      ctx.fill();
    }

    requestAnimationFrame(animateCanvas);
  }

  if (canvas && ctx && !prefersReducedMotion) {
    resizeCanvas();
    const count = window.innerWidth < 640 ? 28 : 48;
    particles = Array.from({ length: count }, createAmbientParticle);
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(animateCanvas);
  }
})();
