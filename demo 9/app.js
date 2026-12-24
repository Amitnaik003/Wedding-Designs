"use strict";

const opening = document.querySelector("#opening");
const openButton = document.querySelector("#open-invitation");

document.body.classList.add("locked");

openButton.addEventListener("click", () => {
  opening.classList.add("is-open");
  document.body.classList.remove("locked");
  document.body.classList.add("loaded");
  setTimeout(() => document.querySelector("#story").scrollIntoView({ behavior: "smooth" }), 500);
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

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("is-visible");
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
