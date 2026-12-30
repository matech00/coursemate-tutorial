import { useEffect, useState } from "react";
import { useCourseMateAdminSession } from "./lib/useCourseMateAdminSession.js";

const STYLES = `
:root{--bg:#f9fafb;--card:#fff;--text:#111827;--border:#e5e7eb;--muted:#6b7280;--primary:#008751;--primary-light:#E8F5E9;--primary-dark:#006d3f}
*{box-sizing:border-box}body{background:var(--bg);color:var(--text);font-family:Inter,system-ui,sans-serif;margin:0;padding:0;min-height:100vh}
.receipt-navbar{background:var(--card);border-bottom:1px solid var(--border);padding:1rem 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.receipt-navbar .brand{font-size:1.25rem;font-weight:700;color:var(--primary);text-decoration:none}.receipt-navbar .brand span{font-weight:300;color:var(--text)}
.receipt-navbar a{color:var(--text);text-decoration:none;font-size:.9rem;font-weight:500;display:inline-flex;align-items:center;gap:.4rem}
.receipt-container{max-width:500px;margin:0 auto;padding:2rem 1.5rem}.receipt-card{background:var(--card);border:1px solid var(--border);border-radius:20px;padding:2rem 1.75rem;box-shadow:0 8px 30px rgba(0,0,0,.08);position:relative;overflow:hidden}
.receipt-card:before{content:'';position:absolute;top:0;left:0;right:0;height:6px;background:linear-gradient(135deg,var(--primary) 0%,#00a86b 100%)}
.receipt-success{width:72px;height:72px;background:#dcfce7;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;font-size:2.5rem;color:#16a34a}
.receipt-title{font-size:1.4rem;font-weight:700;text-align:center;margin:0 0 .35rem;color:var(--text)}.receipt-subtitle{text-align:center;color:var(--muted);font-size:.9rem;margin-bottom:1.75rem}
.instant-id-box{background:var(--primary-light);border:2px dashed var(--primary);border-radius:12px;padding:1rem;text-align:center;margin-bottom:1.75rem}.instant-id-box .label{font-size:.7rem;color:var(--primary);text-transform:uppercase;letter-spacing:.1em;font-weight:700}.instant-id-box .value{font-size:1.5rem;font-weight:800;color:var(--primary-dark);letter-spacing:.02em;margin-top:.3rem;font-family:'Courier New',monospace}
.receipt-details{background:var(--bg);border-radius:12px;padding:1.25rem;margin-bottom:1.5rem}.receipt-details .row{display:flex;justify-content:space-between;gap:1rem;padding:.5rem 0;border-bottom:1px solid var(--border);font-size:.9rem}.receipt-details .row:last-child{border-bottom:none}.receipt-details .label{color:var(--muted);font-weight:500}.receipt-details .value{font-weight:600;color:var(--text);text-align:right;overflow-wrap:anywhere}
.instruction-banner{background:#fef3c7;border-radius:12px;padding:1rem;margin-bottom:1.5rem;display:flex;align-items:flex-start;gap:.75rem;font-size:.9rem;color:#92400e}.instruction-banner i{font-size:1.2rem;margin-top:.1rem;flex-shrink:0}
.receipt-btn{width:100%;padding:.85rem;border:0;border-radius:10px;font-weight:600;cursor:pointer;font-size:1rem;display:inline-flex;align-items:center;justify-content:center;gap:.5rem;text-decoration:none;margin-bottom:.75rem}.receipt-btn-primary{background:var(--primary);color:white}.receipt-btn-primary:hover{background:var(--primary-dark)}.receipt-btn-outline{background:transparent;border:2px solid var(--primary);color:var(--primary)}.receipt-btn-outline:hover{background:var(--primary-light)}
.empty-state{text-align:center;padding:3rem 1rem;color:var(--muted)}.empty-state i{font-size:3rem;margin-bottom:1rem;opacity:.3}.empty-state .title{font-weight:700;margin:0 0 .5rem;color:var(--text);font-size:1.1rem}.empty-state .text{margin:0 0 1.5rem;font-size:.9rem}
.receipt-spinner{display:inline-block;width:32px;height:32px;border:3px solid var(--border);border-top-color:var(--primary);border-radius:50%;animation:receipt-spin .8s linear infinite}@keyframes receipt-spin{to{transform:rotate(360deg)}}
@media print{.receipt-navbar,.receipt-btn,.instruction-banner{display:none!important}body{background:white}.receipt-card{box-shadow:none;border:2px solid #000}}
@media(max-width:640px){.receipt-navbar{padding:.75rem 1rem}.receipt-container{padding:1rem}.receipt-card{padding:1.5rem 1.25rem}.instant-id-box .value{font-size:1.2rem}}
`;

const money = value => "₦" + Number(value || 0).toLocaleString("en-NG");
const copyCount = order => (order?.logbook_code || "").split(",").map(code=>code.trim()).filter(Boolean).length || 1;
const dateValue = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-NG", {day:"2-digit",month:"long",year:"numeric"});
};
const timeValue = value => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleTimeString("en-NG", {hour:"2-digit",minute:"2-digit"});
};

export default function StudentLogbookReceipt() {
  const { isAdmin, adminRole } = useCourseMateAdminSession();
  const [state,setState] = useState({status:"loading",message:"Verifying your payment...",order:null});
  const [lookupId,setLookupId] = useState("");
  const [lookupEmail,setLookupEmail] = useState("");
  useEffect(() => {
    let active = true;
    const show = next => { if(active) setState(next); };
    const verify = async () => {
      const stored = sessionStorage.getItem("lastInstantOrder");
      if(!stored){show({status:"error",message:"We couldn't find a recent instant purchase."});return;}
      let receipt;
      try { receipt = JSON.parse(stored); } catch { show({status:"error",message:"Invalid receipt data."});return; }
      if(!receipt?.instantId || !receipt?.email){show({status:"error",message:"Missing order ID or buyer email."});return;}
      try {
        const response = await fetch(window.location.origin + "/api/lookup-logbook-order", {
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({order_number:receipt.instantId,email:receipt.email})
        });
        const payload = await response.json();
        if(!response.ok || !payload.order){show({status:"error",message:payload.error || "We couldn't verify your payment. Please contact support."});return;}
        const order = payload.order;
        if(order.status === "paid_instant" || order.status === "collected"){
          if(Number(order.amount) !== Number(receipt.amount)){show({status:"error",message:"Receipt data mismatch. Please contact support."});return;}
          show({status:"success",order});
        } else if(order.status === "pending") show({status:"pending",message:"We couldn't verify your payment. If you just paid, please wait a moment and refresh this page."});
        else show({status:"error",message:"This order is not an instant purchase."});
      } catch(error) {
        console.error("Receipt verification error:",error);
        show({status:"error",message:"We couldn't verify your payment. Please try again."});
      }
    };
    verify();
    return () => { active = false; };
  }, []);

  const recoverReceipt = async event => {
    event.preventDefault();
    const orderNumber = lookupId.trim();
    const buyerEmail = lookupEmail.trim();
    if (!orderNumber || !buyerEmail) {
      setState({status:"error",message:"Enter the Instant Buy ID and the email used at checkout."});
      return;
    }
    setState({status:"loading",message:"Looking up your receipt...",order:null});
    try {
      const response = await fetch(window.location.origin + "/api/lookup-logbook-order", {
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({order_number:orderNumber,email:buyerEmail})
      });
      const payload = await response.json();
      if (!response.ok || !payload.order) throw new Error(payload.error || "No matching order was found.");
      if (payload.order.order_type !== "instant" && !String(payload.order.order_number || "").startsWith("INST-")) {
        throw new Error("Those details do not match an instant purchase.");
      }
      if (!["paid_instant","collected"].includes(payload.order.status)) {
        setState({status:"pending",message:"Payment is not confirmed yet. Please wait and refresh this page. Do not pay again."});
        return;
      }
      sessionStorage.setItem("lastInstantOrder",JSON.stringify({
        instantId:payload.order.order_number,email:buyerEmail,amount:payload.order.amount
      }));
      setState({status:"success",order:payload.order});
    } catch(error) {
      setState({status:"error",message:error.message || "Could not recover this receipt."});
    }
  };

  const order = state.order;
  return <>
    <style>{STYLES}</style>
    <nav className="receipt-navbar">
      <a href="../../index.html" className="brand">Course<span>Mate</span></a>
      <div style={{display:"flex",gap:"1rem",flexWrap:"wrap"}}>
        {isAdmin&&<><a href={adminRole==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html"}><i className="fas fa-tachometer-alt"/> Admin</a><a href="/admin/print-orders.html"><i className="fas fa-print"/> Print Queue</a></>}
        <a href="../../index.html"><i className="fas fa-home"/> Home</a>
        <a href="shop.html"><i className="fas fa-book"/> Shop</a>
      </div>
    </nav>
    <main className="receipt-container">
      <section className="receipt-card" id="receiptContainer">
        {state.status === "loading" && <div className="empty-state"><div className="receipt-spinner"/><p className="text" style={{marginTop:"1rem"}}>{state.message}</p></div>}
        {state.status === "success" && order && <>
          <div className="receipt-success"><i className="fas fa-check-circle"/></div>
          <h1 className="receipt-title">Payment Successful</h1>
          <p className="receipt-subtitle">Show this receipt to collect your logbook</p>
          <div className="instant-id-box"><div className="label">Instant Buy ID</div><div className="value">{order.order_number}</div></div>
          <div className="receipt-details">
            {[["Buyer Name",order.student_name],["Logbook",order.logbook_code],["Logbook Name",order.logbook_name],["Quantity",copyCount(order)],["Amount Paid",money(order.amount)],["Seller Code",order.referrer_code || "N/A"],["Date",dateValue(order.order_date)],["Time",timeValue(order.order_date)]].map(([label,value])=><div className="row" key={label}><span className="label">{label}</span><span className="value">{value || "—"}</span></div>)}
          </div>
          <div className="instruction-banner"><i className="fas fa-hand-point-right"/><div><strong>Show this to the seller</strong> to collect your logbook. Keep this receipt open or take a screenshot.</div></div>
          <button type="button" onClick={()=>window.print()} className="receipt-btn receipt-btn-primary"><i className="fas fa-print"/> Print Receipt</button>
          <a href="shop.html" className="receipt-btn receipt-btn-outline"><i className="fas fa-book"/> Buy Another Logbook</a>
        </>}
        {state.status === "pending" && <div className="empty-state"><i className="fas fa-hourglass-half" style={{color:"#eab308"}}/><h2 className="title">Payment Not Confirmed</h2><p className="text">{state.message}</p><a href="shop.html" className="receipt-btn receipt-btn-primary"><i className="fas fa-arrow-left"/> Back to Shop</a><button type="button" onClick={()=>window.location.reload()} className="receipt-btn receipt-btn-outline"><i className="fas fa-sync"/> Refresh Page</button></div>}
        {state.status === "error" && <div className="empty-state"><i className="fas fa-receipt"/><h2 className="title">No Receipt Found</h2><p className="text">{state.message}</p><form onSubmit={recoverReceipt} style={{textAlign:"left",margin:"1.25rem 0"}}>
          <label htmlFor="receipt-order-id" style={{display:"block",fontSize:".85rem",fontWeight:600,marginBottom:".35rem"}}>Instant Buy ID</label>
          <input id="receipt-order-id" value={lookupId} onChange={event=>setLookupId(event.target.value)} placeholder="INST-..." autoComplete="off" required style={{width:"100%",padding:".75rem",border:"1px solid var(--border)",borderRadius:8,marginBottom:".9rem",font:"inherit"}}/>
          <label htmlFor="receipt-email" style={{display:"block",fontSize:".85rem",fontWeight:600,marginBottom:".35rem"}}>Checkout email</label>
          <input id="receipt-email" type="email" value={lookupEmail} onChange={event=>setLookupEmail(event.target.value)} placeholder="Email used for purchase" autoComplete="email" required style={{width:"100%",padding:".75rem",border:"1px solid var(--border)",borderRadius:8,marginBottom:".9rem",font:"inherit"}}/>
          <button type="submit" className="receipt-btn receipt-btn-primary"><i className="fas fa-search"/> Recover Receipt</button>
        </form><a href="shop.html" className="receipt-btn receipt-btn-outline" style={{display:"inline-flex"}}><i className="fas fa-book"/> Go to Shop</a></div>}
      </section>
    </main>
  </>;
}
