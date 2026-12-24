"use strict";

const $ = id => document.getElementById(id);

const nav = $("nav");
const menuToggle = document.querySelector(".menu-toggle");
const compact = matchMedia("(max-width: 670px)");
function setMenu(show) {
  nav.classList.toggle("is-open", show);
  menuToggle.setAttribute("aria-expanded", String(show));
  menuToggle.setAttribute("aria-label", show ? "Close menu" : "Open menu");
  menuToggle.querySelector("use").setAttribute("href", show ? "#i-close" : "#i-menu");
}
function updateMenu() {
  menuToggle.hidden = !compact.matches;
  setMenu(false);
}
document.documentElement.classList.add("menu-ready");
updateMenu();
compact.addEventListener("change", updateMenu);
menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
nav.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("click", event => {
  if (!nav.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

const dateEl = $("ceremony");
const ceremony = Date.parse(dateEl.dateTime);
const count = document.querySelector(".count-values");
const dateFallback = document.querySelector(".count-date");
const digits = ["days", "hours", "minutes", "seconds"].map($);
let countdownInterval;
function refreshTime() {
  const time = Math.ceil((ceremony - Date.now()) / 1000);
  if (time <= 0) {
    clearInterval(countdownInterval);
    $("count-title").textContent = "We’re married!";
    $("count-kicker").textContent = dateEl.textContent;
    count.hidden = true;
    dateFallback.textContent = "Thank you for celebrating with us.";
    dateFallback.hidden = false;
    return false;
  }
  const values = [Math.floor(time / 86400), Math.floor(time / 3600) % 24, Math.floor(time / 60) % 60, time % 60];
  digits.forEach((slot, index) => { slot.textContent = String(values[index]).padStart(2, "0"); });
  return true;
}
if (Number.isFinite(ceremony) && refreshTime()) {
  dateFallback.hidden = true;
  count.hidden = false;
  countdownInterval = setInterval(refreshTime, 1000);
}

const filter = $("date-filter"), filterMessage = $("filter-status");
const filters = [...filter.querySelectorAll("button")];
const tickets = [...document.querySelectorAll("[data-event-day]")];
filter.hidden = false;
filters.forEach(button => button.addEventListener("click", () => {
  const selected = button.dataset.day;
  filters.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
  let visible = 0;
  tickets.forEach(ticket => {
    ticket.hidden = selected !== "all" && ticket.dataset.eventDay !== selected;
    if (!ticket.hidden) visible++;
  });
  filterMessage.textContent = visible === 1 ? "1 event shown." : visible + " events shown.";
}));

function personalize() {
  const fragment = location.hash;
  if (!fragment.startsWith("#to-") || fragment.length > 851) return;
  try {
    const recipient = decodeURIComponent(fragment.slice(4)).replace(/-+/g, " ").trim();
    if (!recipient || recipient.length > 70 || !/^[\p{L}\p{M}\p{N} .’']+$/u.test(recipient)) return;
    const greeting = $("greeting");
    const ornament = document.createElement("span");
    ornament.setAttribute("aria-hidden", "true");
    greeting.replaceChildren(ornament, "Dear " + recipient + ", you’re invited", ornament.cloneNode());
  } catch {
    // A malformed URL should leave the standard invitation intact.
  }
}
personalize();
addEventListener("hashchange", personalize);

const stage = $("ring-stage"), model = $("model"), tools = $("ring-tools"), poster = $("ring-poster");
const turn = $("turn"), reset = $("reset");
let ring;
function showPoster() {
  ring = null;
  if (tools.contains(document.activeElement) || document.activeElement === model) {
    document.querySelector(".hero-actions .button").focus();
  }
  stage.classList.remove("is-live");
  poster.hidden = false;
  tools.hidden = true;
  reset.hidden = true;
  for (const attribute of ["tabindex", "role", "aria-label", "aria-describedby"]) model.removeAttribute(attribute);
}
function startRings() {
  try {
    ring = window.mountRings?.($("rings"), model, {
      ready() {
        if (!ring) return;
        stage.classList.add("is-live");
        poster.hidden = true;
        tools.hidden = false;
        model.tabIndex = 0;
        model.setAttribute("role", "group");
        model.setAttribute("aria-label", "Interactive wedding bands");
        model.setAttribute("aria-describedby", "model-instruction");
      },
      rotated() { reset.hidden = false; },
      unavailable: showPoster
    });
  } catch {
    showPoster();
  }
}
function afterLoad() {
  // Show the invitation and its still image before preparing the metal shaders.
  if ("requestIdleCallback" in window) requestIdleCallback(startRings, { timeout: 700 });
  else requestAnimationFrame(() => setTimeout(startRings, 0));
}
if (document.readyState === "complete") afterLoad();
else window.addEventListener("load", afterLoad, { once: true });
turn.addEventListener("click", () => ring?.turn());
reset.addEventListener("click", () => {
  if (!ring) return;
  ring.reset();
  turn.focus();
  reset.hidden = true;
});
