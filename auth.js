import db from "./db.js";

export function getSession(req) {
  const cookie = req.headers.get("cookie") || "";
  const match  = cookie.match(/session=([^;]+)/);
  const id     = match?.[1];
  if (!id) return null;
  return db.query("SELECT * FROM sessions WHERE id = ?").get(id) ?? null;
}

export async function handleAuth(req, pathname) {

  if (pathname === "/api/auth/register" && req.method === "POST") {
    const { username, password, email = "" } = await req.json();
    if (!username || !password) return json({ error: "Username and password required" }, 400);
    try {
      const hash = await Bun.password.hash(password);
      db.run("INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)", [username, hash, email]);
      return json({ message: "User created" }, 201);
    } catch {
      return json({ error: "Username already exists" }, 400);
    }
  }

  if (pathname === "/api/auth/login" && req.method === "POST") {
    const { username, password } = await req.json();
    if (!username || !password) return json({ error: "Username and password required" }, 400);
    const user = db.query("SELECT * FROM users WHERE username = ?").get(username);
    if (!user || !(await Bun.password.verify(password, user.password_hash)))
      return json({ error: "Invalid credentials" }, 401);

    // Streak logic
    const today     = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    let newStreak   = 1;
    if (user.last_active === today)      newStreak = user.streak || 1;
    else if (user.last_active === yesterday) newStreak = (user.streak || 0) + 1;
    db.run("UPDATE users SET streak = ?, last_active = ? WHERE id = ?", [newStreak, today, user.id]);

    const sid = crypto.randomUUID();
    db.run("INSERT INTO sessions (id, user_id, username) VALUES (?, ?, ?)", [sid, user.id, user.username]);

    return new Response(JSON.stringify({ message: "Login successful" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        // 30-day persistent session
        "Set-Cookie": `session=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000`,
      },
    });
  }

  if (pathname === "/api/auth/logout" && req.method === "POST") {
    const cookie = req.headers.get("cookie") || "";
    const match  = cookie.match(/session=([^;]+)/);
    if (match) db.run("DELETE FROM sessions WHERE id = ?", [match[1]]);
    return new Response(JSON.stringify({ message: "Logged out" }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": "session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
      },
    });
  }

  if (pathname === "/api/auth/me" && req.method === "GET") {
    const session = getSession(req);
    if (!session) return json({ error: "Not authenticated" }, 401);
    const user = db.query("SELECT streak FROM users WHERE id = ?").get(session.user_id);
    return json({ id: session.user_id, username: session.username, streak: user?.streak ?? 0 });
  }

  if (pathname === "/api/auth/profile" && req.method === "GET") {
    const session = getSession(req);
    if (!session) return json({ error: "Not authenticated" }, 401);
    const user = db.query(
      "SELECT id, username, email, created_at, streak FROM users WHERE id = ?"
    ).get(session.user_id);
    if (!user) return json({ error: "User not found" }, 404);
    return json(user);
  }

  return null;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}