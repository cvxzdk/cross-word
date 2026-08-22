import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowLeft, Lightbulb, Check, X } from "lucide-react";
import s from "./Solve.module.css";

const MAX_HINTS = 3;

export function SolvePage({ nav }) {
  const raw = sessionStorage.getItem("solveWord");
  const data = raw ? JSON.parse(raw) : null;

  useEffect(() => {
    if (!data) nav("dashboard");
  }, []);
  if (!data) return null;

  const { word, clue, idx, levelNum, direction = "" } = data;
  const solvedKey = `solved_${levelNum}`;
  const hintsKey = `hints_${levelNum}`;

  const getSolved = () => JSON.parse(sessionStorage.getItem(solvedKey) || "[]");
  const getHints = () => parseInt(sessionStorage.getItem(hintsKey) || "0");

  const alreadySolved = getSolved().includes(idx);

  const [values, setValues] = useState(() =>
    Array.from({ length: word.length }, (_, i) =>
      alreadySolved ? word[i] : "",
    ),
  );
  const [hintRevealed, setHintRevealed] = useState(() =>
    new Array(word.length).fill(false),
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(getHints);
  const [feedback, setFeedback] = useState(alreadySolved ? "already" : "");

  const inputRef = useRef(null);

  useEffect(() => {
    if (!alreadySolved) {
      const t = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, []);

  const saveProgress = useCallback(
    (solvedList, hintsCount) => {
      fetch(`/api/progress/${levelNum}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          words_solved: solvedList.length,
          solved_indices: solvedList,
          hints_used: hintsCount,
        }),
      }).catch(() => {});
    },
    [levelNum],
  );

  const checkAnswer = useCallback(
    (vals) => {
      if (vals.join("") === word) {
        setFeedback("correct");
        const solved = getSolved();
        if (!solved.includes(idx)) {
          solved.push(idx);
          sessionStorage.setItem(solvedKey, JSON.stringify(solved));
        }
        saveProgress(solved, getHints());
        setTimeout(() => nav("game", { level: levelNum }), 700);
      } else {
        setFeedback("wrong");
        setTimeout(() => {
          setValues((v) => v.map((c, i) => (hintRevealed[i] ? c : "")));
          setFeedback("");
          setCurrentIdx(0);
          inputRef.current?.focus();
        }, 550);
      }
    },
    [word, idx, solvedKey, hintRevealed, nav, levelNum, saveProgress],
  );

  const handleKey = (e) => {
    if (alreadySolved) return;
    if (e.key === "Backspace") {
      e.preventDefault();
      setValues((v) => {
        const n = [...v];
        if (n[currentIdx]) {
          n[currentIdx] = "";
          return n;
        }
        if (currentIdx > 0) {
          n[currentIdx - 1] = "";
          setCurrentIdx((i) => i - 1);
        }
        return n;
      });
      setFeedback("");
      return;
    }
    if (e.key === "ArrowLeft" && currentIdx > 0) setCurrentIdx((i) => i - 1);
    if (e.key === "ArrowRight" && currentIdx < word.length - 1)
      setCurrentIdx((i) => i + 1);
    if (e.key === "Enter" && values.every((v) => v)) checkAnswer(values);
  };

  const handleInput = (e) => {
    if (alreadySolved) return;
    const val = e.target.value
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(-1);
    e.target.value = "";
    if (!val) return;
    const newVals = [...values];
    newVals[currentIdx] = val;
    setValues(newVals);
    const nextIdx = currentIdx < word.length - 1 ? currentIdx + 1 : currentIdx;
    setCurrentIdx(nextIdx);
    if (newVals.every((v) => v)) checkAnswer(newVals);
  };

  const useHint = () => {
    if (hintsUsed >= MAX_HINTS || alreadySolved) return;
    const target = values.findIndex((v, i) => !v && !hintRevealed[i]);
    if (target === -1) return;

    const newVals = [...values];
    newVals[target] = word[target];
    const newHints = [...hintRevealed];
    newHints[target] = true;
    const newCount = hintsUsed + 1;

    setValues(newVals);
    setHintRevealed(newHints);
    setHintsUsed(newCount);
    sessionStorage.setItem(hintsKey, String(newCount));

    const next = newVals.findIndex((v, i) => !v);
    setCurrentIdx(next >= 0 ? next : target);

    if (newVals.every((v) => v)) checkAnswer(newVals);
    else inputRef.current?.focus();
  };

  const boxClick = (i) => {
    if (!alreadySolved) {
      setCurrentIdx(i);
      inputRef.current?.focus();
    }
  };

  return (
    <div className={s.page}>
      <div className={s.topBar}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => nav("game", { level: levelNum })}
        >
          <ArrowLeft size={16} /> Back to grid
        </button>
      </div>

      <div
        className={s.card}
        onClick={() => !alreadySolved && inputRef.current?.focus()}
      >
        <p className={s.clueLabel}>Clue</p>
        <p className={s.clue}>{clue}</p>

        {direction && (
          <div className={s.wordMeta}>
            <span className={s.wordMetaDir}>{direction}</span>
            <span className={s.wordMetaLen}>{word.length} letters</span>
          </div>
        )}

        <div className={s.boxes}>
          {values.map((v, i) => (
            <div
              key={i}
              className={[
                s.box,
                !alreadySolved && i === currentIdx ? s.boxCurrent : "",
                feedback === "correct" || alreadySolved ? s.boxCorrect : "",
                feedback === "wrong" ? s.boxWrong : "",
                hintRevealed[i] ? s.boxHint : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => boxClick(i)}
            >
              {v}
            </div>
          ))}
        </div>

        <input
          ref={inputRef}
          className={s.hiddenInput}
          onKeyDown={handleKey}
          onInput={handleInput}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          inputMode="text"
          readOnly={alreadySolved}
        />

        <div className={s.feedback} role="alert">
          {feedback === "correct" && (
            <span className={s.feedbackCorrect}><Check size={16} /> Correct!</span>
          )}
          {feedback === "wrong" && (
            <span className={s.feedbackWrong}><X size={16} /> Try again</span>
          )}
          {feedback === "already" && (
            <span className={s.feedbackCorrect}><Check size={16} /> Already solved</span>
          )}
        </div>

        <div className={s.hintRow}>
          <button
            className={s.hintBtn}
            disabled={hintsUsed >= MAX_HINTS || alreadySolved}
            onClick={useHint}
            aria-label={`Hint (${MAX_HINTS - hintsUsed} left)`}
          >
            <Lightbulb size={16} /> Hint{" "}
            <span className={s.hintCount}>({MAX_HINTS - hintsUsed} left)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
