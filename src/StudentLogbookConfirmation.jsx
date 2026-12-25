import { useEffect } from "react";

const STATUS_STEPS = [
  { code: "accepted", label: "Received", icon: "fa-check" },
  { code: "processing", label: "Preparing", icon: "fa-cog" },
  { code: "ready", label: "Ready", icon: "fa-box" },
  { code: "picked_up", label: "Picked Up", icon: "fa-check-double" }
];
const STATUS_LABELS = { accepted:"Order Received", processing:"Being Prepared", ready:"Ready for Pickup", picked_up:"Picked Up" };
const STATUS_BADGE = { accepted:"badge-accepted", processing:"badge-processing", ready:"badge-ready", picked_up:"badge-picked_up" };
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

export default function StudentLogbookConfirmation() {
  useEffect(() => {
    const el = id => document.getElementById(id);
    const nav = el("navLinks");
    const tutorial = localStorage.getItem("isTutorialStudent") === "true";
    const admin = localStorage.getItem("adminEmail");
    const mobile = window.innerWidth < 640;
    let navHtml = "";
    if (admin) navHtml = '<a href="/admin/dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
    else if (tutorial) navHtml = '<a href="../../student/dashboard.html"><i class="fas fa-tachometer-alt"></i> Dashboard</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a><a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a>' + (!mobile ? '<a href="#" id="logoutLink"><i class="fas fa-sign-out-alt"></i> Logout</a>' : "");
    else navHtml = '<a href="../../index.html"><i class="fas fa-home"></i> Home</a><a href="shop.html"><i class="fas fa-book"></i> Shop</a><a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a><a href="../../login.html"><i class="fas fa-sign-in-alt"></i> Login</a>';
    nav.innerHTML = navHtml;
    const logout = () => { ["studentEmail","studentName","isTutorialStudent","adminEmail"].forEach(k => localStorage.removeItem(k)); sessionStorage.clear(); window.location.href="../../index.html"; };
    const logoutLink=el("logoutLink"); logoutLink?.addEventListener("click",e=>{e.preventDefault();logout();});
    const renderTracker = status => {
      let idx=STATUS_STEPS.findIndex(s=>s.code===status); if(idx<0) idx=0;
      el("statusTracker").innerHTML=STATUS_STEPS.map((step,i)=>{const cls=i<idx?"done":i===idx?"active":"pending";const icon=i<idx?"fa-check":step.icon;return '<div class="step"><div class="circle '+cls+'"><i class="fas '+icon+'"></i></div><div class="label">'+step.label+'</div></div>';}).join("");
    };
    const renderItems = order => {
      if(!order.logbookName){el("itemsContent").innerHTML='<p style="color:var(--muted);font-size:.9rem;">---</p>';return;}
      el("itemsContent").innerHTML=order.logbookName.split(" | ").map(name=>'<div class="item-row"><span>'+esc(name)+'</span></div>').join("");
    };
    const renderItemsFromDb = order => {
      const codes=(order.logbook_code||"").split(",").map(x=>x.trim());
      const names=(order.logbook_name||"").split(" | ");
      if(!codes[0]) return;
      el("itemsContent").innerHTML=codes.map((code,i)=>'<div class="item-row"><div><span class="item-code">'+esc(code)+'</span><div class="item-name">'+esc((names[i]||"").replace(code+" - ",""))+'</div></div></div>').join("");
    };
    const lookup = async order => {
      const response=await fetch(window.location.origin+"/api/lookup-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_number:order.orderNumber,email:order.email})});
      const payload=await response.json();
      if(!response.ok||!payload.order) throw new Error(payload.error||"Order could not be verified.");
      return payload.order;
    };
    const loadCurrentOrder = async () => {
      const raw=sessionStorage.getItem("lastOrder");
      if(!raw){el("orderNumber").textContent="No order found";renderTracker("accepted");return;}
      let order;
      try{order=JSON.parse(raw);}catch{el("orderNumber").textContent="Invalid order data";return;}
      el("orderNumber").textContent=order.orderNumber||"---";
      el("studentName").textContent=order.studentName||"---";
      el("amountPaid").textContent=order.amount?"₦"+Number(order.amount).toLocaleString():"---";
      el("orderDate").textContent=order.orderDate||new Date().toLocaleDateString();
      renderItems(order);
      try{
        const dbOrder=await lookup(order);
        if(!["accepted","processing","ready","picked_up"].includes(dbOrder.status)) throw new Error("Payment is not confirmed yet.");
        const status=dbOrder.status;
        el("orderStatusBadge").innerHTML='<span class="badge '+(STATUS_BADGE[status]||"badge-accepted")+'">'+esc(STATUS_LABELS[status]||status)+'</span>';
        renderTracker(status); renderItemsFromDb(dbOrder);
        const key="emailSent_"+order.orderNumber;
        if(dbOrder.email&&!sessionStorage.getItem(key)){
          sessionStorage.setItem(key,"1");
          fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"order_received",order_number:order.orderNumber})}).catch(err=>console.error("Email error:",err));
        }
      }catch(error){console.error("Order lookup error:",error);el("orderStatusBadge").textContent="Confirmation pending";renderTracker("accepted");}
    };
    const loadMyOrders = async () => {
      const raw=sessionStorage.getItem("lastOrder");
      if(!raw){el("myOrdersContent").innerHTML='<p style="color:var(--muted);text-align:center;font-size:.9rem;">Use your order number and checkout email on the My Orders page to look up an order.</p>';return;}
      try{
        const order=JSON.parse(raw), o=await lookup(order), badge=STATUS_BADGE[o.status]||"badge-accepted", label=STATUS_LABELS[o.status]||o.status;
        el("myOrdersContent").innerHTML='<table class="history-table"><thead><tr><th>Logbook</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody><tr><td data-label="Logbook">'+esc(o.logbook_code||"---")+'</td><td data-label="Amount">₦'+Number(o.amount||0).toLocaleString()+'</td><td data-label="Date">'+(o.order_date?new Date(o.order_date).toLocaleDateString():"---")+'</td><td data-label="Status"><span class="badge '+badge+'">'+esc(label)+'</span></td></tr></tbody></table>';
      }catch{el("myOrdersContent").innerHTML='<p style="color:var(--muted);text-align:center;font-size:.9rem;">Could not load this order.</p>';}
    };
    const openFeedback = () => {
      el("feedbackModal").classList.add("active");el("feedbackSuccessView").style.display="none";el("feedbackFormView").style.display="block";
      try{const o=JSON.parse(sessionStorage.getItem("lastOrder")||"{}");if(o.studentName)el("fbName").value=o.studentName;if(o.email)el("fbEmail").value=o.email;}catch{}
    };
    const closeFeedback = () => el("feedbackModal").classList.remove("active");
    const handleFeedback = async event => {
      event.preventDefault();
      const name=el("fbName").value.trim(),email=el("fbEmail").value.trim(),subject=el("fbSubject").value.trim(),message=el("fbMessage").value.trim();
      if(!name||!email||!subject||!message){alert("Please fill in all fields.");return;}
      try{
        const response=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"feedback",to:"coursematetutorial@gmail.com",full_name:name,email,subject,message})});
        if(!response.ok) throw new Error("HTTP "+response.status);
        await response.json();el("feedbackForm").reset();el("feedbackFormView").style.display="none";el("feedbackSuccessView").style.display="block";
      }catch(error){console.error(error);alert("Failed to send feedback. Try again.");}
    };
    const openBtn=el("openFeedbackButton"), closeBtn=el("closeFeedbackButton"), form=el("feedbackForm"), modal=el("feedbackModal");
    openBtn?.addEventListener("click",openFeedback);closeBtn?.addEventListener("click",closeFeedback);form?.addEventListener("submit",handleFeedback);
    const backdrop=e=>{if(e.target===modal)closeFeedback();};document.addEventListener("click",backdrop);
    loadCurrentOrder();loadMyOrders();
    const interval=window.setInterval(loadCurrentOrder,30000);
    return ()=>{window.clearInterval(interval);logoutLink?.removeEventListener("click",logout);openBtn?.removeEventListener("click",openFeedback);closeBtn?.removeEventListener("click",closeFeedback);form?.removeEventListener("submit",handleFeedback);document.removeEventListener("click",backdrop);};
  }, []);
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
    `}</style><div dangerouslySetInnerHTML={{__html:`

    <nav class="navbar">
        <a href="../../index.html" class="brand">Course<span>Mate</span></a>
        <div class="nav-links" id="navLinks"></div>
    </nav>

    <div class="container">

        <!-- SUCCESS CARD -->
        <div class="card">
            <div class="success-icon"><i class="fas fa-check-circle"></i></div>
            <h1>Order Confirmed</h1>
            <p class="subtitle">Your logbook order has been placed successfully.</p>

            <div class="order-details">
                <div class="row"><span class="label">Order Number</span><span class="value" id="orderNumber">---</span></div>
                <div class="row"><span class="label">Student Name</span><span class="value" id="studentName">---</span></div>
                <div class="row"><span class="label">Amount Paid</span><span class="value" id="amountPaid">---</span></div>
                <div class="row"><span class="label">Order Date</span><span class="value" id="orderDate">---</span></div>
                <div class="row"><span class="label">Status</span><span class="value" id="orderStatusBadge">---</span></div>
            </div>

            <!-- ITEMS LIST -->
            <div class="items-section" id="itemsSection">
                <div class="items-title">Items Ordered</div>
                <div id="itemsContent"><p style="color: var(--muted); font-size: 0.9rem;">Loading...</p></div>
            </div>

            <h3 class="section-title" style="margin-top: 1.5rem;"><i class="fas fa-stream"></i> Order Progress</h3>
            <div class="status-steps" id="statusTracker"></div>

            <div class="actions">
                <a href="my-orders.html" class="btn btn-primary"><i class="fas fa-list"></i> View All My Orders</a>
                <button id="openFeedbackButton" class="btn btn-outline"><i class="fas fa-comment-dots"></i> Send Feedback</button>
            </div>
        </div>

        <!-- MY ORDERS -->
        <div class="card">
            <h3 class="section-title"><i class="fas fa-history"></i> My Orders</h3>
            <div id="myOrdersContent">
                <p style="color: var(--muted); text-align: center; padding: 1rem; font-size: 0.9rem;">Loading your order history...</p>
            </div>
        </div>

    </div>

    <!-- FEEDBACK MODAL -->
    <div id="feedbackModal" class="modal-overlay">
        <div class="modal-content">
            <div id="feedbackSuccessView" style="display: none; text-align: center;">
                <div style="width: 60px; height: 60px; background: #dcfce7; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; font-size: 2rem; color: #16a34a;">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2 style="justify-content: center;">Message Sent</h2>
                <p style="color: var(--muted); font-size: 0.9rem;">We will get back to you within 24 hours.</p>
                <button type="button" id="closeFeedbackButton" class="btn btn-primary" style="margin-top: 1rem;">Close</button>
            </div>
            <div id="feedbackFormView">
                <h2><i class="fas fa-comment-dots"></i> Send Feedback</h2>
                <p style="color: var(--muted); font-size: 0.85rem; margin: 0 0 1rem 0;">Have a question or issue? Send us a message.</p>
                <form id="feedbackForm" >
                    <div class="form-group"><label>Full Name *</label><input type="text" id="fbName" required /></div>
                    <div class="form-group"><label>Email *</label><input type="email" id="fbEmail" required /></div>
                    <div class="form-group"><label>Subject *</label><input type="text" id="fbSubject" required /></div>
                    <div class="form-group"><label>Message *</label><textarea id="fbMessage" required></textarea></div>
                    <div class="modal-actions">
                        <button type="button" onclick="closeFeedbackModal()" class="btn btn-outline btn-sm">Cancel</button>
                        <button type="submit" class="btn btn-primary btn-sm"><i class="fas fa-paper-plane"></i> Send</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    
`}} /></div>;
}
