"use strict";

(() => {
  const EVENTS = {
    haldi: {
      title: "Haldi · Rhea & Arjun",
      start: "2027-03-12T11:00:00+05:30",
      end: "2027-03-12T14:00:00+05:30",
      location: "The Orchard, Amer Road, Jaipur, Rajasthan 302002",
      details: "Haldi celebration for Rhea and Arjun."
    },
    sangeet: {
      title: "Sangeet · Rhea & Arjun",
      start: "2027-03-12T19:30:00+05:30",
      end: "2027-03-12T22:30:00+05:30",
      location: "Sunset Lawns, Amer Road, Jaipur, Rajasthan 302002",
      details: "Sangeet celebration for Rhea and Arjun."
    },
    wedding: {
      title: "Wedding · Rhea & Arjun",
      start: "2027-03-13T17:30:00+05:30",
      end: "2027-03-13T20:30:00+05:30",
      location: "The Meadow, Amer Road, Jaipur, Rajasthan 302002",
      details: "Wedding ceremony for Rhea and Arjun."
    }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const opening = $("#invitation-opening");
  const openButton = $("#open-invitation");
  const skipLink = $(".skip-link");
  const header = $("#site-header");
  const main = $("#main-content");
  const footer = $("#site-footer");

  function finishOpening() {
    if (opening.hidden) return;
    opening.hidden = true;
    document.body.classList.remove("is-locked");
    skipLink.inert = false;
    header.inert = false;
    main.inert = false;
    footer.inert = false;
    $("#couple-name").focus({ preventScroll: true });
  }

  if (opening && openButton) {
    openButton.focus({ preventScroll: true });
    openButton.addEventListener("click", () => {
      opening.classList.add("is-opening");
      opening.addEventListener("transitionend", finishOpening, { once: true });
      window.setTimeout(finishOpening, 800);
    });
    document.addEventListener("keydown", (event) => {
      if (!opening.hidden && event.key === "Tab") {
        event.preventDefault();
        openButton.focus();
      }
    });
  }

  const menuButton = $("#menu-toggle");
  const mainNav = $("#main-nav");
  function setMenuOpen(isOpen) {
    if (!menuButton || !mainNav) return;
    mainNav.classList.toggle("is-open", isOpen);
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  }
  menuButton?.addEventListener("click", () => setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true"));
  $$(".main-nav a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  function guestFromHash() {
    const match = window.location.hash.match(/^#to-(.+)$/i);
    if (!match) return "";
    try {
      return decodeURIComponent(match[1])
        .replace(/[-_+]+/g, " ")
        .replace(/[^\p{L}\p{N}\s.'&]/gu, "")
        .trim()
        .slice(0, 48);
    } catch {
      return "";
    }
  }
  function applyGuestName() {
    const ribbon = $("#guest-ribbon");
    const guest = guestFromHash();
    if (!ribbon) return;
    ribbon.textContent = guest ? `A personal invitation for ${guest}` : "";
    ribbon.hidden = !guest;
  }
  applyGuestName();
  window.addEventListener("hashchange", applyGuestName);

  const countdown = $("#countdown");
  const countdownDone = $("#countdown-done");
  const weddingStart = new Date(EVENTS.wedding.start).getTime();
  function updateCountdown() {
    const difference = weddingStart - Date.now();
    if (difference <= 0) {
      countdown.hidden = true;
      countdownDone.hidden = false;
      return;
    }
    const totalSeconds = Math.floor(difference / 1000);
    $("#count-days").textContent = String(Math.floor(totalSeconds / 86400)).padStart(2, "0");
    $("#count-hours").textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0");
    $("#count-minutes").textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    $("#count-seconds").textContent = String(totalSeconds % 60).padStart(2, "0");
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  const scratchCanvas = $("#scratch-canvas");
  const scratchCard = $(".scratch-card");
  const revealButton = $("#reveal-date");
  const scratchContext = scratchCanvas?.getContext("2d", { willReadFrequently: true });
  let scratching = false;
  let dateRevealed = false;

  function drawScratchCover() {
    if (!scratchCanvas || !scratchContext || dateRevealed) return;
    const bounds = scratchCanvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.round(bounds.width * scale);
    scratchCanvas.height = Math.round(bounds.height * scale);
    scratchContext.setTransform(scale, 0, 0, scale, 0, 0);
    const gradient = scratchContext.createLinearGradient(0, 0, bounds.width, bounds.height);
    gradient.addColorStop(0, token("--petal"));
    gradient.addColorStop(.5, token("--gold"));
    gradient.addColorStop(1, token("--rose"));
    scratchContext.fillStyle = gradient;
    scratchContext.fillRect(0, 0, bounds.width, bounds.height);
    scratchContext.strokeStyle = token("--paper");
    scratchContext.lineWidth = 1;
    scratchContext.globalAlpha = .65;
    scratchContext.strokeRect(12, 12, bounds.width - 24, bounds.height - 24);
    scratchContext.globalAlpha = 1;
    scratchContext.globalCompositeOperation = "source-over";
    scratchContext.fillStyle = token("--plum");
    scratchContext.textAlign = "center";
    scratchContext.textBaseline = "middle";
    scratchContext.font = `500 ${Math.min(24, bounds.width / 20)}px Outfit, sans-serif`;
    scratchContext.fillText("Scratch to reveal", bounds.width / 2, bounds.height / 2);
  }

  function eraseScratch(event) {
    const bounds = scratchCanvas.getBoundingClientRect();
    scratchContext.globalCompositeOperation = "destination-out";
    scratchContext.beginPath();
    scratchContext.arc(event.clientX - bounds.left, event.clientY - bounds.top, 25, 0, Math.PI * 2);
    scratchContext.fill();
  }

  function scratchAmount() {
    const pixels = scratchContext.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    let cleared = 0;
    let checked = 0;
    for (let index = 3; index < pixels.length; index += 40) {
      checked += 1;
      if (pixels[index] < 16) cleared += 1;
    }
    return checked ? cleared / checked : 0;
  }

  function revealDate() {
    if (dateRevealed) return;
    dateRevealed = true;
    scratchCard.classList.add("is-revealed");
    scratchCanvas.setAttribute("aria-hidden", "true");
    revealButton.textContent = "Date revealed";
    revealButton.disabled = true;
  }

  if (scratchCanvas && scratchContext && scratchCard && revealButton) {
    drawScratchCover();
    window.addEventListener("resize", drawScratchCover);
    scratchCanvas.addEventListener("pointerdown", (event) => {
      scratching = true;
      scratchCanvas.setPointerCapture(event.pointerId);
      eraseScratch(event);
    });
    scratchCanvas.addEventListener("pointermove", (event) => {
      if (scratching) eraseScratch(event);
    });
    const finishScratch = () => {
      scratching = false;
      if (scratchAmount() >= .38) revealDate();
    };
    scratchCanvas.addEventListener("pointerup", finishScratch);
    scratchCanvas.addEventListener("pointercancel", () => { scratching = false; });
    revealButton.addEventListener("click", revealDate);
  } else {
    revealButton?.addEventListener("click", () => {
      scratchCard?.classList.add("is-revealed");
      if (scratchCanvas) scratchCanvas.hidden = true;
      if (revealButton) {
        revealButton.textContent = "Date revealed";
        revealButton.disabled = true;
      }
    });
  }

  function calendarStamp(value) {
    return new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  function googleCalendarUrl(eventDetails) {
    const url = new URL("https://calendar.google.com/calendar/render");
    url.searchParams.set("action", "TEMPLATE");
    url.searchParams.set("text", eventDetails.title);
    url.searchParams.set("dates", `${calendarStamp(eventDetails.start)}/${calendarStamp(eventDetails.end)}`);
    url.searchParams.set("location", eventDetails.location);
    url.searchParams.set("details", eventDetails.details);
    return url.toString();
  }
  $$("[data-calendar]").forEach((link) => {
    const eventDetails = EVENTS[link.dataset.calendar];
    if (eventDetails) link.href = googleCalendarUrl(eventDetails);
  });

  function escapeIcs(value) {
    return String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }
  function makeCalendarFile() {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Designs//Rhea and Arjun//EN",
      "CALSCALE:GREGORIAN"
    ];
    Object.entries(EVENTS).forEach(([id, eventDetails]) => {
      lines.push(
        "BEGIN:VEVENT",
        `UID:rhea-arjun-${id}-2027@wedding-designs.local`,
        `DTSTAMP:${calendarStamp(new Date().toISOString())}`,
        `DTSTART:${calendarStamp(eventDetails.start)}`,
        `DTEND:${calendarStamp(eventDetails.end)}`,
        `SUMMARY:${escapeIcs(eventDetails.title)}`,
        `LOCATION:${escapeIcs(eventDetails.location)}`,
        `DESCRIPTION:${escapeIcs(eventDetails.details)}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }
  $("#download-calendar")?.addEventListener("click", () => {
    const fileUrl = URL.createObjectURL(new Blob([makeCalendarFile()], { type: "text/calendar;charset=utf-8" }));
    const download = document.createElement("a");
    download.href = fileUrl;
    download.download = "rhea-arjun-jaipur-2027.ics";
    document.body.appendChild(download);
    download.click();
    download.remove();
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  });

  const galleryItems = $$(".gallery-item");
  const galleryDialog = $("#gallery-dialog");
  const galleryImage = $("#gallery-large");
  const galleryCaption = $("#gallery-caption");
  let currentGalleryIndex = 0;
  let lastGalleryTrigger = null;

  function showGalleryItem(index) {
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    const button = galleryItems[currentGalleryIndex];
    const image = $("img", button);
    galleryImage.src = image.getAttribute("src");
    galleryImage.alt = image.alt;
    galleryCaption.textContent = button.querySelector("span").textContent;
  }
  galleryItems.forEach((button, index) => {
    button.addEventListener("click", () => {
      lastGalleryTrigger = button;
      showGalleryItem(index);
      galleryDialog.showModal();
      $("#gallery-close").focus();
    });
  });
  $("#gallery-prev")?.addEventListener("click", () => showGalleryItem(currentGalleryIndex - 1));
  $("#gallery-next")?.addEventListener("click", () => showGalleryItem(currentGalleryIndex + 1));
  $("#gallery-close")?.addEventListener("click", () => galleryDialog.close());
  galleryDialog?.addEventListener("click", (event) => {
    if (event.target === galleryDialog) galleryDialog.close();
  });
  galleryDialog?.addEventListener("close", () => lastGalleryTrigger?.focus());
  galleryDialog?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      galleryDialog.close();
      return;
    }
    if (event.key === "ArrowLeft") showGalleryItem(currentGalleryIndex - 1);
    if (event.key === "ArrowRight") showGalleryItem(currentGalleryIndex + 1);
  });

  const rsvpForm = $("#rsvp-form");
  const attendanceButtons = $$("[data-attendance]");
  const eventFieldset = $("#event-choice");
  const eventCheckboxes = $$('input[name="events"]');
  const guestNameInput = $("#guest-name");
  const guestNoteInput = $("#guest-note");
  const guestCountOutput = $("#guest-count");
  const guestCountButtons = [$("#guest-minus"), $("#guest-plus")];
  const formStatus = $("#form-status");
  const whatsappLink = $("#whatsapp-link");
  let attendance = "yes";
  let guestCount = 2;

  function clearRsvpResult() {
    whatsappLink.hidden = true;
    formStatus.textContent = "";
  }
  function setAttendance(value) {
    attendance = value;
    attendanceButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.attendance === value));
    });
    eventFieldset.disabled = value === "no";
    guestCountButtons.forEach((button) => { button.disabled = value === "no"; });
    if (value === "no") {
      eventCheckboxes.forEach((checkbox) => { checkbox.checked = false; });
      guestCount = 1;
    } else if (guestCount < 2) {
      guestCount = 2;
    }
    guestCountOutput.textContent = String(guestCount);
    clearRsvpResult();
  }
  attendanceButtons.forEach((button) => button.addEventListener("click", () => setAttendance(button.dataset.attendance)));
  $("#guest-minus")?.addEventListener("click", () => {
    guestCount = Math.max(1, guestCount - 1);
    guestCountOutput.textContent = String(guestCount);
    clearRsvpResult();
  });
  $("#guest-plus")?.addEventListener("click", () => {
    guestCount = Math.min(12, guestCount + 1);
    guestCountOutput.textContent = String(guestCount);
    clearRsvpResult();
  });
  [guestNameInput, guestNoteInput, ...eventCheckboxes].forEach((control) => {
    control.addEventListener("input", clearRsvpResult);
    control.addEventListener("change", clearRsvpResult);
  });

  rsvpForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    clearRsvpResult();
    if (!rsvpForm.reportValidity()) return;
    const name = guestNameInput.value.trim();
    if (!name) {
      guestNameInput.setCustomValidity("Enter your name to prepare the RSVP.");
      guestNameInput.reportValidity();
      guestNameInput.setCustomValidity("");
      return;
    }
    const selectedEvents = eventCheckboxes.filter((checkbox) => checkbox.checked).map((checkbox) => checkbox.value);
    if (attendance === "yes" && selectedEvents.length === 0) {
      formStatus.textContent = "Choose at least one celebration you plan to attend.";
      eventCheckboxes[0].focus();
      return;
    }
    const response = attendance === "yes" ? "Joyfully, yes" : "Sorry to miss it";
    const message = [
      "Wedding RSVP · Rhea & Arjun",
      "",
      `Name: ${name}`,
      `Response: ${response}`,
      `Guests: ${attendance === "yes" ? guestCount : 0}`,
      `Celebrations: ${attendance === "yes" ? selectedEvents.join(", ") : "None"}`,
      guestNoteInput.value.trim() ? `Note: ${guestNoteInput.value.trim()}` : ""
    ].filter(Boolean).join("\n");
    whatsappLink.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    whatsappLink.hidden = false;
    formStatus.textContent = "Your RSVP is ready. Open WhatsApp to send it to the couple.";
  });
})();
