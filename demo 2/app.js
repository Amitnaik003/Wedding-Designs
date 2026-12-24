"use strict";

const byId = (id) => document.getElementById(id);

const menu = byId("site-menu");
const menuToggle = document.querySelector(".nav-toggle");
const compactNav = matchMedia("(max-width: 680px)");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
}

function syncMenu() {
  setMenu(false);
  menuToggle.hidden = !compactNav.matches;
}

document.documentElement.classList.add("menu-ready");
syncMenu();
compactNav.addEventListener("change", syncMenu);
menuToggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

const invitation = byId("invitation");
let opener = null;

if (typeof invitation.showModal === "function") {
  document.querySelectorAll("[data-open-invitation]").forEach((link) => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      opener = link;
      invitation.showModal();
      document.body.classList.add("dialog-open");
    });
  });

  byId("close-invitation").addEventListener("click", () => invitation.close());
  invitation.addEventListener("click", (event) => {
    if (event.target === invitation) invitation.close();
  });
  invitation.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    if (invitation.returnValue === "celebrations") {
      const heading = byId("celebrations-heading");
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    } else {
      opener?.focus({ preventScroll: true });
    }
    invitation.returnValue = "";
    opener = null;
  });
  invitation.querySelector("[data-close-invitation]").addEventListener("click", () => {
    invitation.close("celebrations");
    document.body.classList.remove("dialog-open");
  });
}

const time = invitation.querySelector(".invite-date time");
const weddingTime = Date.parse(time.dateTime);
const count = document.querySelector(".count-units");
const [days, hours, minutes, seconds] = ["days", "hours", "minutes", "seconds"].map(byId);
let countdownInterval;

function updateCountdown() {
  const remaining = Math.ceil((weddingTime - Date.now()) / 1000);
  if (remaining <= 0) {
    clearInterval(countdownInterval);
    count.hidden = true;
    const countdown = count.closest(".countdown");
    countdown.querySelector(".eyebrow").textContent = "14 February 2027";
    byId("count-heading").textContent = "We’re married!";
    const fallback = countdown.querySelector(".no-timer");
    fallback.textContent = "Thank you for celebrating with us.";
    fallback.hidden = false;
    return false;
  }

  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  [days, hours, minutes, seconds].forEach((node, index) => {
    node.textContent = String(values[index]).padStart(2, "0");
  });
  return true;
}

if (Number.isFinite(weddingTime) && updateCountdown()) {
  count.hidden = false;
  document.querySelector(".no-timer").hidden = true;
  countdownInterval = setInterval(updateCountdown, 1000);
}

function personalize() {
  const match = location.hash.match(/^#to-([\p{L}\p{M}0-9-]{1,70}|(?:%[\da-f]{2}|[A-Za-z0-9-]){1,210})$/iu);
  if (!match) return;
  try {
    const recipient = decodeURIComponent(match[1]).replace(/-+/g, " ").trim();
    if (!recipient || recipient.length > 70 || !/^[\p{L}\p{M}0-9 ]+$/u.test(recipient)) return;
    byId("hero-note").textContent = "Dear " + recipient + ", together with our families, we invite you to celebrate with us.";
    byId("invite-greeting").textContent = "Dear " + recipient;
  } catch {
    // Leave the generic greeting in place if the link is malformed.
  }
}

personalize();
window.addEventListener("hashchange", personalize);
