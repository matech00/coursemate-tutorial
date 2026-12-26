import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";

const pageStyles = String.raw`
        /* ===== LIGHT & DARK THEME ===== */
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
* { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }
        :root {
            --bg: #f9fafb;
            --card: #ffffff;
            --text: #111827;
            --border: #e5e7eb;
            --muted: #6b7280;
            --shadow: 0 2px 8px rgba(0,0,0,0.02);
            --hover-bg: #f3f4f6;
            --primary: #008751;
            --primary-light: #E8F5E9;
            --primary-dark: #006d3f;
            --input-bg: #ffffff;
            --input-border: #d1d5db;
        }
        body.dark {
            --bg: #0f172a;
            --card: #1e293b;
            --text: #f1f5f9;
            --border: #334155;
            --muted: #94a3b8;
            --shadow: 0 2px 8px rgba(0,0,0,0.3);
            --hover-bg: #2d3748;
            --input-bg: #2d3748;
            --input-border: #4a5568;
        }
        body {
            background: var(--bg);
            color: var(--text);
            font-family: 'Inter', system-ui, sans-serif;
            margin: 0;
            padding: 0;
            min-height: 100vh;
            transition: background 0.3s, color 0.3s;
        }

        /* ===== SIDEBAR ===== */
        .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: 260px;
            height: 100%;
            background: var(--card);
            border-right: 1px solid var(--border);
            padding: 1.5rem;
            overflow-y: auto;
            z-index: 100;
            transition: background 0.3s, border 0.3s, transform 0.3s ease;
        }
        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }
        .sidebar .brand span { font-weight: 300; color: var(--text); }
        .sidebar nav a {
            display: flex; align-items: center; gap: 0.75rem;
            padding: 0.6rem 1rem; border-radius: 10px;
            color: var(--text); text-decoration: none;
            transition: background 0.2s, color 0.2s;
            font-size: 0.95rem;
        }
        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }
        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }
        .sidebar nav a i { width: 1.25rem; text-align: center; }
        .sidebar .logout-btn, .sidebar .theme-toggle {
            margin-top: 0.5rem;
            width: 100%;
            display: flex; align-items: center; gap: 0.75rem;
            padding: 0.6rem 1rem; border-radius: 10px;
            background: none; border: none; cursor: pointer;
            font-size: 0.95rem; color: var(--text);
            transition: background 0.2s;
        }
        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }
        .sidebar .theme-toggle:hover { background: var(--hover-bg); }
        .sidebar-overlay {
            position: fixed; inset: 0;
            background: rgba(0,0,0,0.3);
            z-index: 99;
            display: none;
        }
        .sidebar-overlay.active { display: block; }

        /* ===== MAIN ===== */
        .main-content {
            margin-left: 260px;
            padding: 1.5rem 2rem;
            min-height: 100vh;
            transition: background 0.3s;
        }
        .topbar {
            display: flex; align-items: center; justify-content: space-between;
            margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem;
            padding-bottom: 0.75rem;
            border-bottom: 2px solid var(--primary-light);
        }
        .topbar .menu-toggle {
            display: none;
            background: none; border: none; font-size: 1.5rem;
            color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem;
        }

        /* ===== NOTIFICATION BELL ===== */
        .notif-wrapper { position: relative; }
        .notif-wrapper .bell-btn {
            background: none; border: none; font-size: 1.3rem;
            color: var(--text); cursor: pointer; padding: 0.4rem;
            border-radius: 50%; transition: background 0.2s;
        }
        .notif-wrapper .bell-btn:hover { background: var(--primary-light); }
        .notif-badge {
            position: absolute; top: -4px; right: -4px;
            background: #ef4444; color: white; font-size: 0.6rem;
            font-weight: 600; padding: 0.1rem 0.4rem; border-radius: 999px;
            display: none;
        }
        .notif-badge.show { display: inline-block; }
        .notif-dropdown {
            position: absolute; right: 0; top: 2.8rem; width: 320px;
            max-height: 400px; overflow-y: auto;
            background: var(--card); border-radius: 12px;
            box-shadow: 0 12px 40px rgba(0,0,0,0.12);
            border: 1px solid var(--border); display: none; z-index: 50;
        }
        .notif-dropdown.active { display: block; }
        .notif-item {
            padding: 0.75rem 1rem; border-bottom: 1px solid var(--border);
            cursor: default;
        }
        .notif-item.unread { background: var(--primary-light); border-left: 3px solid var(--primary); }
        .notif-item .title { font-weight: 600; font-size: 0.9rem; color: var(--text); }
        .notif-item .msg { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }
        .notif-item .time { font-size: 0.65rem; color: var(--muted); margin-top: 0.2rem; }
        .notif-item .mark-read { font-size: 0.65rem; color: var(--primary); cursor: pointer; float: right; }
        .notif-empty { padding: 1.5rem; text-align: center; color: var(--muted); }

        /* ===== STUDENT TABLE ===== */
        .table-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.25rem;
            box-shadow: var(--shadow);
            transition: background 0.3s, border 0.3s;
        }
        .table-card .table-title {
            font-weight: 600;
            font-size: 1rem;
            color: var(--text);
            margin-bottom: 1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.5rem;
        }
        .table-card .table-title .title-left {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .table-card .table-title .title-right {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }

        .btn-download {
            background: var(--primary);
            color: white;
            padding: 0.3rem 0.8rem;
            border: none;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.2s;
            font-size: 0.8rem;
            display: inline-flex;
            align-items: center;
            gap: 0.4rem;
        }
        .btn-download:hover {
            background: var(--primary-dark);
        }

        .badge-status {
            display: inline-block;
            padding: 0.15rem 0.6rem;
            border-radius: 999px;
            font-size: 0.7rem;
            font-weight: 600;
        }
        .badge-paid { background: #d1fae5; color: #065f46; }
        .badge-monthly { background: #fef3c7; color: #92400e; }
        .badge-expired { background: #fee2e2; color: #991b1b; }
        .badge-pending { background: #f3f4f6; color: #6b7280; }

        /* ===== INPUTS ===== */
        .input-field {
            background: var(--input-bg);
            border: 1px solid var(--input-border);
            color: var(--text);
            border-radius: 8px;
            padding: 0.4rem 0.75rem;
            font-size: 0.9rem;
            transition: border 0.2s, box-shadow 0.2s;
        }
        .input-field:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);
        }
        .filter-select {
            background: var(--input-bg);
            border: 1px solid var(--input-border);
            color: var(--text);
            border-radius: 8px;
            padding: 0.4rem 0.75rem;
            font-size: 0.9rem;
        }
        .filter-select:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);
        }

        .btn-primary-sm {
            background: var(--primary);
            color: white;
            padding: 0.3rem 0.8rem;
            border: none;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.2s;
        }
        .btn-primary-sm:hover { background: var(--primary-dark); }
        .btn-secondary-sm {
            background: var(--border);
            color: var(--text);
            padding: 0.3rem 0.8rem;
            border: none;
            border-radius: 6px;
            font-size: 0.8rem;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.2s;
        }
        .btn-secondary-sm:hover { background: var(--hover-bg); }

        /* ===== MODAL ===== */
        .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            padding: 1rem;
            backdrop-filter: blur(4px);
        }
        .modal-overlay.active { display: flex; }
        .modal-box {
            background: var(--card);
            border-radius: 16px;
            max-width: 600px;
            width: 100%;
            max-height: 85vh;
            overflow-y: auto;
            padding: 1.5rem 2rem 1.5rem;
            box-shadow: 0 20px 60px rgba(0,0,0,0.25);
            animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .modal-box .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem;
            padding-bottom: 0.5rem;
            border-bottom: 1px solid var(--border);
        }
        .modal-box .modal-header h2 {
            font-size: 1.3rem;
            font-weight: 700;
            color: var(--text);
        }
        .modal-box .modal-header .close-btn {
            background: none;
            border: none;
            font-size: 1.5rem;
            cursor: pointer;
            color: var(--muted);
            transition: color 0.2s;
        }
        .modal-box .modal-header .close-btn:hover { color: var(--text); }
        .modal-row {
            display: flex;
            padding: 0.3rem 0;
            border-bottom: 1px solid var(--border);
        }
        .modal-row .label {
            width: 40%;
            font-weight: 500;
            color: var(--muted);
        }
        .modal-row .value {
            width: 60%;
            color: var(--text);
            font-weight: 500;
        }
        .modal-section-title {
            font-weight: 600;
            color: var(--text);
            margin-top: 1rem;
            margin-bottom: 0.5rem;
            padding-bottom: 0.3rem;
            border-bottom: 2px solid var(--primary-light);
        }
        .attendance-item {
            display: flex;
            justify-content: space-between;
            padding: 0.2rem 0;
            font-size: 0.85rem;
            border-bottom: 1px solid var(--border);
        }
        .attendance-item .date { color: var(--muted); }
        .attendance-item .status { font-weight: 500; }
        .attendance-item .status.present { color: #22c55e; }
        .attendance-item .status.late { color: #eab308; }
        .attendance-item .status.absent { color: #ef4444; }

        /* ===== RESPONSIVE ===== */
        .search-filters {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }
        .search-filters .flex-1 { flex: 1; min-width: 150px; }

        /* ===== RESPONSIVE TABLE - DESKTOP ===== */
        .table-card .overflow-x-auto {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
        }
        .table-card table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
            color: var(--text);
        }
        .table-card table thead {
            display: table-header-group;
        }
        .table-card table thead th {
            text-align: left;
            padding: 0.6rem 0.5rem;
            font-weight: 600;
            color: var(--muted);
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            border-bottom: 2px solid var(--border);
        }
        .table-card table tbody tr {
            display: table-row;
        }
        .table-card table tbody tr td {
            display: table-cell;
            padding: 0.6rem 0.5rem;
            border-bottom: 1px solid var(--border);
            color: var(--text);
        }
        .table-card table tbody tr td::before {
            display: none;
        }
        .table-card table tbody tr:hover {
            background: var(--hover-bg);
        }

        /* ===== MOBILE CARD VIEW ===== */
        @media (max-width: 768px) {
            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }
            .sidebar.open { transform: translateX(0); }
            .main-content { margin-left: 0; padding: 1rem; }
            .topbar .menu-toggle { display: block; }
            .notif-dropdown { width: 280px; right: -0.5rem; }
            
            .search-filters {
                flex-direction: column;
                align-items: stretch;
                gap: 0.5rem;
            }
            .search-filters .flex-1 { min-width: 100%; }

            .table-card .table-title {
                flex-direction: column;
                align-items: flex-start;
            }
            .table-card .table-title .title-right {
                width: 100%;
            }
            .table-card .table-title .title-right .btn-download {
                width: 100%;
                justify-content: center;
            }

            .table-card table thead {
                display: none;
            }
            
            .table-card table tbody tr {
                display: block;
                border: 1px solid var(--border);
                border-radius: 12px;
                padding: 0.75rem;
                margin-bottom: 0.75rem;
                background: var(--card);
                box-shadow: 0 2px 8px rgba(0,0,0,0.04);
            }
            
            .table-card table tbody tr td {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.3rem 0;
                border-bottom: 1px solid var(--border);
                font-size: 0.85rem;
            }
            
            .table-card table tbody tr td:last-child {
                border-bottom: none;
            }
            
            .table-card table tbody tr td::before {
                content: attr(data-label);
                font-weight: 600;
                color: var(--muted);
                font-size: 0.65rem;
                text-transform: uppercase;
                letter-spacing: 0.04em;
            }
            
            .table-card table tbody tr td:first-child {
                font-size: 1rem;
                font-weight: 600;
                color: var(--text);
                border-bottom: 2px solid var(--primary-light);
                padding-bottom: 0.4rem;
                margin-bottom: 0.2rem;
            }
            
            .table-card table tbody tr td:first-child::before {
                display: none;
            }
            
            .table-card table tbody tr td .badge-status {
                font-size: 0.65rem;
                padding: 0.1rem 0.5rem;
            }

            .table-card table tbody tr td .btn-primary-sm {
                font-size: 0.75rem;
                padding: 0.2rem 0.6rem;
            }

            .modal-box {
                padding: 1rem;
                margin: 0.5rem;
            }
            .modal-row {
                flex-direction: column;
                padding: 0.4rem 0;
            }
            .modal-row .label {
                width: 100%;
            }
            .modal-row .value {
                width: 100%;
            }
        }

        @media (min-width: 769px) { 
            .sidebar-overlay { display: none !important; } 
        }

        .text-primary { color: var(--primary); }
        .text-muted { color: var(--muted); }
        .flex-center { display: flex; align-items: center; gap: 0.5rem; }
        .font-bold { font-weight: 700; }
        .text-xl { font-size: 1.25rem; }
        .text-sm { font-size: 0.875rem; }
        .mb-4 { margin-bottom: 1rem; }
        .mt-4 { margin-top: 1rem; }
        .gap-2 { gap: 0.5rem; }
        .flex-wrap { flex-wrap: wrap; }
        .hidden { display: none; }
        .flex-1 { flex: 1; }
    `;
const STATUS = {
  paid: { label: "Fully Paid", className: "badge-paid" },
  monthly_active: { label: "Monthly Active", className: "badge-monthly" },
  expired: { label: "Expired", className: "badge-expired" },
  pending: { label: "Pending", className: "badge-pending" },
};

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return '"' + text.replace(/"/g, '""') + '"';
}

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem("theme") === "dark"; } catch { return false; }
  });

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    try { localStorage.setItem("theme", darkMode ? "dark" : "light"); } catch {}
    return () => document.body.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    async function initialise() {
      setLoading(true);
      setError("");
      try {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        const user = userData?.user;
        if (!user) {
          window.location.href = "../login.html";
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("admins").select("role").eq("user_id", user.id).maybeSingle();
        if (adminError) throw adminError;
        if (!admin) {
          window.location.href = "../login.html";
          return;
        }
        if (active) setIsSuperAdmin(admin.role === "super_admin");

        const [studentResult, notificationResult] = await Promise.all([
          supabase.from("students")
            .select("id, full_name, email, phone, department, program, level, payment_status, student_id, created_at")
            .order("full_name"),
          supabase.from("notifications")
            .select("*").eq("user_id", user.id)
            .order("created_at", { ascending: false }),
        ]);
        if (studentResult.error) throw studentResult.error;
        if (notificationResult.error) throw notificationResult.error;
        if (active) {
          setStudents(studentResult.data || []);
          setNotifications(notificationResult.data || []);
        }
      } catch (err) {
        console.error("Admin students initialisation failed:", err);
        if (active) setError("We couldn't load the student records. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    initialise();
    return () => { active = false; };
  }, []);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return students.filter(student => {
      const matchesStatus = statusFilter === "all" || student.payment_status === statusFilter;
      const matchesSearch = !term ||
        student.full_name?.toLowerCase().includes(term) ||
        student.email?.toLowerCase().includes(term) ||
        student.student_id?.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [students, search, statusFilter]);

  async function openStudent(studentId) {
    setSelectedStudent(null);
    setAttendance([]);
    setModalError("");
    setModalLoading(true);
    try {
      const { data: student, error: studentError } = await supabase
        .from("students").select("*").eq("id", studentId).single();
      if (studentError) throw studentError;
      const { data: records, error: attendanceError } = await supabase
        .from("attendance")
        .select("session_date, check_in_time, status")
        .eq("student_id", studentId)
        .order("session_date", { ascending: false }).limit(10);
      if (attendanceError) throw attendanceError;
      setSelectedStudent(student);
      setAttendance(records || []);
    } catch (err) {
      console.error("Student details failed:", err);
      setModalError("Failed to load student details.");
    } finally {
      setModalLoading(false);
    }
  }

  async function markAsRead(id) {
    const { error: updateError } = await supabase
      .from("notifications").update({ is_read: true }).eq("id", id);
    if (updateError) {
      console.error("Notification update failed:", updateError);
      return;
    }
    setNotifications(current => current.map(item =>
      item.id === id ? { ...item, is_read: true } : item
    ));
  }

  function exportCsv() {
    const exportStudents = students.filter(student =>
      statusFilter === "all" || student.payment_status === statusFilter
    );
    if (!exportStudents.length) {
      window.alert("No students to export.");
      return;
    }
    const headers = ["Name", "Email", "Phone", "Department", "Program", "Level", "Student ID", "Payment Status", "Joined"];
    const rows = exportStudents.map(student => [
      student.full_name, student.email, student.phone, student.department,
      student.program, student.level, student.student_id, student.payment_status,
      formatDate(student.created_at),
    ]);
    const csv = [headers, ...rows].map(row => row.map(escapeCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "students_" + new Date().toISOString().split("T")[0] + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    try { await supabase.auth.signOut(); } finally { window.location.href = "../login.html"; }
  }

  const unreadCount = notifications.filter(item => !item.is_read).length;

  return <>
    <style>{pageStyles}</style>
    <div className={"sidebar-overlay" + (sidebarOpen ? " active" : "")} onClick={() => setSidebarOpen(false)} />
    <aside className={"sidebar" + (sidebarOpen ? " open" : "")}>
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        <a href="dashboard.html"><i className="fas fa-home" /> Dashboard</a>
        <a href="students.html" className="active"><i className="fas fa-users" /> Students</a>
        <a href="payments.html"><i className="fas fa-credit-card" /> Payments</a>
        <a href="attendance.html"><i className="fas fa-clipboard-list" /> Attendance</a>
        <a href="analytics.html"><i className="fas fa-chart-bar" /> Progress</a>
        <a href="announcements.html"><i className="fas fa-bullhorn" /> Announcements</a>
        <a href="settings.html"><i className="fas fa-cog" /> Settings</a>
        <a href="flyer.html"><i className="fas fa-print" /> Print Flyer</a>
        <a href="/admin/print-orders.html" className="menu-item"><i className="fas fa-print" /> Logbook Print Queue</a>
        {isSuperAdmin && <a href="super-settings.html"><i className="fas fa-crown" /> Super Admin</a>}
      </nav>
      <button className="theme-toggle" onClick={() => setDarkMode(value => !value)}>
        <i className={"fas " + (darkMode ? "fa-sun" : "fa-moon")} /> {darkMode ? "Light Mode" : "Dark Mode"}
      </button>
      <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>

    <main className="main-content">
      <div className="topbar">
        <div className="flex-center">
          <button className="menu-toggle" onClick={() => setSidebarOpen(value => !value)} aria-label="Toggle navigation">
            <i className="fas fa-bars" />
          </button>
          <h1 className="text-xl font-bold" style={{ margin: 0 }}>Students</h1>
        </div>
        <div className="flex-center">
          <div className="notif-wrapper">
            <button className="bell-btn" onClick={() => setNotificationsOpen(value => !value)} aria-label="Notifications">
              <i className="fas fa-bell" />
            </button>
            <span className={"notif-badge" + (unreadCount ? " show" : "")}>{unreadCount}</span>
            {notificationsOpen && <div className="notif-dropdown active">
              <div>
                {!notifications.length ? <div className="notif-empty">No notifications</div> :
                  notifications.map(item => <div className={"notif-item" + (!item.is_read ? " unread" : "")} key={item.id}>
                    <div className="title">{item.title}</div>
                    <div className="msg">{item.message}</div>
                    <div className="time">{new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}</div>
                    {!item.is_read && <button className="mark-read" onClick={() => markAsRead(item.id)}>Mark as read</button>}
                  </div>)}
              </div>
            </div>}
          </div>
        </div>
      </div>

      <div className="search-filters mb-4">
        <input type="search" value={search} onChange={event => setSearch(event.target.value)}
          placeholder="Search students..." className="input-field flex-1" aria-label="Search students" />
        <select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}
          className="filter-select" aria-label="Filter by payment status">
          <option value="all">All Status</option>
          <option value="paid">Fully Paid</option>
          <option value="monthly_active">Monthly Active</option>
          <option value="expired">Expired</option>
          <option value="pending">Pending</option>
        </select>
        <button onClick={exportCsv} className="btn-download"><i className="fas fa-download mr-1" /> Export CSV</button>
      </div>

      <section className="table-card">
        <div className="table-title">
          <div className="title-left"><i className="fas fa-list text-primary" /> All Students</div>
          <div className="title-right"><span className="text-sm text-muted">{filteredStudents.length} students</span></div>
        </div>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>Name</th><th>Department</th><th>Status</th><th>Student ID</th><th>Action</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="5" className="text-center text-gray-400 py-4">Loading...</td></tr> :
                error ? <tr><td colSpan="5" className="text-center text-red-500 py-4">{error}</td></tr> :
                filteredStudents.length ? filteredStudents.map(student => {
                  const info = STATUS[student.payment_status] || STATUS.pending;
                  return <tr key={student.id}>
                    <td data-label="Name" className="py-2 font-medium">{student.full_name || "—"}</td>
                    <td data-label="Department" className="py-2">{student.department || "—"}</td>
                    <td data-label="Status" className="py-2"><span className={"badge-status " + info.className}>{info.label}</span></td>
                    <td data-label="Student ID" className="py-2">{student.student_id || "—"}</td>
                    <td data-label="Action" className="py-2"><button onClick={() => openStudent(student.id)} className="btn-primary-sm"><i className="fas fa-eye mr-1" /> View</button></td>
                  </tr>;
                }) : <tr><td colSpan="5" className="text-center text-gray-400 py-4">No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>

    {(selectedStudent || modalLoading || modalError) && <div className="modal-overlay active" onClick={() => { setSelectedStudent(null); setModalError(""); }}>
      <div className="modal-box" onClick={event => event.stopPropagation()}>
        <div className="modal-header">
          <h2><i className="fas fa-user text-primary mr-2" /> Student Profile</h2>
          <button className="close-btn" onClick={() => { setSelectedStudent(null); setModalError(""); }} aria-label="Close">&times;</button>
        </div>
        {modalLoading ? <p className="text-center text-gray-400 py-4">Loading...</p> :
          modalError ? <p className="text-center text-red-500 py-4">{modalError}</p> :
          selectedStudent && <>
            {[
              ["Full Name", selectedStudent.full_name],
              ["Student ID", selectedStudent.student_id],
              ["Email", selectedStudent.email],
              ["Phone", selectedStudent.phone],
              ["Department", selectedStudent.department],
              ["Program", selectedStudent.program],
              ["Level", selectedStudent.level],
              ["Payment Status", selectedStudent.payment_status],
              ["Joined", formatDate(selectedStudent.created_at)],
            ].map(([label, value]) => {
              const status = label === "Payment Status" ? (STATUS[value] || STATUS.pending) : null;
              return <div className="modal-row" key={label}>
                <span className="label">{label}</span>
                <span className="value">{status
                  ? <span className={"badge-status " + status.className}>{status.label}</span>
                  : (value || "—")}</span>
              </div>;
            })}
            <div className="modal-section-title"><i className="fas fa-clock mr-2" />Recent Attendance</div>
            {attendance.length ? attendance.map((record, index) => <div className="attendance-item" key={record.session_date + "-" + index}>
              <span className="date">{record.session_date || "—"}</span>
              <span>{record.check_in_time || "—"}</span>
              <span className={"status " + (record.status || "")}>{record.status ? record.status.toUpperCase() : "—"}</span>
            </div>) : <p className="text-sm text-gray-400">No attendance records found.</p>}
            <div className="mt-4"><button onClick={() => setSelectedStudent(null)} className="btn-secondary-sm">Close</button></div>
          </>}
      </div>
    </div>}
  </>;
}
