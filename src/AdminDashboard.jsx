
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";

const DASHBOARD_STYLES = "\n        :root {\n            --bg: #f9fafb; --card: #ffffff; --text: #111827; --border: #e5e7eb;\n            --muted: #6b7280; --shadow: 0 2px 8px rgba(0,0,0,0.02); --hover-bg: #f3f4f6;\n            --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --border: #334155;\n            --muted: #94a3b8; --shadow: 0 2px 8px rgba(0,0,0,0.3); --hover-bg: #2d3748;\n        }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; transition: background 0.3s, color 0.3s; }\n        .sidebar { position: fixed; top: 0; left: 0; width: 260px; height: 100%; background: var(--card); border-right: 1px solid var(--border); padding: 1.5rem; overflow-y: auto; z-index: 100; transition: background 0.3s, border 0.3s, transform 0.3s ease; }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; color: var(--text); text-decoration: none; transition: background 0.2s, color 0.2s; font-size: 0.95rem; }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle { margin-top: 0.5rem; width: 100%; display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; background: none; border: none; cursor: pointer; font-size: 0.95rem; color: var(--text); transition: background 0.2s; }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 99; display: none; }\n        .sidebar-overlay.active { display: block; }\n        .main-content { margin-left: 260px; padding: 1.5rem 2rem; min-height: 100vh; transition: background 0.3s; }\n        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 2px solid var(--primary-light); }\n        .topbar .menu-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem; }\n        .notif-wrapper { position: relative; }\n        .notif-wrapper .bell-btn { background: none; border: none; font-size: 1.3rem; color: var(--text); cursor: pointer; padding: 0.4rem; border-radius: 50%; transition: background 0.2s; }\n        .notif-wrapper .bell-btn:hover { background: var(--primary-light); }\n        .notif-badge { position: absolute; top: -4px; right: -4px; background: #ef4444; color: white; font-size: 0.6rem; font-weight: 600; padding: 0.1rem 0.4rem; border-radius: 999px; display: none; }\n        .notif-badge.show { display: inline-block; }\n        .notif-dropdown { position: absolute; right: 0; top: 2.8rem; width: 320px; max-height: 400px; overflow-y: auto; background: var(--card); border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.12); border: 1px solid var(--border); display: none; z-index: 50; }\n        .notif-dropdown.active { display: block; }\n        .notif-item { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); }\n        .notif-item.unread { background: var(--primary-light); border-left: 3px solid var(--primary); }\n        .notif-item .title { font-weight: 600; font-size: 0.9rem; color: var(--text); }\n        .notif-item .msg { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }\n        .notif-item .time { font-size: 0.65rem; color: var(--muted); margin-top: 0.2rem; }\n        .notif-item .mark-read { font-size: 0.65rem; color: var(--primary); cursor: pointer; float: right; }\n        .notif-empty { padding: 1.5rem; text-align: center; color: var(--muted); }\n        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }\n        .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem 1.25rem; box-shadow: var(--shadow); }\n        .stat-card .label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); display: flex; align-items: center; gap: 0.4rem; }\n        .stat-card .label i { color: var(--primary); font-size: 0.8rem; }\n        .stat-card .value { font-size: 1.8rem; font-weight: 700; color: var(--primary); }\n        .stat-card .sub-text { font-size: 0.7rem; color: var(--muted); margin-top: 0.15rem; }\n        .revenue-section { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem 1.5rem; margin-bottom: 1.5rem; box-shadow: var(--shadow); }\n        .revenue-section .section-title { font-weight: 600; font-size: 0.95rem; color: var(--text); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem; }\n        .revenue-section .section-title i { color: var(--primary); }\n        .revenue-breakdown { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; }\n        .revenue-item { padding: 0.85rem 1rem; border-radius: 10px; background: var(--bg); border-left: 3px solid var(--primary); }\n        .revenue-item .rv-label { font-size: 0.7rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; font-weight: 600; }\n        .revenue-item .rv-value { font-size: 1.4rem; font-weight: 700; color: var(--text); margin-top: 0.25rem; }\n        .revenue-item .rv-sub { font-size: 0.7rem; color: var(--muted); margin-top: 0.15rem; }\n        .revenue-item.total { border-left-color: #0f172a; background: var(--primary-light); }\n        .revenue-item.total .rv-value { color: var(--primary-dark); }\n        .top-students-list { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem; box-shadow: var(--shadow); }\n        .top-students-list .section-title { font-weight: 600; font-size: 0.95rem; color: var(--text); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem; }\n        .top-student-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.3rem 0; border-bottom: 1px solid var(--border); }\n        .top-student-item:last-child { border-bottom: none; }\n        .top-student-item .rank { font-weight: 700; color: var(--primary); font-size: 0.8rem; min-width: 28px; }\n        .top-student-item .name { flex: 1; font-size: 0.85rem; color: var(--text); }\n        .top-student-item .attendance-badge { font-size: 0.65rem; font-weight: 600; padding: 0.1rem 0.6rem; border-radius: 999px; }\n        .top-student-item .attendance-badge.high { background: #d1fae5; color: #065f46; }\n        .top-student-item .attendance-badge.medium { background: #fef3c7; color: #92400e; }\n        .top-student-item .attendance-badge.low { background: #fee2e2; color: #991b1b; }\n        .recent-activity-section { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1.25rem; box-shadow: var(--shadow); }\n        .recent-activity-section .section-title { font-weight: 600; font-size: 0.95rem; color: var(--text); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem; }\n        .activity-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.4rem 0; border-bottom: 1px solid var(--border); }\n        .activity-item:last-child { border-bottom: none; }\n        .activity-item .activity-icon { width: 28px; height: 28px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; flex-shrink: 0; }\n        .activity-item .activity-content { flex: 1; }\n        .activity-item .activity-content .activity-text { font-size: 0.85rem; color: var(--text); }\n        .activity-item .activity-content .activity-time { font-size: 0.7rem; color: var(--muted); }\n        .activity-item .activity-status { font-size: 0.65rem; font-weight: 600; padding: 0.1rem 0.5rem; border-radius: 999px; }\n        .activity-item .activity-status.present { background: #d1fae5; color: #065f46; }\n        .activity-item .activity-status.late { background: #fef3c7; color: #92400e; }\n        .activity-item .activity-status.absent { background: #fee2e2; color: #991b1b; }\n        .info-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem 1.5rem; }\n        .info-card .icon { color: var(--primary); margin-right: 0.5rem; }\n        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .notif-dropdown { width: 280px; right: -0.5rem; }\n            .grid-2 { grid-template-columns: 1fr; }\n            .stats-grid { grid-template-columns: 1fr 1fr; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n        .text-primary { color: var(--primary); }\n        .text-muted { color: var(--muted); }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .font-bold { font-weight: 700; }\n        .text-xl { font-size: 1.25rem; }\n        .text-sm { font-size: 0.875rem; }\n        .text-xs { font-size: 0.75rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .mt-4 { margin-top: 1rem; }\n        .gap-2 { gap: 0.5rem; }\n        .gap-3 { gap: 0.75rem; }\n        .w-full { width: 100%; }\n    ";

const NAV_ITEMS = [
  ["dashboard.html", "Dashboard", "fa-home"],
  ["students.html", "Students", "fa-users"],
  ["payments.html", "Payments", "fa-credit-card"],
  ["attendance.html", "Attendance", "fa-clipboard-list"],
  ["analytics.html", "Progress", "fa-chart-bar"],
  ["announcements.html", "Announcements", "fa-bullhorn"],
  ["settings.html", "Settings", "fa-cog"],
  ["flyer.html", "Print Flyer", "fa-print"],
  ["/admin/print-orders.html", "Logbook Print Queue", "fa-print"]
];
const money = (value) => "₦" + Number(value || 0).toLocaleString();
const dateKey = () => new Date().toISOString().split("T")[0];

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("admin");
  const [stats, setStats] = useState({ students: 0, active: 0, attendance: 0, revenue: 0 });
  const [logbook, setLogbook] = useState({ orderRevenue: 0, orderCount: 0, instantRevenue: 0, instantCount: 0 });
  const [topStudents, setTopStudents] = useState([]);
  const [activity, setActivity] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [sessionClosed, setSessionClosed] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });

  const isSuperAdmin = role === "super_admin";
  const unreadCount = useMemo(() => notifications.filter((n) => !n.is_read).length, [notifications]);

  const loadDashboard = useCallback(async (currentUser, currentRole) => {
    if (!currentUser) return;
    setLoading(true);
    setError("");
    const today = dateKey();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const start = startDate.toISOString().split("T")[0];

    try {
      const queries = [
        supabase.from("students").select("*", { count: "exact", head: true }),
        supabase.from("students").select("*", { count: "exact", head: true }).in("payment_status", ["paid", "monthly_active"]),
        supabase.from("attendance").select("*", { count: "exact", head: true }).eq("session_date", today),
        supabase.from("students").select("payment_status"),
        supabase.from("notifications").select("*").eq("user_id", currentUser.id).order("created_at", { ascending: false }),
        supabase.from("attendance").select("*, students(full_name, student_id)").eq("session_date", today).order("check_in_time", { ascending: false }).limit(10),
        supabase.from("email_logs").select("id").eq("session_date", today).eq("recipient_type", "admin").maybeSingle()
      ];
      if (currentRole === "admin") {
        queries.push(supabase.from("students").select("id, full_name, student_id"));
        queries.push(supabase.from("attendance").select("student_id, session_date").gte("session_date", start).lte("session_date", today));
      }
      if (currentRole === "super_admin") {
        queries.push(supabase.from("logbook_orders").select("amount, status, order_type"));
      }
      const results = await Promise.all(queries);
      const [totalResult, activeResult, todayResult, paymentResult, notificationResult, activityResult, sessionResult] = results;
      for (const result of [totalResult, activeResult, todayResult, paymentResult, notificationResult, activityResult]) {
        if (result?.error) throw result.error;
      }

      const paymentRows = paymentResult.data || [];
      const revenue = paymentRows.reduce((sum, item) => {
        if (item.payment_status === "paid") return sum + 20000;
        if (item.payment_status === "monthly_active") return sum + 5000;
        return sum;
      }, 0);
      setStats({
        students: totalResult.count || 0,
        active: activeResult.count || 0,
        attendance: todayResult.count || 0,
        revenue
      });
      setNotifications(notificationResult.data || []);
      setActivity(activityResult.data || []);
      setSessionClosed(Boolean(sessionResult.data));

      if (currentRole === "admin") {
        const students = results[7].data || [];
        const attendanceRows = results[8].data || [];
        const counts = new Map();
        attendanceRows.forEach((row) => counts.set(row.student_id, (counts.get(row.student_id) || 0) + 1));
        const ranked = students.map((student) => ({ ...student, attended: counts.get(student.id) || 0 }))
          .sort((a, b) => b.attended - a.attended).slice(0, 5);
        setTopStudents(ranked);
      } else {
        setTopStudents([]);
      }

      if (currentRole === "super_admin") {
        const orders = results[7].data || [];
        const normal = orders.filter((o) => ["accepted", "processing", "ready", "picked_up"].includes(o.status) && (o.order_type === "normal" || !o.order_type));
        const instant = orders.filter((o) => ["paid_instant", "collected"].includes(o.status));
        setLogbook({
          orderRevenue: normal.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
          orderCount: normal.length,
          instantRevenue: instant.reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
          instantCount: instant.length
        });
      }
    } catch (err) {
      console.error("Dashboard load error:", err);
      setError("Some dashboard information could not be loaded. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    async function initialise() {
      const { data, error: authError } = await supabase.auth.getUser();
      if (authError || !data?.user) {
        window.location.href = "../login.html";
        return;
      }
      const { data: admin, error: roleError } = await supabase.from("admins").select("role").eq("user_id", data.user.id).single();
      if (roleError || !admin) {
        window.location.href = "../login.html";
        return;
      }
      if (!mounted) return;
      setUser(data.user);
      setRole(admin.role || "admin");
      await loadDashboard(data.user, admin.role || "admin");
    }
    initialise();
    return () => { mounted = false; };
  }, [loadDashboard]);

  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem("theme", theme); } catch {}
    return () => document.body.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    const close = (event) => {
      if (!event.target.closest(".notif-wrapper")) setNotificationsOpen(false);
    };
    const resize = () => { if (window.innerWidth > 768) setSidebarOpen(false); };
    document.addEventListener("click", close);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("click", close);
      window.removeEventListener("resize", resize);
    };
  }, []);

  async function markAsRead(id) {
    const { error: updateError } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (!updateError && user) {
      const { data } = await supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setNotifications(data || []);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "../login.html";
  }

  const topStudent = topStudents[0];
  const logbookTotal = logbook.orderRevenue + logbook.instantRevenue;
  const logbookCount = logbook.orderCount + logbook.instantCount;

  return <>
    <style>{DASHBOARD_STYLES}</style>
    <div className={"sidebar-overlay" + (sidebarOpen ? " active" : "")} id="sidebarOverlay" onClick={() => setSidebarOpen(false)} />
    <aside className={"sidebar" + (sidebarOpen ? " open" : "")} id="sidebar">
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        {NAV_ITEMS.map(([href, label, icon]) => <a key={href} href={href} className={label === "Dashboard" ? "active" : ""}><i className={"fas " + icon} /> {label}</a>)}
        {isSuperAdmin && <a href="super-settings.html" id="superSettingsLink"><i className="fas fa-crown" /> Super Admin</a>}
      </nav>
      <button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}><i className={"fas " + (theme === "dark" ? "fa-sun" : "fa-moon")} /> {theme === "dark" ? "Light Mode" : "Dark Mode"}</button>
      <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="flex-center">
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle sidebar"><i className="fas fa-bars" /></button>
          <h1 className="text-xl font-bold" style={{ margin: 0 }}>Dashboard</h1>
        </div>
        <div className="flex-center gap-2 flex-wrap">
          <div className="notif-wrapper">
            <button className="bell-btn" id="notificationBell" aria-label="Notifications" onClick={(event) => { event.stopPropagation(); setNotificationsOpen(!notificationsOpen); }}><i className="fas fa-bell" /></button>
            {unreadCount > 0 && <span className="notif-badge show" id="unreadBadge">{unreadCount}</span>}
            <div className={"notif-dropdown" + (notificationsOpen ? " active" : "")} id="notificationDropdown">
              {notifications.length ? notifications.map((n) => <div className={"notif-item" + (!n.is_read ? " unread" : "")} key={n.id}>
                {!n.is_read && <button className="mark-read" onClick={() => markAsRead(n.id)}>Mark as read</button>}
                <div className="title">{n.title}</div><div className="msg">{n.message}</div>
                <div className="time">{new Date(n.created_at).toLocaleString()}</div>
              </div>) : <div className="notif-empty">No notifications</div>}
            </div>
          </div>
          <button onClick={() => user && loadDashboard(user, role)} className="text-sm text-muted" style={{ background: "none", border: "none", cursor: "pointer" }} aria-label="Refresh dashboard"><i className={"fas " + (loading ? "fa-spinner fa-spin" : "fa-sync")} /></button>
        </div>
      </header>

      <section className="mb-4">
        <p className="text-lg font-semibold">Welcome back, <span className="text-primary" id="adminName">{user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Admin"}</span></p>
        <p className="text-sm text-muted" id="adminRole">{isSuperAdmin ? "Super Admin" : "Admin"}</p>
      </section>

      {error && <p role="alert" className="text-sm" style={{ color: "#dc2626" }}>{error}</p>}
      <section className="stats-grid" id="statsContainer">
        <div className="stat-card"><div className="label"><i className="fas fa-users" /> Total Students</div><div className="value" id="totalStudents">{stats.students}</div><div className="sub-text">Registered students</div></div>
        <div className="stat-card"><div className="label"><i className="fas fa-credit-card" /> Active Payments</div><div className="value" id="activePayments">{stats.active}</div><div className="sub-text">Paid / Monthly Active</div></div>
        <div className="stat-card"><div className="label"><i className="fas fa-clipboard-check" /> Today's Attendance</div><div className="value" id="todayAttendance">{stats.attendance}</div><div className="sub-text">Checked in today</div></div>
        {isSuperAdmin ? <div className="stat-card" id="revenueCard"><div className="label"><i className="fas fa-coins" /> Tutorial Revenue</div><div className="value" id="totalRevenue">{money(stats.revenue)}</div><div className="sub-text">Total tutorial collected</div></div>
        : <div className="stat-card" id="topStudentCard"><div className="label"><i className="fas fa-trophy" /> Best Student</div><div className="value" id="topStudentName" style={{ fontSize: "1.2rem" }}>{topStudent?.full_name || "—"}</div><div className="sub-text" id="topStudentAttendance">Attendance: {topStudent?.attended || 0} days</div></div>}
      </section>

      {isSuperAdmin && <section className="revenue-section" id="logbookRevenueSection">
        <div className="section-title"><i className="fas fa-book" /> Logbook Revenue</div>
        <div className="revenue-breakdown">
          <div className="revenue-item"><div className="rv-label">Orders (48hr)</div><div className="rv-value" id="orderRevenue">{money(logbook.orderRevenue)}</div><div className="rv-sub" id="orderCount">{logbook.orderCount} orders</div></div>
          <div className="revenue-item"><div className="rv-label">Instant Sales</div><div className="rv-value" id="instantRevenue">{money(logbook.instantRevenue)}</div><div className="rv-sub" id="instantCount">{logbook.instantCount} sales</div></div>
          <div className="revenue-item total"><div className="rv-label">Total Logbook</div><div className="rv-value" id="totalLogbookRevenue">{money(logbookTotal)}</div><div className="rv-sub" id="totalLogbookCount">{logbookCount} total</div></div>
        </div>
      </section>}

      <section className="grid-2">
        {!isSuperAdmin && <div className="top-students-list" id="topStudentListCard">
          <div className="section-title"><i className="fas fa-trophy text-primary" /> Top Students</div>
          <div id="topStudentsList">{topStudents.length ? topStudents.map((student, index) => <div className="top-student-item" key={student.id}><span className="rank">#{index + 1}</span><span className="name">{student.full_name || "Unknown"}</span><span className={"attendance-badge " + (student.attended < 3 ? "low" : student.attended < 6 ? "medium" : "high")}>{student.attended} days</span></div>) : <p className="text-sm text-muted">{loading ? "Loading top students..." : "No attendance records yet this month."}</p>}</div>
        </div>}
        <div className="recent-activity-section">
          <div className="section-title"><i className="fas fa-clock text-primary" /> Recent Activity</div>
          <div id="recentActivityList">{activity.length ? activity.map((record) => {
            const status = record.status || "present";
            const statusClass = status === "late" ? "late" : status === "absent" ? "absent" : "present";
            const statusText = status === "late" ? "Late" : status === "absent" ? "Absent" : "Present";
            return <div className="activity-item" key={record.id}><div className="activity-icon"><i className="fas fa-user-check" /></div><div className="activity-content"><div className="activity-text">{record.students?.full_name || "Unknown"} checked in</div><div className="activity-time">{record.check_in_time || "—"}</div></div><span className={"activity-status " + statusClass}>{statusText}</span></div>;
          }) : <p className="text-sm text-muted">{loading ? "Loading recent activity..." : "No check-ins today yet."}</p>}</div>
        </div>
      </section>

      <section className="grid-2 mt-4">
        <div className="info-card"><p className="text-sm text-muted"><i className="fas fa-info-circle icon" /> {sessionClosed === null ? "Loading session status..." : sessionClosed ? "Today's session has been closed." : "Session is open today."}</p></div>
        <div className="info-card"><p className="text-sm text-muted"><i className="fas fa-bell icon" /> You have <span id="adminNotifCount">{unreadCount}</span> unread notifications.</p></div>
      </section>
    </main>
  </>;
}
