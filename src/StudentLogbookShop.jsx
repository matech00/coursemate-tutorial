import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

const CART_KEY = "logbookCart";
const readCart = () => { try { const value=JSON.parse(localStorage.getItem(CART_KEY)||"[]"); return Array.isArray(value)?value.map(item=>({...item,quantity:Math.max(1,Math.floor(Number(item.quantity)||1))})):[]; } catch { return []; } };
const money = value => "₦" + Number(value||0).toLocaleString("en-NG");

export default function StudentLogbookShop() {
  const [books,setBooks]=useState([]);
  const [cart,setCart]=useState(readCart);
  const [status,setStatus]=useState("loading");
  const [toast,setToast]=useState(null);
  const cartCount=cart.reduce((sum,item)=>sum+(Number(item.quantity)||1),0);
  useEffect(()=>{ let active=true; supabase.from("logbooks").select("*").order("code").then(({data,error})=>{if(!active)return;if(error){console.error("Load error:",error);setStatus("error");return;}setBooks(data||[]);setStatus(data?.length?"ready":"empty");}); return()=>{active=false;}; },[]);
  useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(null),3500);return()=>window.clearTimeout(timer);},[toast]);
  const saveCart=next=>{localStorage.setItem(CART_KEY,JSON.stringify(next));setCart(next);};
  const toggleCart=book=>{const code=String(book.code);if(cart.some(item=>String(item.code)===code)){saveCart(cart.filter(item=>String(item.code)!==code));setToast({message:(book.name||code)+" removed from cart",type:"warning"});}else{const count=cart.reduce((sum,item)=>sum+(Number(item.quantity)||1),0);if(count>=20){setToast({message:"You can order a maximum of 20 copies per order.",type:"warning"});return;}saveCart([...cart,{code,name:book.name||"",price:Number(book.price||0),quantity:1}]);setToast({message:(book.name||code)+" added to cart",type:"success"});}};
  const instantBuy=book=>{sessionStorage.setItem("selectedLogbook",JSON.stringify({code:book.code,name:book.name,price:Number(book.price||0)}));window.location.href="quick-buy.html";};
  const isAdmin=Boolean(localStorage.getItem("adminEmail"));
  const isStudent=localStorage.getItem("isTutorialStudent")==="true";
  const logout=()=>{["studentEmail","studentName","isTutorialStudent","adminEmail"].forEach(key=>localStorage.removeItem(key));sessionStorage.clear();window.location.href="../../index.html";};
  return <div className="logbook-shop-page">
    <style>{String.raw`
        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f; }
        * { box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }
        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }
        .navbar .brand span { font-weight: 300; color: var(--text); }
        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; position: relative; }
        .navbar a:hover { color: var(--primary); }

        /* Cart badge */
        .cart-link { position: relative; }
        .cart-badge {
            position: absolute;
            top: -8px;
            right: -10px;
            background: #dc2626;
            color: white;
            font-size: 0.65rem;
            font-weight: 700;
            min-width: 18px;
            height: 18px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 5px;
        }
        .cart-badge.hidden-badge { display: none; }

        .container { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }

        .page-header { text-align: center; margin-bottom: 2.5rem; }
        .page-header h1 { font-size: 1.9rem; font-weight: 700; margin: 0; }
        .page-header p { color: var(--muted); font-size: 0.95rem; margin-top: 0.4rem; }

        .logbook-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }

        .logbook-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.5rem;
            transition: all 0.25s ease;
            position: relative;
            display: flex;
            flex-direction: column;
        }
        .logbook-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 30px rgba(0,0,0,0.08);
            border-color: #A5D6A7;
        }
        .logbook-card .course-code { font-size: 1.6rem; font-weight: 700; color: var(--primary); letter-spacing: -0.02em; line-height: 1; margin-bottom: 0.5rem; }
        .logbook-card .course-name { font-size: 0.95rem; color: var(--text); font-weight: 500; margin-bottom: 0.4rem; line-height: 1.4; }
        .logbook-card .description { font-size: 0.8rem; color: var(--muted); margin-bottom: 1rem; line-height: 1.5; flex: 1; }
        .logbook-card .price-row { display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border); }
        .logbook-card .price { font-size: 1.4rem; font-weight: 700; color: var(--text); }
        .logbook-card .price-note { font-size: 0.75rem; color: var(--muted); }

        .logbook-card .btn {
            width: 100%; padding: 0.7rem; border: none; border-radius: 10px;
            font-weight: 600; cursor: pointer; display: flex; align-items: center;
            justify-content: center; gap: 0.5rem; font-size: 0.9rem;
            transition: background 0.2s; touch-action: manipulation;
            -webkit-tap-highlight-color: transparent; font-family: inherit;
            margin-bottom: 0.5rem;
        }
        .logbook-card .btn:last-child { margin-bottom: 0; }
        .logbook-card .btn-cart { background: transparent; color: var(--primary); border: 2px solid var(--primary); }
        .logbook-card .btn-cart:hover { background: var(--primary-light); }
        .logbook-card .btn-cart.in-cart { background: #22c55e; color: white; border-color: #22c55e; }
        .logbook-card .btn-instant { background: var(--primary); color: white; }
        .logbook-card .btn-instant:hover { background: var(--primary-dark); }
        .logbook-card .btn:active { transform: scale(0.98); }

        .logbook-card::before {
            content: ''; position: absolute; top: 0; left: 1.5rem; right: 1.5rem; height: 3px;
            background: var(--primary); border-radius: 0 0 3px 3px; opacity: 0; transition: opacity 0.25s;
        }
        .logbook-card:hover::before { opacity: 1; }

        /* Floating cart button */
        .floating-cart {
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 999px;
            padding: 1rem 1.5rem;
            font-weight: 600;
            font-size: 0.95rem;
            box-shadow: 0 12px 30px rgba(0,135,81,0.3);
            cursor: pointer;
            display: none;
            align-items: center;
            gap: 0.6rem;
            z-index: 999;
            transition: transform 0.2s, box-shadow 0.2s;
            font-family: inherit;
        }
        .floating-cart:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(0,135,81,0.4); }
        .floating-cart.visible { display: flex; }
        .floating-cart .badge {
            background: white;
            color: var(--primary);
            border-radius: 999px;
            padding: 0.1rem 0.5rem;
            font-size: 0.8rem;
            font-weight: 700;
        }

        .loader { width: 30px; height: 30px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 380px; width: 100%; }
        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; animation: slideIn 0.3s ease; }
        .toast.success { border-left-color: #22c55e; }
        .toast.error { border-left-color: #dc2626; }
        .toast.warning { border-left-color: #f59e0b; }
        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        .hidden { display: none !important; }

        @media (max-width: 768px) {
            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; }
            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }
            .navbar .nav-links a { font-size: 0.8rem; }
            .container { padding: 1.25rem 1rem; }
            .page-header h1 { font-size: 1.5rem; }
            .page-header p { font-size: 0.85rem; }
            .logbook-grid { grid-template-columns: 1fr; }
            .logbook-card { padding: 1.25rem; }
        }
    `}</style>
    <nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">
      {isAdmin?<><a href="/admin/dashboard.html"><i className="fas fa-tachometer-alt"/> Admin</a><a href="/admin/print-orders.html"><i className="fas fa-print"/> Print Queue</a><button type="button" className="nav-action" onClick={logout}>Logout</button></>:isStudent?<><a href="../../student/dashboard.html"><i className="fas fa-tachometer-alt"/> Dashboard</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="cart.html" className="cart-link"><i className="fas fa-shopping-cart"/> Cart <span className={`cart-badge ${cartCount?"":"hidden-badge"}`}>{cartCount}</span></a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><button type="button" className="nav-action" onClick={logout}>Logout</button></>:<><a href="../../index.html"><i className="fas fa-home"/> Home</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="cart.html" className="cart-link"><i className="fas fa-shopping-cart"/> Cart <span className={`cart-badge ${cart.length?"":"hidden-badge"}`}>{cart.length}</span></a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><a href="../../login.html"><i className="fas fa-sign-in-alt"/> Login</a><a href="../../register.html"><i className="fas fa-user-plus"/> Register</a></>}
    </div></nav>
    {toast&&<div className="toast-container"><div className={`toast ${toast.type}`}><i className="fas fa-info-circle"/><span style={{flex:1}}>{toast.message}</span><button className="toast-close" onClick={()=>setToast(null)} aria-label="Close">×</button></div></div>}
    <div className="container"><div className="page-header"><h1>Practical Logbooks</h1><p>Add items to cart and checkout together, or buy instantly for pickup.</p></div>
      {status==="loading"&&<div style={{textAlign:"center",padding:"3rem 0"}}><div className="loader"/><p style={{color:"var(--muted)",marginTop:".5rem"}}>Loading available logbooks...</p></div>}
      {status==="error"&&<p style={{color:"#dc2626",textAlign:"center"}}>Failed to load logbooks.</p>}
      {status==="empty"&&<p style={{color:"var(--muted)",textAlign:"center"}}>No logbooks available.</p>}
      {status==="ready"&&<div className="logbook-grid">{books.map(book=>{const inCart=cart.some(item=>String(item.code)===String(book.code));return <div className="logbook-card" key={book.code}><div className="course-code">{book.code}</div><div className="course-name">{book.name}</div><p className="description">{book.description||"Official practical logbook. Order for 48-hour delivery or buy instantly for pickup."}</p><div className="price-row"><span className="price">{money(book.price)}</span><span className="price-note">one-time</span></div><button type="button" className={`btn btn-cart ${inCart?"in-cart":""}`} onClick={()=>toggleCart(book)}><i className={`fas ${inCart?"fa-check":"fa-cart-plus"}`}/>{inCart?"In Cart":"Add to Cart"}</button><button type="button" className="btn btn-instant" onClick={()=>instantBuy(book)}><i className="fas fa-bolt"/> Buy Instant</button></div>;})}</div>}
    </div>
    {cartCount>0&&<button type="button" className="floating-cart visible" onClick={()=>window.location.href="cart.html"}><i className="fas fa-shopping-cart"/><span>View Cart</span><span className="badge">{cartCount}</span></button>}
  </div>;
}
