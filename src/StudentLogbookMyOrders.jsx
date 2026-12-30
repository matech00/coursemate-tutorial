import { useState } from "react";
import { useCourseMateAdminSession } from "./lib/useCourseMateAdminSession.js";

const PAGE_STYLES=`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
*{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,'Segoe UI',sans-serif}
:root{--bg:#f9fafb;--card:#fff;--text:#111827;--border:#e5e7eb;--muted:#6b7280;--primary:#008751;--primary-dark:#006d3f}
body{background:var(--bg);color:var(--text);margin:0;min-height:100vh}
.navbar{background:var(--card);border-bottom:1px solid var(--border);padding:1rem 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.navbar .brand{font-size:1.25rem;font-weight:700;color:var(--primary);text-decoration:none}.navbar .brand span{font-weight:300;color:var(--text)}
.nav-links{display:flex;gap:1rem;flex-wrap:wrap;align-items:center}.navbar a{color:var(--text);text-decoration:none;font-size:.9rem;font-weight:500}
.container{max-width:900px;margin:0 auto;padding:2rem 1.5rem}.card,.order-card{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:1.5rem;margin-bottom:1rem}
h1{font-size:1.5rem;margin:0 0 .5rem}.muted{color:var(--muted)}.search-row{display:flex;gap:.75rem;margin-top:1.25rem;flex-wrap:wrap;align-items:stretch}
.search-row input{flex:1 1 240px;min-width:0;width:100%;max-width:100%;padding:.8rem 1rem;border:1px solid var(--border);border-radius:8px;font-size:.95rem;background:var(--card);color:var(--text)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:.8rem 1.25rem;border:0;border-radius:8px;font-weight:600;cursor:pointer;white-space:normal;text-align:center}.btn-primary{background:var(--primary);color:#fff}.btn:disabled{opacity:.55;cursor:not-allowed}
@media(max-width:640px){.navbar{padding:.85rem 1rem;align-items:flex-start}.nav-links{width:100%;display:flex;flex-wrap:wrap;gap:.65rem 1rem}.container{width:100%;max-width:100%;padding:1rem .75rem}.card,.order-card{width:100%;padding:1rem;border-radius:12px}.search-row{display:grid;grid-template-columns:minmax(0,1fr);gap:.65rem}.search-row input,.search-row .btn{width:100%;min-width:0;max-width:100%}.order-grid{grid-template-columns:minmax(0,1fr);gap:.75rem}.order-header{align-items:flex-start}.message{overflow-wrap:anywhere}.muted{line-height:1.5}}
.order-header{display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem}.order-number{font-weight:700}
.order-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.8rem}.order-field{display:flex;flex-direction:column;gap:.2rem;min-width:0}.label{font-size:.7rem;color:var(--muted);text-transform:uppercase;font-weight:600}.value{font-size:.9rem;font-weight:500;overflow-wrap:anywhere}
.badge{padding:.3rem .7rem;border-radius:6px;font-size:.75rem;font-weight:600;background:#e5e7eb;color:#374151}.badge-ready{background:#dcfce7;color:#166534}.badge-processing{background:#fef3c7;color:#92400e}
.message{padding:1rem;border-radius:8px;background:#f3f4f6;color:var(--text);margin-top:1rem}.empty{text-align:center;padding:2rem;color:var(--muted)}
@media(max-width:640px){.navbar{padding:.75rem 1rem;flex-direction:column;align-items:flex-start}.container{padding:1rem}.card,.order-card{padding:1.1rem}.search-row{flex-direction:column}.search-row button{width:100%}}
`;
const labels={pending:"Awaiting Payment",accepted:"Order Received",processing:"Being Prepared",ready:"Ready for Pickup",picked_up:"Picked Up",paid_instant:"Paid"};
const money=value=>"₦"+Number(value||0).toLocaleString("en-NG");
const dateValue=value=>{const date=new Date(value);return Number.isNaN(date.getTime())?"---":date.toLocaleDateString();};
const orderItems=order=>{
 const codes=(order.logbook_code||"").split(",").map(v=>v.trim()).filter(Boolean);
 const names=(order.logbook_name||"").split(" | ").map(v=>v.trim());const grouped=new Map();
 codes.forEach((code,index)=>{const raw=names[index]||"";const name=raw.startsWith(code+" - ")?raw.slice(code.length+3):raw;const key=code+"::"+name;const item=grouped.get(key)||{code,name,quantity:0};item.quantity++;grouped.set(key,item);});
 return Array.from(grouped.values());
};
export default function StudentLogbookMyOrders(){
 const { isAdmin, adminRole, logout } = useCourseMateAdminSession();
 const [email,setEmail]=useState(()=>localStorage.getItem("studentEmail")||"");
 const [code,setCode]=useState("");const [challenge,setChallenge]=useState("");
 const [orders,setOrders]=useState([]);const [step,setStep]=useState("email");
 const [message,setMessage]=useState("Enter the email address used for your logbook purchases.");
 const [busy,setBusy]=useState(false);
 const tutorial=localStorage.getItem("isTutorialStudent")==="true";

 const requestCode=async event=>{event?.preventDefault();const mail=email.trim().toLowerCase();if(!mail){setMessage("Enter your checkout email.");return;}setBusy(true);setMessage("Sending verification code...");try{const response=await fetch(window.location.origin+"/api/logbook-order-history",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"request_code",email:mail})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Could not send code.");setChallenge(result.challenge||"");setEmail(mail);setCode("");setStep("code");setMessage(result.message||"Check your email for the six-digit code.");}catch(error){setMessage(error.message||"Could not send verification code.");}finally{setBusy(false);}};
 const verifyCode=async event=>{event?.preventDefault();if(!challenge){setMessage("No active verification code was found. Request a new code.");return;}setBusy(true);setMessage("Verifying your email...");try{const response=await fetch(window.location.origin+"/api/logbook-order-history",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"verify_code",email:email.trim().toLowerCase(),code,challenge})});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"Verification failed.");setOrders(result.orders||[]);setStep("orders");setMessage("");}catch(error){setMessage(error.message||"Verification failed.");}finally{setBusy(false);}};
 const reset=()=>{setStep("email");setChallenge("");setCode("");setOrders([]);setMessage("Enter the email address used for your logbook purchases.");};
 return <div className="logbook-my-orders"><style>{PAGE_STYLES}</style><nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">{admin?<><a href={adminRole==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html"}>Admin</a><a href="/admin/print-orders.html">Print Queue</a><a href="shop.html">Shop</a></>:tutorial?<><a href="../../student/dashboard.html">Dashboard</a><a href="shop.html">Shop</a><button type="button" className="btn btn-primary" onClick={logout}>Logout</button></>:<><a href="../../index.html">Home</a><a href="shop.html">Shop</a><a href="../../login.html">Login</a><a href="../../register.html">Register</a></>}</div></nav>
 <main className="container"><section className="card"><h1>My Orders</h1><p className="muted">View all your logbook purchases and track their progress.</p>
 {step==="email"&&<form className="search-row" onSubmit={requestCode}><input type="email" aria-label="Checkout email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Enter your checkout email" required/><button className="btn btn-primary" disabled={busy}>{busy?"Sending...":"Send verification code"}</button></form>}
 {step==="code"&&<form className="search-row" onSubmit={verifyCode}><input inputMode="numeric" autoComplete="one-time-code" aria-label="Verification code" value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,"").slice(0,6))} placeholder="Enter 6-digit code" maxLength={6} required/><button className="btn btn-primary" disabled={busy||code.length!==6}>{busy?"Verifying...":"Verify and view orders"}</button><button type="button" className="btn" onClick={requestCode} disabled={busy}>Send new code</button></form>}
 {step==="orders"&&<div className="search-row"><button type="button" className="btn btn-primary" onClick={reset}>Check another email</button></div>}
 {message&&<p className="message" role="status">{message}</p>}
 <p className="muted" style={{fontSize:".8rem",marginBottom:0}}>For privacy, order details are shown only after the checkout email is verified. Verification codes expire after 10 minutes.</p>
 </section>
 {step==="orders"&&(orders.length?orders.map(order=>{const items=orderItems(order);return <article className="order-card" key={order.order_number}><div className="order-header"><span className="order-number">{order.order_number}</span><span className={"badge "+(order.status==="ready"?"badge-ready":order.status==="processing"?"badge-processing":"")}>{labels[order.status]||order.status}</span></div><div className="order-grid"><div className="order-field"><span className="label">Logbooks</span><span className="value">{items.map(item=>item.code+(item.quantity>1?" × "+item.quantity:"")+(item.name?" - "+item.name:"")).join(", ")||"---"}</span></div><div className="order-field"><span className="label">Total Copies</span><span className="value">{items.reduce((sum,item)=>sum+item.quantity,0)}</span></div><div className="order-field"><span className="label">Amount</span><span className="value">{money(order.amount)}</span></div><div className="order-field"><span className="label">Order Date</span><span className="value">{dateValue(order.order_date)}</span></div><div className="order-field"><span className="label">Student</span><span className="value">{order.student_name||"---"}</span></div><div className="order-field"><span className="label">Matric</span><span className="value">{order.matric_number||"---"}</span></div><div className="order-field"><span className="label">Level / Group</span><span className="value">{(order.level||"---")+" / "+(order.student_group||"---")}</span></div></div></article>;}):<div className="card empty">No logbook orders were found for this email address.</div>)}
 </main></div>;
}
