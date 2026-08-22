import { Router } from "express";
import { getSession } from "./auth.js";
import { getLevelData, getAllLevelsMeta } from "../../client/src/levels/index.js";

const router = Router();

router.get("/:num", (req, res) => {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not authenticated" });
  const data = getLevelData(parseInt(req.params.num));
  if (!data) return res.status(404).json({ error: "Level not found" });
  res.json(data);
});

export default router;
