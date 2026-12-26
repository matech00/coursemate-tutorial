import { useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient("https://mbniynyvcxzspjmzgovp.supabase.co", import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA");

const pageMarkup = "\n\n    <!-- ===== SIDEBAR ===== -->\n    <div class=\"sidebar-overlay\" id=\"sidebarOverlay\" onclick=\"closeSidebar()\"></div>\n    <aside class=\"sidebar\" id=\"sidebar\">\n        <div class=\"brand\">Course<span>Mate</span></div>\n        <nav>\n            <a href=\"dashboard.html\"><i class=\"fas fa-home\"></i> Dashboard</a>\n            <a href=\"profile.html\"><i class=\"fas fa-user\"></i> Profile</a>\n            <a href=\"settings.html\" class=\"active\"><i class=\"fas fa-cog\"></i> Settings</a>\n            <a href=\"payments.html\"><i class=\"fas fa-credit-card\"></i> Payments</a>\n            <a href=\"attendance.html\"><i class=\"fas fa-clipboard-list\"></i> Attendance</a>\n            <a href=\"qr.html\"><i class=\"fas fa-qrcode\"></i> My QR Code</a>\n            <a href=\"id-card.html\"><i class=\"fas fa-id-card\"></i> ID Card</a>\n        </nav>\n        <button class=\"theme-toggle\" onclick=\"toggleTheme()\">\n            <i class=\"fas fa-moon\"></i> Dark Mode\n        </button>\n        <button class=\"logout-btn\" onclick=\"handleLogout()\"><i class=\"fas fa-sign-out-alt\"></i> Logout</button>\n    </aside>\n\n    <!-- ===== MAIN ===== -->\n    <div class=\"main-content\">\n        <div class=\"topbar\">\n            <div class=\"flex-center\">\n                <button class=\"menu-toggle\" onclick=\"toggleSidebar()\"><i class=\"fas fa-bars\"></i></button>\n                <h1 class=\"text-xl font-bold\" style=\"margin:0;\">Settings</h1>\n            </div>\n            <a href=\"dashboard.html\" class=\"text-sm text-muted\" style=\"text-decoration:none;\"><i class=\"fas fa-arrow-left\"></i> Dashboard</a>\n        </div>\n\n        <div class=\"settings-card\">\n            <h2>My Profile</h2>\n            <p class=\"subtitle\">View and manage your personal information</p>\n\n            <!-- Avatar -->\n            <div class=\"avatar-row\">\n                <div class=\"avatar-preview\" id=\"avatar-preview\">\n                    <img id=\"avatar-img\" src=\"\" alt=\"Avatar\" style=\"display:none;\" />\n                    <i id=\"avatar-icon\" class=\"fas fa-user-graduate\"></i>\n                </div>\n                <div class=\"avatar-actions\">\n                    <button class=\"upload-btn\" id=\"upload-btn\"><i class=\"fas fa-upload\"></i> Upload Photo</button>\n                    <input type=\"file\" id=\"avatar-input\" accept=\"image/*\" style=\"display:none;\" />\n                    <span class=\"file-info\">\n                        <span class=\"highlight\">Max 2MB</span> · Compressed to ~200KB · JPG/PNG\n                    </span>\n                    <span class=\"file-info\" id=\"upload-status\" style=\"display:none;\"></span>\n                </div>\n            </div>\n\n            <!-- Fields -->\n            <div class=\"field-group\" id=\"field-name\">\n                <label>Full Name</label>\n                <div class=\"value\" id=\"display-name\">—</div>\n                <input type=\"text\" id=\"input-name\" placeholder=\"Enter your full name\" />\n            </div>\n            <div class=\"field-group\">\n                <label>Student ID</label>\n                <div class=\"value\" id=\"display-student-id\">—</div>\n            </div>\n            <div class=\"field-group\" id=\"field-dept\">\n                <label>Department</label>\n                <div class=\"value\" id=\"display-dept\">—</div>\n                <select id=\"input-dept\"><option value=\"\">Select Department</option></select>\n            </div>\n            <div class=\"field-group\" id=\"field-program\">\n                <label>Program</label>\n                <div class=\"value\" id=\"display-program\">—</div>\n                <select id=\"input-program\"><option value=\"\">Select Program</option></select>\n            </div>\n            <div class=\"field-group\" id=\"field-level\">\n                <label>Level</label>\n                <div class=\"value\" id=\"display-level\">—</div>\n                <input type=\"text\" id=\"input-level\" placeholder=\"e.g. 200\" />\n            </div>\n            <div class=\"field-group\">\n                <label>Payment Status</label>\n                <div><span class=\"status-badge\" id=\"status-badge\">Pending</span></div>\n            </div>\n\n            <!-- Actions -->\n            <div class=\"actions-row\">\n                <button id=\"edit-btn\" class=\"btn btn-primary\"><i class=\"fas fa-edit\"></i> Edit Profile</button>\n                <button id=\"save-btn\" class=\"btn btn-success\" style=\"display:none;\"><i class=\"fas fa-save\"></i> Save</button>\n                <button id=\"cancel-btn\" class=\"btn btn-secondary\" style=\"display:none;\">Cancel</button>\n                <span class=\"spacer\"></span>\n                <button id=\"logout-btn\" class=\"btn btn-danger\"><i class=\"fas fa-sign-out-alt\"></i> Logout</button>\n            </div>\n        </div>\n    </div>\n\n    <!-- ===== MODAL ===== -->\n    <div class=\"modal-overlay\" id=\"modal\">\n        <div class=\"modal-box\">\n            <div class=\"modal-icon\" id=\"modal-icon\"><i class=\"fas fa-check-circle\"></i></div>\n            <div class=\"modal-title\" id=\"modal-title\">Success</div>\n            <div class=\"modal-message\" id=\"modal-message\">Your profile has been updated.</div>\n            <button class=\"modal-btn\" id=\"modal-btn\">OK</button>\n        </div>\n    </div>\n\n    ";
const pageStyles = "\n        /* ===== LIGHT & DARK THEME ===== */\n        :root {\n            --bg: #f9fafb;\n            --card: #ffffff;\n            --text: #111827;\n            --border: #e5e7eb;\n            --muted: #6b7280;\n            --shadow: 0 2px 8px rgba(0,0,0,0.02);\n            --hover-bg: #f3f4f6;\n            --input-bg: #ffffff;\n            --input-border: #d1d5db;\n            --primary: #008751;\n            --primary-light: #E8F5E9;\n            --primary-dark: #006d3f;\n        }\n        body.dark {\n            --bg: #0f172a;\n            --card: #1e293b;\n            --text: #f1f5f9;\n            --border: #334155;\n            --muted: #94a3b8;\n            --shadow: 0 2px 8px rgba(0,0,0,0.3);\n            --hover-bg: #2d3748;\n            --input-bg: #2d3748;\n            --input-border: #4a5568;\n        }\n        body {\n            background: var(--bg);\n            color: var(--text);\n            font-family: 'Inter', system-ui, -apple-system, sans-serif;\n            margin: 0;\n            padding: 0;\n            min-height: 100vh;\n            transition: background 0.3s, color 0.3s;\n        }\n        /* ===== SIDEBAR ===== */\n        .sidebar {\n            position: fixed;\n            top: 0;\n            left: 0;\n            width: 260px;\n            height: 100%;\n            background: var(--card);\n            border-right: 1px solid var(--border);\n            padding: 1.5rem;\n            overflow-y: auto;\n            z-index: 100;\n            transition: transform 0.3s ease, background 0.3s, border 0.3s;\n        }\n        .sidebar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); margin-bottom: 2rem; }\n        .sidebar .brand span { font-weight: 300; color: var(--text); }\n        .sidebar nav a {\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            color: var(--text);\n            text-decoration: none;\n            transition: background 0.2s, color 0.2s;\n            font-size: 0.95rem;\n        }\n        .sidebar nav a:hover { background: var(--primary-light); color: var(--primary); }\n        .sidebar nav a.active { background: var(--primary-light); color: var(--primary); font-weight: 600; }\n        .sidebar nav a i { width: 1.25rem; text-align: center; }\n        .sidebar .logout-btn, .sidebar .theme-toggle {\n            margin-top: 0.5rem;\n            width: 100%;\n            display: flex;\n            align-items: center;\n            gap: 0.75rem;\n            padding: 0.6rem 1rem;\n            border-radius: 10px;\n            background: none;\n            border: none;\n            cursor: pointer;\n            font-size: 0.95rem;\n            color: var(--text);\n            transition: background 0.2s;\n        }\n        .sidebar .logout-btn:hover { background: #fee2e2; color: #dc2626; }\n        .sidebar .theme-toggle:hover { background: var(--hover-bg); }\n        .sidebar-overlay {\n            position: fixed;\n            inset: 0;\n            background: rgba(0,0,0,0.3);\n            z-index: 99;\n            display: none;\n        }\n        .sidebar-overlay.active { display: block; }\n        /* ===== MAIN ===== */\n        .main-content {\n            margin-left: 260px;\n            padding: 1.5rem 2rem;\n            min-height: 100vh;\n            transition: background 0.3s;\n        }\n        .topbar {\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            margin-bottom: 1.5rem;\n            flex-wrap: wrap;\n            gap: 0.75rem;\n            padding-bottom: 0.75rem;\n            border-bottom: 2px solid var(--primary-light);\n        }\n        .topbar .menu-toggle {\n            display: none;\n            background: none;\n            border: none;\n            font-size: 1.5rem;\n            color: var(--text);\n            cursor: pointer;\n            padding: 0.25rem 0.5rem;\n        }\n        /* ===== SETTINGS CARD ===== */\n        .settings-card {\n            background: var(--card);\n            border: 1px solid var(--border);\n            border-radius: 16px;\n            padding: 1.75rem;\n            max-width: 700px;\n            margin: 0 auto;\n            box-shadow: var(--shadow);\n            transition: background 0.3s, border 0.3s;\n        }\n        .settings-card h2 {\n            font-size: 1.3rem;\n            font-weight: 700;\n            color: var(--text);\n            margin-bottom: 0.25rem;\n        }\n        .settings-card .subtitle {\n            font-size: 0.9rem;\n            color: var(--muted);\n            margin-bottom: 1.5rem;\n        }\n        .avatar-row {\n            display: flex;\n            align-items: center;\n            gap: 1.5rem;\n            flex-wrap: wrap;\n            margin-bottom: 1.5rem;\n            padding-bottom: 1.5rem;\n            border-bottom: 1px solid var(--border);\n        }\n        .avatar-preview {\n            width: 80px;\n            height: 80px;\n            border-radius: 50%;\n            border: 3px solid var(--primary);\n            background: var(--primary-light);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            overflow: hidden;\n            flex-shrink: 0;\n        }\n        .avatar-preview img { width: 100%; height: 100%; object-fit: cover; }\n        .avatar-preview i { font-size: 32px; color: var(--primary); }\n        .avatar-actions .upload-btn {\n            padding: 0.3rem 1rem;\n            border-radius: 8px;\n            border: 1px solid var(--border);\n            background: var(--input-bg);\n            cursor: pointer;\n            font-size: 0.85rem;\n            color: var(--text);\n            transition: background 0.2s;\n            display: inline-flex;\n            align-items: center;\n            gap: 0.4rem;\n        }\n        .avatar-actions .upload-btn:hover { background: var(--hover-bg); }\n        .avatar-actions .file-info { \n            font-size: 0.75rem; \n            color: var(--muted);\n            display: block;\n            margin-top: 0.25rem;\n        }\n        .avatar-actions .file-info .highlight {\n            color: var(--primary);\n            font-weight: 600;\n        }\n        .field-group { margin-bottom: 1.25rem; }\n        .field-group label {\n            display: block;\n            font-weight: 600;\n            font-size: 0.75rem;\n            text-transform: uppercase;\n            letter-spacing: 0.04em;\n            color: var(--muted);\n            margin-bottom: 0.2rem;\n        }\n        .field-group .value {\n            font-size: 1rem;\n            padding: 0.4rem 0;\n            border-bottom: 1px solid transparent;\n            color: var(--text);\n        }\n        .field-group .value.editable { border-bottom: 1px dashed var(--border); }\n        .field-group input, .field-group select {\n            width: 100%;\n            padding: 0.5rem 0.75rem;\n            border: 1px solid var(--input-border);\n            border-radius: 10px;\n            background: var(--input-bg);\n            color: var(--text);\n            font-size: 1rem;\n            display: none;\n            transition: border 0.2s, box-shadow 0.2s;\n        }\n        .field-group input:focus, .field-group select:focus {\n            outline: none;\n            border-color: var(--primary);\n            box-shadow: 0 0 0 3px rgba(0,135,81,0.15);\n        }\n        .field-group.edit-mode .value { display: none; }\n        .field-group.edit-mode input, .field-group.edit-mode select { display: block; }\n        .status-badge {\n            display: inline-block;\n            padding: 0.15rem 0.75rem;\n            border-radius: 999px;\n            font-size: 0.75rem;\n            font-weight: 600;\n        }\n        .badge-paid { background: #d1fae5; color: #065f46; }\n        .badge-monthly { background: #fef3c7; color: #92400e; }\n        .badge-expired { background: #fee2e2; color: #991b1b; }\n        .badge-pending { background: #f3f4f6; color: #6b7280; }\n        .btn {\n            padding: 0.4rem 1.2rem;\n            border: none;\n            border-radius: 8px;\n            font-weight: 600;\n            cursor: pointer;\n            transition: all 0.2s;\n            font-size: 0.9rem;\n            display: inline-flex;\n            align-items: center;\n            gap: 0.4rem;\n        }\n        .btn-primary { background: var(--primary); color: white; }\n        .btn-primary:hover { background: var(--primary-dark); }\n        .btn-secondary { background: var(--border); color: var(--text); }\n        .btn-secondary:hover { opacity: 0.8; }\n        .btn-danger { background: #dc2626; color: white; }\n        .btn-danger:hover { background: #b91c1c; }\n        .btn-success { background: #22c55e; color: white; }\n        .btn-success:hover { background: #16a34a; }\n        .actions-row {\n            display: flex;\n            gap: 0.75rem;\n            flex-wrap: wrap;\n            margin-top: 1.5rem;\n            padding-top: 1.5rem;\n            border-top: 1px solid var(--border);\n        }\n        .spacer { flex: 1; }\n        /* ===== MODAL ===== */\n        .modal-overlay {\n            position: fixed; inset: 0;\n            background: rgba(0,0,0,0.5);\n            display: none; align-items: center; justify-content: center;\n            z-index: 200; padding: 1rem;\n        }\n        .modal-overlay.active { display: flex; }\n        .modal-box {\n            background: var(--card);\n            border-radius: 16px;\n            max-width: 420px; width: 100%;\n            padding: 1.75rem; text-align: center;\n            box-shadow: 0 20px 60px rgba(0,0,0,0.25);\n        }\n        .modal-icon { font-size: 3rem; margin-bottom: 0.5rem; }\n        .modal-icon.success { color: #22c55e; }\n        .modal-icon.error { color: #ef4444; }\n        .modal-icon.warning { color: #eab308; }\n        .modal-title { font-size: 1.2rem; font-weight: 700; color: var(--text); }\n        .modal-message { color: var(--muted); font-size: 0.95rem; margin: 0.25rem 0 1.25rem; }\n        .modal-btn {\n            padding: 0.4rem 1.5rem;\n            border: none; border-radius: 8px;\n            background: var(--primary); color: white;\n            font-weight: 600; cursor: pointer;\n            transition: background 0.2s;\n        }\n        .modal-btn:hover { background: var(--primary-dark); }\n        /* ===== RESPONSIVE ===== */\n        @media (max-width: 768px) {\n            .sidebar { transform: translateX(-100%); width: 75%; max-width: 280px; }\n            .sidebar.open { transform: translateX(0); }\n            .main-content { margin-left: 0; padding: 1rem; }\n            .topbar .menu-toggle { display: block; }\n            .avatar-row { flex-direction: column; align-items: flex-start; }\n            .settings-card { padding: 1rem; }\n        }\n        @media (min-width: 769px) { .sidebar-overlay { display: none !important; } }\n        .text-primary { color: var(--primary); }\n        .text-muted { color: var(--muted); }\n        .hidden { display: none; }\n        .flex-center { display: flex; align-items: center; gap: 0.5rem; }\n        .gap-2 { gap: 0.5rem; }\n        .mt-2 { margin-top: 0.5rem; }\n        .mt-4 { margin-top: 1rem; }\n        .mb-4 { margin-bottom: 1rem; }\n        .font-bold { font-weight: 700; }\n        .text-xl { font-size: 1.25rem; }\n        .text-sm { font-size: 0.875rem; }\n        .text-xs { font-size: 0.75rem; }\n    ";

export default function StudentSettings() {
  useEffect(() => {
    let currentUser = null;
    let studentData = null;
    let departments = [];
    let programs = [];
    const el = id => document.getElementById(id);
    const modal = el("modal");
    const showModal = (icon, title, message, type="success") => {
      el("modal-icon").innerHTML = '<i class="fas '+icon+'"></i>';
      el("modal-icon").className = "modal-icon "+type;
      el("modal-title").textContent = title;
      el("modal-message").textContent = message;
      modal.classList.add("active");
      window.setTimeout(() => modal.classList.remove("active"), 4000);
    };
    const setAvatarPreview = url => {
      const img=el("avatar-img"), icon=el("avatar-icon");
      if(url){img.crossOrigin="anonymous";img.src=url+"?t="+Date.now();img.style.display="block";icon.style.display="none";img.onerror=()=>{img.style.display="none";icon.style.display="flex";};}
      else{img.style.display="none";icon.style.display="flex";}
    };
    const populatePrograms = () => {
      const deptId=el("input-dept").value, select=el("input-program");
      select.innerHTML='<option value="">Select Program</option>';
      programs.filter(p=>p.department_id===deptId).forEach(p=>{const option=document.createElement("option");option.value=p.id;option.textContent=p.name;select.appendChild(option);});
    };
    const setEditMode = enabled => {
      ["name","dept","program","level"].forEach(key=>el("field-"+key).classList.toggle("edit-mode",enabled));
      el("edit-btn").style.display=enabled?"none":"inline-flex";
      el("save-btn").style.display=enabled?"inline-flex":"none";
      el("cancel-btn").style.display=enabled?"inline-flex":"none";
    };
    const loadStudent = async () => {
      let user;
      const {data:{session}}=await supabase.auth.getSession();
      user=session?.user;
      if(!user){showModal("fa-exclamation-circle","Not Logged In","Please log in first.","error");window.setTimeout(()=>window.location.href="/login.html",2000);return;}
      currentUser=user;
      const {data,error}=await supabase.from("students").select("*").eq("user_id",user.id).maybeSingle();
      if(error)throw error;
      if(!data || data.is_tutorial_student !== true){
        window.location.href="/student/logbook/shop.html";
        return;
      }
      if(!["paid","monthly_active"].includes(data.payment_status)){
        window.location.href="/payment.html";
        return;
      }
      studentData=data;
      el("display-name").textContent=data.full_name||"—";
      el("display-student-id").textContent=data.student_id||"—";
      el("display-dept").textContent=data.department||"—";
      el("display-program").textContent=data.program||"—";
      el("display-level").textContent=data.level||"—";
      el("input-name").value=data.full_name||"";
      el("input-level").value=data.level||"";
      const dept=departments.find(d=>d.name===data.department);
      if(dept){el("input-dept").value=dept.id;populatePrograms();const prog=programs.find(p=>p.name===data.program&&p.department_id===dept.id);if(prog)el("input-program").value=prog.id;}
      const status=data.payment_status||"pending";
      const map={paid:["Fully Paid","badge-paid"],monthly_active:["Monthly Active","badge-monthly"],expired:["Expired","badge-expired"],pending:["Pending","badge-pending"]};
      const info=map[status]||map.pending;
      el("status-badge").textContent=info[0];el("status-badge").className="status-badge "+info[1];
      setAvatarPreview(data.avatar_url);setEditMode(false);
    };
    const load = async () => {
      try{
        const [deptResult,progResult]=await Promise.all([
          supabase.from("departments").select("id,name").order("name"),
          supabase.from("programs").select("id,department_id,name").order("name")
        ]);
        if(deptResult.error)throw deptResult.error;if(progResult.error)throw progResult.error;
        departments=deptResult.data||[];programs=progResult.data||[];
        departments.forEach(d=>{const o=document.createElement("option");o.value=d.id;o.textContent=d.name;el("input-dept").appendChild(o);});
        await loadStudent();
      }catch(error){console.error(error);showModal("fa-exclamation-triangle","Error","Could not load profile information.","error");}
    };
    const compressImage = file => new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.readAsDataURL(file);
      reader.onload=e=>{const img=new Image();img.src=e.target.result;img.onload=()=>{const canvas=document.createElement("canvas");let w=img.width,h=img.height;const max=400;if(w>h&&w>max){h=h/w*max;w=max;}else if(h>=w&&h>max){w=w/h*max;h=max;}canvas.width=Math.round(w);canvas.height=Math.round(h);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",.85));};img.onerror=reject;};reader.onerror=reject;
    });
    const dataUrlToFile = (url,name) => {const [meta,data]=url.split(",");const mime=meta.match(/:(.*?);/)[1];const raw=atob(data);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new File([bytes],name,{type:mime});};
    const on = (id,event,handler) => {el(id)?.addEventListener(event,handler);listeners.push([el(id),event,handler]);};
    const listeners=[];
    const closeModal=()=>modal.classList.remove("active");
    on("modal-btn","click",closeModal);
    on("modal","click",e=>{if(e.target===modal)closeModal();});
    on("edit-btn","click",()=>setEditMode(true));
    on("input-dept","change",populatePrograms);
    on("cancel-btn","click",()=>{
      if(!studentData)return;
      el("input-name").value=studentData.full_name||"";el("input-level").value=studentData.level||"";
      const dept=departments.find(d=>d.name===studentData.department);
      el("input-dept").value=dept?.id||"";populatePrograms();
      const prog=programs.find(p=>p.name===studentData.program&&p.department_id===dept?.id);
      el("input-program").value=prog?.id||"";setEditMode(false);
    });
    on("save-btn","click",async()=>{
      if(!currentUser||!studentData){showModal("fa-exclamation-circle","Error","No profile loaded.","error");return;}
      const dept=departments.find(d=>d.id===el("input-dept").value);
      const prog=programs.find(p=>p.id===el("input-program").value);
      const updates={full_name:el("input-name").value.trim(),department:dept?.name||studentData.department||"",program:prog?.name||studentData.program||"",level:el("input-level").value.trim()};
      try{const {error}=await supabase.from("students").update(updates).eq("user_id",currentUser.id);if(error)throw error;studentData={...studentData,...updates};el("display-name").textContent=updates.full_name||"—";el("display-dept").textContent=updates.department||"—";el("display-program").textContent=updates.program||"—";el("display-level").textContent=updates.level||"—";setEditMode(false);showModal("fa-check-circle","Success","Profile updated successfully!");}
      catch(error){showModal("fa-exclamation-triangle","Error","Update failed: "+error.message,"error");}
    });
    on("upload-btn","click",()=>el("avatar-input").click());
    on("avatar-input","change",async e=>{
      const file=e.target.files?.[0];if(!file)return;
      if(file.size>2*1024*1024){showModal("fa-exclamation-triangle","File Too Large","Image exceeds 2MB limit. Please compress it first.","error");e.target.value="";return;}
      if(!currentUser||!studentData){showModal("fa-exclamation-circle","Error","Please load your profile first.","error");e.target.value="";return;}
      const status=el("upload-status");status.style.display="block";status.textContent="Compressing image...";
      try{
        const compressed=await compressImage(file);const size=Math.round((compressed.length*3)/4/1024);
        const fileName="avatar_"+currentUser.id+"_"+Date.now()+".jpg";const compressedFile=dataUrlToFile(compressed,fileName);
        const {error:uploadError}=await supabase.storage.from("students").upload("avatars/"+fileName,compressedFile,{cacheControl:"3600",upsert:false});if(uploadError)throw uploadError;
        const {data:{publicUrl}}=supabase.storage.from("students").getPublicUrl("avatars/"+fileName);
        const {error:updateError}=await supabase.from("students").update({avatar_url:publicUrl}).eq("user_id",currentUser.id);if(updateError)throw updateError;
        studentData.avatar_url=publicUrl;setAvatarPreview(publicUrl);status.textContent="Uploaded successfully ("+size+"KB)";status.className="file-info text-success";showModal("fa-check-circle","Success","Profile photo uploaded! ("+size+"KB)");
      }catch(error){console.error(error);status.textContent="Upload failed: "+error.message;status.className="file-info text-danger";showModal("fa-exclamation-triangle","Upload Failed",error.message||"Something went wrong.","error");}
      e.target.value="";
    });
    const toggleSidebar=()=>{el("sidebar").classList.toggle("open");el("sidebarOverlay").classList.toggle("active");};
    const closeSidebar=()=>{el("sidebar").classList.remove("open");el("sidebarOverlay").classList.remove("active");};
    const loadTheme=()=>{const dark=localStorage.getItem("theme")==="dark";document.body.classList.toggle("dark",dark);const icon=document.querySelector(".theme-toggle i");if(icon)icon.className=dark?"fas fa-sun":"fas fa-moon";};
    const toggleTheme=()=>{const dark=document.body.classList.toggle("dark");localStorage.setItem("theme",dark?"dark":"light");const icon=document.querySelector(".theme-toggle i");if(icon)icon.className=dark?"fas fa-sun":"fas fa-moon";};
    const handleLogout=async()=>{try{await supabase.auth.signOut();}finally{window.location.href="/login.html";}};
    window.toggleSidebar=toggleSidebar;window.closeSidebar=closeSidebar;window.toggleTheme=toggleTheme;window.handleLogout=handleLogout;
    on("sidebarOverlay","click",closeSidebar);
    document.querySelector(".menu-toggle")?.addEventListener("click",toggleSidebar);
    document.querySelector(".theme-toggle")?.addEventListener("click",toggleTheme);
    on("logout-btn","click",handleLogout);
    document.querySelector(".logout-btn")?.addEventListener("click",handleLogout);
    const resize=()=>{if(window.innerWidth>768)closeSidebar();};window.addEventListener("resize",resize);
    loadTheme();load();
    return()=>{listeners.forEach(([node,event,fn])=>node?.removeEventListener(event,fn));window.removeEventListener("resize",resize);delete window.toggleSidebar;delete window.closeSidebar;delete window.toggleTheme;delete window.handleLogout;};
  },[]);
  return <><style>{pageStyles}</style><div dangerouslySetInnerHTML={{__html:pageMarkup}} /></>;
}
