/* ============================================
   CCS Coaching — SCRIPT
   Handles: mobile nav, class/subject tabs,
   and the "Book a Demo Class" -> WhatsApp flow.
   ============================================ */

(function () {
  "use strict";

  // The institute's WhatsApp number (with country code, no symbols)
  const WHATSAPP_NUMBER = "7379794505"; // +91 73797 94505

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");

  navToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  // Close mobile nav after a link is tapped
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => mainNav.classList.remove("open"));
  });

  /* ---------- Class / subject tabs ---------- */
  const tabs = document.querySelectorAll(".class-tab");
  const panels = document.querySelectorAll(".class-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.class;

      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      panels.forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.class === target);
      });
    });
  });

  /* ---------- Booking modal open/close ---------- */
  const overlay = document.getElementById("modal-overlay");
  const closeBtn = document.getElementById("modal-close");
  const bookingForm = document.getElementById("booking-form");
  const modalSuccess = document.getElementById("modal-success");
  const formError = document.getElementById("form-error");

  const openTriggers = [
    "open-booking-nav",
    "open-booking-strip",
    "open-booking-hero",
    "open-booking-location",
    "whatsapp-float",
  ];

  function openModal() {
    overlay.classList.add("open");
    // Reset to form view each time it's opened fresh
    bookingForm.classList.remove("hide");
    modalSuccess.classList.remove("show");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  openTriggers.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", openModal);
  });

  closeBtn.addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("open")) closeModal();
  });

  /* ---------- Demo booking -> WhatsApp notification ---------- */
  // Builds a pre-filled WhatsApp message with the booking details and
  // opens WhatsApp (web or app) addressed to the institute's number,
  // so the admissions team is notified of the new demo request.

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.textContent = "";

    const name = document.getElementById("student-name").value.trim();
    const phone = document.getElementById("parent-phone").value.trim();
    const studentClass = document.getElementById("student-class").value;
    const subject = document.getElementById("subject-pref").value.trim();
    const date = document.getElementById("demo-date").value;

    if (!name || !phone || !studentClass || !date) {
      formError.textContent = "Please fill in all required fields.";
      return;
    }

    const phonePattern = /^[0-9+\-\s]{10,15}$/;
    if (!phonePattern.test(phone)) {
      formError.textContent = "Please enter a valid contact number.";
      return;
    }

    const prettyDate = new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const messageLines = [
      "Demo Class Request — CCS COACHING",
      "",
      `Student name: ${name}`,
      `Parent/guardian contact: ${phone}`,
      `Class: ${studentClass}`,
      `Preferred subject(s): ${subject || "Not specified"}`,
      `Preferred demo date: ${prettyDate}`,
    ];

    const encodedMessage = encodeURIComponent(messageLines.join("\n"));
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;

    // Show the success state with a button that sends the WhatsApp notification.
    const sendLink = document.getElementById("send-whatsapp-link");
    sendLink.href = whatsappUrl;

    document.getElementById("success-text").textContent =
      `Thanks, ${name.split(" ")[0]}! Tap the button below to notify us on WhatsApp and confirm your demo class.`;

    bookingForm.classList.add("hide");
    modalSuccess.classList.add("show");

    // Attempt to open WhatsApp automatically as well (some browsers/popup
    // blockers may prevent this, which is why the manual button above
    // is always provided as a guaranteed fallback).
    window.open(whatsappUrl, "_blank");
  });

  document.getElementById("modal-done").addEventListener("click", () => {
    bookingForm.reset();
    closeModal();
  });

  /* ---------- Minimum date for demo date input = today ---------- */
  const dateInput = document.getElementById("demo-date");
  const today = new Date().toISOString().split("T")[0];
  dateInput.setAttribute("min", today);
})();
