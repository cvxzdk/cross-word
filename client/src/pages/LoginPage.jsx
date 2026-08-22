import { useState } from "react";
import { Puzzle, LogIn, User, Lock } from "lucide-react";
import s from "./Auth.module.css";

export function LoginPage({ onLogin, onRegister }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (r.ok) onLogin({ username: d.username });
      else setError(d.error || "Login failed");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s["auth-page"]}>
      <div className={s["auth-panel"]}>
        <div className={s["auth-box"]}>
          <div className={s["auth-brand"]}>
            <span className={s["auth-brand-icon"]}>
              <Puzzle size={22} />
            </span>
            <span className={s["auth-brand-name"]}>Crucigramas</span>
          </div>

          <h1 className={s["auth-title"]}>Welcome back</h1>
          <p className={s["auth-sub"]}>Sign in to continue your puzzle journey</p>

          {error && <div className={s["auth-error"]} role="alert">{error}</div>}

          <form onSubmit={submit} className={s["auth-form"]}>
            <div className={s["auth-fields"]}>
              <div className={s["auth-field"]}>
                <label className="label">Username</label>
                <div className={s.inputWrap}>
                  <User size={16} className={s.inputIcon} />
                  <input
                    className={`input ${s.inputWithIcon}`}
                    placeholder="Your username"
                    value={form.username}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, username: e.target.value }))
                    }
                    autoComplete="username"
                    autoCapitalize="off"
                    required
                  />
                </div>
              </div>
              <div className={s["auth-field"]}>
                <label className="label">Password</label>
                <div className={s.inputWrap}>
                  <Lock size={16} className={s.inputIcon} />
                  <input
                    className={`input ${s.inputWithIcon}`}
                    type="password"
                    placeholder="Your password"
                    value={form.password}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, password: e.target.value }))
                    }
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>
            </div>
            <button
              className={`btn btn-primary ${s["auth-submit"]}`}
              disabled={loading}

            >
              {loading ? "Signing in\u2026" : <>Sign in <LogIn size={16} /></>}
            </button>
          </form>

          <p className={s["auth-footer"]}>
            No account?{" "}
            <button onClick={onRegister} className={s["auth-link-btn"]}>
              Create one
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
