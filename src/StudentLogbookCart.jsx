import { useEffect, useState } from "react";
const CART_KEY="logbookCart";
const readCart=()=>{try{const value=JSON.parse(localStorage.getItem(CART_KEY)||"[]");return Array.isArray(value)?value.map(item=>({...item,quantity:Math.max(1,Math.min(20,Math.floor(Number(item.quantity)||1)))})):[];}catch{return[];}};
const money=value=>"₦"+Number(value||0).toLocaleString("en-NG");
export default function StudentLogbookCart(){
  const [cart,setCart]=useState(readCart);
  useEffect(()=>{const sync=()=>setCart(readCart());window.addEventListener("storage",sync);return()=>window.removeEventListener("storage",sync);},[]);
  const save=next=>{localStorage.setItem(CART_KEY,JSON.stringify(next));setCart(next);};
  const remove=code=>save(cart.filter(item=>String(item.code)!==String(code)));
  const changeQuantity=(code,delta)=>{const next=cart.map(item=>String(item.code)===String(code)?{...item,quantity:Math.max(1,Math.min(20,(Number(item.quantity)||1)+delta))}:item);save(next);};
  const isAdmin=Boolean(localStorage.getItem("adminEmail")),isStudent=localStorage.getItem("isTutorialStudent")==="true";
  const logout=()=>{["studentEmail","studentName","isTutorialStudent","adminEmail"].forEach(key=>localStorage.removeItem(key));sessionStorage.clear();window.location.href="../../index.html";};
  const total=cart.reduce((sum,item)=>sum+(Number(item.price)||0)*(Number(item.quantity)||1),0);
  const unitCount=cart.reduce((sum,item)=>sum+(Number(item.quantity)||1),0);
  return <div className="logbook-cart-page"><style>{String.raw`
        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f; }
        * { box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }
        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }
        .navbar .brand span { font-weight: 300; color: var(--text); }
        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; position: relative; }
        .navbar a:hover { color: var(--primary); }
        .cart-link { position: relative; }
        .cart-badge { position: absolute; top: -8px; right: -10px; background: #dc2626; color: white; font-size: 0.65rem; font-weight: 700; min-width: 18px; height: 18px; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 5px; }
        .cart-badge.hidden-badge { display: none; }

        .container { max-width: 720px; margin: 0 auto; padding: 2rem 1.5rem; }

        .page-header { margin-bottom: 1.5rem; }
        .page-header h1 { font-size: 1.6rem; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 0.6rem; }
        .page-header h1 i { color: var(--primary); }
        .page-header p { color: var(--muted); font-size: 0.9rem; margin: 0.35rem 0 0 0; }

        .cart-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.5rem;
            margin-bottom: 1.25rem;
        }

        .cart-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem 0;
            border-bottom: 1px solid var(--border);
        }
        .cart-item:first-child { padding-top: 0; }
        .cart-item:last-child { border-bottom: none; padding-bottom: 0; }
        .cart-item .info { flex: 1; }
        .cart-item .code {
            font-size: 1.1rem;
            font-weight: 700;
            color: var(--primary);
            line-height: 1;
            margin-bottom: 0.25rem;
        }
        .cart-item .name {
            font-size: 0.9rem;
            color: var(--text);
            line-height: 1.3;
        }
        .quantity-control { display:flex; align-items:center; gap:.55rem; margin-top:.55rem; }
        .quantity-control button { width:30px; height:30px; border:1px solid var(--border); border-radius:7px; background:var(--bg); color:var(--text); cursor:pointer; font-size:1rem; }
        .quantity-control span { min-width:20px; text-align:center; font-weight:700; }
        .cart-item .price {
            font-size: 1rem;
            font-weight: 700;
            color: var(--text);
            margin-top: 0.35rem;
        }
        .cart-item .remove-btn {
            background: transparent;
            border: 1px solid var(--border);
            color: var(--muted);
            width: 36px;
            height: 36px;
            border-radius: 8px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
            flex-shrink: 0;
        }
        .cart-item .remove-btn:hover {
            background: #fee2e2;
            border-color: #fca5a5;
            color: #dc2626;
        }

        .total-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 0;
            border-top: 2px solid var(--border);
            margin-top: 1rem;
        }
        .total-row .label {
            font-size: 0.95rem;
            color: var(--muted);
            font-weight: 500;
        }
        .total-row .value {
            font-size: 1.4rem;
            font-weight: 800;
            color: var(--primary);
        }

        .btn {
            width: 100%;
            padding: 0.85rem;
            border: none;
            border-radius: 10px;
            font-weight: 600;
            cursor: pointer;
            font-size: 1rem;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            text-decoration: none;
            font-family: inherit;
            transition: background 0.2s;
        }
        .btn-primary { background: var(--primary); color: white; }
        .btn-primary:hover { background: var(--primary-dark); }
        .btn-outline { background: transparent; border: 2px solid var(--primary); color: var(--primary); margin-top: 0.75rem; }
        .btn-outline:hover { background: var(--primary-light); }

        .empty-state {
            text-align: center;
            padding: 3rem 1.5rem;
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            color: var(--muted);
        }
        .empty-state i { font-size: 3rem; margin-bottom: 1rem; opacity: 0.3; color: var(--primary); }
        .empty-state h2 { font-size: 1.2rem; color: var(--text); font-weight: 700; margin: 0 0 0.5rem 0; }
        .empty-state p { font-size: 0.9rem; margin: 0 0 1.5rem 0; }

        @media (max-width: 640px) {
            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.5rem; }
            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }
            .navbar .nav-links a { font-size: 0.8rem; }
            .container { padding: 1rem; }
            .page-header h1 { font-size: 1.3rem; }
            .cart-item .code { font-size: 1rem; }
            .cart-item .name { font-size: 0.85rem; }
        }
    `}</style>
    <nav className="navbar"><a href="../../index.html" className="brand">Course<span>Mate</span></a><div className="nav-links">
      {isAdmin?<><a href="/admin/dashboard.html"><i className="fas fa-tachometer-alt"/> Admin</a><a href="/admin/print-orders.html"><i className="fas fa-print"/> Print Queue</a><button type="button" className="nav-action" onClick={logout}>Logout</button></>:isStudent?<><a href="../../student/dashboard.html"><i className="fas fa-tachometer-alt"/> Dashboard</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><button type="button" className="nav-action" onClick={logout}>Logout</button></>:<><a href="../../index.html"><i className="fas fa-home"/> Home</a><a href="shop.html"><i className="fas fa-book"/> Shop</a><a href="my-orders.html"><i className="fas fa-list"/> My Orders</a><a href="../../login.html"><i className="fas fa-sign-in-alt"/> Login</a><a href="../../register.html"><i className="fas fa-user-plus"/> Register</a></>}
    </div></nav>
    <div className="container"><div className="page-header"><h1><i className="fas fa-shopping-cart"/> Your Cart</h1><p>Review your items and proceed to checkout.</p></div>
      {cart.length===0?<div className="empty-state"><i className="fas fa-shopping-cart"/><h2>Your cart is empty</h2><p>Add some logbooks to get started.</p><a href="shop.html" className="btn btn-primary" style={{display:"inline-flex",width:"auto",padding:".75rem 1.75rem"}}><i className="fas fa-book"/> Browse Logbooks</a></div>:<div className="cart-card">
        {cart.map(item=><div className="cart-item" key={item.code}><div className="info"><div className="code">{item.code}</div><div className="name">{item.name}</div><div className="price">{money(item.price)} each · {money(Number(item.price||0)*(Number(item.quantity)||1))} total</div><div className="quantity-control"><button type="button" aria-label={`Decrease ${item.code} quantity`} onClick={()=>changeQuantity(item.code,-1)} disabled={item.quantity<=1}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.code} quantity`} onClick={()=>changeQuantity(item.code,1)} disabled={unitCount>=20||item.quantity>=20}>+</button><span>copies</span></div></div><button type="button" className="remove-btn" title="Remove" aria-label={`Remove ${item.code}`} onClick={()=>remove(item.code)}><i className="fas fa-trash"/></button></div>)}
        <div className="total-row"><span className="label">Total ({unitCount} {unitCount===1?"copy":"copies"})</span><span className="value">{money(total)}</span></div>
        <button type="button" className="btn btn-primary" style={{marginTop:"1rem"}} onClick={()=>window.location.href="checkout.html"}><i className="fas fa-arrow-right"/> Proceed to Checkout</button>
        <a href="shop.html" className="btn btn-outline"><i className="fas fa-plus"/> Add More Logbooks</a>
      </div>}
    </div>
  </div>;
}
