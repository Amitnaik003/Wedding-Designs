"use strict";

const $ = (id) => document.getElementById(id);

const navButton = document.querySelector(".menu-button");
const nav = $("page-nav");
const small = matchMedia("(max-width: 710px)");
function menu(show) {
  nav.classList.toggle("is-open", show);
  navButton.setAttribute("aria-expanded", String(show));
  navButton.setAttribute("aria-label", show ? "Close menu" : "Open menu");
  navButton.querySelector("use").setAttribute("href", show ? "#i-close" : "#i-menu");
}
function sizeMenu() {
  navButton.hidden = !small.matches;
  menu(false);
}
document.documentElement.classList.add("menu-ready");
sizeMenu();
small.addEventListener("change", sizeMenu);
navButton.addEventListener("click", () => menu(!nav.classList.contains("is-open")));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) menu(false);
});
document.addEventListener("click", (event) => {
  if (!nav.contains(event.target) && !navButton.contains(event.target)) menu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    menu(false);
    navButton.focus();
  }
});

const ceremony = $("ceremony");
const ceremonyTime = Date.parse(ceremony.dateTime);
const countdown = document.querySelector(".count-values");
const countFallback = document.querySelector(".count-fallback");
const timeSlots = ["days", "hours", "minutes", "seconds"].map($);
let timer;

function updateCountdown() {
  const left = Math.ceil((ceremonyTime - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(timer);
    countdown.hidden = true;
    countFallback.hidden = false;
    countFallback.textContent = "Thank you for celebrating with us.";
    $("count-label").textContent = "14 February 2027";
    $("count-title").textContent = "We’re married!";
    return false;
  }
  const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  timeSlots.forEach((slot, i) => { slot.textContent = String(parts[i]).padStart(2, "0"); });
  return true;
}
if (Number.isFinite(ceremonyTime) && updateCountdown()) {
  countdown.hidden = false;
  countFallback.hidden = true;
  timer = setInterval(updateCountdown, 1000);
}

function guestNameFromHash() {
  const hash = location.hash;
  if (!hash.startsWith("#to-") || hash.length > 635) return;
  try {
    const name = decodeURIComponent(hash.slice(4)).replace(/-+/g, " ").trim();
    if (!name || name.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(name)) return;
    $("greeting").textContent = "Dear " + name + ",";
    $("greeting").hidden = false;
  } catch {
    // Malformed or unrelated fragments are not guest invitations.
  }
}
guestNameFromHash();
window.addEventListener("hashchange", guestNameFromHash);

const viewer = $("garden-model"), viewport = $("viewer-viewport"), controlBar = $("viewer-controls"), poster = $("poster");
const badge = $("model-badge").querySelector("span"), help = $("model-help").querySelector("span"), live = $("model-status");
const canvas = $("garden-canvas");
const views = [...viewer.querySelectorAll("[data-view]")];
let model;

function showStill(announce = false) {
  viewer.classList.remove("is-ready", "is-night");
  controlBar.hidden = false;
  $("spin-left").disabled = true;
  $("spin-right").disabled = true;
  viewport.removeAttribute("tabindex");
  viewport.removeAttribute("aria-label");
  viewport.removeAttribute("role");
  poster.hidden = false;
  $("model-kicker").textContent = "A wedding miniature";
  badge.textContent = "Still views";
  help.textContent = "Choose a view of the miniature";
  if (announce) live.textContent = "Interactive 3D unavailable. Still views are displayed.";
}

const stills = {
  garden: "assets/mandap-poster.webp",
  court: "assets/mandap-courtyard.webp",
  night: "assets/mandap-night.webp"
};
function selectView(button) {
  const name = button.dataset.view;
  views.forEach((view) => view.setAttribute("aria-pressed", String(view === button)));
  viewer.classList.toggle("is-night", name === "night");
  if (model) model.show(name);
  else poster.src = stills[name];
  live.textContent = button.textContent.trim() + " view.";
}
views.forEach((button) => button.addEventListener("click", () => selectView(button)));
$("spin-left").addEventListener("click", () => model?.spin(-1));
$("spin-right").addEventListener("click", () => model?.spin(1));

try {
  model = window.mountGarden?.(canvas, viewport, {
    unavailable: () => {
      model = null;
      showStill(true);
      selectView(views.find((view) => view.getAttribute("aria-pressed") === "true") || views[0]);
    }
  });
} catch (error) {
  console.warn("The garden miniature is using still views.", error);
}

if (model) {
  viewer.classList.add("is-ready");
  controlBar.hidden = false;
  $("model-kicker").textContent = "An interactive miniature";
  badge.textContent = "3D model";
  viewport.tabIndex = 0;
  viewport.setAttribute("role", "group");
  viewport.setAttribute("aria-label", "Rotate the miniature wedding pavilion");
  help.textContent = "Drag to rotate or use the arrow keys";
  // Let the local preview cover the canvas until its first frame is painted.
  requestAnimationFrame(() => requestAnimationFrame(() => { poster.hidden = Boolean(model); }));
} else {
  showStill();
}
