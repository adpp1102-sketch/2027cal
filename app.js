const YEAR = 2027;
const DAYS = 365;
const STORAGE_KEY = "calendar365-2027";

const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long" });
const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const grid = document.getElementById("yearGrid");
const heroDay = document.getElementById("heroDay");
const heroLabel = document.getElementById("heroLabel");
const heroSub = document.getElementById("heroSub");
const yearProgress = document.getElementById("yearProgress");
const progressText = document.getElementById("progressText");
const panelKicker = document.getElementById("panelKicker");
const panelDate = document.getElementById("panelDate");
const panelMeta = document.getElementById("panelMeta");
const studyCheck = document.getElementById("studyCheck");
const exerciseCheck = document.getElementById("exerciseCheck");
const statsOpen = document.getElementById("statsOpen");
const statsClose = document.getElementById("statsClose");
const statsOverlay = document.getElementById("statsOverlay");
const statStudy = document.getElementById("statStudy");
const statExercise = document.getElementById("statExercise");
const barStudy = document.getElementById("barStudy");
const barExercise = document.getElementById("barExercise");
const statNote = document.getElementById("statNote");
const jumpToday = document.getElementById("jumpToday");

function dateFromDay(day) {
  return new Date(YEAR, 0, day);
}

function dayOfYear(date) {
  const start = Date.UTC(date.getFullYear(), 0, 1);
  const now = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((now - start) / 86400000) + 1;
}

function loadMarks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveMarks(marks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(marks));
}

const marks = loadMarks();
const now = new Date();
const inYear = now.getFullYear() === YEAR;
const beforeYear = now.getFullYear() < YEAR;
const afterYear = now.getFullYear() > YEAR;
const todayDay = inYear ? dayOfYear(now) : beforeYear ? 0 : DAYS;

let selected = inYear ? todayDay : 1;

function marksFor(day) {
  return marks[day] || { study: false, exercise: false };
}

function paintDay(btn) {
  const day = Number(btn.dataset.day);
  const m = marksFor(day);
  btn.classList.toggle("study", m.study);
  btn.classList.toggle("exercise", m.exercise);
  btn.classList.toggle("passed", todayDay > 0 && day < todayDay);
  btn.classList.toggle("today", inYear && day === todayDay);
  btn.classList.toggle("selected", day === selected);
}

function renderHero() {
  if (inYear) {
    heroLabel.textContent = "Day of the year";
    heroDay.textContent = String(todayDay);
    heroSub.textContent = longDate.format(now);
    yearProgress.style.width = `${(todayDay / DAYS) * 100}%`;
    progressText.textContent = `${todayDay} of ${DAYS} days have passed`;
  } else if (beforeYear) {
    const start = new Date(YEAR, 0, 1);
    const left = Math.ceil((start - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    heroLabel.textContent = "2027 has not started";
    heroDay.textContent = "0";
    heroSub.textContent = `Starts ${longDate.format(start)}`;
    yearProgress.style.width = "0%";
    progressText.textContent = `${left} day${left === 1 ? "" : "s"} until 2027`;
  } else {
    heroLabel.textContent = "2027 is complete";
    heroDay.textContent = String(DAYS);
    heroSub.textContent = "All 365 days have passed";
    yearProgress.style.width = "100%";
    progressText.textContent = `${DAYS} of ${DAYS} days have passed`;
  }
}

function renderPanel() {
  const date = dateFromDay(selected);
  const m = marksFor(selected);
  const isToday = inYear && selected === todayDay;
  panelKicker.textContent = isToday ? "Today" : `Day ${selected}`;
  panelDate.textContent = longDate.format(date);
  panelMeta.textContent = `Day ${selected} of ${DAYS} · ${weekday.format(date)}`;
  studyCheck.checked = m.study;
  exerciseCheck.checked = m.exercise;
}

function renderStats() {
  let study = 0;
  let exercise = 0;
  for (let d = 1; d <= DAYS; d += 1) {
    const m = marksFor(d);
    if (m.study) study += 1;
    if (m.exercise) exercise += 1;
  }
  statStudy.textContent = `${study}/${DAYS}`;
  statExercise.textContent = `${exercise}/${DAYS}`;
  barStudy.style.width = `${(study / DAYS) * 100}%`;
  barExercise.style.width = `${(exercise / DAYS) * 100}%`;
  statNote.textContent =
    study === 0 && exercise === 0
      ? "No days marked yet. Check study or exercise on any day."
      : `You studied on ${study} day${study === 1 ? "" : "s"} and exercised on ${exercise} day${exercise === 1 ? "" : "s"}.`;
}

function selectDay(day) {
  selected = day;
  grid.querySelectorAll(".day").forEach(paintDay);
  renderPanel();
}

function buildGrid() {
  const frag = document.createDocumentFragment();
  for (let d = 1; d <= DAYS; d += 1) {
    const btn = document.createElement("button");
    const date = dateFromDay(d);
    btn.type = "button";
    btn.className = "day";
    btn.dataset.day = String(d);
    btn.setAttribute("role", "listitem");
    btn.setAttribute(
      "aria-label",
      `Day ${d}, ${longDate.format(date)}`
    );
    btn.addEventListener("click", () => selectDay(d));
    paintDay(btn);
    frag.appendChild(btn);
  }
  grid.appendChild(frag);
}

function updateMark(kind, value) {
  const current = marksFor(selected);
  marks[selected] = { ...current, [kind]: value };
  saveMarks(marks);
  const btn = grid.querySelector(`[data-day="${selected}"]`);
  if (btn) paintDay(btn);
}

studyCheck.addEventListener("change", () => updateMark("study", studyCheck.checked));
exerciseCheck.addEventListener("change", () => updateMark("exercise", exerciseCheck.checked));

function setStatsOpen(open) {
  statsOverlay.hidden = !open;
  statsOverlay.setAttribute("aria-hidden", open ? "false" : "true");
  document.body.style.overflow = open ? "hidden" : "";
}

statsOpen.addEventListener("click", () => {
  renderStats();
  setStatsOpen(true);
});

statsClose.addEventListener("click", () => setStatsOpen(false));

statsOverlay.addEventListener("click", (event) => {
  if (event.target === statsOverlay) setStatsOpen(false);
});

jumpToday.addEventListener("click", () => {
  const target = inYear ? todayDay : 1;
  selectDay(target);
  const btn = grid.querySelector(`[data-day="${target}"]`);
  btn?.scrollIntoView({ behavior: "smooth", block: "center" });
});

buildGrid();
renderHero();
renderPanel();

requestAnimationFrame(() => {
  const btn = grid.querySelector(".day.today") || grid.querySelector(".day.selected");
  btn?.scrollIntoView({ block: "center" });
});
