import { useEffect, useState, useMemo, useRef } from "react";
import s from "./Dashboard.module.css";
import { Puzzle, Grid3x3, Trophy, User, LogOut, Lock, Check, Star, Calendar, CheckCircle, Flame, ArrowRight, Repeat, Bell, X, ChevronRight } from "lucide-react";

export function DashboardPage({ user, nav, onLogout }) {
  const [levels, setLevels] = useState([]);
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [activePage, setActivePage] = useState("levels");
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    fetch("/api/progress", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setLevels(Array.isArray(d) ? d : []));
    fetch("/api/progress/daily/today", { credentials: "include" })
      .then((r) => r.json())
      .then(setDaily);
    fetch("/api/progress/weekly/this", { credentials: "include" })
      .then((r) => r.json())
      .then(setWeekly);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    onLogout();
  };

  const initials = user?.username?.[0]?.toUpperCase() ?? "?";

  const notifications = useMemo(() => {
    const list = [];
    if (daily && !daily.completed) {
      list.push({ id: "daily", icon: Calendar, text: "Daily puzzle ready!", sub: `Level ${daily.levelNum}`, action: () => setActivePage("daily") });
    }
    if (weekly && !weekly.completed) {
      list.push({ id: "weekly", icon: Repeat, text: "Weekly puzzle ready!", sub: `Level ${weekly.levelNum}`, action: () => setActivePage("weekly") });
    }
    const newlyUnlocked = levels.filter(l => l.unlocked && l.words_solved === 0 && l.stars === 0);
    newlyUnlocked.forEach(l => {
      list.push({ id: `unlock-${l.level}`, icon: Lock, text: `Level ${l.level} unlocked!`, sub: "New challenge available", action: () => { setActivePage("levels"); } });
    });
    return list;
  }, [daily, weekly, levels]);

  const navItems = [
    { key: "levels", label: "Levels", icon: Grid3x3 },
    { key: "daily", label: "Daily", icon: Calendar },
    { key: "weekly", label: "Weekly", icon: Repeat },
  ];

  const goGame = (levelNum, isDaily, isWeekly) => {
    nav("game", { level: levelNum, isDaily: !!isDaily, isWeekly: !!isWeekly });
  };

  return (
    <div className={s.layout}>
      {/* ── Desktop Sidebar ── */}
      <aside className={s.sidebar}>
        <div className={s.sidebarTop}>
          <div className={s.logo}>
            <span className={s["logo-icon"]}><Puzzle size={20} /></span>
            <span>Crucigramas</span>
          </div>
          <nav className={s.nav}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  className={`${s.navItem} ${activePage === item.key ? s.navActive : ""}`}
                  onClick={() => setActivePage(item.key)}
                >
                  <span className={s.navIcon}><Icon size={15} /></span> {item.label}
                </button>
              );
            })}
            <div className={s.navDivider} />
            <button className={s.navItem} onClick={() => nav("leaderboard")}>
              <span className={s.navIcon}><Trophy size={15} /></span> Leaderboard
            </button>
            <button className={s.navItem} onClick={() => nav("profile")}>
              <span className={s.navIcon}><User size={15} /></span> Profile
            </button>
          </nav>
        </div>
        <div>
          <button className={s.userBtn} onClick={() => nav("profile")}>
            <div className={s.avatar}>{initials}</div>
            <div className={s.userInfo}>
              <span className={s.userName}>{user?.username}</span>
              {user?.streak >= 2 && (
                <span className={s.streakBadge}>
                  <Flame size={14} /> {user.streak} day streak
                </span>
              )}
            </div>
          </button>
          <button className={`btn btn-ghost ${s.signOutBtn}`} onClick={logout} aria-label="Sign out">
            Sign out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className={s.main}>
        <div className={s.topBar}>
          <div>
            <h1 className={s.pageTitle}>
              {activePage === "levels" && "All Levels"}
              {activePage === "daily" && "Daily Puzzle"}
              {activePage === "weekly" && "Weekly Puzzle"}
            </h1>
            <p className={s.pageSub}>
              {activePage === "levels" && "Pick a level or try a challenge"}
              {activePage === "daily" && "Complete today's puzzle before midnight"}
              {activePage === "weekly" && "Conquer this week's challenge"}
            </p>
          </div>
          <div className={s.topBarRight}>
            {user?.streak >= 2 && (
              <span className="badge badge-yellow">
                <Flame size={14} /> {user.streak} day streak
              </span>
            )}
            <div className={s.notifWrap} ref={notifRef}>
              <button className={s.notifBtn} onClick={() => setNotifOpen((v) => !v)} aria-label="Notifications" aria-expanded={notifOpen}>
                <Bell size={18} />
                {notifications.length > 0 && <span className={s.notifBadge}>{notifications.length}</span>}
              </button>
              {notifOpen && (
                <div className={s.notifDropdown}>
                  <div className={s.notifHeader}>
                    <span>Notifications</span>
                    <button className={s.notifClose} onClick={() => setNotifOpen(false)}><X size={14} /></button>
                  </div>
                  {notifications.length === 0 ? (
                    <div className={s.notifEmpty}>All clear!</div>
                  ) : (
                    notifications.map((n) => {
                      const NIcon = n.icon;
                      return (
                        <button key={n.id} className={s.notifItem} onClick={() => { n.action(); setNotifOpen(false); }}>
                          <span className={s.notifItemIcon}><NIcon size={16} /></span>
                          <div>
                            <p className={s.notifItemText}>{n.text}</p>
                            {n.sub && <p className={s.notifItemSub}>{n.sub}</p>}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Levels view ── */}
        {activePage === "levels" && (
          <>
            <div className={s.puzzleRow}>
              {daily && (
                <section className={s.puzzleSection}>
                  <p className="section-heading">Daily Puzzle</p>
                  <div className={s.puzzleCard}>
                    <div className={s.puzzleCardTop}>
                      <span className="badge badge-accent">
                        <Calendar size={14} /> Today · Level {daily.levelNum}
                      </span>
                      <h3 className={s.puzzleTitle}>Daily Challenge</h3>
                      <p className={s.puzzleMeta}>
                        {daily.completed ? (
                          <><CheckCircle size={14} /> Completed!</>
                        ) : (
                          `${daily.words_solved} / ${daily.total_words} words`
                        )}
                      </p>
                    </div>
                    <button
                      className={`btn ${daily.completed ? s.puzzleDone : "btn-primary btn-lg"}`}
                      disabled={daily.completed}
                      onClick={() => goGame(daily.levelNum, true, false)}
                    >
                      {daily.completed ? <><Check size={14} /> Done</> : <>Play now <ArrowRight size={14} /></>}
                    </button>
                  </div>
                </section>
              )}
              {weekly && (
                <section className={s.puzzleSection}>
                  <p className="section-heading">Weekly Puzzle</p>
                  <div className={s.puzzleCard}>
                    <div className={s.puzzleCardTop}>
                      <span className="badge badge-accent">
                        <Repeat size={14} /> Week · Level {weekly.levelNum}
                      </span>
                      <h3 className={s.puzzleTitle}>Weekly Challenge</h3>
                      <p className={s.puzzleMeta}>
                        {weekly.completed ? (
                          <><CheckCircle size={14} /> Completed!</>
                        ) : (
                          `${weekly.words_solved} / ${weekly.total_words} words`
                        )}
                      </p>
                    </div>
                    <button
                      className={`btn ${weekly.completed ? s.puzzleDone : "btn-primary btn-lg"}`}
                      disabled={weekly.completed}
                      onClick={() => goGame(weekly.levelNum, false, true)}
                    >
                      {weekly.completed ? <><Check size={14} /> Done</> : <>Play now <ArrowRight size={14} /></>}
                    </button>
                  </div>
                </section>
              )}
            </div>

            <section className={s.section}>
              <p className="section-heading">All Levels</p>
              <div className={s.grid}>
                {levels.map((lvl) => (
                  <button
                    key={lvl.level}
                    className={`${s.levelCard} ${lvl.unlocked ? s.levelUnlocked : s.levelLocked}`}
                    onClick={() =>
                      lvl.unlocked && goGame(lvl.level, false, false)
                    }
                    disabled={!lvl.unlocked}
                    aria-label={`Level ${lvl.level}`}
                  >
                    {lvl.stars === 3 && <span className={s.completedBadge}><Check size={9} /></span>}
                    {!lvl.unlocked && <span className={s.lockIcon}><Lock size={12} /></span>}
                    <span className={s.levelNum}>Level</span>
                    <span className={s.levelBig}>{lvl.level}</span>
                    <div className={s.stars}>
                      {[1, 2, 3].map((n) => (
                        <Star key={n} size={14} fill={n <= lvl.stars ? "var(--accent)" : "none"} stroke={n <= lvl.stars ? "var(--accent)" : "var(--border-md)"} />
                      ))}
                    </div>
                    <span className={s.levelWords}>
                      {lvl.words_solved}/{lvl.total_words}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ── Daily view ── */}
        {activePage === "daily" && daily && (
          <section className={s.section}>
            <div className={s.challengeCard}>
              <div className={s.challengeTop}>
                <span className="badge badge-accent">
                  <Calendar size={14} /> Today · Level {daily.levelNum}
                </span>
                <h2 className={s.challengeTitle}>Daily Challenge</h2>
                <p className={s.challengeDesc}>
                  A fresh puzzle every day. Complete it to earn bonus stars and keep your streak alive!
                </p>
              </div>
              <div className={s.challengeMeta}>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{daily.words_solved}</span>
                  <span className={s.challengeStatLbl}>Solved</span>
                </div>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{daily.total_words}</span>
                  <span className={s.challengeStatLbl}>Total</span>
                </div>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{Math.round((daily.words_solved / daily.total_words) * 100)}%</span>
                  <span className={s.challengeStatLbl}>Progress</span>
                </div>
              </div>
              <button
                className={`btn btn-primary btn-lg ${s.challengeBtn}`}
                disabled={daily.completed}
                onClick={() => goGame(daily.levelNum, true, false)}
              >
                {daily.completed ? <><CheckCircle size={18} /> Completed</> : <>Start daily puzzle <ChevronRight size={18} /></>}
              </button>
            </div>
          </section>
        )}

        {/* ── Weekly view ── */}
        {activePage === "weekly" && weekly && (
          <section className={s.section}>
            <div className={s.challengeCard}>
              <div className={s.challengeTop}>
                <span className="badge badge-accent">
                  <Repeat size={14} /> Week · Level {weekly.levelNum}
                </span>
                <h2 className={s.challengeTitle}>Weekly Challenge</h2>
                <p className={s.challengeDesc}>
                  A bigger puzzle for the week. More words, more stars, more bragging rights!
                </p>
              </div>
              <div className={s.challengeMeta}>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{weekly.words_solved}</span>
                  <span className={s.challengeStatLbl}>Solved</span>
                </div>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{weekly.total_words}</span>
                  <span className={s.challengeStatLbl}>Total</span>
                </div>
                <div className={s.challengeStat}>
                  <span className={s.challengeStatVal}>{Math.round((weekly.words_solved / weekly.total_words) * 100)}%</span>
                  <span className={s.challengeStatLbl}>Progress</span>
                </div>
              </div>
              <button
                className={`btn btn-primary btn-lg ${s.challengeBtn}`}
                disabled={weekly.completed}
                onClick={() => goGame(weekly.levelNum, false, true)}
              >
                {weekly.completed ? <><CheckCircle size={18} /> Completed</> : <>Start weekly puzzle <ChevronRight size={18} /></>}
              </button>
            </div>
          </section>
        )}
      </main>

      {/* ── Mobile Bottom Nav ── */}
      <nav className={s.mobileNav}>
        <div className={s.mobileNavInner}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={`${s.mobileNavBtn} ${activePage === item.key ? s.mobileNavBtnActive : ""}`}
                onClick={() => setActivePage(item.key)}
              >
                <span className={s.mobileNavIcon}><Icon size={15} /></span>
                {item.label}
              </button>
            );
          })}
          <button className={s.mobileNavBtn} onClick={() => nav("leaderboard")}>
            <span className={s.mobileNavIcon}><Trophy size={15} /></span>
            Ranks
          </button>
          <button className={s.mobileNavBtn} onClick={logout}>
            <span className={s.mobileNavIcon}><LogOut size={20} /></span>
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
}
