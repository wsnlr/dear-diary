import { APPS_SCRIPT_URL } from "./config.js";

const start = "2026-12-24";
const prompts = [
  "Открой, чтобы прочитать комплимент",
  "Песня, которая у меня с тобой ассоциируется",
  "Открой для одного тёплого воспоминания",
  "Маленький повод улыбнуться",
  "То, что я давно хотела тебе сказать",
  "Небольшая фотокапсула",
  "Последняя дверь — и самое главное"
];

let days = prompts.map((prompt, i) => ({
  day: i + 1,
  prompt,
  title: "A little note",
  body: "Это окошко пока готовится.",
  media_url: "",
  media_type: ""
}));

const grid = document.querySelector("#calendar");
const dialog = document.querySelector("#letter-dialog");

function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

function limit() {
  const t = today();
  if (t < start) return 0;
  return Math.min(7, Math.floor((new Date(t + "T12:00:00") - new Date(start + "T12:00:00")) / 86400000) + 1);
}

function opened() {
  try {
    return JSON.parse(localStorage.getItem("dear-diary-opened") || "[]");
  } catch {
    return [];
  }
}

function render() {
  grid.replaceChildren();
  days.forEach(day => {
    const n = Number(day.day);
    const state = String(day.door_state || "auto").toLowerCase();
    const ok = state === "open" ? true : state === "closed" ? false : n <= limit();
    const was = opened().includes(n);
    const b = document.createElement("button");
    b.className = "door" + (was ? " opened" : "");
    b.disabled = !ok;
    b.innerHTML = '<span class="door-number"></span><span class="door-title"></span><span class="door-mark">✧</span>';
    b.querySelector(".door-number").textContent = String(n).padStart(2, "0") + " · " + (was ? "REOPEN" : ok ? "OPEN" : "SEALED");
    b.querySelector(".door-title").textContent = day.prompt;
    b.addEventListener("click", () => show(day, n));
    grid.append(b);
  });
}

function show(day, n) {
  const seen = opened();
  if (!seen.includes(n)) {
    seen.push(n);
    localStorage.setItem("dear-diary-opened", JSON.stringify(seen));
  }

  document.querySelector("#dialog-kicker").textContent = "A LITTLE NOTE · " + n;
  document.querySelector("#dialog-title").textContent = day.title || "A little something";
  document.querySelector("#dialog-body").textContent = day.body || "";

  const media = document.querySelector("#dialog-media");
  media.replaceChildren();

  if (day.media_url) {
    const urls = String(day.media_url).split(/[\\n,]+/).map(url => url.trim()).filter(Boolean);
    if (day.media_type === "audio") {
      urls.slice(0, 1).forEach(url => {
        const audio = document.createElement("audio");
        audio.controls = true;
        audio.src = url;
        media.append(audio);
      });
    } else {
      urls.forEach(url => {
        const img = document.createElement("img");
        img.src = url;
        img.alt = "A memory";
        media.append(img);
      });
    }
  }

  dialog.showModal();
  render();
}

document.querySelector(".close-dialog").onclick = () => dialog.close();
dialog.addEventListener("click", e => {
  if (e.target === dialog) dialog.close();
});

async function loadPublishedContent() {
  try {
    const response = await fetch(APPS_SCRIPT_URL);
    if (!response.ok) throw new Error("Не удалось загрузить календарь");
    const result = await response.json();
    if (Array.isArray(result.days)) {
      const byDay = new Map(result.days.map(item => [Number(item.day), item]));
      days = days.map(defaultDay => ({
        ...defaultDay,
        ...(byDay.get(defaultDay.day) || {})
      }));
    }
  } catch (error) {
    console.error("dear diary:", error);
  }
  render();
}

loadPublishedContent();
