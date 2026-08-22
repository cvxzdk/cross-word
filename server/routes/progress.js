import { Router } from "express";
import db from "../db/database.js";
import { getSession } from "./auth.js";
import { getLevelData, getAllLevelsMeta, generateLevel } from "../../client/src/levels/index.js";

const router = Router();

export const ACHIEVEMENTS = [
  { key: "first_word",  label: "First Steps",   icon: "egg", desc: "Solve your first word" },
  { key: "first_level", label: "Level Up",       icon: "target", desc: "Complete your first level" },
  { key: "perfect",     label: "Perfectionist",  icon: "star", desc: "Get 3 stars on any level" },
  { key: "words_25",    label: "Word Collector", icon: "book-open", desc: "Solve 25 words total" },
  { key: "words_50",    label: "Word Master",    icon: "brain", desc: "Solve 50 words total" },
  { key: "words_100",   label: "Lexicon",        icon: "book", desc: "Solve 100 words total" },
  { key: "streak_3",    label: "On Fire",        icon: "flame", desc: "3 day login streak" },
  { key: "streak_7",    label: "Unstoppable",    icon: "zap", desc: "7 day login streak" },
  { key: "levels_5",    label: "Explorer",       icon: "map", desc: "Complete 5 levels with 3 stars" },
  { key: "no_hints",    label: "Purist",         icon: "graduation-cap", desc: "Finish a level with zero hints" },
  { key: "daily",       label: "Daily Grind",    icon: "calendar", desc: "Complete a daily puzzle" },
];

function awardAchievements(userId) {
  const existing = new Set(db.prepare("SELECT key FROM achievements WHERE user_id = ?").all(userId).map(r => r.key));
  const grant = (key) => {
    if (!existing.has(key)) {
      db.prepare("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)").run(userId, key);
      existing.add(key); return key;
    }
  };
  const { t: totalWords } = db.prepare("SELECT COALESCE(SUM(words_solved),0) AS t FROM progress WHERE user_id=?").get(userId);
  const { c: completedLevels } = db.prepare("SELECT COUNT(*) AS c FROM progress WHERE user_id=? AND stars=3").get(userId);
  const user = db.prepare("SELECT streak FROM users WHERE id=?").get(userId);
  const streak = user?.streak ?? 0;
  const unlocked = [];
  if (totalWords >= 1)      { const k = grant("first_word");  if (k) unlocked.push(k); }
  if (completedLevels >= 1) { const k = grant("first_level"); if (k) unlocked.push(k); }
  if (completedLevels >= 1) { const k = grant("perfect");     if (k) unlocked.push(k); }
  if (totalWords >= 25)     { const k = grant("words_25");    if (k) unlocked.push(k); }
  if (totalWords >= 50)     { const k = grant("words_50");    if (k) unlocked.push(k); }
  if (totalWords >= 100)    { const k = grant("words_100");   if (k) unlocked.push(k); }
  if (streak >= 3)          { const k = grant("streak_3");    if (k) unlocked.push(k); }
  if (streak >= 7)          { const k = grant("streak_7");    if (k) unlocked.push(k); }
  if (completedLevels >= 5) { const k = grant("levels_5");    if (k) unlocked.push(k); }
  return unlocked;
}

router.get("/", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const allMeta = getAllLevelsMeta();
  const userProgress = db.prepare("SELECT * FROM progress WHERE user_id = ?").all(session.user_id);
  const map = Object.fromEntries(userProgress.map(p => [p.level, p]));
  res.json(allMeta.map(({ level, total_words }) => {
    const p = map[level];
    return {
      level, total_words,
      words_solved: p?.words_solved ?? 0,
      stars: p?.stars ?? 0,
      solved_indices: JSON.parse(p?.solved_indices ?? "[]"),
      unlocked: level === 1 || (map[level - 1]?.stars >= 1),
    };
  }));
});

router.post("/:level", async (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const levelNum = parseInt(req.params.level);
  const levelData = getLevelData(levelNum);
  if (!levelData) return res.status(404).json({ error: "Level not found" });
  const { words_solved, solved_indices = [], hints_used = 0 } = req.body;
  const total = levelData.words.length;
  let stars = words_solved >= total ? 3 : total > 1 && words_solved >= total - 1 ? 2 : total > 2 && words_solved >= total - 2 ? 1 : 0;
  if (hints_used > 0 && stars === 3) stars = 2;
  db.prepare(`
    INSERT INTO progress (user_id, level, words_solved, stars, solved_indices)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user_id, level) DO UPDATE SET
      words_solved = MAX(words_solved, excluded.words_solved),
      stars = MAX(stars, excluded.stars),
      solved_indices = CASE WHEN excluded.words_solved >= words_solved THEN excluded.solved_indices ELSE solved_indices END,
      last_played = CURRENT_TIMESTAMP
  `).run(session.user_id, levelNum, words_solved, stars, JSON.stringify(solved_indices));
  if (hints_used === 0 && words_solved >= total)
    db.prepare("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)").run(session.user_id, "no_hints");
  const newAchievements = awardAchievements(session.user_id);
  res.json({ stars, newAchievements });
});

router.get("/achievements/all", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const rows = db.prepare("SELECT key, unlocked_at FROM achievements WHERE user_id=?").all(session.user_id);
  const unlockedMap = Object.fromEntries(rows.map(r => [r.key, r.unlocked_at]));
  res.json(ACHIEVEMENTS.map(a => ({ ...a, unlocked: !!unlockedMap[a.key], unlocked_at: unlockedMap[a.key] ?? null })));
});

router.get("/leaderboard/all", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const rows = db.prepare(`
    SELECT u.username, u.streak,
      COALESCE(SUM(p.stars), 0) AS total_stars,
      COALESCE(SUM(p.words_solved), 0) AS total_words,
      COALESCE(SUM(CASE WHEN p.stars = 3 THEN 1 ELSE 0 END), 0) AS levels_completed
    FROM users u LEFT JOIN progress p ON p.user_id = u.id
    GROUP BY u.id ORDER BY total_stars DESC, total_words DESC LIMIT 50
  `).all();
  res.json(rows);
});

router.get("/daily/today", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const today = new Date().toISOString().split("T")[0];
  const seed = parseInt(today.replace(/-/g, "")) % 15;
  const levelNum = (seed % 15) + 1;
  const levelData = getLevelData(levelNum);
  const attempt = db.prepare("SELECT * FROM daily_attempts WHERE user_id=? AND date=?").get(session.user_id, today);
  res.json({ date: today, levelNum, total_words: levelData.words.length, words_solved: attempt?.words_solved ?? 0, completed: !!attempt?.completed });
});

router.post("/daily/save", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const today = new Date().toISOString().split("T")[0];
  const { words_solved, total_words, completed } = req.body;
  db.prepare(`
    INSERT INTO daily_attempts (user_id, date, words_solved, total_words, completed) VALUES (?,?,?,?,?)
    ON CONFLICT(user_id, date) DO UPDATE SET
      words_solved = MAX(words_solved, excluded.words_solved),
      completed = MAX(completed, excluded.completed)
  `).run(session.user_id, today, words_solved, total_words, completed ? 1 : 0);
  if (completed) db.prepare("INSERT OR IGNORE INTO achievements (user_id, key) VALUES (?,?)").run(session.user_id, "daily");
  const newAchievements = awardAchievements(session.user_id);
  res.json({ newAchievements });
});

router.get("/weekly/this", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const diff = now - startOfYear;
  const oneWeek = 604800000;
  const weekNum = Math.ceil((diff / oneWeek + startOfYear.getDay() + 1) / 7);
  const weeklySeed = now.getFullYear() * 100 + weekNum;

  const levelData = generateLevel(100 + weeklySeed, 14);

  const weeklyLevel = 1000 + weekNum;
  const userProgress = db.prepare("SELECT * FROM progress WHERE user_id = ? AND level = ?").get(session.user_id, weeklyLevel);

  res.json({
    week: weekNum,
    year: now.getFullYear(),
    grid: levelData.grid,
    words: levelData.words,
    words_solved: userProgress?.words_solved ?? 0,
    stars: userProgress?.stars ?? 0,
    completed: (userProgress?.stars ?? 0) >= 3,
    levelNum: weeklyLevel,
  });
});

export default router;
