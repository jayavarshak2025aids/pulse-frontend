import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity, Bell, BriefcaseBusiness, CheckSquare, ChevronLeft, ChevronRight,
  LayoutDashboard, LogOut, Menu, MessageCircle, Settings, Users, X
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { SocketProvider, useSocket } from "../context/SocketContext.jsx";
import api from "../api.js";

const links = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/tasks", label: "My tasks", icon: CheckSquare },
  { to: "/chat", label: "Messages", icon: MessageCircle },
  { to: "/users", label: "People", icon: Users, admin: true },
  { to: "/profile", label: "My profile", icon: Settings }
];

export default function AppLayout() {
  return <SocketProvider><WorkspaceLayout /></SocketProvider>;
}

function WorkspaceLayout() {
  const { user, logout } = useAuth();
  const socket = useSocket();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();

  async function loadNotifications() {
    try {
      const { data } = await api.get("/notifications");
      setNotifications(data.notifications);
      setUnread(data.unread);
    } catch (error) {
      window.console.error("Could not load notifications:", error.message);
    }
  }

  useEffect(() => { loadNotifications(); }, []);
  useEffect(() => {
    if (!socket) return undefined;
    const onNotification = () => loadNotifications();
    socket.on("notification", onNotification);
    return () => socket.off("notification", onNotification);
  }, [socket]);

  async function openNotification(notification) {
    try {
      if (!notification.readAt) {
        await api.patch(`/notifications/${notification._id}/read`);
        loadNotifications();
      }
      setNotificationsOpen(false);
      if (notification.task) navigate("/tasks");
    } catch (error) { window.alert(error.message); }
  }

  async function markAllRead() {
    try { await api.patch("/notifications/read-all"); loadNotifications(); }
    catch (error) { window.alert(error.message); }
  }

  async function signOut() {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {open && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><BriefcaseBusiness size={19} /></div>
          {!collapsed && <span className="brand-name">pulseworks<span>•</span></span>}
          <button className="icon-btn mobile-close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="workspace-picker">
          <div className="workspace-avatar">P</div>
          {!collapsed && <div className="workspace-copy"><strong>Pulseworks Studio</strong><small>Workspace</small></div>}
          {!collapsed && <ChevronRight className="workspace-chevron" size={16} />}
        </div>
        <p className="nav-caption">{collapsed ? "MENU" : "WORKSPACE"}</p>
        <nav className="main-nav">
          {links.filter((item) => !item.admin || user?.role === "admin").map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setOpen(false)} title={collapsed ? label : undefined}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        {!collapsed && <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Activity size={17} /></div>
            <strong>Work in sync</strong>
            <p>Keep your team aligned and moving forward.</p>
            <span className="upgrade-pill">AI workspace</span>
          </div>
          <button className="nav-link" onClick={signOut}><LogOut size={18} /><span>Sign out</span></button>
        </div>}
        <button className="collapse-btn" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <button className="icon-btn menu-toggle" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>Team hub</strong></div>
          <div className="topbar-right">
            <div className="online-indicator"><i /> Team online</div>
            <div className="notification-wrap">
              <button className="icon-btn notification-btn" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={18} />{unread > 0 && <i />}</button>
              {notificationsOpen && <div className="notification-popover"><div className="notification-heading"><strong>Notifications {unread > 0 && <span>{unread}</span>}</strong><button onClick={markAllRead} disabled={!unread}>Mark all read</button></div><div className="notification-items">{notifications.map((item) => <button key={item._id} className={`notification-item ${item.readAt ? "" : "unread"}`} onClick={() => openNotification(item)}><span className="notification-dot" /><span><strong>{item.actor?.name || "Pulseworks"}</strong><small>{item.message}</small><time>{new Date(item.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time></span></button>)}{notifications.length === 0 && <p className="notification-empty">You’re all caught up.</p>}</div></div>}
            </div>
            <div className="topbar-divider" />
            <button className="profile-trigger" onClick={() => navigate("/profile")}>
              <span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
              <span className="profile-trigger-copy"><strong>{user?.name}</strong><small>{user?.role === "admin" ? "Administrator" : "Team member"}</small></span>
              <ChevronRight size={15} />
            </button>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
