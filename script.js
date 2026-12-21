// =========================================
// 1. DOM Elements
// =========================================
const calendarDays = document.getElementById("calendar_days"); 
const monthHeading = document.querySelector("h2");
const dateControl = document.getElementById("chooser");
const filterBtn = document.getElementById("filter_button");

// Popup Elements
const popup = document.getElementById("popup");
const overlay = document.getElementById("popup-overlay");
const closeBtn = document.getElementById("close-btn");
const eventList = document.getElementById("event-list");
const eventInput = document.getElementById("event-input");
const eventTime = document.getElementById("event-time");
const saveBtn = document.getElementById("save-btn");

// =========================================
// 2. App State
// =========================================
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth();
const today = now.getDate();

let year = currentYear;
let month = currentMonth;
let selectedDateKey = null;

// Load saved events from localStorage (format: { "2026-12-18": [{ time: "09:00", title: "Lecture" }] })
let events = JSON.parse(localStorage.getItem("calendarEvents")) || {};

// =========================================
// 3. Helper Functions
// =========================================
function formatDateKey(y, m, d) {
  const monthStr = String(m + 1).padStart(2, "0");
  const dayStr = String(d).padStart(2, "0");
  return `${y}-${monthStr}-${dayStr}`;
}

function saveToStorage() {
  localStorage.setItem("calendarEvents", JSON.stringify(events));
}

// =========================================
// 4. Calendar Rendering
// =========================================
function renderCalendar() {
  calendarDays.replaceChildren();

  const monthName = new Date(year, month, 1).toLocaleString("default", { month: "long" }); //toLocaleString converts month number to month name
  monthHeading.textContent = `${monthName} ${year}`;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;

  // Empty spacer cells before the 1st of the month
  for (let i = 0; i < firstDayIndex; i++) {
    const emptyBox = document.createElement("div");
    emptyBox.classList.add("day", "empty");
    calendarDays.appendChild(emptyBox); //Creates empty boxes for days before the first day of the month
  }

  // Actual days of the month
  for (let day = 1; day <= daysInMonth; day++) { // Loop through each day of the month and create a box for it
    const dayBox = document.createElement("div");
    dayBox.classList.add("day");
    dayBox.textContent = day;

    const dateKey = formatDateKey(year, month, day); 

    if (day === today && month === currentMonth && year === currentYear) {
      dayBox.classList.add("today"); //highlights the current day
    }

    // Render saved events for this date
    const dayEvents = events[dateKey] || [];
    dayEvents.forEach((ev) => { // Loop through each event for the day and create a tag for it and append it to the day box
      const eventTag = document.createElement("div");
      eventTag.classList.add("event-time");
      eventTag.textContent = ev.time ? `${ev.time} - ${ev.title}` : ev.title;
      dayBox.appendChild(eventTag);
    });

    // Single click to highlight day
    dayBox.addEventListener("click", () => {
      dayBox.classList.toggle("selected");
    });

    // Double click to open popup for this date
    dayBox.addEventListener("dblclick", () => {
      openPopup(dateKey);
    });

    calendarDays.appendChild(dayBox); // Append daybox to Calendar
  }
}

// =========================================
// 5. Popup Controls
// =========================================
function openPopup(dateKey) {
  selectedDateKey = dateKey; // Get selected dates key
  renderPopupEvents();

  popup.style.display = "flex";
  overlay.style.display = "block";
  eventInput.focus();
}

function closePopup() {
  popup.style.display = "none";
  overlay.style.display = "none";
  eventInput.value = "";
  selectedDateKey = null;
}

function renderPopupEvents() {
  eventList.replaceChildren(); // Empties all events from the previous selected day
  const dayEvents = events[selectedDateKey] || [];

  dayEvents.forEach((ev) => { // Loop through all event objects and build a div displaying the time and event
    const item = document.createElement("div"); 
    item.classList.add("event-time");
    item.textContent = ev.time ? `${ev.time} - ${ev.title}` : ev.title;
    eventList.appendChild(item);
  });
}

function addEvent() {
  const title = eventInput.value.trim();
  const time = eventTime ? eventTime.value : "";

  if (!title || !selectedDateKey) return;

  if (!events[selectedDateKey]) {
    events[selectedDateKey] = [];
  }

  events[selectedDateKey].push({ time, title });

  // Sort events chronologically by time
  events[selectedDateKey].sort((a, b) => a.time.localeCompare(b.time));

  saveToStorage();
  renderCalendar();
  closePopup();
}

// =========================================
// 6. Event Listeners & Init
// =========================================
dateControl.addEventListener("change", (e) => {
  if (!e.target.value) return;
  const [selectedYear, selectedMonth] = e.target.value.split("-");
  year = parseInt(selectedYear, 10);
  month = parseInt(selectedMonth, 10) - 1;
  renderCalendar();
});

saveBtn.addEventListener("click", addEvent);
closeBtn.addEventListener("click", closePopup);
overlay.addEventListener("click", closePopup);

// Keyboard shortcuts: Enter to save, Escape to close
eventInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addEvent();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && popup.style.display === "flex") {
    closePopup();
  }
});

// Initial render
renderCalendar();
