import { useState, useEffect } from "react";
import { LoginPage }     from "./pages/LoginPage.jsx";
import { RegisterPage }  from "./pages/RegisterPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { GamePage }      from "./pages/GamePage.jsx";
import { SolvePage }     from "./pages/SolvePage.jsx";
import { ProfilePage }   from "./pages/ProfilePage.jsx";
import { LeaderboardPage } from "./pages/LeaderboardPage.jsx";

export default function App() {
  const [page, setPage]   = useState("login");
  const [user, setUser]   = useState(null);
  const [pageData, setPageData] = useState({});

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then(r => r.json())
      .then(d => { if (!d.error) { setUser(d); setPage("dashboard"); } })
      .catch(() => {});
  }, []);

  const nav = (to, data = {}) => { setPageData(data); setPage(to); };

  if (page === "login")       return <LoginPage    onLogin={u => { setUser(u); nav("dashboard"); }} onRegister={() => nav("register")} />;
  if (page === "register")    return <RegisterPage onRegistered={() => nav("login")} onBack={() => nav("login")} />;
  if (page === "dashboard")   return <DashboardPage user={user} nav={nav} onLogout={() => { setUser(null); nav("login"); }} />;
  if (page === "game")        return <GamePage  level={pageData.level} isDaily={pageData.isDaily} nav={nav} />;
  if (page === "solve")       return <SolvePage nav={nav} />;
  if (page === "profile")     return <ProfilePage user={user} nav={nav} />;
  if (page === "leaderboard") return <LeaderboardPage user={user} nav={nav} />;
  return null;
}
