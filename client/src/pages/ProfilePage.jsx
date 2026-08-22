import { useEffect, useState } from "react";
import { ArrowLeft, Lock, Star, Egg, Target, BookOpen, Brain, Book, Flame, Zap, Map, GraduationCap, Calendar, Trophy, Percent, CheckCircle } from "lucide-react";
import s from "./Profile.module.css";

const ICON_MAP = {
  egg: Egg,
  target: Target,
  star: Star,
  "book-open": BookOpen,
  brain: Brain,
  book: Book,
  flame: Flame,
  zap: Zap,
  map: Map,
  "graduation-cap": GraduationCap,
  calendar: Calendar,
};

export function ProfilePage({ user, nav }) {
  const [profile, setProfile] = useState(null);
  const [levels, setLevels] = useState([]);
  const [achievements, setAchievements] = useState([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/profile", { credentials: "include" }).then((r) =>
        r.json(),
      ),
      fetch("/api/progress", { credentials: "include" }).then((r) => r.json()),
      fetch("/api/progress/achievements/all", { credentials: "include" }).then(
        (r) => r.json(),
      ),
    ]).then(([p, l, a]) => {
      setProfile(p);
      setLevels(Array.isArray(l) ? l : []);
      setAchievements(Array.isArray(a) ? a : []);
    });
  }, []);

  if (!profile) return <div className={s.loading}>Loading…</div>;

  const totalStars = levels.reduce((acc, l) => acc + (l.stars ?? 0), 0);
  const completed = levels.filter((l) => l.stars === 3).length;
  const totalWords = levels.reduce((acc, l) => acc + (l.words_solved ?? 0), 0);
  const maxStars = levels.length * 3;
  const overallPct = maxStars > 0 ? Math.round((totalStars / maxStars) * 100) : 0;
  const initials = profile.username[0].toUpperCase();

  const STATS = [
    { label: "Stars", value: totalStars, icon: Star },
    { label: "Completed", value: completed, icon: CheckCircle },
    { label: "Words", value: totalWords, icon: BookOpen },
    { label: "Streak", value: profile.streak ?? 0, icon: Flame },
    { label: "Progress", value: `${overallPct}%`, icon: Percent },
    { label: "Max Stars", value: maxStars, icon: Trophy },
  ];

  return (
    <div className={s.page}>
      <header className={s.header}>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => nav("dashboard")}
        >
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className={s.title}>Profile</h1>
      </header>

      <div className={s.content}>
        {/* Hero */}
        <div className={s.hero}>
          <div className={s.heroMain}>
            <div className={s.avatar}>{initials}</div>
            <div className={s.heroInfo}>
              <h2 className={s.name}>{profile.username}</h2>
              {profile.created_at && (
                <p className={s.joined}>
                  Member since{" "}
                  {new Date(profile.created_at).toLocaleDateString("en-GB", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              )}
            </div>
          </div>
          <div className={s.statsRow}>
            {STATS.map((st) => {
              const Icon = st.icon;
              return (
                <div key={st.label} className={s.statPill}>
                  <span className={s.statIcon}><Icon size={16} /></span>
                  <span className={s.statVal}>{st.value}</span>
                  <span className={s.statLbl}>{st.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements */}
        {achievements.length > 0 && (
          <section className={s.section}>
            <p className="section-heading">Achievements</p>
            <div className={s.achievGrid}>
              {achievements.map((a) => (
                <div
                  key={a.key}
                  className={`${s.achievCard} ${a.unlocked ? s.achievUnlocked : s.achievLocked}`}
                >
                  <span className={s.achievIcon}>
                  {a.unlocked ? (() => {
                    const Icon = ICON_MAP[a.icon];
                    return Icon ? <Icon size={22} /> : <Star size={22} />;
                  })() : <Lock size={20} />}
                </span>
                  <div>
                    <p className={s.achievLabel}>{a.label}</p>
                    <p className={s.achievDesc}>{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
