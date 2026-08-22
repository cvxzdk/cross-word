import { Router } from "express";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import db from "../db/database.js";

const router = Router();

export function getSession(req) {
  const sid = req.cookies?.session;
  if (!sid) return null;
  return db.prepare("SELECT * FROM sessions WHERE id = ?").get(sid) ?? null;
}

router.post("/register", async (req, res) => {
  const { username, password, email = "" } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password required" });
  try {
    const hash = await bcrypt.hash(password, 10);
    db.prepare("INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)").run(username, hash, email);
    res.status(201).json({ message: "User created" });
  } catch {
    res.status(400).json({ error: "Username already exists" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: "Username and password required" });
  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: "Invalid credentials" });

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  let newStreak = 1;
  if (user.last_active === today) newStreak = user.streak || 1;
  else if (user.last_active === yesterday) newStreak = (user.streak || 0) + 1;
  db.prepare("UPDATE users SET streak = ?, last_active = ? WHERE id = ?").run(newStreak, today, user.id);

  const sid = uuidv4();
  db.prepare("INSERT INTO sessions (id, user_id, username) VALUES (?, ?, ?)").run(sid, user.id, user.username);
  res.cookie("session", sid, { httpOnly: true, sameSite: "lax", maxAge: 2592000000 });
  res.json({ message: "Login successful", username: user.username });
});

router.post("/logout", (req, res) => {
  const sid = req.cookies?.session;
  if (sid) db.prepare("DELETE FROM sessions WHERE id = ?").run(sid);
  res.clearCookie("session");
  res.json({ message: "Logged out" });
});

router.get("/me", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const user = db.prepare("SELECT streak FROM users WHERE id = ?").get(session.user_id);
  res.json({ id: session.user_id, username: session.username, streak: user?.streak ?? 0 });
});

router.get("/profile", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const user = db.prepare("SELECT id, username, email, created_at, streak FROM users WHERE id = ?").get(session.user_id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

export default router;
