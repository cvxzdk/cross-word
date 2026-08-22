import { useState } from "react";
import { Puzzle, UserPlus } from "lucide-react";
import s from "./Auth.module.css";

export function RegisterPage({ onRegistered, onBack }) {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (r.ok) onRegistered();
      else setError(d.error || "Registration failed");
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

          <h1 className={s["auth-title"]}>Create account</h1>
          <p className={s["auth-sub"]}>Join and start solving today</p>

          {error && <div className={s["auth-error"]} role="alert">{error}</div>}

          <form onSubmit={submit} className={s["auth-form"]}>
            <div className={s["auth-fields"]}>
              <div className={s["auth-field"]}>
                <label className="label">Username</label>
                <input
                  className="input"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, username: e.target.value }))
                  }
                  autoComplete="username"
                  autoCapitalize="off"
                  required
                />
              </div>
              <div className={s["auth-field"]}>
                <label className="label">
                  Email <span className={s["auth-optional"]}>(optional)</span>
                </label>
                <input
                  className="input"
                  type="email"
                  placeholder="you@email.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, email: e.target.value }))
                  }
                  autoComplete="email"
                />
              </div>
            </div>
            <div className={s["auth-field"]}>
              <label className="label">Password</label>
              <input
                className="input"
                type="password"
                placeholder="Choose a password"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
                autoComplete="new-password"
                required
              />
            </div>
            <button
              className={`btn btn-primary ${s["auth-submit"]}`}
              disabled={loading}

            >
              {loading ? "Creating account\u2026" : <>Create account <UserPlus size={16} /></>}
            </button>
          </form>

          <p className={s["auth-footer"]}>
            Already have an account?{" "}
            <button onClick={onBack} className={s["auth-link-btn"]}>
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
