
(() => {
  const STORAGE_KEY = "portfolio-transition-intent";
  const SCROLL_KEY = "portfolio-pending-scroll";

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  const HEADER_SELECTOR = ".site-header";

  function normalizePath(pathname) {
    return pathname
      .replace(/\/index\.html$/, "/")
      .replace(/\/?$/, "/");
  }

  function getPageIndex(pathname) {
    const path = normalizePath(pathname);

    if (/\/contact\/$/.test(path)) return 2;
    if (/\/about\/$/.test(path)) return 1;

    // Home, miscellaneous and individual project pages share position 0.
    return 0;
  }

  function getScrollBehavior() {
    return reducedMotion.matches ? "instant" : "smooth";
  }

  function closeMobileMenu() {
    const navToggle = document.getElementById("nav-toggle");

    if (navToggle) {
      navToggle.checked = false;
    }
  }

  function saveDirection(direction, destination) {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          direction,
          destination: normalizePath(destination),
          timestamp: Date.now()
        })
      );
    } catch {
      // Navigation works without session storage.
    }
  }

  function consumeDirection() {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);

      if (!stored) return null;

      const intent = JSON.parse(stored);

      if (
        intent.destination !== normalizePath(location.pathname) ||
        Date.now() - intent.timestamp > 5000
      ) {
        return null;
      }

      return intent.direction;
    } catch {
      return null;
    }
  }

  function savePendingScroll(sectionId, destination) {
    try {
      sessionStorage.setItem(
        SCROLL_KEY,
        JSON.stringify({
          sectionId,
          destination: normalizePath(destination),
          timestamp: Date.now()
        })
      );
      return true;
    } catch {
      return false;
    }
  }

  function consumePendingScroll() {
    try {
      const stored = sessionStorage.getItem(SCROLL_KEY);
      sessionStorage.removeItem(SCROLL_KEY);

      if (!stored) return null;

      const intent = JSON.parse(stored);

      if (
        intent.destination !== normalizePath(location.pathname) ||
        Date.now() - intent.timestamp > 5000
      ) {
        return null;
      }

      return intent.sectionId;
    } catch {
      return null;
    }
  }

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: getScrollBehavior()
    });
  }

  function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);

    if (!section) return false;

    section.scrollIntoView({
      behavior: getScrollBehavior(),
      block: "start"
    });

    return true;
  }

  
    function isNearSection(section) {
        const header = document.querySelector(HEADER_SELECTOR);

        const headerHeight = header
            ? header.getBoundingClientRect().height
            : 0;

        const sectionTop = section.getBoundingClientRect().top;

        // Only consider the section active when its heading
        // is close to its intended position below the header.
        const tolerance = 60;

        return Math.abs(sectionTop - headerHeight) <= tolerance;
    }


  /* ==========================================
     INCOMING PAGE TRANSITION
     ========================================== */

  const incomingDirection = consumeDirection();

  if (incomingDirection) {
    document.documentElement.dataset.transition =
      incomingDirection;
  }

  /* ==========================================
     SCROLL AFTER CROSS-PAGE NAVIGATION
     ========================================== */

  const pendingScroll = consumePendingScroll();

  if (pendingScroll) {
    const target = document.getElementById(pendingScroll);

    if (target) {
      // Ensure the new page starts at the top.
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
      }

      window.scrollTo({
        top: 0,
        behavior: "instant"
      });

      // Allow the incoming page transition to finish.
      window.setTimeout(() => {
        scrollToSection(pendingScroll);

        history.replaceState(
          history.state,
          "",
          `${location.pathname}${location.search}#${pendingScroll}`
        );

        if ("scrollRestoration" in history) {
          history.scrollRestoration = "auto";
        }
      }, reducedMotion.matches ? 0 : 400);
    }
  }

  /* ==========================================
     NAVIGATION CLICK HANDLER
     ========================================== */

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");

    if (!link || event.defaultPrevented) return;

    // Ignore modified clicks, downloads, and new tabs.
    if (
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    ) {
      return;
    }

    const destination = new URL(link.href);

    // Ignore external links.
    if (destination.origin !== location.origin) {
      return;
    }

    const currentPath = normalizePath(location.pathname);
    const targetPath = normalizePath(destination.pathname);

    const samePage =
      currentPath === targetPath &&
      location.search === destination.search;

    const isNavbarLink =
      link.closest(HEADER_SELECTOR) !== null;

    const sectionId = link.dataset.navSection;

    /* ==========================================
       SAME-PAGE NAVIGATION
       ========================================== */

    if (samePage) {
      // Only override navigation for navbar links.
      if (!isNavbarLink) return;

      event.preventDefault();
      closeMobileMenu();

      if (sectionId) {
        const section = document.getElementById(sectionId);

        
        if (sectionId) {
            const section = document.getElementById(sectionId);

            if (section) {
                const currentlyAtSection = isNearSection(section);

                if (currentlyAtSection) {
                // Projects is already visible:
                // return smoothly to the top.
                scrollToTop();

                history.replaceState(
                    history.state,
                    "",
                    destination.pathname + destination.search
                );
                } else {
                // Projects is farther down the page:
                // smoothly scroll to it.
                scrollToSection(sectionId);

                history.replaceState(
                    history.state,
                    "",
                    destination.pathname +
                    destination.search +
                    destination.hash
                );
                }

                return;
            }
        }

      }

      // Active navbar item or LM logo:
      // smooth scroll to top without a page tween.
      scrollToTop();

      history.replaceState(
        history.state,
        "",
        destination.pathname + destination.search
      );

      return;
    }

    /* ==========================================
       CROSS-PAGE NAVIGATION
       ========================================== */

    const currentIndex = getPageIndex(location.pathname);

    const destinationIndex =
      link.dataset.navIndex !== undefined
        ? Number(link.dataset.navIndex)
        : getPageIndex(destination.pathname);

    let direction =
      destinationIndex < currentIndex
        ? "back"
        : "forward";

    // Explicit Return Home override.
    if (link.dataset.navDirection === "back") {
      direction = "back";
    }

    // Store the direction for both documents.
    document.documentElement.dataset.transition = direction;

    saveDirection(direction, destination.pathname);

    /* ==========================================
       PROJECTS LINK FROM ANOTHER PAGE
       ========================================== */

    if (sectionId) {
      const saved = savePendingScroll(
        sectionId,
        destination.pathname
      );

      if (saved) {
        // Navigate without the hash so the browser
        // doesn't immediately jump to #projects.
        destination.hash = "";

        event.preventDefault();

        window.location.assign(destination.href);
        return;
      }
    }

    // Allow normal navigation.
    // Native View Transitions handle the page animation.
  });
})();
