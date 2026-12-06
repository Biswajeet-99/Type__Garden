const words = [
  "morning", "breeze", "gentle", "meadow", "river", "willow", "quiet", "garden",
  "stone", "fern", "petal", "cloud", "earth", "soft", "branch", "light", "seed",
  "glow", "rain", "leaf", "wonder", "path", "green", "still", "small", "roots",
  "bloom", "forest", "day", "wild", "open", "season", "horizon", "warm", "rest",
  "thread", "begin", "peace", "slow", "golden", "honey", "bird", "field", "brook"
];

const quotes = [
  "The garden is a place where small things slowly become beautiful.",
  "Adopt the pace of nature: her secret is patience.",
  "A quiet mind brings the strength to begin again.",
  "To plant a garden is to believe in tomorrow.",
  "Let the morning find you ready for a gentle new beginning.",
  "Nature does not hurry, yet everything is accomplished.",
  "The smallest seed carries the promise of a whole season."
];

const textDisplay = document.getElementById("textDisplay");
const typingInput = document.getElementById("typingInput");
const timerElement = document.getElementById("timer");
const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");
const hint = document.getElementById("hint");
const modal = document.getElementById("completionModal");

let duration = 30;
let timeLeft = duration;
let started = false;
let finished = false;
let timer = null;
let targetText = "";
let mode = "words";

function makeWordText() {
  const selected = [];
  for (let i = 0; i < 75; i++) {
    selected.push(words[Math.floor(Math.random() * words.length)]);
  }
  return selected.join(" ");
}

function resetTest() {
  clearInterval(timer);
  started = false;
  finished = false;
  timeLeft = duration;
  typingInput.value = "";
  typingInput.disabled = false;
  timerElement.textContent = timeLeft;
  wpmElement.textContent = "0";
  accuracyElement.textContent = "100";
  hint.textContent = "Click the garden and start typing";
  modal.hidden = true;
  targetText = mode === "quotes"
    ? quotes[Math.floor(Math.random() * quotes.length)]
    : makeWordText();
  renderText("");
  typingInput.focus({ preventScroll: true });
}

function renderText(value) {
  textDisplay.innerHTML = "";
  [...targetText].forEach((character, index) => {
    const span = document.createElement("span");
    span.textContent = character;
    if (index < value.length) {
      span.className = character === value[index] ? "correct" : "incorrect";
    } else if (index === value.length) {
      span.className = "current";
    }
    textDisplay.appendChild(span);
  });
}

function startTimer() {
  started = true;
  hint.textContent = "Take it slow and steady";
  timer = setInterval(() => {
    timeLeft--;
    timerElement.textContent = timeLeft;
    pulseMetric(timerElement);
    updateStats();
    if (timeLeft <= 0) finishTest();
  }, 1000);
}

function pulseMetric(element) {
  element.classList.remove("pulse");
  void element.offsetWidth;
  element.classList.add("pulse");
  setTimeout(() => element.classList.remove("pulse"), 180);
}

function updateStats() {
  const value = typingInput.value;
  let correct = 0;
  [...value].forEach((character, index) => {
    if (character === targetText[index]) correct++;
  });

  const elapsed = started ? Math.max(1, duration - timeLeft) : 1;
  const wpm = Math.round((correct / 5) / (elapsed / 60));
  const accuracy = value.length ? Math.round((correct / value.length) * 100) : 100;

  const nextWpm = Number.isFinite(wpm) ? wpm : 0;
  if (wpmElement.textContent !== String(nextWpm)) {
    wpmElement.textContent = nextWpm;
    pulseMetric(wpmElement);
  }
  if (accuracyElement.textContent !== String(accuracy)) {
    accuracyElement.textContent = accuracy;
  }
}

function finishTest() {
  if (finished) return;
  finished = true;
  clearInterval(timer);
  typingInput.disabled = true;
  updateStats();
  document.getElementById("finalWpm").textContent = wpmElement.textContent;
  document.getElementById("finalAccuracy").textContent = accuracyElement.textContent + "%";
  modal.hidden = false;
}

textDisplay.addEventListener("click", () => typingInput.focus());
document.querySelector(".typing-card").addEventListener("click", () => typingInput.focus());

typingInput.addEventListener("input", () => {
  if (finished) return;
  if (!started && typingInput.value.length) startTimer();
  const value = typingInput.value;
  renderText(value);
  updateStats();
  if (value.length >= targetText.length) finishTest();
});

document.getElementById("restartButton").addEventListener("click", resetTest);
document.getElementById("growAgainButton").addEventListener("click", resetTest);

document.querySelectorAll(".time-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".time-button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    duration = Number(button.dataset.time);
    resetTest();
  });
});

document.querySelectorAll(".mode-button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-button").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    mode = button.dataset.mode;
    resetTest();
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Tab") return;
  if (!typingInput.disabled && document.activeElement !== typingInput) typingInput.focus();
});

resetTest();
