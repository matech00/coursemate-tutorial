import { lazy, Suspense } from "react";
import AdminAccessGuard from "./AdminAccessGuard.jsx";

const AuthPages = lazy(() => import("./AuthPages.jsx"));
const StudentDashboard = lazy(() => import("./StudentDashboard.jsx"));
const StudentProfile = lazy(() => import("./StudentProfile.jsx"));
const StudentAttendance = lazy(() => import("./StudentAttendance.jsx"));
const StudentSettings = lazy(() => import("./StudentSettings.jsx"));
const StudentPayments = lazy(() => import("./StudentPayments.jsx"));
const StudentQR = lazy(() => import("./StudentQR.jsx"));
const StudentIDCard = lazy(() => import("./StudentIDCard.jsx"));
const StudentLogbookShop = lazy(() => import("./StudentLogbookShop.jsx"));
const StudentLogbookCart = lazy(() => import("./StudentLogbookCart.jsx"));
const StudentLogbookCheckout = lazy(() => import("./StudentLogbookCheckout.jsx"));
const StudentLogbookConfirmation = lazy(() => import("./StudentLogbookConfirmation.jsx"));
const StudentLogbookMyOrders = lazy(() => import("./StudentLogbookMyOrders.jsx"));
const StudentLogbookQuickBuy = lazy(() => import("./StudentLogbookQuickBuy.jsx"));
const StudentLogbookReceipt = lazy(() => import("./StudentLogbookReceipt.jsx"));
const AdminRedirect = lazy(() => import("./AdminRedirect.jsx"));
const AdminDashboard = lazy(() => import("./AdminDashboard.jsx"));
const AdminStudents = lazy(() => import("./AdminStudents.jsx"));
const AdminPayments = lazy(() => import("./AdminPayments.jsx"));
const AdminAttendance = lazy(() => import("./AdminAttendance.jsx"));
const AdminAnalytics = lazy(() => import("./AdminAnalytics.jsx"));
const AdminAnnouncements = lazy(() => import("./AdminAnnouncements.jsx"));
const AdminFlyer = lazy(() => import("./AdminFlyer.jsx"));
const AdminPrintOrders = lazy(() => import("./AdminPrintOrders.jsx"));
const AdminSellerDashboard = lazy(() => import("./AdminSellerDashboard.jsx"));
const AdminSuperSettings = lazy(() => import("./AdminSuperSettings.jsx"));
const AdminSettings = lazy(() => import("./AdminSettings.jsx"));
const PaymentPage = lazy(() => import("./PaymentPage.jsx"));
const LandingPage = lazy(() => import("./LandingPage.jsx"));

export default function App() {
  const path = window.location.pathname.toLowerCase();

  let page;
  if (path === "/" || path === "/index.html" || path.endsWith("/test-pdf.html") || path.endsWith("/react.html")) page = <LandingPage />;
  else if (["/login.html", "/register.html", "/forgot-password.html", "/reset-password.html", "/complete-profile.html", "/google-success.html"].some(route => path.endsWith(route))) page = <AuthPages />;
  else if (path.endsWith("/student/dashboard.html") || path.endsWith("/student/dashboard-legacy.html")) page = <StudentDashboard />;
  else if (path.endsWith("/student/profile.html")) page = <StudentProfile />;
  else if (path.endsWith("/student/attendance.html")) page = <StudentAttendance />;
  else if (path.endsWith("/student/settings.html")) page = <StudentSettings />;
  else if (path.endsWith("/student/payments.html")) page = <StudentPayments />;
  else if (path.endsWith("/student/qr.html")) page = <StudentQR />;
  else if (path.endsWith("/student/id-card.html")) page = <StudentIDCard />;
  else if (path.endsWith("/student/logbook/shop.html")) page = <StudentLogbookShop />;
  else if (path.endsWith("/student/logbook/cart.html")) page = <StudentLogbookCart />;
  else if (path.endsWith("/student/logbook/checkout.html")) page = <StudentLogbookCheckout />;
  else if (path.endsWith("/student/logbook/confirmation.html")) page = <StudentLogbookConfirmation />;
  else if (path.endsWith("/student/logbook/my-orders.html")) page = <StudentLogbookMyOrders />;
  else if (path.endsWith("/student/logbook/quick-buy.html")) page = <StudentLogbookQuickBuy />;
  else if (path.endsWith("/student/logbook/receipt.html")) page = <StudentLogbookReceipt />;
  else if (path.endsWith("/admin-redirect.html")) page = <AdminRedirect />;
  else if (path.endsWith("/admin/dashboard.html")) page = <AdminAccessGuard><AdminDashboard /></AdminAccessGuard>;
  else if (path.endsWith("/admin/students.html")) page = <AdminAccessGuard><AdminStudents /></AdminAccessGuard>;
  else if (path.endsWith("/admin/payments.html")) page = <AdminAccessGuard><AdminPayments /></AdminAccessGuard>;
  else if (path.endsWith("/admin/attendance.html")) page = <AdminAccessGuard><AdminAttendance /></AdminAccessGuard>;
  else if (path.endsWith("/admin/analytics.html")) page = <AdminAccessGuard><AdminAnalytics /></AdminAccessGuard>;
  else if (path.endsWith("/admin/announcements.html")) page = <AdminAccessGuard><AdminAnnouncements /></AdminAccessGuard>;
  else if (path.endsWith("/admin/flyer.html")) page = <AdminAccessGuard><AdminFlyer /></AdminAccessGuard>;
  else if (path.endsWith("/admin/print-orders.html")) page = <AdminAccessGuard><AdminPrintOrders /></AdminAccessGuard>;
  else if (path.endsWith("/admin/seller-dashboard.html")) page = <AdminSellerDashboard />;
  else if (path.endsWith("/admin/super-settings.html")) page = <AdminAccessGuard requiredRole="super_admin"><AdminSuperSettings /></AdminAccessGuard>;
  else if (path.endsWith("/payment.html")) page = <PaymentPage />;
  else if (path.endsWith("/admin/settings.html")) page = <AdminAccessGuard><AdminSettings /></AdminAccessGuard>;
  else page = <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", gap: "12px", padding: "24px", textAlign: "center", fontFamily: "Inter, system-ui, sans-serif", color: "#1f2937" }}><h1 style={{ margin: 0, fontSize: "28px" }}>Page not found</h1><p style={{ margin: 0, color: "#6b7280" }}>The page you are looking for may have moved or no longer exists.</p><a href="/" style={{ justifySelf: "center", color: "#008751", fontWeight: 600 }}>Return to CourseMate</a></main>;

  return (
    <Suspense fallback={<main aria-live="polite" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px", color: "#374151", fontFamily: "Inter, system-ui, sans-serif" }}>Loading CourseMate...</main>}>
      {page}
    </Suspense>
  );
}
