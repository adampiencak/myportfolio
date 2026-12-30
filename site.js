const root = document.documentElement;

const themeButton = document.querySelector("[data-theme-toggle]");
const labelThemeButton = () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  themeButton?.setAttribute("aria-label", `Switch to ${next} theme`);
};

labelThemeButton();
themeButton?.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  labelThemeButton();
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch {}
});

document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const track = carousel.querySelector(".track");
  const arrows = carousel.querySelector(".arrows");
  const [previous, next] = arrows.querySelectorAll("button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const update = () => {
    const end = track.scrollWidth - track.clientWidth;
    arrows.hidden = end < 2;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft > end - 2;
  };

  const move = (direction) => {
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (track.firstElementChild.offsetWidth + gap),
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
});
