"use strict";

document.body.classList.add("locked");

const opening = document.querySelector("#opening");
document.querySelector("#open-invitation").addEventListener("click", () => {
  opening.classList.add("is-open");
  document.body.classList.remove("locked");
});

const menuButton = document.querySelector(".menu-button");
const navigation = document.querySelector(".topbar nav");

menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(open));
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});
