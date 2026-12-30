import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";

export function useCourseMateAdminSession() {
  const [adminRole, setAdminRole] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    const resolve = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) {
          if (active) {
            setAdminRole(null);
            localStorage.removeItem("adminEmail");
            localStorage.removeItem("adminRole");
          }
          return;
        }
        const { data: admin, error: roleError } = await supabase
          .from("admins").select("role").eq("user_id", user.id).maybeSingle();
        if (roleError) throw roleError;
        if (!active) return;
        if (admin) {
          const role = admin.role || "admin";
          setAdminRole(role);
          localStorage.setItem("adminEmail", user.email || "");
          localStorage.setItem("adminRole", role);
        } else {
          setAdminRole(null);
          localStorage.removeItem("adminEmail");
          localStorage.removeItem("adminRole");
        }
      } catch (error) {
        console.error("Could not verify CourseMate admin session:", error);
        if (active) setAdminRole(null);
      } finally {
        if (active) setChecked(true);
      }
    };
    resolve();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      resolve();
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const logout = async () => {
    await supabase.auth.signOut();
    ["studentEmail", "studentName", "isTutorialStudent", "adminEmail", "adminRole",
      "isSeller", "sellerCode", "sellerName", "sellerEmail"].forEach(key => localStorage.removeItem(key));
    sessionStorage.clear();
    window.location.href = "/index.html";
  };

  return { isAdmin: Boolean(adminRole), adminRole, checked, logout };
}
