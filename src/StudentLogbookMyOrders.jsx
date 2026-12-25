import { useEffect } from "react";

const PAGE_STYLES = "\n        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');\n* { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }\n        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-dark: #006d3f; }\n        * { box-sizing: border-box; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }\n        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }\n        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }\n        .navbar .brand span { font-weight: 300; color: var(--text); }\n        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }\n        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }\n        .navbar a:hover { color: var(--primary); }\n        .container { max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem; }\n        .card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; margin-bottom: 1.5rem; }\n        .card h1 { font-size: 1.5rem; font-weight: 700; margin: 0 0 0.5rem 0; display: flex; align-items: center; gap: 0.6rem; }\n        .card h1 i { color: var(--primary); }\n        .search-row { display: flex; gap: 0.75rem; margin-top: 1.5rem; flex-wrap: wrap; }\n        .search-row input { flex: 1; min-width: 200px; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.95rem; font-family: inherit; }\n        .search-row input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(0,135,81,0.15); }\n        .btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.75rem 1.5rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.9rem; transition: all 0.2s; touch-action: manipulation; }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .order-card { border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; margin-bottom: 1rem; background: var(--card); }\n        .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem; }\n        .order-number { font-weight: 700; font-size: 1rem; }\n        .order-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; }\n        .order-field { display: flex; flex-direction: column; gap: 0.2rem; }\n        .order-field .label { font-size: 0.7rem; color: var(--muted); text-transform: uppercase; font-weight: 600; }\n        .order-field .value { font-size: 0.9rem; font-weight: 500; color: var(--text); word-break: break-word; overflow-wrap: anywhere; }\n        .badge { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.3rem 0.75rem; border-radius: 6px; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }\n        .badge-accepted { background: #dcfce7; color: #166534; }\n        .badge-processing { background: #fef3c7; color: #92400e; }\n        .badge-ready { background: #ede9fe; color: #5b21b6; }\n        .badge-picked_up { background: #e5e7eb; color: #374151; }\n        .empty-state { text-align: center; padding: 3rem 1rem; color: var(--muted); }\n        .empty-state i { font-size: 3rem; margin-bottom: 1rem; opacity: 0.3; color: var(--primary); }\n        @media (max-width: 640px) {\n            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; }\n            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }\n            .navbar .nav-links a { font-size: 0.8rem; }\n            .container { padding: 1rem; }\n            .card { padding: 1.25rem; }\n            .card h1 { font-size: 1.2rem; }\n            .search-row { flex-direction: column; }\n            .search-row button { width: 100%; justify-content: center; }\n            .order-grid { grid-template-columns: 1fr; }\n        }\n    ";
const PAGE_MARKUP = "\n\n    <nav class=\"navbar\">\n        <a href=\"../../index.html\" class=\"brand\">Course<span>Mate</span></a>\n        <div class=\"nav-links\" id=\"navLinks\"></div>\n    </nav>\n\n    <div class=\"container\">\n        <div class=\"card\">\n            <h1><i class=\"fas fa-list\"></i> My Orders</h1>\n            <p style=\"color: var(--muted); margin: 0;\">Track all your logbook orders in one place.</p>\n\n            <div class=\"search-row\">\n                <input type=\"text\" id=\"orderNumberInput\" placeholder=\"Enter your order number...\" />\n                <input type=\"email\" id=\"orderEmailInput\" placeholder=\"Enter the email used at checkout...\" />\n                <button class=\"btn btn-primary\" data-search-orders><i class=\"fas fa-search\"></i> Search</button>\n            </div>\n            <p style=\"font-size: 0.8rem; color: var(--muted); margin-top: 0.5rem;\">Enter both details from your order confirmation. This protects other customers’ order information.</p>\n        </div>\n\n        <div id=\"resultsContainer\">\n            <div class=\"empty-state\">\n                <i class=\"fas fa-search\"></i>\n                <p>Enter your order number and checkout email to securely retrieve one order.</p>\n            </div>\n        </div>\n    </div>\n\n    \n";
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const STATUS_LABELS = { accepted:"Order Received", processing:"Being Prepared", ready:"Ready for Pickup", picked_up:"Picked Up" };
const STATUS_BADGE = { accepted:"badge-accepted", processing:"badge-processing", ready:"badge-ready", picked_up:"badge-picked_up" };

export default function StudentLogbookMyOrders() {
  useEffect(() => {
    const el = id => document.getElementById(id);
    const renderNavbar = () => {
      const studentEmail = localStorage.getItem("studentEmail");
      const adminEmail = localStorage.getItem("adminEmail");
      const mobile = window.innerWidth < 640;
      let html = "";
      if (adminEmail) {
        html += '<a href="/admin/dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
      } else if (studentEmail) {
        html += '<a href="../../student/dashboard.html"><i class="fas fa-tachometer-alt"></i> Dashboard</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
        if (!mobile) html += '<a href="#" data-orders-logout><i class="fas fa-sign-out-alt"></i> Logout</a>';
      } else {
        html += '<a href="../../index.html"><i class="fas fa-home"></i> Home</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a><a href="../../login.html"><i class="fas fa-sign-in-alt"></i> Login</a>';
        if (!mobile) html += '<a href="../../register.html"><i class="fas fa-user-plus"></i> Register</a>';
      }
      const nav = el("navLinks");
      if (nav) nav.innerHTML = html;
    };
    const searchOrders = async () => {
      const orderNumber = el("orderNumberInput")?.value.trim();
      const email = el("orderEmailInput")?.value.trim();
      if (!orderNumber || !email) { window.alert("Enter both your order number and checkout email."); return; }
      const container = el("resultsContainer");
      container.innerHTML = '<div class="empty-state"><i class="fas fa-spinner fa-spin"></i><p>Searching...</p></div>';
      try {
        const response = await fetch(window.location.origin + "/api/lookup-logbook-order", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({order_number:orderNumber,email})
        });
        const payload = await response.json();
        if (!response.ok || !payload.order) throw new Error(payload.error || "Order not found.");
        const order = payload.order;
        const status = String(order.status || "accepted");
        const badge = STATUS_BADGE[status] || "badge-accepted";
        const label = STATUS_LABELS[status] || status;
        container.innerHTML = '<div class="order-card">' +
          '<div class="order-header"><span class="order-number">' + esc(order.order_number) + '</span><span class="badge ' + badge + '">' + esc(label) + '</span></div>' +
          '<div class="order-grid">' +
          '<div class="order-field"><span class="label">Logbook</span><span class="value">' + esc(order.logbook_code || "---") + ' - ' + esc(order.logbook_name || "") + '</span></div>' +
          '<div class="order-field"><span class="label">Amount</span><span class="value">₦' + (Number(order.amount || 0)).toLocaleString() + '</span></div>' +
          '<div class="order-field"><span class="label">Order Date</span><span class="value">' + esc(order.order_date ? new Date(order.order_date).toLocaleDateString() : "---") + '</span></div>' +
          '<div class="order-field"><span class="label">Student</span><span class="value">' + esc(order.student_name || "---") + '</span></div>' +
          '<div class="order-field"><span class="label">Matric</span><span class="value">' + esc(order.matric_number || "---") + '</span></div>' +
          '<div class="order-field"><span class="label">Level / Group</span><span class="value">' + esc(order.level || "---") + ' / ' + esc(order.student_group || "---") + '</span></div>' +
          '</div></div>';
        localStorage.setItem("studentEmail", email);
      } catch (error) {
        container.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>' + esc(error.message || "No order found.") + '</p></div>';
      }
    };
    const onClick = event => {
      if (event.target.closest("[data-search-orders]")) { event.preventDefault(); searchOrders(); }
      if (event.target.closest("[data-orders-logout]")) {
        event.preventDefault();
        ["studentEmail","studentName","adminEmail","isTutorialStudent"].forEach(key => localStorage.removeItem(key));
        sessionStorage.clear();
        window.location.href = "../../index.html";
      }
    };
    const onKey = event => {
      if (event.key === "Enter" && ["orderNumberInput","orderEmailInput"].includes(event.target?.id)) searchOrders();
    };
    renderNavbar();
    const savedEmail = localStorage.getItem("studentEmail");
    if (savedEmail && el("orderEmailInput")) el("orderEmailInput").value = savedEmail;
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", renderNavbar);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", renderNavbar);
    };
  }, []);
  return <><style>{PAGE_STYLES}</style><div className="logbook-my-orders" dangerouslySetInnerHTML={{__html:PAGE_MARKUP}} /></>;
}
