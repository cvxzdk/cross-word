import { useEffect, useState, useCallback, useRef } from "react";
import { ArrowLeft, Calendar, Sparkles, Star } from "lucide-react";
import s from "./Game.module.css";

function getWordCells(w) {
  return Array.from({ length: w.word.length }, (_, i) => ({
    r: w.direction === "down" ? w.row + i : w.row,
    c: w.direction === "across" ? w.col + i : w.col,
  }));
}

export function GamePage({ level: levelNum, isDaily, nav }) {
  const [crossword, setCrossword] = useState(null);
  const [solved, setSolved] = useState([]);
  const [tooltip, setTooltip] = useState(null);
  const [highlighted, setHighlighted] = useState([]);
  const [done, setDone] = useState(false);
  const [stars, setStars] = useState(0);
  const [error, setError] = useState(null);

  const timerRef = useRef(null);
  const storageKey = `solved_${levelNum}`;
  const hintsKey = `hints_${levelNum}`;

  useEffect(() => {
    fetch(`/api/level/${levelNum}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          nav("dashboard");
          return;
        }
        setCrossword(data);
        const saved = JSON.parse(sessionStorage.getItem(storageKey) || "[]");
        setSolved(saved);
      })
      .catch(() => setError("Failed to load level."));
  }, [levelNum, nav, storageKey]);

  useEffect(() => {
    if (!crossword || solved.length === 0) return;
    if (solved.length === crossword.words.length) finishLevel();
  }, [solved, crossword]);

  useEffect(() => {
    const hide = () => setTooltip(null);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      window.removeEventListener("scroll", hide);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const finishLevel = async () => {
    const hints = parseInt(sessionStorage.getItem(hintsKey) || "0");
    try {
      const r = await fetch(`/api/progress/${levelNum}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          words_solved: solved.length,
          solved_indices: solved,
          hints_used: hints,
        }),
      });
      const d = await r.json();
      if (isDaily) {
        await fetch("/api/progress/daily/save", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            words_solved: solved.length,
            total_words: crossword.words.length,
            completed: true,
          }),
        });
      }
      setStars(d.stars ?? 3);
    } catch {
      setStars(3);
    }
    setDone(true);
  };

  const getSolvedWordAt = (r, c) => {
    if (!crossword) return null;
    return (
      crossword.words.find(
        (w, idx) =>
          solved.includes(idx) &&
          getWordCells(w).some((cell) => cell.r === r && cell.c === c),
      ) ?? null
    );
  };

  const handleCellClick = useCallback(
    (w, idx) => {
      if (solved.includes(idx)) {
        setTooltip({ word: w.word, clue: w.clue, loading: true });
        if (timerRef.current) clearTimeout(timerRef.current);
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${w.word}`)
          .then(r => r.json())
          .then(d => {
            const def = d?.[0]?.meanings?.[0]?.definitions?.[0]?.definition;
            setTooltip({ word: w.word, clue: w.clue, definition: def || null, loading: false });
          })
          .catch(() => setTooltip({ word: w.word, clue: w.clue, loading: false }));
        timerRef.current = setTimeout(() => setTooltip(null), 4000);
        return;
      }
      sessionStorage.setItem(
        "solveWord",
        JSON.stringify({ ...w, idx, levelNum }),
      );
      nav("solve");
    },
    [solved, levelNum, nav],
  );

  if (error) {
    return (
      <div className={s.loading}>
        <span>{error}</span>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => nav("dashboard")}
        >
          <ArrowLeft size={16} /> Back
        </button>
      </div>
    );
  }

  if (!crossword) {
    return (
      <div className={s.loading}>
        <div className={s.loadingDot} />
        <div className={s.loadingDot} />
        <div className={s.loadingDot} />
      </div>
    );
  }

  const grid = crossword.grid;
  const progress = solved.length / crossword.words.length;

  return (
    <div className={s.page}>
      <header className={s.header}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => nav("dashboard")}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <h2 className={s.title}>
          {isDaily && <Calendar size={16} />} {isDaily ? "Daily · " : ""}Level {levelNum}
        </h2>
        <span className="badge badge-accent">
          {solved.length}/{crossword.words.length}
        </span>
      </header>

      <div className={s.progressBar}>
        <div
          className={s.progressFill}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className={s.gridWrap}>
        <div className={s.grid}>
          {grid.map((row, r) => (
            <div key={r} className={s.row}>
              {row.map((cell, c) => {
                if (cell === ".") return <div key={c} className={s.empty} />;
                const sw = getSolvedWordAt(r, c);
                const isHl = highlighted.some((h) => h.r === r && h.c === c);
                const isSolved = !!sw;
                return (
                  <div
                    key={c}
                    className={[
                      s.cell,
                      isSolved ? s.cellSolved : s.cellActive,
                      isHl
                        ? isSolved
                          ? s.cellSolvedHighlight
                          : s.cellHighlight
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => {
                      const w = crossword.words.find((w) =>
                        getWordCells(w).some((h) => h.r === r && h.c === c),
                      );
                      if (w) handleCellClick(w, crossword.words.indexOf(w));
                    }}
                    onMouseEnter={() => {
                      const w = crossword.words.find((w) =>
                        getWordCells(w).some((h) => h.r === r && h.c === c),
                      );
                      if (w) setHighlighted(getWordCells(w));
                    }}
                    onMouseLeave={() => setHighlighted([])}
                  >
                    {isSolved ? cell : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {tooltip && (
        <div className={s.tooltip}>
          <p className={s.tooltipClue}>{tooltip.clue}</p>
          <p className={s.tooltipWord}>{tooltip.word}</p>
          {tooltip.loading && <p className={s.tooltipDef}>Loading definition...</p>}
          {tooltip.definition && <p className={s.tooltipDef}>{tooltip.definition}</p>}
        </div>
      )}

      {done && (
        <div
          className={s.modalOverlay}
          onClick={(e) => e.target === e.currentTarget && nav("dashboard")}
        >
          <div className={s.modal}>
            <div className={s.modalEmoji}>
              {isDaily ? <Calendar size={36} /> : <Sparkles size={36} />}
            </div>
            <h2 className={s.modalTitle}>
              {isDaily ? "Daily complete!" : "Level complete!"}
            </h2>
            <div className={s.modalStars}>
              {Array.from({ length: stars }, (_, i) => <Star key={i} size={24} fill="var(--accent)" stroke="var(--accent)" />)}
              {Array.from({ length: 3 - stars }, (_, i) => <Star key={`e-${i}`} size={24} fill="none" stroke="var(--border-md)" style={{ opacity: 0.2 }} />)}
            </div>
            <p className={s.modalMsg}>
              {stars === 3
                ? "Perfect — no hints used!"
                : stars === 2
                  ? "Great job!"
                  : "Good effort!"}
            </p>
            <div className={s.modalBtns}>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  sessionStorage.removeItem(storageKey);
                  sessionStorage.removeItem(hintsKey);
                  window.location.reload();
                }}
              >
                Replay
              </button>
              <button
                className="btn btn-primary"
                onClick={() => nav("dashboard")}
              >
                Back to levels
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
