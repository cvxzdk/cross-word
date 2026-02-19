async function init() {
  const me = await fetch("/api/auth/me").then(r => r.json());
  if (me.error) return window.location.href = "/";

  document.getElementById("welcomeMsg").textContent = `Welcome, ${me.username}!`;

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  });

  const levels = await fetch("/api/progress").then(r => r.json());
  if (!Array.isArray(levels)) return window.location.href = "/";

  const grid = document.getElementById("levelsGrid");

  levels.forEach(lvl => {
    const card = document.createElement("div");
    card.className = `level-card ${lvl.unlocked ? "unlocked" : "locked"}`;

    card.innerHTML = `
      <div class="level-number">Level ${lvl.level}</div>
      <div class="stars">${renderStars(lvl.stars)}</div>
      <div class="level-info">${lvl.words_solved}/${lvl.total_words} words</div>
      ${!lvl.unlocked ? '<div class="lock">🔒</div>' : ""}
    `;

    if (lvl.unlocked) {
      card.addEventListener("click", () => {
        window.location.href = `/game.html?level=${lvl.level}`;
      });
    }

    grid.appendChild(card);
  });
}

function renderStars(count) {
  return [1, 2, 3].map(n => `
    <svg width="30" height="30" viewBox="0 0 24 24" style="margin:0 2px">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill="${count >= n ? "#FFD700" : "#ccc"}" stroke="#FFD700" stroke-width="1"/>
    </svg>
  `).join("");
}

init();