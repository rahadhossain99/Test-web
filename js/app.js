/* ==========================================================================
   Material 3 Expressive Portfolio — Interactive Engine (js/app.js)
   ========================================================================== */

(() => {
  const root = document.documentElement;
  const CONFIG = window.SITE_CONFIG || {};
  const I18N = window.SITE_I18N || {};
  const PROJECTS = window.PROJECTS_DATA || [];

  const ICON_SVGS = {
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"></path></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
  };

  let currentLang = localStorage.getItem("m3_full_lang") || "bn";
  let currentTheme = localStorage.getItem("m3_full_theme") || "light";
  let currentSeed = localStorage.getItem("m3_full_seed") || "indigo";
  let currentFilter = "all";

  // 1. Theme & Dynamic Color Seed Management
  function applyTheme(theme) {
    currentTheme = theme;
    root.setAttribute("data-theme", theme);
    localStorage.setItem("m3_full_theme", theme);
  }

  function applySeed(seed) {
    currentSeed = seed;
    root.setAttribute("data-seed", seed);
    localStorage.setItem("m3_full_seed", seed);
    document.querySelectorAll("[data-seed-btn]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.seedBtn === seed);
    });
  }

  function applyLang(lang) {
    currentLang = lang;
    root.lang = lang;
    localStorage.setItem("m3_full_lang", lang);
    const dict = I18N[lang] || I18N.bn;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    const langLabel = document.getElementById("langLabel");
    if (langLabel) langLabel.textContent = lang === "bn" ? "EN" : "বাংলা";
    renderProjects();
    updateClock();
  }

  // 2. Render Interactive Project Cards
  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    if (!grid) return;
    const dict = I18N[currentLang] || I18N.bn;

    grid.innerHTML = "";
    PROJECTS.forEach((proj, idx) => {
      const match = currentFilter === "all" || proj.category === currentFilter;
      if (!match) return;

      const copy = proj[currentLang] || proj.bn;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "project-card is-pop ripple-target";
      card.style.animationDelay = `${idx * 45}ms`;
      card.innerHTML = `
        <div class="project-top">
          <div class="project-icon ${proj.tone}" aria-hidden="true">${ICON_SVGS[proj.icon] || ICON_SVGS.sparkles}</div>
          <span class="project-tag">${proj.tag}</span>
        </div>
        <h3 class="project-title">${proj.title}</h3>
        <p class="project-desc">${copy.summary}</p>
        <span class="project-cta">${dict.viewDetails} ${ICON_SVGS.arrow}</span>
      `;
      card.addEventListener("click", () => openProjectModal(proj));
      grid.appendChild(card);
    });
    bindRipples();
  }

  // 3. Project Detail Modal Sheet
  const modalBackdrop = document.getElementById("projectModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalTag = document.getElementById("modalTag");
  const modalDesc = document.getElementById("modalDesc");
  const modalFeatures = document.getElementById("modalFeatures");
  const modalStack = document.getElementById("modalStack");
  const modalGithub = document.getElementById("modalGithub");

  function openProjectModal(proj) {
    if (!modalBackdrop) return;
    const copy = proj[currentLang] || proj.bn;
    modalTitle.textContent = proj.title;
    modalTag.textContent = proj.tag;
    modalDesc.textContent = copy.summary;
    modalFeatures.innerHTML = copy.features.map((f) => `<li>${f}</li>`).join("");
    modalStack.innerHTML = proj.stack.map((s) => `<li class="skill-chip">${s}</li>`).join("");
    modalGithub.href = proj.url;
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.getElementById("modalCloseBtn")?.addEventListener("click", closeProjectModal);
  document.getElementById("modalCloseIcon")?.addEventListener("click", closeProjectModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeProjectModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProjectModal();
  });

  // 4. Filter Chips
  document.querySelectorAll(".filter-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll(".filter-chip").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-selected", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderProjects();
    });
  });

  // 5. Live Bangladesh Clock
  function updateClock() {
    const el = document.getElementById("localClock");
    if (!el) return;
    try {
      const formatted = new Intl.DateTimeFormat(currentLang === "bn" ? "bn-BD" : "en-US", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
      el.textContent = `BD · ${formatted}`;
    } catch {
      el.textContent = "BD · GMT+6";
    }
  }
  setInterval(updateClock, 30000);

  // 6. Interactive M3 Expressive Shape & Spring Lab
  const shapeSteps = [0, 4, 8, 12, 16, 20, 28, 32, 48, 74];
  const radiusRange = document.getElementById("radiusRange");
  const radiusValue = document.getElementById("radiusValue");
  const labBox = document.getElementById("labMorphBox");
  const labBounceBtn = document.getElementById("labBounceBtn");

  function triggerLabBounce() {
    if (!labBox) return;
    labBox.classList.remove("is-bounced");
    void labBox.offsetWidth;
    labBox.classList.add("is-bounced");
    setTimeout(() => labBox.classList.remove("is-bounced"), 380);
  }

  radiusRange?.addEventListener("input", () => {
    const px = shapeSteps[Number(radiusRange.value)] ?? 28;
    const label = px === 74 ? "Full" : `${px}dp`;
    if (radiusValue) radiusValue.textContent = label;
    if (labBox) labBox.style.borderRadius = px === 74 ? "9999px" : `${px}px`;
  });

  labBox?.addEventListener("click", triggerLabBounce);
  labBounceBtn?.addEventListener("click", triggerLabBounce);

  // 7. M3 State-Layer Ripple Effect
  function bindRipples() {
    document.querySelectorAll(".ripple-target").forEach((el) => {
      if (el.dataset.rippleBound) return;
      el.dataset.rippleBound = "1";
      el.addEventListener("pointerdown", (e) => {
        const rect = el.getBoundingClientRect();
        const ink = document.createElement("span");
        const size = Math.max(rect.width, rect.height);
        ink.className = "ripple-ink";
        ink.style.width = `${size}px`;
        ink.style.height = `${size}px`;
        ink.style.left = `${e.clientX - rect.left - size / 2}px`;
        ink.style.top = `${e.clientY - rect.top - size / 2}px`;
        el.appendChild(ink);
        setTimeout(() => ink.remove(), 550);
      });
    });
  }

  // 8. M3 Snackbar + Clipboard + Contact Form
  let snackTimer = null;
  function showSnackbar(msg) {
    const bar = document.getElementById("snackbar");
    const txt = document.getElementById("snackbarText");
    if (!bar || !txt) return;
    txt.textContent = msg;
    bar.classList.add("is-visible");
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => bar.classList.remove("is-visible"), 2800);
  }

  async function copyText(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showSnackbar(msg);
  }

  document.getElementById("copyEmailBtn")?.addEventListener("click", () => {
    const dict = I18N[currentLang] || I18N.bn;
    copyText(CONFIG.email, dict.copiedEmail);
  });

  document.getElementById("contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const dict = I18N[currentLang] || I18N.bn;
    const name = document.getElementById("fieldName")?.value.trim();
    const email = document.getElementById("fieldEmail")?.value.trim();
    const msg = document.getElementById("fieldMsg")?.value.trim();

    if (!name || !email || !msg) {
      showSnackbar(dict.formError);
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
    showSnackbar(dict.formSuccess);
    window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
    e.target.reset();
  });

  // 9. Scroll-Spy Navigation + Scroll-to-Top FAB + Reveal Animations
  const scrollFab = document.getElementById("scrollFab");
  const navTargets = ["top", "about", "projects", "journey", "contact"];

  function handleScroll() {
    if (scrollFab) {
      scrollFab.classList.toggle("is-visible", window.scrollY > 360);
    }
    let activeId = "top";
    for (const id of navTargets) {
      const sec = document.getElementById(id);
      if (sec && sec.getBoundingClientRect().top <= 160) activeId = id;
    }
    document.querySelectorAll("[data-nav-target]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.navTarget === activeId);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  scrollFab?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  // 10. Event Bindings & Boot
  document.getElementById("themeToggle")?.addEventListener("click", () => {
    applyTheme(currentTheme === "light" ? "dark" : "light");
  });
  document.getElementById("langToggle")?.addEventListener("click", () => {
    applyLang(currentLang === "bn" ? "en" : "bn");
  });
  document.querySelectorAll("[data-seed-btn]").forEach((btn) => {
    btn.addEventListener("click", () => applySeed(btn.dataset.seedBtn));
  });

  applyTheme(currentTheme);
  applySeed(currentSeed);
  applyLang(currentLang);
  bindRipples();
  handleScroll();
})();
