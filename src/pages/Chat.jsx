import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Users } from "lucide-react";
import api from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function Chat() {
  const { user } = useAuth();
  const socket = useSocket();
  const [people, setPeople] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [online, setOnline] = useState(new Set());
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const selectedRef = useRef(null);
  useEffect(() => { selectedRef.current = selected; }, [selected]);

  useEffect(() => {
    api.get("/chat/users").then(({ data }) => {
      setPeople(data.users);
      setSelected(data.users[0] || null);
    }).catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    if (!socket) return undefined;
    const onlineHandler = (person) => setOnline((previous) => new Set(previous).add(person.id));
    const offlineHandler = (person) => setOnline((previous) => { const next = new Set(previous); next.delete(person.id); return next; });
    const messageHandler = (message) => {
      const otherId = message.sender._id === user.id ? message.recipient._id : message.sender._id;
      const activeId = selectedRef.current?._id || selectedRef.current?.id;
      if (otherId === activeId) setMessages((previous) => [...previous, message]);
    };
    socket.on("presence:online", onlineHandler);
    socket.on("presence:offline", offlineHandler);
    socket.on("chat:message", messageHandler);
    return () => {
      socket.off("presence:online", onlineHandler);
      socket.off("presence:offline", offlineHandler);
      socket.off("chat:message", messageHandler);
    };
  }, [socket, user.id]);

  useEffect(() => {
    if (!selected) return;
    const id = selected._id || selected.id;
    api.get(`/chat/${id}`).then(({ data }) => setMessages(data.messages)).catch((requestError) => setError(requestError.message));
  }, [selected]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function send(event) {
    event.preventDefault();
    if (!draft.trim() || !selected) return;
    try {
      await api.post("/chat", { recipientId: selected._id || selected.id, body: draft.trim() });
      setDraft("");
    } catch (requestError) { setError(requestError.message); }
  }

  return <div className="chat-page"><div className="page-heading"><div><div className="date-kicker">BETTER WORK, TOGETHER</div><h1>Messages</h1><p>Keep the conversation moving with your team.</p></div><span className="people-count"><Users size={16} /> {people.length} teammates</span></div>
    {error && <div className="inline-error">{error}</div>}
    <section className="panel chat-panel"><aside className="chat-people"><div className="chat-people-heading"><span>TEAM</span><span>{people.length}</span></div>{people.map((person) => <button key={person._id} className={`chat-person ${selected?._id === person._id ? "selected" : ""}`} onClick={() => setSelected(person)}><span className="avatar avatar-small">{person.name.slice(0, 1)}</span><span><strong>{person.name}</strong><small>{person.role === "admin" ? "Administrator" : "Team member"}</small></span><i className={online.has(person._id) ? "person-online" : ""} /></button>)}</aside>
      <div className="conversation"><div className="conversation-header">{selected ? <><span className="avatar avatar-small">{selected.name.slice(0, 1)}</span><div><strong>{selected.name}</strong><small><i className={online.has(selected._id) ? "person-online" : ""} />{online.has(selected._id) ? "Online now" : "Team member"}</small></div></> : <span>Choose a teammate to start chatting</span>}</div>
        <div className="message-list">{!selected && <div className="chat-empty"><MessageCircle size={25} /><strong>Your team, one message away</strong><span>Choose someone from the list to start a conversation.</span></div>}{selected && messages.length === 0 && <div className="chat-empty"><MessageCircle size={25} /><strong>Say hello to {selected.name.split(" ")[0]}</strong><span>Start a new conversation with your teammate.</span></div>}
          {messages.map((message) => <div key={message._id} className={`message-bubble ${message.sender._id === user.id ? "mine" : ""}`}><p>{message.body}</p><small>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></div>)}<div ref={bottomRef} />
        </div>
        <form className="message-composer" onSubmit={send}><input value={draft} onChange={(event) => setDraft(event.target.value)} disabled={!selected} placeholder={selected ? `Message ${selected.name}…` : "Select a teammate to message"} maxLength="2000" /><button className="send-button" disabled={!selected || !draft.trim()} aria-label="Send message"><Send size={17} /></button></form>
      </div>
    </section>
  </div>;
}
