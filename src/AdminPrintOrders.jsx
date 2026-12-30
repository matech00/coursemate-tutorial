import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";
import { generateOrderPDF } from "./lib/logbookPdf.js";

const styles = "\n        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f; }\n        * { box-sizing: border-box; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }\n        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }\n        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }\n        .navbar .brand span { font-weight: 300; color: var(--text); }\n        .navbar .nav-links { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; }\n        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }\n        .navbar a:hover { color: var(--primary); }\n        .container { max-width: 1200px; margin: 0 auto; padding: 2rem 1.5rem; }\n        .page-header { margin-bottom: 1.5rem; }\n        .page-header h1 { font-size: 1.6rem; font-weight: 700; margin: 0 0 0.25rem 0; display: flex; align-items: center; gap: 0.6rem; }\n        .page-header h1 i { color: var(--primary); }\n        .page-header p { color: var(--muted); font-size: 0.9rem; margin: 0; }\n        .search-box { position: relative; margin-bottom: 1.5rem; max-width: 500px; }\n        .search-box i { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--muted); }\n        .search-box input { width: 100%; padding: 0.75rem 1rem 0.75rem 2.5rem; border: 1px solid var(--border); border-radius: 10px; font-size: 0.9rem; font-family: inherit; background: var(--card); color: var(--text); }\n        .search-box input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(0,135,81,0.15); }\n        .tabs { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border); overflow-x: auto; }\n        .tab-btn { padding: 0.75rem 1.25rem; border: none; background: none; font-weight: 600; font-size: 0.9rem; color: var(--muted); cursor: pointer; border-bottom: 3px solid transparent; transition: all 0.2s; white-space: nowrap; display: inline-flex; align-items: center; gap: 0.5rem; }\n        .tab-btn.active { color: var(--primary); border-bottom-color: var(--primary); }\n        .tab-btn:hover { color: var(--primary); }\n        .tab-btn .count { background: var(--primary-light); color: var(--primary-dark); border-radius: 10px; padding: 0.1rem 0.5rem; font-size: 0.75rem; font-weight: 700; }\n        .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); overflow: hidden; }\n        .tab-pane { display: none; }\n        .tab-pane.active { display: block; }\n        table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }\n        th { text-align: left; padding: 0.85rem 1rem; background: var(--bg); font-weight: 600; color: var(--muted); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.03em; border-bottom: 1px solid var(--border); }\n        td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--border); vertical-align: middle; }\n        tr:last-child td { border-bottom: none; }\n        tr:hover td { background: #fafafa; }\n        .student-cell { display: flex; flex-direction: column; }\n        .student-cell .name { font-weight: 600; color: var(--text); }\n        .student-cell .meta { font-size: 0.75rem; color: var(--muted); margin-top: 0.15rem; }\n        .logbook-cell { display: flex; flex-direction: column; gap: 0.15rem; }\n        .logbook-cell .logbook-code { font-weight: 700; color: var(--primary); font-size: 0.9rem; }\n        .logbook-cell .logbook-name { font-size: 0.75rem; color: var(--muted); }\n        .badge { display: inline-flex; align-items: center; gap: 0.35rem; padding: 0.25rem 0.7rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }\n        .badge-accepted { background: #dcfce7; color: #166534; }\n        .badge-processing { background: #fef3c7; color: #92400e; }\n        .badge-ready { background: #ede9fe; color: #5b21b6; }\n        .badge-picked_up { background: #e5e7eb; color: #374151; }\n        .badge-instant { background: #fef3c7; color: #92400e; font-size: 0.65rem; padding: 0.15rem 0.5rem; }\n        .btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.85rem; transition: all 0.2s; text-decoration: none; white-space: nowrap; touch-action: manipulation; font-family: inherit; }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-outline { background: transparent; border: 1.5px solid var(--border); color: var(--text); }\n        .btn-outline:hover { border-color: var(--primary); color: var(--primary); }\n        .btn-warning { background: #f59e0b; color: white; }\n        .btn-warning:hover { background: #d97706; }\n        .btn-success { background: #16a34a; color: white; }\n        .btn-success:hover { background: #15803d; }\n        .btn-danger { background: #dc2626; color: white; }\n        .btn-danger:hover { background: #b91c1c; }\n        .btn-sm { padding: 0.4rem 0.85rem; font-size: 0.8rem; }\n        .btn-icon { padding: 0.4rem; width: 32px; height: 32px; justify-content: center; }\n        .empty-state { text-align: center; padding: 4rem 1rem; color: var(--muted); }\n        .empty-state i { font-size: 3rem; margin-bottom: 1rem; opacity: 0.3; color: var(--primary); }\n        .empty-state p { margin: 0; font-size: 0.95rem; }\n        .loading-state { text-align: center; padding: 3rem 1rem; color: var(--muted); }\n        .loading-state .spinner { display: inline-block; width: 32px; height: 32px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 400px; width: 100%; }\n        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.15); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; animation: slideIn 0.3s ease; font-size: 0.9rem; }\n        .toast.error { border-left-color: #dc2626; }\n        .toast.warning { border-left-color: #f59e0b; }\n        .toast.success { border-left-color: #22c55e; }\n        .toast i { font-size: 1.1rem; flex-shrink: 0; }\n        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }\n        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }\n        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: none; align-items: center; justify-content: center; z-index: 10000; padding: 1rem; }\n        .modal-overlay.active { display: flex; }\n        .modal-content { background: var(--card); border-radius: 16px; padding: 1.75rem; max-width: 460px; width: 100%; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }\n        .modal-content h3 { font-size: 1.15rem; margin: 0 0 0.75rem 0; display: flex; align-items: center; gap: 0.5rem; }\n        .modal-content p { color: var(--muted); font-size: 0.9rem; line-height: 1.6; margin: 0 0 1.25rem 0; }\n        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }\n        .modal-content input { width: 100%; padding: 0.7rem 0.9rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.9rem; font-family: inherit; margin-bottom: 1rem; }\n        .modal-info { background: var(--bg); border-radius: 8px; padding: 0.85rem; margin-bottom: 1rem; font-size: 0.85rem; }\n        .modal-info .row { display: flex; justify-content: space-between; padding: 0.25rem 0; }\n        .modal-info .row span:first-child { color: var(--muted); }\n        .modal-info .row span:last-child { font-weight: 600; }\n\n        .sellers-perf-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 12px;\n            padding: 1.25rem;\n            margin-bottom: 1.5rem;\n        }\n        .sellers-perf-card .card-title {\n            font-size: 1rem;\n            font-weight: 700;\n            margin: 0 0 1rem 0;\n            display: flex;\n            align-items: center;\n            gap: 0.5rem;\n            color: var(--text);\n        }\n        .sellers-perf-card .card-title i { color: var(--primary); }\n        .seller-perf-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 0.75rem; }\n        .seller-perf-item {\n            background: var(--bg);\n            border-left: 3px solid var(--primary);\n            border-radius: 8px;\n            padding: 0.75rem 0.9rem;\n        }\n        .seller-perf-item .seller-code {\n            font-weight: 700;\n            color: var(--primary);\n            font-size: 0.85rem;\n            margin-bottom: 0.15rem;\n        }\n        .seller-perf-item .seller-name {\n            font-size: 0.8rem;\n            color: var(--text);\n            margin-bottom: 0.5rem;\n        }\n        .seller-perf-item .seller-stats {\n            font-size: 0.75rem;\n            color: var(--muted);\n            display: flex;\n            justify-content: space-between;\n        }\n        .seller-perf-item .seller-stats .amount {\n            font-weight: 700;\n            color: var(--text);\n        }\n\n        @media (max-width: 768px) {\n            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.5rem; }\n            .navbar .nav-links { width: 100%; gap: 1rem; font-size: 0.85rem; }\n            .container { padding: 1rem; }\n            .tabs { gap: 0.25rem; }\n            .tab-btn { padding: 0.6rem 0.75rem; font-size: 0.8rem; }\n            table, thead, tbody, tr, td, th { display: block; width: 100%; }\n            thead { display: none; }\n            tr { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem; }\n            td { border: none; padding: 0.4rem 0; display: flex; justify-content: space-between; font-size: 0.85rem; text-align: right; }\n            td::before { content: attr(data-label); font-weight: 600; color: var(--muted); font-size: 0.75rem; text-transform: uppercase; text-align: left; }\n            td .btn { width: 100%; justify-content: center; }\n        }\n    ";
const fmtDate = value => value ? new Date(value).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"}) : "—";
const money = value => "₦" + (Number(value)||0).toLocaleString("en-NG");
const codesOf = order => (order.logbook_code || "").split(",").map(x=>x.trim()).filter(Boolean);
const groupedCodesOf = order => {
 const counts = new Map();
 codesOf(order).forEach(code => counts.set(code, (counts.get(code) || 0) + 1));
 return Array.from(counts, ([code, quantity]) => ({ code, quantity }));
};

export default function AdminPrintOrders() {
 const [orders,setOrders]=useState({new:[],processing:[],instant:[],completed:[]});
 const [sellers,setSellers]=useState([]);
 const [tab,setTab]=useState("new");
 const [search,setSearch]=useState("");
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [toast,setToast]=useState(null);
 const [confirm,setConfirm]=useState(null);
 const [pickup,setPickup]=useState(null);
 const [matric,setMatric]=useState("");
 const [deleteText,setDeleteText]=useState("");
 const [adminEmail,setAdminEmail]=useState("");
 const [isSuperAdmin,setIsSuperAdmin]=useState(false);
 const [busy,setBusy]=useState(false);
 const [printBatch,setPrintBatch]=useState(null);
 const [printIndex,setPrintIndex]=useState(0);
 const notify=(message,type="info")=>setToast({message,type,id:Date.now()});
 const loadAll=useCallback(async()=>{
  setError("");
  try {
   const [{data:{user},error:userError},{data:admin,error:adminError}] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("admins").select("role,email").limit(1)
   ]);
   if(userError) throw userError;
   if(!user) throw new Error("Please sign in again.");
   const {data:profile,error:profileError}=await supabase.from("admins").select("role,email").eq("user_id",user.id).single();
   if(profileError) throw profileError;
   if(!["admin","super_admin"].includes(profile?.role)) throw new Error("Administrator access is required.");
   setIsSuperAdmin(profile.role === "super_admin"); setAdminEmail(profile.email || user.email || "");
   const [a,b,c,d,e]=await Promise.all([
    supabase.from("logbook_orders").select("*").eq("status","accepted").eq("order_type","normal").order("order_date",{ascending:false}),
    supabase.from("logbook_orders").select("*").eq("status","processing").eq("order_type","normal").order("order_date",{ascending:false}),
    supabase.from("logbook_orders").select("*").in("status",["paid_instant","collected"]).order("order_date",{ascending:false}),
    supabase.from("logbook_orders").select("*").in("status",["ready","picked_up"]).order("printed_at",{ascending:false}),
    supabase.from("sellers").select("seller_code,name")
   ]);
   for(const result of [a,b,c,d,e]) if(result.error) throw result.error;
   setOrders({new:a.data||[],processing:b.data||[],instant:c.data||[],completed:d.data||[]});
   setSellers(e.data||[]);
  } catch(err) { setError(err.message||"Could not load print orders."); }
  finally {setLoading(false);}
 },[]);
 useEffect(()=>{loadAll();const id=setInterval(loadAll,60000);return()=>clearInterval(id);},[loadAll]);
 useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(null),4500);return()=>clearTimeout(id);},[toast]);
 const visible=useMemo(()=>orders[tab].filter(o=>JSON.stringify(o).toLowerCase().includes(search.toLowerCase().trim())),[orders,tab,search]);
 const sellerStats=useMemo(()=>{
  const groups={};orders.instant.forEach(o=>{const code=o.referrer_code||"UNKNOWN";if(!groups[code])groups[code]={code,count:0,total:0};groups[code].count++;groups[code].total+=Number(o.amount)||0;});
  return Object.values(groups).map(g=>({...g,name:sellers.find(s=>s.seller_code===g.code)?.name||"Unknown Seller"})).sort((a,b)=>b.total-a.total);
 },[orders.instant,sellers]);
 const updateStatus=async(order,patch,success)=>{
  setBusy(true);const {error:err}=await supabase.from("logbook_orders").update(patch).eq("order_number",order.order_number);
  if(err) notify(err.message,"error"); else {notify(success,"success");await loadAll();}
  setBusy(false);
 };
 const doPrintAll=async(order)=>{
  setBusy(true);
  const items=[];
  try{
   const codes=codesOf(order);
   if(!codes.length)throw new Error("This order has no logbook codes to print.");
   const names=String(order.logbook_name||"").split("|").map(value=>value.trim());
   for(let index=0;index<codes.length;index++){
    const code=codes[index];
    const match=names.find(value=>value.toUpperCase().startsWith(code.toUpperCase()+" - "));
    const logbookName=match?match.slice(code.length+3).trim():(codes.length===1?order.logbook_name:code);
    const sourceUrl=await generateOrderPDF({...order,logbook_code:code,logbook_name:logbookName});
    items.push({id:index+"-"+code,code,logbookName,url:sourceUrl});
   }
   setPrintBatch({orderNumber:order.order_number,items});
   setPrintIndex(0);
   notify("Prepared "+items.length+" separate logbook PDF(s). Use Print Next to open them one at a time.","success");
  }catch(err){
   items.forEach(item=>URL.revokeObjectURL(item.url));
   notify(err.message||"Could not prepare the logbooks for printing.","error");
  }finally{setBusy(false);}
 };
 const closePrintBatch=()=>{
  if(printBatch?.items)printBatch.items.forEach(item=>setTimeout(()=>URL.revokeObjectURL(item.url),300000));
  setPrintBatch(null);
  setPrintIndex(0);
 };
 const printNextFile=()=>{
  if(!printBatch?.items?.length)return;
  const item=printBatch.items[printIndex];
  if(!item)return;
  const opened=window.open(item.url,"coursemate-logbook-print");
  if(!opened){notify("The browser blocked the print tab. Allow pop-ups for this site, then click Print Next again.","error");return;}
  setPrintIndex(index=>Math.min(index+1,printBatch.items.length));
 };
 const notifyReady=async order=>{
  setBusy(true);try{const {data:{session}}=await supabase.auth.getSession();if(!session?.access_token)throw new Error("Administrator session expired.");
   const response=await fetch("/api/send-email",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},body:JSON.stringify({type:"ready_for_pickup",order_number:order.order_number,pickup_location:"NOUN Ikorodu Study Centre"})});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result.error||("Pickup email request failed with HTTP "+response.status+". The order has not been marked ready."));
   await updateStatus(order,{status:"ready",printed_by:adminEmail,printed_at:new Date().toISOString(),print_count:(order.print_count||0)+1},"Order marked ready. Pickup email sent.");
  }catch(err){notify(err.message||"Could not notify the student.","error");}finally{setBusy(false);}
 };
 const doDelete=async()=>{
  if(!confirm?.order||deleteText.trim().toUpperCase()!=="DELETE")return;
  setBusy(true);const {error:err}=await supabase.from("logbook_orders").delete().eq("order_number",confirm.order.order_number);
  if(err)notify("Delete failed: "+err.message,"error");else{notify("Order deleted.","success");setConfirm(null);setDeleteText("");await loadAll();}
  setBusy(false);
 };
 const confirmPickup=async()=>{
  if(!pickup||matric.trim().toLowerCase()!==String(pickup.matric_number||"").trim().toLowerCase()){notify("Matric number does not match.","error");return;}
  await updateStatus(pickup,{status:"picked_up",picked_up_at:new Date().toISOString(),picked_up_by:adminEmail},"Pickup confirmed.");
  setPickup(null);setMatric("");
 };
 const action=(order)=>setConfirm({order,title:"Confirm action",message:"Continue with this order?"});
 const deleteButton=(order)=>!isSuperAdmin?null:<button className="btn btn-danger btn-sm" disabled={busy} onClick={()=>{setDeleteText("");setConfirm({order,delete:true,title:"Delete order",message:"Type DELETE to permanently remove this order."});}}>Delete</button>;
 const renderRows=()=>visible.length===0?<div className="empty-state">No orders found.</div>:<div className="table-wrap"><table><thead><tr>{(tab==="instant"?["Instant ID","Buyer","Logbook","Seller","Amount","Status","Action"]:tab==="completed"?["Order","Student","Logbook","Printed by","Status","Action"]:["Order","Student","Logbook","Level / Group","Date","Action"]).map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{visible.map(o=><tr key={o.order_number}>
  <td data-label="Order"><strong>{o.order_number}</strong></td><td data-label="Student"><strong>{o.student_name||"—"}</strong><small>{tab==="instant"?(o.email||""):(o.matric_number||"")}</small></td>
  <td data-label="Logbook"><div className="logbook-cell">{groupedCodesOf(o).map(item=><span className="logbook-code" key={item.code}>{item.code}{item.quantity>1?" × "+item.quantity:""}</span>)}</div></td>
  {tab==="instant"?<><td data-label="Seller">{o.referrer_code||"—"}</td><td data-label="Amount">{money(o.amount)}</td><td data-label="Status">{o.status==="collected"?"Collected":"Paid"}</td><td><div className="actions">{o.status==="paid_instant"&&<button className="btn btn-success btn-sm" disabled={busy} onClick={()=>setConfirm({order:o,instantCollect:true,title:"Mark as collected",message:"Confirm the buyer has received the logbook?"})}>Mark Collected</button>}{deleteButton(o)}</div></td></>:
  tab==="completed"?<><td data-label="Printed by">{o.printed_by||"—"}</td><td data-label="Status">{o.status==="ready"?"Awaiting pickup":"Picked up"}</td><td><div className="actions">{o.status==="ready"&&<button className="btn btn-success btn-sm" onClick={()=>{setPickup(o);setMatric("");}}>Confirm Pickup</button>}{codesOf(o).length>0&&<button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>doPrintAll(o)}>Reprint All ({codesOf(o).length})</button>}{deleteButton(o)}</div></td></>:
  <><td data-label="Level / Group">{o.level||"—"} / {o.student_group||"—"}</td><td data-label="Date">{fmtDate(o.order_date)}</td><td><div className="actions">{tab==="new"&&<button className="btn btn-primary btn-sm" disabled={busy} onClick={()=>setConfirm({order:o,start:true,title:"Start processing",message:"Move this order to Ready to Print?"})}>Start</button>}{tab==="processing"&&<>{codesOf(o).length>0&&<button className="btn btn-warning btn-sm" disabled={busy} onClick={()=>doPrintAll(o)}>Print All ({codesOf(o).length})</button>}<button className="btn btn-success btn-sm" disabled={busy} onClick={()=>setConfirm({order:o,print:true,title:"Mark order ready",message:"After printing each logbook separately, mark this order ready and send the pickup email?"})}>Mark Ready & Notify</button></>}{deleteButton(o)}</div></td></>}
 </tr>)}</tbody></table></div>;
 return <><style>{styles}{`
 .print-page{min-height:100vh;background:var(--bg);color:var(--text);font-family:Inter,system-ui,sans-serif}.print-nav{display:flex;justify-content:space-between;align-items:center;padding:1rem 2rem;background:var(--card);border-bottom:1px solid var(--border)}.print-nav a{color:var(--primary);text-decoration:none;font-weight:700}.print-container{max-width:1200px;margin:auto;padding:2rem}.print-head{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap}.print-tabs{display:flex;gap:.5rem;flex-wrap:wrap;margin:1.2rem 0}.print-tabs button{border:1px solid var(--border);background:var(--card);color:var(--text);padding:.7rem 1rem;border-radius:9px;cursor:pointer}.print-tabs button.active{background:var(--primary);color:white}.print-search{width:100%;max-width:420px;padding:.75rem;border:1px solid var(--border);border-radius:8px;background:var(--card);color:var(--text)}.print-card{background:var(--card);border:1px solid var(--border);border-radius:12px;overflow:hidden;padding:1rem}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:.8rem;border-bottom:1px solid var(--border);vertical-align:top}th{color:var(--muted);font-size:.8rem}td small{display:block;color:var(--muted)}.logbook-cell,.actions{display:flex;gap:.35rem;flex-wrap:wrap}.logbook-code{background:var(--primary-light);color:var(--primary-dark);border-radius:5px;padding:.2rem .4rem;font-size:.8rem}.btn{border:0;border-radius:7px;padding:.5rem .7rem;cursor:pointer}.btn:disabled{opacity:.5;cursor:not-allowed}.btn-primary{background:var(--primary);color:white}.btn-success{background:#15803d;color:white}.btn-warning{background:#d97706;color:white}.btn-danger{background:#dc2626;color:white}.btn-outline{border:1px solid var(--border);background:transparent;color:var(--text)}.btn-sm{font-size:.8rem}.empty-state{padding:2rem;text-align:center;color:var(--muted)}.seller-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.8rem;margin:1rem 0}.seller-card{padding:.8rem;border:1px solid var(--border);border-radius:9px}.overlay{position:fixed;inset:0;background:#0008;display:grid;place-items:center;padding:1rem;z-index:999}.dialog{background:var(--card);color:var(--text);width:min(480px,100%);padding:1.3rem;border-radius:12px}.dialog input{width:100%;padding:.7rem;margin:.5rem 0 1rem;border:1px solid var(--border);border-radius:7px;background:var(--bg);color:var(--text)}.toast{position:fixed;right:1rem;top:1rem;z-index:1001;padding:.8rem 1rem;border-radius:8px;background:var(--card);box-shadow:0 4px 18px #0002;border:1px solid var(--border)}.toast.error{border-color:#dc2626}.toast.success{border-color:#15803d}@media(max-width:700px){.print-container{padding:1rem}.print-nav{padding:1rem}.print-card{padding:.5rem}th,td{padding:.55rem;font-size:.82rem}}`}</style>
 <div className="print-page"><nav className="print-nav"><a href="/admin/dashboard.html">CourseMate Admin</a><div><a href="/admin/print-orders.html">Print Queue</a>　<button className="btn btn-outline btn-sm" onClick={()=>supabase.auth.signOut().then(()=>location.assign("/login.html"))}>Logout</button></div></nav>
 <main className="print-container"><div className="print-head"><div><h1>Logbook Print Queue</h1><p>Manage, print, and deliver student logbook orders.</p></div><button className="btn btn-outline" disabled={loading} onClick={loadAll}>Refresh</button></div>
 {error&&<p role="alert" style={{color:"#dc2626"}}>{error}</p>}
 <input className="print-search" placeholder="Search orders, student, matric number or seller..." value={search} onChange={e=>setSearch(e.target.value)}/>
 <div className="print-tabs">{[["new","New Orders"],["processing","Ready to Print"],["instant","Instant Sales"],["completed","Completed"]].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label} ({orders[id].length})</button>)}</div>
 {tab==="instant"&&<section className="seller-grid">{sellerStats.map(s=><div className="seller-card" key={s.code}><strong>{s.code}</strong><div>{s.name}</div><small>{s.count} sales · {money(s.total)}</small></div>)}</section>}
 <section className="print-card">{loading?<div className="empty-state">Loading orders…</div>:renderRows()}</section>
 </main></div>
 {toast&&<div className={"toast "+toast.type}>{toast.message}</div>}
 {confirm&&<div className="overlay"><div className="dialog"><h3>{confirm.title}</h3><p>{confirm.message}</p>{confirm.delete&&<><label>Type DELETE to confirm</label><input value={deleteText} onChange={e=>setDeleteText(e.target.value)} autoFocus/></>}<div className="actions"><button className="btn btn-outline" onClick={()=>setConfirm(null)}>Cancel</button><button className="btn btn-primary" disabled={busy||(confirm.delete&&deleteText.trim().toUpperCase()!=="DELETE")} onClick={async()=>{const item=confirm;setConfirm(null);if(item.delete)return doDelete();if(item.start)return updateStatus(item.order,{status:"processing"},"Order moved to processing.");if(item.instantCollect)return updateStatus(item.order,{status:"collected",picked_up_at:new Date().toISOString(),picked_up_by:adminEmail},"Marked as collected.");if(item.print)return notifyReady(item.order);}}>Confirm</button></div></div></div>}
 {printBatch&&<div className="overlay"><div className="dialog" style={{width:"min(560px,100%)",maxHeight:"85vh",overflowY:"auto"}}><h3>Print order logbooks</h3><p><strong>{printBatch.orderNumber}</strong><br/>Each course is prepared as its own PDF. Open and print them separately.</p><div style={{display:"grid",gap:".65rem",margin:"1rem 0"}}>{printBatch.items.map((item,index)=><div key={item.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:".75rem",padding:".75rem",border:"1px solid var(--border)",borderRadius:"8px"}}><div><strong>{index+1}. {item.code}</strong><div style={{fontSize:".82rem",color:"var(--muted)"}}>{item.logbookName}</div></div><span style={{fontSize:".8rem",color:index<printIndex?"#15803d":"var(--muted)"}}>{index<printIndex?"Opened":index===printIndex?"Next":"Waiting"}</span></div>)}</div><p style={{fontSize:".85rem",color:"var(--muted)"}}>Open the first PDF, print it, return to this window, then click Print Next for the following course.</p><div className="actions"><button className="btn btn-outline" onClick={closePrintBatch}>Close</button><button className="btn btn-primary" disabled={printIndex>=printBatch.items.length} onClick={printNextFile}>{printIndex===0?"Print First":printIndex>=printBatch.items.length?"All PDFs Opened":"Print Next ("+(printIndex+1)+"/"+printBatch.items.length+")"}</button></div></div></div>}
 {pickup&&<div className="overlay"><div className="dialog"><h3>Confirm Pickup</h3><p>Verify the student before confirming collection.</p><p><strong>{pickup.student_name}</strong> · {pickup.order_number}</p><p>Expected matric: {pickup.matric_number}</p><label>Type matric number to verify</label><input value={matric} onChange={e=>setMatric(e.target.value)} autoFocus/><div className="actions"><button className="btn btn-outline" onClick={()=>setPickup(null)}>Cancel</button><button className="btn btn-success" disabled={busy||!matric.trim()} onClick={confirmPickup}>Confirm Pickup</button></div></div></div>}
 </>;
}
