import { useEffect, useState } from "react";

const CART_KEY = "logbookCart";
const readCart = () => {
  try { const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

export default function StudentLogbookCheckout() {
  const [cart] = useState(readCart);
  useEffect(() => {
    const $ = id => document.getElementById(id);
    const items = readCart();
    const total = items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    const itemsContent = $("itemsContent");
    const payBtn = $("payBtn");
    const statusDiv = $("paymentStatus");
    let active = true;
    const toast = (message, type = "info") => {
      const container = $("toastContainer");
      const node = document.createElement("div");
      node.className = "toast " + type;
      const icons = {success:"fa-check-circle",error:"fa-exclamation-circle",warning:"fa-exclamation-triangle",info:"fa-info-circle"};
      const icon = document.createElement("i"); icon.className = "fas " + (icons[type] || icons.info); icon.style.color = "var(--primary)";
      const text = document.createElement("span"); text.style.flex = "1"; text.textContent = message;
      const close = document.createElement("button"); close.className = "toast-close"; close.textContent = "×"; close.addEventListener("click", () => node.remove());
      node.append(icon,text,close); container.appendChild(node); window.setTimeout(() => node.remove(),5000);
    };
    const clearCart = () => localStorage.removeItem(CART_KEY);
    const setButton = (label, disabled) => { payBtn.disabled = disabled; payBtn.innerHTML = label; };
    const nav = $("navLinks");
    const isTutorialStudent = localStorage.getItem("isTutorialStudent") === "true";
    const adminEmail = localStorage.getItem("adminEmail");
    let navHtml = "";
    if (adminEmail) navHtml = '<a href="/admin/dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
    else if (isTutorialStudent) navHtml = '<a href="../../student/dashboard.html"><i class="fas fa-tachometer-alt"></i> Dashboard</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a><a href="cart.html"><i class="fas fa-shopping-cart"></i> Cart</a><a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a>';
    else navHtml = '<a href="../../index.html"><i class="fas fa-home"></i> Home</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a><a href="cart.html"><i class="fas fa-shopping-cart"></i> Cart</a><a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a>' + (window.innerWidth >= 640 ? '<a href="../../login.html"><i class="fas fa-sign-in-alt"></i> Login</a>' : "");
    nav.innerHTML = navHtml;
    if (!items.length) {
      itemsContent.innerHTML = '<p style="color:var(--muted);font-size:.9rem;">Your cart is empty.</p>';
      const redirect = window.setTimeout(() => { window.location.href = "shop.html"; }, 2000);
      return () => { active = false; window.clearTimeout(redirect); };
    }
    itemsContent.innerHTML = items.map(item => '<div class="checkout-item"><div class="info"><span class="code">'+escapeHtml(item.code)+'</span><span class="name">'+escapeHtml(item.name)+'</span></div><span class="price">₦'+(Number(item.price)||0).toLocaleString()+'</span></div>').join("") +
      '<div class="total-row"><span class="label">Total ('+items.length+' '+(items.length===1?"item":"items")+')</span><span class="value">₦'+total.toLocaleString()+'</span></div>';

    const form = $("checkoutForm");
    const handleSubmit = async event => {
      event.preventDefault();
      const pendingRaw = sessionStorage.getItem("pendingLogbookPayment");
      if (pendingRaw) {
        try {
          const pending = JSON.parse(pendingRaw);
          setButton('<div class="loader"></div> Confirming payment...',true);
          const response = await fetch(window.location.origin + "/api/verify-logbook-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:pending.order.order_number,reference:pending.reference})});
          const result = await response.json();
          if (!response.ok || !result.success) throw new Error(result.error || "Confirmation is still pending.");
          const order = pending.order;
          sessionStorage.removeItem("pendingLogbookPayment");
          sessionStorage.setItem("lastOrder",JSON.stringify({orderNumber:order.order_number,studentName:order.student_name,email:order.email,logbook:order.logbook_code,logbookName:order.logbook_name,itemsCount:pending.itemsCount,amount:order.amount,orderDate:new Date(order.order_date).toLocaleDateString(),deliveryDate:order.delivery_date?new Date(order.delivery_date).toLocaleDateString():""}));
          localStorage.setItem("studentEmail",order.email); localStorage.setItem("studentName",order.student_name); clearCart();
          window.location.href = "confirmation.html";
        } catch (error) {
          console.error("Payment retry failed:",error); toast("Confirmation is still pending. Do not pay again. Keep your payment reference.","error");
          setButton('<i class="fas fa-credit-card"></i> Retry Confirmation',false); statusDiv.classList.add("hidden");
        }
        return;
      }
      if (!items.length) { toast("Your cart is empty.","error"); return; }
      const value = id => $(id).value.trim();
      const studentName=value("studentName"), matricNumber=value("matricNumber").toUpperCase(), email=value("email"), phone=value("phone"), department=value("department"), programme=value("programme"), level=value("level"), group=value("group"), studyCentre=value("studyCentre");
      if (!studentName || !matricNumber || !email || !phone || !programme || !level) { toast("Please fill in all required fields.","error"); return; }
      if (!/^NOU\\d{9}$/.test(matricNumber)) { toast("Invalid Matric Number. Format: NOU + 9 digits (e.g., NOU123456789).","error"); return; }
      if (!window.PaystackPop) { toast("Payment service is unavailable. Please refresh and try again.","error"); return; }
      setButton('<div class="loader"></div> Processing...',true); statusDiv.classList.remove("hidden");
      try {
        const response = await fetch(window.location.origin + "/api/create-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_type:"normal",student_name:studentName,matric_number:matricNumber,email,phone,department,programme,level,student_group:group,study_centre:studyCentre,logbook_codes:items.map(item=>item.code)})});
        const payload = await response.json();
        if (!response.ok || !payload.order) throw new Error(payload.error || "Could not create order.");
        const order = payload.order;
        const reference = "LOG-" + Date.now() + "-" + Math.floor(Math.random()*1000000);
        const handler = window.PaystackPop.setup({key:"pk_test_bab718f93005134c2437a6f9fe83f3f8db6d966a",email:order.email,amount:Number(order.amount)*100,currency:"NGN",ref:reference,metadata:{custom_fields:[{display_name:"Order Number",variable_name:"order_number",value:order.order_number},{display_name:"Items",variable_name:"items",value:order.logbook_code}]},
          callback: async payment => {
            try {
              const verifyResponse = await fetch(window.location.origin + "/api/verify-logbook-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:order.order_number,reference:payment.reference})});
              const verified = await verifyResponse.json();
              if (!verifyResponse.ok || !verified.success) throw new Error(verified.error || "Payment verification is pending.");
              sessionStorage.setItem("lastOrder",JSON.stringify({orderNumber:order.order_number,studentName:order.student_name,email:order.email,logbook:order.logbook_code,logbookName:order.logbook_name,itemsCount:items.length,amount:order.amount,orderDate:new Date(order.order_date).toLocaleDateString(),deliveryDate:order.delivery_date?new Date(order.delivery_date).toLocaleDateString():""}));
              localStorage.setItem("studentEmail",order.email); localStorage.setItem("studentName",order.student_name); clearCart(); window.location.href="confirmation.html";
            } catch (error) {
              console.error("Payment confirmation error:",error);
              sessionStorage.setItem("pendingLogbookPayment",JSON.stringify({order,reference:payment.reference,itemsCount:items.length}));
              toast("Payment was received but confirmation is pending. Do not pay again; use Retry Confirmation.","error");
              setButton('<i class="fas fa-credit-card"></i> Retry Confirmation',false); statusDiv.classList.add("hidden");
            }
          },
          onClose: () => { toast("Payment cancelled. Your pending order has not been paid.","warning"); setButton('<i class="fas fa-credit-card"></i> Pay Now',false); statusDiv.classList.add("hidden"); }
        });
        handler.openIframe();
      } catch (error) {
        console.error("Order creation error:",error); toast("Failed to create order: " + (error.message || "Unknown error"),"error");
        setButton('<i class="fas fa-credit-card"></i> Pay Now',false); statusDiv.classList.add("hidden");
      }
    };
    form.addEventListener("submit",handleSubmit);
    return () => { active = false; form.removeEventListener("submit",handleSubmit); };
  }, []);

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
    `}</style><div dangerouslySetInnerHTML={{__html:`

    <nav class="navbar">
        <a href="../../index.html" class="brand">Course<span>Mate</span></a>
        <div class="nav-links" id="navLinks"></div>
    </nav>

    <div id="toastContainer" class="toast-container"></div>

    <div class="container">
        <div class="checkout-card">
            <div class="title"><i class="fas fa-credit-card" style="color: var(--primary);"></i> Checkout</div>

            <!-- Cart items list -->
            <div id="itemsList" class="items-list">
                <div class="items-title">Your Items</div>
                <div id="itemsContent"><p style="color: var(--muted); font-size: 0.9rem;">Loading...</p></div>
            </div>

            <form id="checkoutForm">
                <div class="form-group">
                    <label for="studentName">Full Name <span style="color: #dc2626;">*</span></label>
                    <input type="text" id="studentName" placeholder="Enter your full name" required />
                </div>
                <div class="form-group">
                    <label for="matricNumber">Matric Number <span style="color: #dc2626;">*</span></label>
                    <input type="text" id="matricNumber" placeholder="e.g., NOU123456789" required />
                </div>
                <div class="form-group">
                    <label for="email">Email Address <span style="color: #dc2626;">*</span></label>
                    <input type="email" id="email" placeholder="you@example.com" required />
                </div>
                <div class="form-group">
                    <label for="phone">Phone Number <span style="color: #dc2626;">*</span></label>
                    <input type="tel" id="phone" placeholder="080 123 4567" required />
                </div>
                <div class="form-group">
                    <label for="programme">Programme (Degree) <span style="color: #dc2626;">*</span></label>
                    <input type="text" id="programme" placeholder="e.g., Information Technology" required />
                </div>
                <div class="form-group">
                    <label for="level">Level <span style="color: #dc2626;">*</span></label>
                    <input type="text" id="level" placeholder="e.g., 100 Level" required />
                </div>
                <div class="form-group">
                    <label for="group">Group (optional)</label>
                    <input type="text" id="group" placeholder="e.g., Group A" />
                </div>
                <div class="form-group">
                    <label for="department">Department (optional)</label>
                    <input type="text" id="department" placeholder="e.g., Computer Science" />
                </div>
                <div class="form-group">
                    <label for="studyCentre">Study Centre (optional)</label>
                    <input type="text" id="studyCentre" placeholder="e.g., Ikorodu Study Centre" />
                </div>

                <button type="submit" id="payBtn" class="btn btn-primary">
                    <i class="fas fa-credit-card"></i> Pay Now
                </button>
            </form>

            <div id="paymentStatus" class="hidden" style="text-align: center; margin-top: 1rem;">
                <div class="loader" style="border-top-color: var(--primary);"></div>
                <p style="color: var(--muted); margin-top: 0.5rem;">Processing payment...</p>
            </div>
        </div>
    </div>

    
`}} /></div>;
}
