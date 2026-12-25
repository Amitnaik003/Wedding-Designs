"use strict";

document.body.classList.add("locked");

const opening = document.querySelector("#opening");
document.querySelector("#open-invitation").addEventListener("click", () => {
  opening.classList.add("is-open");
  document.body.classList.remove("locked");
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

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});
menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("is-open")));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});
