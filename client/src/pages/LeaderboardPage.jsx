import { useEffect, useState } from "react";
import { ArrowLeft, Trophy, Medal, Flame } from "lucide-react";
import s from "./Leaderboard.module.css";

export function LeaderboardPage({ user, nav }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/progress/leaderboard/all", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setRows(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={s.page}>
      <header className={s.header}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => nav("dashboard")}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className={s.title}><Trophy size={20} /> Leaderboard</h1>
      </header>

      <div className={s.content}>
        {loading && <p className={s.empty}>Loading…</p>}
        {!loading && !rows.length && (
          <p className={s.empty}>No players yet. Be the first!</p>
        )}
        {rows.map((row, i) => (
          <div
            key={row.username}
            className={[
              s.row,
              row.username === user?.username ? s.rowMe : "",
              i < 3 ? s[`rowTop${i + 1}`] : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{ animationDelay: `${i * 30}ms` }}
          >
            <span className={s.rank}>
              {i === 0 ? <Medal size={16} color="#f0b840" fill="#f0b840" /> :
               i === 1 ? <Medal size={16} color="#b4b4be" fill="#b4b4be" /> :
               i === 2 ? <Medal size={16} color="#c88250" fill="#c88250" /> :
               <span className={s.rankNum}>{i + 1}</span>}
            </span>

            <div className={s.avatar}>{row.username[0].toUpperCase()}</div>

            <span className={s.name}>
              <span className={s.nameText}>{row.username}</span>
              {row.username === user?.username && (
                <span className={s.youBadge}>YOU</span>
              )}
            </span>

            <div className={s.stats}>
              <div className={s.stat}>
                <span className={s.statVal}>{row.total_stars}</span>
                <span className={s.statLbl}>Stars</span>
              </div>
              <div className={s.stat}>
                <span className={s.statVal}>{row.levels_completed}</span>
                <span className={s.statLbl}>Levels</span>
              </div>
              <div className={s.stat}>
                <span className={s.statVal}>{row.total_words}</span>
                <span className={s.statLbl}>Words</span>
              </div>
              {row.streak >= 2 && (
                <span className={s.streak}><Flame size={14} /> {row.streak}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
