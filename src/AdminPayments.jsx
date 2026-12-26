import { useEffect,useMemo,useState } from "react";
import { supabase } from "./lib/supabase.js";
const pageStyles=String.raw`
        /* ===== LIGHT & DARK THEME ===== */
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

        /* ===== PAYMENT SPECIFIC ===== */
        .stat-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1rem 1.25rem;
            box-shadow: var(--shadow);
            transition: background 0.3s, border 0.3s;
        }
        .stat-card .stat-label {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: var(--muted);
        }
        .stat-card .stat-value {
            font-size: 1.8rem;
            font-weight: 700;
        }
        .stat-card .stat-value.green { color: #22c55e; }
        .stat-card .stat-value.yellow { color: #eab308; }
        .stat-card .stat-value.red { color: #ef4444; }
        .stat-card .stat-value.gray { color: var(--muted); }

        .payment-table-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.25rem;
            box-shadow: var(--shadow);
            transition: background 0.3s, border 0.3s;
        }
        .payment-table-card .table-title {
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
        .payment-table-card .table-title .title-left {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        .payment-table-card .table-title .title-right {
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

        /* ===== RESPONSIVE TABLE ===== */
        .payment-table-card .overflow-x-auto {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
        }

        .payment-table-card table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
            color: var(--text);
        }

        .payment-table-card table thead {
            display: table-header-group;
        }

        .payment-table-card table thead th {
            text-align: left;
            padding: 0.6rem 0.5rem;
            font-weight: 600;
            color: var(--muted);
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            border-bottom: 2px solid var(--border);
        }

        .payment-table-card table tbody tr {
            display: table-row;
        }

        .payment-table-card table tbody tr td {
            display: table-cell;
            padding: 0.6rem 0.5rem;
            border-bottom: 1px solid var(--border);
            color: var(--text);
        }

        .payment-table-card table tbody tr td::before {
            display: none;
        }

        .payment-table-card table tbody tr:hover {
            background: var(--hover-bg);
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

        .filter-select {
            background: var(--input-bg);
            border: 1px solid var(--input-border);
            color: var(--text);
            border-radius: 8px;
            padding: 0.4rem 0.75rem;
            font-size: 0.9rem;
            transition: border 0.2s;
        }
        .filter-select:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);
        }

        /* ===== MODAL ===== */
        .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.5);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            padding: 1rem;
            backdrop-filter: blur(4px);
        }
        .modal-overlay.active { display: flex; }
        .modal-box {
            background: var(--card);
            border-radius: 20px;
            max-width: 420px;
            width: 100%;
            padding: 1.75rem 2rem 1.5rem;
            box-shadow: 0 24px 60px rgba(0,0,0,0.25);
            animation: fadeIn 0.25s ease;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.96) translateY(12px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .modal-box .modal-icon {
            text-align: center;
            font-size: 3rem;
            margin-bottom: 0.5rem;
        }
        .modal-box .modal-icon.success { color: #22c55e; }
        .modal-box .modal-icon.error { color: #ef4444; }
        .modal-box h3 { font-size: 1.2rem; font-weight: 700; color: var(--text); text-align: center; margin-bottom: 0.25rem; }
        .modal-box .modal-sub { font-size: 0.9rem; color: var(--muted); text-align: center; margin-bottom: 1rem; }
        .modal-box label { display: block; font-size: 0.85rem; font-weight: 500; color: var(--text); margin-bottom: 0.25rem; }
        .modal-box select {
            width: 100%;
            padding: 0.5rem 0.75rem;
            border: 1px solid var(--input-border);
            border-radius: 8px;
            background: var(--input-bg);
            color: var(--text);
            font-size: 0.95rem;
            margin-bottom: 1rem;
        }
        .modal-box select:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);
        }

        .btn-modal {
            padding: 0.5rem 1.25rem;
            border: none;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            transition: background 0.2s;
            font-size: 0.9rem;
        }
        .btn-modal-primary { background: var(--primary); color: white; }
        .btn-modal-primary:hover { background: var(--primary-dark); }
        .btn-modal-secondary { background: var(--border); color: var(--text); }
        .btn-modal-secondary:hover { background: var(--hover-bg); }

        /* ===== SUCCESS TOAST ===== */
        .toast-container {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 380px;
            width: 100%;
        }
        .toast-item {
            background: var(--card);
            padding: 16px 20px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-left: 5px solid var(--primary);
            display: flex;
            align-items: center;
            gap: 12px;
            animation: slideUp 0.4s ease;
            font-size: 0.9rem;
            color: var(--text);
        }
        .toast-item .toast-icon { color: var(--primary); font-size: 1.2rem; }
        .toast-item .toast-close { cursor: pointer; color: var(--muted); margin-left: auto; }
        @keyframes slideUp {
            from { transform: translateY(100%); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }

        /* ===== MOBILE CARD VIEW ===== */
        @media (max-width: 768px) {
            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }
            .sidebar.open { transform: translateX(0); }
            .main-content { margin-left: 0; padding: 1rem; }
            .topbar .menu-toggle { display: block; }
            .notif-dropdown { width: 280px; right: -0.5rem; }
            
            .stats-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0.75rem;
            }

            .payment-table-card table thead {
                display: none;
            }
            
            .payment-table-card table tbody tr {
                display: block;
                border: 1px solid var(--border);
                border-radius: 12px;
                padding: 0.75rem;
                margin-bottom: 0.75rem;
                background: var(--card);
                box-shadow: 0 2px 8px rgba(0,0,0,0.04);
            }
            
            .payment-table-card table tbody tr td {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 0.3rem 0;
                border-bottom: 1px solid var(--border);
                font-size: 0.85rem;
            }
            
            .payment-table-card table tbody tr td:last-child {
                border-bottom: none;
            }
            
            .payment-table-card table tbody tr td::before {
                content: attr(data-label);
                font-weight: 600;
                color: var(--muted);
                font-size: 0.65rem;
                text-transform: uppercase;
                letter-spacing: 0.04em;
            }
            
            .payment-table-card table tbody tr td:first-child {
                font-size: 1rem;
                font-weight: 600;
                color: var(--text);
                border-bottom: 2px solid var(--primary-light);
                padding-bottom: 0.4rem;
                margin-bottom: 0.2rem;
            }
            
            .payment-table-card table tbody tr td:first-child::before {
                display: none;
            }
            
            .payment-table-card table tbody tr td .badge-status {
                font-size: 0.65rem;
                padding: 0.1rem 0.5rem;
            }

            .payment-table-card table tbody tr td .action-btn {
                font-size: 0.8rem;
                padding: 0.2rem 0.6rem;
            }

            .payment-table-card .table-title {
                flex-direction: column;
                align-items: flex-start;
            }
            .payment-table-card .table-title .title-right {
                width: 100%;
            }
            .payment-table-card .table-title .title-right .btn-download {
                width: 100%;
                justify-content: center;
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
        .grid { display: grid; }
        .md\:grid-cols-4 { grid-template-columns: 1fr 1fr 1fr 1fr; }
        .gap-4 { gap: 1rem; }
        
        @media (max-width: 768px) {
            .md\:grid-cols-4 { grid-template-columns: 1fr 1fr; }
            .gap-4 { gap: 0.75rem; }
        }
    `;
function AdminFrame({title,active,children}) {
 const [menu,setMenu]=useState(false),[dark,setDark]=useState(()=>localStorage.getItem("theme")==="dark"),[notifications,setNotifications]=useState([]),[bell,setBell]=useState(false),[role,setRole]=useState("admin");
 useEffect(()=>{document.body.classList.toggle("dark",dark);localStorage.setItem("theme",dark?"dark":"light");},[dark]);
 useEffect(()=>{let live=true;(async()=>{const {data:{user}}=await supabase.auth.getUser();if(!user)return;const {data:admin}=await supabase.from("admins").select("role").eq("user_id",user.id).maybeSingle();if(live)setRole(admin?.role||"admin");const {data}=await supabase.from("notifications").select("*").eq("user_id",user.id).order("created_at",{ascending:false}).limit(20);if(live)setNotifications(data||[]);})();return()=>{live=false};},[]);
 const unread=notifications.filter(n=>!n.is_read).length;
 const markRead=async(id)=>{const {error}=await supabase.from("notifications").update({is_read:true}).eq("id",id);if(!error)setNotifications(v=>v.map(n=>n.id===id?{...n,is_read:true}:n));};
 const logout=async()=>{await supabase.auth.signOut();window.location.href="/login.html";};
 return <><div className={`sidebar-overlay ${menu?"active":""}`} onClick={()=>setMenu(false)}></div><aside className={`sidebar ${menu?"open":""}`}><div className="brand">Course<span>Mate</span></div><nav><a href="dashboard.html">⌂ Dashboard</a><a href="students.html">♙ Students</a><a href="payments.html" className={active==="payments"?"active":""}>▣ Payments</a><a href="attendance.html" className={active==="attendance"?"active":""}>▤ Attendance</a><a href="analytics.html">▥ Progress</a><a href="announcements.html" className={active==="announcements"?"active":""}>▧ Announcements</a><a href="settings.html">Settings</a><a href="flyer.html">Print Flyer</a>{role==="super_admin"&&<><a href="/admin/print-orders.html">Logbook Print Queue</a><a href="super-settings.html">Super Admin</a></>}</nav><button className="theme-toggle" onClick={()=>setDark(v=>!v)}>{dark?"Light Mode":"Dark Mode"}</button><button className="logout-btn" onClick={logout}>Logout</button></aside><main className="main-content"><div className="topbar"><div className="flex-center"><button className="menu-toggle" onClick={()=>setMenu(v=>!v)}>☰</button><h1 className="text-xl font-bold" style={{margin:0}}>{title}</h1></div><div className="notif-wrapper"><button className="bell-btn" onClick={()=>setBell(v=>!v)}>♧</button>{unread>0&&<span className="notif-badge">{unread}</span>}{bell&&<div className="notif-dropdown active"><div id="notificationList">{notifications.length?notifications.map(n=><button key={n.id} className="notification-item" onClick={()=>markRead(n.id)}><strong>{n.title||"Notification"}</strong><div>{n.message}</div><small>{new Date(n.created_at).toLocaleString()}</small>{!n.is_read&&<span> • New</span>}</button>):<div className="notif-empty">No notifications</div>}</div></div>}</div></div>{children}</main></>;
}
export default function AdminPayments(){
 const [students,setStudents]=useState([]),[filter,setFilter]=useState("all"),[loading,setLoading]=useState(true),[error,setError]=useState(""),[selected,setSelected]=useState(null),[newStatus,setNewStatus]=useState("pending"),[saving,setSaving]=useState(false),[success,setSuccess]=useState("");
 const load=async()=>{setLoading(true);setError("");let q=supabase.from("students").select("id,full_name,student_id,payment_status,payment_plan,paid_at,expires_at").order("full_name");if(filter!=="all")q=q.eq("payment_status",filter);const {data,error}=await q;if(error)setError(error.message);setStudents(data||[]);setLoading(false);};
 useEffect(()=>{load();},[filter]);
 const stats=useMemo(()=>({paid:students.filter(s=>s.payment_status==="paid").length,monthly:students.filter(s=>s.payment_status==="monthly_active").length,expired:students.filter(s=>s.payment_status==="expired").length,pending:students.filter(s=>s.payment_status==="pending").length}),[students]);
 const amount=s=>s.payment_status==="paid"?"₦20,000":s.payment_status==="monthly_active"?"₦5,000":"₦0";
 const statusLabel=s=>({paid:"Fully Paid",monthly_active:"Monthly Active",expired:"Expired",pending:"Pending"}[s]||"Pending");
 const save=async()=>{if(!selected)return;setSaving(true);const {error}=await supabase.from("students").update({payment_status:newStatus}).eq("id",selected.id);setSaving(false);if(error){setError("Failed to update payment status: "+error.message);return;}setSelected(null);setSuccess("Payment status updated successfully.");await load();};
 const csv=()=>{const rows=[["Student","Plan","Amount","Status","Student ID"],...students.map(s=>[s.full_name||"",s.payment_plan||(s.payment_status==="paid"?"Full":"Monthly"),amount(s),statusLabel(s.payment_status),s.student_id||""] )];const value=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");const url=URL.createObjectURL(new Blob([value],{type:"text/csv;charset=utf-8;"}));const a=document.createElement("a");a.href=url;a.download="payments_"+new Date().toISOString().slice(0,10)+".csv";a.click();URL.revokeObjectURL(url);};
 return <><style>{pageStyles}</style><AdminFrame title="Payments" active="payments"><div className="grid md:grid-cols-4 gap-4 mb-4">{[["Total Paid",stats.paid,"green"],["Monthly Active",stats.monthly,"yellow"],["Expired",stats.expired,"red"],["Pending",stats.pending,"gray"]].map(([label,value,color])=><div className="stat-card" key={label}><div className="stat-label">{label}</div><div className={"stat-value "+color}>{value}</div></div>)}</div><div className="payment-table-card"><div className="table-title"><div className="title-left">Payment Records</div><div className="title-right flex-center gap-2"><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All Payments</option><option value="paid">Fully Paid</option><option value="monthly_active">Monthly Active</option><option value="expired">Expired</option><option value="pending">Pending</option></select><button className="btn-download" onClick={csv}>Download CSV</button></div></div>{error&&<p className="text-red-500 p-3">{error}</p>}<div className="overflow-x-auto"><table><thead><tr><th>Student</th><th>Plan</th><th>Amount</th><th>Status</th><th>Student ID</th><th>Action</th></tr></thead><tbody>{loading?<tr><td colSpan="6">Loading payment records…</td></tr>:students.length===0?<tr><td colSpan="6">No payment records found.</td></tr>:students.map(s=><tr key={s.id}><td data-label="Student">{s.full_name||"—"}</td><td data-label="Plan">{s.payment_plan||(s.payment_status==="paid"?"Full":"Monthly")}</td><td data-label="Amount">{amount(s)}</td><td data-label="Status"><span className={"badge-status "+({paid:"badge-paid",monthly_active:"badge-monthly",expired:"badge-expired",pending:"badge-pending"}[s.payment_status]||"badge-pending")}>{statusLabel(s.payment_status)}</span></td><td data-label="Student ID">{s.student_id||"—"}</td><td><button className="action-btn" onClick={()=>{setSelected(s);setNewStatus(s.payment_status||"pending");}}>Update</button></td></tr>)}</tbody></table></div></div>{selected&&<div className="modal-overlay active" onClick={()=>setSelected(null)}><div className="modal-box" onClick={e=>e.stopPropagation()}><h3>Update Payment Status</h3><p className="modal-sub">Student: <strong>{selected.full_name}</strong></p><label>Status</label><select id="modalStatus" value={newStatus} onChange={e=>setNewStatus(e.target.value)}><option value="paid">Fully Paid</option><option value="monthly_active">Monthly Active</option><option value="expired">Expired</option><option value="pending">Pending</option></select><div className="flex gap-3 mt-4"><button className="btn-modal-secondary btn-modal flex-1" onClick={()=>setSelected(null)}>Cancel</button><button className="btn-modal-primary btn-modal flex-1" disabled={saving} onClick={save}>{saving?"Saving…":"Save"}</button></div></div></div>}{success&&<div className="modal-overlay active" onClick={()=>setSuccess("")}><div className="modal-box" onClick={e=>e.stopPropagation()}><h3>Payment Status Updated!</h3><p className="modal-sub">{success}</p><button className="btn-modal-primary btn-modal" onClick={()=>setSuccess("")}>OK</button></div></div>}</AdminFrame></>;
}