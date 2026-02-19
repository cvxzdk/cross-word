import { handleAuth } from "./auth.js";
import { handleProgress } from "./progress.js";
import { getLevelData } from "./levels/index.js";
import { join } from "path";

import { resolve } from "path";
const PUBLIC = resolve(".");

const MIME = {
  ".html": "text/html",
  ".css":  "text/css",
  ".js":   "application/javascript",
  ".ico":  "image/x-icon",
  ".png":  "image/png",
};

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url      = new URL(req.url);
    const pathname = url.pathname;

    if (pathname.startsWith("/api/auth"))     return await handleAuth(req, pathname);
    if (pathname.startsWith("/api/progress")) return await handleProgress(req, pathname);

    const levelMatch = pathname.match(/^\/api\/level\/(\d+)$/);
    if (levelMatch) {
      const data = getLevelData(parseInt(levelMatch[1]));
      if (!data) return new Response("Not found", { status: 404 });
      return new Response(JSON.stringify(data), {
        headers: { "Content-Type": "application/json" },
      });
    }

    let filePath = pathname === "/" ? "/index.html" : pathname;
    const fullPath = join(PUBLIC, filePath);
    const file = Bun.file(fullPath);

    if (await file.exists()) {
      const ext = filePath.substring(filePath.lastIndexOf("."));
      return new Response(file, {
        headers: { "Content-Type": MIME[ext] ?? "application/octet-stream" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

console.log("Crucigramas running at http://localhost:3000");