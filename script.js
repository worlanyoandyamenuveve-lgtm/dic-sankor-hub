const SUNDAY_SERVICE = {
  hour: 9,
  minute: 0,
  label: "Sunday Service (9:00 AM)"
};

const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("dic-sankor-theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  if (themeBtn) themeBtn.textContent = "Light mode";
}

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("dic-sankor-theme", isDark ? "dark" : "light");
    themeBtn.textContent = isDark ? "Light mode" : "Dark mode";
  });
}

const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function getWeeklyServices() {
  const list = [
    { day: 3, hour: 19, minute: 0, label: "Wednesday Service (7:00 PM – 8:00 PM)" },
    { day: 5, hour: 19, minute: 0, label: "Friday Service (7:00 PM – 8:30 PM)" }
  ];

  if (typeof SUNDAY_SERVICE.hour === "number") {
    list.push({
      day: 0,
      hour: SUNDAY_SERVICE.hour,
      minute: SUNDAY_SERVICE.minute,
      label: SUNDAY_SERVICE.label
    });
  }

  return list;
}

function updateCountdown() {
  const nameEl = document.getElementById("next-service-name");
  const countEl = document.getElementById("next-service-countdown");
  if (!nameEl || !countEl) return;

  const now = new Date();
  const candidates = getWeeklyServices().map((svc) => {
    const next = new Date(now);
    const dayDiff = (svc.day - now.getDay() + 7) % 7;
    next.setDate(now.getDate() + dayDiff);
    next.setHours(svc.hour, svc.minute, 0, 0);

    if (next <= now) {
      next.setDate(next.getDate() + 7);
    }

    return { label: svc.label, date: next };
  });

  candidates.sort((a, b) => a.date - b.date);
  const upcoming = candidates[0];
  const diffMs = upcoming.date - now;
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  nameEl.textContent = upcoming.label;
  countEl.textContent = `Starts in ${days}d ${hours}h ${minutes}m`;
}

updateCountdown();
setInterval(updateCountdown, 30000);

const filterButtons = document.querySelectorAll(".filter-btn");
const replayCards = document.querySelectorAll("#replay-grid .card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.category;
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    replayCards.forEach((card) => {
      const matches = selected === "all" || card.dataset.category === selected;
      card.style.display = matches ? "block" : "none";
    });
  });
});

const connectForm = document.getElementById("connect-form");
const feedback = document.getElementById("form-feedback");

if (connectForm && feedback) {
  connectForm.addEventListener("submit", (event) => {
    event.preventDefault();
    feedback.className = "feedback";

    const fullName = document.getElementById("full-name").value.trim();
    const phone = document.getElementById("phone-number").value.replace(/\s+/g, "");
    const requestType = document.getElementById("request-type").value;
    const message = document.getElementById("message").value.trim();

    if (fullName.length < 2) {
      feedback.textContent = "Please enter your full name.";
      feedback.classList.add("error");
      return;
    }

    if (!/^0\d{9}$/.test(phone)) {
      feedback.textContent = "Enter a valid 10-digit Ghana phone number (e.g., 0241234567).";
      feedback.classList.add("error");
      return;
    }

    if (!requestType) {
      feedback.textContent = "Please choose what your message is about.";
      feedback.classList.add("error");
      return;
    }

    if (message.length < 5) {
      feedback.textContent = "Please include a short message or prayer point.";
      feedback.classList.add("error");
      return;
    }

    feedback.textContent = `Thank you, ${fullName}. Your ${requestType.toLowerCase()} has been recorded for follow-up on ${phone}.`;
    feedback.classList.add("ok");
    connectForm.reset();
  });
}
