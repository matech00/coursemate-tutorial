import { useCallback, useEffect, useState } from "react";

const STATUS_STEPS=[{code:"accepted",label:"Received",icon:"fa-check"},{code:"processing",label:"Preparing",icon:"fa-cog"},{code:"ready",label:"Ready",icon:"fa-box"},{code:"picked_up",label:"Picked Up",icon:"fa-check-double"}];
const STATUS_LABELS={accepted:"Order Received",processing:"Being Prepared",ready:"Ready for Pickup",picked_up:"Picked Up"};
const STATUS_BADGE={accepted:"badge-accepted",processing:"badge-processing",ready:"badge-ready",picked_up:"badge-picked_up"};
const money=value=>"₦"+Number(value||0).toLocaleString("en-NG");
const dateValue=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?"---":d.toLocaleDateString();};
const readOrder=()=>{try{return JSON.parse(sessionStorage.getItem("lastOrder")||"null");}catch{return null;}};

export default function StudentLogbookConfirmation(){
 const [savedOrder]=useState(readOrder);
 const [order,setOrder]=useState(null);
 const [status,setStatus]=useState("loading");
 const [feedbackOpen,setFeedbackOpen]=useState(false);
 const [feedbackSuccess,setFeedbackSuccess]=useState(false);
 const [feedbackBusy,setFeedbackBusy]=useState(false);
 const [feedback,setFeedback]=useState({name:savedOrder?.studentName||"",email:savedOrder?.email||"",subject:"",message:""});
 const [feedbackError,setFeedbackError]=useState("");
 const tutorial=localStorage.getItem("isTutorialStudent")==="true",admin=Boolean(localStorage.getItem("adminEmail"));
 const logout=()=>{["studentEmail","studentName","isTutorialStudent","adminEmail"].forEach(k=>localStorage.removeItem(k));sessionStorage.clear();window.location.href="../../index.html";};
 const lookup=useCallback(async()=>{
   if(!savedOrder?.orderNumber||!savedOrder?.email){setStatus("missing");return;}
   try{const response=await fetch(window.location.origin+"/api/lookup-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:savedOrder.orderNumber,email:savedOrder.email})});const payload=await response.json();if(!response.ok||!payload.order)throw new Error(payload.error||"Order could not be verified.");if(!["accepted","processing","ready","picked_up"].includes(payload.order.status))throw new Error("Payment is not confirmed yet.");setOrder(payload.order);setStatus("success");}
   catch(error){console.error("Order lookup error:",error);setStatus("pending");}
 },[savedOrder]);
 useEffect(()=>{lookup();const timer=window.setInterval(lookup,30000);return()=>window.clearInterval(timer);},[lookup]);
 const items=order?.logbook_code?(order.logbook_code||"").split(",").map((code,i)=>({code:code.trim(),name:(order.logbook_name||"").split(" | ")[i]||""})).reduce((list,item)=>{const existing=list.find(row=>row.code===item.code&&row.name===item.name);if(existing)existing.quantity+=1;else list.push({...item,quantity:1});return list;},[]):savedOrder?.logbookName?(savedOrder.logbookName||"").split(" | ").map(name=>({name,quantity:1})): [];
 const stepIndex=Math.max(0,STATUS_STEPS.findIndex(s=>s.code===order?.status));
 const submitFeedback=async event=>{event.preventDefault();setFeedbackError("");setFeedbackBusy(true);try{const response=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"feedback",to:"coursematetutorial@gmail.com",full_name:feedback.name.trim(),email:feedback.email.trim(),subject:feedback.subject.trim(),message:feedback.message.trim()})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Failed to send feedback.");setFeedbackSuccess(true);}catch(error){console.error(error);setFeedbackError(error.message||"Failed to send feedback. Try again.");}finally{setFeedbackBusy(false);}};
 return <div className="logbook-confirmation-page"><style>{String.raw`
        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f; }
        * { box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }
        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }
        .navbar .brand span { font-weight: 300; color: var(--text); }
        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }
        .navbar a:hover { color: var(--primary); }
        .container { max-width: 720px; margin: 0 auto; padding: 2rem 1.5rem; }
        .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; margin-bottom: 1.5rem; }
        .success-icon { width: 80px; height: 80px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2.5rem; color: #16a34a; }
        h1 { font-size: 1.5rem; font-weight: 700; text-align: center; margin: 0 0 0.5rem 0; }
        .subtitle { color: var(--muted); text-align: center; margin-bottom: 1.5rem; font-size: 0.9rem; }
        .order-details { background: var(--bg); border-radius: 12px; padding: 1.25rem; margin: 1rem 0; }
        .order-details .row { display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
        .order-details .row:last-child { border-bottom: none; }
        .order-details .label { color: var(--muted); font-weight: 500; }
        .order-details .value { font-weight: 600; color: var(--text); text-align: right; word-break: break-word; }

        /* Items list (for multi-item orders) */
        .items-section {
            background: var(--bg);
            border-radius: 12px;
            padding: 1.25rem;
            margin: 1rem 0;
        }
        .items-section .items-title {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            font-weight: 700;
            color: var(--muted);
            margin-bottom: 0.75rem;
        }
        .item-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.5rem 0;
            border-bottom: 1px solid var(--border);
            font-size: 0.9rem;
        }
        .item-row:last-child { border-bottom: none; }
        .item-row .item-code { font-weight: 700; color: var(--primary); }
        .item-row .item-name { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }
        .item-row .item-price { font-weight: 600; }

        .btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.6rem 1.5rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; text-decoration: none; text-align: center; font-size: 0.9rem; }
        .btn-primary { background: var(--primary); color: white; }
        .btn-primary:hover { background: var(--primary-dark); }
        .btn-outline { background: transparent; border: 2px solid var(--primary); color: var(--primary); }
        .btn-outline:hover { background: var(--primary-light); }
        .btn-sm { padding: 0.4rem 1rem; font-size: 0.85rem; }

        .status-steps { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.25rem; margin: 1rem 0 0.5rem 0; padding: 0.5rem 0; overflow-x: auto; }
        .status-steps .step { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; font-size: 0.7rem; color: var(--muted); flex: 1; min-width: 70px; text-align: center; }
        .status-steps .step .circle { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 700; border: 2px solid var(--border); background: var(--card); transition: all 0.3s; }
        .status-steps .step .circle.done { background: #22c55e; color: white; border-color: #22c55e; }
        .status-steps .step .circle.active { background: var(--primary); color: white; border-color: var(--primary); }
        .status-steps .step .circle.pending { background: var(--bg); color: var(--muted); }

        .section-title { font-size: 1.05rem; font-weight: 700; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem; }
        .section-title i { color: var(--primary); }
        .history-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .history-table th { text-align: left; padding: 0.6rem 0.5rem; color: var(--muted); font-size: 0.72rem; text-transform: uppercase; border-bottom: 1px solid var(--border); font-weight: 600; }
        .history-table td { padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--border); word-break: break-word; }
        .history-table tr:last-child td { border-bottom: none; }
        .badge { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.2rem 0.6rem; border-radius: 6px; font-size: 0.72rem; font-weight: 600; white-space: nowrap; }
        .badge-accepted { background: #dcfce7; color: #166534; }
        .badge-processing { background: #fef3c7; color: #92400e; }
        .badge-ready { background: #ede9fe; color: #5b21b6; }
        .badge-picked_up { background: #e5e7eb; color: #374151; }
        .actions { display: flex; gap: 0.75rem; flex-wrap: wrap; justify-content: center; margin-top: 1.5rem; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: none; align-items: center; justify-content: center; z-index: 9999; padding: 1rem; }
        .modal-overlay.active { display: flex; }
        .modal-content { background: var(--card); border-radius: 16px; padding: 2rem; max-width: 480px; width: 100%; max-height: 90vh; overflow-y: auto; }
        .modal-content h2 { font-size: 1.25rem; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem; }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; font-size: 0.85rem; font-weight: 500; margin-bottom: 0.25rem; }
        .form-group input, .form-group textarea { width: 100%; padding: 0.6rem 0.75rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.9rem; font-family: inherit; }
        .form-group textarea { resize: vertical; min-height: 100px; }
        .modal-actions { display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 1rem; }

        @media (max-width: 640px) {
            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.75rem; }
            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; flex-wrap: wrap; }
            .container { padding: 1rem; max-width: 100%; }
            .card { padding: 1.25rem; }
            h1 { font-size: 1.3rem; }
            .success-icon { width: 60px; height: 60px; font-size: 2rem; }
            .order-details .row { flex-direction: column; gap: 0.15rem; padding: 0.6rem 0; }
            .order-details .value { text-align: left; }
            .actions { flex-direction: column; }
            .actions .btn { width: 100%; justify-content: center; }
        }
    `}</style>
 <nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">{admin?<><a href="/admin/dashboard.html"><i className="fas fa-tachometer-alt"/> Admin</a><a href="shop.html"><i className="fas fa-book"/> Shop</a></>:tutorial?<><a href="../../student/dashboard.html"><i className="fas fa-tachometer-alt"/> Dashboard</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><button className="btn btn-outline btn-sm" type="button" onClick={logout}>Logout</button></>:<><a href="../../index.html"><i className="fas fa-home"/> Home</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><a href="../../login.html"><i className="fas fa-sign-in-alt"/> Login</a></>}</div></nav>
 <div className="container"><div className="card"><div className="success-icon" style={status==="pending"?{background:"#fef3c7",color:"#b45309"}:status==="missing"?{background:"#fee2e2",color:"#b91c1c"}:undefined}><i className={"fas "+(status==="success"?"fa-check-circle":status==="pending"?"fa-hourglass-half":"fa-receipt")}/></div><h1>{status==="success"?"Order Confirmed":status==="pending"?"Order Confirmation Pending":status==="missing"?"Order Details Unavailable":"Verifying Order"}</h1><p className="subtitle">{status==="success"?"Your logbook order has been placed successfully.":status==="pending"?"Your payment confirmation is still being checked. Please do not pay again.":status==="missing"?"We could not find the order details for this confirmation.":"We are checking your payment and order details."}</p>
 <div className="order-details">{[["Order Number",savedOrder?.orderNumber||"---"],["Student Name",savedOrder?.studentName||"---"],["Amount Paid",savedOrder?.amount?money(savedOrder.amount):"---"],["Order Date",savedOrder?.orderDate||"---"],["Status",status==="success"?(STATUS_LABELS[order.status]||order.status):status==="pending"?"Confirmation pending":"Verifying..."]].map(([label,value])=><div className="row" key={label}><span className="label">{label}</span><span className="value">{value}</span></div>)}</div>
 <div className="items-section"><div className="items-title">Items Ordered</div>{items.length?items.map((item,i)=><div className="item-row" key={item.code||i}><div>{item.code&&<span className="item-code">{item.code}{item.quantity>1?` × ${item.quantity}`:""}</span>}<div className="item-name">{item.name}</div></div></div>):<p style={{color:"var(--muted)",fontSize:".9rem"}}>---</p>}</div>
 <h3 className="section-title" style={{marginTop:"1.5rem"}}><i className="fas fa-stream"/> Order Progress</h3><div className="status-steps">{STATUS_STEPS.map((step,i)=><div className="step" key={step.code}><div className={"circle "+(status==="success"?(i<stepIndex?"done":i===stepIndex?"active":"pending"):"pending")}><i className={"fas "+(status==="success"&&i<stepIndex?"fa-check":step.icon)}/></div><div className="label">{step.label}</div></div>)}</div>
 {status==="pending"&&<p role="status" style={{color:"#92400e",textAlign:"center"}}>We are still confirming this order. Please refresh or check My Orders shortly.</p>}
 <div className="actions"><a href="my-orders.html" className="btn btn-primary"><i className="fas fa-list"/> View All My Orders</a><button type="button" className="btn btn-outline" onClick={()=>{setFeedbackOpen(true);setFeedbackSuccess(false);}}><i className="fas fa-comment-dots"/> Send Feedback</button></div></div>
 <div className="card"><h3 className="section-title"><i className="fas fa-history"/> My Orders</h3>{status==="loading"?<p style={{textAlign:"center",color:"var(--muted)"}}>Loading your order history...</p>:status==="success"?<div className="history-table-wrap"><table className="history-table"><thead><tr><th>Logbook</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody><tr><td>{items.map(item=>`${item.code||item.name||"Logbook"}${item.quantity>1?` × ${item.quantity}`:""}`).join(", ")||"---"}</td><td>{money(order.amount)}</td><td>{dateValue(order.order_date)}</td><td><span className={"badge "+(STATUS_BADGE[order.status]||"badge-accepted")}>{STATUS_LABELS[order.status]||order.status}</span></td></tr></tbody></table></div>:<p style={{textAlign:"center",color:"var(--muted)"}}>Use your order number and checkout email on the My Orders page to look up an order.</p>}</div></div>
 {feedbackOpen&&<div className="modal-overlay active" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setFeedbackOpen(false);}}><div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="feedback-title">{feedbackSuccess?<div style={{textAlign:"center"}}><div className="success-icon"><i className="fas fa-check-circle"/></div><h2 id="feedback-title" style={{justifyContent:"center"}}>Message Sent</h2><p style={{color:"var(--muted)",fontSize:".9rem"}}>We will get back to you within 24 hours.</p><button type="button" className="btn btn-primary" onClick={()=>setFeedbackOpen(false)}>Close</button></div>:<><h2 id="feedback-title"><i className="fas fa-comment-dots"/> Send Feedback</h2><p style={{color:"var(--muted)",fontSize:".85rem"}}>Have a question or issue? Send us a message.</p><form onSubmit={submitFeedback}>{[["name","Full Name","text"],["email","Email","email"],["subject","Subject","text"]].map(([key,label,type])=><div className="form-group" key={key}><label htmlFor={"fb-"+key}>{label} *</label><input id={"fb-"+key} type={type} required value={feedback[key]} onChange={e=>setFeedback(old=>({...old,[key]:e.target.value}))}/></div>)}<div className="form-group"><label htmlFor="fb-message">Message *</label><textarea id="fb-message" required value={feedback.message} onChange={e=>setFeedback(old=>({...old,message:e.target.value}))}/></div>{feedbackError&&<p role="alert" style={{color:"#dc2626"}}>{feedbackError}</p>}<div className="modal-actions"><button type="button" className="btn btn-outline btn-sm" onClick={()=>setFeedbackOpen(false)}>Cancel</button><button type="submit" className="btn btn-primary btn-sm" disabled={feedbackBusy}>{feedbackBusy?"Sending...":"Send"}</button></div></form></>}</div></div>}
 </div>;
}
