(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const year = document.getElementById("year");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const certificateDialog = document.getElementById("certificate-dialog");
  const certificateImage = document.getElementById("certificate-image");
  const certificateTitle = document.getElementById("certificate-dialog-title");
  const certificateClose = document.getElementById("certificate-close");

  const setThemeColor = (theme) => {
    themeColor?.setAttribute("content", theme === "dark" ? "#20252a" : "#f7f3e6");
  };

  const updateThemeButton = () => {
    if (!themeToggle) return;
    const dark = root.dataset.theme === "dark";
    themeToggle.textContent = dark ? "☀" : "☾";
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    setThemeColor(dark ? "dark" : "light");
  };

  const saveTheme = (theme) => {
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme still works for the current page even if storage is unavailable.
    }
  };

  const closeMenu = () => {
    navLinks?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
  };

  const setActiveSection = (id) => {
    document.querySelectorAll('.nav-links a[data-section]').forEach((link) => {
      const active = link.dataset.section === id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  if (year) year.textContent = new Date().getFullYear();
  updateThemeButton();

  themeToggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    saveTheme(next);
    updateThemeButton();
  });

  menuToggle?.addEventListener("click", () => {
    if (!navLinks) return;
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });

  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navLinks?.classList.contains("open")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!navLinks?.classList.contains("open")) return;
    if (navLinks.contains(event.target) || menuToggle?.contains(event.target)) return;
    closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1040) closeMenu();
  });

  const projectButtons = [...document.querySelectorAll(".project-toggle")];

  const closeProjectPanel = (button) => {
    const panel = document.getElementById(button.dataset.target || "");
    if (!panel) return;
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.textContent = button.dataset.closedLabel || "Details";
  };

  projectButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.dataset.target || "");
      if (!panel) return;

      const opening = panel.hidden;

      if (opening) {
        projectButtons.forEach((otherButton) => {
          if (otherButton !== button) closeProjectPanel(otherButton);
        });
        panel.hidden = false;
        button.setAttribute("aria-expanded", "true");
        button.textContent = button.dataset.openLabel || "Close";
      } else {
        closeProjectPanel(button);
      }
    });
  });

  const openCertificate = (button) => {
    if (!certificateDialog || !certificateImage || !certificateTitle) return;

    const src = button.dataset.certificate;
    const title = button.dataset.title || "Certificate";
    const rotation = button.dataset.rotation || "0";
    if (!src) return;

    if (typeof certificateDialog.showModal !== "function") {
      window.open(src, "_blank", "noopener,noreferrer");
      return;
    }

    certificateTitle.textContent = title;
    certificateImage.src = src;
    certificateImage.alt = `${title} certificate awarded to Siam Ibne Sarwar`;
    certificateImage.dataset.rotation = rotation;
    document.body.classList.add("dialog-open");
    certificateDialog.showModal();
  };

  document.querySelectorAll(".certificate-button").forEach((button) => {
    button.addEventListener("click", () => openCertificate(button));
  });

  certificateClose?.addEventListener("click", () => certificateDialog?.close());

  certificateDialog?.addEventListener("click", (event) => {
    if (event.target === certificateDialog) certificateDialog.close();
  });

  certificateDialog?.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    if (certificateImage) {
      certificateImage.removeAttribute("src");
      certificateImage.removeAttribute("data-rotation");
      certificateImage.alt = "";
    }
  });

  const sections = [...document.querySelectorAll("main section[id]")];
  if ("IntersectionObserver" in window && sections.length) {
    const visible = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
        else visible.delete(entry.target.id);
      });

      if (visible.size) {
        const [id] = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
        setActiveSection(id);
      }
    }, {
      rootMargin: "-22% 0px -58% 0px",
      threshold: [0.05, 0.2, 0.5, 0.8]
    });

    sections.forEach((section) => observer.observe(section));
  }

  window.addEventListener("scroll", () => {
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 4) {
      const lastSection = sections.at(-1);
      if (lastSection) setActiveSection(lastSection.id);
    }
  }, { passive: true });
})();
