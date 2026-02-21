import db from "./db.js";
import { getSession, json } from "./auth.js";
import { getLevelData, getAllLevelsMeta } from "./levels/index.js";

export const ACHIEVEMENTS = [
  { key: "first_word",  label: "First Steps",    icon: "🐣", desc: "Solve your first word"         },
  { key: "first_level", label: "Level Up",        icon: "🎯", desc: "Complete your first level"     },
  { key: "perfect",     label: "Perfectionist",   icon: "⭐", desc: "Get 3 stars on any level"      },
  { key: "words_25",    label: "Word Collector",  icon: "📚", desc: "Solve 25 words total"          },
  { key: "words_50",    label: "Word Master",     icon: "🧠", desc: "Solve 50 words total"          },
  { key: "words_100",   label: "Lexicon",         icon: "📖", desc: "Solve 100 words total"         },
  { key: "streak_3",    label: "On Fire",         icon: "🔥", desc: "3 day login streak"            },
  { key: "streak_7",    label: "Unstoppable",     icon: "⚡", desc: "7 day login streak"            },
  { key: "levels_5",    label: "Explorer",        icon: "🗺️", desc: "Complete 5 levels with 3 stars" },
  { key: "no_hints",    label: "Purist",          icon: "🎓", desc: "Finish a level with zero hints" },
  { key: "daily",       label: "Daily Grind",     icon: "📅", desc: "Complete a daily puzzle"       },
];

function awardAchievements(userId) {
  const existing = new Set(
    db.query("SELECT key FROM achievements WHERE user_id = ?").all(userId).map(r => r.key)
  );
  const grant = (key) => {
    if (!existing.has(key)) {
      db.run("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)", [userId, key]);
      existing.add(key);
      return key;
    }
  };

  const totalWords      = db.query("SELECT COALESCE(SUM(words_solved),0) AS t FROM progress WHERE user_id=?").get(userId).t;
  const completedLevels = db.query("SELECT COUNT(*) AS c FROM progress WHERE user_id=? AND stars=3").get(userId).c;
  const user            = db.query("SELECT streak FROM users WHERE id=?").get(userId);
  const streak          = user?.streak ?? 0;

  const unlocked = [];
  if (totalWords >= 1)        { const k = grant("first_word");  if (k) unlocked.push(k); }
  if (completedLevels >= 1)   { const k = grant("first_level"); if (k) unlocked.push(k); }
  if (completedLevels >= 1)   { const k = grant("perfect");     if (k) unlocked.push(k); }
  if (totalWords >= 25)       { const k = grant("words_25");    if (k) unlocked.push(k); }
  if (totalWords >= 50)       { const k = grant("words_50");    if (k) unlocked.push(k); }
  if (totalWords >= 100)      { const k = grant("words_100");   if (k) unlocked.push(k); }
  if (streak >= 3)            { const k = grant("streak_3");    if (k) unlocked.push(k); }
  if (streak >= 7)            { const k = grant("streak_7");    if (k) unlocked.push(k); }
  if (completedLevels >= 5)   { const k = grant("levels_5");    if (k) unlocked.push(k); }
  return unlocked;
}

export async function handleProgress(req, pathname) {
  const session = getSession(req);
  if (!session) return json({ error: "Not authenticated" }, 401);
  const userId = session.user_id;

  // GET all progress
  if (pathname === "/api/progress" && req.method === "GET") {
    const allMeta      = getAllLevelsMeta();
    const userProgress = db.query("SELECT * FROM progress WHERE user_id = ?").all(userId);
    const map          = Object.fromEntries(userProgress.map(p => [p.level, p]));

    return json(allMeta.map(({ level, total_words }) => {
      const p        = map[level];
      const unlocked = level === 1 || (map[level - 1]?.stars >= 1);
      return {
        level,
        total_words,
        words_solved:   p?.words_solved   ?? 0,
        stars:          p?.stars          ?? 0,
        solved_indices: JSON.parse(p?.solved_indices ?? "[]"),
        unlocked,
      };
    }));
  }

  // POST progress for a level
  const progressMatch = pathname.match(/^\/api\/progress\/(\d+)$/);
  if (progressMatch && req.method === "POST") {
    const levelNum  = parseInt(progressMatch[1]);
    const levelData = getLevelData(levelNum);
    if (!levelData) return json({ error: "Level not found" }, 404);

    const { words_solved, solved_indices = [], hints_used = 0 } = await req.json();
    const total = levelData.words.length;

    // Stars: hints cap the maximum at 2
    let stars = words_solved >= total                    ? 3
              : total > 1 && words_solved >= total - 1  ? 2
              : total > 2 && words_solved >= total - 2  ? 1
              : 0;
    if (hints_used > 0 && stars === 3) stars = 2;

    db.run(`
      INSERT INTO progress (user_id, level, words_solved, stars, solved_indices)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id, level) DO UPDATE SET
        words_solved   = MAX(words_solved, excluded.words_solved),
        stars          = MAX(stars, excluded.stars),
        solved_indices = CASE
          WHEN excluded.words_solved >= words_solved THEN excluded.solved_indices
          ELSE solved_indices
        END,
        last_played = CURRENT_TIMESTAMP
    `, [userId, levelNum, words_solved, stars, JSON.stringify(solved_indices)]);

    if (hints_used === 0 && words_solved >= total)
      db.run("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)", [userId, "no_hints"]);

    const newAchievements = awardAchievements(userId);
    return json({ stars, newAchievements });
  }

  // Achievements
  if (pathname === "/api/achievements" && req.method === "GET") {
    const rows       = db.query("SELECT key, unlocked_at FROM achievements WHERE user_id=?").all(userId);
    const unlockedMap = Object.fromEntries(rows.map(r => [r.key, r.unlocked_at]));
    return json(ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked:    !!unlockedMap[a.key],
      unlocked_at: unlockedMap[a.key] ?? null,
    })));
  }

  // Leaderboard
  if (pathname === "/api/leaderboard" && req.method === "GET") {
    const rows = db.query(`
      SELECT
        u.username,
        u.streak,
        COALESCE(SUM(p.stars), 0)        AS total_stars,
        COALESCE(SUM(p.words_solved), 0) AS total_words,
        COALESCE(SUM(CASE WHEN p.stars = 3 THEN 1 ELSE 0 END), 0) AS levels_completed
      FROM users u
      LEFT JOIN progress p ON p.user_id = u.id
      GROUP BY u.id
      ORDER BY total_stars DESC, total_words DESC
      LIMIT 50
    `).all();
    return json(rows);
  }

  // Daily puzzle
  if (pathname === "/api/daily" && req.method === "GET") {
    const today     = new Date().toISOString().split("T")[0];
    const seed      = parseInt(today.replace(/-/g, "")) % 10;
    const levelNum  = (seed % 10) + 1;
    const levelData = getLevelData(levelNum);
    const attempt   = db.query("SELECT * FROM daily_attempts WHERE user_id=? AND date=?").get(userId, today);
    return json({
      date:         today,
      levelNum,
      total_words:  levelData.words.length,
      words_solved: attempt?.words_solved ?? 0,
      completed:    !!attempt?.completed,
    });
  }

  if (pathname === "/api/daily" && req.method === "POST") {
    const today = new Date().toISOString().split("T")[0];
    const { words_solved, total_words, completed } = await req.json();
    db.run(`
      INSERT INTO daily_attempts (user_id, date, words_solved, total_words, completed)
      VALUES (?,?,?,?,?)
      ON CONFLICT(user_id, date) DO UPDATE SET
        words_solved = MAX(words_solved, excluded.words_solved),
        completed    = MAX(completed, excluded.completed)
    `, [userId, today, words_solved, total_words, completed ? 1 : 0]);

    if (completed)
      db.run("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)", [userId, "daily"]);

    const newAchievements = awardAchievements(userId);
    return json({ newAchievements });
  }

  return null;
}