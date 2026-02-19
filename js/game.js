const params   = new URLSearchParams(window.location.search);
const levelNum = parseInt(params.get("level"));

// Solved words are stored in sessionStorage so they persist when coming back from solve page
function getSolvedWords() {
  const key = `solved_${levelNum}`;
  return JSON.parse(sessionStorage.getItem(key) || "[]");
}

let crossword   = null;
let solvedWords = getSolvedWords();

async function init() {
  const me = await fetch("/api/auth/me").then(r => r.json());
  if (me.error) return window.location.href = "/";

  const data = await fetch(`/api/level/${levelNum}`).then(r => r.json());
  if (!data || data.error) return window.location.href = "/dashboard.html";

  crossword = data;
  document.getElementById("levelTitle").textContent = `Level ${levelNum}`;
  document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = "/dashboard.html";
  });

  updateCounter();
  renderGrid();

  // Check if all words solved — save progress
  if (solvedWords.length === crossword.words.length) {
    await saveProgress(solvedWords.length);
  }
}

function updateCounter() {
  document.getElementById("wordCounter").textContent =
    `${solvedWords.length} / ${crossword?.words.length ?? "?"} words`;
}

function renderGrid() {
  const container = document.getElementById("grid");
  container.innerHTML = "";

  crossword.grid.forEach((row, r) => {
    const rowEl = document.createElement("div");
    rowEl.className = "grid-row";

    row.forEach((cell, c) => {
      const el = document.createElement("div");
      el.className = "grid-cell";
      el.dataset.row = r;
      el.dataset.col = c;

      if (cell === ".") {
        el.classList.add("empty");
      } else {
        // Check if this cell belongs to a solved word
        const solvedWord = getSolvedWordAt(r, c);
        if (solvedWord) {
          el.classList.add("solved");
          el.textContent = cell;
        } else {
          el.classList.add("active");
        }
      }

      rowEl.appendChild(el);
    });

    container.appendChild(rowEl);
  });

  // Add click listeners to words
  crossword.words.forEach((w, idx) => {
    const cells = getWordCells(w);

    cells.forEach(({ r, c }) => {
      const el = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
      if (!el) return;

      el.addEventListener("mouseenter", () => highlightWord(w, true));
      el.addEventListener("mouseleave", () => highlightWord(w, false));
      el.addEventListener("click", () => goToSolve(w, idx));
    });
  });
}

function getWordCells(w) {
  const cells = [];
  for (let i = 0; i < w.word.length; i++) {
    const r = w.direction === "down"   ? w.row + i : w.row;
    const c = w.direction === "across" ? w.col + i : w.col;
    cells.push({ r, c });
  }
  return cells;
}

function getSolvedWordAt(r, c) {
  return crossword.words.find((w, idx) => {
    if (!solvedWords.includes(idx)) return false;
    return getWordCells(w).some(cell => cell.r === r && cell.c === c);
  });
}

function highlightWord(w, on) {
  const idx = crossword.words.indexOf(w);
  getWordCells(w).forEach(({ r, c }) => {
    const el = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
    if (!el) return;
    if (on) el.classList.add("highlighted");
    else    el.classList.remove("highlighted");
  });
}

function goToSolve(w, idx) {
  // Pass word info via sessionStorage
  sessionStorage.setItem("solveWord", JSON.stringify({ ...w, idx, levelNum }));
  window.location.href = "/solve.html";
}

async function saveProgress(wordsSolved) {
  await fetch(`/api/progress/${levelNum}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ words_solved: wordsSolved }),
  });
}

init();