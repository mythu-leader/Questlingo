(function () {
  "use strict";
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

      const heroTitle = document.querySelector(".hero h1");
      if (heroTitle && cfg.heroTitle) heroTitle.textContent = cfg.heroTitle;

      const heroSub = document.querySelector(".hero p");
      if (heroSub && cfg.heroSubtitle) heroSub.textContent = cfg.heroSubtitle;

      const footerP = document.querySelector("footer p");
      if (footerP && cfg.footerText) footerP.textContent = cfg.footerText;
    })
    .catch(function () {});
})();
