const STORAGE_KEY = "daily-habits";
const today = new Date().toISOString().slice(0, 10);

const form = document.querySelector("#habit-form");
const input = document.querySelector("#habit-input");
const list = document.querySelector("#habit-list");
const todayLabel = document.querySelector("#today");

todayLabel.textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "short",
  day: "numeric",
});

function loadHabits() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveHabits(habits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function countStreak(completedDates) {
  let streak = 0;
  const cursor = new Date(today);

  while (completedDates.includes(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function render() {
  const habits = loadHabits();
  list.innerHTML = "";

  if (habits.length === 0) {
    list.innerHTML = '<div class="empty">No habits yet.</div>';
    return;
  }

  habits.forEach((habit) => {
    const row = document.createElement("article");
    row.className = "habit";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = habit.completedDates.includes(today);
    checkbox.addEventListener("change", () => toggleHabit(habit.id));

    const name = document.createElement("div");
    name.className = "habit-name";
    name.textContent = habit.name;

    const streak = document.createElement("div");
    streak.className = "streak";
    streak.textContent = `${countStreak(habit.completedDates)} day streak`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteHabit(habit.id));

    row.append(checkbox, name, streak, deleteButton);
    list.append(row);
  });
}

function addHabit(name) {
  const habits = loadHabits();
  habits.push({
    id: crypto.randomUUID(),
    name,
    completedDates: [],
  });
  saveHabits(habits);
  render();
}

function toggleHabit(id) {
  const habits = loadHabits().map((habit) => {
    if (habit.id !== id) return habit;

    const completed = habit.completedDates.includes(today);
    return {
      ...habit,
      completedDates: completed
        ? habit.completedDates.filter((date) => date !== today)
        : [...habit.completedDates, today],
    };
  });
  saveHabits(habits);
  render();
}

function deleteHabit(id) {
  saveHabits(loadHabits().filter((habit) => habit.id !== id));
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;
  addHabit(name);
  input.value = "";
});

render();

