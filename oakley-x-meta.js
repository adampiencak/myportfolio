const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const motion = window.Motion;
const cameFromHomeTransition = (() => {
  try {
    const state = sessionStorage.getItem("oakley-open-transition") === "sheet";
    if (state) {
      sessionStorage.removeItem("oakley-open-transition");
    }
    return state;
  } catch {
    return false;
  }
})();

if (!prefersReducedMotion && typeof window.Lenis !== "undefined") {
  const lenis = new window.Lenis({
    duration: 1.2,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.05,
    lerp: 0.14,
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
  const easeOutExpo = [0.22, 1, 0.36, 1];

  if (cameFromHomeTransition) {
    const page = document.querySelector(".oakley-page");
    if (page instanceof HTMLElement) {
      const startY = window.innerHeight;
      page.style.transform = `translateY(${startY}px)`;
      page.style.willChange = "transform";
      requestAnimationFrame(() => {
        animate(page, { y: [startY, 0] }, { duration: 0.62, ease: easeOutExpo });
      });
      window.setTimeout(() => {
        page.style.willChange = "";
      }, 700);
    }
  }

  animate(".oakley-intro > *", { opacity: 0, y: 20, filter: "blur(8px)" }, { duration: 0 });
  animate(".oakley-meta", { opacity: 0, y: 24 }, { duration: 0 });
  animate(".oakley-hero", { opacity: 0, y: 26, scale: 0.985 }, { duration: 0 });
  animate(".oakley-copy", { opacity: 0, y: 30, filter: "blur(6px)" }, { duration: 0 });
  animate(".oakley-card", { opacity: 0, y: 30, scale: 0.992 }, { duration: 0 });

  const introItems = Array.from(document.querySelectorAll(".oakley-intro > *"));
  introItems.forEach((item, index) => {
    animate(
      item,
      { opacity: [0, 1], y: [20, 0], filter: ["blur(8px)", "blur(0px)"] },
      { duration: 0.8, delay: index * 0.1, ease: easeOutExpo },
    );
  });

  inView(
    ".oakley-meta",
    (entryOrElement) => {
      const target = entryOrElement instanceof Element ? entryOrElement : entryOrElement?.target;
      if (!target) {
        return;
      }

      if (target.dataset.revealed === "true") {
        return;
      }

      target.dataset.revealed = "true";
      animate(target, { opacity: [0, 1], y: [24, 0] }, { duration: 0.85, ease: easeOutExpo });
    },
    { amount: 0.65 },
  );

  const revealHeroOnOpen = () => {
    const hero = document.querySelector(".oakley-hero");
    if (!(hero instanceof HTMLElement)) {
      return;
    }

    if (hero.dataset.revealed === "true") {
      return;
    }

    hero.dataset.revealed = "true";
    animate(
      hero,
      { opacity: [0, 1], y: [26, 0], scale: [0.985, 1] },
      { duration: 0.95, ease: easeOutExpo },
    );
    animate(".oakley-hero__image", { scale: [0.965, 1] }, { duration: 1.08, ease: easeOutExpo });
  };

  const heroRevealDelay = cameFromHomeTransition ? 420 : 180;
  window.setTimeout(revealHeroOnOpen, heroRevealDelay);

  const contentBlocks = Array.from(document.querySelectorAll(".oakley-block"));
  contentBlocks.forEach((block) => {
    inView(
      block,
      (entryOrElement) => {
        const target = entryOrElement instanceof Element ? entryOrElement : entryOrElement?.target;
        if (!target) {
          return;
        }

        if (target.dataset.revealed === "true") {
          return;
        }

        target.dataset.revealed = "true";
        const copy = target.querySelector(".oakley-copy");
        const card = target.querySelector(".oakley-card");

        if (copy) {
          animate(
            copy,
            { opacity: [0, 1], y: [30, 0], filter: ["blur(6px)", "blur(0px)"] },
            { duration: 0.86, ease: easeOutExpo },
          );
        }

        if (card) {
          animate(
            card,
            { opacity: [0, 1], y: [30, 0], scale: [0.992, 1] },
            { duration: 0.92, delay: 0.12, ease: easeOutExpo },
          );
        }
      },
      { amount: 0.3 },
    );
  });
}
