const data = JSON.parse(sessionStorage.getItem("solveWord") || "null");
if (!data) window.location.href = "/dashboard.html";

const { word, clue, idx, levelNum } = data;
const solvedKey = `solved_${levelNum}`;
const hintsKey  = `hints_${levelNum}`;
const MAX_HINTS = 3;

function getSolvedWords() { return JSON.parse(sessionStorage.getItem(solvedKey) || "[]"); }
function getHintsUsed()   { return parseInt(sessionStorage.getItem(hintsKey) || "0"); }

document.getElementById("clue").textContent = clue;
document.getElementById("backBtn").addEventListener("click", () => {
  window.location.href = `/game.html?level=${levelNum}`;
});

// --- State ---
const alreadySolved = getSolvedWords().includes(idx);
const values        = Array.from({ length: word.length }, (_, i) => alreadySolved ? word[i] : "");
const hintRevealed  = new Array(word.length).fill(false);
let currentIndex    = 0;
let hintsUsed       = getHintsUsed();

// --- Build visual boxes (divs, not inputs) ---
const boxContainer = document.getElementById("letterBoxes");
const feedback     = document.getElementById("feedback");
const boxEls       = [];

for (let i = 0; i < word.length; i++) {
  const div = document.createElement("div");
  div.className   = "letter-box";
  div.dataset.idx = i;
  if (alreadySolved) { div.classList.add("correct"); }
  boxContainer.appendChild(div);
  boxEls.push(div);
}

// --- Hidden input for keyboard capture (mobile + desktop) ---
const hiddenInput = document.createElement("input");
hiddenInput.id            = "hiddenInput";
hiddenInput.type          = "text";
hiddenInput.autocomplete  = "off";
hiddenInput.autocorrect   = "off";
hiddenInput.autocapitalize = "characters";
hiddenInput.spellcheck    = false;
hiddenInput.setAttribute("inputmode", "text");
document.body.appendChild(hiddenInput);

function setCurrentIndex(i) {
  currentIndex = Math.max(0, Math.min(i, word.length - 1));
  renderBoxes();
}

function renderBoxes() {
  boxEls.forEach((el, i) => {
    el.textContent = values[i] || "";
    el.classList.remove("current");
    if (!alreadySolved) {
      if (i === currentIndex) el.classList.add("current");
      if (hintRevealed[i]) el.classList.add("hint-revealed");
      else el.classList.remove("hint-revealed");
    }
  });
}

// Tap a box → move cursor there
boxEls.forEach((el, i) => {
  el.addEventListener("click", () => {
    if (alreadySolved) return;
    setCurrentIndex(i);
    hiddenInput.focus();
  });
  el.addEventListener("touchstart", (e) => {
    if (alreadySolved) return;
    e.preventDefault();
    setCurrentIndex(i);
    hiddenInput.focus();
  }, { passive: false });
});

// Auto-focus hidden input
if (!alreadySolved) {
  renderBoxes();
  hiddenInput.focus();
}

hiddenInput.addEventListener("keydown", (e) => {
  if (alreadySolved) return;

  if (e.key === "Backspace") {
    e.preventDefault();
    if (values[currentIndex]) {
      values[currentIndex] = "";
      hintRevealed[currentIndex] = false;
    } else if (currentIndex > 0) {
      currentIndex--;
      values[currentIndex] = "";
      hintRevealed[currentIndex] = false;
    }
    renderBoxes();
    clearWrong();
  }
  if (e.key === "ArrowLeft"  && currentIndex > 0)              { currentIndex--; renderBoxes(); }
  if (e.key === "ArrowRight" && currentIndex < word.length - 1) { currentIndex++; renderBoxes(); }
  if (e.key === "Enter" && values.every(v => v)) checkAnswer();
});

hiddenInput.addEventListener("input", () => {
  if (alreadySolved) return;
  const val = hiddenInput.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
  hiddenInput.value = "";
  if (!val) return;

  values[currentIndex] = val;
  renderBoxes();
  if (currentIndex < word.length - 1) currentIndex++;
  renderBoxes();
  if (values.every(v => v)) checkAnswer();
});

function clearWrong() {
  boxEls.forEach(el => el.classList.remove("wrong"));
  feedback.textContent = "";
  feedback.className   = "feedback";
}

function checkAnswer() {
  const typed = values.join("").toUpperCase();
  if (typed === word) {
    boxEls.forEach(el => { el.classList.remove("wrong"); el.classList.add("correct"); });
    feedback.textContent = "✅ Correct!";
    feedback.className   = "feedback correct";

    const solved = getSolvedWords();
    if (!solved.includes(idx)) {
      solved.push(idx);
      sessionStorage.setItem(solvedKey, JSON.stringify(solved));
    }

    // Save progress
    const allHints = getHintsUsed();
    fetch(`/api/progress/${levelNum}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        words_solved:   solved.length,
        solved_indices: solved,
        hints_used:     allHints,
      }),
    });

    setTimeout(() => window.location.href = `/game.html?level=${levelNum}`, 800);
  } else {
    boxEls.forEach(el => { el.classList.remove("correct"); el.classList.add("wrong"); });
    feedback.textContent = "❌ Try again!";
    feedback.className   = "feedback";

    setTimeout(() => {
      // Clear only non-hinted boxes
      for (let i = 0; i < word.length; i++) {
        if (!hintRevealed[i]) values[i] = "";
      }
      clearWrong();
      renderBoxes();
      // Move to first empty
      const firstEmpty = values.findIndex(v => !v);
      setCurrentIndex(firstEmpty >= 0 ? firstEmpty : 0);
      hiddenInput.focus();
    }, 600);
  }
}

// --- Hint system ---
const hintBtn   = document.getElementById("hintBtn");
const hintsLeft = document.getElementById("hintsLeft");

function updateHintUI() {
  const remaining = MAX_HINTS - hintsUsed;
  hintsLeft.textContent = remaining;
  hintBtn.disabled      = remaining <= 0 || alreadySolved;
}
updateHintUI();

hintBtn.addEventListener("click", () => {
  if (hintsUsed >= MAX_HINTS || alreadySolved) return;

  // Find first unrevealed, unfilled position
  const target = values.findIndex((v, i) => !v && !hintRevealed[i]);
  if (target === -1) return; // all filled

  values[target]       = word[target];
  hintRevealed[target] = true;
  hintsUsed++;
  sessionStorage.setItem(hintsKey, String(hintsUsed));

  renderBoxes();
  updateHintUI();

  if (values.every(v => v)) checkAnswer();
  else {
    const next = values.findIndex((v, i) => !v);
    setCurrentIndex(next >= 0 ? next : target);
    hiddenInput.focus();
  }
});

// Prevent keyboard from covering content on mobile
hiddenInput.addEventListener("focus", () => {
  setTimeout(() => {
    boxContainer.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 300);
});

// Initial render
renderBoxes();
if (alreadySolved) {
  boxEls.forEach(el => el.classList.add("correct"));
  feedback.textContent = "Already solved!";
  feedback.className   = "feedback correct";
  hintBtn.disabled     = true;
}