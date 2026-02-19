import db from "./db.js";

export const sessions = new Map();

export function getSession(req) {
  const cookie = req.headers.get("cookie") || "";
  const match = cookie.match(/session=([^;]+)/);
  const id = match?.[1];
  return id ? sessions.get(id) : null;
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
    const sid = crypto.randomUUID();
    sessions.set(sid, { userId: user.id, username: user.username });
    return new Response(JSON.stringify({ message: "Login successful", user: { id: user.id, username: user.username } }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `session=${sid}; HttpOnly; SameSite=Lax; Path=/`,
      },
    });
  }

  if (pathname === "/api/auth/logout" && req.method === "POST") {
    const cookie = req.headers.get("cookie") || "";
    const match = cookie.match(/session=([^;]+)/);
    if (match) sessions.delete(match[1]);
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
    return json({ id: session.userId, username: session.username });
  }

  return null;
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}