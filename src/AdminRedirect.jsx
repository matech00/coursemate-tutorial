import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";

export default function AdminRedirect() {
  const [message,setMessage] = useState("Redirecting you to your dashboard...");
  useEffect(() => {
    let active = true;
    const redirect = async () => {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        const user = session?.user;
        if (!user) {
          window.location.replace("/login.html");
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("admins").select("role").eq("user_id",user.id).maybeSingle();
        if (adminError) throw adminError;
        if (admin) {
          window.location.replace(admin.role === "super_admin" ? "/admin/super-settings.html" : "/admin/dashboard.html");
          return;
        }

        const { data: seller, error: sellerError } = await supabase
          .from("sellers").select("seller_code,name").eq("user_id",user.id).maybeSingle();
        if (sellerError) throw sellerError;
        if (seller) {
          localStorage.setItem("isSeller", "true");
          localStorage.setItem("sellerCode", seller.seller_code);
          localStorage.setItem("sellerName", seller.name);
          localStorage.setItem("sellerEmail", user.email || "");
          window.location.replace("/admin/seller-dashboard.html");
          return;
        }

        const { data: student, error: studentError } = await supabase
          .from("students").select("user_id,is_tutorial_student,payment_status").eq("user_id",user.id).maybeSingle();
        if (studentError) throw studentError;
        if (!student) {
          window.location.replace("/register.html?source=tutorial&resume=1");
        } else if (student.is_tutorial_student !== true) {
          window.location.replace("/student/logbook/shop.html");
        } else {
          window.location.replace(["pending", "expired"].includes(student.payment_status) ? "/payment.html" : "/student/dashboard.html");
        }
      } catch (error) {
        console.error("Redirect error:",error);
        if (active) {
          setMessage("We couldn't verify your account. Taking you to login...");
          window.location.replace("/login.html");
        }
      }
    };
    redirect();
    return () => { active = false; };
  }, []);

  return <main className="flex items-center justify-center min-h-screen bg-gray-50">
    <div className="text-center">
      <div className="inline-block w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" role="status" aria-label="Loading"/>
      <p className="mt-4 text-gray-600">{message}</p>
    </div>
  </main>;
}
