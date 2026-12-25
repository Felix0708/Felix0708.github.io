(() => {
  const root = document.documentElement;
  const THEME_KEY = "dongchul-theme";

  // 1. Theme toggle (light editorial default, persists user choice)
  const themeBtn = document.getElementById("themeToggle");
  const syncThemeLabel = () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    if (!themeBtn) return;
    themeBtn.textContent = isDark ? "라이트" : "다크";
    themeBtn.setAttribute("aria-pressed", String(isDark));
  };
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  // 2. Mobile menu toggle
  const menuBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuBtn?.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.textContent = open ? "닫기 ×" : "메뉴 +";
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  navLinks?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      if (menuBtn) {
        menuBtn.textContent = "메뉴 +";
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  });

  // 3. Expand / Collapse All Accordions
  const expandAllBtn = document.getElementById("expandAllBtn");
  const allDetails = Array.from(document.querySelectorAll("details.acc"));
  let allExpanded = false;
  expandAllBtn?.addEventListener("click", () => {
    allExpanded = !allExpanded;
    allDetails.forEach((d) => { d.open = allExpanded; });
    expandAllBtn.textContent = allExpanded ? "모두 접기" : "모두 펼치기";
  });

  // 4. Print / PDF export — auto-expand all details for clean ATS PDF output
  const printBtn = document.getElementById("printPdfBtn");
  let prevStates = null;
  const openAllForPrint = () => {
    prevStates = allDetails.map((d) => d.open);
    allDetails.forEach((d) => { d.open = true; });
  };
  const restoreAfterPrint = () => {
    if (!prevStates) return;
    allDetails.forEach((d, i) => { d.open = prevStates[i]; });
    prevStates = null;
  };
  window.addEventListener("beforeprint", openAllForPrint);
  window.addEventListener("afterprint", restoreAfterPrint);
  printBtn?.addEventListener("click", () => {
    openAllForPrint();
    window.print();
  });

  // 5. Interactive Tech Stack Rationale Chips (XSS-safe DOM nodes, scoped per entry-left)
  document.querySelectorAll(".entry-left").forEach((panel) => {
    const chips = panel.querySelectorAll(".chip[data-note]");
    const noteBox = panel.querySelector(".chip-note");
    if (!noteBox) return;

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const wasOpen = chip.getAttribute("aria-expanded") === "true";
        chips.forEach((c) => c.setAttribute("aria-expanded", "false"));
        noteBox.textContent = "";
        if (wasOpen) {
          noteBox.classList.remove("open");
        } else {
          chip.setAttribute("aria-expanded", "true");
          const strong = document.createElement("strong");
          strong.textContent = chip.textContent;
          noteBox.append(strong, document.createTextNode(` — ${chip.dataset.note}`));
          noteBox.classList.add("open");
        }
      });
    });
  });

  // 6. Native <dialog> lightbox for project screenshots
  const dialog = document.getElementById("imageViewer");
  const dialogImg = document.getElementById("dialogImg");
  const dialogTitle = document.getElementById("dialogTitle");
  const dialogClose = document.getElementById("dialogClose");
  document.querySelectorAll("[data-zoom-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!dialog || !dialogImg || !dialogTitle) return;
      dialogImg.src = trigger.dataset.zoomSrc;
      dialogImg.alt = trigger.dataset.zoomAlt || "";
      dialogTitle.textContent = trigger.dataset.zoomTitle || "화면 확대";
      dialog.showModal();
    });
  });
  dialogClose?.addEventListener("click", () => dialog?.close());
  dialog?.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  // 7. Deep evidence anchor links automatically open target <details>
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href").slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target && target.tagName === "DETAILS") {
        target.open = true;
      }
    });
  });

  // 8. Timeline filter toggle (Career only vs All)
  const tlButtons = document.querySelectorAll("[data-tl-filter]");
  const soloRows = document.querySelectorAll(".tl-row[data-kind='solo']");
  tlButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tlButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.dataset.tlFilter;
      soloRows.forEach((row) => {
        row.classList.toggle("hidden", mode === "career");
      });
    });
  });

  // 9. Scroll spy for top nav, right-edge section ruler, and reading progress bar
  const sections = Array.from(document.querySelectorAll("section[data-nav]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const rulerItems = Array.from(document.querySelectorAll(".ruler-item"));
  const progressBar = document.getElementById("readingProgress");

  const updateScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))}%`;
    }

    let currentId = sections[0]?.id || "";
    const offset = window.scrollY + 180;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) currentId = sec.id;
    }

    navAnchors.forEach((a) => {
      a.setAttribute("aria-current", a.getAttribute("href") === `#${currentId}` ? "true" : "false");
    });
    rulerItems.forEach((item) => {
      item.classList.toggle("active", item.dataset.target === currentId);
    });
  };

  rulerItems.forEach((item) => {
    item.addEventListener("click", () => {
      const target = document.getElementById(item.dataset.target);
      target?.scrollIntoView({ behavior: "smooth" });
    });
  });

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
})();
