async function init() {
  const me = await fetch("/api/auth/me").then(r => r.json());
  if (me.error) return window.location.href = "/";

  document.getElementById("welcomeMsg").textContent = me.username;
  document.getElementById("avatarInitial").textContent = me.username[0].toUpperCase();

  // Streak badge
  if (me.streak >= 2) {
    const badge = document.getElementById("streakBadge");
    badge.textContent = `🔥 ${me.streak} day streak`;
    badge.style.display = "";
  }

  document.getElementById("profileBtn").addEventListener("click", () => window.location.href = "/profile.html");
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  });
  document.getElementById("leaderboardBtn").addEventListener("click", () => window.location.href = "/leaderboard.html");

  // Daily puzzle
  const daily = await fetch("/api/daily").then(r => r.json());
  renderDailyCard(daily, me.username);

  // Levels
  const levels = await fetch("/api/progress").then(r => r.json());
  if (!Array.isArray(levels)) return window.location.href = "/";

  const grid = document.getElementById("levelsGrid");
  levels.forEach(lvl => {
    const card    = document.createElement("div");
    const allDone = lvl.stars === 3;
    card.className = `level-card glass ${lvl.unlocked ? "unlocked" : "locked"}`;
    card.innerHTML = `
      ${allDone ? '<span class="completed-badge">✓ Done</span>' : ""}
      ${!lvl.unlocked ? '<span class="lock">🔒</span>' : ""}
      <div class="level-number">Level</div>
      <div class="level-big">${lvl.level}</div>
      <div class="stars">${renderStars(lvl.stars)}</div>
      <div class="level-info">${lvl.words_solved}/${lvl.total_words} words</div>
    `;
    if (lvl.unlocked)
      card.addEventListener("click", () => window.location.href = `/game.html?level=${lvl.level}`);
    grid.appendChild(card);
  });
}

function renderDailyCard(daily, username) {
  const section = document.getElementById("dailySection");
  const card    = document.getElementById("dailyCard");
  section.style.display = "";

  const today     = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const done      = daily.completed;
  const progress  = `${daily.words_solved} / ${daily.total_words} words`;

  card.innerHTML = `
    <div class="daily-info">
      <div class="daily-title">📅 Daily Puzzle — Level ${daily.levelNum}</div>
      <div class="daily-date">${today}</div>
      <div class="daily-prog">${done ? "✓ Completed!" : progress}</div>
    </div>
    <button class="daily-play-btn ${done ? "done" : ""}" id="dailyPlayBtn">
      ${done ? "✓ Done" : "Play →"}
    </button>
  `;

  if (!done) {
    document.getElementById("dailyPlayBtn").addEventListener("click", () => {
      sessionStorage.setItem("isDaily", "1");
      window.location.href = `/game.html?level=${daily.levelNum}`;
    });
  }
}

function renderStars(count) {
  return [1, 2, 3].map(n => `
    <svg viewBox="0 0 24 24" fill="${n <= count ? "#a78bfa" : "none"}" stroke="${n <= count ? "#a78bfa" : "rgba(255,255,255,0.2)"}">
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke-width="1.5"/>
    </svg>`).join("");
}

function showAchievementToast(achievements) {
  if (!achievements?.length) return;
  const defs    = achievements; // keys only — need labels
  const toast   = document.getElementById("achievementToast");
  const icon    = document.getElementById("toastIcon");
  const name    = document.getElementById("toastName");

  // Show one at a time
  let i = 0;
  const showNext = () => {
    if (i >= achievements.length) return;
    // Fetch full info from ACHIEVEMENTS constant — we just have keys here
    const key = achievements[i++];
    icon.textContent = "🏆";
    name.textContent = key.replace(/_/g, " ");
    toast.style.display = "flex";
    setTimeout(() => { toast.style.display = "none"; showNext(); }, 3000);
  };
  showNext();
}

init();