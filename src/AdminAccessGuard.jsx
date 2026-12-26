import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://mbniynyvcxzspjmzgovp.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function AdminAccessGuard({ children, requiredRole = "admin" }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      try {
        let { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        let session = sessionData?.session;
        if (!session) {
          const refreshed = await supabase.auth.refreshSession();
          if (refreshed.error || !refreshed.data?.session) {
            window.location.replace("/login.html");
            return;
          }
          session = refreshed.data.session;
        }

        const { data: userData, error: userError } = await supabase.auth.getUser(session.access_token);
        if (userError || !userData?.user) {
          window.location.replace("/login.html");
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("admins")
          .select("role")
          .eq("user_id", userData.user.id)
          .maybeSingle();

        if (adminError) throw adminError;

        const permitted = requiredRole === "super_admin"
          ? admin?.role === "super_admin"
          : ["admin", "super_admin"].includes(admin?.role);

        if (!permitted) {
          window.location.replace(admin ? "/admin/dashboard.html" : "/login.html");
          return;
        }

        if (active) setStatus("authorized");
      } catch (error) {
        console.error("Admin route access check failed:", error);
        if (active) setStatus("error");
        window.location.replace("/login.html");
      }
    }

    verifyAccess();
    return () => { active = false; };
  }, [requiredRole]);

  if (status === "authorized") return children;

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px", fontFamily: "Inter, system-ui, sans-serif", color: "#374151" }}>
      <p role="status">{status === "error" ? "Unable to verify administrator access. Redirecting to sign in..." : "Verifying administrator access..."}</p>
    </main>
  );
}
