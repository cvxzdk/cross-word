import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import authRouter from "./routes/auth.js";
import progressRouter from "./routes/progress.js";
import levelsRouter from "./routes/levels.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRouter);
app.use("/api/progress", progressRouter);
app.use("/api/level", levelsRouter);

// Serve built client in production
app.use(express.static(join(__dirname, "../dist")));
app.get("*", (req, res) => {
  if (!req.path.startsWith("/api")) res.sendFile(join(__dirname, "../dist/index.html"));
});

app.listen(PORT, () => console.log(`🧩 Crucigramas server running on http://localhost:${PORT}`));
