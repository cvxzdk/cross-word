import db from "./db.js";
import { getSession, json } from "./auth.js";
import { getLevelData, getAllLevelsMeta } from "./levels/index.js";

export async function handleProgress(req, pathname) {
  const session = getSession(req);
  if (!session) return json({ error: "Not authenticated" }, 401);
  const userId = session.userId;

  if (pathname === "/api/progress" && req.method === "GET") {
    const allMeta = getAllLevelsMeta();
    const userProgress = db.query("SELECT * FROM progress WHERE user_id = ?").all(userId);
    const progressMap = Object.fromEntries(userProgress.map(p => [p.level, p]));

    const result = allMeta.map(({ level, total_words }) => {
      const prog = progressMap[level];
      const unlocked = level === 1 || (progressMap[level - 1]?.stars >= 1);
      return {
        level,
        total_words,
        words_solved: prog?.words_solved ?? 0,
        stars:        prog?.stars ?? 0,
        unlocked,
      };
    });

    return json(result);
  }

  const progressMatch = pathname.match(/^\/api\/progress\/(\d+)$/);
  if (progressMatch && req.method === "POST") {
    const levelNum = parseInt(progressMatch[1]);
    const levelData = getLevelData(levelNum);
    if (!levelData) return json({ error: "Level not found" }, 404);

    const { words_solved } = await req.json();
    const total = levelData.words.length;

    const stars = words_solved >= total     ? 3
                : words_solved >= total - 1 ? 2
                : words_solved >= total - 2 ? 1
                : 0;

    db.run(`
      INSERT INTO progress (user_id, level, words_solved, stars)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, level) DO UPDATE SET
        words_solved = MAX(words_solved, excluded.words_solved),
        stars        = MAX(stars, excluded.stars),
        last_played  = CURRENT_TIMESTAMP
    `, [userId, levelNum, words_solved, stars]);

    return json({ message: "Progress updated", stars });
  }

  return null;
}