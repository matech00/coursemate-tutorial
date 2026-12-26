import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://mbniynyvcxzspjmzgovp.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6MTc4NTAxNjkxOSwiZXhwIjoyMTAwNTkyOTE5fQ.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA"
);

const styles = `
:root{--bg:#f9fafb;--card:#fff;--text:#111827;--border:#e5e7eb;--muted:#6b7280;--shadow:0 2px 8px rgba(0,0,0,.02);--hover-bg:#f3f4f6;--primary:#008751;--primary-light:#E8F5E9;--primary-dark:#006d3f}
body.dark{--bg:#0f172a;--card:#1e293b;--text:#f1f5f9;--border:#334155;--muted:#94a3b8;--shadow:0 2px 8px rgba(0,0,0,.3);--hover-bg:#2d3748}
body{background:var(--bg);color:var(--text);font-family:Inter,system-ui,-apple-system,sans-serif;margin:0;padding:0;min-height:100vh;transition:background .3s,color .3s}
.sidebar{position:fixed;top:0;left:0;width:260px;height:100%;background:var(--card);border-right:1px solid var(--border);padding:1.5rem;overflow-y:auto;z-index:100;transition:transform .3s ease,background .3s,border .3s;box-sizing:border-box}
.sidebar .brand{font-size:1.25rem;font-weight:700;color:var(--primary);margin-bottom:2rem}.sidebar .brand span{font-weight:300;color:var(--text)}
.sidebar nav a{display:flex;align-items:center;gap:.75rem;padding:.6rem 1rem;border-radius:10px;color:var(--text);text-decoration:none;transition:background .2s,color .2s;font-size:.95rem}
.sidebar nav a:hover,.sidebar nav a.active{background:var(--primary-light);color:var(--primary)}.sidebar nav a.active{font-weight:600}.sidebar nav a i{width:1.25rem;text-align:center}
.sidebar .logout-btn,.sidebar .theme-toggle{margin-top:.5rem;width:100%;display:flex;align-items:center;gap:.75rem;padding:.6rem 1rem;border-radius:10px;background:none;border:none;cursor:pointer;font-size:.95rem;color:var(--text);transition:background .2s}
.sidebar .logout-btn:hover{background:#fee2e2;color:#dc2626}.sidebar .theme-toggle:hover{background:var(--hover-bg)}
.sidebar-overlay{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:99;display:none}.sidebar-overlay.active{display:block}
.main-content{margin-left:260px;padding:1.5rem 2rem;min-height:100vh;transition:background .3s;box-sizing:border-box}
.topbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;flex-wrap:wrap;gap:.75rem;padding-bottom:.75rem;border-bottom:2px solid var(--primary-light)}
.topbar .menu-toggle{display:none;background:none;border:none;font-size:1.5rem;color:var(--text);cursor:pointer;padding:.25rem .5rem}
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
.stat-box{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:1rem;text-align:center;box-shadow:var(--shadow);transition:background .3s,border .3s}
.stat-box .number{font-size:1.5rem;font-weight:700;color:var(--primary)}.stat-box .label{font-size:.7rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
.stat-box .number.present{color:#22c55e}.stat-box .number.late{color:#eab308}.stat-box .number.absent{color:#ef4444}
.card-table{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:1.25rem;box-shadow:var(--shadow);transition:background .3s,border .3s}
.card-table h3{font-size:1rem;font-weight:600;color:var(--text);margin:0 0 .75rem;display:flex;align-items:center;gap:.5rem}.card-table h3 i{color:var(--primary)}
.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.9rem}th,td{padding:.6rem .5rem;text-align:left;border-bottom:1px solid var(--border)}th{font-weight:600;color:var(--muted);font-size:.75rem;text-transform:uppercase;letter-spacing:.04em}
.status-badge{display:inline-block;padding:.15rem .6rem;border-radius:999px;font-size:.7rem;font-weight:600}.badge-present{background:#d1fae5;color:#065f46}.badge-late{background:#fef3c7;color:#92400e}.badge-absent{background:#fee2e2;color:#991b1b}
.text-muted{color:var(--muted)}.text-center{text-align:center}.loader{width:28px;height:28px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto}@keyframes spin{to{transform:rotate(360deg)}}
.mt-2{margin-top:.5rem}.py-6{padding-top:1.5rem;padding-bottom:1.5rem}.text-red-500{color:#ef4444}.flex-center{display:flex;align-items:center;gap:.5rem}.text-sm{font-size:.875rem}.text-xl{font-size:1.25rem}.font-bold{font-weight:700}.text-primary{color:var(--primary)}
@media(max-width:640px){.stats-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:768px){.sidebar{transform:translateX(-100%);width:75%;max-width:280px}.sidebar.open{transform:translateX(0)}.main-content{margin-left:0;padding:1rem}.topbar .menu-toggle{display:block}}@media(min-width:769px){.sidebar-overlay{display:none!important}}
`;

export default function StudentAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    const closeSidebar = () => {
      document.getElementById("sidebar")?.classList.remove("open");
      document.getElementById("sidebarOverlay")?.classList.remove("active");
    };
    const toggleSidebar = () => {
      document.getElementById("sidebar")?.classList.toggle("open");
      document.getElementById("sidebarOverlay")?.classList.toggle("active");
    };
    const loadTheme = () => {
      const dark = localStorage.getItem("theme") === "dark";
      document.body.classList.toggle("dark", dark);
      const icon = document.querySelector(".theme-toggle i");
      if (icon) icon.className = dark ? "fas fa-sun" : "fas fa-moon";
    };
    const toggleTheme = () => {
      const dark = document.body.classList.toggle("dark");
      localStorage.setItem("theme", dark ? "dark" : "light");
      const icon = document.querySelector(".theme-toggle i");
      if (icon) icon.className = dark ? "fas fa-sun" : "fas fa-moon";
    };
    const onResize = () => { if (window.innerWidth > 768) closeSidebar(); };
    window.toggleSidebar = toggleSidebar;
    window.closeSidebar = closeSidebar;
    window.toggleTheme = toggleTheme;
    window.handleLogout = async () => {
      try { await supabase.auth.signOut(); } catch (error) { console.error(error); }
      window.location.href = "/login.html";
    };
    window.addEventListener("resize", onResize);
    loadTheme();

    async function loadAttendance() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) { window.location.href = "/login.html"; return; }
        const { data: student, error: studentError } = await supabase
          .from("students")
          .select("id, is_tutorial_student, payment_status")
          .eq("user_id", user.id)
          .maybeSingle();
        if (studentError) throw studentError;
        if (!student || student.is_tutorial_student !== true) {
          window.location.href = "/student/logbook/shop.html";
          return;
        }
        if (!["paid", "monthly_active"].includes(student.payment_status)) {
          window.location.href = "/payment.html";
          return;
        }
        const { data, error } = await supabase
          .from("attendance")
          .select("session_date, check_in_time, status")
          .eq("student_id", student.id)
          .order("session_date", { ascending: false })
          .order("check_in_time", { ascending: false });
        if (error) throw error;
        if (active) setRecords(data || []);
      } catch (error) {
        console.error(error);
        if (active) setErrorMessage(error.message === "Student profile not found." ? error.message : "Failed to load attendance records.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAttendance();
    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
      ["toggleSidebar", "closeSidebar", "toggleTheme", "handleLogout"].forEach(name => delete window[name]);
    };
  }, []);

  const present = records.filter(row => row.status === "present").length;
  const late = records.filter(row => row.status === "late").length;
  const absent = records.filter(row => row.status === "absent").length;
  const statusMap = {
    present: { label: "Present", cls: "badge-present" },
    late: { label: "Late", cls: "badge-late" },
    absent: { label: "Absent", cls: "badge-absent" }
  };

  return <>
    <style>{styles}</style>
    <div className="sidebar-overlay" id="sidebarOverlay" onClick={() => window.closeSidebar?.()} />
    <aside className="sidebar" id="sidebar">
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        <a href="dashboard.html"><i className="fas fa-home" /> Dashboard</a>
        <a href="profile.html"><i className="fas fa-user" /> Profile</a>
        <a href="settings.html"><i className="fas fa-cog" /> Settings</a>
        <a href="payments.html"><i className="fas fa-credit-card" /> Payments</a>
        <a href="attendance.html" className="active"><i className="fas fa-clipboard-list" /> Attendance</a>
        <a href="qr.html"><i className="fas fa-qrcode" /> My QR Code</a>
        <a href="id-card.html"><i className="fas fa-id-card" /> ID Card</a>
      </nav>
      <button className="theme-toggle" onClick={() => window.toggleTheme?.()}><i className="fas fa-moon" /> Dark Mode</button>
      <button className="logout-btn" onClick={() => window.handleLogout?.()}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>
    <main className="main-content">
      <div className="topbar">
        <div className="flex-center">
          <button className="menu-toggle" onClick={() => window.toggleSidebar?.()}><i className="fas fa-bars" /></button>
          <h1 className="text-xl font-bold" style={{ margin: 0 }}>My Attendance</h1>
        </div>
        <a href="dashboard.html" className="text-sm text-muted" style={{ textDecoration: "none" }}><i className="fas fa-arrow-left" /> Dashboard</a>
      </div>
      <div className="stats-grid" id="stats-container">
        <div className="stat-box"><div className="number">{records.length}</div><div className="label">Total Sessions</div></div>
        <div className="stat-box"><div className="number present">{present}</div><div className="label">Present</div></div>
        <div className="stat-box"><div className="number late">{late}</div><div className="label">Late</div></div>
        <div className="stat-box"><div className="number absent">{absent}</div><div className="label">Absent</div></div>
      </div>
      <div className="card-table">
        <h3><i className="fas fa-list-ul" /> Attendance Log</h3>
        {loading ? <div className="text-center py-6"><div className="loader" /><p className="text-muted mt-2">Loading your records...</p></div> :
          errorMessage ? <div className="text-center py-6"><p className="text-red-500">{errorMessage}</p></div> :
          records.length === 0 ? <div className="text-center text-muted py-6"><i className="fas fa-calendar-day" style={{ fontSize: "1.5rem", color: "var(--muted)" }} /><p>No attendance records yet.</p></div> :
          <div className="table-wrap"><table><thead><tr><th>Date</th><th>Check‑in Time</th><th>Status</th></tr></thead><tbody>
            {records.map((record, index) => {
              const info = statusMap[record.status] || { label: record.status || "Unknown", cls: "badge-absent" };
              const date = record.session_date ? new Date(record.session_date).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" }) : "—";
              return <tr key={record.id || index}><td>{date}</td><td>{record.check_in_time || "—"}</td><td><span className={"status-badge " + info.cls}>{info.label}</span></td></tr>;
            })}
          </tbody></table></div>}
      </div>
    </main>
  </>;
}
