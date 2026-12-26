import { useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://mbniynyvcxzspjmzgovp.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiMTc4NTAxNjkxOSwiZXhwIjoyMTAwNTkyOTE5fQ.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA"
);

const dashboardMarkup = "\n    <div class=\"sidebar-overlay\" id=\"sidebarOverlay\" onclick=\"closeSidebar()\"></div>\n    <aside class=\"sidebar\" id=\"sidebar\">\n        <div class=\"brand\">Course<span>Mate</span></div>\n        <nav>\n            <a href=\"dashboard.html\" class=\"active\"><i class=\"fas fa-home\"></i> Dashboard</a>\n            <a href=\"profile.html\"><i class=\"fas fa-user\"></i> Profile</a>\n            <a href=\"settings.html\"><i class=\"fas fa-cog\"></i> Settings</a>\n            <a href=\"payments.html\"><i class=\"fas fa-credit-card\"></i> Payments</a>\n            <a href=\"attendance.html\"><i class=\"fas fa-clipboard-list\"></i> Attendance</a>\n            <a href=\"qr.html\"><i class=\"fas fa-qrcode\"></i> My QR Code</a>\n            <a href=\"id-card.html\"><i class=\"fas fa-id-card\"></i> ID Card</a>\n            <a href=\"logbook/shop.html\"><i class=\"fas fa-book\"></i> Buy Logbook</a>\n        </nav>\n        <button class=\"theme-toggle\" onclick=\"toggleTheme()\"><i class=\"fas fa-moon\"></i> Dark Mode</button>\n        <button class=\"logout-btn\" onclick=\"handleLogout()\"><i class=\"fas fa-sign-out-alt\"></i> Logout</button>\n    </aside>\n\n    <div class=\"main-content\">\n        <div class=\"topbar\">\n            <div class=\"flex-center\">\n                <button class=\"menu-toggle\" onclick=\"toggleSidebar()\"><i class=\"fas fa-bars\"></i></button>\n                <h1 class=\"text-xl font-bold\" style=\"margin:0;\">Dashboard</h1>\n            </div>\n            <div class=\"notif-wrapper\">\n                <button class=\"bell-btn\" id=\"notificationBell\"><i class=\"fas fa-bell\"></i></button>\n                <span class=\"notif-badge\" id=\"unreadBadge\">0</span>\n                <div class=\"notif-dropdown\" id=\"notificationDropdown\">\n                    <div id=\"notificationList\"><div class=\"notif-empty\">No notifications</div></div>\n                </div>\n            </div>\n        </div>\n\n        <div id=\"paymentBanner\" class=\"payment-banner\">\n            <div style=\"display: flex; align-items: center; gap: 0.75rem; flex: 1; flex-wrap: wrap;\">\n                <div style=\"width: 40px; height: 40px; background: #fee2e2; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #dc2626; flex-shrink: 0;\">\n                    <i class=\"fas fa-exclamation-triangle\"></i>\n                </div>\n                <div>\n                    <h4 style=\"font-weight: 600; color: #991b1b; margin: 0; font-size: 0.95rem;\">Payment Required</h4>\n                    <p style=\"color: #dc2626; margin: 0; font-size: 0.85rem;\">Complete your payment to get your Student ID and access all features.</p>\n                </div>\n            </div>\n            <button onclick=\"window.location.href='../payment.html'\" style=\"background: #dc2626; color: white; padding: 0.5rem 1.5rem; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; white-space: nowrap; font-size: 0.9rem;\">\n                <i class=\"fas fa-credit-card mr-2\"></i> Pay Now\n            </button>\n        </div>\n\n        <div class=\"mb-4\">\n            <p class=\"text-lg font-semibold\">Welcome back, <span class=\"text-primary\" id=\"studentNameDisplay\">Student</span> 👋</p>\n            <p class=\"text-sm text-muted\">Student ID: <span id=\"studentIdDisplay\">Loading...</span></p>\n        </div>\n\n        <div class=\"stats-grid\">\n            <div class=\"stat-card\">\n                <div class=\"label\"><i class=\"fas fa-calendar-check\"></i> Attendance</div>\n                <div class=\"value\" id=\"attendancePercent\">0%</div>\n                <div class=\"sub\" id=\"attendanceDetail\">0 present / 0 total</div>\n            </div>\n            <div class=\"stat-card\">\n                <div class=\"label\"><i class=\"fas fa-credit-card\"></i> Payment Status</div>\n                <div class=\"value\" id=\"paymentBadge\" style=\"font-size:1rem; font-weight:600; color:var(--text);\">\n                    <span class=\"badge badge-pending\">Loading...</span>\n                </div>\n            </div>\n            <div class=\"stat-card\">\n                <div class=\"label\"><i class=\"fas fa-id-card\"></i> Student ID</div>\n                <div class=\"value\" id=\"studentIdCard\" style=\"font-size:1.2rem; color:var(--text);\">Loading...</div>\n            </div>\n            <div class=\"stat-card\">\n                <div class=\"label\"><i class=\"fas fa-shield-alt\"></i> Verification</div>\n                <div class=\"value\" id=\"verificationBadge\" style=\"font-size:1rem; font-weight:600; color:var(--text);\">\n                    <span class=\"badge badge-pending\">Pending</span>\n                </div>\n            </div>\n        </div>\n\n        <div class=\"progress-card\">\n            <div style=\"display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;\">\n                <div style=\"display: flex; align-items: center; gap: 0.5rem;\">\n                    <i class=\"fas fa-chart-line\" style=\"color: var(--primary); font-size: 0.9rem;\"></i>\n                    <span style=\"font-size: 0.8rem; font-weight: 600; color: var(--text);\">My Progress</span>\n                </div>\n                <div style=\"display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;\">\n                    <span id=\"progressPercentage\" style=\"font-size: 1.1rem; font-weight: 700; color: var(--primary);\">0%</span>\n                    <div style=\"width: 80px; height: 6px; background: var(--border); border-radius: 999px; overflow: hidden;\">\n                        <div id=\"progressBarSmall\" style=\"width: 0%; height: 100%; background: var(--primary); border-radius: 999px; transition: width 0.6s ease;\"></div>\n                    </div>\n                </div>\n            </div>\n            \n            <div style=\"display: grid; grid-template-columns: repeat(auto-fit, minmax(70px, 1fr)); gap: 0.5rem; margin-top: 0.5rem;\">\n                <div style=\"text-align: center;\">\n                    <div style=\"font-size: 0.9rem; font-weight: 700; color: var(--text);\" id=\"totalSessions\">0</div>\n                    <div style=\"font-size: 0.6rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em;\">Sessions</div>\n                </div>\n                <div style=\"text-align: center;\">\n                    <div style=\"font-size: 0.9rem; font-weight: 700; color: #22c55e;\" id=\"presentCount\">0</div>\n                    <div style=\"font-size: 0.6rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em;\">Present</div>\n                </div>\n                <div style=\"text-align: center;\">\n                    <div style=\"font-size: 0.9rem; font-weight: 700; color: #eab308;\" id=\"lateCount\">0</div>\n                    <div style=\"font-size: 0.6rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em;\">Late</div>\n                </div>\n                <div style=\"text-align: center;\">\n                    <div style=\"font-size: 0.9rem; font-weight: 700; color: #ef4444;\" id=\"absentCount\">0</div>\n                    <div style=\"font-size: 0.6rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em;\">Absent</div>\n                </div>\n                <div style=\"text-align: center;\">\n                    <div style=\"font-size: 0.9rem; font-weight: 700; color: var(--text);\" id=\"streakCount\">0</div>\n                    <div style=\"font-size: 0.6rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em;\">🔥 Streak</div>\n                </div>\n            </div>\n        </div>\n\n        <div class=\"info-card\" style=\"margin-top: 1rem;\">\n            <p class=\"text-sm text-muted\"><i class=\"fas fa-info-circle icon\"></i> Your attendance and profile are up to date.</p>\n        </div>\n    </div>\n\n    ";
const dashboardStyles = "\n        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');\n* { font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; }\n        :root {\n            --bg: #f9fafb; --card: #ffffff; --text: #111827;\n            --border: #e5e7eb; --muted: #6b7280; --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f;\n        }\n        body.dark { --bg: #0f172a; --card: #1e293b; --text: #f1f5f9; --border: #334155; --muted: #94a3b8; --shadow: 0 2px 8px rgba(0,0,0,0.3); --hover-bg: #2d3748; }\n        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; transition: background 0.3s, color 0.3s; }\n        .sidebar { position: fixed; top: 0; left: 0; width: 260px; height: 100%; background: var(--card); border-right: 1px solid var(--border); padding: 1.5rem; overflow-y: auto; z-index: 100; transition: background 0.3s, border 0.3s, transform 0.3s ease; }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; color: var(--text); text-decoration: none; transition: background 0.2s, color 0.2s; font-size: 0.95rem; }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle { margin-top: 0.5rem; width: 100%; display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 1rem; border-radius: 10px; background: none; border: none; cursor: pointer; font-size: 0.95rem; color: var(--text); transition: background 0.2s; }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.3); z-index: 99; display: none; }\n        .sidebar-overlay.active { display: block; }\n        .main-content { margin-left: 260px; padding: 1.5rem 2rem; min-height: 100vh; transition: background 0.3s; }\n        .topbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 0.75rem; padding-bottom: 0.75rem; border-bottom: 2px solid var(--primary-light); }\n        .topbar .menu-toggle { display: none; background: none; border: none; font-size: 1.5rem; color: var(--text); cursor: pointer; padding: 0.25rem 0.5rem; }\n\n        .notif-wrapper { position: relative; display: inline-block; }\n        .notif-wrapper .bell-btn { background: none; border: none; font-size: 1.3rem; color: var(--text); cursor: pointer; padding: 0.4rem; border-radius: 50%; transition: background 0.2s; }\n        .notif-wrapper .bell-btn:hover { background: var(--primary-light); }\n        .notif-badge { position: absolute; top: -4px; right: -4px; background: #ef4444; color: white; font-size: 0.6rem; font-weight: 600; padding: 0.1rem 0.4rem; border-radius: 999px; display: none; }\n        .notif-badge.show { display: inline-block; }\n        .notif-dropdown { position: absolute; right: 0; top: 2.8rem; width: 320px; max-height: 400px; overflow-y: auto; background: var(--card); border-radius: 12px; box-shadow: 0 12px 40px rgba(0,0,0,0.12); border: 1px solid var(--border); display: none; z-index: 50; }\n        .notif-dropdown.active { display: block; }\n        .notif-item { padding: 0.75rem 1rem; border-bottom: 1px solid var(--border); cursor: default; }\n        .notif-item.unread { background: var(--primary-light); border-left: 3px solid var(--primary); }\n        .notif-item .title { font-weight: 600; font-size: 0.9rem; color: var(--text); }\n        .notif-item .msg { font-size: 0.8rem; color: var(--muted); margin-top: 0.1rem; }\n        .notif-item .time { font-size: 0.65rem; color: var(--muted); margin-top: 0.2rem; }\n        .notif-item .mark-read { font-size: 0.65rem; color: var(--primary); cursor: pointer; float: right; }\n        .notif-empty { padding: 1.5rem; text-align: center; color: var(--muted); }\n\n        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }\n        .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem 1.25rem; box-shadow: var(--shadow); transition: background 0.3s, border 0.3s; }\n        .stat-card .label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); display: flex; align-items: center; gap: 0.4rem; }\n        .stat-card .label i { color: var(--primary); font-size: 0.8rem; }\n        .stat-card .value { font-size: 1.5rem; font-weight: 700; color: var(--primary); margin-top: 0.2rem; }\n        .stat-card .sub { font-size: 0.7rem; color: var(--muted); }\n\n        .badge { display: inline-block; padding: 0.15rem 0.75rem; border-radius: 999px; font-size: 0.7rem; font-weight: 600; }\n        .badge-paid { background: #d1fae5; color: #065f46; }\n        .badge-monthly { background: #fef3c7; color: #92400e; }\n        .badge-expired { background: #fee2e2; color: #991b1b; }\n        .badge-pending { background: #f3f4f6; color: #6b7280; }\n        .badge-verified { background: #dbeafe; color: #1e40af; }\n\n        .payment-banner { background: #fef2f2; border: 1px solid #fecaca; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: none; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }\n        @media (max-width: 640px) {\n            .payment-banner { flex-direction: column; align-items: stretch; text-align: center; }\n            .payment-banner > div { justify-content: center; }\n            .payment-banner button { width: 100%; text-align: center; }\n        }\n\n        .progress-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem 1.25rem; margin-top: 1rem; box-shadow: var(--shadow); transition: background 0.3s, border 0.3s; }\n        body.dark .progress-card { background: var(--card); border-color: var(--border); }\n\n        .info-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem 1.5rem; transition: background 0.3s, border 0.3s; }\n        .info-card .icon { color: var(--primary); margin-right: 0.5rem; }\n\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .notif-dropdown { width: 280px; right: -0.5rem; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n\n        .text-primary { color: var(--primary); }\n        .text-muted { color: var(--muted); }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .mt-1 { margin-top: 0.5rem; }\n        .mt-2 { margin-top: 1rem; }\n        .mb-4 { margin-bottom: 1rem; }\n    ";

export default function StudentDashboard() {
  useEffect(() => {
    let active = true;
    const byId = id => document.getElementById(id);
    const currentUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user;
    };

    const closeSidebar = () => {
      byId("sidebar")?.classList.remove("open");
      byId("sidebarOverlay")?.classList.remove("active");
    };
    const toggleSidebar = () => {
      byId("sidebar")?.classList.toggle("open");
      byId("sidebarOverlay")?.classList.toggle("active");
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

    async function fetchNotifications(userId) {
      const { data, error } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    }

    function renderNotifications(notifications) {
      const list = byId("notificationList");
      const badge = byId("unreadBadge");
      if (!list || !badge) return;
      const unread = notifications.filter(item => !item.is_read);
      badge.textContent = unread.length;
      badge.classList.toggle("show", unread.length > 0);
      list.replaceChildren();
      if (!notifications.length) {
        const empty = document.createElement("div");
        empty.className = "notif-empty";
        empty.textContent = "No notifications";
        list.appendChild(empty);
        return;
      }
      notifications.forEach(item => {
        const wrapper = document.createElement("div");
        wrapper.className = "notif-item" + (!item.is_read ? " unread" : "");
        const title = document.createElement("div");
        title.className = "title";
        title.textContent = item.title || "";
        const message = document.createElement("div");
        message.className = "msg";
        message.textContent = item.message || "";
        const time = document.createElement("div");
        time.className = "time";
        const date = new Date(item.created_at);
        time.textContent = date.toLocaleDateString() + " " + date.toLocaleTimeString();
        wrapper.append(title, message, time);
        if (!item.is_read) {
          const mark = document.createElement("span");
          mark.className = "mark-read";
          mark.textContent = "Mark as read";
          mark.addEventListener("click", () => window.markAsRead(item.id));
          wrapper.appendChild(mark);
        }
        list.appendChild(wrapper);
      });
    }

    async function loadNotifications() {
      const user = await currentUser();
      if (!user) return;
      try {
        const data = await fetchNotifications(user.id);
        if (active) renderNotifications(data);
      } catch (error) {
        console.error("Notification load error:", error);
      }
    }

    async function loadStudentData() {
      try {
        const user = await currentUser();
        if (!user) { window.location.href = "/login.html"; return; }
        const { data: student, error } = await supabase.from("students").select("*").eq("user_id", user.id).maybeSingle();
        if (error) throw error;
        const paymentBanner = byId("paymentBanner");
        const studentIdDisplay = byId("studentIdDisplay");
        const studentIdCard = byId("studentIdCard");
        const studentNameDisplay = byId("studentNameDisplay");
        if (!student) {
          if (studentNameDisplay) studentNameDisplay.textContent = user.user_metadata?.full_name || "Student";
          if (studentIdDisplay) studentIdDisplay.textContent = "Not assigned - Please register";
          if (studentIdCard) studentIdCard.textContent = "Not assigned";
          if (paymentBanner) paymentBanner.style.display = "flex";
          if (byId("paymentBadge")) byId("paymentBadge").innerHTML = '<span class="badge badge-pending">No Record</span>';
          if (byId("verificationBadge")) byId("verificationBadge").innerHTML = '<span class="badge badge-pending">Pending</span>';
          return;
        }
        if (studentNameDisplay) studentNameDisplay.textContent = student.full_name || "Student";
        const paymentStatus = student.payment_status || "pending";
        if (paymentStatus === "pending" || paymentStatus === "expired") {
          if (paymentBanner) paymentBanner.style.display = "flex";
          if (studentIdDisplay) studentIdDisplay.textContent = "Not assigned - Complete payment";
          if (studentIdCard) studentIdCard.textContent = "Not assigned";
          if (byId("paymentBadge")) byId("paymentBadge").innerHTML = '<span class="badge badge-pending">' + (paymentStatus === "expired" ? "Expired" : "Pending Payment") + "</span>";
          if (byId("verificationBadge")) byId("verificationBadge").innerHTML = '<span class="badge badge-pending">Pending</span>';
        } else if (paymentStatus === "paid" || paymentStatus === "monthly_active") {
          if (paymentBanner) paymentBanner.style.display = "none";
          if (student.student_id) {
            if (studentIdDisplay) studentIdDisplay.textContent = student.student_id;
            if (studentIdCard) studentIdCard.textContent = student.student_id;
          } else {
            if (studentIdDisplay) studentIdDisplay.textContent = "ID pending — contact support if this continues.";
            if (studentIdCard) studentIdCard.textContent = "ID pending";
            console.error("Paid student has no student ID; server-side payment activation should have generated it.");
          }
          const info = paymentStatus === "monthly_active"
            ? { label: "Monthly Active", cls: "badge-monthly" }
            : { label: "Fully Paid", cls: "badge-paid" };
          if (byId("paymentBadge")) byId("paymentBadge").innerHTML = '<span class="badge ' + info.cls + '">' + info.label + "</span>";
          if (byId("verificationBadge")) byId("verificationBadge").innerHTML = '<span class="badge badge-verified">Verified</span>';
        }
      } catch (error) {
        console.error("Error loading student data:", error);
      }
    }

    async function loadStudentProgress() {
      try {
        const user = await currentUser();
        if (!user) return;
        const { data: student, error: studentError } = await supabase.from("students").select("id, student_id").eq("user_id", user.id).maybeSingle();
        if (studentError || !student) return;
        const { data: attendance, error: attendanceError } = await supabase.from("attendance").select("status, session_date").eq("student_id", student.id).order("session_date", { ascending: false });
        if (attendanceError) return;
        const fields = ["totalSessions", "presentCount", "lateCount", "absentCount", "streakCount", "progressPercentage"];
        if (!attendance || attendance.length === 0) {
          fields.forEach(id => { if (byId(id)) byId(id).textContent = id === "progressPercentage" ? "0%" : "0"; });
          if (byId("attendancePercent")) byId("attendancePercent").textContent = "0%";
          if (byId("attendanceDetail")) byId("attendanceDetail").textContent = "0 present / 0 total";
          if (byId("progressBarSmall")) byId("progressBarSmall").style.width = "0%";
          return;
        }
        const total = attendance.length;
        const present = attendance.filter(row => row.status === "present").length;
        const late = attendance.filter(row => row.status === "late").length;
        const absent = attendance.filter(row => row.status === "absent").length;
        const attended = present + late;
        const percentage = total > 0 ? Math.round(attended / total * 100) : 0;
        let streak = 0;
        const today = new Date();
        const presentDates = attendance.filter(row => row.status === "present" || row.status === "late")
          .map(row => new Date(row.session_date)).sort((a, b) => b - a);
        for (let i = 0; i < presentDates.length; i++) {
          const diffDays = Math.floor((today - presentDates[i]) / (1000 * 60 * 60 * 24));
          if (diffDays === i) streak++;
          else if (diffDays > i) break;
        }
        if (byId("attendancePercent")) byId("attendancePercent").textContent = percentage + "%";
        if (byId("attendanceDetail")) byId("attendanceDetail").textContent = present + " present / " + total + " total";
        if (byId("totalSessions")) byId("totalSessions").textContent = total;
        if (byId("presentCount")) byId("presentCount").textContent = present;
        if (byId("lateCount")) byId("lateCount").textContent = late;
        if (byId("absentCount")) byId("absentCount").textContent = absent;
        if (byId("streakCount")) byId("streakCount").textContent = streak;
        if (byId("progressPercentage")) byId("progressPercentage").textContent = percentage + "%";
        const bar = byId("progressBarSmall");
        if (bar) {
          bar.style.width = Math.min(percentage, 100) + "%";
          bar.style.background = percentage >= 80 ? "#22c55e" : percentage >= 50 ? "#eab308" : percentage >= 30 ? "#f97316" : "#ef4444";
        }
      } catch (error) {
        console.error("Progress load error:", error);
      }
    }

    async function verifyDashboardAccess() {
      try {
        const user = await currentUser();
        if (!user) { window.location.href = "/login.html"; return; }
        const { data: student, error } = await supabase.from("students").select("is_tutorial_student, payment_status").eq("user_id", user.id).maybeSingle();
        if (error) throw error;
        if (student?.is_tutorial_student === true) localStorage.setItem("isTutorialStudent", "true");
        else localStorage.removeItem("isTutorialStudent");
        if (!student || student.is_tutorial_student !== true) { window.location.href = "/student/logbook/shop.html"; return; }
        if (student.payment_status !== "paid" && student.payment_status !== "monthly_active") { window.location.href = "/payment.html"; return; }
        if (!active) return;
        await Promise.all([loadStudentData(), loadStudentProgress(), loadNotifications()]);
      } catch (error) {
        console.error("Dashboard verification error:", error);
        window.location.href = "/login.html";
      }
    }

    const onResize = () => { if (window.innerWidth > 768) closeSidebar(); };
    const bell = byId("notificationBell");
    const onBellClick = event => {
      event.stopPropagation();
      byId("notificationDropdown")?.classList.toggle("active");
    };
    const onDocumentClick = () => byId("notificationDropdown")?.classList.remove("active");
    window.toggleSidebar = toggleSidebar;
    window.closeSidebar = closeSidebar;
    window.toggleTheme = toggleTheme;
    window.handleLogout = async () => {
      try {
        ["studentEmail", "studentName", "isTutorialStudent", "adminEmail"].forEach(key => localStorage.removeItem(key));
        sessionStorage.clear();
        await supabase.auth.signOut();
        window.location.href = "/login.html";
      } catch (error) {
        localStorage.clear();
        window.location.href = "/login.html";
      }
    };
    window.markAsRead = async id => {
      try {
        const user = await currentUser();
        if (!user) throw new Error("Please sign in again.");
        const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadNotifications();
      } catch (error) {
        console.error("Could not mark notification as read:", error);
      }
    };

    loadTheme();
    window.addEventListener("resize", onResize);
    bell?.addEventListener("click", onBellClick);
    document.addEventListener("click", onDocumentClick);
    verifyDashboardAccess();

    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
      bell?.removeEventListener("click", onBellClick);
      document.removeEventListener("click", onDocumentClick);
      ["toggleSidebar", "closeSidebar", "toggleTheme", "handleLogout", "markAsRead"].forEach(name => { delete window[name]; });
    };
  }, []);

  return <>
    <style>{dashboardStyles}</style>
    <div dangerouslySetInnerHTML={{ __html: dashboardMarkup }} />
  </>;
}
