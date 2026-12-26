
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";

const pageStyles = "\n        /* ===== LIGHT & DARK THEME ===== */\n        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');\n* { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n\n        /* ===== SIDEBAR ===== */\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: background 0.3s, border 0.3s, transform 0.3s ease;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex; align-items: center; gap: 0.75rem;\n            padding: 0.6rem 1rem; border-radius: 10px;\n            color: var(--text); text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex; align-items: center; gap: 0.75rem;\n            padding: 0.6rem 1rem; border-radius: 10px;\n            background: none; border: none; cursor: pointer;\n            font-size: 0.95rem; color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed; inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n\n        /* ===== MAIN ===== */\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex; align-items: center; justify-content: space-between;\n            margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none; border: none; font-size: 1.5rem;\n            color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem;\n        }\n\n        /* ===== NOTIFICATION BELL ===== */\n        .notif-wrapper { position: relative; }\n        .notif-wrapper .bell-btn {\n            background: none; border: none; font-size: 1.3rem;\n            color: var(--text); cursor: pointer; padding: 0.4rem;\n            border-radius: 50%; transition: background 0.2s;\n        }\n        .notif-wrapper .bell-btn:hover { background: var(--primary-light); }\n        .notif-badge {\n            position: absolute; top: -4px; right: -4px;\n            background: #ef4444; color: white; font-size: 0.6rem;\n            font-weight: 600; padding: 0.1rem 0.4rem; border-radius: 999px;\n            display: none;\n        }\n        .notif-badge.show { display: inline-block; }\n        .notif-dropdown {\n            position: absolute; right: 0; top: 2.8rem; width: 320px;\n            max-height: 400px; overflow-y: auto;\n            background: var(--card); border-radius: 12px;\n            box-shadow: 0 12px 40px rgba(0,0,0,0.12);\n            border: 1px solid var(--border); display: none; z-index: 50;\n        }\n        .notif-dropdown.active { display: block; }\n        .notif-item {\n            padding: 0.75rem 1rem; border-bottom: 1px solid var(--border);\n            cursor: default;\n        }\n        .notif-item.unread { background: var(--primary-light); border-left: 3px solid var(--primary); }\n        .notif-item .title { font-weight: 600; font-size: 0.9rem; color: var(--text); }\n        .notif-item .msg { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }\n        .notif-item .time { font-size: 0.65rem; color: var(--muted); margin-top: 0.2rem; }\n        .notif-item .mark-read { font-size: 0.65rem; color: var(--primary); cursor: pointer; float: right; }\n        .notif-empty { padding: 1.5rem; text-align: center; color: var(--muted); }\n\n        /* ===== STATS ===== */\n        .stats-grid {\n            display: grid;\n            grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n            gap: 1rem;\n            margin-bottom: 1.5rem;\n        }\n        .stat-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 14px;\n            padding: 1rem 1.25rem;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s;\n        }\n        .stat-card .label {\n            font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em;\n            color: var(--muted);\n            display: flex;\n            align-items: center;\n            gap: 0.4rem;\n        }\n        .stat-card .label i {\n            color: var(--primary);\n            font-size: 0.8rem;\n        }\n        .stat-card .value {\n            font-size: 1.5rem; font-weight: 700; color: var(--primary);\n        }\n        .stat-card .sub-text {\n            font-size: 0.7rem;\n            color: var(--muted);\n            margin-top: 0.15rem;\n        }\n\n        /* ===== DONUT CHART CARDS ===== */\n        .chart-grid {\n            display: grid;\n            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));\n            gap: 1.25rem;\n        }\n        .donut-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 14px;\n            padding: 1.25rem 1rem;\n            box-shadow: var(--shadow);\n            transition: all 0.3s ease;\n            text-align: center;\n        }\n        .donut-card:hover {\n            transform: translateY(-2px);\n            box-shadow: 0 8px 24px rgba(0,0,0,0.08);\n        }\n        .donut-card .student-name {\n            font-weight: 600;\n            font-size: 0.9rem;\n            color: var(--text);\n            margin-bottom: 0.1rem;\n        }\n        .donut-card .student-id {\n            font-size: 0.7rem;\n            color: var(--muted);\n            margin-bottom: 0.75rem;\n        }\n        .donut-card .donut-container {\n            position: relative;\n            width: 100px;\n            height: 100px;\n            margin: 0 auto 0.5rem;\n        }\n        .donut-card .donut-container svg {\n            transform: rotate(-90deg);\n        }\n        .donut-card .donut-container .center-text {\n            position: absolute;\n            top: 50%;\n            left: 50%;\n            transform: translate(-50%, -50%);\n            font-size: 1.2rem;\n            font-weight: 700;\n            color: var(--primary);\n        }\n        .donut-card .status-badge {\n            display: inline-block;\n            font-size: 0.6rem;\n            font-weight: 600;\n            padding: 0.1rem 0.6rem;\n            border-radius: 999px;\n            margin-top: 0.25rem;\n        }\n        .donut-card .status-badge.paid { background: #d1fae5; color: #065f46; }\n        .donut-card .status-badge.monthly { background: #fef3c7; color: #92400e; }\n        .donut-card .status-badge.pending { background: #fee2e2; color: #991b1b; }\n        .donut-card .status-badge.expired { background: #fee2e2; color: #991b1b; }\n\n        .donut-card .attendance-days {\n            font-size: 0.7rem;\n            color: var(--muted);\n        }\n\n        /* ===== RESPONSIVE ===== */\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .notif-dropdown { width: 280px; right: -0.5rem; }\n            .stats-grid { grid-template-columns: 1fr 1fr; }\n            .chart-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }\n            .donut-card .donut-container { width: 80px; height: 80px; }\n            .donut-card .donut-container .center-text { font-size: 1rem; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n\n        .text-primary { color: var(--primary); }\n        .text-muted { color: var(--muted); }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .font-bold { font-weight: 700; }\n        .text-xl { font-size: 1.25rem; }\n        .text-sm { font-size: 0.875rem; }\n        .text-xs { font-size: 0.75rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .mt-4 { margin-top: 1rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .gap-2 { gap: 0.5rem; }\n        .gap-3 { gap: 0.75rem; }\n        .w-full { width: 100%; }\n        \n        /* Legend */\n        .legend {\n            display: flex;\n            gap: 1rem;\n            flex-wrap: wrap;\n            margin-top: 1rem;\n            padding-top: 0.75rem;\n            border-top: 1px solid var(--border);\n        }\n        .legend-item {\n            display: flex;\n            align-items: center;\n            gap: 0.4rem;\n            font-size: 0.75rem;\n            color: var(--muted);\n        }\n        .legend-item .dot {\n            width: 12px;\n            height: 12px;\n            border-radius: 50%;\n            border: 2px solid var(--border);\n        }\n        .legend-item .dot.excellent { background: #22c55e; }\n        .legend-item .dot.good { background: #eab308; }\n        .legend-item .dot.average { background: #f97316; }\n        .legend-item .dot.poor { background: #ef4444; }\n    ";

const navItems = [
  ["dashboard.html", "Dashboard", "fa-home"],
  ["students.html", "Students", "fa-users"],
  ["payments.html", "Payments", "fa-credit-card"],
  ["attendance.html", "Attendance", "fa-clipboard-list"],
  ["analytics.html", "Progress", "fa-chart-bar"],
  ["announcements.html", "Announcements", "fa-bullhorn"],
  ["/admin/print-orders.html", "Logbook Print Queue", "fa-print"],
  ["settings.html", "Settings", "fa-cog"]
];

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
}

function statusFor(paymentStatus) {
  if (paymentStatus === "paid") return ["paid", "Paid"];
  if (paymentStatus === "monthly_active") return ["monthly", "Monthly"];
  if (paymentStatus === "expired") return ["expired", "Expired"];
  return ["pending", "Pending"];
}

function colorFor(percentage) {
  if (percentage >= 70) return "#22c55e";
  if (percentage >= 50) return "#eab308";
  if (percentage >= 30) return "#f97316";
  return "#ef4444";
}

function DonutCard({ student }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (student.percentage / 100) * circumference;
  const status = statusFor(student.payment_status);
  return (
    <article className="donut-card">
      <div className="student-name">{student.full_name || "Unknown"}</div>
      <div className="student-id">{student.student_id || "—"}</div>
      <div className="donut-container">
        <svg width="100" height="100" viewBox="0 0 100 100" role="img" aria-label={student.percentage + "% attendance"}>
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--border)" strokeWidth="10" opacity=".3" />
          <circle cx="50" cy="50" r={radius} fill="none" stroke={colorFor(student.percentage)} strokeWidth="10" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" />
        </svg>
        <div className="center-text">{student.percentage}%</div>
      </div>
      <div className="attendance-days">{student.attendanceDays} / 30 days</div>
      <span className={"status-badge " + status[0]}>{status[1]}</span>
    </article>
  );
}

export default function AdminAnalytics() {
  const [students, setStudents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [userId, setUserId] = useState(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [metrics, setMetrics] = useState({ total: 0, attendanceRate: 0, presentToday: 0, active: 0 });

  const loadNotifications = useCallback(async (id) => {
    if (!id) return;
    const { data, error: queryError } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", id)
      .order("created_at", { ascending: false });
    if (!queryError) setNotifications(data || []);
  }, []);

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const today = new Date().toISOString().split("T")[0];
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      const start = startDate.toISOString().split("T")[0];

      const [studentResult, attendanceResult, todayResult] = await Promise.all([
        supabase.from("students")
          .select("id, full_name, student_id, department, program, payment_status")
          .order("full_name"),
        supabase.from("attendance")
          .select("student_id, session_date")
          .gte("session_date", start)
          .lte("session_date", today),
        supabase.from("attendance")
          .select("*", { count: "exact", head: true })
          .eq("session_date", today)
      ]);

      if (studentResult.error) throw studentResult.error;
      if (attendanceResult.error) throw attendanceResult.error;

      const studentRows = studentResult.data || [];
      const attendanceRows = attendanceResult.data || [];
      const counts = new Map();
      attendanceRows.forEach((row) => {
        counts.set(row.student_id, (counts.get(row.student_id) || 0) + 1);
      });

      const enriched = studentRows.map((student) => {
        const attendanceDays = counts.get(student.id) || 0;
        return {
          ...student,
          attendanceDays,
          percentage: Math.min(100, Math.round((attendanceDays / 30) * 100))
        };
      }).sort((a, b) => b.percentage - a.percentage);

      const totalAttendance = enriched.reduce((sum, student) => sum + student.attendanceDays, 0);
      const active = studentRows.filter((student) => student.payment_status === "paid" || student.payment_status === "monthly_active").length;
      setStudents(enriched);
      setMetrics({
        total: studentRows.length,
        attendanceRate: studentRows.length ? Math.round((totalAttendance / (studentRows.length * 30)) * 100) : 0,
        presentToday: todayResult.count || 0,
        active
      });
    } catch (err) {
      console.error("Progress data error:", err);
      setError("Failed to load student progress. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initialise() {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      const user = data?.user;
      if (!user) {
        window.location.href = "../login.html";
        return;
      }
      setUserId(user.id);
      const { data: admin } = await supabase.from("admins").select("role").eq("user_id", user.id).single();
      if (active) setIsSuperAdmin(admin?.role === "super_admin");
      await loadNotifications(user.id);
      if (active) await loadProgress();
    }
    initialise();
    return () => { active = false; };
  }, [loadNotifications, loadProgress]);

  useEffect(() => {
    document.body.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem("theme", theme); } catch {}
    return () => document.body.classList.remove("dark");
  }, [theme]);

  useEffect(() => {
    const close = (event) => {
      if (!event.target.closest(".notif-wrapper")) setNotificationsOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.is_read).length, [notifications]);
  const displayedStudents = students.slice(0, 12);

  async function markAsRead(id) {
    const { error: updateError } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    if (!updateError) await loadNotifications(userId);
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "../login.html";
  }

  return (
    <>
      <style>{pageStyles}</style>
      <div className={"sidebar-overlay" + (sidebarOpen ? " active" : "")} onClick={() => setSidebarOpen(false)} />
      <aside className={"sidebar" + (sidebarOpen ? " open" : "")} id="sidebar">
        <div className="brand">Course<span>Mate</span></div>
        <nav>
          {navItems.map(([href, label, icon]) => (
            <a key={href} href={href} className={label === "Progress" ? "active" : ""}>
              <i className={"fas " + icon} /> {label}
            </a>
          ))}
          {isSuperAdmin && <a href="super-settings.html"><i className="fas fa-crown" /> Super Admin</a>}
        </nav>
        <button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          <i className={"fas " + (theme === "dark" ? "fa-sun" : "fa-moon")} /> {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
        <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt" /> Logout</button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="flex-center">
            <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Toggle navigation"><i className="fas fa-bars" /></button>
            <h1 className="text-xl font-bold" style={{ margin: 0 }}>Student Progress</h1>
          </div>
          <div className="flex-center gap-2 flex-wrap">
            <div className="notif-wrapper">
              <button className="bell-btn" id="notificationBell" aria-label="Notifications" onClick={(event) => { event.stopPropagation(); setNotificationsOpen(!notificationsOpen); }}>
                <i className="fas fa-bell" />
              </button>
              {unreadCount > 0 && <span className="notif-badge show" id="unreadBadge">{unreadCount}</span>}
              <div className={"notif-dropdown" + (notificationsOpen ? " active" : "")} id="notificationDropdown">
                {notifications.length ? notifications.map((item) => (
                  <div className={"notif-item" + (!item.is_read ? " unread" : "")} key={item.id}>
                    {!item.is_read && <button className="mark-read" onClick={() => markAsRead(item.id)}>Mark as read</button>}
                    <div className="title">{item.title}</div>
                    <div className="msg">{item.message}</div>
                    <div className="time">{formatDate(item.created_at)}</div>
                  </div>
                )) : <div className="notif-empty">No notifications</div>}
              </div>
            </div>
            <button className="bell-btn" onClick={() => { loadProgress(); loadNotifications(userId); }} aria-label="Refresh data"><i className="fas fa-sync" /></button>
          </div>
        </header>

        {error && <div role="alert" className="text-sm" style={{ color: "#dc2626", marginBottom: "1rem" }}>{error}</div>}

        <section className="stats-grid">
          <div className="stat-card"><div className="label"><i className="fas fa-users" /> Total Students</div><div className="value" id="totalStudents">{metrics.total}</div><div className="sub-text">Registered students</div></div>
          <div className="stat-card"><div className="label"><i className="fas fa-calendar-check" /> Attendance Rate</div><div className="value" id="attendanceRate">{metrics.attendanceRate}%</div><div className="sub-text">Last 30 days</div></div>
          <div className="stat-card"><div className="label"><i className="fas fa-check-circle" /> Present Today</div><div className="value" id="presentToday">{metrics.presentToday}</div><div className="sub-text">Checked in</div></div>
          <div className="stat-card"><div className="label"><i className="fas fa-credit-card" /> Active Students</div><div className="value" id="activeStudents">{metrics.active}</div><div className="sub-text">Paid / Monthly</div></div>
        </section>

        <section className="chart-section" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 14, padding: "1.5rem", boxShadow: "var(--shadow)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: ".5rem", marginBottom: "1.25rem" }}>
            <h3 style={{ fontWeight: 600, fontSize: "1rem", color: "var(--text)", margin: 0 }}><i className="fas fa-chart-pie text-primary" /> Student Performance</h3>
            <span style={{ fontWeight: 400, fontSize: ".8rem", color: "var(--muted)" }}>Last 30 days</span>
          </div>
          <div id="chartContainer" className="chart-grid">
            {loading ? <p className="text-sm text-muted" style={{ gridColumn: "1 / -1", textAlign: "center" }}>Loading student data...</p>
              : error ? <p className="text-sm text-muted" style={{ gridColumn: "1 / -1", textAlign: "center" }}>Progress data is unavailable.</p>
              : displayedStudents.length ? displayedStudents.map((student) => <DonutCard key={student.id} student={student} />)
              : <p className="text-sm text-muted" style={{ gridColumn: "1 / -1", textAlign: "center" }}>No students registered yet.</p>}
            {!loading && students.length > 12 && <p className="text-xs text-muted mt-2" style={{ gridColumn: "1 / -1", textAlign: "center" }}>Showing top 12 students out of {students.length} total.</p>}
          </div>
          <div className="legend">
            <span className="legend-item"><span className="dot excellent" /> 70% (Excellent)</span>
            <span className="legend-item"><span className="dot good" /> 50% (Good)</span>
            <span className="legend-item"><span className="dot average" /> 49% (Average)</span>
            <span className="legend-item"><span className="dot poor" /> &lt;30% (Needs Improvement)</span>
          </div>
        </section>
      </main>
    </>
  );
}
