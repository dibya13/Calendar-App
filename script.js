const calendar_days = document.getElementById("calendar_days");
const popup = document.getElementById("popup");
const h2 = document.querySelector("h2");
const dateControl = document.querySelector('input[type="date"]');
const closeBtn = document.getElementById("close-btn");
const eventInput = document.getElementById("event-input");
const saveBtn = document.getElementById("save-btn");
const eventTime = document.getElementById("event-time");
const filterBtn = document.getElementById("filter_button")

// Date Variables
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth();
const today = now.getDate();

let year = currentYear;
let month = currentMonth;
let activeDayBox = null;

// Date Selector
dateControl.addEventListener("change", (event) => {
  const selectedDate = event.target.value;

  if (selectedDate) {
    const parts = selectedDate.split("-");
    year = parseInt(parts[0], 10);
    month = parseInt(parts[1], 10) - 1; 

    change_months();
  }
});


// Function to change months and render the calendar

function change_months() {
  calendar_days.replaceChildren();

  const monthName = new Date(year, month, 1).toLocaleString("default", { month: "long" }); // Get the month name based on the current month and year
  h2.textContent = `${monthName} ${year}`;

  const daysInMonth = new Date(year, month + 1, 0).getDate(); // Get the number of days in the current month
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Calculate the index of the first day of the month

  for (let i = 0; i < firstDayIndex; i++) { // Loop to create empty boxes for days before the first day of the month
    const emptybox = document.createElement("div");
    emptybox.classList.add("day", "empty");
    calendar_days.appendChild(emptybox);
  }

  for (let day = 1; day <= daysInMonth; day++) { // Loop through each day of the month
    const daybox = document.createElement("div");
    daybox.classList.add("day"); // Add the "day" class to the daybox
    daybox.textContent = day;

    daybox.addEventListener("click", () => { 
      daybox.classList.toggle("selected");
    });

    daybox.addEventListener("dblclick", () => {
      activeDayBox = daybox;
      popup.style.display = "flex";

      const eventList = document.getElementById("event-list");
      eventList.replaceChildren();

      activeDayBox.querySelectorAll(".event-time").forEach((event) => {
        eventList.appendChild(event.cloneNode(true));
      });
    });

    if (day === today && month === currentMonth && year === currentYear) {
      daybox.classList.add("today");
    }

    calendar_days.appendChild(daybox);
  }
}


// Popup functions
closeBtn.addEventListener("click", () => {
  popup.style.display = "none";
});

saveBtn.addEventListener("click", () => {
  const typedtext = eventInput.value.trim();
  const chosenTime = eventTime ? eventTime.value : "";

  if (typedtext !== "" && activeDayBox !== null) {
    const eventTag = document.createElement("div");
    eventTag.classList.add("event-time");
    eventTag.textContent = chosenTime ? `${chosenTime} - ${typedtext}` : typedtext;
    activeDayBox.appendChild(eventTag);
    eventInput.value = "";
    popup.style.display = "none";
  }
});

// Render initial month on load
change_months();

