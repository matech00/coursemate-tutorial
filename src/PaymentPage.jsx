import { useEffect, useState } from "react";
import PaystackPop from "@paystack/inline-js";
import { supabase } from "./lib/supabase.js";

const pageStyles = `
  .payment-page-loader { display:inline-block; width:24px; height:24px; border:3px solid #e5e7eb; border-radius:50%; border-top-color:#008751; animation:payment-spin .8s linear infinite; }
  @keyframes payment-spin { to { transform:rotate(360deg); } }
  .payment-plan-card { transition:all .3s ease; cursor:pointer; }
  .payment-plan-card:hover { transform:translateY(-2px); box-shadow:0 12px 30px rgba(0,0,0,.1); }
  .payment-success-overlay { position:fixed; inset:0; background:rgba(0,0,0,.6); backdrop-filter:blur(4px); display:flex; align-items:center; justify-content:center; z-index:99999; padding:1rem; }
  .payment-success-box { background:white; border-radius:24px; max-width:440px; width:100%; padding:2.5rem 2rem; box-shadow:0 24px 60px rgba(0,0,0,.3); text-align:center; animation:payment-pop-in .4s ease; }
  @keyframes payment-pop-in { from { transform:scale(.8); opacity:0; } to { transform:scale(1); opacity:1; } }
  .payment-success-icon { width:80px; height:80px; background:#dcfce7; color:#16a34a; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 1.2rem; font-size:3rem; }
  .payment-success-box h2 { font-size:1.5rem; font-weight:700; color:#111827; }
  .payment-success-box p { color:#6b7280; margin:.5rem 0 1.5rem; }
  .payment-success-box .payment-success-button { padding:.75rem 2rem; background:#008751; color:white; border:0; border-radius:12px; font-weight:600; cursor:pointer; transition:background .2s; }
  .payment-success-box .payment-success-button:hover { background:#006d3f; }
`;

const formatNaira = value => "₦" + Number(value || 0).toLocaleString("en-NG");

export default function PaymentPage() {
  const [loading, setLoading] = useState(true);
  const [fees, setFees] = useState({ full: 20000, monthly: 5000 });
  const [user, setUser] = useState(null);
  const [student, setStudent] = useState(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("info");
  const [loadError, setLoadError] = useState("");
  const [paying, setPaying] = useState(false);
  const [successStudentId, setSuccessStudentId] = useState("");

  useEffect(() => {
    let active = true;
    let redirectTimer;
    let authenticatedUserId = null;

    const notify = (message, type = "info") => {
      if (!active) return;
      setNotice(message);
      setNoticeType(type);
    };

    const initialize = async () => {
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        const currentUser = authData?.user;
        if (!currentUser) {
          window.location.href = "/login.html";
          return;
        }
        if (!active) return;
        authenticatedUserId = currentUser.id;
        setUser(currentUser);

        const { data: studentRecord, error: studentError } = await supabase
          .from("students")
          .select("payment_status, student_id, is_tutorial_student, phone, department, program, level")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (studentError) throw studentError;
        if (!active) return;
        if (!studentRecord) {
          notify("Student profile not found. Please register.", "error");
          redirectTimer = window.setTimeout(() => {
            window.location.href = "/register.html";
          }, 1500);
          return;
        }
        if (studentRecord.is_tutorial_student !== true) {
          window.location.replace("/student/logbook/shop.html");
          return;
        }
        if (!studentRecord.phone || !studentRecord.department || !studentRecord.program || !studentRecord.level) {
          const isGoogleUser = currentUser.app_metadata?.provider === "google";
          window.location.replace(isGoogleUser ? "/complete-profile.html?source=tutorial" : "/register.html?source=tutorial&resume=1");
          return;
        }
        setStudent(studentRecord);

        if (studentRecord.payment_status === "paid" || studentRecord.payment_status === "monthly_active") {
          notify("You already have an active payment. Redirecting to dashboard...", "success");
          redirectTimer = window.setTimeout(() => {
            window.location.href = "/student/dashboard.html";
          }, 1500);
          return;
        }

        const { data: settings, error: settingsError } = await supabase
          .from("settings")
          .select("key, value")
          .in("key", ["full_fee", "monthly_fee"]);
        if (settingsError) throw settingsError;
        const feeMap = {};
        (settings || []).forEach(row => { feeMap[row.key] = row.value; });
        if (active) {
          setFees({
            full: Number.parseInt(feeMap.full_fee, 10) || 20000,
            monthly: Number.parseInt(feeMap.monthly_fee, 10) || 5000
          });
        }
      } catch (error) {
        console.error("Payment page initialization error:", error);
        if (active) {
          setLoadError("We could not load the current course fees. Please refresh or contact support.");
          notify("Payment is temporarily unavailable because your account or the current fee structure could not be loaded.", "error");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    initialize();

    const handlePopState = () => {
      if (authenticatedUserId) {
        window.location.href = "/payment.html";
        notify("Please complete your payment to access the dashboard.", "warning");
      }
    };
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);

    return () => {
      active = false;
      if (redirectTimer) window.clearTimeout(redirectTimer);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  async function verifyPaymentBackend(plan, reference) {
    try {
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) throw new Error("Your session has expired. Please sign in and verify your payment again.");

      const response = await fetch("/api/verify-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + accessToken
        },
        body: JSON.stringify({ plan, reference })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment verification failed");

      setPaying(false);
      setSuccessStudentId(data.studentId || "Your student ID is ready");
      window.setTimeout(() => {
        window.location.href = "/student/profile.html";
      }, 1200);
    } catch (error) {
      console.error("Payment verification error:", error);
      setPaying(false);
      setNotice(error.message || "Payment verification failed. Please contact support with your Paystack reference.");
      setNoticeType("error");
    }
  }

  function handlePayment(plan) {
    if (!student || !user?.id) {
      setNotice("User not found. Please log in again.");
      setNoticeType("error");
      return;
    }
    if (!user.email) {
      setNotice("User email not found. Please log in again.");
      setNoticeType("error");
      return;
    }
    if (!PaystackPop) {
      setNotice("Payment service is still loading. Please try again.");
      setNoticeType("error");
      return;
    }

    const amount = plan === "full" ? fees.full : fees.monthly;
    const paystackKey = import.meta.env.VITE_PAYSTACK_PUBLIC_KEY;
    if (typeof paystackKey !== "string" || !/^pk_(test|live)_[A-Za-z0-9]+$/.test(paystackKey)) {
      setNotice("Payment service is not configured. Please contact support before making a payment.");
      setNoticeType("error");
      return;
    }
    const reference = "CMT-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    setPaying(true);
    setNotice("");

    try {
      const paystack = new PaystackPop();
      paystack.newTransaction({
        key: paystackKey,
        email: user.email,
        amount: amount * 100,
        currency: "NGN",
        reference: reference,
        metadata: {
          custom_fields: [
            { display_name: "Plan", variable_name: "plan", value: plan },
            { display_name: "User ID", variable_name: "user_id", value: user.id }
          ]
        },
        onSuccess: response => verifyPaymentBackend(plan, response.reference),
        onCancel: () => {
          setPaying(false);
          setNotice("Payment was cancelled.");
          setNoticeType("warning");
        },
        onError: error => {
          console.error("Paystack checkout error:", error);
          setPaying(false);
          setNotice(error?.message || "Paystack could not open the payment window. Please try again.");
          setNoticeType("error");
        }
      });
      
    } catch (error) {
      console.error("Payment initiation error:", error);
      setPaying(false);
      setNotice("Unable to initiate payment. Please try again.");
      setNoticeType("error");
    }
  }

  return (
    <>
      <style>{pageStyles}</style>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-16 flex items-center px-4 md:px-8">
        <div className="max-w-7xl w-full mx-auto flex justify-between items-center">
          <a href="/index.html" className="text-2xl font-bold text-primary-500">Course<span className="font-light text-gray-600">Mate</span></a>
          <div className="flex items-center gap-4">
            <a href="/login.html" className="text-sm text-gray-600 hover:text-primary-500 transition">Login</a>
            <a href="/index.html" aria-label="Home" className="text-sm text-gray-600 hover:text-primary-500 transition"><i className="fas fa-home" /></a>
          </div>
        </div>
      </nav>

      <main className="bg-gradient-to-b from-primary-50 to-white min-h-screen flex items-center justify-center px-4 pt-20">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-gray-900">Complete Your Payment</h1>
            <p className="text-gray-600 mt-2">Choose a payment plan to activate your account</p>
          </div>

          {loading ? (
            <div className="text-center py-12" role="status">
              <div className="payment-page-loader mx-auto" />
              <p className="text-gray-500 mt-4">Loading fee structure...</p>
            </div>
          ) : loadError ? (
            <p className="text-red-600 font-medium text-center py-12">{loadError}</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              <section className="bg-white rounded-2xl shadow-xl border-2 border-primary-500 p-8 relative payment-plan-card">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary-500 text-white text-xs font-bold px-4 py-1 rounded-full">BEST VALUE</div>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Full Payment</h2>
                  <p className="text-4xl font-bold text-primary-500 mt-2">{formatNaira(fees.full)}</p>
                  <p className="text-sm text-gray-500 mt-1">One-time payment for the entire program</p>
                </div>
                <ul className="space-y-3 text-sm text-gray-600 mb-6">
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Access to all sessions</li>
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Student ID &amp; QR code</li>
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Full attendance tracking</li>
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Certificate upon completion</li>
                </ul>
                <button type="button" disabled={paying || loading || !student} onClick={() => handlePayment("full")} className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition disabled:opacity-60">{paying ? "Processing..." : "Pay ₦" + fees.full.toLocaleString("en-NG")}</button>
              </section>

              <section className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 payment-plan-card">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Monthly Payment</h2>
                  <p className="text-4xl font-bold text-primary-500 mt-2">{formatNaira(fees.monthly)}</p>
                  <p className="text-sm text-gray-500 mt-1">Renews monthly</p>
                </div>
                <ul className="space-y-3 text-sm text-gray-600 mb-6">
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Access to all sessions</li>
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Student ID &amp; QR code</li>
                  <li><i className="fas fa-check-circle text-primary-500 mr-2" />Monthly attendance tracking</li>
                  <li><i className="fas fa-clock text-gray-400 mr-2" />Renews every month</li>
                </ul>
                <button type="button" disabled={paying || loading || !student} onClick={() => handlePayment("monthly")} className="w-full py-3 bg-white border-2 border-primary-500 text-primary-500 rounded-lg hover:bg-primary-50 font-semibold transition disabled:opacity-60">{paying ? "Processing..." : "Pay ₦" + fees.monthly.toLocaleString("en-NG")}</button>
              </section>
            </div>
          )}

          {notice && <p className={"text-center mt-6 text-sm " + (noticeType === "error" ? "text-red-600" : noticeType === "success" ? "text-green-700" : noticeType === "warning" ? "text-amber-700" : "text-gray-600")} role="status" aria-live="polite">{notice}</p>}

          <div className="text-center mt-8 text-sm text-gray-500">
            <button type="button" disabled className="text-gray-400 cursor-not-allowed"><i className="fas fa-arrow-left mr-1" />Complete payment to access dashboard</button>
          </div>
        </div>
      </main>

      {successStudentId && (
        <div className="payment-success-overlay" role="dialog" aria-modal="true" aria-labelledby="payment-success-title">
          <div className="payment-success-box">
            <div className="payment-success-icon"><i className="fas fa-check-circle" /></div>
            <h2 id="payment-success-title">Payment Successful!</h2>
            <div style={{ background: "#f0fdf4", padding: "1rem", borderRadius: 12, margin: "1rem 0", border: "1px solid #bbf7d0" }}>
              <p style={{ fontSize: ".8rem", color: "#15803d", margin: 0, fontWeight: 500 }}>Your Student ID</p>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "#008751", margin: 0 }}>{successStudentId}</p>
            </div>
            <p style={{ fontSize: ".9rem", color: "#6b7280", marginBottom: "1.5rem" }}>Your payment is confirmed. You can now review your student profile.</p>
            <button type="button" className="payment-success-button" onClick={() => { window.location.href = "/student/profile.html"; }}><i className="fas fa-arrow-right mr-2" />View My Profile</button>
          </div>
        </div>
      )}
    </>
  );
}
