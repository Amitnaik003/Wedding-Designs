"use strict";

document.documentElement.classList.add("motion-ready");

const progress = document.createElement("div");
progress.className = "smooth-progress";
document.addEventListener("DOMContentLoaded", () => document.body.appendChild(progress));

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
}
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

const selectors = [
  "section",
  "article",
  "figure",
  ".card",
  ".event",
  ".ev-card",
  ".story-grid",
  ".venue-grid",
  ".hero-art",
  ".stage",
  ".hero"
];

document.querySelectorAll(selectors.join(",")).forEach((element, index) => {
  if (element.closest("dialog")) return;
  element.setAttribute("data-smooth-reveal", "");
  element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  document.querySelectorAll("[data-smooth-reveal]").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll("[data-smooth-reveal]").forEach((element) => element.classList.add("is-revealed"));
}

const tiltSelectors = [
  "article",
  "figure",
  ".card",
  ".event",
  ".ev-card",
  ".hero-art",
  ".stage"
];

document.querySelectorAll(tiltSelectors.join(",")).forEach((element) => {
  if (element.closest("dialog") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.setAttribute("data-smooth-tilt", "");
  element.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    element.style.transform = `perspective(1100px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg) translateZ(0)`;
  });
  element.addEventListener("pointerleave", () => {
    element.style.transform = "";
  });
});

if (window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const glow = document.createElement("div");
  glow.className = "smooth-glow";
  document.body.appendChild(glow);
  window.addEventListener("pointermove", (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

