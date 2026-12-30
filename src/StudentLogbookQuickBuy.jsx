import { useEffect, useState } from "react";
import Paystack from "@paystack/inline-js";
import { useCourseMateAdminSession } from "./lib/useCourseMateAdminSession.js";

const PAGE_STYLES="\n        :root {\n            --bg: #f9fafb; --card: #ffffff; --text: #111827;\n            --border: #e5e7eb; --muted: #6b7280;\n            --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;\n        }\n        * { box-sizing: border-box; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }\n        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }\n        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }\n        .navbar .brand span { font-weight: 300; color: var(--text); }\n        .navbar .nav-links { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }\n        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }\n        .navbar a:hover { color: var(--primary); }\n        .container { max-width: 640px; margin: 0 auto; padding: 2rem 1.5rem; }\n        .checkout-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; }\n        .checkout-card .title { font-size: 1.25rem; font-weight: 700; margin-bottom: 0.25rem; display: flex; align-items: center; gap: 0.5rem; }\n        .checkout-card .subtitle { color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem; }\n        .summary { background: var(--primary-light); padding: 1rem; border-radius: 10px; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }\n        .summary .label { color: var(--muted); font-size: 0.85rem; }\n        .summary .value { font-weight: 700; color: var(--primary); font-size: 1.1rem; }\n        .form-group { margin-bottom: 1rem; }\n        .form-group label { display: block; font-size: 0.85rem; font-weight: 500; margin-bottom: 0.25rem; }\n        .form-group input, .form-group select { width: 100%; padding: 0.75rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.95rem; font-family: inherit; }\n        .form-group input:focus, .form-group select:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(0,135,81,0.15); }\n        .form-group small { color: var(--muted); font-size: 0.75rem; margin-top: 0.25rem; display: block; }\n        .btn { width: 100%; padding: 0.85rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 1rem; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }\n        .loader { display: inline-block; width: 20px; height: 20px; border: 3px solid #e5e7eb; border-radius: 50%; border-top-color: #ffffff; animation: spin 0.8s linear infinite; }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .hidden { display: none !important; }\n        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 380px; width: 100%; }\n        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }\n        .toast.error { border-left-color: #dc2626; }\n        .toast.warning { border-left-color: #f59e0b; }\n        .toast.success { border-left-color: #22c55e; }\n        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }\n        .info-banner { background: #fef3c7; border-radius: 10px; padding: 0.85rem 1rem; margin-bottom: 1.5rem; font-size: 0.85rem; color: #92400e; display: flex; align-items: flex-start; gap: 0.5rem; }\n        .info-banner i { margin-top: 0.15rem; }\n        @media (max-width: 640px) {\n            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.5rem; }\n            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }\n            .navbar .nav-links a { font-size: 0.8rem; }\n            .container { padding: 1rem; }\n            .checkout-card { padding: 1.25rem; }\n        }\n    ";
const money=value=>"₦"+Number(value||0).toLocaleString("en-NG");
const makeReceipt=(order,sellerName,sellerCode)=>({instantId:order.order_number,buyerName:order.student_name,email:order.email,logbookCode:order.logbook_code,logbookName:order.logbook_name,amount:order.amount,sellerName,sellerCode,orderDate:new Date(order.order_date).toLocaleDateString(),orderTime:new Date(order.order_date).toLocaleTimeString()});

export default function StudentLogbookQuickBuy(){
  const { isAdmin, adminRole } = useCourseMateAdminSession();
  const [book,setBook]=useState(()=>{try{return JSON.parse(sessionStorage.getItem("selectedLogbook")||"null");}catch{return null;}});
  const [sellers,setSellers]=useState([]);
  const [sellerCode,setSellerCode]=useState("");
  const [fullName,setFullName]=useState("");
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState(null);
  const [pending,setPending]=useState(()=>{try{return JSON.parse(sessionStorage.getItem("pendingInstantPayment")||"null");}catch{return null;}});
  const [activePayment,setActivePayment]=useState(()=>{try{return JSON.parse(sessionStorage.getItem("activeLogbookPayment")||"null");}catch{return null;}});
  const [loadError,setLoadError]=useState("");
  useEffect(()=>{if(!book||!book.code||!book.name||!Number.isFinite(Number(book.price))){setToast({message:"No logbook selected. Redirecting...",type:"warning"});const t=window.setTimeout(()=>window.location.href="shop.html",1500);return()=>window.clearTimeout(t);}},[book]);
  useEffect(()=>{let active=true;fetch(window.location.origin+"/api/create-logbook-order",{method:"GET"}).then(async response=>{const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"Seller service is unavailable.");return Array.isArray(result.sellers)?result.sellers:[];}).then(data=>{if(active)setSellers(data);}).catch(error=>{console.error("Load sellers error:",error);if(active){setLoadError("Failed to load sellers. Please refresh.");setToast({message:"Failed to load sellers. Please refresh.",type:"error"});}});return()=>{active=false;};},[]);
  useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(null),5000);return()=>window.clearTimeout(t);},[toast]);
  const complete=order=>{sessionStorage.removeItem("pendingInstantPayment");sessionStorage.removeItem("activeLogbookPayment");sessionStorage.setItem("lastInstantOrder",JSON.stringify(makeReceipt(order,pending?.sellerName||sellers.find(s=>s.seller_code===sellerCode)?.name||"",pending?.sellerCode||sellerCode)));window.location.href="receipt.html";};
  const retry=async()=>{if(!pending)return;setBusy(true);try{const response=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"instant_sale",instant_id:pending.order.order_number,reference:pending.reference})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Payment confirmation is pending.");sessionStorage.removeItem("pendingInstantPayment");sessionStorage.setItem("lastInstantOrder",JSON.stringify(makeReceipt(pending.order,pending.sellerName,pending.sellerCode)));window.location.href="receipt.html";}catch(error){console.error("Instant payment retry failed:",error);setToast({message:"Confirmation is still pending. Do not pay again. Use Retry Confirmation.",type:"error"});}finally{setBusy(false);}};
  const confirmPayment=async(payment)=>{
    const response=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"instant_sale",instant_id:payment.order.order_number,reference:payment.reference})});
    const result=await response.json();
    if(!response.ok||!result.success)throw new Error(result.error||"Payment confirmation is still pending.");
    sessionStorage.removeItem("activeLogbookPayment");sessionStorage.removeItem("pendingInstantPayment");
    sessionStorage.setItem("lastInstantOrder",JSON.stringify(makeReceipt(payment.order,payment.sellerName,payment.sellerCode)));
    window.location.href="receipt.html";
  };
  const openPayment=(accessCode,payment)=>{
    try{
      const popup=new Paystack();
      popup.resumeTransaction(accessCode,{
        onSuccess:async transaction=>{setBusy(true);try{await confirmPayment({...payment,reference:transaction.reference||payment.reference});}catch(error){console.error("Instant payment verification after Paystack success failed:",error);const retryPayment={...payment,reference:transaction.reference||payment.reference};setPending(retryPayment);sessionStorage.setItem("pendingInstantPayment",JSON.stringify(retryPayment));setToast({message:"Paystack completed the payment. CourseMate is still confirming it. Do not pay again; use Retry Confirmation.",type:"warning"});}finally{setBusy(false);}},
        onError:error=>{console.error("Paystack checkout error:",error);setToast({message:error?.message||"Paystack could not load this transaction. Try Retry Confirmation before paying again.",type:"error"});},
        onCancel:()=>{}
      });
    }catch(error){
      console.error("Paystack popup error:",error);
      setToast({message:error?.message||"Unable to open Paystack. Try Retry Confirmation if you have already paid.",type:"error"});
    }
  };
  const submit=async event=>{
    event.preventDefault();
    if(pending){retry();return;}
    if(busy)return;
    if(activePayment?.access_code){setBusy(true);setToast(null);try{await confirmPayment(activePayment);}catch(error){if(error.message.includes("not completed")||error.message.includes("not awaiting payment")){openPayment(activePayment.access_code,activePayment);}else{setToast({message:"We are checking your existing payment. Do not pay again. "+error.message,type:"warning"});}}finally{setBusy(false);}return;}
    setBusy(true);setToast(null);
    try{
      const response=await fetch(window.location.origin+"/api/create-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_type:"instant",student_name:fullName.trim(),email:email.trim(),logbook_code:book.code,seller_code:sellerCode})});
      const payload=await response.json();
      if(!response.ok||!payload.order||!payload.access_code||!payload.reference)throw new Error(payload.error||"Could not initialize your payment.");
      const selectedSeller=sellers.find(s=>s.seller_code===sellerCode);
      const payment={order:payload.order,access_code:payload.access_code,reference:payload.reference,sellerName:selectedSeller?.name||"",sellerCode};
      sessionStorage.setItem("activeLogbookPayment",JSON.stringify(payment));
      setActivePayment(payment);
      openPayment(payload.access_code,payment);
    }catch(error){
      console.error("Instant order/payment initialization failed:",error);
      setToast({message:error.message||"Could not prepare your payment. Please try again.",type:"error"});
    }finally{setBusy(false);}
  };
  return <div className="logbook-quick-buy"><style>{PAGE_STYLES}</style>
    <nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">{isAdmin&&<><a href={adminRole==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html"}><i className="fas fa-tachometer-alt"/> Admin</a><a href="/admin/print-orders.html"><i className="fas fa-print"/> Print Queue</a></>}<a href="../../index.html"><i className="fas fa-home"/> Home</a><a href="shop.html"><i className="fas fa-arrow-left"/> Back to Shop</a></div></nav>
    {toast&&<div className="toast-container"><div className={"toast "+toast.type}><i className="fas fa-info-circle"/><span style={{flex:1}}>{toast.message}</span><button type="button" className="toast-close" aria-label="Close notification" onClick={()=>setToast(null)}>×</button></div></div>}
    <div className="container"><div className="checkout-card"><div className="title"><i className="fas fa-bolt" style={{color:"var(--primary)"}}/> Instant Buy</div><div className="subtitle">Quick purchase. Get your logbook right now.</div>
      <div className="info-banner"><i className="fas fa-info-circle"/><div>This is for <strong>instant pickup</strong>. Pay now, show your receipt to the seller, and collect your logbook immediately.</div></div>
      <div className="summary"><div><div className="label">Logbook</div><div className="value">{book?book.code+" - "+book.name:"Loading..."}</div></div><div><div className="label">Amount</div><div className="value">{money(book?.price)}</div></div></div>
      {loadError&&<p role="alert" style={{color:"#dc2626"}}>{loadError}</p>}
      {pending&&<p role="status" style={{color:"#92400e"}}>Payment confirmation is pending. Do not pay again; retry confirmation below.</p>}
      <form onSubmit={submit}><div className="form-group"><label htmlFor="fullName">Full Name <span style={{color:"#dc2626"}}>*</span></label><input id="fullName" type="text" placeholder="Enter your full name" required value={fullName} onChange={e=>setFullName(e.target.value)} disabled={Boolean(pending||activePayment||busy)}/></div>
      <div className="form-group"><label htmlFor="email">Email Address <span style={{color:"#dc2626"}}>*</span></label><input id="email" type="email" placeholder="you@example.com" required value={email} onChange={e=>setEmail(e.target.value)} disabled={Boolean(pending||activePayment||busy)}/><small>Used for your payment receipt. Not for marketing.</small></div>
      <div className="form-group"><label htmlFor="seller">Who sold you this? <span style={{color:"#dc2626"}}>*</span></label><select id="seller" required value={sellerCode} onChange={e=>setSellerCode(e.target.value)} disabled={Boolean(pending||activePayment||busy)}><option value="">-- Select Seller --</option>{sellers.map(s=><option key={s.seller_code} value={s.seller_code}>{s.name} ({s.seller_code})</option>)}</select><small>Required. Ask the seller for their code if you don't know.</small></div>
      <button type="submit" id="payBtn" className="btn btn-primary" style={{marginTop:"1rem"}} disabled={busy||!book}>{busy?<><span className="loader"/> {pending?"Confirming payment...":"Preparing order..."}</>:<><i className="fas fa-lock"/> {pending?"Retry Confirmation":activePayment?"Continue Payment":"Pay"}</>}</button></form>
    </div></div>
  </div>;
}
