import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://mbniynyvcxzspjmzgovp.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA"
);

const styles = "\n        /* ===== LIGHT & DARK THEME ===== */\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, -apple-system, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n        /* ===== SIDEBAR ===== */\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: transform 0.3s ease, background 0.3s, border 0.3s;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            color: var(--text);\n            text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            background: none;\n            border: none;\n            cursor: pointer;\n            font-size: 0.95rem;\n            color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed;\n            inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n        /* ===== MAIN ===== */\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            margin-bottom: 1.5rem;\n            flex-wrap: wrap;\n            gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none;\n            border: none;\n            font-size: 1.5rem;\n            color: var(--text);\n            cursor: pointer;\n            padding: 0.25rem 0.5rem;\n        }\n        /* ===== QR CARD ===== */\n        .qr-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 20px;\n            padding: 2rem 1.5rem;\n            max-width: 400px;\n            margin: 1rem auto;\n            text-align: center;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s;\n        }\n        .qr-card .heading {\n            font-size: 1.2rem;\n            font-weight: 700;\n            color: var(--text);\n        }\n        .qr-card .subheading {\n            font-size: 0.85rem;\n            color: var(--muted);\n            margin-bottom: 1.25rem;\n        }\n        .qr-container {\n            background: white;\n            padding: 12px;\n            border-radius: 12px;\n            border: 1px solid var(--border);\n            display: inline-block;\n            margin: 0 auto 0.75rem;\n        }\n        .qr-container canvas, .qr-container img {\n            width: 160px !important;\n            height: 160px !important;\n            display: block;\n        }\n        .student-name {\n            font-size: 1rem;\n            font-weight: 600;\n            color: var(--text);\n            margin-top: 0.5rem;\n        }\n        .student-id {\n            font-size: 0.8rem;\n            color: var(--muted);\n            font-family: monospace;\n            letter-spacing: 0.04em;\n        }\n        .loader {\n            width: 28px;\n            height: 28px;\n            border: 3px solid var(--border);\n            border-top-color: var(--primary);\n            border-radius: 50%;\n            animation: spin 0.8s linear infinite;\n            margin: 0 auto;\n        }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .text-center { text-align: center; }\n        .text-muted { color: var(--muted); }\n        .text-red-500 { color: #ef4444; }\n        .py-4 { padding-top: 1rem; padding-bottom: 1rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n        .text-primary { color: var(--primary); }\n        .text-xl { font-size: 1.25rem; }\n        .font-bold { font-weight: 700; }\n    ";

export default function StudentQR() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const qrRef = useRef(null);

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
    const logout = async () => {
      try { await supabase.auth.signOut(); } catch (e) { console.error(e); }
      window.location.href = "/login.html";
    };
    window.toggleSidebar = toggleSidebar;
    window.closeSidebar = closeSidebar;
    window.toggleTheme = toggleTheme;
    window.handleLogout = logout;
    window.addEventListener("resize", onResize);
    loadTheme();

    async function loadStudentQR() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) { window.location.href = "/login.html"; return; }
        const { data, error: studentError } = await supabase
          .from("students")
          .select("full_name, student_id")
          .eq("user_id", user.id)
          .single();
        if (studentError || !data) throw new Error("Student profile not found.");
        if (active) setStudent(data);
      } catch (e) {
        console.error("QR code load error:", e);
        if (active) setError(e.message === "Student profile not found." ? e.message : "Failed to load QR code.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStudentQR();
    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
      ["toggleSidebar", "closeSidebar", "toggleTheme", "handleLogout"].forEach(name => delete window[name]);
    };
  }, []);

  useEffect(() => {
    if (!student?.student_id || !qrRef.current || !window.QRCode) return;
    qrRef.current.innerHTML = "";
    new window.QRCode(qrRef.current, {
      text: student.student_id,
      width: 160,
      height: 160,
      colorDark: "#008751",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    });
  }, [student]);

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
        <a href="attendance.html"><i className="fas fa-clipboard-list" /> Attendance</a>
        <a href="qr.html" className="active"><i className="fas fa-qrcode" /> My QR Code</a>
        <a href="id-card.html"><i className="fas fa-id-card" /> ID Card</a>
      </nav>
      <button className="theme-toggle" onClick={() => window.toggleTheme?.()}><i className="fas fa-moon" /> Dark Mode</button>
      <button className="logout-btn" onClick={() => window.handleLogout?.()}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>
    <main className="main-content">
      <div className="topbar">
        <div className="flex-center">
          <button className="menu-toggle" onClick={() => window.toggleSidebar?.()}><i className="fas fa-bars" /></button>
          <h1 className="text-xl font-bold" style={{ margin: 0 }}>My QR Code</h1>
        </div>
        <a href="dashboard.html" className="text-sm text-muted" style={{ textDecoration: "none" }}><i className="fas fa-arrow-left" /> Dashboard</a>
      </div>
      <div className="qr-card">
        {loading ? <div className="py-4"><div className="loader" /><p className="text-muted mt-2" style={{ fontSize: "0.85rem" }}>Loading your QR code...</p></div> :
          error ? <p className="text-red-500 py-4">{error}</p> :
          <div>
            <div className="heading"><i className="fas fa-qrcode" style={{ color: "var(--primary)" }} /> My QR Code</div>
            <div className="subheading">Scan to mark attendance</div>
            <div className="qr-container">
              {student?.student_id ? <div ref={qrRef} /> : <div style={{ width: 160, height: 160, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: "0.8rem" }}>No ID assigned</div>}
            </div>
            <div className="student-name">{student?.full_name || "—"}</div>
            <div className="student-id">{student?.student_id || "—"}</div>
          </div>}
      </div>
    </main>
  </>;
}
