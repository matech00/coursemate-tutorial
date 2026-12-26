import { useEffect } from "react";

const PAGE_STYLES = "\n        :root {\n            --bg: #f9fafb; --card: #ffffff; --text: #111827;\n            --border: #e5e7eb; --muted: #6b7280;\n            --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;\n        }\n        * { box-sizing: border-box; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }\n        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }\n        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }\n        .navbar .brand span { font-weight: 300; color: var(--text); }\n        .navbar .nav-links { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }\n        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; }\n        .navbar a:hover { color: var(--primary); }\n        .container { max-width: 640px; margin: 0 auto; padding: 2rem 1.5rem; }\n        .checkout-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 2rem; }\n        .checkout-card .title { font-size: 1.25rem; font-weight: 700; margin-bottom: 0.25rem; display: flex; align-items: center; gap: 0.5rem; }\n        .checkout-card .subtitle { color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem; }\n        .summary { background: var(--primary-light); padding: 1rem; border-radius: 10px; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; }\n        .summary .label { color: var(--muted); font-size: 0.85rem; }\n        .summary .value { font-weight: 700; color: var(--primary); font-size: 1.1rem; }\n        .form-group { margin-bottom: 1rem; }\n        .form-group label { display: block; font-size: 0.85rem; font-weight: 500; margin-bottom: 0.25rem; }\n        .form-group input, .form-group select { width: 100%; padding: 0.75rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); color: var(--text); font-size: 0.95rem; font-family: inherit; }\n        .form-group input:focus, .form-group select:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px rgba(0,135,81,0.15); }\n        .form-group small { color: var(--muted); font-size: 0.75rem; margin-top: 0.25rem; display: block; }\n        .btn { width: 100%; padding: 0.85rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 1rem; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }\n        .loader { display: inline-block; width: 20px; height: 20px; border: 3px solid #e5e7eb; border-radius: 50%; border-top-color: #ffffff; animation: spin 0.8s linear infinite; }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .hidden { display: none !important; }\n        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 380px; width: 100%; }\n        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; }\n        .toast.error { border-left-color: #dc2626; }\n        .toast.warning { border-left-color: #f59e0b; }\n        .toast.success { border-left-color: #22c55e; }\n        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }\n        .info-banner { background: #fef3c7; border-radius: 10px; padding: 0.85rem 1rem; margin-bottom: 1.5rem; font-size: 0.85rem; color: #92400e; display: flex; align-items: flex-start; gap: 0.5rem; }\n        .info-banner i { margin-top: 0.15rem; }\n        @media (max-width: 640px) {\n            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; gap: 0.5rem; }\n            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }\n            .navbar .nav-links a { font-size: 0.8rem; }\n            .container { padding: 1rem; }\n            .checkout-card { padding: 1.25rem; }\n        }\n    ";
const PAGE_MARKUP = "\n\n    <nav class=\"navbar\">\n        <a href=\"../../index.html\" class=\"brand\">Course<span>Mate</span></a>\n        <div class=\"nav-links\">\n            <a href=\"../../index.html\"><i class=\"fas fa-home\"></i> Home</a>\n            <a href=\"shop.html\"><i class=\"fas fa-arrow-left\"></i> Back to Shop</a>\n        </div>\n    </nav>\n\n    <div id=\"toastContainer\" class=\"toast-container\"></div>\n\n    <div class=\"container\">\n        <div class=\"checkout-card\">\n            <div class=\"title\"><i class=\"fas fa-bolt\" style=\"color: var(--primary);\"></i> Instant Buy</div>\n            <div class=\"subtitle\">Quick purchase. Get your logbook right now.</div>\n\n            <div class=\"info-banner\">\n                <i class=\"fas fa-info-circle\"></i>\n                <div>This is for <strong>instant pickup</strong>. Pay now, show your receipt to the seller, and collect your logbook immediately.</div>\n            </div>\n\n            <div class=\"summary\">\n                <div>\n                    <div class=\"label\">Logbook</div>\n                    <div class=\"value\" id=\"logbookDisplay\">Loading...</div>\n                </div>\n                <div>\n                    <div class=\"label\">Amount</div>\n                    <div class=\"value\" id=\"amountDisplay\">&#8358;0</div>\n                </div>\n            </div>\n\n            <form id=\"quickBuyForm\">\n                <div class=\"form-group\">\n                    <label for=\"fullName\">Full Name <span style=\"color: #dc2626;\">*</span></label>\n                    <input type=\"text\" id=\"fullName\" placeholder=\"Enter your full name\" required />\n                </div>\n                <div class=\"form-group\">\n                    <label for=\"email\">Email Address <span style=\"color: #dc2626;\">*</span></label>\n                    <input type=\"email\" id=\"email\" placeholder=\"you@example.com\" required />\n                    <small>Used for your payment receipt. Not for marketing.</small>\n                </div>\n                <div class=\"form-group\">\n                    <label for=\"seller\">Who sold you this? <span style=\"color: #dc2626;\">*</span></label>\n                    <select id=\"seller\" required>\n                        <option value=\"\">-- Select Seller --</option>\n                    </select>\n                    <small>Required. Ask the seller for their code if you don't know.</small>\n                </div>\n\n                <button type=\"submit\" id=\"payBtn\" class=\"btn btn-primary\" style=\"margin-top: 1rem;\">\n                    <i class=\"fas fa-lock\"></i> Pay Now\n                </button>\n            </form>\n        </div>\n    </div>\n\n    ";
const SUPABASE_URL = "https://mbniynyvcxzspjmzgovp.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";
const PAYSTACK_KEY = "pk_test_bab718f93005134c2437a6f9fe83f3f8db6d966a";

export default function StudentLogbookQuickBuy() {
  useEffect(() => {
    const el = id => document.getElementById(id);
    const toast = (message, type="info") => {
      const container=el("toastContainer"); if(!container) return;
      const node=document.createElement("div"); node.className="toast "+type;
      const icons={success:"fa-check-circle",error:"fa-exclamation-circle",warning:"fa-exclamation-triangle",info:"fa-info-circle"};
      const icon=document.createElement("i"); icon.className="fas "+(icons[type]||icons.info); icon.style.color="var(--primary)";
      const text=document.createElement("span"); text.style.flex="1"; text.textContent=String(message);
      const close=document.createElement("button"); close.className="toast-close"; close.type="button"; close.textContent="×"; close.setAttribute("aria-label","Close notification"); close.addEventListener("click",()=>node.remove());
      node.append(icon,text,close); container.appendChild(node); window.setTimeout(()=>node.remove(),5000);
    };
    let selectedBook=null, sellersList=[], disposed=false;
    const loadSelectedLogbook = () => {
      try {
        const data=sessionStorage.getItem("selectedLogbook");
        if(!data){toast("No logbook selected. Redirecting...","warning");window.setTimeout(()=>{if(!disposed)window.location.href="shop.html";},1500);return null;}
        const book=JSON.parse(data);
        if(!book || !book.code || !book.name || !Number.isFinite(Number(book.price))) throw new Error("Invalid logbook selection.");
        selectedBook=book;
        el("logbookDisplay").textContent=book.code+" - "+book.name;
        el("amountDisplay").textContent="₦"+Number(book.price).toLocaleString();
        return book;
      } catch(error) { console.error(error); window.location.href="shop.html"; return null; }
    };
    const loadSellers = async () => {
      try {
        const response = await fetch(window.location.origin + "/api/create-logbook-order", { method: "GET" });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.error || "Seller service is unavailable.");
        sellersList = Array.isArray(result.sellers) ? result.sellers : [];
        const select = el("seller");
        sellersList.forEach(s => {
          const option = document.createElement("option");
          option.value = s.seller_code;
          option.textContent = s.name + " (" + s.seller_code + ")";
          select.appendChild(option);
        });
      } catch(error) {
        console.error("Load sellers error:", error);
        toast("Failed to load sellers. Please refresh.", "error");
      }
    };
    const makeReceipt = (order,sellerName,sellerCode) => ({
      instantId:order.order_number,buyerName:order.student_name,email:order.email,
      logbookCode:order.logbook_code,logbookName:order.logbook_name,amount:order.amount,
      sellerName,sellerCode,orderDate:new Date(order.order_date).toLocaleDateString(),
      orderTime:new Date(order.order_date).toLocaleTimeString()
    });
    const confirmPending = async () => {
      const pending=JSON.parse(sessionStorage.getItem("pendingInstantPayment")||"null");
      if(!pending) return false;
      const btn=el("payBtn");btn.disabled=true;btn.innerHTML='<div class="loader"></div> Confirming payment...';
      try {
        const response=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"instant_sale",instant_id:pending.order.order_number,reference:pending.reference})});
        const result=await response.json();if(!response.ok) throw new Error(result.error||"Payment confirmation is pending.");
        sessionStorage.removeItem("pendingInstantPayment");
        sessionStorage.setItem("lastInstantOrder",JSON.stringify(makeReceipt(pending.order,pending.sellerName,pending.sellerCode)));
        window.location.href="receipt.html";return true;
      } catch(error) {
        console.error("Instant payment retry failed:",error);toast("Confirmation is still pending. Do not pay again. Use Retry Confirmation.","error");
        btn.disabled=false;btn.innerHTML='<i class="fas fa-lock"></i> Retry Confirmation';return true;
      }
    };
    const submit = async event => {
      event.preventDefault();
      if(sessionStorage.getItem("pendingInstantPayment")) { await confirmPending(); return; }
      const book=selectedBook||loadSelectedLogbook();if(!book)return;
      const fullName=el("fullName").value.trim(),email=el("email").value.trim(),sellerCode=el("seller").value;
      if(!fullName||!email||!sellerCode){toast("Please fill in all fields.","error");return;}
      const seller=sellersList.find(s=>s.seller_code===sellerCode);
      if(!seller){toast("Invalid seller. Please refresh.","error");return;}
      const btn=el("payBtn");btn.disabled=true;btn.innerHTML='<div class="loader"></div> Processing...';
      try {
        const response=await fetch(window.location.origin+"/api/create-logbook-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order_type:"instant",student_name:fullName,email,logbook_code:book.code,seller_code:sellerCode})});
        const payload=await response.json();if(!response.ok||!payload.order)throw new Error(payload.error||"Could not create order.");
        const order=payload.order;
        if(!window.PaystackPop) throw new Error("Payment service did not load. Please refresh.");
        const reference="INST-"+Date.now()+"-"+Math.floor(Math.random()*1000000);
        const handler=window.PaystackPop.setup({
          key:PAYSTACK_KEY,email:order.email,amount:Number(order.amount)*100,currency:"NGN",ref:reference,
          metadata:{custom_fields:[{display_name:"Instant ID",variable_name:"instant_id",value:order.order_number},{display_name:"Seller",variable_name:"seller_code",value:order.referrer_code}]},
          callback: async paystackResponse => {
            try {
              const emailResponse=await fetch(window.location.origin+"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"instant_sale",instant_id:order.order_number,reference:paystackResponse.reference})});
              const result=await emailResponse.json();if(!emailResponse.ok)throw new Error(result.error||"Payment verification failed.");
              sessionStorage.setItem("lastInstantOrder",JSON.stringify(makeReceipt(order,seller.name,seller.seller_code)));
              window.location.href="receipt.html";
            } catch(error) {
              console.error("Payment verification error:",error);
              sessionStorage.setItem("pendingInstantPayment",JSON.stringify({order,reference:paystackResponse.reference,sellerName:seller.name,sellerCode:seller.seller_code}));
              toast("Payment was received, but confirmation is still pending. Do not pay again; use Retry Confirmation.","error");
              btn.disabled=false;btn.innerHTML='<i class="fas fa-lock"></i> Retry Confirmation';
            }
          },
          onClose:()=>{toast("Payment cancelled.","warning");btn.disabled=false;btn.innerHTML='<i class="fas fa-lock"></i> Pay Now';}
        });
        handler.openIframe();
      } catch(error) {
        console.error("Order creation error:",error);toast("Failed to create order: "+(error.message||"Unknown"),"error");
        btn.disabled=false;btn.innerHTML='<i class="fas fa-lock"></i> Pay Now';
      }
    };
    const form=el("quickBuyForm");form?.addEventListener("submit",submit);
    loadSelectedLogbook();loadSellers();
    return ()=>{disposed=true;form?.removeEventListener("submit",submit);};
  },[]);
  return <><style>{PAGE_STYLES}</style><div className="logbook-quick-buy" dangerouslySetInnerHTML={{__html:PAGE_MARKUP}} /></>;
}
