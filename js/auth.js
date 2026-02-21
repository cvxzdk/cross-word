if (pathname === "/api/auth/profile" && req.method === "GET") {
  const session = getSession(req);
  if (!session) return json({ error: "Not authenticated" }, 401);
  const user = db.query(
    "SELECT id, username, email, created_at FROM users WHERE id = ?"
  ).get(session.userId);
  if (!user) return json({ error: "User not found" }, 404);
  return json(user);
}