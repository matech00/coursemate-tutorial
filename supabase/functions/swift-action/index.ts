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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const full_name = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message : "";
    if (!full_name || full_name.length > 120 || !validEmail(email) || !subject || subject.length > 180 ||
        !message.trim() || message.length > 10000) return json({ error: "Invalid feedback request." }, 400);
    const { data: admins, error } = await auth.supabase.from("admins").select("email");
    if (error) return json({ error: "Unable to load administrators." }, 500);
    const emails = (admins ?? []).map((a: {email:string}) => a.email).filter(validEmail);
    if (!emails.length) return json({ error: "No administrator email is configured." }, 503);
    for (const adminEmail of emails) {
      const { error: mailError } = await auth.supabase.auth.admin.sendMagicLinkEmail({
        email: adminEmail,
        options: { data: { subject: `New Feedback: ${subject}`, html:
          `<h2>New Feedback Received</h2><p><strong>From:</strong> ${escapeHtml(full_name)} (${escapeHtml(email)})</p><p><strong>Subject:</strong> ${escapeHtml(subject)}</p><p>${escapeHtml(message).replace(/\n/g,"<br>")}</p><p><a href="https://coursemate-tutorial.vercel.app/admin/feedback.html">View in Dashboard</a></p>` } },
      });
      if (mailError) return json({ error: "Unable to notify administrators." }, 502);
    }
    return json({ success: true });
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
});
