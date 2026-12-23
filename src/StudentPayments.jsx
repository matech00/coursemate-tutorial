import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://mbniynyvcxzspjmzgovp.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA"
);

const PAYSTACK_PUBLIC_KEY = "pk_live_475a5b8cb32b89f1826c00b7c18806ab517d73cd";

const styles = ":root {\n            --bg: #f9fafb; --card: #ffffff; --text: #111827;\n            --border: #e5e7eb; --muted: #6b7280; --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;\n        }\n        body.dark { --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --border: #334155; --muted: #94a3b8; --shadow: 0 2px 8px rgba(0,0,0,0.3); --hover-bg: #2d3748; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; transition: background 0.3s, color 0.3s; }\n        .sidebar { position: fixed; top: 0; left: 0; width: 260px; height: 100%; background: var(--card); border-right: 1px solid var(--border); padding: 1.5rem; overflow-y: auto; z-index: 100; transition: transform 0.3s ease, background 0.3s, border 0.3s; }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; color: var(--text); text-decoration: none; transition: background 0.2s, color 0.2s; font-size: 0.95rem; }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle { margin-top: 0.5rem; width: 100%; display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; background: none; border: none; cursor: pointer; font-size: 0.95rem; color: var(--text); transition: background 0.2s; }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 99; display: none; }\n        .sidebar-overlay.active { display: block; }\n        .main-content { margin-left: 260px; padding: 1.5rem 2rem; min-height: 100vh; transition: background 0.3s; }\n        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 2px solid var(--primary-light); }\n        .topbar .menu-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem; }\n\n        .payments-container { max-width: 900px; margin: 0 auto; }\n        .status-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 1.5rem; margin-bottom: 2rem; box-shadow: var(--shadow); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }\n        .status-info h2 { font-size: 1.1rem; font-weight: 700; color: var(--text); margin-bottom: 0.25rem; }\n        .status-info p { font-size: 0.9rem; color: var(--muted); }\n        .status-badge { display: inline-block; padding: 0.25rem 1rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }\n        .badge-active { background: #d1fae5; color: #065f46; }\n        .badge-pending { background: #fef3c7; color: #92400e; }\n        .badge-expired { background: #fee2e2; color: #991b1b; }\n        \n        .countdown-box { margin-top: 0.5rem; font-size: 0.85rem; font-weight: 600; padding: 0.3rem 0.8rem; border-radius: 999px; display: inline-block; text-align: center; min-width: 120px; }\n        .countdown-safe { background: #dcfce7; color: #16a34a; }\n        .countdown-warning { background: #fef9c3; color: #854d0e; }\n        .countdown-danger { background: #fee2e2; color: #dc2626; }\n\n        .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }\n        .plan-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 1.5rem; box-shadow: var(--shadow); transition: all 0.3s; }\n        .plan-card:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,0,0,0.08); }\n        .plan-card h3 { font-size: 1.2rem; font-weight: 700; color: var(--text); margin-bottom: 0.25rem; }\n        .plan-card .price { font-size: 2rem; font-weight: 700; color: var(--primary); margin: 0.5rem 0; }\n        .plan-card .price span { font-size: 0.9rem; font-weight: 400; color: var(--muted); }\n        .plan-card ul { list-style: none; padding: 0; margin: 1rem 0; font-size: 0.9rem; color: var(--muted); }\n        .plan-card ul li { padding: 0.25rem 0; display: flex; align-items: center; gap: 0.5rem; }\n        .plan-card ul li i { color: var(--primary); }\n        .plan-card .btn { width: 100%; padding: 0.75rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; transition: 0.2s; }\n        .plan-card .btn-primary { background: var(--primary); color: white; }\n        .plan-card .btn-primary:hover { background: var(--primary-dark); }\n        .plan-card .btn-outline { background: transparent; border: 2px solid var(--primary); color: var(--primary); }\n        .plan-card .btn-outline:hover { background: var(--primary-light); }\n\n        .history-card { background: var(--card); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }\n        .history-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }\n        .history-table th { text-align: left; padding: 1rem; border-bottom: 1px solid var(--border); color: var(--muted); font-weight: 600; text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.04em; background: var(--hover-bg); }\n        .history-table td { padding: 1rem; border-bottom: 1px solid var(--border); color: var(--text); }\n        .history-table tr:last-child td { border-bottom: none; }\n        .history-table .status-badge { font-size: 0.65rem; padding: 0.15rem 0.6rem; }\n\n        body.dark .history-table td { color: #f1f5f9; }\n        body.dark .history-table th { color: #94a3b8; }\n        \n        .loader { width: 30px; height: 30px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }\n        @keyframes spin { to { transform: rotate(360deg); } }\n        .hidden { display: none !important; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .text-muted { color: var(--muted); }\n        .mt-2 { margin-top: 0.5rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        @media (max-width: 768px) { .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; } .sidebar.open { transform: translateX(0); } .main-content { margin-left: 0; padding: 1rem; } .topbar .menu-toggle { display: block; } .status-card { flex-direction: column; align-items: flex-start; } }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }";

function getCountdownText(expiresAt) {
  if (!expiresAt) return { text: "No expiry set", className: "countdown-safe" };
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return { text: "Payment Overdue!", className: "countdown-danger" };
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days === 1) return { text: "Due tomorrow!", className: "countdown-warning" };
  if (days <= 7) return { text: `Due in ${days} days`, className: "countdown-warning" };
  return { text: `Due in ${days} days`, className: "countdown-safe" };
}

export default function StudentPayments() {
  const [student, setStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [fees, setFees] = useState({ full: 20000, monthly: 5000 });
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const closeSidebar = () => {
      document.getElementById("sidebar")?.classList.remove("open");
      document.getElementById("sidebarOverlay")?.classList.remove("active");
    };
    const toggleSidebar = () => {
      document.getElementById("sidebar")?.classList.toggle("open");
      document.getElementById("sidebarOverlay")?.classList.toggle("active");
    };
    const loadTheme = () => {
      const dark = localStorage.getItem("theme") === "dark";
      document.body.classList.toggle("dark", dark);
      const icon = document.querySelector(".theme-toggle i");
      if (icon) icon.className = dark ? "fas fa-sun" : "fas fa-moon";
    };
    const toggleTheme = () => {
      const dark = document.body.classList.toggle("dark");
      localStorage.setItem("theme", dark ? "dark" : "light");
      const icon = document.querySelector(".theme-toggle i");
      if (icon) icon.className = dark ? "fas fa-sun" : "fas fa-moon";
    };
    const onResize = () => { if (window.innerWidth > 768) closeSidebar(); };
    const logout = async () => {
      try { await supabase.auth.signOut(); } catch (error) { console.error(error); }
      window.location.href = "/login.html";
    };
    window.toggleSidebar = toggleSidebar;
    window.closeSidebar = closeSidebar;
    window.toggleTheme = toggleTheme;
    window.handleLogout = logout;
    window.addEventListener("resize", onResize);
    loadTheme();

    async function loadPayments() {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) { window.location.href = "/login.html"; return; }
        const { data: studentRecord, error: studentError } = await supabase
          .from("students").select("*").eq("user_id", user.id).single();
        if (studentError || !studentRecord) throw new Error("Student not found");
        if (!active) return;
        setStudent({ ...studentRecord, email: user.email, userId: user.id });

        const { data: settings, error: settingsError } = await supabase
          .from("settings").select("*").in("key", ["full_fee", "monthly_fee"]);
        if (!settingsError && settings) {
          const nextFees = { full: 20000, monthly: 5000 };
          settings.forEach(item => {
            if (item.key === "full_fee") nextFees.full = Number.parseInt(item.value, 10) || 20000;
            if (item.key === "monthly_fee") nextFees.monthly = Number.parseInt(item.value, 10) || 5000;
          });
          if (active) setFees(nextFees);
        }

        const { data: payments, error: historyError } = await supabase
          .from("payments").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
        if (!historyError && active) setHistory(payments || []);
      } catch (error) {
        console.error("Payment page load error:", error);
        if (active) setErrorMessage("Failed to load payment info.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPayments();
    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
      ["toggleSidebar", "closeSidebar", "toggleTheme", "handleLogout"].forEach(name => delete window[name]);
    };
  }, []);

  async function verifyPaymentBackend(plan, reference) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("Your session has expired. Please sign in again.");
      const response = await fetch("/api/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + session.access_token
        },
        body: JSON.stringify({ plan, reference })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment verification failed");
      const studentId = data.studentId || "ID generated";
      window.alert(`Payment Successful!\n\nYour Student ID: ${studentId}\n\nYou now have full access to your dashboard.`);
      window.location.href = "dashboard.html";
    } catch (error) {
      console.error("Verification error:", error);
      setPaying(false);
      window.alert("Failed to complete verification. Please contact support.");
    }
  }

  function handlePayment(plan) {
    if (!student) {
      window.alert("Please reload the page.");
      return;
    }
    if (!window.PaystackPop) {
      window.alert("Payment service is still loading. Please try again.");
      return;
    }
    setPaying(true);
    const amount = plan === "full" ? fees.full : fees.monthly;
    const reference = `CMT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const handler = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: student.email,
      amount: amount * 100,
      currency: "NGN",
      ref: reference,
      metadata: {
        custom_fields: [
          { display_name: "Plan", variable_name: "plan", value: plan },
          { display_name: "User ID", variable_name: "user_id", value: student.userId }
        ]
      },
      callback: response => verifyPaymentBackend(plan, response.reference),
      onClose: () => { setPaying(false); window.alert("Payment cancelled."); }
    });
    handler.openIframe();
  }

  const status = student?.payment_status || "pending";
  const statusClass = status === "paid" || status === "monthly_active" ? "badge-active" : status === "expired" ? "badge-expired" : "badge-pending";
  const statusLabel = status === "paid" ? "Fully Paid" : status === "monthly_active" ? "Monthly Active" : status === "expired" ? "Expired" : "Pending";
  const countdown = student?.expires_at && (status === "monthly_active" || status === "expired")
    ? getCountdownText(student.expires_at)
    : status === "paid" ? { text: "Fully paid — No expiry", className: "countdown-safe" }
    : { text: "—", className: "countdown-safe" };

  return <>
    <style>{styles}</style>
    <div className="sidebar-overlay" id="sidebarOverlay" onClick={() => window.closeSidebar?.()} />
    <aside className="sidebar" id="sidebar">
      <div className="brand">Course<span>Mate</span></div>
      <nav>
        <a href="dashboard.html"><i className="fas fa-home" /> Dashboard</a>
        <a href="profile.html"><i className="fas fa-user" /> Profile</a>
        <a href="settings.html"><i className="fas fa-cog" /> Settings</a>
        <a href="payments.html" className="active"><i className="fas fa-credit-card" /> Payments</a>
        <a href="attendance.html"><i className="fas fa-clipboard-list" /> Attendance</a>
        <a href="qr.html"><i className="fas fa-qrcode" /> My QR Code</a>
        <a href="id-card.html"><i className="fas fa-id-card" /> ID Card</a>
      </nav>
      <button className="theme-toggle" onClick={() => window.toggleTheme?.()}><i className="fas fa-moon" /> Dark Mode</button>
      <button className="logout-btn" onClick={() => window.handleLogout?.()}><i className="fas fa-sign-out-alt" /> Logout</button>
    </aside>
    <main className="main-content">
      <div className="topbar">
        <div className="flex-center">
          <button className="menu-toggle" onClick={() => window.toggleSidebar?.()}><i className="fas fa-bars" /></button>
          <h1 className="text-xl font-bold" style={{ margin: 0 }}>Payments</h1>
        </div>
      </div>
      {loading ? <div className="text-center py-8"><div className="loader" /><p className="text-muted mt-2">Loading your payment info...</p></div> :
        errorMessage ? <p className="text-red-500 text-center py-8">{errorMessage}</p> :
        <div className="payments-container">
          <div className="status-card">
            <div className="status-info"><h2>Current Plan</h2><p>{student?.payment_plan || "None"} — {statusLabel}</p></div>
            <div><span className={"status-badge " + statusClass}>{statusLabel}</span>
              <div className={"countdown-box " + countdown.className + " mt-2"}>{countdown.text}</div>
            </div>
          </div>
          <h2 className="text-xl font-bold mb-4">Choose a Payment Plan</h2>
          <div className="plans-grid">
            <div className="plan-card">
              <h3>Full Payment</h3>
              <div className="price">₦{fees.full.toLocaleString()} <span>one-time</span></div>
              <ul><li><i className="fas fa-check-circle" /> Access to all sessions</li><li><i className="fas fa-check-circle" /> Student ID &amp; QR code</li><li><i className="fas fa-check-circle" /> Certificate upon completion</li></ul>
              <button id="pay-full-btn" className="btn btn-primary" disabled={paying} onClick={() => handlePayment("full")}>{paying ? "Processing..." : "Pay Now"}</button>
            </div>
            <div className="plan-card">
              <h3>Monthly Payment</h3>
              <div className="price">₦{fees.monthly.toLocaleString()} <span>/ month</span></div>
              <ul><li><i className="fas fa-check-circle" /> Access to all sessions</li><li><i className="fas fa-check-circle" /> Student ID &amp; QR code</li><li><i className="fas fa-clock" /> Auto-renews monthly</li></ul>
              <button id="pay-monthly-btn" className="btn btn-outline" disabled={paying} onClick={() => handlePayment("monthly")}>{paying ? "Processing..." : "Pay Now"}</button>
            </div>
          </div>
          <h2 className="text-xl font-bold mb-4">Payment History</h2>
          <div className="history-card">
            <table className="history-table">
              <thead><tr><th>Date</th><th>Plan</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
              <tbody>
                {history.length ? history.map((payment, index) => <tr key={payment.id || payment.reference || index}>
                  <td>{payment.created_at ? new Date(payment.created_at).toLocaleDateString() : "—"}</td>
                  <td>{payment.plan || "—"}</td>
                  <td>₦{typeof payment.amount === "number" ? payment.amount.toLocaleString() : payment.amount || "—"}</td>
                  <td><span className="status-badge badge-active">{payment.status || "—"}</span></td>
                  <td className="text-muted text-sm">{payment.reference || "—"}</td>
                </tr>) : <tr><td colSpan="5" className="text-center text-muted py-4">No payment history found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>}
    </main>
  </>;
}
