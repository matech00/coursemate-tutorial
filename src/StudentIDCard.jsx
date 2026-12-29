import { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";

const pageStyles = String.raw`
        :root {
            --bg: #f9fafb; --card: #ffffff; --text: #111827;
            --border: #e5e7eb; --muted: #6b7280; --shadow: 0 2px 8px rgba(0,0,0,0.02);
            --hover-bg: #f3f4f6; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;
        }
        body.dark { --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --border: #334155; --muted: #94a3b8; --shadow: 0 2px 8px rgba(0,0,0,0.3); --hover-bg: #2d3748; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; transition: background 0.3s, color 0.3s; }
        .sidebar { position: fixed; top: 0; left: 0; width: 260px; height: 100%; background: var(--card); border-right: 1px solid var(--border); padding: 1.5rem; overflow-y: auto; z-index: 100; transition: transform 0.3s ease, background 0.3s, border 0.3s; }
        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }
        .sidebar .brand span { font-weight: 300; color: var(--text); }
        .sidebar nav a { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; color: var(--text); text-decoration: none; transition: background 0.2s, color 0.2s; font-size: 0.95rem; }
        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }
        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }
        .sidebar nav a i { width: 1.25rem; text-align: center; }
        .sidebar .logout-btn, .sidebar .theme-toggle { margin-top: 0.5rem; width: 100%; display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; background: none; border: none; cursor: pointer; font-size: 0.95rem; color: var(--text); transition: background 0.2s; }
        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }
        .sidebar .theme-toggle:hover { background: var(--hover-bg); }
        .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 99; display: none; }
        .sidebar-overlay.active { display: block; }
        .main-content { margin-left: 260px; padding: 1.5rem 2rem; min-height: 100vh; transition: background 0.3s; }
        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 2px solid var(--primary-light); }
        .topbar .menu-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem; }
        
        /* ID Card Layout - Rebuilt from screenshot */
        .card-wrapper { max-width: 800px; margin: 0 auto; display: flex; flex-wrap: wrap; gap: 2rem; justify-content: center; }
        .id-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; width: 320px; padding: 1.5rem; box-shadow: var(--shadow); transition: background 0.3s, border 0.3s; position: relative; display: flex; flex-direction: column; }
        .id-card .label-top { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); border-bottom: 1px solid var(--border); padding-bottom: 0.5rem; margin-bottom: 1rem; }
        .id-card .brand { font-size: 1.1rem; font-weight: 700; color: var(--primary); }
        .id-card .brand span { font-weight: 300; color: var(--text); }
        .id-card .id-badge { background: var(--primary); color: white; font-size: 0.6rem; font-weight: 700; padding: 0.15rem 0.6rem; border-radius: 999px; margin-left: auto; }
        .id-card .avatar { width: 90px; height: 90px; border-radius: 50%; border: 3px solid var(--primary); background: var(--primary-light); display: flex; align-items: center; justify-content: center; overflow: hidden; margin: 0 auto 0.75rem; font-size: 2.5rem; color: var(--primary); }
        .id-card .avatar img { width: 100%; height: 100%; object-fit: cover; }
        .id-card .name { font-size: 1.2rem; font-weight: 700; color: var(--text); text-align: center; }
        .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 1rem; }
        .details-grid .lbl { font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); font-weight: 600; }
        .details-grid .val { font-size: 0.85rem; font-weight: 600; color: var(--text); }
        .status-pill { margin: 1rem auto 0; padding: 0.2rem 1.2rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600; text-align: center; display: inline-block; }
        .status-pill.paid { background: #d1fae5; color: #065f46; }
        .status-pill.monthly { background: #fef3c7; color: #92400e; }
        .status-pill.expired { background: #fee2e2; color: #991b1b; }
        .status-pill.pending { background: #f3f4f6; color: #6b7280; }
        .footer-text { font-size: 0.6rem; color: var(--muted); text-align: center; margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 0.75rem; }
        
        /* Back Card */
        .back-card { align-items: center; text-align: center; }
        .back-card .qr-box { background: #f8fafc; border: 1px solid var(--border); border-radius: 12px; padding: 1rem; width: 100%; display: flex; justify-content: center; }
        .back-card .qr-box #qr-placeholder { display: flex; justify-content: center; min-height: 120px; align-items: center; }
        .back-card .scan-text { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); margin-top: 0.75rem; }
        .back-card .back-name { font-size: 1.1rem; font-weight: 700; color: var(--text); margin-top: 0.25rem; }
        .back-card .back-id { font-size: 0.8rem; color: var(--muted); }
        .back-card .back-status { font-size: 0.75rem; color: var(--muted); margin-top: 0.25rem; }
        
        /* Buttons */
        .action-bar { display: flex; gap: 1rem; justify-content: center; margin-top: 1.5rem; flex-wrap: wrap; }
        .btn { padding: 0.5rem 1.2rem; border-radius: 8px; font-weight: 600; border: none; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; }
        .btn-primary { background: var(--primary); color: white; }
        .btn-primary:hover { background: var(--primary-dark); }
        .btn-outline { background: transparent; border: 1px solid var(--border); color: var(--text); }
        .btn-outline:hover { background: var(--hover-bg); }
        .loader { width: 30px; height: 30px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .hidden { display: none !important; }
        .flex-center { display: flex; align-items: center; gap: 0.5rem; }
        .text-center { text-align: center; }
        .text-muted { color: var(--muted); }
        .mt-2 { margin-top: 0.5rem; }
        .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
        .w-full { width: 100%; }
        @media (max-width: 768px) { .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; } .sidebar.open { transform: translateX(0); } .main-content { margin-left: 0; padding: 1rem; } .topbar .menu-toggle { display: block; } .card-wrapper { flex-direction: column; align-items: center; } .id-card { width: 100%; max-width: 340px; } }
        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }
    `;

export default function StudentIDCard() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const qrRef = useRef(null);

  useEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) { window.location.href = "../login.html"; return; }
        const { data, error: studentError } = await supabase
          .from("students").select("*").eq("user_id", user.id).maybeSingle();
        if (studentError) throw studentError;
        if (!data || data.is_tutorial_student !== true) {
          window.location.replace("/student/logbook/shop.html");
          return;
        }
        if (!data.phone || !data.department || !data.program || !data.level) {
          const isGoogleUser = user.app_metadata?.provider === "google";
          window.location.replace(isGoogleUser ? "/complete-profile.html?source=tutorial" : "/register.html?source=tutorial&resume=1");
          return;
        }
        if (!["paid", "monthly_active"].includes(data.payment_status)) {
          window.location.replace("/payment.html");
          return;
        }
        if (active) setStudent(data);
      } catch (err) {
        if (active) setError(err.message || "Failed to load ID card.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const status = student?.payment_status || "pending";
  const statusClass = ({ paid: "paid", monthly_active: "monthly", expired: "expired", pending: "pending" })[status] || "pending";
  const statusLabel = ({ paid: "Fully Paid", monthly_active: "Monthly Active", expired: "Expired", pending: "Pending" })[status] || "Pending";

  useEffect(() => {
    const target = qrRef.current;
    if (!student?.student_id || !target || !window.QRCode) return;
    target.replaceChildren();
    new window.QRCode(target, {
      text: student.student_id, width: 120, height: 120,
      colorDark: "#008751", colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    });
    return () => target.replaceChildren();
  }, [student]);

  const captureCard = async () => {
    if (!window.html2canvas) throw new Error("Card image service is unavailable. Please refresh and try again.");
    const element = document.getElementById("card-to-download");
    if (!element) throw new Error("The ID card is not ready yet.");
    return window.html2canvas(element, { scale: 2, useCORS: true });
  };

  const downloadCard = async () => {
    try {
      const canvas = await captureCard();
      const link = document.createElement("a");
      link.download = "CourseMate_ID_Card.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) { alert(err.message || "Unable to download the ID card."); }
  };

  const shareCard = async () => {
    try {
      const canvas = await captureCard();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Could not prepare the ID card image.");
      if (navigator.share && navigator.canShare?.({ files: [new File([blob], "CourseMate_ID_Card.png", { type: "image/png" })] })) {
        await navigator.share({ title: "CourseMate ID Card", files: [new File([blob], "CourseMate_ID_Card.png", { type: "image/png" })] });
      } else {
        alert("Share not supported on this browser. Please download the image.");
      }
    } catch (err) {
      if (err.name !== "AbortError") alert(err.message || "Unable to share the ID card.");
    }
  };

  const toggleTheme = () => {
    const next = !dark; setDark(next); localStorage.setItem("theme", next ? "dark" : "light");
  };
  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "../login.html";
  };

  return <>
    <style>{pageStyles}</style>
    <div className={`sidebar-overlay ${menuOpen ? "active" : ""}`} onClick={() => setMenuOpen(false)} />
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        <a href="dashboard.html"><i className="fas fa-home" /> Dashboard</a>
        <a href="profile.html"><i className="fas fa-user" /> Profile</a>
        <a href="settings.html"><i className="fas fa-cog" /> Settings</a>
        <a href="payments.html"><i className="fas fa-credit-card" /> Payments</a>
        <a href="attendance.html"><i className="fas fa-clipboard-list" /> Attendance</a>
        <a href="qr.html"><i className="fas fa-qrcode" /> My QR Code</a>
        <a href="id-card.html" className="active"><i className="fas fa-id-card" /> ID Card</a>
      </nav>
      <button className="theme-toggle" onClick={toggleTheme}><i className={dark ? "fas fa-sun" : "fas fa-moon"} /> {dark ? "Light Mode" : "Dark Mode"}</button>
      <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>
    <main className="main-content">
      <div className="topbar">
        <div className="flex-center"><button className="menu-toggle" onClick={() => setMenuOpen(v => !v)}><i className="fas fa-bars" /></button><h1 className="text-xl font-bold" style={{margin:0}}>My ID Card</h1></div>
      </div>
      {loading && <div className="text-center py-8"><div className="loader" /><p className="text-muted mt-2">Loading ID card...</p></div>}
      {!loading && error && <div className="text-center py-8"><p className="text-red-500">{error}</p></div>}
      {!loading && student && <div id="id-card-wrapper">
        <div id="card-to-download" className="card-wrapper">
          <div className="id-card">
            <div className="flex-center" style={{justifyContent:"space-between"}}><div className="brand">Course<span>Mate</span></div><span className="id-badge">ID</span></div>
            <div className="label-top" style={{marginTop:"0.5rem"}}>FRONT</div>
            <div className="avatar">{student.avatar_url ? <img src={student.avatar_url + "?t=" + Date.now()} alt="Avatar" /> : <i className="fas fa-user-graduate" />}</div>
            <div className="name">{student.full_name || "Student"}</div>
            <div className="details-grid">
              <div><div className="lbl">Student ID</div><div className="val">{student.student_id || "—"}</div></div>
              <div><div className="lbl">Department</div><div className="val">{student.department || "—"}</div></div>
              <div><div className="lbl">Program</div><div className="val">{student.program || "—"}</div></div>
              <div><div className="lbl">Level</div><div className="val">{student.level || "—"}</div></div>
            </div>
            <div className="text-center"><span className={`status-pill ${statusClass}`}>{statusLabel}</span></div>
            <div className="footer-text">Valid ID • Present this card when attending sessions</div>
          </div>
          <div className="id-card back-card">
            <div className="flex-center" style={{justifyContent:"space-between"}}><div className="brand">Course<span>Mate</span></div><span className="id-badge">ID</span></div>
            <div className="label-top" style={{marginTop:"0.5rem"}}>BACK</div>
            <div className="qr-box"><div ref={qrRef} id="qr-placeholder">{student.student_id ? <span className="text-muted" style={{fontSize:"0.8rem"}}>Loading...</span> : <span style={{fontSize:"0.8rem",color:"#94a3b8"}}>No ID assigned</span>}</div></div>
            <div className="scan-text">SCAN TO VERIFY IDENTITY</div>
            <div className="back-name">{student.full_name || "Student"}</div>
            <div className="back-id">{student.student_id || "—"}</div>
            <div className="back-status">Status: <span>{statusLabel}</span></div>
          </div>
        </div>
        <div className="action-bar">
          <button className="btn btn-primary" onClick={downloadCard}><i className="fas fa-download" /> Download</button>
          <button className="btn btn-outline" onClick={shareCard}><i className="fas fa-share-alt" /> Share</button>
        </div>
      </div>}
    </main>
  </>;
}
