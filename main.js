const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = window.Motion;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const setupLiveTime = () => {
  const timeEl = document.querySelector("[data-live-time]");
  if (!(timeEl instanceof HTMLElement)) {
    return;
  }

  const formatter = new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Europe/Bratislava",
  });

  const updateTime = () => {
    timeEl.textContent = formatter.format(new Date());
  };

  updateTime();

  const msUntilNextMinute = 60000 - (Date.now() % 60000);
  window.setTimeout(() => {
    updateTime();
    window.setInterval(updateTime, 60000);
  }, msUntilNextMinute);
};

setupLiveTime();

const setupProjectCardPageTransitions = () => {
  const projectLinks = Array.from(document.querySelectorAll(".work-card__link[data-open-transition]"));
  if (!projectLinks.length) {
    return;
  }

  projectLinks.forEach((link) => {
    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }

    link.addEventListener("click", (event) => {
      if (event.defaultPrevented) {
        return;
      }

      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      if (prefersReducedMotion || !motion || typeof motion.animate !== "function") {
        return;
      }

      if (link.dataset.transitioning === "true") {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      link.dataset.transitioning = "true";

      const storageKey = link.dataset.openTransition;
      const { animate } = motion;
      const sheet = document.createElement("div");
      sheet.setAttribute("aria-hidden", "true");
      Object.assign(sheet.style, {
        position: "fixed",
        inset: "0",
        background: "#000",
        pointerEvents: "none",
        transform: "translateY(100%)",
        zIndex: "9999",
      });

      document.body.appendChild(sheet);
      document.body.style.overflow = "hidden";
      animate(sheet, { y: [window.innerHeight, 0] }, { duration: 0.5, ease: [0.22, 1, 0.36, 1] });

      window.setTimeout(() => {
        if (storageKey) {
          try {
            sessionStorage.setItem(storageKey, "sheet");
          } catch {}
        }

        window.location.href = link.href;
      }, 460);
    });
  });
};

setupProjectCardPageTransitions();

const setupBottomTextScrollReveal = () => {
  const section = document.querySelector(".bottom-note");
  if (!section) {
    return;
  }

  const targets = Array.from(section.querySelectorAll(".scroll-reveal-text"));
  if (!targets.length) {
    return;
  }

  const revealItems = [];

  targets.forEach((target) => {
    const sourceText = (target.textContent || "").trim();
    if (!sourceText) {
      return;
    }

    target.textContent = "";
    target.setAttribute("aria-label", sourceText);

    const fragment = document.createDocumentFragment();
    const letterSpans = [];
    const words = sourceText.split(/\s+/);

    words.forEach((word, wordIndex) => {
      const wordSpan = document.createElement("span");
      wordSpan.className = "reveal-word";

      Array.from(word).forEach((char) => {
        const charSpan = document.createElement("span");
        charSpan.className = "reveal-char";
        charSpan.textContent = char;
        wordSpan.appendChild(charSpan);
        letterSpans.push(charSpan);
      });

      fragment.appendChild(wordSpan);
      if (wordIndex < words.length - 1) {
        fragment.appendChild(document.createTextNode(" "));
      }
    });

    target.appendChild(fragment);
    if (letterSpans.length) {
      revealItems.push({ target, letterSpans });
    }
  });

  if (!revealItems.length) {
    return;
  }

  const revealWindow = 0.18;

  const update = () => {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const start = viewportHeight * 0.9;
    const distance = viewportHeight * 0.88;

    revealItems.forEach(({ target, letterSpans }) => {
      const rect = target.getBoundingClientRect();
      const progress = clamp((start - rect.top) / distance, 0, 1);
      const totalLetters = letterSpans.length;

      letterSpans.forEach((letter, index) => {
        const startAt = (index / totalLetters) * 0.9;
        const local = clamp((progress - startAt) / revealWindow, 0, 1);
        const eased = local * local * (3 - 2 * local);
        const opacity = 0.12 + eased * 0.88;
        const blur = (1 - eased) * 8;
        const translateY = (1 - eased) * 7;

        letter.style.opacity = opacity.toFixed(3);
        letter.style.filter = `blur(${blur.toFixed(2)}px)`;
        letter.style.transform = `translateY(${translateY.toFixed(2)}px)`;
      });

      if (progress >= 0.995) {
        letterSpans.forEach((letter) => {
          letter.style.opacity = "1";
          letter.style.filter = "blur(0px)";
          letter.style.transform = "translateY(0px)";
        });
      }
    });
  };

  let ticking = false;
  const requestUpdate = () => {
    if (ticking) {
      return;
    }

    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  update();
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
};

setupBottomTextScrollReveal();

if (!prefersReducedMotion && typeof window.Lenis !== "undefined") {
  const lenis = new window.Lenis({
    duration: 1.2,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.05,
    lerp: 0.14,
    anchors: true,
  });

  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };

  requestAnimationFrame(raf);
}

if (
  !prefersReducedMotion &&
  motion &&
  typeof motion.animate === "function" &&
  typeof motion.inView === "function"
) {
  const { animate, inView } = motion;

  animate(".hero-message .hero-line", { opacity: 0, y: 24, filter: "blur(14px)" }, { duration: 0 });
  animate(".hero-media", { opacity: 0, x: 42, scale: 0.97 }, { duration: 0 });
  animate(".hero-media .game-hud__card", { scale: 1.08 }, { duration: 0 });
  animate(".selected-works__title", { opacity: 0, y: 26 }, { duration: 0 });
  animate(".selected-works__grid", { opacity: 0, y: 22 }, { duration: 0 });
  const aboutRevealItems = Array.from(document.querySelectorAll(".about-me__title, .about-me .about-card"));
  aboutRevealItems.forEach((item) => {
    animate(item, { opacity: 0, y: 30, scale: 0.985 }, { duration: 0 });
  });

  animate(".top-bar", { opacity: [0, 1], y: [-16, 0] }, { duration: 0.55, ease: "ease-out" });
  animate(".availability", { opacity: [0, 1], y: [-10, 0] }, { duration: 0.5, delay: 0.08, ease: "ease-out" });
  animate(
    ".hero-footnote",
    { opacity: [0, 1], y: [10, 0], filter: ["blur(6px)", "blur(0px)"] },
    { duration: 0.58, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
  );
  animate(".bottom-note", { opacity: [0, 1], y: [14, 0] }, { duration: 0.55, delay: 0.14, ease: "ease-out" });

  inView(
    ".hero-main",
    () => {
      const heroMain = document.querySelector(".hero-main");
      if (heroMain && heroMain.dataset.revealed === "true") {
        return;
      }

      if (heroMain) {
        heroMain.dataset.revealed = "true";
      }

      const heroLines = Array.from(document.querySelectorAll(".hero-message .hero-line"));
      heroLines.forEach((line, index) => {
        animate(
          line,
          { opacity: [0, 1], y: [24, 0], filter: ["blur(14px)", "blur(0px)"] },
          { duration: 0.9, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] },
        );
      });

      animate(
        ".hero-media",
        { opacity: [0, 1], x: [42, 0], scale: [0.97, 1] },
        { duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
      );

      animate(
        ".hero-media .game-hud__card",
        { scale: [1.08, 1] },
        { duration: 1.2, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
      );
    },
    { amount: 0.25 },
  );

  animate(".work-card", { opacity: 0, y: 34, scale: 0.99 }, { duration: 0 });

  inView(
    ".selected-works",
    () => {
      const worksSection = document.querySelector(".selected-works");
      if (worksSection && worksSection.dataset.revealed === "true") {
        return;
      }

      if (worksSection) {
        worksSection.dataset.revealed = "true";
      }

      animate(
        ".selected-works__title",
        { opacity: [0, 1], y: [26, 0] },
        { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
      );

      animate(
        ".selected-works__grid",
        { opacity: [0, 1], y: [22, 0] },
        { duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] },
      );
    },
    { amount: 0.22 },
  );

  inView(
    ".about-me",
    () => {
      const aboutSection = document.querySelector(".about-me");
      if (aboutSection && aboutSection.dataset.revealed === "true") {
        return;
      }

      if (aboutSection) {
        aboutSection.dataset.revealed = "true";
      }

      aboutRevealItems.forEach((item, index) => {
        animate(
          item,
          { opacity: [0, 1], y: [30, 0], scale: [0.985, 1] },
          { duration: 0.78, delay: index * 0.14, ease: [0.22, 1, 0.36, 1] },
        );
      });
    },
    { amount: 0.2 },
  );

  const workCards = Array.from(document.querySelectorAll(".work-card"));
  workCards.forEach((card, index) => {
    inView(
      card,
      () => {
        if (card.dataset.revealed === "true") {
          return;
        }

        card.dataset.revealed = "true";
        animate(
          card,
          { opacity: [0, 1], y: [34, 0], scale: [0.99, 1] },
          { duration: 1.1, delay: index * 0.2, ease: [0.22, 1, 0.36, 1] },
        );
      },
      { amount: 0.62 },
    );
  });
} else if (!prefersReducedMotion) {
  console.warn("Motion runtime did not load.");
}
