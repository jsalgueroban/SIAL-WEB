// Font Awesome Free broom icon, CC BY 4.0: https://fontawesome.com/icons/broom
const sialBroomIconMarkup = '<svg viewBox="0 0 576 512" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M566.6 54.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192-34.7-34.7c-4.2-4.2-10-6.6-16-6.6c-12.5 0-22.6 10.1-22.6 22.6l0 29.1L364.3 320l29.1 0c12.5 0 22.6-10.1 22.6-22.6c0-6-2.4-11.8-6.6-16l-34.7-34.7 192-192zM341.1 353.4L222.6 234.9c-42.7-3.7-85.2 11.7-115.8 42.3l-8 8C76.5 307.5 64 337.7 64 369.2c0 6.8 7.1 11.2 13.2 8.2l51.1-25.5c5-2.5 9.5 4.1 5.4 7.9L7.3 473.4C2.7 477.6 0 483.6 0 489.9C0 502.1 9.9 512 22.1 512l173.3 0c38.8 0 75.9-15.4 103.4-42.8c30.6-30.6 45.9-73.1 42.3-115.8z"/></svg>';

function markFilterToolbar(host, button) {
  host.classList.add('sial-filter-toolbar');
  const visible = Array.from(host.children).filter((child) => child !== button && getComputedStyle(child).display !== 'none');
  const enhancedFields = Array.from(host.children).filter((child) => child.matches('.sial-library-search, .sial-library-filter, [data-sial-component="TextInput"], [data-sial-component="SelectInput"]'));
  const fields = enhancedFields.length ? enhancedFields : visible.filter((child) => child.matches('input, select, textarea') || child.querySelector('input, select, textarea'));
  const actions = visible.filter((child) => child.matches('a, button'));
  let actionGroup = host.querySelector(':scope > .sial-filter-actions');
  if (actions.length && !actionGroup) {
    actionGroup = document.createElement('div');
    actionGroup.className = 'sial-filter-actions';
    host.insertBefore(actionGroup, button);
    actions.forEach((action) => actionGroup.appendChild(action));
  }
  host.dataset.sialFilterFields = String(fields.length);
}

const SIALCore = (() => {
  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const normalize = (value) => String(value || "").trim().toLowerCase();
  const getCoreScript = () => {
    const scripts = qsa('script[src*="sial-core.js"]');
    const currentScript = document.currentScript;
    if (currentScript?.src?.includes("sial-core.js")) return currentScript;
    return scripts[scripts.length - 1] || null;
  };
  const getSharedAssetUrl = (assetPath) => {
    const coreScript = getCoreScript();
    if (!coreScript?.src) return `shared/${assetPath}`;
    return new URL(assetPath, coreScript.src).href;
  };
  const defaultTypeLabels = {
    feature: "Nuevo",
    improvement: "Mejora",
    fix: "Correccion",
    docs: "Documentacion"
  };
  const navigationIcons = {
    catalogo: '<path d="M4 5h16"></path><path d="M4 12h16"></path><path d="M4 19h16"></path>',
    usuarios: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>',
    empresas: '<path d="M3 21h18"></path><path d="M5 21V7l8-4v18"></path><path d="M19 21V11l-6-4"></path>',
    transporte: '<path d="M3 7h11v10H3z"></path><path d="M14 11h4l3 3v3h-7z"></path><circle cx="7" cy="18" r="2"></circle><circle cx="18" cy="18" r="2"></circle>',
    materiales: '<path d="M21 8 12 3 3 8l9 5 9-5Z"></path><path d="M3 8v8l9 5 9-5V8"></path><path d="M12 13v8"></path>',
    fincas: '<path d="M4 20V9l8-5 8 5v11"></path><path d="M8 20v-7h8v7"></path>',
    referencias: '<path d="M5 4h14v16H5z"></path><path d="M9 8h6"></path><path d="M9 12h6"></path><path d="M9 16h4"></path>',
    planeacion: '<rect x="4" y="5" width="16" height="16" rx="2"></rect><path d="M16 3v4"></path><path d="M8 3v4"></path><path d="M4 11h16"></path>',
    puerto: '<path d="M4 20h16"></path><path d="M7 20V9l5-4 5 4v11"></path><path d="M9 13h6"></path>',
    seguridad: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path><path d="m9 12 2 2 4-5"></path>',
    indicadores: '<path d="M4 19V5"></path><path d="M4 19h16"></path><path d="M8 15l3-4 3 2 5-7"></path>',
    changelog: '<rect x="4" y="3" width="16" height="18" rx="2"></rect><path d="M8 8h8"></path><path d="M8 12h8"></path><path d="M8 16h5"></path>',
    libreria: '<path d="M4 6h16"></path><path d="M4 12h16"></path><path d="M4 18h16"></path>',
    default: '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>'
  };
  let navigationRegistry = {};
  let navigationContractPromise;

  function loadNavigationContract() {
    if (Object.keys(navigationRegistry).length > 0) return Promise.resolve(navigationRegistry);
    if (navigationContractPromise) return navigationContractPromise;
    navigationContractPromise = new Promise((resolve, reject) => {
      const existing = window.SIALNavigationContract;
      if (existing?.areas) {
        navigationRegistry = existing.areas;
        resolve(navigationRegistry);
        return;
      }
      const script = document.createElement("script");
      script.src = getSharedAssetUrl("sial-navigation-contract.js?v=20261124-validation");
      script.dataset.sialNavigationContract = "true";
      script.onload = () => {
        if (!window.SIALNavigationContract?.areas) {
          reject(new Error("Contrato de navegación inválido"));
          return;
        }
        navigationRegistry = window.SIALNavigationContract.areas;
        resolve(navigationRegistry);
      };
      script.onerror = () => reject(new Error("No fue posible cargar el contrato de navegación"));
      document.head.appendChild(script);
    });
    return navigationContractPromise;
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");
  }

  function iconTemplate(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${navigationIcons[name] || navigationIcons.default}</svg>`;
  }

  function isLocalPrototypePath() {
    const pathSegments = window.location.pathname
      .toLowerCase()
      .split(/[\\/]+/)
      .map((segment) => decodeURIComponent(segment));
    const localFolders = navigationRegistry.gestion.modules.map((module) => module.localFolder);
    return pathSegments.some((segment) => localFolders.includes(segment));
  }

  function getCurrentNavigationFolder() {
    const segments = window.location.pathname
      .split(/[\\/]+/)
      .map((segment) => decodeURIComponent(segment))
      .filter(Boolean);
    return segments.length > 1 ? segments[segments.length - 2] : "";
  }

  function getNavigationFolder(targetModule, targetView) {
    if (isLocalPrototypePath()) return targetView?.localFolder || targetModule.localFolder || targetView?.folder || targetModule.folder;
    return targetView?.folder || targetModule.folder || targetView?.localFolder || targetModule.localFolder;
  }

  function resolveNavigationHref(targetModule, targetView) {
    const view = typeof targetView === "object" ? targetView : { href: targetView };
    const href = view?.href;
    if (!href) return "#";
    if (href.startsWith("#") || /^https?:\/\//i.test(href)) return href;
    const folder = getNavigationFolder(targetModule, view);
    if (!folder) return href;
    // Anchor navigation to the shared script so root, nested and Pages URLs agree.
    return getSharedAssetUrl(`../${encodeURI(folder)}/${href}`);
  }

  function initSidebarToggle() {
    const sidebar = qs(".sidebar");
    if (!sidebar || sidebar.dataset.sidebarToggleReady === "true") return;
    sidebar.dataset.sidebarToggleReady = "true";

    const toggles = qsa("[data-sidebar-toggle], .header [aria-label='Abrir menu'], .header [aria-label='Abrir menú']");
    if (!toggles.length) return;

    let backdrop = qs("[data-sidebar-backdrop]");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "sidebar-backdrop";
      backdrop.dataset.sidebarBackdrop = "true";
      backdrop.hidden = true;
      document.body.appendChild(backdrop);
    }

    const isSmallViewport = () => window.matchMedia && window.matchMedia("(max-width: 900px)").matches;
    const sidebarStateKey = "sial-sidebar-state-v2";
    const storedState = localStorage.getItem(sidebarStateKey) === "expanded" ? "expanded" : "collapsed";
    let collapseTimer = 0;

    function syncToggleLabels(expanded, overlayOpen = false) {
      toggles.forEach((toggle) => {
        toggle.dataset.sidebarToggle = "true";
        toggle.setAttribute("aria-expanded", String(expanded));
        const label = overlayOpen ? "Cerrar menu" : isSmallViewport() ? "Abrir menu" : expanded ? "Contraer menu" : "Expandir menu";
        toggle.setAttribute("aria-label", label);
        toggle.setAttribute("title", label);
      });
    }

    function setSidebarState(state) {
      const normalizedState = state === "collapsed" ? "collapsed" : "expanded";
      document.documentElement.dataset.sidebarState = normalizedState;
      localStorage.setItem(sidebarStateKey, normalizedState);
      syncToggleLabels(normalizedState !== "collapsed");
    }

    function cancelScheduledCollapse() {
      window.clearTimeout(collapseTimer);
    }

    function scheduleCollapse(delay = 200) {
      if (isSmallViewport() || document.documentElement.dataset.sidebarState === "collapsed") return;
      cancelScheduledCollapse();
      collapseTimer = window.setTimeout(() => setSidebarState("collapsed"), delay);
    }

    function openOverlay() {
      sidebar.inert = false;
      document.documentElement.dataset.sidebarOverlay = "open";
      backdrop.hidden = false;
      syncToggleLabels(true, true);
      const firstLink = qs("a, button", sidebar);
      firstLink?.focus();
    }

    function closeOverlay() {
      if (document.documentElement.dataset.sidebarOverlay !== "open") return;
      document.documentElement.dataset.sidebarOverlay = "closed";
      backdrop.hidden = true;
      sidebar.inert = true;
      if (sidebar.contains(document.activeElement)) toggles[0]?.focus();
      syncToggleLabels(false, false);
    }

    setSidebarState(storedState);
    if (isSmallViewport()) {
      document.documentElement.dataset.sidebarOverlay = "closed";
      backdrop.hidden = true;
      sidebar.inert = true;
      if (sidebar.contains(document.activeElement)) toggles[0]?.focus();
      syncToggleLabels(false, false);
    }

    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        if (isSmallViewport()) {
          if (document.documentElement.dataset.sidebarOverlay === "open") {
            closeOverlay();
          } else {
            openOverlay();
          }
          return;
        }
        const nextState = document.documentElement.dataset.sidebarState === "collapsed" ? "expanded" : "collapsed";
        setSidebarState(nextState);
      });
    });

    sidebar.addEventListener("click", (event) => {
      if (isSmallViewport() || document.documentElement.dataset.sidebarState !== "collapsed") return;
      event.preventDefault();
      event.stopPropagation();
      setSidebarState("expanded");
    }, true);
    sidebar.addEventListener("pointerenter", cancelScheduledCollapse);
    sidebar.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") scheduleCollapse();
    });

    sidebar.addEventListener("click", (event) => {
      const link = event.target.closest("a.nav-tree-link, a.nav-module-link");
      if (!link || isSmallViewport() || document.documentElement.dataset.sidebarState === "collapsed") return;
      const hold = link.classList.contains("nav-tree-link") ? 900 : 250;
      const target = link.href;
      if (!target || link.target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      cancelScheduledCollapse();
      window.setTimeout(() => {
        setSidebarState("collapsed");
        window.location.href = target;
      }, hold);
    });

    backdrop.addEventListener("click", closeOverlay);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeOverlay();
    });
    window.addEventListener("resize", () => {
      if (isSmallViewport()) {
        document.documentElement.dataset.sidebarOverlay = "closed";
        backdrop.hidden = true;
        sidebar.inert = true;
        syncToggleLabels(false, false);
      } else {
        closeOverlay();
        sidebar.inert = false;
        syncToggleLabels(document.documentElement.dataset.sidebarState !== "collapsed");
      }
    });
  }

  async function initNavigation(config = {}) {
    try {
      await loadNavigationContract();
    } catch (error) {
      const nav = qs(config.nav || "[data-nav]");
      if (nav) {
        nav.dataset.navigationError = "true";
        nav.setAttribute("aria-label", "Navegación no disponible");
      }
      console.error(error);
    }
    const areaId = config.area || "gestion";
    const group = navigationRegistry[areaId];
    const nav = qs(config.nav || "[data-nav]");
    if (!group || !nav) {
      initThemeToggle();
      initSidebarToggle();
      initStateActionConfirm();
      initProfileMenu();
      return;
    }

    const activeModuleId = config.module || group.modules[0]?.id;
    const activeModule = group.modules.find((module) => module.id === activeModuleId) || group.modules[0];
    const activeViewId = config.view || activeModule?.views?.[0]?.id;
    const caption = nav.closest(".sidebar")?.querySelector(".menu-caption");
    if (caption) caption.textContent = group.label;

    nav.classList.add("sidebar-nav");
    nav.setAttribute("aria-label", `${group.label}: modulos y vistas`);
    nav.innerHTML = group.modules.map((module) => {
      const isActiveModule = module.id === activeModule.id;
      const firstView = module.views[0];
      const moduleHref = resolveNavigationHref(module, firstView);
      const sublistId = `nav-${areaId}-${module.id}-views`;
      const storageKey = `sial-nav-views:${areaId}:${module.id}`;
      const storedState = localStorage.getItem(storageKey);
      const expanded = storedState ? storedState === "expanded" : isActiveModule;
      const activeIndex = isActiveModule ? module.views.findIndex((view) => view.id === activeViewId) : -1;
      const sublist = module.views.length ? `
        <div class="nav-tree-fold" id="${escapeHtml(sublistId)}" data-open="${String(expanded)}" aria-label="Vistas de ${escapeHtml(module.label)}" aria-hidden="${String(!expanded)}" ${expanded ? "" : "inert"}>
          <div class="nav-tree-frame">
            <span class="nav-tree-trunk" aria-hidden="true"></span>
            <span class="nav-tree-trunk-accent" aria-hidden="true"></span>
            <ul class="nav-tree-list">
          ${module.views.map((view, index) => {
            const isActiveView = view.id === activeViewId;
            return `<li class="nav-tree-item ${isActiveView ? "is-active" : ""}" data-path="${String(isActiveView)}" style="--tree-delay:${index * 28 + 60}ms">
              <span class="nav-tree-curve" aria-hidden="true"></span>
              <span class="nav-tree-curve-accent" aria-hidden="true"></span>
              <span class="nav-tree-marker" aria-hidden="true"></span>
              <a class="nav-tree-link ${isActiveView ? "active" : ""}" href="${escapeHtml(resolveNavigationHref(module, view))}" ${isActiveView ? 'aria-current="page"' : ""}><span>${escapeHtml(view.label)}</span></a>
            </li>`;
          }).join("")}
            </ul>
          </div>
        </div>
      ` : "";
      const moduleToggle = module.views.length ? `
        <button class="nav-module-toggle" type="button" data-nav-module-toggle data-module-label="${escapeHtml(module.label)}" data-storage-key="${escapeHtml(storageKey)}" aria-controls="${escapeHtml(sublistId)}" aria-expanded="${String(expanded)}" aria-label="${expanded ? "Contraer" : "Expandir"} ${escapeHtml(module.label)}" title="${expanded ? "Contraer" : "Expandir"}">
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg>
        </button>
      ` : "";

      return `
        <div class="nav-module ${isActiveModule ? "is-active" : ""}">
          <div class="nav-module-head">
            <a class="nav-link nav-module-link ${isActiveModule ? "active" : ""}" href="${escapeHtml(moduleHref)}" title="${escapeHtml(module.label)}">
              ${iconTemplate(module.icon)}
              <span class="nav-text">${escapeHtml(module.label)}</span>
            </a>
            ${moduleToggle}
          </div>
          ${sublist}
        </div>
      `;
    }).join("");

    const measureTree = (list) => {
      const rows = qsa(":scope > li", list);
      const last = rows[rows.length - 1];
      const active = qs(":scope > li[data-path='true']", list);
      const style = getComputedStyle(list);
      const radius = (Number.parseFloat(style.getPropertyValue("--tree-radius")) || 10)
        - (Number.parseFloat(style.getPropertyValue("--tree-line-width")) || 2) / 2;
      const reach = (row) => {
        const link = row ? qs(":scope > a", row) : null;
        return row && link ? Math.max(row.offsetTop + link.offsetHeight / 2 - radius, 0) : 0;
      };
      const frame = list.parentElement;
      frame?.style.setProperty("--trunk-end", `${reach(last)}px`);
      frame?.style.setProperty("--trunk-accent", `${reach(active)}px`);
    };

    qsa(".nav-tree-list", nav).forEach((list) => {
      measureTree(list);
      if (typeof ResizeObserver !== "undefined") {
        const observer = new ResizeObserver(() => measureTree(list));
        observer.observe(list);
      }
    });

    qsa("[data-nav-module-toggle]", nav).forEach((button) => {
      button.addEventListener("click", () => {
        const sublist = qs(`#${button.getAttribute("aria-controls")}`, nav);
        if (!sublist) return;
        const willExpand = sublist.dataset.open !== "true";
        const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        sublist.dataset.open = String(willExpand);
        sublist.setAttribute("aria-hidden", String(!willExpand));
        sublist.toggleAttribute("inert", !willExpand);
        if (reducedMotion) sublist.dataset.reducedMotion = "true";
        else delete sublist.dataset.reducedMotion;
        button.setAttribute("aria-expanded", String(willExpand));
        button.setAttribute("aria-label", `${willExpand ? "Contraer" : "Expandir"} ${button.dataset.moduleLabel}`);
        button.setAttribute("title", willExpand ? "Contraer" : "Expandir");
        localStorage.setItem(button.dataset.storageKey, willExpand ? "expanded" : "collapsed");
        if (willExpand) {
          requestAnimationFrame(() => {
            const list = qs(".nav-tree-list", sublist);
            if (list) measureTree(list);
          });
        }
      });
    });

    initThemeToggle();
    initSidebarToggle();
    initStateActionConfirm();
    initTableExport();
    initProfileMenu();
  }

  function initShell(config = {}) {
    const nav = qs(config.nav || "[data-nav]");
    if (!nav || !qs(".app-shell")) return initNavigation(config);
    return loadNavigationContract().then(() => {
      const mount = () => {
        if (nav.dataset.sialShellMounted === "true") return;
        if (!window.SIALWebProposalUI?.mountShell) return;
        window.SIALWebProposalUI.mountShell(nav, config, navigationRegistry);
        initStateActionConfirm();
        initTableExport();
        initProfileMenu();
      };
      if (window.SIALWebProposalUI?.mountShell) return mount();
      let script = qs('script[data-sial-library-runtime]');
      if (!script) {
        const style = document.createElement("link");
        style.rel = "stylesheet";
        style.href = getSharedAssetUrl("vendor/sial-ui-runtime.css?v=20261103-port4");
        style.dataset.sialLibraryRuntime = "true";
        document.head.appendChild(style);
        script = document.createElement("script");
        script.src = getSharedAssetUrl("vendor/sial-ui-runtime.js?v=20261103-port4");
        script.dataset.sialLibraryRuntime = "true";
        document.body.appendChild(script);
      }
      script.addEventListener("load", mount, { once: true });
      if (window.SIALWebProposalUI?.mountShell) mount();
    }).catch((error) => {
      console.error(error);
      return initNavigation(config);
    });
  }

  function initThemeToggle() {
    const toggles = qsa("[data-theme-toggle]").filter((toggle) => toggle.dataset.themeReady !== "true");
    if (!toggles.length) return;
    toggles.forEach((toggle) => {
      toggle.dataset.themeReady = "true";
    });
    const storedTheme = localStorage.getItem("sial-theme");
    const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = storedTheme || (systemDark ? "dark" : "light");

    const setTheme = (theme) => {
      const normalizedTheme = theme === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = normalizedTheme;
      localStorage.setItem("sial-theme", normalizedTheme);
      const isDark = normalizedTheme === "dark";
      qsa("[data-theme-toggle]").forEach((toggle) => {
        toggle.setAttribute("aria-pressed", String(isDark));
        toggle.setAttribute("aria-label", isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
        toggle.setAttribute("title", isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      });
    };

    setTheme(initialTheme);
    toggles.forEach((toggle) => {
      toggle.addEventListener("click", () => {
        setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
      });
    });
    initSidebarToggle();
  }

  function getLoginUrl() {
    const coreScript = getCoreScript();
    if (!coreScript?.src) return "Login/index.html";
    return new URL("../Login/index.html", coreScript.src).href;
  }

  function closeProfileMenu(menu) {
    if (!menu) return;
    menu.classList.remove("is-open");
    const trigger = qs(".profile-trigger", menu);
    const panel = qs(".profile-panel", menu);
    trigger?.setAttribute("aria-expanded", "false");
    if (panel) panel.hidden = true;
  }

  function closeProfileMenus(exceptMenu = null) {
    qsa("[data-profile-menu].is-open").forEach((menu) => {
      if (menu !== exceptMenu) closeProfileMenu(menu);
    });
  }

  function setProfileMenuOpen(menu, open) {
    if (!menu) return;
    closeProfileMenus(open ? menu : null);
    const trigger = qs(".profile-trigger", menu);
    const panel = qs(".profile-panel", menu);
    menu.classList.toggle("is-open", open);
    trigger?.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;
  }

  function focusProfileItem(panel, direction = 1) {
    if (!panel) return;
    const items = qsa("[data-profile-action]", panel);
    if (!items.length) return;
    const currentIndex = items.indexOf(document.activeElement);
    const nextIndex = currentIndex < 0 ? 0 : (currentIndex + direction + items.length) % items.length;
    items[nextIndex]?.focus();
  }

  function profileActionIcon(action) {
    const icons = {
      view: '<path d="M16 21v-2a4 4 0 0 0-8 0v2"></path><circle cx="12" cy="8" r="4"></circle>',
      settings: '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"></path>',
      logout: '<path d="M10 17l5-5-5-5"></path><path d="M15 12H3"></path><path d="M21 19V5a2 2 0 0 0-2-2h-6"></path>'
    };
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[action] || icons.view}</svg>`;
  }

  function initProfileMenu(config = {}) {
    const selector = config.selector || ".app-shell > .header .header-right > .avatar";
    const avatars = qsa(selector).filter((avatar) => avatar.dataset.profileReady !== "true");
    if (!avatars.length) return;

    const dialogState = {
      backdrop: null,
      dialog: null,
      lastAction: "view",
      lastFocusedActionControl: null,
      carouselCleanup: null
    };

    const parseProfileList = (value) => String(value || "")
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);

    const normalizeFarms = (farms) => (Array.isArray(farms) ? farms : parseProfileList(farms))
      .map((farm) => typeof farm === "string" ? { id: farm, name: farm } : farm)
      .filter((farm) => farm?.name);

    const getInitials = (name, fallback = "US") => {
      const words = String(name || "").trim().split(/\s+/).filter(Boolean);
      return words.length
        ? words.slice(0, 2).map((word) => word[0]).join("").toUpperCase()
        : fallback;
    };

    const getProfileData = (avatar) => {
      const sessionProfile = window.SIALProfile || {};
      const activeContext = sessionProfile.activeContext || {};
      const farms = normalizeFarms(activeContext.scope?.farms || sessionProfile.farms || avatar.dataset.profileFarms);
      const name = sessionProfile.user?.displayName || sessionProfile.name || avatar.dataset.profileName || "Usuario SIAL";
      const role = activeContext.role?.name || sessionProfile.role || avatar.dataset.profileRole || "Sin contexto operativo";
      const company = activeContext.company?.name || sessionProfile.company || avatar.dataset.profileCompany || "Empresa no seleccionada";
      const scope = activeContext.scope?.label || sessionProfile.scope || avatar.dataset.profileScope || (farms.length ? `${farms.length} finca${farms.length === 1 ? "" : "s"} asignada${farms.length === 1 ? "" : "s"}` : "Alcance por definir");
      return {
        initials: sessionProfile.user?.initials || sessionProfile.initials || avatar.textContent.trim() || getInitials(name),
        name,
        role,
        company,
        scope,
        modules: activeContext.modules || sessionProfile.modules || parseProfileList(avatar.dataset.profileModules),
        document: sessionProfile.user?.documentMasked || sessionProfile.documentMasked || avatar.dataset.profileDocument || "No disponible",
        phone: sessionProfile.user?.phone || sessionProfile.phone || avatar.dataset.profilePhone || "No disponible",
        email: sessionProfile.user?.email || sessionProfile.email || avatar.dataset.profileEmail || "No disponible",
        farms,
        memberships: sessionProfile.memberships || [],
        lastLoginAt: sessionProfile.session?.lastLoginAt || sessionProfile.lastLoginAt || "Sesión actual"
      };
    };

    const renderProfileChips = (items, className = "profile-context-chip") => items.length
      ? items.map((item) => `<span class="${className}">${escapeHtml(item)}</span>`).join("")
      : `<span class="${className} is-muted">Sin módulos asignados</span>`;

    const setThemeLabel = (button, buttonText) => {
      if (!button) return;
      const isDark = document.documentElement.dataset.theme === "dark";
      button.textContent = buttonText || `Tema ${isDark ? "claro" : "oscuro"}`;
      button.dataset.profileTheme = isDark ? "light" : "dark";
      button.setAttribute("aria-label", `Cambiar a tema ${isDark ? "claro" : "oscuro"}`);
    };

    const getProfileSettingsLabelState = () => {
      const isDark = document.documentElement.dataset.theme === "dark";
      const notificationsEnabled = localStorage.getItem("sial-notifications") !== "false";
      return {
        isDark,
        notificationsEnabled
      };
    };

    const getProfileSettingsNoticeText = () => {
      const { isDark, notificationsEnabled } = getProfileSettingsLabelState();
      return `Tema actual: ${isDark ? "oscuro" : "claro"} | Notificaciones ${notificationsEnabled ? "activas" : "inactivas"}.`;
    };

    const toggleProfileTheme = (button) => {
      const toggles = qsa("[data-theme-toggle]");
      if (toggles.length) {
        toggles[0].click();
      } else {
        const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = nextTheme;
        localStorage.setItem("sial-theme", nextTheme);
      }
      setThemeLabel(button);
    };

    const updateProfileSettingsNotice = (notice) => {
      if (!notice) return;
      notice.textContent = getProfileSettingsNoticeText();
    };

    const syncProfileSettingsLabels = (themeNode, notificationNode, notificationSwitchLabel) => {
      const { isDark, notificationsEnabled } = getProfileSettingsLabelState();
      if (themeNode) {
        themeNode.textContent = isDark ? "Oscuro" : "Claro";
      }
      if (notificationNode) {
        notificationNode.textContent = notificationsEnabled ? "Activadas" : "Desactivadas";
      }
      if (notificationSwitchLabel) {
        notificationSwitchLabel.textContent = notificationsEnabled ? "Activadas" : "Desactivadas";
      }
    };

    const normalizeProfileSessionDate = () => {
      return new Date().toLocaleString("es-CO", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    };

    const getProfileActionFocusables = () => {
      if (!dialogState.dialog) return [];
      return qsa("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])", dialogState.dialog)
        .filter((node) => node instanceof HTMLElement && !node.disabled && node.tabIndex !== -1 && node.offsetParent !== null);
    };

    const closeProfileActionDialog = () => {
      if (!dialogState.backdrop || !dialogState.dialog) return;
      dialogState.carouselCleanup?.();
      dialogState.carouselCleanup = null;
      dialogState.backdrop.hidden = true;
      dialogState.dialog.hidden = true;
      const returnFocus = dialogState.lastFocusedActionControl;
      dialogState.lastFocusedActionControl = null;
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) {
        returnFocus.focus();
      }
    };

    const ensureProfileActionDialog = () => {
      if (dialogState.dialog) return;
      dialogState.backdrop = document.createElement("div");
      dialogState.backdrop.className = "confirm-backdrop";
      dialogState.backdrop.dataset.profileActionBackdrop = "true";
      dialogState.backdrop.hidden = true;

      dialogState.dialog = document.createElement("section");
      dialogState.dialog.className = "confirm-dialog profile-action-dialog";
      dialogState.dialog.dataset.profileActionDialog = "true";
      dialogState.dialog.hidden = true;
      dialogState.dialog.setAttribute("role", "dialog");
      dialogState.dialog.setAttribute("aria-modal", "true");
      dialogState.dialog.setAttribute("aria-labelledby", "profileActionTitle");
      dialogState.dialog.setAttribute("aria-describedby", "profileActionDescription");
      dialogState.dialog.innerHTML = `
        <div class="confirm-dialog-head">
          <div>
            <h2 id="profileActionTitle"></h2>
            <p id="profileActionDescription"></p>
          </div>
          <button class="icon-btn" type="button" data-profile-action-close aria-label="Cerrar">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12"></path><path d="m6 6 12 12"></path></svg>
          </button>
        </div>
        <div class="confirm-dialog-body">
          <div class="notice notice-info" id="profileActionNotice"></div>
          <div id="profileActionContent"></div>
        </div>
        <div class="confirm-dialog-actions">
          <button class="btn btn-secondary" type="button" data-profile-action-close>Cerrar</button>
        </div>
      `;

      document.body.appendChild(dialogState.backdrop);
      document.body.appendChild(dialogState.dialog);

      const closeButtons = qsa("[data-profile-action-close]", dialogState.dialog);
      closeButtons.forEach((button) => {
        button.addEventListener("click", closeProfileActionDialog);
      });
      dialogState.backdrop.addEventListener("click", closeProfileActionDialog);
      dialogState.dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeProfileActionDialog();
          return;
        }
        if (event.key === "Tab") {
          const focusables = getProfileActionFocusables();
          if (!focusables.length) {
            event.preventDefault();
            return;
          }
          const currentIndex = focusables.indexOf(document.activeElement);
          const direction = event.shiftKey ? -1 : 1;
          const nextIndex = currentIndex < 0 ? 0 : (currentIndex + direction + focusables.length) % focusables.length;
          focusables[nextIndex]?.focus();
          event.preventDefault();
        }
      });
    };

    const openProfileActionDialog = ({ title, description, contentHtml, action, showNotice = true }) => {
      ensureProfileActionDialog();
      dialogState.carouselCleanup?.();
      dialogState.carouselCleanup = null;
      dialogState.lastFocusedActionControl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const titleNode = qs("#profileActionTitle", dialogState.dialog);
      const descriptionNode = qs("#profileActionDescription", dialogState.dialog);
      const contentNode = qs("#profileActionContent", dialogState.dialog);
      const noticeNode = qs("#profileActionNotice", dialogState.dialog);
      if (!titleNode || !descriptionNode || !contentNode) return;

      dialogState.lastAction = action || "view";
      titleNode.textContent = title || "Accion de perfil";
      const safeDescription = String(description || "").trim();
      descriptionNode.textContent = safeDescription;
      descriptionNode.hidden = !safeDescription;
      contentNode.innerHTML = contentHtml || "";
      if (noticeNode) {
        noticeNode.hidden = !showNotice;
        if (showNotice) {
          updateProfileSettingsNotice(noticeNode);
        }
      }
      dialogState.dialog.dataset.profileActionType = dialogState.lastAction;
      dialogState.dialog.querySelector(".confirm-dialog-actions").style.display = "flex";

      dialogState.backdrop.hidden = false;
      dialogState.dialog.hidden = false;

      const firstAction = qsa("[data-profile-action-close], [data-profile-theme-toggle], [data-profile-notifications], [data-profile-logout], .confirm-dialog-actions button", dialogState.dialog)[0];
      firstAction?.focus();
    };

    const initProfileFarmCarousel = (farms) => {
      const root = qs("[data-profile-farm-carousel]", dialogState.dialog);
      const viewport = qs("[data-profile-farm-viewport]", root);
      const track = qs("[data-profile-farm-track]", root);
      const previousButton = qs("[data-profile-farm-previous]", root);
      const nextButton = qs("[data-profile-farm-next]", root);
      if (!root || !viewport || !track) return;

      const pageSize = viewport.clientWidth < 440 ? 1 : 3;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let currentIndex = 0;
      let timer = null;
      let resetTimer = null;

      const stopRotation = () => {
        if (timer) window.clearInterval(timer);
        timer = null;
      };

      const moveTrack = (animate = true) => {
        const firstCard = qs(".profile-farm-card", track);
        if (!firstCard) return;
        const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
        track.classList.toggle("is-resetting", !animate);
        track.style.transform = `translateX(-${currentIndex * (firstCard.offsetWidth + gap)}px)`;
      };
      const moveTo = (nextIndex) => {
        window.clearTimeout(resetTimer);
        if (nextIndex < 0) {
          currentIndex = farms.length;
          moveTrack(false);
          window.requestAnimationFrame(() => {
            currentIndex = farms.length - 1;
            moveTrack(true);
          });
          return;
        }
        currentIndex = nextIndex;
        moveTrack(true);
        if (currentIndex >= farms.length) {
          resetTimer = window.setTimeout(() => {
            currentIndex = 0;
            moveTrack(false);
          }, 360);
        }
      };

      const startRotation = () => {
        stopRotation();
        if (reduceMotion || farms.length <= pageSize || dialogState.dialog?.hidden) return;
        timer = window.setInterval(() => moveTo(currentIndex + 1), 5000);
      };
      const showPrevious = () => {
        moveTo(currentIndex - 1);
        startRotation();
      };
      const showNext = () => {
        moveTo(currentIndex + 1);
        startRotation();
      };
      const handleKeydown = (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          showPrevious();
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          showNext();
        }
      };
      const resumeAfterFocus = (event) => {
        if (!root.contains(event.relatedTarget)) startRotation();
      };

      previousButton?.addEventListener("click", showPrevious);
      nextButton?.addEventListener("click", showNext);
      root.addEventListener("keydown", handleKeydown);
      root.addEventListener("mouseenter", stopRotation);
      root.addEventListener("mouseleave", startRotation);
      root.addEventListener("focusin", stopRotation);
      root.addEventListener("focusout", resumeAfterFocus);
      previousButton?.toggleAttribute("hidden", farms.length <= pageSize);
      nextButton?.toggleAttribute("hidden", farms.length <= pageSize);
      moveTrack(false);
      startRotation();

      dialogState.carouselCleanup = () => {
        stopRotation();
        previousButton?.removeEventListener("click", showPrevious);
        nextButton?.removeEventListener("click", showNext);
        root.removeEventListener("keydown", handleKeydown);
        root.removeEventListener("mouseenter", stopRotation);
        root.removeEventListener("mouseleave", startRotation);
        root.removeEventListener("focusin", stopRotation);
        root.removeEventListener("focusout", resumeAfterFocus);
        window.clearTimeout(resetTimer);
      };
    };

    const openProfileView = (profile) => {
      const farms = profile.farms.map((farm) => farm.name);
      const memberships = profile.memberships.length
        ? profile.memberships.map((membership) => `
          <article class="profile-membership-item">
            <strong>${escapeHtml(membership.companyName || membership.company || "Empresa")}</strong>
            <span>${escapeHtml((membership.roles || []).map((role) => role.name || role).join(", ") || "Sin roles activos")}</span>
          </article>
        `).join("")
        : `<p class="profile-empty-copy">No hay relaciones adicionales para mostrar.</p>`;
      openProfileActionDialog({
        action: "view",
        title: "Mi perfil",
        description: "",
        showNotice: false,
        contentHtml: `
          <section class="profile-overview" aria-label="Identidad del usuario">
            <div class="profile-full-identity">
              <span class="avatar profile-action-avatar-xl" aria-hidden="true">${escapeHtml(profile.initials)}</span>
              <div class="profile-action-identity-content">
                <strong>${escapeHtml(profile.name)}</strong>
                <span>${escapeHtml(profile.role)}</span>
              </div>
              <span class="profile-session-chip">Sesión activa</span>
            </div>
          </section>
          <section class="profile-context-card" aria-labelledby="profileContextTitle">
            <div class="profile-section-heading">
              <div>
                <span class="detail-label">Contexto activo</span>
                <h3 id="profileContextTitle">${escapeHtml(profile.company)}</h3>
              </div>
              <span class="profile-scope-chip">${escapeHtml(profile.scope)}</span>
            </div>
            <div class="profile-context-role">
              <span>Rol actual</span>
              <strong>${escapeHtml(profile.role)}</strong>
            </div>
            <div class="profile-context-modules" aria-label="Módulos disponibles">
              ${renderProfileChips(profile.modules)}
            </div>
          </section>
          <div class="profile-detail-grid">
            <section class="profile-detail-section" aria-labelledby="profileFarmsTitle">
              <div class="profile-section-heading">
                <div>
                  <span class="detail-label">Alcance operativo</span>
                  <h3 id="profileFarmsTitle">Fincas asignadas</h3>
                </div>
                <span class="table-count">${farms.length}</span>
              </div>
              <div class="profile-chip-list" aria-label="Fincas asignadas">
                ${renderProfileChips(farms, "profile-farm-chip")}
              </div>
            </section>
            <section class="profile-detail-section" aria-labelledby="profileMembershipsTitle">
              <div class="profile-section-heading">
                <div>
                  <span class="detail-label">Accesos</span>
                  <h3 id="profileMembershipsTitle">Empresas y roles</h3>
                </div>
              </div>
              <div class="profile-membership-list">${memberships}</div>
            </section>
          </div>
          <section class="profile-contact-section" aria-label="Datos de contacto y sesión">
            <div class="profile-contact-grid">
              <div class="profile-contact-item">
                <span>Identificación</span>
                <strong>${escapeHtml(profile.document)}</strong>
              </div>
              <div class="profile-contact-item">
                <span>Teléfono</span>
                <strong>${escapeHtml(profile.phone)}</strong>
              </div>
              <div class="profile-contact-item">
                <span>Correo</span>
                <strong>${escapeHtml(profile.email)}</strong>
              </div>
              <div class="profile-contact-item">
                <span>Sesión</span>
                <strong>${escapeHtml(profile.lastLoginAt)}</strong>
              </div>
            </div>
          </section>
        `
      });
    };

    const openProfileSettings = () => {
      const { isDark, notificationsEnabled } = getProfileSettingsLabelState();
      openProfileActionDialog({
        action: "settings",
        title: "Preferencias de cuenta",
        description: "",
        showNotice: false,
        contentHtml: `
          <div class="detail-group profile-action-card">
            <div class="detail-label">Tema visual</div>
            <div class="profile-action-toggle-row">
              <div class="profile-action-inline-copy">
                <span class="muted">Tema en esta sesion</span>
                <strong data-profile-theme-state></strong>
              </div>
              <button class="btn btn-secondary profile-action-theme-btn" type="button" data-profile-theme-toggle></button>
            </div>
          </div>
          <div class="detail-group profile-action-card">
            <div class="detail-label">Canales de alerta</div>
            <div class="profile-action-toggle-row">
              <div class="profile-action-inline-copy">
                <span class="muted">Notificaciones de sistema</span>
                <strong data-profile-notification-state></strong>
              </div>
              <label class="profile-action-toggle-switch">
                <input type="checkbox" data-profile-notifications />
                <span class="profile-action-toggle-slider" aria-hidden="true"></span>
              </label>
            </div>
          </div>
          <div class="detail-group profile-action-card">
            <div class="detail-label">Acceso rapido</div>
            <button class="btn btn-danger profile-action-quick-btn" type="button" data-profile-logout>
              Cerrar sesion
            </button>
          </div>
        `
      });

      const themeButton = qs("[data-profile-theme-toggle]", dialogState.dialog);
      const notifications = qs("[data-profile-notifications]", dialogState.dialog);
      const notificationsLabel = qs("[data-profile-notification-state]", dialogState.dialog);
      const logoutButton = qs("[data-profile-logout]", dialogState.dialog);
      const themeStateLabel = qs("[data-profile-theme-state]", dialogState.dialog);
      const notificationsStateLabel = qs("[data-profile-notification-state]", dialogState.dialog);
      if (!themeButton || !notifications || !logoutButton) return;
      let isThemeDark = isDark;
      let isNotificationsEnabled = notificationsEnabled;
      setThemeLabel(themeButton);
      themeButton.textContent = isThemeDark ? "Cambiar a claro" : "Cambiar a oscuro";
      notifications.checked = isNotificationsEnabled;
      syncProfileSettingsLabels(themeStateLabel, notificationsStateLabel, notificationsLabel);
      if (!themeButton.dataset.profileActionBound) {
        themeButton.dataset.profileActionBound = "true";
        themeButton.addEventListener("click", () => {
          toggleProfileTheme(themeButton);
          isThemeDark = document.documentElement.dataset.theme === "dark";
          themeButton.textContent = isThemeDark ? "Cambiar a claro" : "Cambiar a oscuro";
          syncProfileSettingsLabels(themeStateLabel, notificationsStateLabel, notificationsLabel);
        });
      }
      if (!notifications.dataset.profileActionBound) {
        notifications.dataset.profileActionBound = "true";
        notifications.addEventListener("change", () => {
          isNotificationsEnabled = notifications.checked;
          localStorage.setItem("sial-notifications", String(isNotificationsEnabled));
          syncProfileSettingsLabels(themeStateLabel, notificationsStateLabel, notificationsLabel);
        });
      }
      if (!logoutButton.dataset.profileActionBound) {
        logoutButton.dataset.profileActionBound = "true";
        logoutButton.addEventListener("click", () => {
          closeProfileActionDialog();
          window.location.href = getLoginUrl();
        });
      }
    };
    avatars.forEach((avatar) => {
      const profile = getProfileData(avatar);
      const menu = document.createElement("div");
      menu.className = "profile-menu";
      menu.dataset.profileMenu = "true";
      menu.innerHTML = `
        <button class="profile-trigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="Abrir menu de perfil">
          <span class="avatar" aria-hidden="true">${escapeHtml(profile.initials)}</span>
          <svg class="profile-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>
        </button>
        <div class="profile-panel" role="menu" aria-label="Menu de perfil" hidden>
          <div class="profile-summary">
            <div class="profile-summary-identity">
              <span class="avatar" aria-hidden="true">${escapeHtml(profile.initials)}</span>
              <div>
                <strong class="profile-user">${escapeHtml(profile.name)}</strong>
                <span class="profile-role">${escapeHtml(profile.role)}</span>
              </div>
            </div>
            <div class="profile-summary-meta"><span>${escapeHtml(profile.company)}</span></div>
          </div>
          <div class="profile-context-preview">
            <span class="detail-label">Contexto activo</span>
            <strong>${escapeHtml(profile.role)}</strong>
            <span>${escapeHtml(profile.scope)}</span>
            <div class="profile-context-modules">
              ${renderProfileChips(profile.modules.slice(0, 3))}
            </div>
          </div>
          <div class="profile-menu-list">
            <button class="profile-menu-item" type="button" role="menuitem" data-profile-action="view">
              ${profileActionIcon("view")}
              <span>Ver mi perfil</span>
            </button>
            <button class="profile-menu-item" type="button" role="menuitem" data-profile-action="settings">
              ${profileActionIcon("settings")}
              <span>Preferencias</span>
            </button>
            <a class="profile-menu-item profile-menu-item-danger" role="menuitem" href="${escapeHtml(getLoginUrl())}" data-profile-action="logout">
              ${profileActionIcon("logout")}
              <span>Cerrar sesion</span>
            </a>
          </div>
        </div>
      `;
      avatar.dataset.profileReady = "true";
      avatar.replaceWith(menu);

      const trigger = qs(".profile-trigger", menu);
      const panel = qs(".profile-panel", menu);
      trigger?.addEventListener("click", (event) => {
        event.stopPropagation();
        setProfileMenuOpen(menu, !menu.classList.contains("is-open"));
      });
      trigger?.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        setProfileMenuOpen(menu, true);
        focusProfileItem(panel);
      });
      panel?.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          closeProfileMenu(menu);
          trigger?.focus();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          focusProfileItem(panel, event.key === "ArrowDown" ? 1 : -1);
        }
      });
      panel?.addEventListener("click", (event) => {
        const actionControl = event.target?.closest?.("[data-profile-action]");
        if (!actionControl) return;
        const action = actionControl.dataset.profileAction;
        trigger?.dispatchEvent(new CustomEvent("sial:profile-action", {
          bubbles: true,
          detail: { action, profile }
        }));
        closeProfileMenu(menu);
        if (action === "logout") {
          event.preventDefault();
          window.location.href = actionControl.getAttribute("href") || getLoginUrl();
          return;
        }
        if (action === "view") {
          event.preventDefault();
          window.location.href = getSharedAssetUrl("../mi-perfil.html");
          return;
        }
        if (action === "settings") {
          event.preventDefault();
          openProfileSettings();
        }
      });
    });

    if (document.documentElement.dataset.profileMenuEvents === "true") return;
    document.documentElement.dataset.profileMenuEvents = "true";
    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-profile-menu]")) closeProfileMenus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeProfileMenus();
    });
  }

  function ensureFavicon() {
    const href = getSharedAssetUrl("brand/isotipo-sial.svg");
    const iconLinks = qsa('link[rel~="icon"], link[rel="shortcut icon"]');
    let icon = iconLinks[0];
    if (!icon) {
      icon = document.createElement("link");
      document.head.appendChild(icon);
    }
    icon.setAttribute("rel", "icon");
    icon.setAttribute("type", "image/svg+xml");
    icon.setAttribute("href", href);
    iconLinks.slice(1).forEach((extraIcon) => extraIcon.remove());
  }

  /* === SIAL View Motion START (reversible block) ===
     Remove this function, its exports, and the DOMContentLoaded call at the end to disable page motion. */
  function initPageTransitions(config = {}) {
    if (!document.body) {
      document.addEventListener("DOMContentLoaded", () => initPageTransitions(config), { once: true });
      return;
    }
    const root = document.documentElement;
    if (root.dataset.viewMotionReady === "true") return;
    if (root.dataset.viewMotionDisabled === "true" || document.body.hasAttribute("data-view-motion-disabled")) return;
    root.dataset.viewMotionReady = "true";

    const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const leaveDelay = Number(config.leaveDelay ?? 150);
    const overlayDelay = Number(config.overlayDelay ?? 320);
    let navigationTimer = null;
    let overlayTimer = null;

    function ensureMotionSurfaces() {
      if (!qs("[data-view-motion-bar]")) {
        const bar = document.createElement("div");
        bar.className = "view-motion-bar";
        bar.dataset.viewMotionBar = "true";
        bar.setAttribute("aria-hidden", "true");
        document.body.appendChild(bar);
      }
      if (!qs("[data-view-motion-overlay]")) {
        const overlay = document.createElement("div");
        overlay.className = "view-motion-overlay";
        overlay.dataset.viewMotionOverlay = "true";
        overlay.setAttribute("role", "status");
        overlay.setAttribute("aria-live", "polite");
        overlay.innerHTML = `
          <div class="view-motion-card">
            <span class="view-motion-brand" aria-hidden="true"></span>
            <span class="view-motion-text">Cargando vista</span>
            <span class="view-motion-track" aria-hidden="true"><span></span></span>
          </div>
        `;
        document.body.appendChild(overlay);
      }
    }

    function markMotionItems() {
      const selectors = [
        ".main .page > .page-header",
        ".main .page > .notice",
        ".main .page > .stats",
        ".main .page > .card",
        ".main .page > .catalog-section",
        ".main .page > .pattern-card",
        ".public-changelog-page > .changelog-hero",
        ".public-changelog-page > .release-filterbar",
        ".public-changelog-page > .release-list",
        ".error-page > .error-panel"
      ];
      qsa("[data-view-motion-item]").forEach((item) => {
        delete item.dataset.viewMotionItem;
        item.style.removeProperty("--view-motion-index");
      });
      qsa(selectors.join(",")).slice(0, 12).forEach((item, index) => {
        item.dataset.viewMotionItem = "true";
        item.style.setProperty("--view-motion-index", String(index));
      });
    }

    function enterView() {
      ensureMotionSurfaces();
      markMotionItems();
      if (reducedMotion()) {
        root.dataset.viewMotion = "ready";
        return;
      }
      root.dataset.viewMotion = "entering";
      window.setTimeout(() => {
        if (root.dataset.viewMotion === "entering") root.dataset.viewMotion = "ready";
      }, 760);
    }

    function resetMotion() {
      window.clearTimeout(navigationTimer);
      window.clearTimeout(overlayTimer);
      delete root.dataset.viewMotionOverlay;
      if (root.dataset.viewMotion === "leaving") root.dataset.viewMotion = "ready";
    }

    function shouldHandleLink(link, event) {
      if (!link || event.defaultPrevented || event.button !== 0) return false;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
      if (link.hasAttribute("download")) return false;
      if (link.target && link.target !== "_self") return false;
      if (link.dataset.viewMotion === "false") return false;
      const rawHref = link.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return false;
      if (/^(mailto:|tel:|javascript:)/i.test(rawHref)) return false;

      let url;
      try {
        url = new URL(rawHref, window.location.href);
      } catch {
        return false;
      }
      if (url.origin !== window.location.origin) return false;
      const sameDocument = url.pathname === window.location.pathname && url.search === window.location.search;
      if (sameDocument && url.hash) return false;
      return url.href !== window.location.href;
    }

    function startTransition(targetHref) {
      if (reducedMotion()) {
        window.location.href = targetHref;
        return;
      }
      resetMotion();
      ensureMotionSurfaces();
      root.dataset.viewMotion = "leaving";
      overlayTimer = window.setTimeout(() => {
        root.dataset.viewMotionOverlay = "visible";
      }, overlayDelay);
      navigationTimer = window.setTimeout(() => {
        window.location.href = targetHref;
      }, leaveDelay);
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest?.("a[href]");
      if (!shouldHandleLink(link, event)) return;
      event.preventDefault();
      startTransition(link.href);
    });

    window.addEventListener("pagehide", resetMotion);
    window.addEventListener("pageshow", (event) => {
      resetMotion();
      if (event.persisted) enterView();
    });

    window.requestAnimationFrame(enterView);
  }
  /* === SIAL View Motion END (reversible block) === */

  function setFieldState(input, note, error, successText = "Dato validado.") {
    if (!input || !note) return;
    input.classList.toggle("is-error", Boolean(error));
    input.setAttribute("aria-invalid", error ? "true" : "false");
    note.classList.toggle("error", Boolean(error));
    note.classList.toggle("success", !error && Boolean(successText));
    note.textContent = error || successText || note.dataset.base || note.textContent;
  }

  function initDatePickers(config = {}) {
    const pickers = qsa(config.selector || "[data-sial-datepicker]").filter((picker) => picker.dataset.datepickerReady !== "true");
    if (!pickers.length) return;
    const monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const monthShort = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const weekdays = ["L", "M", "M", "J", "V", "S", "D"];
    const pad = (value) => String(value).padStart(2, "0");
    const toInputValue = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const toDisplayValue = (date) => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    const parseDate = (value) => {
      const parts = String(value || "").split("-").map(Number);
      if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
      const parsed = new Date(parts[0], parts[1] - 1, parts[2]);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    };
    const sameDate = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    const sameMonth = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
    const sameYear = (a, b) => a && b && a.getFullYear() === b.getFullYear();

    pickers.forEach((picker) => {
      picker.dataset.datepickerReady = "true";
      const trigger = qs("[data-date-trigger]", picker);
      const popover = qs("[data-date-popover]", picker);
      const input = qs("[data-date-input]", picker);
      const valueLabel = qs("[data-date-value]", picker);
      const monthButton = qs("[data-date-month]", picker);
      const yearButton = qs("[data-date-year]", picker);
      const weekdaysNode = qs("[data-date-weekdays]", picker);
      const grid = qs("[data-date-grid]", picker);
      const selectedFromMarkup = parseDate(input?.value || picker.dataset.value);
      let selectedDate = selectedFromMarkup;
      let viewDate = selectedDate ? new Date(selectedDate) : new Date();
      let mode = "day";

      function syncOpen(open) {
        picker.classList.toggle("is-open", open);
        trigger?.setAttribute("aria-expanded", String(open));
        if (popover) popover.hidden = !open;
      }

      function setSelected(date) {
        selectedDate = date ? new Date(date) : null;
        if (input) input.value = selectedDate ? toInputValue(selectedDate) : "";
        if (valueLabel) valueLabel.textContent = selectedDate ? toDisplayValue(selectedDate) : "Selecciona fecha";
      }

      function renderHeader() {
        const year = viewDate.getFullYear();
        if (mode === "year") {
          const first = year - (year % 12);
          if (monthButton) monthButton.textContent = "Anos";
          if (yearButton) yearButton.textContent = `${first} - ${first + 11}`;
          return;
        }
        if (monthButton) monthButton.textContent = mode === "month" ? "Meses" : monthNames[viewDate.getMonth()];
        if (yearButton) yearButton.textContent = String(year);
      }

      function renderDays() {
        if (!grid) return;
        const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
        const offset = (firstDay.getDay() + 6) % 7;
        const start = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1 - offset);
        const today = new Date();
        grid.dataset.mode = "day";
        weekdaysNode?.removeAttribute("hidden");
        grid.innerHTML = Array.from({ length: 42 }, (_, index) => {
          const date = new Date(start);
          date.setDate(start.getDate() + index);
          const outside = date.getMonth() !== viewDate.getMonth();
          const selected = sameDate(date, selectedDate);
          const current = sameDate(date, today);
          return `<button class="sial-date-cell ${outside ? "is-outside" : ""} ${selected ? "is-selected" : ""} ${current ? "is-today" : ""}" type="button" data-date-day="${toInputValue(date)}" aria-pressed="${selected ? "true" : "false"}">${date.getDate()}</button>`;
        }).join("");
      }

      function renderMonths() {
        if (!grid) return;
        grid.dataset.mode = "month";
        weekdaysNode?.setAttribute("hidden", "hidden");
        grid.innerHTML = monthShort.map((label, index) => {
          const date = new Date(viewDate.getFullYear(), index, 1);
          return `<button class="sial-date-cell ${sameMonth(date, selectedDate) ? "is-selected" : ""}" type="button" data-date-month-index="${index}">${label}</button>`;
        }).join("");
      }

      function renderYears() {
        if (!grid) return;
        const year = viewDate.getFullYear();
        const first = year - (year % 12);
        grid.dataset.mode = "year";
        weekdaysNode?.setAttribute("hidden", "hidden");
        grid.innerHTML = Array.from({ length: 12 }, (_, index) => {
          const date = new Date(first + index, 0, 1);
          return `<button class="sial-date-cell ${sameYear(date, selectedDate) ? "is-selected" : ""}" type="button" data-date-year-value="${date.getFullYear()}">${date.getFullYear()}</button>`;
        }).join("");
      }

      function render() {
        renderHeader();
        if (mode === "month") renderMonths();
        else if (mode === "year") renderYears();
        else renderDays();
      }

      weekdaysNode && (weekdaysNode.innerHTML = weekdays.map((day) => `<span>${day}</span>`).join(""));
      setSelected(selectedDate);
      syncOpen(picker.dataset.open === "true");
      render();

      trigger?.addEventListener("click", () => syncOpen(!picker.classList.contains("is-open")));
      monthButton?.addEventListener("click", () => { mode = mode === "month" ? "day" : "month"; render(); });
      yearButton?.addEventListener("click", () => { mode = mode === "year" ? "day" : "year"; render(); });
      qs("[data-date-prev]", picker)?.addEventListener("click", () => {
        if (mode === "year") viewDate.setFullYear(viewDate.getFullYear() - 12);
        else if (mode === "month") viewDate.setFullYear(viewDate.getFullYear() - 1);
        else viewDate.setMonth(viewDate.getMonth() - 1);
        render();
      });
      qs("[data-date-next]", picker)?.addEventListener("click", () => {
        if (mode === "year") viewDate.setFullYear(viewDate.getFullYear() + 12);
        else if (mode === "month") viewDate.setFullYear(viewDate.getFullYear() + 1);
        else viewDate.setMonth(viewDate.getMonth() + 1);
        render();
      });
      grid?.addEventListener("click", (event) => {
        const dayButton = event.target.closest("[data-date-day]");
        const monthItem = event.target.closest("[data-date-month-index]");
        const yearItem = event.target.closest("[data-date-year-value]");
        if (dayButton) {
          const date = parseDate(dayButton.dataset.dateDay);
          if (!date) return;
          viewDate = new Date(date);
          setSelected(date);
          render();
        } else if (monthItem) {
          viewDate.setMonth(Number(monthItem.dataset.dateMonthIndex || 0));
          mode = "day";
          render();
        } else if (yearItem) {
          viewDate.setFullYear(Number(yearItem.dataset.dateYearValue || viewDate.getFullYear()));
          mode = "month";
          render();
        }
      });
      qs("[data-date-clear]", picker)?.addEventListener("click", () => { setSelected(null); render(); });
      qs("[data-date-today]", picker)?.addEventListener("click", () => {
        const today = new Date();
        viewDate = new Date(today);
        mode = "day";
        setSelected(today);
        render();
      });
      qs("[data-date-apply]", picker)?.addEventListener("click", () => syncOpen(false));
    });

    document.addEventListener("click", (event) => {
      qsa(config.selector || "[data-sial-datepicker]").forEach((picker) => {
        if (!picker.contains(event.target)) {
          picker.classList.remove("is-open");
          qs("[data-date-trigger]", picker)?.setAttribute("aria-expanded", "false");
          const popover = qs("[data-date-popover]", picker);
          if (popover) popover.hidden = true;
        }
      });
    });
  }

  function initTableFilters(config) {
    const rows = qsa(config.rowSelector || "tbody tr");
    const search = qs(config.search);
    const status = qs(config.status);
    const context = qs(config.context);
    const extraFilters = (config.extraFilters || []).map((item) => ({
      control: qs(item.select),
      datasetKey: item.datasetKey
    }));
    const filterControls = [search, status, context, ...extraFilters.map((item) => item.control), ...(config.extraControls || []).map((selector) => qs(selector))].filter(Boolean);
    const filterHost = search?.closest(".toolbar, .filters, .workflow-filters, .permission-toolbar") || status?.closest(".toolbar, .filters, .workflow-filters, .permission-toolbar");
    const resetButton = filterHost && filterControls.length ? document.createElement("button") : null;
    if (resetButton) {
      resetButton.type = "button";
      resetButton.className = "sial-filter-reset";
      resetButton.innerHTML = sialBroomIconMarkup;
      resetButton.hidden = true;
      resetButton.setAttribute("aria-label", "Limpiar filtros");
      resetButton.title = "Limpiar filtros";
      filterHost.appendChild(resetButton);
      markFilterToolbar(filterHost, resetButton);
    }
    const defaultValue = (control) => control.tagName === "SELECT"
      ? (Array.from(control.options).find((option) => option.value === "all" || option.value === "")?.value ?? control.options[0]?.value ?? "")
      : "";
    const hasActiveFilters = () => filterControls.some((control) => control.value !== defaultValue(control));
    const empty = qs(config.empty);
    const count = qs(config.count);
    if (count) count.dataset.sialRecordCount = "0";
    let page = 1;
    let pageSize = Number(config.pageSize) || 10;
    const pageSizeOptions = (config.pageSizeOptions || [10, 30, 50]).filter((option) => [10, 30, 50].includes(Number(option))).map(Number);
    let pagination = config.pagination ? qs(config.pagination) : null;

    if (config.pagination !== false && !pagination && rows[0]) {
      const tableWrap = rows[0].closest(".table-wrap");
      if (tableWrap) {
        pagination = document.createElement("div");
        pagination.className = "table-pagination";
        pagination.setAttribute("aria-label", config.paginationLabel || "Paginacion de registros");
        tableWrap.insertAdjacentElement("afterend", pagination);
      }
    }

    function pageButton(label, targetPage, disabled = false, active = false) {
      return `<button class="pagination-btn ${active ? "active" : ""}" type="button" data-page="${targetPage}" ${disabled ? "disabled" : ""} ${active ? 'aria-current="page"' : ""}>${escapeHtml(label)}</button>`;
    }

    function renderPagination(total) {
      if (!pagination) return;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      page = Math.min(Math.max(page, 1), totalPages);
      pagination.dataset.sialPage = String(page);
      pagination.dataset.sialPageSize = String(pageSize);
      pagination.dataset.sialTotal = String(total);
      const start = total === 0 ? 0 : ((page - 1) * pageSize) + 1;
      const end = Math.min(page * pageSize, total);
      const currentOptions = pageSizeOptions.includes(pageSize) ? pageSizeOptions : [10, 30, 50];
      const visiblePages = Array.from({ length: totalPages }, (_, index) => index + 1)
        .filter((item) => totalPages <= 5 || Math.abs(item - page) <= 2 || item === 1 || item === totalPages);
      const pages = visiblePages.reduce((items, item, index) => {
        if (index > 0 && item - visiblePages[index - 1] > 1) items.push('<span class="pagination-gap" aria-hidden="true">...</span>');
        items.push(pageButton(String(item), item, false, item === page));
        return items;
      }, []).join("");

      pagination.innerHTML = `
        <div class="pagination-summary" aria-live="polite">Mostrando ${start}-${end} de ${total} registros</div>
        <label class="pagination-size">
          <span>Registros por pagina</span>
          <select class="select" data-page-size aria-label="Registros por pagina">
            ${currentOptions.map((option) => `<option value="${option}" ${option === pageSize ? "selected" : ""}>${option}</option>`).join("")}
          </select>
        </label>
        <div class="pagination-pages" aria-label="Cambiar pagina">
          ${pageButton("Anterior", page - 1, page <= 1)}
          ${pages}
          ${pageButton("Siguiente", page + 1, page >= totalPages)}
        </div>
      `;
      pagination.dispatchEvent(new CustomEvent("sial:table-page-state", {
        detail: { page, pageSize, total }
      }));
    }

    function filterRows() {
      if (resetButton) resetButton.hidden = !hasActiveFilters();
      const term = (search?.value || "").trim().toLowerCase();
      const state = status?.value || "all";
      const ctx = context?.value || "all";
      const filteredRows = rows.filter((row) => {
        const show = (!term || row.textContent.toLowerCase().includes(term)) &&
          (state === "all" || row.dataset.status === state) &&
          (ctx === "all" || row.dataset.context === ctx) &&
          extraFilters.every(({ control, datasetKey }) => {
            const value = control?.value || "all";
            return value === "all" || row.dataset[datasetKey] === value;
          }) && (!config.rowPredicate || config.rowPredicate(row));
        row.dataset.filterMatch = show ? "true" : "false";
        return show;
      });
      const visible = filteredRows.length;
      const totalPages = Math.max(1, Math.ceil(visible / pageSize));
      page = Math.min(Math.max(page, 1), totalPages);
      const startIndex = (page - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      rows.forEach((row) => {
        const filteredIndex = filteredRows.indexOf(row);
        const show = filteredIndex >= startIndex && filteredIndex < endIndex;
        row.classList.toggle("is-hidden", !show);
      });
      empty?.classList.toggle("show", visible === 0);
      if (count) {
        count.textContent = `${visible} ${visible === 1 ? "registro" : "registros"}`;
        count.dataset.sialRecordCount = String(visible);
        count.dispatchEvent(new CustomEvent("sial:table-count-state", { detail: { total: visible } }));
      }
      renderPagination(visible);
    }

    filterControls.forEach((control) => {
      control.addEventListener(control.tagName === "INPUT" ? "input" : "change", () => {
        page = 1;
        filterRows();
      });
    });
    resetButton?.addEventListener("click", () => {
      filterControls.forEach((control) => {
        control.value = defaultValue(control);
        control.dispatchEvent(new Event(control.tagName === "INPUT" ? "input" : "change", { bubbles: true }));
      });
      page = 1;
      filterRows();
      const visibleSearch = search?.id ? document.getElementById(`sial-library-${search.id}`) : null;
      (visibleSearch || search)?.focus();
    });

    pagination?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button || button.disabled) return;
      page = Number(button.dataset.page) || 1;
      filterRows();
    });

    pagination?.addEventListener("change", (event) => {
      const selector = event.target.closest("[data-page-size]");
      if (!selector) return;
      pageSize = Number(selector.value) || 10;
      page = 1;
      filterRows();
    });
    pagination?.addEventListener("sial:table-page-request", (event) => {
      page = Number(event.detail?.page) || 1;
      filterRows();
    });
    pagination?.addEventListener("sial:table-page-size-request", (event) => {
      pageSize = Number(event.detail?.pageSize) || 10;
      page = 1;
      filterRows();
    });
    document.addEventListener("sial:table-state-change", () => {
      page = 1;
      filterRows();
    });
    filterRows();
  }

  function cleanExportText(node) {
    if (!node) return "";
    const copy = node.cloneNode(true);
    copy.querySelectorAll?.("br").forEach((breakNode) => breakNode.replaceWith(" "));
    return String(copy.textContent || "").replace(/\s+/g, " ").trim();
  }

  function csvCell(value) {
    const text = String(value || "");
    return /[",;\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  }

  function exportFileName(value) {
    return normalize(value || "sial-export")
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "sial-export";
  }

  function exportableColumns(table) {
    const headers = qsa("thead th", table);
    if (!headers.length) {
      const cells = qsa("tbody tr:first-child td, tbody tr:first-child th", table);
      return cells.map((_, index) => index);
    }
    return headers
      .map((header, index) => ({ header: cleanExportText(header).toLowerCase(), index }))
      .filter((item) => item.header !== "acciones")
      .map((item) => item.index);
  }

  function rowsForExport(table) {
    const rows = qsa("tbody tr", table);
    const hasFilterState = rows.some((row) => row.dataset.filterMatch !== undefined);
    return rows.filter((row) => {
      if (row.classList.contains("empty-state")) return false;
      if (hasFilterState) return row.dataset.filterMatch === "true";
      return !row.classList.contains("is-hidden");
    });
  }

  function exportTableTitle(table) {
    const monthTitle = table.closest(".month-card")?.querySelector(".month-title");
    const cardTitle = table.closest(".card")?.querySelector(".card-title");
    return cleanExportText(monthTitle || cardTitle);
  }

  function tablesForExport(button) {
    const targetSelector = button.dataset.exportTarget;
    const target = targetSelector ? qs(targetSelector) : (button.closest(".card") || document);
    if (target?.matches?.("table")) return [target];
    const tables = target ? qsa("table", target) : [];
    if (tables.length) return tables;
    const fallback = qs("table");
    return fallback ? [fallback] : [];
  }

  function buildTableCsv(tables) {
    const lines = [];
    tables.forEach((table, tableIndex) => {
      const columns = exportableColumns(table);
      const headers = qsa("thead th", table);
      const title = exportTableTitle(table);
      if (tables.length > 1 && title) lines.push(csvCell(title));
      if (headers.length) lines.push(columns.map((index) => csvCell(cleanExportText(headers[index]))).join(";"));
      rowsForExport(table).forEach((row) => {
        const cells = qsa("td, th", row);
        lines.push(columns.map((index) => csvCell(cleanExportText(cells[index]))).join(";"));
      });
      if (tableIndex < tables.length - 1) lines.push("");
    });
    return `\uFEFF${lines.join("\n")}`;
  }

  function downloadCsv(filename, content) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${exportFileName(filename)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function initTableExport(config = {}) {
    const buttons = qsa(config.selector || "[data-export-table]").filter((button) => button.dataset.exportReady !== "true");
    buttons.forEach((button) => {
      button.dataset.exportReady = "true";
      button.addEventListener("click", () => {
        const tables = tablesForExport(button);
        if (!tables.length) return;
        const fallbackName = cleanExportText(button.closest(".card")?.querySelector(".card-title")) || document.title || "sial-export";
        downloadCsv(button.dataset.exportFilename || fallbackName, buildTableCsv(tables));
      });
    });
  }

  function initDrawer() {
    const drawer = qs("#detailDrawer");
    const backdrop = qs("#detailBackdrop");
    if (!drawer || !backdrop) return;

    const close = () => {
      drawer.classList.remove("show");
      backdrop.classList.remove("show");
      drawer.setAttribute("aria-hidden", "true");
    };

    qsa("[data-open-detail]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        const row = event.target.closest("tr");
        if (!row) return;
        qsa("[data-detail-target]").forEach((node) => {
          node.textContent = row.dataset[node.dataset.detailTarget] || "-";
        });
        const audit = qs("#detailAudit");
        if (audit) {
          audit.innerHTML = (row.dataset.audit || "").split(";").filter(Boolean).map((item) => {
            const [title, meta] = item.split("|");
            return `<div class="audit-item"><strong>${title || "-"}</strong><div class="muted">${meta || ""}</div></div>`;
          }).join("");
        }
        drawer.classList.add("show");
        backdrop.classList.add("show");
        drawer.setAttribute("aria-hidden", "false");
        qs("#closeDetail")?.focus();
      });
    });

    qs("#closeDetail")?.addEventListener("click", close);
    backdrop.addEventListener("click", close);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
  }

  function initStateActionConfirm(config = {}) {
    if (document.querySelector("[data-sial-react-view]")) return;
    const selector = config.selector || 'tbody button[aria-label^="Inactivar"], tbody button[aria-label^="Activar"]';
    const allButtons = qsa(selector).filter((button) => !button.closest('[data-sial-component="Table"]'));
    const buttons = allButtons.filter((button) => button.dataset.stateConfirmReady !== "true");
    if (!buttons.length) return;

    const inactiveIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12"></path><path d="m6 6 12 12"></path></svg>';
    const activeIcon = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
    const storageKey = `sial-catalog-state:${location.pathname}`;
    function readSavedStates() {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
        return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
      } catch { return {}; }
    }
    function rowIdentity(row) {
      return [row.dataset.id || row.dataset.code || row.cells[0]?.textContent?.trim(), row.dataset.version].filter(Boolean).join(":");
    }
    function restoreSavedStates() {
      const saved = readSavedStates();
      allButtons.forEach((button) => {
        const row = button.closest("tr");
        if (row?._sialPersistState) return;
        const entry = row && saved[rowIdentity(row)];
        if (!entry || !["active", "inactive"].includes(entry.status)) return;
        row.dataset.status = entry.status;
        row.dataset.state = entry.status === "active" ? "Activo" : "Inactivo";
        if (typeof entry.audit === "string") row.dataset.audit = entry.audit;
        const status = qs("[data-state-badge]", row) || qs(".status", row);
        if (status) {
          status.classList.remove("status-active", "status-warning", "status-inactive");
          status.classList.add(entry.status === "active" ? "status-active" : "status-inactive");
          status.textContent = row.dataset.state;
        }
        const audit = String(row.dataset.audit || "").split(";")[0]?.split("|") || [];
        const actionCell = button.closest("td");
        const cells = Array.from(row.children);
        const auditCell = cells[cells.indexOf(actionCell) - 1];
        if (auditCell?.classList.contains("muted") && audit[0]) {
          const [actor, ...time] = String(audit[1] || "").split(" - ");
          auditCell.replaceChildren(document.createTextNode(`${audit[0]} - ${actor}`));
          if (time.length) auditCell.append(document.createElement("br"), document.createTextNode(time.join(" - ")));
        }
        const entityLabel = getEntityLabel(button);
        syncButton(button, entry.status === "active" ? "active" : "inactive", entityLabel);
      });
    }
    let pending = null;
    let lastTrigger = null;

    let backdrop = qs("[data-state-confirm-backdrop]");
    let dialog = qs("[data-state-confirm-dialog]");
    if (!backdrop || !dialog) {
      backdrop = document.createElement("div");
      backdrop.className = "confirm-backdrop";
      backdrop.dataset.stateConfirmBackdrop = "true";
      backdrop.hidden = true;
      dialog = document.createElement("section");
      dialog.className = "confirm-dialog";
      dialog.dataset.stateConfirmDialog = "true";
      dialog.hidden = true;
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", "stateConfirmTitle");
      dialog.setAttribute("aria-describedby", "stateConfirmDescription");
      dialog.innerHTML = `
        <div class="confirm-dialog-head">
          <div>
            <h2 id="stateConfirmTitle">Confirmar acción</h2>
            <p id="stateConfirmDescription">Esta acción modifica la disponibilidad del registro y conserva auditoría.</p>
          </div>
          <button class="icon-btn" type="button" data-state-confirm-close aria-label="Cerrar confirmación">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12"></path><path d="m6 6 12 12"></path></svg>
          </button>
        </div>
        <div class="confirm-dialog-body">
          <div class="confirm-summary">
            <span>Registro</span>
            <strong data-state-confirm-record>-</strong>
          </div>
          <div class="notice notice-warning" data-state-confirm-notice>
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 8v5"></path><path d="M12 16h.01"></path></svg>
            <span data-state-confirm-message>-</span>
          </div>
          <div class="notice notice-info">
            <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5"></path><path d="M4 19h16"></path><path d="M8 15l3-4 3 2 5-7"></path></svg>
            <span>La acción quedará registrada con usuario, fecha y hora en la auditoría.</span>
          </div>
        </div>
        <div class="confirm-dialog-actions">
          <button class="btn btn-secondary" type="button" data-sial-button-adapter data-state-confirm-cancel>Cancelar</button>
          <button class="btn btn-danger" type="button" data-sial-button-adapter data-state-confirm-accept>Inactivar registro</button>
        </div>
      `;
      document.body.append(backdrop, dialog);
    }

    const title = qs("#stateConfirmTitle", dialog);
    const description = qs("#stateConfirmDescription", dialog);
    const record = qs("[data-state-confirm-record]", dialog);
    const message = qs("[data-state-confirm-message]", dialog);
    const notice = qs("[data-state-confirm-notice]", dialog);
    const accept = qs("[data-state-confirm-accept]", dialog);

    function getButtonAction(button) {
      const label = button.getAttribute("aria-label") || "";
      if (/^Inactivar\b/i.test(label)) return "inactive";
      if (/^Activar\b/i.test(label)) return "active";
      return button.dataset.stateAction === "active" ? "active" : "inactive";
    }

    function getEntityLabel(button) {
      const label = button.getAttribute("aria-label") || "registro";
      return label.replace(/^(Inactivar|Activar)\s+/i, "").trim() || "registro";
    }

    function syncButton(button, action, entityLabel) {
      const nextAction = action === "active" ? "inactive" : "active";
      const nextLabel = nextAction === "active" ? "Activar" : "Inactivar";
      button.dataset.stateAction = nextAction;
      button.setAttribute("aria-label", `${nextLabel} ${entityLabel}`);
      button.setAttribute("title", `${nextLabel} ${entityLabel}`);
      button.innerHTML = nextAction === "active" ? activeIcon : inactiveIcon;
    }

    function closeDialog() {
      const label = pending?.button?.getAttribute("aria-label");
      const identity = pending?.row?.dataset.code || pending?.row?.cells[0]?.textContent?.trim();
      pending = null;
      backdrop.hidden = true;
      dialog.hidden = true;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const candidates = qsa('main [data-sial-component="Table"] button[aria-label]').filter((node) => node.getAttribute("aria-label") === label && node.getClientRects().length);
        const visibleTrigger = candidates.find((node) => identity && node.closest("tr")?.textContent.includes(identity)) || candidates[0];
        (visibleTrigger || (lastTrigger?.isConnected && lastTrigger.getClientRects().length ? lastTrigger : null))?.focus();
      }));
    }

    function openDialog(button) {
      const row = button.closest("tr");
      if (!row) return;
      const action = getButtonAction(button);
      const entityLabel = getEntityLabel(button);
      const recordLabel = [row.dataset.code, row.dataset.name].filter(Boolean).join(" - ") || row.cells[0]?.textContent?.trim() || "Registro seleccionado";
      pending = { action, button, entityLabel, row };
      lastTrigger = document.activeElement?.closest('[data-sial-component="Table"]') ? document.activeElement : button;

      const isActivation = action === "active";
      title.textContent = isActivation ? "Confirmar activación" : "Confirmar inactivación";
      description.textContent = isActivation ? "El registro volverá a quedar disponible según las reglas del módulo." : "El registro no se elimina; solo cambia su disponibilidad operativa.";
      record.textContent = recordLabel;
      message.textContent = isActivation
        ? "El registro quedará activo y podrá usarse nuevamente en nuevas operaciones si cumple las reglas funcionales."
        : "El registro quedará inactivo y no estará disponible para nuevas operaciones. Podrá reactivarse si el usuario cuenta con permisos.";
      message.removeAttribute("role");
      notice.classList.toggle("notice-warning", !isActivation);
      notice.classList.toggle("notice-success", isActivation);
      accept.textContent = isActivation ? "Activar registro" : "Inactivar registro";
      accept.classList.toggle("btn-primary", isActivation);
      accept.classList.toggle("btn-danger", !isActivation);
      backdrop.hidden = false;
      dialog.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const cancel = qs("[data-state-confirm-cancel]", dialog);
        if (!dialog.hidden) (cancel?.previousElementSibling?.querySelector("button") || cancel)?.focus();
      }));
    }

    function updateVisibleAudit(row, auditAction, timestamp, button) {
      const actionCell = button.closest("td");
      if (!actionCell) return;
      const cells = Array.from(row.children);
      const auditCell = cells[cells.indexOf(actionCell) - 1];
      if (!auditCell?.classList.contains("muted")) return;
      auditCell.innerHTML = `${escapeHtml(auditAction)} - prototipo.ui<br />${escapeHtml(timestamp)}`;
    }

    function applyStateAction() {
      if (!pending) return;
      const { action, button, entityLabel, row } = pending;
      const isActivation = action === "active";
      const nextStatus = isActivation ? "active" : "inactive";
      const nextState = isActivation ? "Activo" : "Inactivo";
      const auditAction = isActivation ? "Activar" : "Inactivar";
      const timestamp = new Date().toLocaleString("es-CO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const nextAudit = `${auditAction}|prototipo.ui - ${timestamp}${row.dataset.audit ? `;${row.dataset.audit}` : ""}`;
      try {
        if (row._sialPersistState) {
          row._sialPersistState({ status: nextStatus, audit: nextAudit });
        } else {
          const identity = rowIdentity(row);
          if (!identity) throw new Error("Registro sin identificador");
          const saved = readSavedStates();
          saved[identity] = { status: nextStatus, audit: nextAudit };
          localStorage.setItem(storageKey, JSON.stringify(saved));
        }
      } catch {
        if (window.CompanyFeedback || window.TransportFeedback) (window.CompanyFeedback || window.TransportFeedback).show("No se pudo cambiar el estado", "error", "El registro conserva su estado anterior. Intenta nuevamente.");
        else { message.textContent = "No se pudo guardar el cambio. El registro conserva su estado anterior."; message.setAttribute("role", "alert"); }
        return;
      }
      row.dataset.status = nextStatus;
      row.dataset.state = nextState;
      row.dataset.audit = nextAudit;

      const status = qs("[data-state-badge]", row) || qs(".status", row);
      if (status) {
        status.classList.remove("status-active", "status-warning", "status-inactive");
        status.classList.add(isActivation ? "status-active" : "status-inactive");
        status.textContent = nextState;
      }

      updateVisibleAudit(row, auditAction, timestamp, button);
      syncButton(button, action, entityLabel);
      row.classList.add("state-updated");
      setTimeout(() => row.classList.remove("state-updated"), 1400);
      document.dispatchEvent(new CustomEvent("sial:table-state-change", { detail: { row, status: nextStatus } }));
      closeDialog();
      (window.CompanyFeedback || window.TransportFeedback)?.show(isActivation ? "Registro activado" : "Registro inactivado");
    }

    restoreSavedStates();
    buttons.forEach((button) => {
      button.dataset.stateConfirmReady = "true";
      button.dataset.stateAction = getButtonAction(button);
      button.setAttribute("title", button.getAttribute("aria-label") || "Cambiar estado");
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openDialog(button);
      });
    });

    qsa("[data-state-confirm-close], [data-state-confirm-cancel]", dialog).forEach((button) => {
      if (button.dataset.stateConfirmCloseReady === "true") return;
      button.dataset.stateConfirmCloseReady = "true";
      button.addEventListener("click", closeDialog);
    });
    if (backdrop.dataset.stateConfirmCloseReady !== "true") {
      backdrop.dataset.stateConfirmCloseReady = "true";
      backdrop.addEventListener("click", closeDialog);
    }
    if (accept.dataset.stateConfirmAcceptReady !== "true") {
      accept.dataset.stateConfirmAcceptReady = "true";
      accept.addEventListener("click", applyStateAction);
    }
    if (document.documentElement.dataset.stateConfirmEscapeReady !== "true") {
      document.documentElement.dataset.stateConfirmEscapeReady = "true";
      document.addEventListener("keydown", (event) => {
        if (dialog.hidden) return;
        if (event.key === "Escape") { event.preventDefault(); closeDialog(); return; }
        if (event.key !== "Tab") return;
        const focusable = qsa('button:not([disabled]):not(.sial-native-proxy), [href], [tabindex]:not([tabindex="-1"])', dialog).filter((node) => node.getClientRects().length);
        if (!focusable.length) { event.preventDefault(); return; }
        const index = focusable.indexOf(document.activeElement);
        if (event.shiftKey && index <= 0) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
        else if (!event.shiftKey && (index < 0 || index === focusable.length - 1)) { event.preventDefault(); focusable[0].focus(); }
      });
    }
  }

  function initEmbeddedForm(config = {}) {
    const panel = qs(config.panel || "[data-inline-form-panel]");
    const openButton = qs(config.openButton || "[data-open-inline-form]");
    const cancelButton = qs(config.cancelButton || "[data-cancel-inline-form]");
    const title = qs(config.title || "[data-inline-form-title]");
    const form = panel?.querySelector("form");
    if (!panel || !openButton) return;

    const open = (mode = "new") => {
      panel.classList.remove("is-hidden");
      openButton.setAttribute("aria-expanded", "true");
      if (title) title.textContent = mode === "edit" ? config.editTitle || "Editar registro" : config.newTitle || "Nuevo registro";
      panel.querySelector("input:not([readonly]), select, textarea")?.focus();
    };

    const close = () => {
      panel.classList.add("is-hidden");
      openButton.setAttribute("aria-expanded", "false");
      form?.reset();
      openButton.focus();
    };

    openButton.addEventListener("click", () => open("new"));
    cancelButton?.addEventListener("click", close);
    qsa(config.editButtons || "[data-edit-inline]").forEach((button) => {
      button.addEventListener("click", () => open("edit"));
    });
  }

  function initReleaseChangelog(config = {}) {
    const releases = Array.isArray(config.releases) ? config.releases : [];
    const list = qs(config.list || "#releaseList");
    const search = qs(config.search || "#releaseSearch");
    const moduleFilter = qs(config.moduleFilter || "#moduleFilter");
    const typeFilter = qs(config.typeFilter || "#typeFilter");
    const empty = qs(config.empty || "#releaseEmpty");
    const count = qs(config.count || "#releaseCount");
    const copyButton = config.copyButton ? qs(config.copyButton) : null;
    const cardClass = config.cardClass || "public-release-card";
    const typeLabels = { ...defaultTypeLabels, ...(config.typeLabels || {}) };
    const countLabel = config.countLabel || "versiones visibles";
    const copyText = config.copyText || "Copiar enlace";
    if (!list) return;

    function releaseTemplate(release) {
      const changes = (release.changes || []).map((change) => `<li>${escapeHtml(change)}</li>`).join("");
      const searchValue = normalize(`${release.version} ${release.title} ${release.moduleLabel} ${release.summary} ${(release.changes || []).join(" ")}`);
      return `
        <article class="release-card ${cardClass}" id="${escapeHtml(release.id)}" data-module="${escapeHtml(release.module)}" data-type="${escapeHtml(release.type)}" data-search="${escapeHtml(searchValue)}">
          <div class="release-date">
            <span>${escapeHtml(release.date)}</span>
            <strong>${escapeHtml(release.version)}</strong>
          </div>
          <div class="release-content">
            <div class="release-head">
              <div>
                <p class="section-kicker">${escapeHtml(release.moduleLabel)}</p>
                <h2>${escapeHtml(release.title)}</h2>
              </div>
              <span class="tag tag-success">${escapeHtml(typeLabels[release.type] || release.type)}</span>
            </div>
            <p>${escapeHtml(release.summary)}</p>
            <ul>${changes}</ul>
          </div>
        </article>
      `;
    }

    function applyFilters() {
      const term = normalize(search?.value);
      const module = moduleFilter?.value || "all";
      const type = typeFilter?.value || "all";
      let visible = 0;

      qsa(".release-card", list).forEach((card) => {
        const show = (!term || card.dataset.search.includes(term)) &&
          (module === "all" || card.dataset.module === module) &&
          (type === "all" || card.dataset.type === type);
        card.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      empty?.classList.toggle("show", visible === 0);
      if (count) count.textContent = `${visible} ${countLabel}`;
    }

    list.innerHTML = releases.map(releaseTemplate).join("");
    [search, moduleFilter, typeFilter].filter(Boolean).forEach((control) => {
      control.addEventListener(control.tagName === "INPUT" ? "input" : "change", applyFilters);
    });

    copyButton?.addEventListener("click", async () => {
      const url = window.location.href.split("#")[0];
      try {
        await navigator.clipboard.writeText(url);
        copyButton.textContent = "Enlace copiado";
      } catch {
        copyButton.textContent = "Copia no disponible";
      }
      setTimeout(() => {
        copyButton.textContent = copyText;
      }, 1800);
    });

    initThemeToggle();
    applyFilters();
  }

  return {
    qs,
    qsa,
    escapeHtml,
    normalize,
    getSharedAssetUrl,
    ensureFavicon,
    initThemeToggle,
    initPageTransitions,
    initSidebarToggle,
    initNavigation,
    initShell,
    initProfileMenu,
    get navigationRegistry() { return navigationRegistry; },
    loadNavigationContract,
    setFieldState,
    initDatePickers,
    initTableFilters,
    initTableExport,
    initDrawer,
    initStateActionConfirm,
    initEmbeddedForm,
    initReleaseChangelog
  };
})();

window.SIALCore = SIALCore;

SIALCore.ensureFavicon();
if (!document.querySelector('script[data-sial-filter-motion]')) {
  const motionScript = document.createElement('script');
  motionScript.src = SIALCore.getSharedAssetUrl('sial-filter-motion.js?v=20261030-shared-2');
  motionScript.dataset.sialFilterMotion = 'true';
  document.head.appendChild(motionScript);
}

if (!document.querySelector('link[data-sial-filter-reset-style]')) {
  const filterStyle = document.createElement('link');
  filterStyle.rel = 'stylesheet';
  filterStyle.href = SIALCore.getSharedAssetUrl('sial-filter-reset.css?v=20261103-actions');
  filterStyle.dataset.sialFilterResetStyle = 'true';
  document.head.appendChild(filterStyle);
}

// Complements custom legacy tables that do not use initTableFilters. React views own
// their filter state and render the same action from table-filter-reset.jsx.
function mountCustomTableFilterResets() {
  if (document.querySelector('[data-sial-react-view]')) return;
  document.querySelectorAll('main .toolbar, main .filters, main .workflow-filters').forEach((host) => {
    if (!host.closest('.card, article')?.querySelector('table')) return;
    const existing = Array.from(host.querySelectorAll('button')).find((button) => button.dataset.hubClear !== undefined || /^limpiar filtros$/i.test(button.textContent.trim()));
    if (existing) {
      existing.classList.remove('btn', 'btn-ghost', 'btn-secondary');
      existing.classList.add('sial-filter-reset');
      existing.innerHTML = sialBroomIconMarkup;
      existing.setAttribute('aria-label', 'Limpiar filtros');
      existing.title = 'Limpiar filtros';
      markFilterToolbar(host, existing);
      return;
    }
    if (host.querySelector('.sial-filter-reset')) return;
    const controls = Array.from(host.querySelectorAll('input[type="search"], input[type="text"], input[type="date"], select'));
    if (!controls.length) return;
    const baseline = (control) => control.tagName === 'SELECT'
      ? (Array.from(control.options).find((option) => option.value === 'all' || option.value === '')?.value ?? control.options[0]?.value ?? '')
      : '';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sial-filter-reset';
    button.innerHTML = sialBroomIconMarkup;
    button.setAttribute('aria-label', 'Limpiar filtros');
    button.title = 'Limpiar filtros';
    button.hidden = true;
    const sync = () => { button.hidden = !controls.some((control) => control.value !== baseline(control)); };
    controls.forEach((control) => {
      control.addEventListener('input', sync);
      control.addEventListener('change', sync);
    });
    button.addEventListener('click', () => {
      controls.forEach((control) => {
        control.value = baseline(control);
        control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      });
      sync();
      const search = controls.find((control) => control.type === 'search');
      const visibleSearch = search?.id ? document.getElementById(`sial-library-${search.id}`) : null;
      (visibleSearch || search)?.focus();
    });
    host.appendChild(button);
    markFilterToolbar(host, button);
    sync();
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountCustomTableFilterResets, { once: true });
else mountCustomTableFilterResets();

function loadLibraryTableControls() {
  if (document.querySelector("[data-sial-react-view]")) {
    document.documentElement.dataset.sialLibraryControls = "ready";
    return;
  }
  if (document.querySelector('script[data-sial-library-runtime]')) return;
  if (!document.querySelector("main .toolbar select.select, main .workflow-filters select.select, main .trace-search-input input[data-sial-search-adapter], main .permission-toolbar select.select, main .permission-toolbar input[data-sial-search-adapter], .table-wrap .row-actions, .table-pagination, .card-actions .chip, .table-wrap[data-sial-table-adapter], .inline-form-panel .field[data-sial-form-control], .form-card .field[data-sial-form-control], .additional-form .field[data-sial-form-control], .recurring-form-grid .field[data-sial-form-control], .adjust-request-group[data-sial-number-adapter], .suggest-workspace-head > .status, main .page .status[data-sial-chip-adapter], button.btn[data-sial-button-adapter], main .page .notice[data-sial-notice-adapter], main [data-sial-dynamic-notice], main .page [data-sial-chip-adapter], .brand-badge, .brand-mark")) {
    document.documentElement.dataset.sialLibraryControls = "ready";
    return;
  }
  document.documentElement.dataset.sialLibraryControls = "loading";
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = SIALCore.getSharedAssetUrl("vendor/sial-ui-runtime.css?v=20261103-port4");
  style.dataset.sialLibraryRuntime = "true";
  document.head.appendChild(style);
  const script = document.createElement("script");
  script.src = SIALCore.getSharedAssetUrl("vendor/sial-ui-runtime.js?v=20261103-port4");
  script.dataset.sialLibraryRuntime = "true";
  document.body.appendChild(script);
  window.setTimeout(() => {
    if (document.documentElement.dataset.sialLibraryControls === "loading") {
      document.documentElement.dataset.sialLibraryControls = "ready";
    }
  }, 5000);
}

function watchLibraryTableControls() {
  loadLibraryTableControls();
  if (document.querySelector('script[data-sial-library-runtime], [data-sial-react-view]')) return;
  const observer = new MutationObserver(() => {
    loadLibraryTableControls();
    if (document.querySelector('script[data-sial-library-runtime], [data-sial-react-view]')) observer.disconnect();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  window.setTimeout(() => observer.disconnect(), 10000);
}

/* === SIAL View Motion START (reversible hook) === */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    SIALCore.initPageTransitions();
    SIALCore.initProfileMenu();
    watchLibraryTableControls();
  }, { once: true });
} else {
  SIALCore.initPageTransitions();
  SIALCore.initProfileMenu();
  watchLibraryTableControls();
}
/* === SIAL View Motion END (reversible hook) === */

/* Bandeja compartida de la propuesta web. */
(() => {
  const root = new URL("../", document.currentScript.src);
  const bell = document.querySelector('button[aria-label="Notificaciones"]');
  if (!bell) return;
  bell.classList.add("sial-alert-bell");
  bell.setAttribute("aria-haspopup", "dialog");
  bell.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M10.5 4a1.5 1.5 0 0 1 3 0v.55a7 7 0 0 1 5.45 6.82v2.03c0 1.32.42 2.5 1.45 3.65.7.79.16 2.05-.91 2.05H4.51c-1.07 0-1.61-1.26-.91-2.05 1.03-1.15 1.45-2.33 1.45-3.65v-2.03a7 7 0 0 1 5.45-6.82V4ZM9.55 20.2h4.9a2.5 2.5 0 0 1-4.9 0Z"/></svg>';
  const badge = document.createElement("span");
  badge.className = "sial-alert-count";
  bell.append(badge);
  const feedbackScript = document.createElement('script');
  feedbackScript.src = new URL('shared/vendor/notification-feedback.js?v=20261204-bell-2', root).href;
  document.head.append(feedbackScript);
  // La página puede aportar su bandeja al mismo acceso global, sin los fixtures genéricos.
  if (document.body.dataset.sialNotificationScope === "conmat-carrier") {
    bell.setAttribute("aria-controls", "sial-alert-tray");
    const sync = event => {
      const unread = Math.max(0, Number(event.detail?.unread) || 0);
      badge.textContent = unread || "";
      badge.hidden = unread === 0;
      bell.setAttribute("aria-label", `Notificaciones, ${unread} sin leer`);
      bell.setAttribute("aria-expanded", String(Boolean(event.detail?.open)));
    };
    sync({detail:{unread:0,open:false}});
    window.addEventListener("sial:notifications-state", sync);
    bell.addEventListener("click", () => window.dispatchEvent(new Event("sial:notifications-open")));
    return;
  }
  const tray = document.createElement("section");
  tray.id = "sial-alert-tray";
  tray.className = "profile-panel profile-panel-wide";
  tray.setAttribute("role","dialog");
  tray.hidden = true;
  tray.setAttribute("aria-label", "Notificaciones");
  tray.innerHTML = '<div class="profile-summary"><div class="alert-heading"><strong class="profile-user">Notificaciones</strong><button aria-label="Cerrar notificaciones">×</button></div><div id="notificationStateFilter" role="group" aria-label="Filtrar notificaciones"></div></div><div class="alert-list profile-assignment-content"></div>';
  const content = document.createElement("div");
  content.className = "alert-content";
  content.append(...Array.from(tray.childNodes));
  tray.append(content);
  document.body.append(tray);
  bell.setAttribute("aria-controls", tray.id);
  const list = tray.querySelector(".alert-list");
  const filterControl = tray.querySelector("#notificationStateFilter");
  let filter = "Todas";
  let active = null;
  const entries = [
    ["BOR-2026-033-01","Referencia por confirmar","Media","Hoy, 08:42"],
    ["AC-2026-032","Aviso de corte publicado","Informativa","Hoy, 10:24"],
    ["AC-2026-031-01","Una referencia requiere modificación","Alta","Ahora"]
  ];
  const key = "sial-propuesta-bandeja-v2";
  let state;
  try { state = JSON.parse(sessionStorage.getItem(key)); } catch {}
  if (!Array.isArray(state) || !state.length || !state.every(item => item && entries[item.source])) {
    let previous;
    try { previous = JSON.parse(sessionStorage.getItem("sial-propuesta-bandeja-v1")); } catch {}
    state = entries.flatMap((_, source) => (previous?.[source]?.visible ?? (source < 2))
      ? [{source, visible:true, read:!!previous?.[source]?.read, pending:!!previous?.[source]?.pending}] : []);
  }
  const save = () => { try { sessionStorage.setItem(key,JSON.stringify(state)); } catch {} };
  const demoLimit = 5;
  if (state.length > demoLimit) {
    state = state.slice(-2);
    save();
  }
  const opened = () => !tray.hidden;
  function position() {
    if (!opened()) return;
    const box = bell.getBoundingClientRect();
    tray.style.top = (box.bottom + 10) + "px";
    tray.style.left = Math.max(8,Math.min(box.right - tray.offsetWidth,innerWidth-tray.offsetWidth-8)) + "px";
    tray.style.setProperty("--alert-pointer", (box.left + box.width / 2 - parseFloat(tray.style.left) - 5) + "px");
    content.style.maxHeight = Math.max(96,innerHeight-box.bottom-20) + "px";
  }
  function render() {
    const unread = state.filter(s => s.visible && !s.read).length;
    const priority = ["Alta","Media","Informativa"].find(p => state.some(s => entries[s.source][2] === p && !s.read));
    badge.textContent = unread || "";
    badge.dataset.priority = priority || "";
    bell.setAttribute("aria-label", "Notificaciones, "+unread+" sin leer"+(priority?", prioridad "+priority:""));
    bell.setAttribute("aria-expanded", String(opened()));
    list.innerHTML = "";
    for (let i=state.length-1; i>=0; i--) {
      const s = state[i], [id,title,level,initialTime] = entries[s.source];
      const time = s.arrived ? new Date(s.arrived).toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit"}) : initialTime;
      if (!s.visible || (filter==="Sin leer" && s.read) || (filter==="Pendientes" && !s.pending)) continue;
      const row = document.createElement("article");
      row.dataset.index = i;
      row.innerHTML = '<div><small>Planeación · '+time+'</small><strong>'+title+'</strong><small>'+id+'</small><span data-priority="'+level+'">'+level+'</span> <small>'+[!s.read && "Sin leer",s.pending && "Pendiente"].filter(Boolean).join(" · ")+'</small></div><button class="alert-more" aria-haspopup="menu" aria-label="Acciones de '+id+'" aria-expanded="'+(active===i)+'">···</button>';
      list.append(row);
    }
    if (!list.children.length) {
      const empty = document.createElement("p");
      empty.className = "alert-empty";
      empty.textContent = {
        "Todas": "Aún no hay notificaciones.",
        "Sin leer": "Estás al día. No tienes notificaciones sin leer.",
        "Pendientes": "No tienes notificaciones marcadas como pendientes."
      }[filter];
      list.append(empty);
    }
    position();
  }
  function close(restoreFocus = true) {
    dismissMenu();
    tray.hidden = true;
    render();
    if (restoreFocus) bell.focus();
  }
  bell.addEventListener("click", () => {
    if (opened()) return close();
    tray.hidden=false; render(); tray.querySelector("button").focus();
  });
  tray.querySelector(".alert-heading button").onclick = close;
  filterControl.addEventListener("filterchange", event => {
    filter = event.detail;
    dismissMenu();
    render();
  });
  function dismissMenu() {
    if (active === null) return;
    list.querySelector('article[data-index="'+active+'"] .alert-more')?.setAttribute("aria-expanded","false");
    active = null;
    filterControl.dispatchEvent(new CustomEvent("notificationmenu", {detail:null}));
  }
  function actions(e) {
    const row=e.target.closest("article");
    if (!row) return;
    e.preventDefault();
    const i=Number(row.dataset.index);
    const toggle=e.type==="click" && active===i;
    dismissMenu();
    if (toggle) return;
    active=i;
    const trigger=row.querySelector(".alert-more");
    const bounds=trigger.getBoundingClientRect();
    const pointer=e.type==="contextmenu" && (e.clientX || e.clientY);
    const x=pointer ? e.clientX : bounds.right;
    const y=pointer ? e.clientY : bounds.bottom;
    const s=state[i];
    trigger.setAttribute("aria-expanded","true");
    const commands = [
      ["go", "Ir al registro"],
      ["read", s.read ? "Marcar como no leída" : "Marcar como leída"],
      ["pending", s.pending ? "Quitar de pendientes" : "Marcar como pendiente"]
    ];
    filterControl.dispatchEvent(new CustomEvent("notificationmenu", {detail:{
      position:{x, y}, label:"Acciones de la notificación", returnFocusTo:trigger,
      onClose:dismissMenu,
      items:commands.map(([id,label]) => ({id,label,onSelect:()=>selectAction(i,id)}))
    }}));
  }
  list.oncontextmenu=actions;
  list.onclick=e=>{if(e.target.closest(".alert-more")) actions(e);};
  function selectAction(i,action) {
    const s=state[i];
    if (action==="go") {
      s.read=true; save();
      location.href=new URL("Gestion de Planeacion/consultar-aviso-corte.html?aviso="+entries[s.source][0],root);
      return;
    }
    if (action==="read") s.read=!s.read;
    if (action==="pending") s.pending=!s.pending;
    dismissMenu(); save(); render();
    (list.querySelector('article[data-index="'+i+'"] button') || tray.querySelector(".alert-heading button")).focus();
  };
  function scheduleArrival() {
    window.setTimeout(() => {
      if (!document.hidden && localStorage.getItem("sial-notifications") !== "false" && active === null) {
        const source = Math.floor(Math.random() * entries.length);
        const reset = state.length >= demoLimit;
        if (reset) state = [];
        state.push({source, arrived:Date.now(), visible:true, read:false, pending:false});
        const focusedRow = document.activeElement.closest(".alert-list article");
        save();
        render();
        if (focusedRow && reset) filterControl.querySelector("[aria-pressed=true]")?.focus({preventScroll:true});
        if (focusedRow && !reset) list.querySelector('article[data-index="'+focusedRow.dataset.index+'"] button')?.focus({preventScroll:true});
        const [id, title, priority] = entries[source];
        window.dispatchEvent(new CustomEvent('sial:notification-arrived', {detail:{id, title, priority}}));
      }
      scheduleArrival();
    }, 18000 + Math.floor(Math.random() * 12001));
  }
  scheduleArrival();
  document.addEventListener("pointerdown", event => {
    if (!opened() || event.target.closest(".bui-table-context-menu")) return;
    if (!tray.contains(event.target) && !bell.contains(event.target)) close(false);
  });
  document.addEventListener("keydown", e => { if(opened() && e.key==="Escape" && !e.defaultPrevented){e.preventDefault();close();} });
  window.addEventListener("resize",()=>{dismissMenu();position();});
  window.addEventListener("scroll",position,true);
  render();
})();
