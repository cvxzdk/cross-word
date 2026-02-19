const data = JSON.parse(sessionStorage.getItem("solveWord") || "null");
if (!data) window.location.href = "/dashboard.html";

const { word, clue, idx, levelNum } = data;
const solvedKey = `solved_${levelNum}`;

function getSolvedWords() {
  return JSON.parse(sessionStorage.getItem(solvedKey) || "[]");
}

document.getElementById("clue").textContent = clue;
document.getElementById("backBtn").addEventListener("click", () => {
  window.location.href = `/game.html?level=${levelNum}`;
});

const boxContainer = document.getElementById("letterBoxes");
const feedback     = document.getElementById("feedback");
const boxes        = [];
const alreadySolved = getSolvedWords().includes(idx);

for (let i = 0; i < word.length; i++) {
  const input = document.createElement("input");
  input.type      = "text";
  input.maxLength = 1;
  input.className = "letter-box";
  input.dataset.index = i;
  input.autocomplete  = "off";

  if (alreadySolved) {
    input.value    = word[i];
    input.disabled = true;
    input.classList.add("correct");
  }

  boxContainer.appendChild(input);
  boxes.push(input);
}

if (!alreadySolved) boxes[0]?.focus();

// Attach events after all boxes exist
boxes.forEach((box, i) => {
  box.addEventListener("keydown", (e) => {
    if (e.key === "Backspace") {
      if (box.value) {
        box.value = "";
      } else if (i > 0) {
        boxes[i - 1].value = "";
        boxes[i - 1].focus();
      }
      e.preventDefault();
    }
    if (e.key === "ArrowLeft"  && i > 0)              boxes[i - 1].focus();
    if (e.key === "ArrowRight" && i < boxes.length-1) boxes[i + 1].focus();
  });

  box.addEventListener("input", (e) => {
    // Only allow letters
    const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, "");
    e.target.value = val;

    if (val) {
      // Move to next box
      if (i + 1 < boxes.length) {
        boxes[i + 1].focus();
      }
      // Check only when last box is filled
      const allFilled = boxes.every(b => b.value.trim() !== "");
      if (allFilled) checkAnswer();
    }
  });
});

function checkAnswer() {
  const typed = boxes.map(b => b.value.toUpperCase()).join("");

  if (typed === word) {
    boxes.forEach(b => {
      b.classList.remove("wrong");
      b.classList.add("correct");
      b.disabled = true;
    });
    feedback.textContent = "✅ Correct!";
    feedback.className   = "feedback correct";

    const solved = getSolvedWords();
    if (!solved.includes(idx)) {
      solved.push(idx);
      sessionStorage.setItem(solvedKey, JSON.stringify(solved));
    }

    // Save progress to server
    fetch(`/api/progress/${levelNum}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ words_solved: solved.length }),
    });

    setTimeout(() => {
      window.location.href = `/game.html?level=${levelNum}`;
    }, 800);

  } else {
    boxes.forEach(b => {
      b.classList.remove("correct");
      b.classList.add("wrong");
    });
    feedback.textContent = "❌ Try again!";
    feedback.className   = "feedback";

    setTimeout(() => {
      boxes.forEach(b => {
        b.classList.remove("wrong");
        b.value = "";
      });
      feedback.textContent = "";
      boxes[0].focus();
    }, 600);
  }
}