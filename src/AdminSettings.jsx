import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";

const pageStyles = "\n        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');\n* { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n            --input-bg: #ffffff;\n            --input-border: #d1d5db;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n            --input-bg: #2d3748;\n            --input-border: #4a5568;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n\n        /* ===== TOAST ===== */\n        #toast-container {\n            position: fixed;\n            top: 20px;\n            right: 20px;\n            z-index: 9999;\n            display: flex;\n            flex-direction: column;\n            gap: 10px;\n            max-width: 380px;\n            width: 100%;\n            pointer-events: none;\n        }\n        .toast-item {\n            background: var(--card);\n            padding: 16px 20px;\n            border-radius: 10px;\n            box-shadow: 0 4px 12px rgba(0,0,0,0.15);\n            border-left: 5px solid;\n            display: flex;\n            align-items: center;\n            gap: 12px;\n            pointer-events: auto;\n            animation: slideInRight 0.4s ease;\n            transition: opacity 0.3s ease;\n        }\n        .toast-item.success { border-left-color: var(--primary); }\n        .toast-item.error { border-left-color: #e53e3e; }\n        .toast-item.warning { border-left-color: #d69e2e; }\n        .toast-item.info { border-left-color: #3182ce; }\n        .toast-item .icon { font-size: 1.2rem; }\n        .toast-item .message { flex: 1; font-size: 0.9rem; color: var(--text); }\n        .toast-item .close-btn { cursor: pointer; color: var(--muted); }\n        .toast-item .close-btn:hover { color: var(--text); }\n        @keyframes slideInRight {\n            from { transform: translateX(100%); opacity: 0; }\n            to { transform: translateX(0); opacity: 1; }\n        }\n        .toast-item.hiding { opacity: 0; transform: translateX(100%); }\n\n        /* ===== SIDEBAR ===== */\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: background 0.3s, border 0.3s, transform 0.3s ease;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex; align-items: center; gap: 0.75rem;\n            padding: 0.6rem 1rem; border-radius: 10px;\n            color: var(--text); text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex; align-items: center; gap: 0.75rem;\n            padding: 0.6rem 1rem; border-radius: 10px;\n            background: none; border: none; cursor: pointer;\n            font-size: 0.95rem; color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed; inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n\n        /* ===== MAIN ===== */\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex; align-items: center; justify-content: space-between;\n            margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none; border: none; font-size: 1.5rem;\n            color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem;\n        }\n\n        /* ===== NOTIFICATION BELL ===== */\n        .notif-wrapper { position: relative; }\n        .notif-wrapper .bell-btn {\n            background: none; border: none; font-size: 1.3rem;\n            color: var(--text); cursor: pointer; padding: 0.4rem;\n            border-radius: 50%; transition: background 0.2s;\n        }\n        .notif-wrapper .bell-btn:hover { background: var(--primary-light); }\n        .notif-badge {\n            position: absolute; top: -4px; right: -4px;\n            background: #ef4444; color: white; font-size: 0.6rem;\n            font-weight: 600; padding: 0.1rem 0.4rem; border-radius: 999px;\n            display: none;\n        }\n        .notif-badge.show { display: inline-block; }\n        .notif-dropdown {\n            position: absolute; right: 0; top: 2.8rem; width: 320px;\n            max-height: 400px; overflow-y: auto;\n            background: var(--card); border-radius: 12px;\n            box-shadow: 0 12px 40px rgba(0,0,0,0.12);\n            border: 1px solid var(--border); display: none; z-index: 50;\n        }\n        .notif-dropdown.active { display: block; }\n        .notif-item {\n            padding: 0.75rem 1rem; border-bottom: 1px solid var(--border);\n            cursor: default;\n        }\n        .notif-item.unread { background: var(--primary-light); border-left: 3px solid var(--primary); }\n        .notif-item .title { font-weight: 600; font-size: 0.9rem; color: var(--text); }\n        .notif-item .msg { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }\n        .notif-item .time { font-size: 0.65rem; color: var(--muted); margin-top: 0.2rem; }\n        .notif-item .mark-read { font-size: 0.65rem; color: var(--primary); cursor: pointer; float: right; }\n        .notif-empty { padding: 1.5rem; text-align: center; color: var(--muted); }\n\n        /* ===== CARDS ===== */\n        .card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 16px;\n            padding: 1.25rem;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s, box-shadow 0.2s;\n            margin-bottom: 1.25rem;\n        }\n        .card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.08); }\n        .card-title {\n            font-size: 1.05rem;\n            font-weight: 600;\n            color: var(--text);\n            margin-bottom: 1rem;\n            display: flex;\n            align-items: center;\n            gap: 0.5rem;\n        }\n\n        /* ===== INPUTS & BUTTONS ===== */\n        .input-field {\n            background: var(--input-bg);\n            border: 1px solid var(--input-border);\n            color: var(--text);\n            border-radius: 8px;\n            padding: 0.5rem 0.75rem;\n            font-size: 0.9rem;\n            transition: border 0.2s, box-shadow 0.2s;\n            width: 100%;\n        }\n        .input-field:focus {\n            outline: none;\n            border-color: var(--primary);\n            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);\n        }\n        .input-field:disabled {\n            opacity: 0.6;\n            cursor: not-allowed;\n        }\n\n        .btn {\n            padding: 0.5rem 1rem;\n            border: none;\n            border-radius: 8px;\n            font-weight: 500;\n            cursor: pointer;\n            transition: background 0.2s;\n            font-size: 0.85rem;\n            display: inline-flex;\n            align-items: center;\n            justify-content: center;\n            gap: 0.4rem;\n            white-space: nowrap;\n        }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-secondary { background: var(--border); color: var(--text); }\n        .btn-secondary:hover { background: var(--hover-bg); }\n        .btn-sm { padding: 0.35rem 0.8rem; font-size: 0.8rem; }\n\n        .input-group {\n            display: flex;\n            gap: 0.5rem;\n            flex-wrap: wrap;\n        }\n        .input-group input, .input-group select {\n            flex: 1;\n            min-width: 150px;\n            background: var(--input-bg);\n            border: 1px solid var(--input-border);\n            color: var(--text);\n            border-radius: 8px;\n            padding: 0.5rem 0.6rem;\n            font-size: 0.85rem;\n        }\n        .input-group input:focus, .input-group select:focus {\n            outline: none;\n            border-color: var(--primary);\n            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);\n        }\n        .input-group .btn {\n            flex-shrink: 0;\n        }\n\n        /* ===== FEE DISPLAY ===== */\n        .fee-display {\n            display: grid;\n            grid-template-columns: 1fr 1fr;\n            gap: 1rem;\n        }\n        .fee-display .fee-item {\n            background: var(--primary-light);\n            border-radius: 10px;\n            padding: 1rem;\n            text-align: center;\n        }\n        .fee-display .fee-item .amount {\n            font-size: 1.5rem;\n            font-weight: 700;\n            color: var(--primary);\n        }\n        .fee-display .fee-item .label {\n            font-size: 0.85rem;\n            color: var(--muted);\n        }\n        .fee-display .fee-item .note {\n            font-size: 0.75rem;\n            color: var(--muted);\n            margin-top: 0.25rem;\n        }\n\n        /* ===== COURSES & PROGRAMS ===== */\n        .course-grid {\n            display: grid;\n            grid-template-columns: 1fr 1fr;\n            gap: 1.25rem;\n        }\n        .course-box {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 12px;\n            padding: 1rem;\n        }\n        .course-box .box-title {\n            font-weight: 600;\n            font-size: 0.95rem;\n            color: var(--text);\n            margin-bottom: 0.75rem;\n            display: flex;\n            align-items: center;\n            gap: 0.5rem;\n        }\n        .course-box .box-title .count {\n            background: var(--primary-light);\n            color: var(--primary);\n            padding: 0.05rem 0.5rem;\n            border-radius: 999px;\n            font-size: 0.7rem;\n            font-weight: 500;\n        }\n        .list-item {\n            display: flex;\n            justify-content: space-between;\n            align-items: center;\n            padding: 0.4rem 0.5rem;\n            border-bottom: 1px solid var(--border);\n            font-size: 0.85rem;\n            color: var(--text);\n        }\n        .list-item:last-child {\n            border-bottom: none;\n        }\n        .list-item .tag {\n            background: var(--border);\n            padding: 0.05rem 0.4rem;\n            border-radius: 999px;\n            font-size: 0.6rem;\n            color: var(--muted);\n        }\n        .max-h-48 {\n            max-height: 12rem;\n            overflow-y: auto;\n        }\n\n        /* ===== RESPONSIVE ===== */\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .notif-dropdown { width: 280px; right: -0.5rem; }\n            .course-grid { grid-template-columns: 1fr; }\n            .fee-display { grid-template-columns: 1fr; }\n            .input-group {\n                flex-direction: column;\n            }\n            .input-group input, .input-group select {\n                min-width: 100%;\n                width: 100%;\n            }\n            .input-group .btn {\n                width: 100%;\n                justify-content: center;\n            }\n            .btn {\n                white-space: normal;\n            }\n        }\n        \n        @media (min-width: 769px) {\n            .sidebar-overlay { display: none !important; }\n        }\n        \n        /* Responsive grid for settings */\n        .settings-grid {\n            display: grid;\n            grid-template-columns: 1fr 1fr;\n            gap: 1.25rem;\n        }\n        @media (max-width: 768px) {\n            .settings-grid {\n                grid-template-columns: 1fr;\n            }\n        }\n\n        .mt-4 { margin-top: 1rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .mb-2 { margin-bottom: 0.5rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .text-sm { font-size: 0.875rem; }\n        .text-xs { font-size: 0.75rem; }\n        .text-center { text-align: center; }\n        .flex { display: flex; }\n        .items-center { align-items: center; }\n        .justify-between { justify-content: space-between; }\n        .gap-2 { gap: 0.5rem; }\n        .gap-3 { gap: 0.75rem; }\n        .w-full { width: 100%; }\n        .hidden { display: none; }\n        .block { display: block; }\n        .text-primary-500 { color: var(--primary); }\n        .text-red-500 { color: #ef4444; }\n        .text-gray-500 { color: var(--muted); }\n        .text-gray-400 { color: var(--muted); opacity: 0.7; }\n        .text-muted { color: var(--muted); }\n    ";
const initialSchedule = { class_start_time: "10:00", class_end_time: "15:00", grace_minutes: "30", grace_days: "3" };
const money = value => "₦" + Number(value || 0).toLocaleString("en-NG");

export default function AdminSettings() {
  const [departments,setDepartments]=useState([]);
  const [programs,setPrograms]=useState([]);
  const [fees,setFees]=useState({full_fee:20000,monthly_fee:5000});
  const [schedule,setSchedule]=useState(initialSchedule);
  const [profile,setProfile]=useState({full_name:"",email:"",password:""});
  const [notifications,setNotifications]=useState([]);
  const [user,setUser]=useState(null);
  const [isSuper,setIsSuper]=useState(false);
  const [newDepartment,setNewDepartment]=useState("");
  const [newProgram,setNewProgram]=useState("");
  const [programDepartment,setProgramDepartment]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState("");
  const [toast,setToast]=useState(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const [notificationsOpen,setNotificationsOpen]=useState(false);
  const [dark,setDark]=useState(()=>localStorage.getItem("theme")==="dark");
  const notify=useCallback((message,type="info")=>{setToast({message,type});window.setTimeout(()=>setToast(null),3500);},[]);
  useEffect(()=>{document.body.classList.toggle("dark",dark);localStorage.setItem("theme",dark?"dark":"light");return()=>document.body.classList.remove("dark");},[dark]);
  const loadAll=useCallback(async()=>{
    setLoading(true);
    try{
      const {data:{user:currentUser},error:userError}=await supabase.auth.getUser();
      if(userError)throw userError;
      if(!currentUser){window.location.href="../login.html";return;}
      setUser(currentUser);
      const [adminRes,deptRes,programRes,feeRes,scheduleRes,notificationRes]=await Promise.all([
        supabase.from("admins").select("role,full_name,email").eq("user_id",currentUser.id).single(),
        supabase.from("departments").select("*").order("name"),
        supabase.from("programs").select("*, departments(name)").order("name"),
        supabase.from("settings").select("*").in("key",["full_fee","monthly_fee"]),
        supabase.from("settings").select("*").in("key",["class_start_time","class_end_time","grace_minutes","grace_days"]),
        supabase.from("notifications").select("*").eq("user_id",currentUser.id).order("created_at",{ascending:false})
      ]);
      if(adminRes.error)throw adminRes.error;
      if(deptRes.error)throw deptRes.error;
      if(programRes.error)throw programRes.error;
      setIsSuper(adminRes.data?.role==="super_admin");
      setDepartments(deptRes.data||[]);
      setPrograms(programRes.data||[]);
      const feeMap=Object.fromEntries((feeRes.data||[]).map(x=>[x.key,x.value]));
      setFees({full_fee:feeMap.full_fee||20000,monthly_fee:feeMap.monthly_fee||5000});
      const scheduleMap=Object.fromEntries((scheduleRes.data||[]).map(x=>[x.key,x.value]));
      setSchedule({...initialSchedule,...scheduleMap});
      setProfile({full_name:adminRes.data?.full_name||currentUser.user_metadata?.full_name||"",email:adminRes.data?.email||currentUser.email||"",password:""});
      setNotifications(notificationRes.data||[]);
    }catch(error){notify("Could not load settings: "+error.message,"error");}
    finally{setLoading(false);}
  },[notify]);
  useEffect(()=>{loadAll();},[loadAll]);
  const unread=useMemo(()=>notifications.filter(n=>!n.is_read).length,[notifications]);
  const addDepartment=async()=>{
    const name=newDepartment.trim();if(!name){notify("Enter a department name.","error");return;}
    if(departments.some(d=>d.name.toLowerCase()===name.toLowerCase())){notify(`Department "${name}" already exists.`,"warning");return;}
    setSaving("department");
    const {error}=await supabase.from("departments").insert([{name}]);
    setSaving("");
    if(error){notify("Failed to add department.","error");return;}
    setNewDepartment("");notify(`Department "${name}" added.`,"success");await loadAll();
  };
  const addProgram=async()=>{
    const name=newProgram.trim();if(!programDepartment){notify("Select a department.","error");return;}if(!name){notify("Enter a program name.","error");return;}
    if(programs.some(p=>p.department_id===programDepartment&&p.name.toLowerCase()===name.toLowerCase())){notify(`Program "${name}" already exists in this department.`,"warning");return;}
    setSaving("program");
    const {error}=await supabase.from("programs").insert([{department_id:programDepartment,name}]);
    setSaving("");
    if(error){notify("Failed to add program.","error");return;}
    setNewProgram("");notify(`Program "${name}" added.`,"success");await loadAll();
  };
  const saveSchedule=async()=>{
    if(!schedule.class_start_time||!schedule.class_end_time||schedule.grace_minutes===""||schedule.grace_days===""){notify("Please fill in all fields.","error");return;}
    setSaving("schedule");
    try{for(const [key,value] of Object.entries(schedule)){const {error}=await supabase.from("settings").upsert({key,value:String(value)},{onConflict:"key"});if(error)throw error;}notify("Class schedule saved.","success");}
    catch(error){notify("Failed to save schedule: "+error.message,"error");}
    finally{setSaving("");}
  };
  const saveProfile=async event=>{
    event.preventDefault();
    const fullName=profile.full_name.trim(),email=profile.email.trim(),password=profile.password.trim();
    if(!fullName||!email){notify("Name and email are required.","error");return;}
    if(!user){notify("You must be logged in.","error");return;}
    if(password&&password.length<6){notify("Password must be at least 6 characters.","error");return;}
    setSaving("profile");
    try{
      const updates={data:{full_name:fullName}};if(password)updates.password=password;
      const {error:authError}=await supabase.auth.updateUser(updates);
      if(authError&&!authError.message.includes("New password should be different from the old password"))throw authError;
      const {error}=await supabase.from("admins").update({full_name:fullName,email}).eq("user_id",user.id);
      if(error)throw error;
      setProfile(p=>({...p,password:""}));notify("Profile updated successfully!","success");
    }catch(error){notify("Failed to update profile: "+error.message,"error");}
    finally{setSaving("");}
  };
  const markRead=async id=>{const {error}=await supabase.from("notifications").update({is_read:true}).eq("id",id);if(error){notify("Could not mark notification as read.","error");return;}setNotifications(items=>items.map(n=>n.id===id?{...n,is_read:true}:n));};
  const logout=async()=>{await supabase.auth.signOut();window.location.href="../login.html";};
  const setField=(key,value)=>setSchedule(s=>({...s,[key]:value}));
  return <><style>{pageStyles}</style>
    <div className="sidebar-overlay" style={{display:menuOpen?"block":undefined}} onClick={()=>setMenuOpen(false)} />
    <aside className={`sidebar ${menuOpen?"open":""}`}>
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        <a href="dashboard.html"><i className="fas fa-home"/> Dashboard</a><a href="students.html"><i className="fas fa-users"/> Students</a>
        <a href="payments.html"><i className="fas fa-credit-card"/> Payments</a><a href="attendance.html"><i className="fas fa-clipboard-list"/> Attendance</a>
        <a href="analytics.html"><i className="fas fa-chart-bar"/> Progress</a><a href="announcements.html"><i className="fas fa-bullhorn"/> Announcements</a>
        <a href="settings.html" className="active"><i className="fas fa-cog"/> Settings</a><a href="flyer.html"><i className="fas fa-print"/> Print Flyer</a>
        <a href="/admin/print-orders.html" className="menu-item"><i className="fas fa-print"/> Logbook Print Queue</a>
        {isSuper&&<a href="super-settings.html"><i className="fas fa-crown"/> Super Admin</a>}
      </nav>
      <button className="theme-toggle" onClick={()=>setDark(v=>!v)}><i className={dark?"fas fa-sun":"fas fa-moon"}/> {dark?"Light Mode":"Dark Mode"}</button>
      <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt"/> Logout</button>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="flex items-center gap-3"><button className="menu-toggle" onClick={()=>setMenuOpen(v=>!v)}><i className="fas fa-bars"/></button><h1 style={{margin:0}}>Settings</h1></div>
        <div className="flex items-center gap-3 flex-wrap"><div className="notif-wrapper"><button className="bell-btn" onClick={()=>setNotificationsOpen(v=>!v)}><i className="fas fa-bell"/></button><span className={`notif-badge ${unread?"show":""}`}>{unread}</span>
          {notificationsOpen&&<div className="notif-dropdown active">{notifications.length?notifications.map(n=><div className={`notif-item ${!n.is_read?"unread":""}`} key={n.id}><div className="title">{n.title}</div><div className="msg">{n.message}</div><div className="time">{new Date(n.created_at).toLocaleString()}</div>{!n.is_read&&<button className="mark-read" onClick={()=>markRead(n.id)}>Mark as read</button>}</div>):<div className="notif-empty">No notifications</div>}</div>}
        </div><button onClick={loadAll} className="btn btn-secondary btn-sm"><i className="fas fa-sync"/> Reload</button></div>
      </header>
      {loading?<div className="card">Loading settings...</div>:<>
        <section className="card"><div className="card-title"><i className="fas fa-graduation-cap text-primary-500"/> Courses &amp; Programs</div>
          <div className="course-grid"><div className="course-box"><div className="box-title"><i className="fas fa-building text-primary-500"/> Departments <span className="count">{departments.length}</span></div>
            <div className="max-h-48 mb-3">{departments.length?departments.map(d=><div className="list-item" key={d.id}><span>{d.name}</span></div>):<p className="text-sm text-gray-400">No departments added yet.</p>}</div>
            <div className="input-group"><input className="input-field" value={newDepartment} onChange={e=>setNewDepartment(e.target.value)} placeholder="Enter department..."/><button onClick={addDepartment} disabled={saving==="department"} className="btn btn-primary btn-sm">Add</button></div>
          </div><div className="course-box"><div className="box-title"><i className="fas fa-book-open text-primary-500"/> Programs <span className="count">{programs.length}</span></div>
            <div className="input-group mb-2"><select className="input-field" value={programDepartment} onChange={e=>setProgramDepartment(e.target.value)}><option value="">Select Department</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
              <input className="input-field" value={newProgram} onChange={e=>setNewProgram(e.target.value)} placeholder="Enter program..."/><button onClick={addProgram} disabled={saving==="program"} className="btn btn-primary btn-sm">Add</button></div>
            <div className="max-h-48">{programs.length?programs.map(p=><div className="list-item" key={p.id}><span>{p.name} <span className="text-xs text-gray-400">({p.departments?.name||"Unknown"})</span></span></div>):<p className="text-sm text-gray-400">No programs added yet.</p>}</div>
          </div></div>
        </section>
        <div className="settings-grid"><section className="card"><div className="card-title"><i className="fas fa-money-bill-wave text-primary-500"/> Fee Structure <span className="text-xs text-gray-400">(View Only)</span></div>
          <div className="fee-display"><div className="fee-item"><div className="label">Full Payment</div><div className="amount">{money(fees.full_fee)}</div><div className="note">per student</div></div><div className="fee-item"><div className="label">Monthly Payment</div><div className="amount">{money(fees.monthly_fee)}</div><div className="note">per month</div></div></div>
          <p className="text-xs text-gray-400 mt-2"><i className="fas fa-info-circle"/> Only Super Admin can edit fee structure.</p></section>
          <section className="card"><div className="card-title"><i className="fas fa-clock text-primary-500"/> Class Schedule</div>
            <div className="space-y-2"><label className="block text-sm">Class Start Time<input type="time" className="input-field" value={schedule.class_start_time} onChange={e=>setField("class_start_time",e.target.value)}/></label>
              <label className="block text-sm">Class End Time<input type="time" className="input-field" value={schedule.class_end_time} onChange={e=>setField("class_end_time",e.target.value)}/></label>
              <label className="block text-sm">Grace Period (minutes)<input type="number" className="input-field" value={schedule.grace_minutes} onChange={e=>setField("grace_minutes",e.target.value)}/></label>
              <label className="block text-sm">Grace Days<input type="number" className="input-field" value={schedule.grace_days} onChange={e=>setField("grace_days",e.target.value)}/></label>
              <button onClick={saveSchedule} disabled={saving==="schedule"} className="btn btn-primary w-full mt-2">Save Schedule</button></div>
          </section></div>
        <section className="card"><div className="card-title"><i className="fas fa-user-edit text-primary-500"/> Admin Profile</div><form onSubmit={saveProfile}>
          <div className="settings-grid"><label className="text-sm">Full Name<input className="input-field" value={profile.full_name} onChange={e=>setProfile(p=>({...p,full_name:e.target.value}))} placeholder="Your full name"/></label>
            <label className="text-sm">Email<input type="email" className="input-field" value={profile.email} onChange={e=>setProfile(p=>({...p,email:e.target.value}))} placeholder="Your email"/></label>
            <label className="text-sm">New Password<input type="password" className="input-field" value={profile.password} onChange={e=>setProfile(p=>({...p,password:e.target.value}))} placeholder="Enter new password"/></label></div>
          <button type="submit" disabled={saving==="profile"} className="btn btn-primary mt-4">Save Profile</button></form></section>
      </>}
    </main>
    {toast&&<div id="toast-container"><div className={`toast-item ${toast.type}`}><span className="message">{toast.message}</span><button className="close-btn" onClick={()=>setToast(null)}>×</button></div></div>}
  </>;
}
