(() => {
  "use strict";

  const GITHUB_USER = "DamienOdah";
  const GITHUB_REPOS_CACHE_KEY = "damien-portfolio-github-repos-v2";
  const GITHUB_PROFILE_CACHE_KEY = "damien-portfolio-github-profile-v2";
  const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000;

  /* 1. Theme switcher (dark default, light optional) */
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;

  const getCurrentTheme = () =>
    root.getAttribute("data-theme") === "light" ? "light" : "dark";

  const syncThemeButton = () => {
    if (!themeToggle) return;
    const isLight = getCurrentTheme() === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Activer le thème sombre" : "Activer le thème clair"
    );
  };

  syncThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = getCurrentTheme() === "light" ? "dark" : "light";
      root.setAttribute("data-theme", nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch (e) {}
      syncThemeButton();
    });
  }

  /* 2. Accessible mobile navigation */
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Ouvrir le menu");
      navigation.classList.remove("open");
    };

    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
      navigation.classList.toggle("open", !isOpen);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navigation.classList.contains("open")) {
        closeMenu();
        menuButton.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navigation.classList.contains("open") &&
        !navigation.contains(event.target) &&
        !menuButton.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.matchMedia("(min-width: 769px)").addEventListener("change", closeMenu);

    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
  }

  /* 3. Reveal animations & active section highlight */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealItems = [...document.querySelectorAll(".reveal")];

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;

        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${visible.target.id}`;
          link.classList.toggle("active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      },
      { rootMargin: "-25% 0px -55%", threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* 4. Projects catalog, search, filter & interactive detail modal */
  const projectGrid = document.getElementById("project-grid");
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const searchInput = document.getElementById("project-search");
  const projectsCount = document.getElementById("projects-count");
  const emptyState = document.getElementById("projects-empty");
  const modal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");

  let projectsStore = [];

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const extractStoreFromDom = () => {
    if (!projectGrid) return [];
    return [...projectGrid.querySelectorAll(".project-card")].map((card) => ({
      id: card.dataset.projectId || "",
      title: card.querySelector("h3")?.textContent.trim() || "",
      category: card.dataset.category || "academique",
      categoryLabel: card.querySelector(".category")?.textContent.trim() || "",
      status: card.dataset.status || "termine",
      statusLabel: card.querySelector(".project-status-note")?.textContent.trim() || "",
      summary: card.querySelector(":scope > p")?.textContent.trim() || "",
      details: card.querySelector(":scope > p")?.textContent.trim() || "",
      tags: [...card.querySelectorAll(".tag-list li")].map((li) => li.textContent.trim()),
      repoUrl: card.querySelector(".project-link")?.getAttribute("href") || null
    }));
  };

  projectsStore = extractStoreFromDom();

  const renderProjectCard = (project) => {
    const categoryClass =
      project.category === "personnel" ? "category category-personal" : "category";
    const tagsHtml = (project.tags || [])
      .map((tag) => `<li>${escapeHtml(tag)}</li>`)
      .join("");

    const actionRight = project.repoUrl
      ? `<a class="project-link" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">Voir sur GitHub</a>`
      : `<span class="project-status-note">${escapeHtml(project.statusLabel || "Dépôt à venir")}</span>`;

    return `
      <article class="project-card reveal is-visible" data-project-id="${escapeHtml(project.id)}" data-category="${escapeHtml(project.category)}" data-status="${escapeHtml(project.status)}">
        <div class="card-meta"><span>${escapeHtml(project.id)}</span><span class="${categoryClass}">${escapeHtml(project.categoryLabel)}</span></div>
        <h3>${escapeHtml(project.title)}</h3>
        <p>${escapeHtml(project.summary)}</p>
        <ul class="tag-list" aria-label="Technologies utilisées">${tagsHtml}</ul>
        <div class="card-actions">
          <button class="card-detail-btn" type="button" data-open-project="${escapeHtml(project.id)}">Détails techniques</button>
          ${actionRight}
        </div>
      </article>
    `;
  };

  const openProjectModal = (projectId) => {
    if (!modal) return;
    const project = projectsStore.find((item) => item.id === projectId);
    if (!project) return;

    const metaEl = document.getElementById("modal-meta");
    const titleEl = document.getElementById("modal-title");
    const summaryEl = document.getElementById("modal-summary");
    const detailsEl = document.getElementById("modal-details");
    const tagsEl = document.getElementById("modal-tags");
    const footerEl = document.getElementById("modal-footer");

    if (metaEl) metaEl.textContent = `${project.id} · ${project.categoryLabel.toUpperCase()}`;
    if (titleEl) titleEl.textContent = project.title;
    if (summaryEl) summaryEl.textContent = project.summary;
    if (detailsEl) detailsEl.textContent = project.details || project.summary;
    if (tagsEl) {
      tagsEl.innerHTML = (project.tags || [])
        .map((tag) => `<li>${escapeHtml(tag)}</li>`)
        .join("");
    }
    if (footerEl) {
      footerEl.innerHTML = project.repoUrl
        ? `<span class="project-status-note">Code hébergé sur GitHub</span><a class="button button-primary" href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer">Ouvrir sur GitHub ↗</a>`
        : `<span class="project-status-note">${escapeHtml(project.todo || "Dépôt GitHub en cours de préparation.")}</span>`;
    }

    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
  };

  if (modalClose && modal) {
    modalClose.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.close();
    });
  }

  if (projectGrid) {
    projectGrid.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-open-project]");
      if (btn) openProjectModal(btn.dataset.openProject);
    });
  }

  let activeFilter = "all";
  let searchQuery = "";

  const applyFilters = () => {
    if (!projectGrid) return;
    const cards = [...projectGrid.querySelectorAll(".project-card")];
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesFilter =
        activeFilter === "all" ||
        card.dataset.category === activeFilter ||
        card.dataset.status === activeFilter;

      const textContent = card.textContent.toLowerCase();
      const matchesSearch = !searchQuery || textContent.includes(searchQuery);

      const isVisible = matchesFilter && matchesSearch;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (projectsCount) {
      projectsCount.textContent = `${visibleCount} projet${visibleCount > 1 ? "s" : ""}`;
    }
    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      filterButtons.forEach((other) => {
        const isCurrent = other === btn;
        other.classList.toggle("is-active", isCurrent);
        other.setAttribute("aria-pressed", String(isCurrent));
      });
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      applyFilters();
    });
  }

  if (projectGrid && window.location.protocol !== "file:") {
    fetch("data/projects.json")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load projects.json");
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data.projects) || data.projects.length === 0) return;
        projectsStore = data.projects;
        projectGrid.innerHTML = projectsStore.map(renderProjectCard).join("");
        applyFilters();
      })
      .catch(() => {
        /* Fallback DOM cards stay visible */
      });
  }

  /* 5. Live GitHub Profile & Public Repositories */
  const githubGrid = document.getElementById("github-repos");
  const githubStats = document.getElementById("github-stats");

  const formatFrenchDate = (isoDate) => {
    try {
      return new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(new Date(isoDate));
    } catch (e) {
      return "";
    }
  };

  const renderGitHubProfile = (profile) => {
    if (!githubStats || !profile || typeof profile.public_repos !== "number") return;
    githubStats.innerHTML = `
      <div class="stat-pill"><span class="mono-label">DÉPÔTS PUBLICS</span><strong>${escapeHtml(profile.public_repos)}</strong></div>
      <div class="stat-pill"><span class="mono-label">ABONNÉS</span><strong>${escapeHtml(profile.followers ?? 0)}</strong></div>
      <div class="stat-pill"><span class="mono-label">PROFIL</span><strong>@${escapeHtml(profile.login || GITHUB_USER)}</strong></div>
    `;
  };

  const renderGitHubRepos = (repos) => {
    if (!githubGrid || !Array.isArray(repos) || repos.length === 0) return;
    githubGrid.innerHTML = repos
      .slice(0, 6)
      .map((repo) => {
        const language = repo.language || "Projet";
        const description = repo.description || "Dépôt technique sur mon profil GitHub.";
        const updatedLabel = repo.updated_at
          ? `Mis à jour le ${formatFrenchDate(repo.updated_at)}`
          : "";
        const badgeLabel = repo.stargazers_count > 0 ? `★ ${repo.stargazers_count}` : "Public";

        return `
          <article class="repo-card reveal is-visible">
            <div class="repo-meta">
              <span class="repo-lang"><span class="lang-dot" aria-hidden="true"></span>${escapeHtml(language)}</span>
              <span class="repo-badge">${escapeHtml(badgeLabel)}</span>
            </div>
            <h3>${escapeHtml(repo.name)}</h3>
            <p>${escapeHtml(description)}</p>
            ${updatedLabel ? `<p class="repo-updated">${escapeHtml(updatedLabel)}</p>` : ""}
            <a class="project-link" href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer">Ouvrir le dépôt</a>
          </article>
        `;
      })
      .join("");
  };

  const getCached = (key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.timestamp < GITHUB_CACHE_TTL_MS) {
        return parsed.payload;
      }
    } catch (e) {}
    return null;
  };

  const setCached = (key, payload) => {
    try {
      localStorage.setItem(key, JSON.stringify({ timestamp: Date.now(), payload }));
    } catch (e) {}
  };

  const loadGitHubData = async () => {
    if (!githubGrid && !githubStats) return;

    const cachedProfile = getCached(GITHUB_PROFILE_CACHE_KEY);
    const cachedRepos = getCached(GITHUB_REPOS_CACHE_KEY);

    if (cachedProfile) renderGitHubProfile(cachedProfile);
    if (cachedRepos) renderGitHubRepos(cachedRepos);
    if (cachedProfile && cachedRepos) return;

    try {
      const [profileRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=6&type=owner`)
      ]);

      if (profileRes.ok) {
        const profile = await profileRes.json();
        renderGitHubProfile(profile);
        setCached(GITHUB_PROFILE_CACHE_KEY, profile);
      }

      if (reposRes.ok) {
        const repos = await reposRes.json();
        const ownRepos = repos.filter((repo) => !repo.fork);
        if (ownRepos.length > 0) {
          renderGitHubRepos(ownRepos);
          setCached(GITHUB_REPOS_CACHE_KEY, ownRepos);
        }
      }
    } catch (e) {
      /* Fallback cards stay visible if offline or rate-limited */
    }
  };

  loadGitHubData();

  /* 6. Copy email helper */
  const copyButton = document.getElementById("copy-email");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      const email = copyButton.dataset.email || "damienodah0@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        if (copyFeedback) copyFeedback.textContent = `Adresse copiée : ${email}`;
      } catch (e) {
        if (copyFeedback) copyFeedback.textContent = `Email : ${email}`;
      }
    });
  }

  /* 7. Back-to-top button */
  const backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    const toggleBackToTop = () => {
      backToTop.hidden = window.scrollY < 450;
    };

    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
})();
