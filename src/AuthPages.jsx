import { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase.js";

function PageShell({ children }) {
  return <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white flex items-center justify-center px-4 pt-20 pb-10">
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-16 flex items-center px-4 md:px-8 shadow-sm">
      <div className="max-w-7xl w-full mx-auto flex justify-between items-center">
        <a href="/" className="text-2xl font-bold text-primary-500">Course<span className="font-light text-gray-600">Mate</span></a>
        <div className="flex items-center gap-4">
          <a href="/login.html" className="text-sm text-gray-600 hover:text-primary-500 transition font-medium">Login</a>
          <a href="/register.html" className="text-sm text-gray-600 hover:text-primary-500 transition font-medium">Register</a>
          <a href="/" className="text-sm text-gray-600 hover:text-primary-500 transition font-medium"><i className="fas fa-home" /> Home</a>
        </div>
      </div>
    </nav>
    {children}
  </div>;
}

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [googleFallback, setGoogleFallback] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) throw authError;
      const user = data.user;
      const { data: admin, error: adminError } = await supabase.from("admins").select("role").eq("user_id", user.id).maybeSingle();
      if (adminError) throw adminError;
      if (admin) {
        ["studentEmail","studentName","isTutorialStudent","isSeller","sellerCode","sellerName","sellerEmail"].forEach(key => localStorage.removeItem(key));
        localStorage.setItem("adminEmail", email.trim()); localStorage.setItem("adminRole", admin.role || "admin");
        window.location.href = "/admin/dashboard.html"; return;
      }

      const { data: seller, error: sellerError } = await supabase.from("sellers").select("id, seller_code, name").eq("user_id", user.id).maybeSingle();
      if (sellerError) throw sellerError;
      if (seller) {
        ["studentEmail","studentName","isTutorialStudent","adminEmail","adminRole"].forEach(key => localStorage.removeItem(key));
        localStorage.setItem("isSeller", "true"); localStorage.setItem("sellerCode", seller.seller_code);
        localStorage.setItem("sellerName", seller.name); localStorage.setItem("sellerEmail", email.trim());
        window.location.href = "/admin/seller-dashboard.html"; return;
      }

      const { data: student, error: studentError } = await supabase.from("students").select("user_id, full_name, is_tutorial_student, payment_status, phone, department, program, level").eq("user_id", user.id).maybeSingle();
      if (studentError) throw studentError;
      localStorage.removeItem("adminEmail"); localStorage.removeItem("adminRole");
      localStorage.removeItem("isSeller"); localStorage.removeItem("sellerCode"); localStorage.removeItem("sellerName"); localStorage.removeItem("sellerEmail");
      localStorage.setItem("studentEmail", email.trim());
      localStorage.setItem("studentName", user.user_metadata?.full_name || student?.full_name || "");
      if (student?.is_tutorial_student === true) localStorage.setItem("isTutorialStudent", "true");
      else localStorage.removeItem("isTutorialStudent");

      const redirect = new URLSearchParams(window.location.search).get("redirect");
      if (redirect === "logbook/shop") { window.location.href = "/student/logbook/shop.html"; return; }
      if (redirect === "dashboard" && student?.is_tutorial_student === true) { window.location.href = "/student/dashboard.html"; return; }
      if (redirect === "enroll-tutorial") {
        if (student?.is_tutorial_student === true) {
          window.location.href = ["pending", "expired"].includes(student.payment_status) ? "/payment.html" : "/student/dashboard.html";
        } else if (student) window.location.href = "/complete-profile.html?source=tutorial";
        else window.location.href = "/register.html?source=tutorial&resume=1";
        return;
      }
      if (student?.is_tutorial_student === true) {
        window.location.href = ["pending", "expired"].includes(student.payment_status) ? "/payment.html" : "/student/dashboard.html";
      } else if (student) window.location.href = "/student/logbook/shop.html";
      else window.location.href = "/register.html?source=tutorial&resume=1";
    } catch (err) {
      setError("Login failed: " + (err.message || "Please try again."));
    } finally { setBusy(false); }
  }

  async function googleSignIn() {
    setError(""); setGoogleFallback(false);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/google-success.html" } });
      if (oauthError) throw oauthError;
    } catch (err) { setError("Google Sign-In failed. Use the fallback link below."); setGoogleFallback(true); }
  }

  return <PageShell><main className="bg-white max-w-md w-full rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
    <div className="text-center mb-8"><h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2><p className="text-gray-600 mt-1 text-sm">Login to your CourseMate account</p></div>
    <form onSubmit={handleSubmit}>
      <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="loginEmail">Email Address</label><input id="loginEmail" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow" required /></div>
      <div className="mb-2 password-wrapper"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="loginPassword">Password</label><input id="loginPassword" type={showPassword?"text":"password"} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow pr-12" required /><button type="button" onClick={()=>setShowPassword(v=>!v)} className={"password-toggle "+(showPassword?"active":"")} aria-label={showPassword?"Hide password":"Show password"}><i className={"fas "+(showPassword?"fa-eye-slash":"fa-eye")} /></button></div>
      <div className="text-right mb-6"><a href="/forgot-password.html" className="text-sm text-primary-500 hover:underline font-medium">Forgot password?</a></div>
      {error && <p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60 font-semibold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2"><i className="fas fa-sign-in-alt" />{busy?"Signing in...":"Login"}</button>
    </form>
    <div className="relative flex items-center my-6"><div className="flex-grow border-t border-gray-300" /><span className="px-4 text-sm text-gray-500 bg-white">Or continue with</span><div className="flex-grow border-t border-gray-300" /></div>
    <button onClick={googleSignIn} className="w-full py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium flex items-center justify-center gap-3 transition"><i className="fab fa-google text-red-500 text-lg" />Continue with Google</button>
    {googleFallback && <div className="mt-5 text-center"><p className="text-sm text-red-500 mb-2">Button failed. Use the direct link below:</p><a className="text-primary-500 underline text-sm" href={"https://mbniynyvcxzspjmzgovp.supabase.co/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(window.location.origin + "/google-success.html")}>Force Google Login</a></div>}
    <div className="text-center mt-6 text-sm text-gray-600">Don't have an account? <a href="/register.html" className="text-primary-500 font-semibold hover:underline">Register</a></div>
  </main></PageShell>;
}

function RegisterPage() {
  const requestedSource = new URLSearchParams(window.location.search).get("source");
  const source = requestedSource === "logbook" ? "logbook" : "tutorial";
  const isTutorial = source !== "logbook";
  const [fullName,setFullName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [phone,setPhone]=useState("");
  const [department,setDepartment]=useState(""); const [program,setProgram]=useState(""); const [level,setLevel]=useState("");
  const [departments,setDepartments]=useState([]); const [programs,setPrograms]=useState([]);
  const [showPassword,setShowPassword]=useState(false); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const [success,setSuccess]=useState(false); const [resumeSession,setResumeSession]=useState(false);

  useEffect(()=>{ let active=true; async function load(){
    try {
      const {data,error:loadError}=await supabase.from("departments").select("id, name").order("name");
      if(loadError) throw loadError; if(active) setDepartments(data||[]);
    } catch(err){ if(active) setError("Could not load departments. Please refresh. "+err.message); }
    const {data:{user}}=await supabase.auth.getUser();
    if(!active||!user) return;
    const {data:admin,error:adminError}=await supabase.from("admins").select("role").eq("user_id",user.id).maybeSingle();
    if(adminError){setError("Could not verify your account role. Please refresh.");return;}
    if(admin){window.location.href=admin.role==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html";return;}
    const {data:seller,error:sellerError}=await supabase.from("sellers").select("seller_code,name").eq("user_id",user.id).maybeSingle();
    if(sellerError){setError("Could not verify your account role. Please refresh.");return;}
    if(seller){localStorage.setItem("isSeller","true");localStorage.setItem("sellerCode",seller.seller_code);localStorage.setItem("sellerName",seller.name);localStorage.setItem("sellerEmail",user.email||"");window.location.href="/admin/seller-dashboard.html";return;}
    const {data:student,error:studentError}=await supabase.from("students").select("is_tutorial_student,payment_status,phone,department,program,level").eq("user_id",user.id).maybeSingle();
    if(studentError){setError("Could not verify your student account. Please refresh.");return;}
    if(student?.is_tutorial_student===true){
      localStorage.setItem("isTutorialStudent","true");
      localStorage.setItem("studentEmail",user.email||"");
      if(!student.phone||!student.department||!student.program||!student.level){
        if(user.app_metadata?.provider==="google")window.location.href="/complete-profile.html?source=tutorial";
        else {setResumeSession(true);setEmail(user.email||"");setFullName(user.user_metadata?.full_name||"");setPhone(user.user_metadata?.phone||"");setError("Your student registration is incomplete. Complete the registration form below to continue.");}
        return;
      }
      window.location.href=["pending","expired"].includes(student.payment_status)?"/payment.html":"/student/dashboard.html";
      return;
    }
    if(student?.is_tutorial_student===false){
      localStorage.removeItem("isTutorialStudent");
      if(isTutorial)window.location.href="/complete-profile.html?source=tutorial";
      else window.location.href="/student/logbook/shop.html";
      return;
    }
    if(user.app_metadata?.provider==="google"){window.location.href="/complete-profile.html?source=tutorial";return;}
    setResumeSession(true);
    setEmail(user.email||"");
    setFullName(user.user_metadata?.full_name||"");
    setPhone(user.user_metadata?.phone||"");
    setError("Your account is signed in but its student registration is incomplete. Complete the registration form below to continue.");
  } return ()=>{active=false;}; },[isTutorial]);

  useEffect(()=>{ let active=true; setPrograms([]); setProgram(""); if(!department)return;
    supabase.from("programs").select("id, name").eq("department_id",department).order("name").then(({data,error:loadError})=>{if(active){if(loadError)setError(loadError.message);else setPrograms(data||[]);}});
    return ()=>{active=false;};
  },[department]);

  async function submit(event){
    event.preventDefault(); setError("");
    if(isTutorial&&(!department||!program||!level)){setError("Please fill in all fields.");return;}
    setBusy(true);
    try{
      let user;
      const {data:{user:currentUser},error:currentUserError}=await supabase.auth.getUser();
      if(currentUserError)throw currentUserError;
      if(currentUser){
        if((currentUser.email||"").toLowerCase()!==email.trim().toLowerCase())throw new Error("Please use the email address of the signed-in account.");
        const {data:existingAdmin,error:adminLookupError}=await supabase.from("admins").select("user_id").eq("user_id",currentUser.id).maybeSingle();
        if(adminLookupError)throw adminLookupError;
        if(existingAdmin)throw new Error("This account belongs to an administrator. Please use the admin dashboard.");
        const {data:existingSeller,error:sellerLookupError}=await supabase.from("sellers").select("user_id").eq("user_id",currentUser.id).maybeSingle();
        if(sellerLookupError)throw sellerLookupError;
        if(existingSeller)throw new Error("This account belongs to an Instant Seller. Please use the seller dashboard.");
        const {data:existingStudent,error:lookupError}=await supabase.from("students").select("user_id").eq("user_id",currentUser.id).maybeSingle();
        if(lookupError)throw lookupError;
        if(existingStudent)throw new Error("This account is already registered. Please login.");
        user=currentUser;
      } else {
      const {data,error:authError}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{full_name:fullName.trim(),phone:phone.trim(),role:"student"}}});
      if(authError){
        const message=(authError.message||"").toLowerCase();
        if(!message.includes("already registered")&&!message.includes("user already"))throw authError;
        const {data:signInData,error:signInError}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(signInError)throw new Error("Account exists but login failed. Please reset your password.");
        user=signInData.user;
        const {data:existingStudent,error:lookupError}=await supabase.from("students").select("user_id").eq("user_id",user.id).maybeSingle();
        if(lookupError)throw lookupError;
        if(existingStudent)throw new Error("Account exists. Please login.");
      }else{
        user=data.user;
        if(!user)throw new Error("User creation failed.");
        if(!data.session){
          setError("Your account has been created. Please confirm your email, then log in to complete your registration.");
          return;
        }
      }
      }
      const {error:insertError}=await supabase.from("students").insert({user_id:user.id,full_name:fullName.trim(),email:email.trim(),phone:phone.trim(),is_tutorial_student:isTutorial,department:isTutorial?(departments.find(x=>x.id===department)?.name||""):"",program:isTutorial?(programs.find(x=>x.id===program)?.name||""):"",level:isTutorial?level:""});
      if(insertError)throw new Error("Account created but profile could not be saved: "+insertError.message);
      if(isTutorial)localStorage.setItem("isTutorialStudent","true");else localStorage.removeItem("isTutorialStudent");
      localStorage.setItem("studentEmail",email.trim());localStorage.setItem("studentName",fullName.trim());setSuccess(true);
    }catch(err){setError("Registration failed: "+err.message);}finally{setBusy(false);}
  }

  async function googleSignIn(){
    const {error:oauthError}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:window.location.origin+"/google-success.html"}});
    if(oauthError)setError("Google Sign-In failed: "+oauthError.message);
  }

  return <PageShell><main className="bg-white max-w-md w-full rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
    {success?<div className="text-center py-8"><div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 text-3xl"><i className="fas fa-check-circle" /></div><h2 className="text-2xl font-bold text-gray-900">Account Created!</h2><p className="text-gray-600 mt-2 mb-6">Your account has been created successfully. Continue to the next step.</p><button onClick={()=>window.location.href=isTutorial?"/payment.html":"/student/logbook/shop.html"} className="px-8 py-3 bg-primary-500 text-white rounded-xl font-semibold hover:bg-primary-600">Proceed</button></div>:<>
      <div className="text-center mb-8"><div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-primary-500 text-2xl"><i className="fas fa-user-plus" /></div><h2 className="text-2xl font-bold text-gray-900">{isTutorial?"Create Your Student Account":"Create Your Account"}</h2><p className="text-gray-600 mt-1 text-sm">{isTutorial?"Join CourseMate and start learning":"Create an account to continue with your logbook purchase."}</p></div>
      <form onSubmit={submit}>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label><input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="John Doe" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" required /></div>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" required /></div>
        <div className="mb-4 password-wrapper"><label className="block text-sm font-medium text-gray-700 mb-1">Password</label><input type={showPassword?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500 pr-12" required={!resumeSession} disabled={resumeSession} /><button type="button" onClick={()=>setShowPassword(v=>!v)} className={"password-toggle "+(showPassword?"active":"")} aria-label="Toggle password"><i className={"fas "+(showPassword?"fa-eye-slash":"fa-eye")} /></button></div>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="080 123 4567" className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-primary-500" required /></div>
        {isTutorial&&<><div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Department</label><select value={department} onChange={e=>setDepartment(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white" required><option value="">Select Department</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div><div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Program</label><select value={program} onChange={e=>setProgram(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white" required><option value="">Select Program</option>{programs.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1">Level</label><select value={level} onChange={e=>setLevel(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white" required><option value="">Select Level</option>{["100L","200L","300L","400L","500L"].map(x=><option key={x} value={x}>{x.replace("L"," Level")}</option>)}</select></div></>}
        {error&&<p role="alert" className="mb-4 text-sm text-red-600">{error}</p>}
        <button disabled={busy} type="submit" className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60 font-semibold flex items-center justify-center gap-2"><i className="fas fa-user-plus" />{busy?"Creating account...":"Register"}</button>
      </form>
      <div className="relative flex items-center my-6"><div className="flex-grow border-t border-gray-300"/><span className="px-4 text-sm text-gray-500 bg-white">Or sign up with</span><div className="flex-grow border-t border-gray-300"/></div>
      <button onClick={googleSignIn} className="w-full py-3 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium flex items-center justify-center gap-3"><i className="fab fa-google text-red-500 text-lg"/>Continue with Google</button>
      <div className="text-center mt-6 text-sm text-gray-600">Already have an account? <a href="/login.html" className="text-primary-500 font-semibold hover:underline">Login</a></div>
    </>}</main></PageShell>;
}


function MessageModal({ message, onClose }) {
  if (!message) return null;
  return <div className="modal-overlay active" onClick={onClose}>
    <div className="modal-box" onClick={event=>event.stopPropagation()}>
      <div className={"modal-icon "+(message.type||"success")}><i className={"fas "+(message.type==="error"?"fa-exclamation-circle":"fa-check-circle")} /></div>
      <div className="modal-title">{message.title}</div>
      <p className="modal-message">{message.text}</p>
      <button className="modal-btn" onClick={onClose}>OK</button>
    </div>
  </div>;
}

function ForgotPasswordPage() {
  const [email,setEmail]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState(null);
  async function submit(event) {
    event.preventDefault(); setBusy(true);
    try {
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/reset-password.html"});
      if(error) throw error;
      setMessage({title:"Email Sent",text:"Password reset link sent! Check your inbox."});
      window.setTimeout(()=>{window.location.href="/login.html";},3000);
    } catch(error) { setMessage({type:"error",title:"Error",text:"Failed to send reset link: "+error.message}); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen flex items-center justify-center p-4" style={{background:"#f9fafb"}}>
    <main className="card">
      <div className="text-center mb-6"><h2 className="text-2xl font-bold text-gray-900">Reset Password</h2><p className="text-gray-600 mt-1">We'll send you a link to reset your password.</p></div>
      <form onSubmit={submit}>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="resetEmail">Email Address</label><input id="resetEmail" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required /></div>
        <button disabled={busy} type="submit" className="w-full py-3 btn-primary rounded-lg font-semibold disabled:opacity-60"><i className="fas fa-paper-plane mr-2" />{busy?"Sending...":"Send Reset Link"}</button>
      </form>
      <div className="text-center mt-6 text-sm text-gray-600">Remember your password? <a href="/login.html" className="text-primary-500 font-semibold hover:underline">Login</a></div>
    </main>
    <MessageModal message={message} onClose={()=>setMessage(null)} />
  </div>;
}

function ResetPasswordPage() {
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [busy,setBusy]=useState(false);
  const [validToken,setValidToken]=useState(false);
  const [message,setMessage]=useState(null);
  useEffect(()=>{
    const params=new URLSearchParams(window.location.hash.substring(1));
    const accessToken=params.get("access_token");
    const refreshToken=params.get("refresh_token");
    if(!accessToken) { setMessage({type:"error",title:"Invalid Reset Link",text:"Invalid or missing reset token. Please request a new password reset."}); return; }
    supabase.auth.setSession({access_token:accessToken,refresh_token:refreshToken||""}).then(({error})=>{
      if(error) setMessage({type:"error",title:"Invalid Reset Link",text:error.message});
      else setValidToken(true);
    });
  },[]);
  async function submit(event) {
    event.preventDefault();
    if(password.length<6){setMessage({type:"error",title:"Invalid Password",text:"Password must be at least 6 characters."});return;}
    if(password!==confirm){setMessage({type:"error",title:"Passwords Mismatch",text:"Passwords do not match."});return;}
    setBusy(true);
    try {
      const {error}=await supabase.auth.updateUser({password});
      if(error) throw error;
      setMessage({title:"Password Updated",text:"You can now login with your new password."});
      window.setTimeout(()=>{window.location.href="/login.html";},2000);
    } catch(error) { setMessage({type:"error",title:"Error",text:"Failed to update password: "+error.message}); }
    finally { setBusy(false); }
  }
  return <div className="min-h-screen flex items-center justify-center p-4" style={{background:"#f9fafb"}}>
    <main className="card">
      <div className="text-center mb-6"><i className="fas fa-lock text-4xl text-primary-500 mb-4" /><h2 className="text-2xl font-bold text-gray-900">Set New Password</h2><p className="text-gray-600 mt-1">Enter your new password below.</p></div>
      {!validToken&&<div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">Invalid or missing reset token. Please request a new password reset.</div>}
      <form onSubmit={submit}>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="newPassword">New Password</label><input id="newPassword" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required disabled={!validToken} /></div>
        <div className="mb-6"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="confirmPassword">Confirm Password</label><input id="confirmPassword" type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required disabled={!validToken} /></div>
        <button disabled={!validToken||busy} type="submit" className="w-full py-3 btn-primary rounded-lg font-semibold disabled:opacity-60"><i className="fas fa-check mr-2" />{busy?"Updating...":"Update Password"}</button>
      </form>
      <div className="text-center mt-6 text-sm text-gray-600">Remember your password? <a href="/login.html" className="text-primary-500 font-semibold hover:underline">Login</a></div>
    </main>
    <MessageModal message={message} onClose={()=>setMessage(null)} />
  </div>;
}


function CompleteProfilePage() {
  const source=new URLSearchParams(window.location.search).get("source")||"tutorial";
  const [phone,setPhone]=useState("");
  const [department,setDepartment]=useState("");
  const [program,setProgram]=useState("");
  const [level,setLevel]=useState("");
  const [departments,setDepartments]=useState([]);
  const [programs,setPrograms]=useState([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    let active=true;
    async function init(){
      try{
        const {data:{user},error:authError}=await supabase.auth.getUser();
        if(authError) throw authError;
        if(!user){window.location.href="/login.html";return;}
        const {data:student,error:studentError}=await supabase.from("students").select("is_tutorial_student,payment_status,phone,department,program,level").eq("user_id",user.id).maybeSingle();
        if(studentError) throw studentError;
        const isGoogleUser=user.app_metadata?.provider==="google";
        const isLogbookEnrollment=student?.is_tutorial_student===false&&source==="tutorial";
        if(!isGoogleUser&&!isLogbookEnrollment){
          if(!student)window.location.replace("/register.html?source=tutorial&resume=1");
          else window.location.replace("/student/logbook/shop.html");
          return;
        }
        if(student&&student.is_tutorial_student===false&&source!=="tutorial"){window.location.href="/student/logbook/shop.html";return;}
        if(student?.is_tutorial_student===true){
          if(student.phone&&student.department&&student.program&&student.level){
            window.location.href=["paid","monthly_active"].includes(student.payment_status)?"/student/dashboard.html":"/payment.html";return;
          }
        }
        const {data:rows,error:deptError}=await supabase.from("departments").select("id,name").order("name");
        if(deptError) throw deptError;
        if(!active)return;
        setDepartments(rows||[]);
        if(student?.phone)setPhone(student.phone);
      }catch(err){if(active)setError("Could not load your profile: "+err.message);}
      finally{if(active)setLoading(false);}
    }
    init();return()=>{active=false;};
  },[source]);

  useEffect(()=>{
    let active=true;setPrograms([]);setProgram("");
    if(!department)return;
    supabase.from("programs").select("id,name").eq("department_id",department).order("name").then(({data,error:loadError})=>{
      if(!active)return;
      if(loadError)setError("Could not load programs: "+loadError.message);
      else setPrograms(data||[]);
    });
    return()=>{active=false;};
  },[department]);

  async function submit(event){
    event.preventDefault();setError("");
    if(!phone.trim()||!department||!program||!level){setError("Please fill in all fields.");return;}
    setBusy(true);
    try{
      const {data:refreshedData,error:refreshError}=await supabase.auth.refreshSession();
      if(refreshError)throw new Error("Your sign-in session has expired. Please sign in again.");
      const accessToken=refreshedData?.session?.access_token;
      if(!accessToken)throw new Error("Your sign-in session has expired. Please sign in again.");
      const response=await fetch("/api/complete-student-profile",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+accessToken},body:JSON.stringify({phone:phone.trim(),department:departments.find(x=>x.id===department)?.name||"",program:programs.find(x=>x.id===program)?.name||"",level,enrollment_source:source==="tutorial"?"tutorial":"google"})});
      const result=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(result.error||"Profile could not be saved.");
      const {data:{user}}=await supabase.auth.getUser();
      const {data:savedStudent,error:savedError}=await supabase.from("students").select("payment_status").eq("user_id",user.id).maybeSingle();
      if(savedError)throw savedError;
      window.location.href=["paid","monthly_active"].includes(savedStudent?.payment_status)?"/student/dashboard.html":"/payment.html";
    }catch(err){setError("Failed to save profile: "+err.message);}
    finally{setBusy(false);}
  }

  return <div className="min-h-screen">
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 h-16 flex items-center px-4 md:px-8 shadow-sm"><div className="max-w-7xl w-full mx-auto flex justify-between items-center"><a href="/" className="text-2xl font-bold text-primary-500">Course<span className="font-light text-gray-600">Mate</span></a><div className="flex items-center gap-4"><a href="/login.html" className="text-sm text-gray-600 hover:text-primary-500 transition font-medium">Login</a><a href="/" className="text-sm text-gray-600 hover:text-primary-500 transition font-medium"><i className="fas fa-home" /> Home</a></div></div></nav>
    <div className="bg-gradient-to-b from-primary-50 to-white min-h-screen flex items-center justify-center px-4 pt-20 pb-10"><main className="bg-white max-w-md w-full rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
      <div className="text-center mb-8"><div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 text-primary-500 text-2xl"><i className="fas fa-user-edit" /></div><h2 className="text-2xl font-bold text-gray-900">Complete Your Profile</h2><p className="text-gray-600 mt-1 text-sm">Tell us a bit more about you to continue with tutorial enrollment.</p></div>
      {loading?<p className="text-center text-gray-500 py-5">Loading your profile...</p>:<form onSubmit={submit}>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="phone">Phone Number <span className="text-red-500">*</span></label><input id="phone" type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="080 123 4567" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow" required /></div>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="department">Department <span className="text-red-500">*</span></label><select id="department" value={department} onChange={e=>setDepartment(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow bg-white" required><option value="">Select Department</option>{departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="program">Program <span className="text-red-500">*</span></label><select id="program" value={program} onChange={e=>setProgram(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow bg-white" required><option value="">Select Program</option>{programs.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
        <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="level">Level <span className="text-red-500">*</span></label><select id="level" value={level} onChange={e=>setLevel(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow bg-white" required><option value="">Select Level</option>{["100L","200L","300L","400L","500L"].map(x=><option key={x} value={x}>{x.replace("L"," Level")}</option>)}</select></div>
        {error&&<p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}
        <button disabled={busy} type="submit" className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-60 font-semibold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2"><i className="fas fa-save" />{busy?"Saving...":"Save & Continue"}</button>
      </form>}
    </main></div>
  </div>;
}


function GoogleSuccessPage() {
  const [status,setStatus]=useState("Logging you in...");
  useEffect(()=>{
    let active=true;
    async function redirect(){
      try{
        const {data:{session},error}=await supabase.auth.getSession();
        if(error)throw error;
        if(!session){window.location.href="/login.html";return;}
        const user=session.user;
        const {data:admin,error:adminError}=await supabase.from("admins").select("role").eq("user_id",user.id).maybeSingle();
        if(adminError)throw adminError;
        if(admin){
          ["studentEmail","studentName","isTutorialStudent","isSeller","sellerCode","sellerName","sellerEmail"].forEach(key=>localStorage.removeItem(key));
          localStorage.setItem("adminEmail",user.email||"");
          localStorage.setItem("adminRole",admin.role||"admin");
          window.location.href=admin.role==="super_admin"?"/admin/super-settings.html":"/admin/dashboard.html";return;
        }
        const {data:seller,error:sellerError}=await supabase.from("sellers").select("seller_code,name").eq("user_id",user.id).maybeSingle();
        if(sellerError)throw sellerError;
        if(seller){
          ["studentEmail","studentName","isTutorialStudent","adminEmail","adminRole"].forEach(key=>localStorage.removeItem(key));
          localStorage.setItem("isSeller","true");localStorage.setItem("sellerCode",seller.seller_code);localStorage.setItem("sellerName",seller.name);localStorage.setItem("sellerEmail",user.email||"");
          window.location.href="/admin/seller-dashboard.html";return;
        }
        const {data:student,error:studentError}=await supabase.from("students").select("user_id,full_name,is_tutorial_student,payment_status,phone,department,program,level").eq("user_id",user.id).maybeSingle();
        if(studentError)throw studentError;
        ["adminEmail","adminRole","isSeller","sellerCode","sellerName","sellerEmail"].forEach(key=>localStorage.removeItem(key));
        if(!student){localStorage.removeItem("isTutorialStudent");localStorage.setItem("studentEmail",user.email||"");localStorage.setItem("studentName",user.user_metadata?.full_name||"");window.location.href="/complete-profile.html?source=tutorial";return;}
        localStorage.setItem("studentEmail",user.email||"");
        localStorage.setItem("studentName",student.full_name||user.user_metadata?.full_name||"");
        if(student.is_tutorial_student===false){localStorage.removeItem("isTutorialStudent");window.location.href="/student/logbook/shop.html";return;}
        localStorage.setItem("isTutorialStudent","true");
        if(!student.phone||!student.department||!student.program||!student.level){window.location.href="/complete-profile.html?source=tutorial";return;}
        if(["pending","expired"].includes(student.payment_status)){window.location.href="/payment.html";return;}
        window.location.href="/student/dashboard.html";
      }catch(error){console.error("Redirect error:",error);if(active){setStatus("We could not complete sign-in. Redirecting to login...");window.location.href="/login.html";}}
    }
    redirect();return()=>{active=false;};
  },[]);
  return <div className="min-h-screen flex items-center justify-center text-center p-4" style={{background:"#f9fafb"}}><div><div className="inline-block w-10 h-10 border-4 border-gray-200 border-t-primary-500 rounded-full animate-spin" /><p className="text-gray-600 mt-4">{status}</p></div></div>;
}

export default function AuthPages() {
  const path = window.location.pathname.toLowerCase();
  if (path.endsWith("/register.html")) return <RegisterPage />;
  if (path.endsWith("/forgot-password.html")) return <ForgotPasswordPage />;
  if (path.endsWith("/reset-password.html")) return <ResetPasswordPage />;
  if (path.endsWith("/complete-profile.html")) return <CompleteProfilePage />;
  if (path.endsWith("/google-success.html")) return <GoogleSuccessPage />;
  return <LoginPage />;
}
