import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://coursemate-tutorial.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function requireAdmin(req: Request, allowedRoles: string[] = ["admin", "super_admin"]) {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token || !SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) {
    return { error: json({ error: "Unauthorized" }, 401) } as const;
  }
  const userClient = createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) {
    return { error: json({ error: "Unauthorized" }, 401) } as const;
  }
  const adminClient = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: admin, error: adminError } = await adminClient
    .from("admins")
    .select("role")
    .eq("user_id", userData.user.id)
    .maybeSingle();
  if (adminError || !admin || !allowedRoles.includes(admin.role)) {
    return { error: json({ error: "Forbidden" }, 403) } as const;
  }
  return { user: userData.user, admin, supabase: adminClient } as const;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] ?? char);
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

import { Resend } from "https://esm.sh/resend@3.0.0";
const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const session_date = typeof body.session_date === "string" ? body.session_date : "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(session_date) ||
        Number.isNaN(Date.parse(session_date + "T00:00:00Z"))) return json({ error: "A valid session_date is required." }, 400);
    const { data: students, error: studentError } = await auth.supabase
      .from("students").select("id,user_id,full_name,email,student_id")
      .eq("is_tutorial_student", true).in("payment_status", ["paid", "monthly_active"]);
    if (studentError) return json({ error: "Unable to load active students." }, 500);
    const { data: attendanceRows, error: attendanceError } = await auth.supabase
      .from("attendance").select("student_id,status").eq("session_date", session_date);
    if (attendanceError) return json({ error: "Unable to load attendance." }, 500);
    const attendedIds = (attendanceRows ?? []).map((a: {student_id:string}) => a.student_id);
    const present = (attendanceRows ?? []).filter((a: {status:string}) => a.status === "present").length;
    const late = (attendanceRows ?? []).filter((a: {status:string}) => a.status === "late").length;
    const absentStudents = (students ?? []).filter((s: {id:string}) => !attendedIds.includes(s.id));
    const { data: admins } = await auth.supabase.from("admins").select("user_id,email");
    const summary = `Today (${session_date}): ${(students ?? []).length} students, ${present} present, ${late} late, ${absentStudents.length} absent.`;
    for (const student of absentStudents) {
      if (student.user_id) {
        const { error } = await auth.supabase.from("notifications").insert({
          user_id: student.user_id, title: "Attendance Alert",
          message: `You were marked absent for the session on ${session_date}. Please attend next time.`,
          type: "warning", link: "/student/attendance.html",
        });
        if (error) console.error("Student notification insert failed", error.message);
      }
    }
    for (const admin of admins ?? []) {
      if (admin.user_id) {
        const { error } = await auth.supabase.from("notifications").insert({
          user_id: admin.user_id, title: "Attendance Summary", message: summary,
          type: "info", link: "/admin/attendance.html",
        });
        if (error) console.error("Admin notification insert failed", error.message);
      }
    }
    let emailsSent = 0;
    if (Deno.env.get("RESEND_API_KEY")) {
      for (const student of absentStudents) {
        if (!student.email) continue;
        try {
          await resend.emails.send({
            from: "CourseMate <onboarding@resend.dev>", to: student.email,
            subject: "Attendance Notification",
            html: `<h2>Dear ${escapeHtml(student.full_name ?? "Student")},</h2><p>You were marked absent for the session on <strong>${session_date}</strong>.</p><p>Please attend the next session. Contact the admin if you have concerns.</p><p>CourseMate Team</p>`,
          });
          emailsSent++;
        } catch (error) { console.error("Student attendance email failed", error); }
      }
      const adminEmails = (admins ?? []).map((a: {email:string}) => a.email).filter(validEmail);
      if (adminEmails.length) {
        try {
          await resend.emails.send({
            from: "CourseMate <onboarding@resend.dev>", to: adminEmails,
            subject: `Attendance Summary - ${session_date}`,
            html: `<h2>Attendance Report</h2><p><strong>Date:</strong> ${session_date}</p><p><strong>Total Active:</strong> ${(students ?? []).length}</p><p><strong>Present:</strong> ${present}</p><p><strong>Late:</strong> ${late}</p><p><strong>Absent:</strong> ${absentStudents.length}</p><ul>${absentStudents.map((s: {full_name:string;student_id:string}) => `<li>${escapeHtml(s.full_name ?? "")} (${escapeHtml(s.student_id ?? "")})</li>`).join("")}</ul>`,
          });
          emailsSent += adminEmails.length;
        } catch (error) { console.error("Admin attendance email failed", error); }
      }
    }
    return json({ success: true, absent_count: absentStudents.length, emails_sent: emailsSent });
  } catch (error) {
    console.error("Attendance summary failed", error);
    return json({ error: "Unable to process attendance summary." }, 500);
  }
});
