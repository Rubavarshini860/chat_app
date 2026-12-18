import { useState } from "react";
import Auth from "./Auth.jsx";
import Chat from "./Chat.jsx";

function loadSession() {
  try {
    const raw = localStorage.getItem("chat-session");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(loadSession);

  const handleLogin = (data) => {
    const s = { token: data.token, username: data.username };
    localStorage.setItem("chat-session", JSON.stringify(s));
    setSession(s);
  };

  const handleLogout = () => {
    localStorage.removeItem("chat-session");
    setSession(null);
  };

  if (!session) return <Auth onLogin={handleLogin} />;
  return <Chat token={session.token} username={session.username} onLogout={handleLogout} />;
}
