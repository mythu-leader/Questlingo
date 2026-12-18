(function () {
  "use strict";

  function applyFont(fontUrl, fontFamily) {
    if (fontUrl && !document.querySelector('link[data-ql-font="1"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = fontUrl;
      link.setAttribute("data-ql-font", "1");
      document.head.appendChild(link);
    }
    if (fontFamily) {
      document.documentElement.style.setProperty("--ql-font", fontFamily);
    }
  }

  function applyHeroMotion(cfg) {
    const rootEl = document.documentElement;
    const hero = document.querySelector(".hero");
    if (!hero) return;

    if (cfg.heroOverlay) {
      rootEl.style.setProperty("--ql-hero-overlay", cfg.heroOverlay);
    }

    const images = [cfg.heroImage, cfg.heroImage2].filter(Boolean);
    if (!images.length) return;

    let idx = 0;
    rootEl.style.setProperty("--ql-hero-img", 'url("' + images[0] + '")');

    if (images.length > 1) {
      setInterval(function () {
        idx = (idx + 1) % images.length;
        hero.classList.add("is-fading");
        setTimeout(function () {
          rootEl.style.setProperty("--ql-hero-img", 'url("' + images[idx] + '")');
          hero.classList.remove("is-fading");
        }, 350);
      }, 7000);
    }
  }

  fetch("assets/config/theme.json?t=" + Date.now(), { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("No theme config");
      return res.json();
    })
    .then(function (cfg) {
      const rootEl = document.documentElement;
      if (cfg.theme) rootEl.setAttribute("data-theme", cfg.theme);
      if (cfg.primary) rootEl.style.setProperty("--ql-primary", cfg.primary);
      if (cfg.bg) rootEl.style.setProperty("--ql-bg", cfg.bg);
      if (cfg.heroStart) rootEl.style.setProperty("--ql-hero-start", cfg.heroStart);
      if (cfg.heroEnd) rootEl.style.setProperty("--ql-hero-end", cfg.heroEnd);

      applyFont(cfg.fontUrl, cfg.fontFamily);
      applyHeroMotion(cfg);

      const heroTitle = document.querySelector(".hero h1");
      if (heroTitle && cfg.heroTitle) heroTitle.textContent = cfg.heroTitle;

      const heroSub = document.querySelector(".hero p");
      if (heroSub && cfg.heroSubtitle) heroSub.textContent = cfg.heroSubtitle;

      const footerP = document.querySelector("footer p");
      if (footerP && cfg.footerText) footerP.textContent = cfg.footerText;
    })
    .catch(function () {});
})();
