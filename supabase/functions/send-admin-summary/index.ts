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
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
async function requireAdmin(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token || !SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) return { error: json({error:"Unauthorized"},401) } as const;
  const userClient = createClient(SUPABASE_URL, ANON_KEY, {auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:`Bearer ${token}`}}});
  const {data,error} = await userClient.auth.getUser(token);
  if (error || !data.user) return {error:json({error:"Unauthorized"},401)} as const;
  const adminClient = createClient(SUPABASE_URL,SERVICE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:admin,error:adminError} = await adminClient.from("admins").select("role").eq("user_id",data.user.id).maybeSingle();
  if (adminError || !admin || !["admin","super_admin"].includes(admin.role)) return {error:json({error:"Forbidden"},403)} as const;
  return {supabase:adminClient} as const;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({error:"Method not allowed"},405);
  const auth = await requireAdmin(req);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const to = typeof body.to === "string" ? body.to.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message : "";
    if (!to || to.length > 254 || !subject || subject.length > 180 || !message.trim() || message.length > 12000) return json({error:"Invalid summary request."},400);
    const response = await fetch("https://script.google.com/macros/s/AKfycby3INFnRx5WxzSZanm7Vnq8CxzLz0qR_C8_oEegPleVOiIx0CuCkTFLp5pQ6SYqpAoz/exec", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({to,subject,message})
    });
    if (!response.ok) return json({error:"Summary delivery failed."},502);
    return json({success:true});
  } catch { return json({error:"Invalid request."},400); }
});
