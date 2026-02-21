import { handleAuth, getSession } from "./auth.js";
import { handleProgress } from "./progress.js";
import { getLevelData } from "./levels/index.js";
import { join, resolve } from "path";

const PUBLIC = resolve(".");
const MIME   = {
  ".html": "text/html",
  ".css":  "text/css",
  ".js":   "application/javascript",
  ".ico":  "image/x-icon",
  ".png":  "image/png",
};

const args     = process.argv.slice(2);
const useHost  = args.includes("--host");
const hostname = useHost ? "0.0.0.0" : "localhost";
const port     = 3000;

Bun.serve({
  port,
  hostname,
  async fetch(req) {
    const url      = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.startsWith("/api/auth"))     return await handleAuth(req, pathname);
    if (pathname.startsWith("/api/progress")) return await handleProgress(req, pathname);
    if (pathname === "/api/achievements")     return await handleProgress(req, pathname);
    if (pathname === "/api/leaderboard")      return await handleProgress(req, pathname);
    if (pathname === "/api/daily")            return await handleProgress(req, pathname);

    const levelMatch = pathname.match(/^\/api\/level\/(\d+)$/);
    if (levelMatch) {
      const session = getSession(req);
      if (!session) return new Response(JSON.stringify({ error: "Not authenticated" }), {
        status: 401, headers: { "Content-Type": "application/json" },
      });
      const data = getLevelData(parseInt(levelMatch[1]));
      if (!data) return new Response("Not found", { status: 404 });
      return new Response(JSON.stringify(data), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const filePath = pathname === "/" ? "/index.html" : pathname;
    const file     = Bun.file(join(PUBLIC, filePath));
    if (await file.exists()) {
      const ext = filePath.substring(filePath.lastIndexOf("."));
      return new Response(file, {
        headers: { "Content-Type": MIME[ext] ?? "application/octet-stream" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

// Show the right URL depending on mode
if (useHost) {
  const { networkInterfaces } = await import("os");
  const nets = networkInterfaces();
  let localIP = "localhost";
  for (const ifaces of Object.values(nets)) {
    for (const iface of ifaces) {
      if (iface.family === "IPv4" && !iface.internal) {
        localIP = iface.address;
        break;
      }
    }
  }
  console.log(`Crucigramas running at:`);
  console.log(`  Local:   http://localhost:${port}`);
  console.log(`  Network: http://${localIP}:${port}`);
} else {
  console.log(`Crucigramas running at http://localhost:${port}`);
}