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

import nodemailer from "https://esm.sh/nodemailer@6.9.7";
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const to = typeof body.to === "string" ? body.to : "";
    const recipients = to.split(",").map((x: string) => x.trim().toLowerCase()).filter(Boolean);
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message : "";
    if (!recipients.length || recipients.length > 10 || recipients.some((x: string) => !validEmail(x)) ||
        !subject || subject.length > 180 || !message.trim() || message.length > 12000) {
      return json({ error: "Invalid email request." }, 400);
    }
    const password = Deno.env.get("GMAIL_APP_PASSWORD");
    if (!password) return json({ error: "Email service is not configured." }, 503);
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: "oluwamatic125@gmail.com", pass: password },
    });
    await transporter.sendMail({
      from: '"CourseMate Tutorial" <oluwamatic125@gmail.com>',
      to: recipients,
      subject,
      html: `<div style="font-family:sans-serif;max-width:600px"><h2 style="color:#008751">${escapeHtml(subject)}</h2><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p><p style="color:#666">CourseMate Team</p></div>`,
    });
    return json({ success: true, recipients: recipients.length });
  } catch {
    return json({ error: "Unable to send email." }, 500);
  }
});
