import { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";

const pageStyles="\n        /* ===== LIGHT & DARK THEME ===== */\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --input-bg: #ffffff;\n            --input-border: #d1d5db;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n            --input-bg: #2d3748;\n            --input-border: #4a5568;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, -apple-system, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n        /* ===== SIDEBAR ===== */\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: transform 0.3s ease, background 0.3s, border 0.3s;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            color: var(--text);\n            text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            background: none;\n            border: none;\n            cursor: pointer;\n            font-size: 0.95rem;\n            color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed;\n            inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n        /* ===== MAIN ===== */\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            margin-bottom: 1.5rem;\n            flex-wrap: wrap;\n            gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none;\n            border: none;\n            font-size: 1.5rem;\n            color: var(--text);\n            cursor: pointer;\n            padding: 0.25rem 0.5rem;\n        }\n        /* ===== SETTINGS CARD ===== */\n        .settings-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 16px;\n            padding: 1.75rem;\n            max-width: 700px;\n            margin: 0 auto;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s;\n        }\n        .settings-card h2 {\n            font-size: 1.3rem;\n            font-weight: 700;\n            color: var(--text);\n            margin-bottom: 0.25rem;\n        }\n        .settings-card .subtitle {\n            font-size: 0.9rem;\n            color: var(--muted);\n            margin-bottom: 1.5rem;\n        }\n        .avatar-row {\n            display: flex;\n            align-items: center;\n            gap: 1.5rem;\n            flex-wrap: wrap;\n            margin-bottom: 1.5rem;\n            padding-bottom: 1.5rem;\n            border-bottom: 1px solid var(--border);\n        }\n        .avatar-preview {\n            width: 80px;\n            height: 80px;\n            border-radius: 50%;\n            border: 3px solid var(--primary);\n            background: var(--primary-light);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            overflow: hidden;\n            flex-shrink: 0;\n        }\n        .avatar-preview img { width: 100%; height: 100%; object-fit: cover; }\n        .avatar-preview i { font-size: 32px; color: var(--primary); }\n        .avatar-actions .upload-btn {\n            padding: 0.3rem 1rem;\n            border-radius: 8px;\n            border: 1px solid var(--border);\n            background: var(--input-bg);\n            cursor: pointer;\n            font-size: 0.85rem;\n            color: var(--text);\n            transition: background 0.2s;\n            display: inline-flex;\n            align-items: center;\n            gap: 0.4rem;\n        }\n        .avatar-actions .upload-btn:hover { background: var(--hover-bg); }\n        .avatar-actions .file-info { \n            font-size: 0.75rem; \n            color: var(--muted);\n            display: block;\n            margin-top: 0.25rem;\n        }\n        .avatar-actions .file-info .highlight {\n            color: var(--primary);\n            font-weight: 600;\n        }\n        .field-group { margin-bottom: 1.25rem; }\n        .field-group label {\n            display: block;\n            font-weight: 600;\n            font-size: 0.75rem;\n            text-transform: uppercase;\n            letter-spacing: 0.04em;\n            color: var(--muted);\n            margin-bottom: 0.2rem;\n        }\n        .field-group .value {\n            font-size: 1rem;\n            padding: 0.4rem 0;\n            border-bottom: 1px solid transparent;\n            color: var(--text);\n        }\n        .field-group .value.editable { border-bottom: 1px dashed var(--border); }\n        .field-group input, .field-group select {\n            width: 100%;\n            padding: 0.5rem 0.75rem;\n            border: 1px solid var(--input-border);\n            border-radius: 10px;\n            background: var(--input-bg);\n            color: var(--text);\n            font-size: 1rem;\n            display: none;\n            transition: border 0.2s, box-shadow 0.2s;\n        }\n        .field-group input:focus, .field-group select:focus {\n            outline: none;\n            border-color: var(--primary);\n            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);\n        }\n        .field-group.edit-mode .value { display: none; }\n        .field-group.edit-mode input, .field-group.edit-mode select { display: block; }\n        .status-badge {\n            display: inline-block;\n            padding: 0.15rem 0.75rem;\n            border-radius: 999px;\n            font-size: 0.75rem;\n            font-weight: 600;\n        }\n        .badge-paid { background: #d1fae5; color: #065f46; }\n        .badge-monthly { background: #fef3c7; color: #92400e; }\n        .badge-expired { background: #fee2e2; color: #991b1b; }\n        .badge-pending { background: #f3f4f6; color: #6b7280; }\n        .btn {\n            padding: 0.4rem 1.2rem;\n            border: none;\n            border-radius: 8px;\n            font-weight: 600;\n            cursor: pointer;\n            transition: all 0.2s;\n            font-size: 0.9rem;\n            display: inline-flex;\n            align-items: center;\n            gap: 0.4rem;\n        }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-secondary { background: var(--border); color: var(--text); }\n        .btn-secondary:hover { opacity: 0.8; }\n        .btn-danger { background: #dc2626; color: white; }\n        .btn-danger:hover { background: #b91c1c; }\n        .btn-success { background: #22c55e; color: white; }\n        .btn-success:hover { background: #16a34a; }\n        .actions-row {\n            display: flex;\n            gap: 0.75rem;\n            flex-wrap: wrap;\n            margin-top: 1.5rem;\n            padding-top: 1.5rem;\n            border-top: 1px solid var(--border);\n        }\n        .spacer { flex: 1; }\n        /* ===== MODAL ===== */\n        .modal-overlay {\n            position: fixed; inset: 0;\n            background: rgba(0,0,0,0.5);\n            display: none; align-items: center; justify-content: center;\n            z-index: 200; padding: 1rem;\n        }\n        .modal-overlay.active { display: flex; }\n        .modal-box {\n            background: var(--card);\n            border-radius: 16px;\n            max-width: 420px; width: 100%;\n            padding: 1.75rem; text-align: center;\n            box-shadow: 0 20px 60px rgba(0,0,0,0.25);\n        }\n        .modal-icon { font-size: 3rem; margin-bottom: 0.5rem; }\n        .modal-icon.success { color: #22c55e; }\n        .modal-icon.error { color: #ef4444; }\n        .modal-icon.warning { color: #eab308; }\n        .modal-title { font-size: 1.2rem; font-weight: 700; color: var(--text); }\n        .modal-message { color: var(--muted); font-size: 0.95rem; margin: 0.25rem 0 1.25rem; }\n        .modal-btn {\n            padding: 0.4rem 1.5rem;\n            border: none; border-radius: 8px;\n            background: var(--primary); color: white;\n            font-weight: 600; cursor: pointer;\n            transition: background 0.2s;\n        }\n        .modal-btn:hover { background: var(--primary-dark); }\n        /* ===== RESPONSIVE ===== */\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .avatar-row { flex-direction: column; align-items: flex-start; }\n            .settings-card { padding: 1rem; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n        .text-primary { color: var(--primary); }\n        .text-muted { color: var(--muted); }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .gap-2 { gap: 0.5rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .mt-4 { margin-top: 1rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .font-bold { font-weight: 700; }\n        .text-xl { font-size: 1.25rem; }\n        .text-sm { font-size: 0.875rem; }\n        .text-xs { font-size: 0.75rem; }\n    ";
const links=[
 ["dashboard.html","fa-home","Dashboard"],["profile.html","fa-user","Profile"],
 ["settings.html","fa-cog","Settings"],["payments.html","fa-credit-card","Payments"],
 ["attendance.html","fa-clipboard-list","Attendance"],["qr.html","fa-qrcode","My QR Code"],
 ["id-card.html","fa-id-card","ID Card"]
];
const statuses={paid:["Fully Paid","badge-paid"],monthly_active:["Monthly Active","badge-monthly"],expired:["Expired","badge-expired"],pending:["Pending","badge-pending"]};

function compressImage(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error("Could not read the selected image."));
  reader.onload=event=>{
   const image=new Image();
   image.onerror=()=>reject(new Error("The selected image could not be opened."));
   image.onload=()=>{
    const canvas=document.createElement("canvas");let width=image.width,height=image.height;const max=400;
    if(width>height&&width>max){height=height/width*max;width=max;}
    else if(height>=width&&height>max){width=width/height*max;height=max;}
    canvas.width=Math.round(width);canvas.height=Math.round(height);
    const context=canvas.getContext("2d");
    if(!context){reject(new Error("Image compression is unavailable in this browser."));return;}
    context.drawImage(image,0,0,canvas.width,canvas.height);
    canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Could not compress the selected image.")),"image/jpeg",0.85);
   };
   image.src=event.target.result;
  };
  reader.readAsDataURL(file);
 });
}

export default function StudentSettings(){
 const [student,setStudent]=useState(null);
 const [departments,setDepartments]=useState([]);
 const [programs,setPrograms]=useState([]);
 const [form,setForm]=useState({full_name:"",departmentId:"",programId:"",level:""});
 const [editing,setEditing]=useState(false);
 const [loading,setLoading]=useState(true);
 const [saving,setSaving]=useState(false);
 const [uploading,setUploading]=useState(false);
 const [uploadStatus,setUploadStatus]=useState("");
 const [dark,setDark]=useState(false);
 const [sidebarOpen,setSidebarOpen]=useState(false);
 const [modal,setModal]=useState(null);
 const timer=useRef(null);
 const fileRef=useRef(null);
 useEffect(()=>{
  let active=true;const stored=localStorage.getItem("theme")==="dark";
  setDark(stored);document.body.classList.toggle("dark",stored);
  const resize=()=>{if(window.innerWidth>768)setSidebarOpen(false);};
  window.addEventListener("resize",resize);
  (async()=>{
   try{
    const [deptResult,programResult]=await Promise.all([
     supabase.from("departments").select("id,name").order("name"),
     supabase.from("programs").select("id,department_id,name").order("name")
    ]);
    if(deptResult.error)throw deptResult.error;if(programResult.error)throw programResult.error;
    const deptRows=deptResult.data||[],programRows=programResult.data||[];
    if(!active)return;setDepartments(deptRows);setPrograms(programRows);
    const {data:{session},error:sessionError}=await supabase.auth.getSession();
    if(sessionError)throw sessionError;
    const user=session&&session.user;
    if(!user){setModal({type:"error",title:"Not Logged In",message:"Please log in first."});timer.current=window.setTimeout(()=>{window.location.href="/login.html";},2000);return;}
    const {data,error}=await supabase.from("students").select("*").eq("user_id",user.id).maybeSingle();
    if(error)throw error;
    if(!data||data.is_tutorial_student!==true){window.location.href="/student/logbook/shop.html";return;}
    if(!data.phone||!data.department||!data.program||!data.level){
     const isGoogleUser=user.app_metadata?.provider==="google";
     window.location.replace(isGoogleUser?"/complete-profile.html?source=tutorial":"/register.html?source=tutorial&resume=1");
     return;
    }
    if(!["paid","monthly_active"].includes(data.payment_status)){window.location.href="/payment.html";return;}
    if(!active)return;setStudent(data);
    const dept=deptRows.find(item=>item.name===data.department);
    const program=programRows.find(item=>item.name===data.program&&item.department_id===dept?.id);
    setForm({full_name:data.full_name||"",departmentId:dept?.id||"",programId:program?.id||"",level:data.level||""});
   }catch(error){if(active)setModal({type:"error",title:"Error",message:error.message||"Could not load profile information."});}
   finally{if(active)setLoading(false);}
  })();
  return()=>{active=false;window.removeEventListener("resize",resize);if(timer.current)window.clearTimeout(timer.current);};
 },[]);
 const showModal=(type,title,message)=>{if(timer.current)window.clearTimeout(timer.current);setModal({type,title,message});timer.current=window.setTimeout(()=>setModal(null),4000);};
 const toggleTheme=()=>setDark(value=>{const next=!value;localStorage.setItem("theme",next?"dark":"light");document.body.classList.toggle("dark",next);return next;});
 const logout=async()=>{try{await supabase.auth.signOut();}finally{window.location.href="/login.html";}};
 const selectedDepartment=departments.find(item=>item.id===form.departmentId);
 const availablePrograms=programs.filter(item=>item.department_id===form.departmentId);
 const cancelEdit=()=>{
  if(!student)return;const dept=departments.find(item=>item.name===student.department);
  const program=programs.find(item=>item.name===student.program&&item.department_id===dept?.id);
  setForm({full_name:student.full_name||"",departmentId:dept?.id||"",programId:program?.id||"",level:student.level||""});setEditing(false);
 };
 const saveProfile=async()=>{
  if(!student){showModal("error","Error","No profile loaded.");return;}
  const program=programs.find(item=>item.id===form.programId&&item.department_id===form.departmentId);
  const updates={full_name:form.full_name.trim(),department:selectedDepartment?.name||student.department||"",program:program?.name||student.program||"",level:form.level.trim()};
  setSaving(true);
  try{
   const {error}=await supabase.from("students").update(updates).eq("user_id",student.user_id);
   if(error)throw error;setStudent(current=>({...current,...updates}));setEditing(false);showModal("success","Success","Profile updated successfully!");
  }catch(error){showModal("error","Error","Update failed: "+error.message);}
  finally{setSaving(false);}
 };
 const uploadAvatar=async event=>{
  const file=event.target.files&&event.target.files[0];if(!file)return;
  if(file.size>2*1024*1024){showModal("error","File Too Large","Image exceeds 2MB limit. Please compress it first.");event.target.value="";return;}
  if(!student||!student.user_id){showModal("error","Error","Please load your profile first.");event.target.value="";return;}
  if(!file.type.startsWith("image/")){showModal("error","Invalid File","Please select an image file.");event.target.value="";return;}
  setUploading(true);setUploadStatus("Compressing image...");
  try{
   const blob=await compressImage(file);const size=Math.round(blob.size/1024);
   const fileName="avatar_"+student.user_id+"_"+Date.now()+".jpg";
   const uploadFile=new File([blob],fileName,{type:"image/jpeg"});
   const {error:uploadError}=await supabase.storage.from("students").upload("avatars/"+fileName,uploadFile,{cacheControl:"3600",upsert:false});
   if(uploadError)throw uploadError;
   const {data}=supabase.storage.from("students").getPublicUrl("avatars/"+fileName);
   const publicUrl=data.publicUrl;
   const {error:updateError}=await supabase.from("students").update({avatar_url:publicUrl}).eq("user_id",student.user_id);
   if(updateError)throw updateError;
   setStudent(current=>({...current,avatar_url:publicUrl}));setUploadStatus("Uploaded successfully ("+size+"KB)");showModal("success","Success","Profile photo uploaded! ("+size+"KB)");
  }catch(error){setUploadStatus("Upload failed: "+error.message);showModal("error","Upload Failed",error.message||"Something went wrong.");}
  finally{setUploading(false);event.target.value="";}
 };
 const status=statuses[student&&student.payment_status]||statuses.pending;
 return <>
  <style>{pageStyles}</style>
  <div className={"sidebar-overlay "+(sidebarOpen?"active":"")} onClick={()=>setSidebarOpen(false)}/>
  <aside className={"sidebar "+(sidebarOpen?"open":"")}>
   <div className="brand">Course<span>Mate</span></div>
   <nav>{links.map(item=><a key={item[0]} href={item[0]} className={item[0]==="settings.html"?"active":""}><i className={"fas "+item[1]}/>{item[2]}</a>)}</nav>
   <button className="theme-toggle" onClick={toggleTheme}><i className={"fas "+(dark?"fa-sun":"fa-moon")}/>{dark?"Light Mode":"Dark Mode"}</button>
   <button className="logout-btn" onClick={logout}><i className="fas fa-sign-out-alt"/>Logout</button>
  </aside>
  <main className="main-content">
   <div className="topbar">
    <div className="flex-center"><button className="menu-toggle" onClick={()=>setSidebarOpen(v=>!v)}><i className="fas fa-bars"/></button><h1 className="text-xl font-bold" style={{margin:0}}>Settings</h1></div>
    <a href="dashboard.html" className="text-sm text-muted" style={{textDecoration:"none"}}><i className="fas fa-arrow-left"/> Dashboard</a>
   </div>
   <section className="settings-card">
    <h2>My Profile</h2><p className="subtitle">View and manage your personal information</p>
    {loading?<p className="text-muted">Loading profile...</p>:student&&<>
     <div className="avatar-row">
      <div className="avatar-preview">{student.avatar_url?<img src={student.avatar_url} alt="Avatar" onError={e=>{e.currentTarget.style.display="none";}}/>:<i className="fas fa-user-graduate"/>}</div>
      <div className="avatar-actions">
       <button className="upload-btn" onClick={()=>fileRef.current&&fileRef.current.click()} disabled={uploading}><i className="fas fa-upload"/>{uploading?"Uploading...":"Upload Photo"}</button>
       <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={uploadAvatar}/>
       <span className="file-info"><span className="highlight">Max 2MB</span> · Compressed to ~200KB · JPG/PNG</span>
       {uploadStatus&&<span className="file-info">{uploadStatus}</span>}
      </div>
     </div>
     <div className={"field-group "+(editing?"edit-mode":"")}><label>Full Name</label><div className="value">{student.full_name||"—"}</div>{editing&&<input value={form.full_name} onChange={e=>setForm(v=>({...v,full_name:e.target.value}))} placeholder="Enter your full name"/>}</div>
     <div className="field-group"><label>Student ID</label><div className="value">{student.student_id||"—"}</div></div>
     <div className={"field-group "+(editing?"edit-mode":"")}><label>Department</label><div className="value">{student.department||"—"}</div>{editing&&<select value={form.departmentId} onChange={e=>setForm(v=>({...v,departmentId:e.target.value,programId:""}))}><option value="">Select Department</option>{departments.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>}</div>
     <div className={"field-group "+(editing?"edit-mode":"")}><label>Program</label><div className="value">{student.program||"—"}</div>{editing&&<select value={form.programId} onChange={e=>setForm(v=>({...v,programId:e.target.value}))}><option value="">Select Program</option>{availablePrograms.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>}</div>
     <div className={"field-group "+(editing?"edit-mode":"")}><label>Level</label><div className="value">{student.level||"—"}</div>{editing&&<input value={form.level} onChange={e=>setForm(v=>({...v,level:e.target.value}))} placeholder="e.g. 200"/>}</div>
     <div className="field-group"><label>Payment Status</label><div><span className={"status-badge "+status[1]}>{status[0]}</span></div></div>
     <div className="actions-row">
      {!editing?<button className="btn btn-primary" onClick={()=>setEditing(true)}><i className="fas fa-edit"/> Edit Profile</button>:<>
       <button className="btn btn-success" onClick={saveProfile} disabled={saving}><i className="fas fa-save"/>{saving?"Saving...":"Save"}</button>
       <button className="btn btn-secondary" onClick={cancelEdit} disabled={saving}>Cancel</button>
      </>}
      <span className="spacer"/><button className="btn btn-danger" onClick={logout}><i className="fas fa-sign-out-alt"/> Logout</button>
     </div>
    </>}
   </section>
  </main>
  {modal&&<div className="modal-overlay active" onClick={e=>{if(e.target===e.currentTarget)setModal(null);}}>
   <div className="modal-box"><div className={"modal-icon "+modal.type}><i className={"fas "+(modal.type==="success"?"fa-check-circle":"fa-exclamation-triangle")}/></div>
    <div className="modal-title">{modal.title}</div><div className="modal-message">{modal.message}</div>
    <button className="modal-btn" onClick={()=>{if(timer.current)window.clearTimeout(timer.current);setModal(null);}}>OK</button>
   </div>
  </div>}
 </>;
}
