import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API, getUsers, getMessages, sendMessageApi } from "./api";

const formatTime = (d) =>
  new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Chat({ token, username, onLogout }) {
  const [users, setUsers] = useState([]);
  const [online, setOnline] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [unread, setUnread] = useState({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const selectedRef = useRef(null);
  const bottomRef = useRef(null);

  const handleErr = (err) => {
    if (err.status === 401) {
      onLogout();
    } else {
      setError(err.message);
    }
  };

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  // socket connection
  useEffect(() => {
    const socket = io(API);
    socketRef.current = socket;

    socket.on("connect", () => socket.emit("userOnline", username));
    socket.on("onlineUsers", (list) => setOnline(list));
    socket.on("receiveMessage", (msg) => {
      const other = msg.sender === username ? msg.receiver : msg.sender;
      if (selectedRef.current === other) {
        setMessages((prev) =>
          prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
        );
      } else if (msg.sender !== username) {
        setUnread((prev) => ({ ...prev, [msg.sender]: (prev[msg.sender] || 0) + 1 }));
      }
    });

    return () => socket.disconnect();
  }, [username]);

  // users list (refresh every 15s so new registrations show up)
  useEffect(() => {
    const load = () => getUsers(token).then(setUsers).catch(handleErr);
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // load history when a user is selected
  useEffect(() => {
    if (!selected) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    getMessages(token, selected)
      .then((data) => {
        if (!cancelled) setMessages(data);
      })
      .catch(handleErr);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const openChat = (name) => {
    setSelected(name);
    setError("");
    setUnread((prev) => ({ ...prev, [name]: 0 }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || !selected) return;
    setText("");
    try {
      const saved = await sendMessageApi(token, selected, value);
      setMessages((prev) => (prev.some((m) => m._id === saved._id) ? prev : [...prev, saved]));
      socketRef.current?.emit("sendMessage", saved);
    } catch (err) {
      setText(value);
      handleErr(err);
    }
  };

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );
  const isOnline = (name) => online.includes(name);

  return (
    <div className={`chat-layout ${selected ? "has-chat" : ""}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-head">
          <div className="me">
            <div className="avatar">{username[0].toUpperCase()}</div>
            <div>
              <div className="me-name">{username}</div>
              <div className="me-status">● Online</div>
            </div>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>

        <input
          className="search"
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="user-list">
          {filtered.length === 0 && <p className="empty-note">No users found</p>}
          {filtered.map((u) => (
            <button
              key={u._id}
              className={`user-item ${selected === u.username ? "active" : ""}`}
              onClick={() => openChat(u.username)}
            >
              <div className="avatar-wrap">
                <div className="avatar">{u.username[0].toUpperCase()}</div>
                {isOnline(u.username) && <span className="dot" />}
              </div>
              <div className="user-info">
                <div className="user-name">{u.username}</div>
                <div className="user-sub">{isOnline(u.username) ? "online" : "offline"}</div>
              </div>
              {unread[u.username] > 0 && <span className="badge">{unread[u.username]}</span>}
            </button>
          ))}
        </div>
      </aside>

      {/* Chat window */}
      <main className="chat-window">
        {!selected ? (
          <div className="placeholder">
            <div className="placeholder-icon">💬</div>
            <h2>Welcome, {username}!</h2>
            <p>Select a user from the left to start chatting</p>
          </div>
        ) : (
          <>
            <header className="chat-head">
              <button className="back-btn" onClick={() => setSelected(null)}>
                ←
              </button>
              <div className="avatar-wrap">
                <div className="avatar">{selected[0].toUpperCase()}</div>
                {isOnline(selected) && <span className="dot" />}
              </div>
              <div>
                <div className="user-name">{selected}</div>
                <div className="user-sub">{isOnline(selected) ? "online" : "offline"}</div>
              </div>
            </header>

            <div className="messages">
              {messages.length === 0 && <p className="empty-note">No messages yet. Say hi 👋</p>}
              {messages.map((m) => (
                <div key={m._id} className={`msg ${m.sender === username ? "mine" : "theirs"}`}>
                  <div className="bubble">
                    <span>{m.text}</span>
                    <span className="time">{formatTime(m.createdAt)}</span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {error && <div className="error bar-error">{error}</div>}

            <form className="composer" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Type a message..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit" className="send-btn" disabled={!text.trim()}>
                Send ➤
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
