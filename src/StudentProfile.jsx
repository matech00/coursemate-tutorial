import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

const profileStyles="\n        /* ===== LIGHT & DARK THEME ===== */\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, -apple-system, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: transform 0.3s ease, background 0.3s, border 0.3s;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            color: var(--text);\n            text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            background: none;\n            border: none;\n            cursor: pointer;\n            font-size: 0.95rem;\n            color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed;\n            inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            margin-bottom: 1.5rem;\n            flex-wrap: wrap;\n            gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none;\n            border: none;\n            font-size: 1.5rem;\n            color: var(--text);\n            cursor: pointer;\n            padding: 0.25rem 0.5rem;\n        }\n        .topbar .edit-link {\n            font-size: 0.9rem;\n            color: var(--primary);\n            text-decoration: none;\n            display: flex;\n            align-items: center;\n            gap: 0.3rem;\n            font-weight: 500;\n        }\n        .topbar .edit-link:hover { color: var(--primary-dark); }\n        .profile-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 16px;\n            padding: 1.75rem;\n            max-width: 700px;\n            margin: 0 auto;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s;\n        }\n        .profile-avatar {\n            width: 100px;\n            height: 100px;\n            border-radius: 50%;\n            border: 3px solid var(--primary);\n            background: var(--primary-light);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            overflow: hidden;\n            font-size: 40px;\n            color: var(--primary);\n            margin: 0 auto 1rem;\n        }\n        .profile-avatar img { width: 100%; height: 100%; object-fit: cover; }\n        .profile-name {\n            text-align: center;\n            font-size: 1.3rem;\n            font-weight: 700;\n            color: var(--text);\n        }\n        .profile-id {\n            text-align: center;\n            font-size: 0.9rem;\n            color: var(--muted);\n            margin-top: 0.1rem;\n        }\n        .profile-status {\n            text-align: center;\n            margin-top: 0.5rem;\n        }\n        .badge {\n            display: inline-block;\n            padding: 0.15rem 0.75rem;\n            border-radius: 999px;\n            font-size: 0.7rem;\n            font-weight: 600;\n        }\n        .badge-paid { background: #d1fae5; color: #065f46; }\n        .badge-monthly { background: #fef3c7; color: #92400e; }\n        .badge-expired { background: #fee2e2; color: #991b1b; }\n        .badge-pending { background: #f3f4f6; color: #6b7280; }\n        .info-grid {\n            display: grid;\n            grid-template-columns: 1fr 1fr;\n            gap: 0.75rem 1.5rem;\n            margin-top: 1.25rem;\n            padding-top: 1.25rem;\n            border-top: 1px solid var(--border);\n        }\n        @media (max-width: 480px) { .info-grid { grid-template-columns: 1fr; } }\n        .info-item label {\n            font-size: 0.65rem;\n            text-transform: uppercase;\n            letter-spacing: 0.04em;\n            color: var(--muted);\n            font-weight: 600;\n        }\n        .info-item .value {\n            font-size: 1rem;\n            font-weight: 500;\n            color: var(--text);\n        }\n        .attendance-stats {\n            text-align: center;\n            margin-top: 1.25rem;\n            padding-top: 1rem;\n            border-top: 1px solid var(--border);\n            font-size: 0.9rem;\n            color: var(--muted);\n        }\n        .attendance-stats i { color: var(--primary); margin-right: 0.4rem; }\n        .attendance-stats span { font-weight: 600; color: var(--primary); }\n        .loader {\n            width: 30px;\n            height: 30px;\n            border: 3px solid var(--border);\n            border-top-color: var(--primary);\n            border-radius: 50%;\n            animation: spin 0.8s linear infinite;\n            margin: 0 auto;\n        }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .text-center { text-align: center; }\n        .text-muted { color: var(--muted); }\n        .text-sm { font-size: 0.875rem; }\n        .py-8 { padding-top: 2rem; padding-bottom: 2rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .mt-4 { margin-top: 1rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .text-red-500 { color: #ef4444; }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n        .text-primary { color: var(--primary); }\n        .bg-primary-light { background: var(--primary-light); }\n        .font-bold { font-weight: 700; }\n        .font-semibold { font-weight: 600; }\n        .text-xl { font-size: 1.25rem; }\n        .gap-2 { gap: 0.5rem; }\n    ";
const links = [
 ["dashboard.html","fa-home","Dashboard"],["profile.html","fa-user","Profile"],
 ["settings.html","fa-cog","Settings"],["payments.html","fa-credit-card","Payments"],
 ["attendance.html","fa-clipboard-list","Attendance"],["qr.html","fa-qrcode","My QR Code"],
 ["id-card.html","fa-id-card","ID Card"]
];

export default function StudentProfile(){
 const [student,setStudent]=useState(null);
 const [attendance,setAttendance]=useState({present:0,total:0});
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [dark,setDark]=useState(false);
 const [sidebarOpen,setSidebarOpen]=useState(false);
 useEffect(()=>{
  let active=true;
  const stored=localStorage.getItem("theme")==="dark";
  setDark(stored);document.body.classList.toggle("dark",stored);
  const resize=()=>{if(window.innerWidth>768)setSidebarOpen(false);};
  window.addEventListener("resize",resize);
  (async()=>{
   try{
    const {data:{user},error:userError}=await supabase.auth.getUser();
    if(userError)throw userError;
    if(!user){window.location.replace("/login.html");return;}
    const {data,error:studentError}=await supabase.from("students").select("*").eq("user_id",user.id).single();
    if(studentError||!data)throw studentError||new Error("Profile not found.");
    if(data.is_tutorial_student!==true){window.location.replace("/student/logbook/shop.html");return;}
    if(!data.phone||!data.department||!data.program||!data.level){
     const isGoogleUser=user.app_metadata?.provider==="google";
     window.location.replace(isGoogleUser?"/complete-profile.html?source=tutorial":"/register.html?source=tutorial&resume=1");
     return;
    }
    if(!["paid","monthly_active"].includes(data.payment_status)){window.location.replace("/payment.html");return;}
    if(!active)return;
    setStudent({...data,email:data.email||user.email||""});
    const {data:rows,error:attendanceError}=await supabase.from("attendance").select("status").eq("student_id",data.id);
    if(!attendanceError&&rows&&active)setAttendance({total:rows.length,present:rows.filter(row=>row.status==="present").length});
   }catch(err){if(active)setError(err.message||"Failed to load profile.");}
   finally{if(active)setLoading(false);}
  })();
  return()=>{active=false;window.removeEventListener("resize",resize);};
 },[]);
 const toggleTheme=()=>setDark(value=>{const next=!value;localStorage.setItem("theme",next?"dark":"light");document.body.classList.toggle("dark",next);return next;});
 const logout=async()=>{try{await supabase.auth.signOut();}finally{window.location.href="/login.html";}};
 const statusMap={paid:["Fully Paid","badge-paid"],monthly_active:["Monthly Active","badge-monthly"],expired:["Expired","badge-expired"],pending:["Pending","badge-pending"]};
 const status=statusMap[student&&student.payment_status]||statusMap.pending;
 const percentage=attendance.total?Math.round(attendance.present/attendance.total*100):0;
 return <>
  <style>{profileStyles}</style>
  <div className={"sidebar-overlay "+(sidebarOpen?"active":"")} onClick={()=>setSidebarOpen(false)}/>
  <aside className={"sidebar "+(sidebarOpen?"open":"")}>
   <div className="brand">Course<span>Mate</span></div>
   <nav>{links.map(item=><a key={item[0]} href={item[0]} className={item[0]==="profile.html"?"active":""}><i className={"fas "+item[1]}/>{item[2]}</a>)}</nav>
   <button className="theme-toggle" onClick={toggleTheme}><i className={"fas "+(dark?"fa-sun":"fa-moon")}/>{dark?"Light Mode":"Dark Mode"}</button>
   <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt"/>Logout</button>
  </aside>
  <main className="main-content">
   <div className="topbar">
    <div className="flex-center"><button className="menu-toggle" onClick={()=>setSidebarOpen(v=>!v)}><i className="fas fa-bars"/></button><h1 className="text-xl font-bold" style={{margin:0}}>My Profile</h1></div>
    <a href="settings.html" className="edit-link"><i className="fas fa-edit"/> Edit Profile</a>
   </div>
   <section className="profile-card">
    {loading?<div className="text-center py-8"><div className="loader"/><p className="text-muted mt-2" style={{fontSize:"0.9rem"}}>Loading profile...</p></div>:error?<p className="text-red-500 text-center">{error}</p>:student&&<>
     <div className="profile-avatar">{student.avatar_url?<img src={student.avatar_url} alt="Profile avatar" onError={e=>{e.currentTarget.style.display="none";}}/>:<i className="fas fa-user-graduate"/>}</div>
     <div className="profile-name">{student.full_name||"—"}</div>
     <div className="profile-id">Student ID: {student.student_id||"—"}</div>
     <div className="profile-status"><span className={"badge "+status[1]}>{status[0]}</span></div>
     <div className="info-grid">
      {[["Email",student.email],["Phone",student.phone],["Department",student.department],["Program",student.program],["Level",student.level],["Joined",student.created_at?new Date(student.created_at).toLocaleDateString():"—"]].map(item=><div className="info-item" key={item[0]}><label>{item[0]}</label><div className="value">{item[1]||"—"}</div></div>)}
     </div>
     <div className="attendance-stats"><i className="fas fa-calendar-check"/> Attendance: <span>{percentage}% ({attendance.present}/{attendance.total})</span></div>
    </>}
   </section>
  </main>
 </>;
}
