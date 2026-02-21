function renderStars(count) {
  return Array.from({ length: 3 }, (_, i) => `
    <svg viewBox="0 0 24 24" fill="${i < count ? "#a78bfa" : "none"}" stroke="${i < count ? "#a78bfa" : "rgba(255,255,255,0.2)"}">
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke-width="1.5"/>
    </svg>`).join("");
}

async function init() {
  const [me, levels, achievements] = await Promise.all([
    fetch("/api/auth/profile").then(r => r.json()),
    fetch("/api/progress").then(r => r.json()),
    fetch("/api/achievements").then(r => r.json()),
  ]);

  if (me.error) return window.location.href = "/";

  document.getElementById("username").textContent = me.username;
  document.getElementById("avatarInitial").textContent = me.username[0].toUpperCase();
  document.getElementById("streakStat").textContent = me.streak ?? 0;

  if (me.created_at) {
    const d = new Date(me.created_at);
    document.getElementById("joinedDate").textContent =
      `Member since ${d.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
  }

  if (Array.isArray(levels)) {
    const totalStars      = levels.reduce((s, l) => s + (l.stars ?? 0), 0);
    const levelsCompleted = levels.filter(l => l.stars === 3).length;
    const totalWords      = levels.reduce((s, l) => s + (l.words_solved ?? 0), 0);
    const unlocked        = levels.filter(l => l.unlocked).length;

    document.getElementById("totalStars").textContent      = totalStars;
    document.getElementById("levelsCompleted").textContent = levelsCompleted;
    document.getElementById("totalWords").textContent      = totalWords;
    document.getElementById("totalLevels").textContent     = unlocked;

    const list = document.getElementById("levelsList");
    levels.forEach(lvl => {
      const pct = lvl.total_words > 0 ? Math.round((lvl.words_solved / lvl.total_words) * 100) : 0;
      const row = document.createElement("div");
      row.className = "level-row";

      let statusText  = "Not started";
      let statusClass = "";
      if (!lvl.unlocked)       { statusText = "Locked";      statusClass = "locked"; }
      else if (lvl.stars === 3) { statusText = "Complete";   statusClass = "done"; }
      else if (lvl.words_solved > 0) statusText = "In Progress";

      row.innerHTML = `
        <div class="level-row-num">Level ${lvl.level}</div>
        <div class="level-row-bar">
          <div class="level-row-bar-track">
            <div class="level-row-bar-fill" style="width:${lvl.unlocked ? pct : 0}%"></div>
          </div>
          <div class="level-row-words">${lvl.unlocked ? `${lvl.words_solved} / ${lvl.total_words} words` : "—"}</div>
        </div>
        <div class="level-row-stars">${renderStars(lvl.unlocked ? lvl.stars : 0)}</div>
        <div class="level-row-status ${statusClass}">${statusText}</div>
      `;
      list.appendChild(row);
    });
  }

  // Achievements
  if (Array.isArray(achievements)) {
    const grid = document.getElementById("achievementsGrid");
    achievements.forEach(a => {
      const card = document.createElement("div");
      card.className = `achiev-card ${a.unlocked ? "unlocked" : "locked"}`;
      card.innerHTML = `
        <div class="achiev-icon">${a.icon}</div>
        <div class="achiev-info">
          <div class="achiev-label">${a.label}</div>
          <div class="achiev-desc">${a.desc}</div>
          ${a.unlocked && a.unlocked_at ? `<div style="font-size:10px;color:var(--text-muted);margin-top:4px">${new Date(a.unlocked_at).toLocaleDateString()}</div>` : ""}
        </div>
      `;
      grid.appendChild(card);
    });
  }
}

init();