const params   = new URLSearchParams(window.location.search);
const levelNum = parseInt(params.get("level"));
const isDaily  = sessionStorage.getItem("isDaily") === "1";

function getSolvedWords() {
  return JSON.parse(sessionStorage.getItem(`solved_${levelNum}`) || "[]");
}

let crossword   = null;
let solvedWords = getSolvedWords();

async function init() {
  const me = await fetch("/api/auth/me").then(r => r.json());
  if (me.error) return window.location.href = "/";

  const data = await fetch(`/api/level/${levelNum}`).then(r => r.json());
  if (!data || data.error) return window.location.href = "/dashboard.html";

  crossword = data;
  document.getElementById("levelTitle").textContent =
    isDaily ? `📅 Daily — Level ${levelNum}` : `Level ${levelNum}`;
  document.getElementById("backBtn").addEventListener("click", () => {
    sessionStorage.removeItem("isDaily");
    window.location.href = "/dashboard.html";
  });

  // Restore solved indices from server if sessionStorage is empty
  const key = `solved_${levelNum}`;
  if (!sessionStorage.getItem(key)) {
    const allProgress = await fetch("/api/progress").then(r => r.json());
    const lvl         = Array.isArray(allProgress) && allProgress.find(l => l.level === levelNum);
    if (lvl?.solved_indices?.length) {
      sessionStorage.setItem(key, JSON.stringify(lvl.solved_indices));
    }
  }

  solvedWords = getSolvedWords();
  updateCounter();
  renderGrid();

  if (solvedWords.length > 0 && solvedWords.length === crossword.words.length) {
    const hintsUsed = parseInt(sessionStorage.getItem(`hints_${levelNum}`) || "0");
    const result    = await saveProgress(solvedWords.length, hintsUsed);
    if (isDaily) await saveDailyProgress(solvedWords.length, true);
    showCompletionModal(result?.stars ?? 3);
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
      el.dataset.row = r; el.dataset.col = c;
      if (cell === ".") {
        el.classList.add("empty");
      } else {
        const sw = getSolvedWordAt(r, c);
        el.classList.add(sw ? "solved" : "active");
        if (sw) el.textContent = cell;
      }
      rowEl.appendChild(el);
    });
    container.appendChild(rowEl);
  });

  const tooltip = document.getElementById("wordTooltip");

  crossword.words.forEach((w, idx) => {
    const cells = getWordCells(w);
    cells.forEach(({ r, c }) => {
      const el = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
      if (!el) return;

      el.addEventListener("mouseenter", () => highlightWord(w, true));
      el.addEventListener("mouseleave", () => {
        highlightWord(w, false);
        tooltip.style.display = "none";
      });

      el.addEventListener("click", () => {
        const isSolved = solvedWords.includes(idx);
        if (isSolved) {
          // Word reveal: show tooltip instead of navigating
          const rect = el.getBoundingClientRect();
          document.getElementById("tooltipClue").textContent = w.clue;
          document.getElementById("tooltipWord").textContent = w.word;
          tooltip.style.display = "block";
          const tx = Math.min(rect.left, window.innerWidth - 280);
          const ty = rect.bottom + 10;
          tooltip.style.left = `${tx}px`;
          tooltip.style.top  = `${ty}px`;
          setTimeout(() => tooltip.style.display = "none", 2500);
        } else {
          goToSolve(w, idx);
        }
      });
    });
  });

  // Tap anywhere else hides tooltip
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".grid-cell")) tooltip.style.display = "none";
  });
}

function getWordCells(w) {
  return Array.from({ length: w.word.length }, (_, i) => ({
    r: w.direction === "down"   ? w.row + i : w.row,
    c: w.direction === "across" ? w.col + i : w.col,
  }));
}

function getSolvedWordAt(r, c) {
  return crossword.words.find((w, idx) =>
    solvedWords.includes(idx) && getWordCells(w).some(cell => cell.r === r && cell.c === c)
  );
}

function highlightWord(w, on) {
  getWordCells(w).forEach(({ r, c }) => {
    const el = document.querySelector(`.grid-cell[data-row="${r}"][data-col="${c}"]`);
    if (el) el.classList.toggle("highlighted", on);
  });
}

function goToSolve(w, idx) {
  sessionStorage.setItem("solveWord", JSON.stringify({ ...w, idx, levelNum }));
  window.location.href = "/solve.html";
}

async function saveProgress(wordsSolved, hintsUsed = 0) {
  const solved_indices = getSolvedWords();
  const res = await fetch(`/api/progress/${levelNum}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ words_solved: wordsSolved, solved_indices, hints_used: hintsUsed }),
  });
  return res.json();
}

async function saveDailyProgress(wordsSolved, completed) {
  await fetch("/api/daily", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ words_solved: wordsSolved, total_words: crossword.words.length, completed }),
  });
}

function showCompletionModal(stars) {
  const overlay = document.createElement("div");
  overlay.style.cssText = `
    position:fixed;inset:0;z-index:100;
    background:rgba(0,0,0,0.6);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
    display:flex;align-items:center;justify-content:center;padding:20px;
  `;
  overlay.innerHTML = `
    <div style="text-align:center;padding:48px 40px;border-radius:28px;
      background:var(--glass);backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);
      border:1px solid var(--glass-border);border-top-color:var(--glass-border-top);
      box-shadow:0 8px 48px rgba(0,0,0,0.4);max-width:360px;width:100%">
      <div style="font-size:3rem;margin-bottom:8px">${isDaily ? "📅" : "🎉"}</div>
      <h2 style="font-size:1.8rem;font-weight:800;margin-bottom:10px;
        background:var(--text-gradient);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">
        ${isDaily ? "Daily Complete!" : "Level Complete!"}
      </h2>
      <div style="font-size:2rem;margin:16px 0;letter-spacing:4px">
        ${"⭐".repeat(stars)}<span style="opacity:0.2">${"☆".repeat(3 - stars)}</span>
      </div>
      <p style="color:var(--text-muted);font-size:14px;margin-bottom:28px">
        ${stars === 3 ? "Perfect — no hints used!" : stars === 2 ? "Great job!" : "Good effort!"}
      </p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <button id="replayBtn" style="padding:12px 24px;background:var(--surface);color:var(--text-sub);
          border:1px solid var(--surface-border);border-radius:50px;font-size:14px;font-weight:600;cursor:pointer">
          Replay
        </button>
        <button id="dashBtn" style="padding:12px 24px;background:var(--accent-gradient);color:white;
          border:none;border-radius:50px;font-size:14px;font-weight:600;cursor:pointer;
          box-shadow:0 4px 20px rgba(102,126,234,0.4)">
          Back to Levels
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector("#dashBtn").addEventListener("click", () => {
    sessionStorage.removeItem("isDaily");
    window.location.href = "/dashboard.html";
  });
  overlay.querySelector("#replayBtn").addEventListener("click", () => {
    sessionStorage.removeItem(`solved_${levelNum}`);
    sessionStorage.removeItem(`hints_${levelNum}`);
    window.location.reload();
  });
}

init();