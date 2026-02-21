async function init() {
  const [me, rows] = await Promise.all([
    fetch("/api/auth/me").then(r => r.json()),
    fetch("/api/leaderboard").then(r => r.json()),
  ]);
  if (me.error) return window.location.href = "/";
  if (!Array.isArray(rows)) return;

  const list = document.getElementById("lbList");

  if (!rows.length) {
    list.innerHTML = `<p style="text-align:center;color:var(--text-muted);padding:40px">No players yet. Be the first!</p>`;
    return;
  }

  rows.forEach((row, i) => {
    const rank    = i + 1;
    const isMe    = row.username === me.username;
    const rankMap = { 1: ["🥇", "gold"], 2: ["🥈", "silver"], 3: ["🥉", "bronze"] };
    const [rankIcon, rankClass] = rankMap[rank] ?? [rank, "num"];

    const el = document.createElement("div");
    el.className = `lb-row ${rank <= 3 ? `top${rank}` : ""} ${isMe ? "me" : ""}`;
    el.innerHTML = `
      <div class="lb-rank ${rankClass}">${rankIcon}</div>
      <div class="lb-avatar">${row.username[0].toUpperCase()}</div>
      <div class="lb-name">
        ${row.username}
        ${isMe ? '<span class="lb-you">YOU</span>' : ""}
      </div>
      <div class="lb-stats">
        <div class="lb-stat">
          <span class="lb-stat-val">${row.total_stars}</span>
          <span class="lb-stat-lbl">Stars</span>
        </div>
        <div class="lb-stat">
          <span class="lb-stat-val">${row.levels_completed}</span>
          <span class="lb-stat-lbl">Levels</span>
        </div>
        <div class="lb-stat">
          <span class="lb-stat-val">${row.total_words}</span>
          <span class="lb-stat-lbl">Words</span>
        </div>
        ${row.streak >= 2 ? `<div class="lb-streak">🔥${row.streak}</div>` : ""}
      </div>
    `;
    list.appendChild(el);
  });
}

init();