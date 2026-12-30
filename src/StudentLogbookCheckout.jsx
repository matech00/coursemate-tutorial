import { useEffect, useState } from "react";
import Paystack from "@paystack/inline-js";
import { useCourseMateAdminSession } from "./lib/useCourseMateAdminSession.js";

const CART_KEY="logbookCart";
const readCart=()=>{try{const value=JSON.parse(localStorage.getItem(CART_KEY)||"[]");return Array.isArray(value)?value.map(item=>({...item,quantity:Math.max(1,Math.floor(Number(item.quantity)||1))})):[];}catch{return[];}};
const money=value=>"₦"+Number(value||0).toLocaleString("en-NG");

export default function StudentLogbookCheckout(){
  const { isAdmin, adminRole, logout } = useCourseMateAdminSession();
  const [items,setItems]=useState(readCart);
  const [form,setForm]=useState({studentName:"",matricNumber:"",email:"",phone:"",programme:"",level:"",group:"",department:"",studyCentre:""});
  const [busy,setBusy]=useState(false);
  const [toast,setToast]=useState(null);
  const [pending,setPending]=useState(()=>{try{return JSON.parse(sessionStorage.getItem("pendingLogbookPayment")||"null");}catch{return null;}});
  const [activePayment,setActivePayment]=useState(()=>{try{return JSON.parse(sessionStorage.getItem("activeLogbookPayment")||"null");}catch{return null;}});
  useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(null),5000);return()=>window.clearTimeout(t);},[toast]);
  const update=(key,value)=>setForm(old=>({...old,[key]:value}));
  const total=items.reduce((sum,item)=>sum+(Number(item.price)||0)*(Number(item.quantity)||1),0);
  const unitCount=items.reduce((sum,item)=>sum+(Number(item.quantity)||1),0);
  const isStudent=localStorage.getItem("isTutorialStudent")==="true";


  const complete=order=>{sessionStorage.removeItem("pendingLogbookPayment");sessionStorage.removeItem("activeLogbookPayment");sessionStorage.setItem("lastOrder",JSON.stringify({orderNumber:order.order_number,studentName:order.student_name,email:order.email,logbook:order.logbook_code,logbookName:order.logbook_name,itemsCount:pending?.itemsCount||unitCount,amount:order.amount,orderDate:new Date(order.order_date).toLocaleDateString(),deliveryDate:order.delivery_date?new Date(order.delivery_date).toLocaleDateString():""}));localStorage.removeItem(CART_KEY);window.location.href="confirmation.html";};
  const retry=async()=>{if(!pending)return;setBusy(true);try{const response=await fetch(window.location.origin+"/api/verify-logbook-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:pending.order.order_number,reference:pending.reference})});const result=await response.json();if(!response.ok||!result.success)throw new Error(result.error||"Confirmation is still pending.");complete(pending.order);}catch(error){console.error("Payment retry failed:",error);setToast({message:"Confirmation is still pending. Do not pay again. Keep your payment reference.",type:"error"});}finally{setBusy(false);}};
  const confirmPayment=async(payment)=>{
    const response=await fetch(window.location.origin+"/api/verify-logbook-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:payment.order.order_number,reference:payment.reference})});
    const result=await response.json();
    if(!response.ok||!result.success)throw new Error(result.error||"Payment confirmation is still pending.");
    complete(payment.order);
  };
  const openPayment=(accessCode,payment)=>{
    try{
      const popup=new Paystack();
      popup.resumeTransaction(accessCode,{
        onSuccess:async transaction=>{setBusy(true);try{await confirmPayment({...payment,reference:transaction.reference||payment.reference});}catch(error){console.error("Payment verification after Paystack success failed:",error);setPending({...payment,reference:transaction.reference||payment.reference});sessionStorage.setItem("pendingLogbookPayment",JSON.stringify({...payment,reference:transaction.reference||payment.reference}));setToast({message:"Paystack completed the payment. CourseMate is still confirming it. Do not pay again; use Retry Confirmation.",type:"warning"});}finally{setBusy(false);}},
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
      // Read submitted DOM values as the source of truth, including browser autofill.
      const submitted = new FormData(event.currentTarget);
      const field = key => String(submitted.get(key) ?? "").trim();
      const values = {
        studentName: field("studentName"),
        matricNumber: field("matricNumber").toUpperCase(),
        email: field("email"),
        phone: field("phone"),
        programme: field("programme"),
        level: field("level"),
        group: field("group"),
        department: field("department"),
        studyCentre: field("studyCentre")
      };
      const response=await fetch(window.location.origin+"/api/create-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_type:"normal",student_name:values.studentName,matric_number:values.matricNumber,email:values.email,phone:values.phone,department:values.department,programme:values.programme,level:values.level,student_group:values.group,study_centre:values.studyCentre,logbook_items:items.map(item=>({code:item.code,quantity:item.quantity||1}))})});
      const payload=await response.json();
      if(!response.ok||!payload.order||!payload.access_code||!payload.reference)throw new Error(payload.error||"Could not initialize your payment.");
      const payment={order:payload.order,access_code:payload.access_code,reference:payload.reference,itemsCount:unitCount};
      sessionStorage.setItem("activeLogbookPayment",JSON.stringify(payment));
      setActivePayment(payment);
      openPayment(payload.access_code,payment);
    }catch(error){
      console.error("Order/payment initialization failed:",error);
      setToast({message:error.message||"Could not prepare your payment. Please try again.",type:"error"});
    }finally{setBusy(false);}
  };
  return <div className="logbook-checkout-page"><style>{String.raw`
        :root {
            --bg: #f9fafb; --card: #ffffff; --text: #111827;
            --border: #e5e7eb; --muted: #6b7280;
            --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;
        }
        * { box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }
        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }
        .navbar .brand span { font-weight: 300; color: var(--text); }
        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; position: relative; }
        .navbar a:hover { color: var(--primary); }
        .cart-badge { position: absolute; top: -8px; right: -10px; background: #dc2626; color: white; font-size: 0.65rem; font-weight: 700; min-width: 18px; height: 18px; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 5px; }
        .cart-badge.hidden-badge { display: none; }

        .container { max-width: 640px; margin: 0 auto; padding: 2rem 1.5rem; }
        .checkout-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; }
        .checkout-card .title { font-size: 1.25rem; font-weight: 700; color: var(--text); margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }

        .items-list {
            background: var(--bg);
            border-radius: 10px;
            padding: 1rem;
            margin-bottom: 1.5rem;
        }
        .items-list .items-title {
            font-size: 0.75rem;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            font-weight: 700;
            color: var(--muted);
            margin-bottom: 0.75rem;
        }
        .checkout-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 0.6rem 0;
            border-bottom: 1px solid var(--border);
            font-size: 0.9rem;
        }
        .checkout-item:last-child { border-bottom: none; padding-bottom: 0; }
        .checkout-item .info { display: flex; flex-direction: column; }
        .checkout-item .info .code { font-weight: 700; color: var(--primary); font-size: 0.95rem; }
        .checkout-item .info .name { font-size: 0.8rem; color: var(--muted); margin-top: 0.15rem; }
        .checkout-item .price { font-weight: 700; color: var(--text); }
        .total-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-top: 0.85rem;
            margin-top: 0.85rem;
            border-top: 2px solid var(--primary);
        }
        .total-row .label { font-weight: 600; color: var(--text); font-size: 0.95rem; }
        .total-row .value { font-weight: 800; color: var(--primary); font-size: 1.3rem; }

        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; font-size: 0.85rem; font-weight: 500; color: var(--text); margin-bottom: 0.25rem; }
        .form-group input { width: 100%; padding: 0.6rem 0.75rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.95rem; font-family: inherit; }
        .form-group input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(0,135,81,0.15); }
        .form-group small { color: var(--muted); font-size: 0.75rem; display: block; margin-top: 0.25rem; }

        .btn { width: 100%; padding: 0.85rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 1rem; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; font-family: inherit; transition: background 0.2s; }
        .btn-primary { background: var(--primary); color: white; }
        .btn-primary:hover { background: var(--primary-dark); }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

        .loader { display: inline-block; width: 20px; height: 20px; border: 3px solid #e5e7eb; border-radius: 50%; border-top-color: #ffffff; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .hidden { display: none !important; }
        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 380px; width: 100%; }
        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }
        .toast.error { border-left-color: #dc2626; }
        .toast.warning { border-left-color: #f59e0b; }
        .toast.success { border-left-color: #22c55e; }
        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }

        @media (max-width: 640px) {
            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.5rem; }
            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; flex-wrap: wrap; }
            .navbar .nav-links a { font-size: 0.8rem; }
            .container { padding: 1rem; }
            .checkout-card { padding: 1.25rem; }
        }
    `}</style>
    <nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">{isAdmin?<><a href={adminRole==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html"}><i className="fas fa-tachometer-alt"/> Admin</a><a href="/admin/print-orders.html"><i className="fas fa-print"/> Print Queue</a><a href="shop.html"><i className="fas fa-book"/> Shop</a></>:isStudent?<><a href="../../student/dashboard.html"><i className="fas fa-tachometer-alt"/> Dashboard</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="cart.html"><i className="fas fa-shopping-cart"/> Cart</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a></>:<><a href="../../index.html"><i className="fas fa-home"/> Home</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="cart.html"><i className="fas fa-shopping-cart"/> Cart</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><a href="../../login.html"><i className="fas fa-sign-in-alt"/> Login</a></>}{(isAdmin||isStudent)&&<button type="button" className="nav-action" onClick={logout}>Logout</button>}</div></nav>
    {toast&&<div className="toast-container"><div className={"toast "+toast.type}><i className="fas fa-exclamation-circle"/><span style={{flex:1}}>{toast.message}</span><button type="button" className="toast-close" onClick={()=>setToast(null)}>×</button></div></div>}
    <div className="container"><div className="checkout-card"><div className="title"><i className="fas fa-credit-card" style={{color:"var(--primary)"}}/> Checkout</div>
      <div className="items-list"><div className="items-title">Your Items</div>{items.length? <>{items.map(item=><div className="checkout-item" key={item.code}><div className="info"><span className="code">{item.code} × {item.quantity||1}</span><span className="name">{item.name}</span></div><span className="price">{money(Number(item.price||0)*(Number(item.quantity)||1))}</span></div>)}<div className="total-row"><span className="label">Total ({unitCount} {unitCount===1?"copy":"copies"})</span><span className="value">{money(total)}</span></div></>:<p style={{color:"var(--muted)",fontSize:".9rem"}}>Your cart is empty.</p>}</div>
      {pending&&<p role="status" style={{color:"#92400e",fontSize:".9rem"}}>A payment confirmation is pending. Do not pay again; retry confirmation below.</p>}
      <form onSubmit={submit}>
        {[
          ["studentName","Full Name","Enter your full name","text",true],
          ["matricNumber","Matric Number","e.g., NOU123456789","text",true],
          ["email","Email Address","you@example.com","email",true],
          ["phone","Phone Number","080 123 4567","tel",true],
          ["programme","Programme (Degree)","e.g., Information Technology","text",true],
          ["level","Level","e.g., 100 Level","text",true],
          ["group","Group (optional)","e.g., Group A","text",false],
          ["department","Department (optional)","e.g., Computer Science","text",false],
          ["studyCentre","Study Centre (optional)","e.g., Ikorodu Study Centre","text",false]
        ].map(([key,label,placeholder,type,required])=><div className="form-group" key={key}><label htmlFor={key}>{label} {required&&<span style={{color:"#dc2626"}}>*</span>}</label><input id={key} name={key} type={type} placeholder={placeholder} required={required} value={form[key]} onChange={e=>update(key,e.target.value)} disabled={Boolean(pending||activePayment||busy)}/></div>)}
        <button type="submit" id="payBtn" className="btn btn-primary" disabled={busy||!items.length}>{busy?<><span className="loader"/> {pending?"Confirming payment...":"Preparing order..."}</>:<><i className="fas fa-credit-card"/> {pending?"Retry Confirmation":activePayment?"Continue Payment":"Pay"}</>}</button>
      </form>
      {busy&&<div style={{textAlign:"center",marginTop:"1rem"}}><div className="loader" style={{borderTopColor:"var(--primary)"}}/><p style={{color:"var(--muted)",marginTop:".5rem"}}>Processing payment...</p></div>}
    </div></div>
  </div>;
}
