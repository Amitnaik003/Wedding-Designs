"use strict";

const opening = document.querySelector("#opening");
const openButton = document.querySelector("#open-invitation");

document.body.classList.add("locked");

openButton.addEventListener("click", () => {
  opening.classList.add("is-open");
  document.body.classList.remove("locked");
  document.body.classList.add("loaded");
  document.querySelectorAll("header, main, footer").forEach((region) => { region.inert = false; });
  document.querySelector("#couple-name").focus({ preventScroll: true });
});

const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".topbar nav");
const setMenu = (open) => {
  navigation.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("is-open")));
navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
} else {
  document.querySelectorAll(".reveal").forEach((section) => section.classList.add("is-visible"));
}
