import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase.js";
import heroImage from "../hero.jpg";
import aboutImage from "../about.jpg";
import tutorialImage from "../tutorial.jpg";

function LandingHowItWorks() {
  return <section id="how-it-works" className="py-16 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-10 fade-up">
        <span className="inline-block px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium mb-4">How It Works</span>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Get Started in 3 Simple Steps</h2>
        <p className="text-lg text-gray-600">From your house to the classroom — all online.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="fade-up order-2 md:order-1"><img src={tutorialImage} alt="Student with study materials" loading="lazy" className="how-image" /></div>
        <div className="fade-up space-y-6 order-1 md:order-2">
          <div className="flex items-start gap-4"><div className="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div><div><h3 className="font-semibold text-gray-900 text-lg">Register Online</h3><p className="text-sm text-gray-500 mt-1">Create your account, choose your department, and enroll in the program.</p></div></div>
          <div className="flex items-start gap-4"><div className="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div><div><h3 className="font-semibold text-gray-900 text-lg">Complete Payment</h3><p className="text-sm text-gray-500 mt-1">Pay securely online — full program fee or monthly instalment.</p></div></div>
          <div className="flex items-start gap-4"><div className="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div><div><h3 className="font-semibold text-gray-900 text-lg">Attend & Track</h3><p className="text-sm text-gray-500 mt-1">Show up for classes, scan your QR code, and track your attendance in real-time.</p></div></div>
        </div>
      </div>
    </div>
  </section>;
}

function LandingAbout() {
  return <section id="about" className="py-16 bg-gray-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div className="fade-up"><img src={aboutImage} alt="Students studying together" loading="lazy" className="about-image" /></div>
        <div className="fade-up">
          <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">About Us</span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">What is CourseMate Tutorial?</h2>
          <p className="text-lg text-gray-600 leading-relaxed mb-6">CourseMate Tutorial is a <strong>physical tutorial program</strong> designed for undergraduate students who want to <strong>master their courses</strong> with structured, expert-led sessions that complement their university curriculum.</p>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5"><i className="fas fa-users text-sm" /></div>
              <div><h4 className="font-semibold text-gray-900">Expert Instructors</h4><p className="text-sm text-gray-500">Learn from tutors who know the curriculum inside out.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5"><i className="fas fa-calendar-alt text-sm" /></div>
              <div><h4 className="font-semibold text-gray-900">Structured Sessions</h4><p className="text-sm text-gray-500">Monday, Wednesday, Friday — consistent, focused learning.</p></div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5"><i className="fas fa-qrcode text-sm" /></div>
              <div><h4 className="font-semibold text-gray-900">Track Your Progress</h4><p className="text-sm text-gray-500">Real-time dashboard for attendance, payments, and performance.</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function LandingServices() {
  return <section id="services" className="py-16 bg-white">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12 fade-up">
        <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">Our Services</span>
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Two Ways We Help You Succeed</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">Whether you need expert guidance or practical materials, we've got you covered.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-primary-50 to-white border-2 border-primary-100 rounded-2xl p-8 hover-lift transition-all">
          <div className="w-14 h-14 bg-primary-500 text-white rounded-2xl flex items-center justify-center text-xl mb-5"><i className="fas fa-chalkboard-user" /></div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Tutorial Sessions</h3>
          <p className="text-gray-600 mb-5 leading-relaxed">Expert-led physical classes held every week. Structured, focused, and designed to help you master your courses.</p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> Monday, Wednesday, Friday</li>
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> Full payment or monthly plan</li>
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> QR attendance tracking</li>
          </ul>
          <a href="register.html?source=tutorial" className="inline-flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">Enroll Now <i className="fas fa-arrow-right text-sm" /></a>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-8 hover-lift transition-all">
          <div className="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-xl mb-5"><i className="fas fa-box-open" /></div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Practical Logbooks</h3>
          <p className="text-gray-600 mb-5 leading-relaxed">Order your NOUN practical logbook online. Prepared, printed, and ready for pickup within 48 hours.</p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> CIT104, IFT191, MTH101, BIO191, PHY191</li>
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> Ready within 48 hours</li>
            <li className="flex items-center gap-2 text-sm text-gray-600"><i className="fas fa-check text-primary-500" /> Pickup at our study centre</li>
          </ul>
          <a href="student/logbook/shop.html" className="inline-flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">Order Logbook <i className="fas fa-arrow-right text-sm" /></a>
        </div>
      </div>
    </div>
  </section>;
}


function LandingHero() {
  return (
    <section className="pt-24 pb-16 bg-gradient-to-b from-primary-50/70 to-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="fade-up">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-4">Master Your Courses with <span className="gradient-text">Expert-Led Tutorials</span></h1>
            <p className="text-lg text-gray-600 mb-6 max-w-lg leading-relaxed">Register online, attend expert-led physical sessions, track your attendance with QR codes, and monitor your academic progress in real time.</p>
            <div className="flex flex-wrap gap-4">
              <a href="register.html?source=tutorial" className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium transition-all shadow-sm hover:shadow-lg flex items-center gap-2"><i className="fas fa-rocket"></i> Enroll Now</a>
              <a href="student/logbook/shop.html" className="px-6 py-3 bg-white text-primary-500 border-2 border-primary-500 rounded-lg hover:bg-primary-50 font-medium transition-all flex items-center gap-2"><i className="fas fa-book"></i> Buy Logbook</a>
            </div>
            <div className="flex flex-wrap gap-4 mt-6">
              <span className="inline-flex items-center gap-1 text-sm text-gray-500"><i className="fas fa-shield-alt text-primary-500"></i> 100% Secure</span>
              <span className="inline-flex items-center gap-1 text-sm text-gray-500"><i className="fas fa-qrcode text-primary-500"></i> QR Attendance</span>
              <span className="inline-flex items-center gap-1 text-sm text-gray-500"><i className="fas fa-headset text-primary-500"></i> 24/7 Support</span>
            </div>
          </div>
          <div className="fade-up relative flex justify-center">
            <div className="hero-image-wrap w-full max-w-md">
              <img src={heroImage} alt="Student celebrating graduation" loading="eager" />
              <div className="hero-image-overlay">
                <div className="stat"><div className="value">90+</div><div className="label">Students</div></div>
                <div className="divider"></div>
                <div className="stat"><div className="value">95%</div><div className="label">Attendance</div></div>
              </div>
              <div className="floating-card floating-card-1">
                <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center"><i className="fas fa-users text-primary-500 text-sm"></i></div>
                <div><p className="text-xs text-gray-500">Students</p><p className="text-sm font-bold text-gray-900">90+</p></div>
              </div>
              <div className="floating-card floating-card-2">
                <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center"><i className="fas fa-check text-green-600 text-sm"></i></div>
                <div><p className="text-xs text-gray-500">Attendance</p><p className="text-sm font-bold text-gray-900">95%</p></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LandingStats() {
  return <section className="py-8 bg-white border-y border-gray-100">
    <div className="max-w-4xl mx-auto px-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-3xl font-bold text-primary-500">90+</p>
          <p className="text-sm text-gray-500">Students Enrolled</p>
        </div>
        <div className="text-center border-l border-r border-gray-200">
          <p className="text-3xl font-bold text-primary-500">95%</p>
          <p className="text-sm text-gray-500">Attendance Rate</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-primary-500">4.8</p>
          <p className="text-sm text-gray-500">Student Rating</p>
        </div>
      </div>
    </div>
  </section>;
}

function LandingNavigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(localStorage.getItem("studentEmail") || localStorage.getItem("adminEmail")));
  const [dashboardHref, setDashboardHref] = useState(localStorage.getItem("adminEmail") ? "/admin/dashboard.html" : "/student/dashboard.html");
  const [isAdmin, setIsAdmin] = useState(() => Boolean(localStorage.getItem("adminEmail")));
  useEffect(() => {
    const syncLoginState = () => setIsLoggedIn(Boolean(localStorage.getItem("studentEmail") || localStorage.getItem("adminEmail")));
    window.addEventListener("storage", syncLoginState);
    document.addEventListener("visibilitychange", syncLoginState);
    return () => {
      window.removeEventListener("storage", syncLoginState);
      document.removeEventListener("visibilitychange", syncLoginState);
    };
  }, []);
  useEffect(() => {
    let active = true;
    async function resolveAdminRoute() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        const { data: admin, error } = await supabase.from("admins").select("role").eq("user_id", user.id).maybeSingle();
        if (error) throw error;
        if (!active || !admin) return;
        localStorage.setItem("adminEmail", user.email || "");
        localStorage.setItem("adminRole", admin.role || "admin");
        setDashboardHref("/admin/dashboard.html");
        setIsAdmin(true);
        setIsLoggedIn(true);
      } catch (error) { console.error("Could not resolve administrator landing route:", error); }
    }
    resolveAdminRoute();
    return () => { active = false; };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("coursemate-admin-home", isAdmin);
    return () => document.body.classList.remove("coursemate-admin-home");
  }, [isAdmin]);
  const closeMenu = () => setMenuOpen(false);
  const links = [
    ["#services", "Services"],
    ["#about", "About"],
    ["#programs", "Programs"],
    ["#faq", "FAQ"],
    ["#feedback", "Contact"]
  ];

  return <>
    <style>{`body.coursemate-admin-home a[href*="student/logbook/shop.html"] { display: none !important; }`}</style>
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-200 h-16 flex items-center px-4 md:px-8">
      <div className="max-w-7xl w-full mx-auto flex justify-between items-center">
        <a href="/" className="text-2xl font-bold text-primary-500 flex items-center gap-2">
          <i className="fas fa-graduation-cap text-2xl" />
          Course<span className="font-light text-gray-600">Mate</span>
        </a>
        <div className="hidden md:flex items-center gap-6">
          {links.map(([href, label]) => <a key={href} href={href} className="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">{label}</a>)}
          <a href="student/logbook/shop.html" className="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors"><i className="fas fa-book" /> Logbook</a>
          <a href="login.html" className={`guest-only px-4 py-2 border border-gray-300 rounded-lg hover:border-primary-500 hover:text-primary-500 text-sm font-medium transition-all items-center ${isLoggedIn ? "hidden" : "inline-flex"}`}>Login</a>
          <a href="register.html?source=tutorial" className={`guest-only px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm font-medium transition-all shadow-sm hover:shadow-md items-center ${isLoggedIn ? "hidden" : "inline-flex"}`}>Get Started</a>
          <a href={dashboardHref} className={`logged-in-only px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm font-medium transition-all shadow-sm hover:shadow-md items-center ${isLoggedIn ? "inline-flex" : "hidden"}`}><i className="fas fa-tachometer-alt" /> Dashboard</a>
        </div>
        <button type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)} className="md:hidden text-gray-600 text-2xl hover:text-primary-500 transition">
          <i className={menuOpen ? "fas fa-times" : "fas fa-bars"} />
        </button>
      </div>
    </nav>
    <div id="mobileMenu" className={`md:hidden ${menuOpen ? "" : "hidden"} bg-white border-b border-gray-200 px-4 py-4 shadow-lg`}>
      <div className="flex flex-col gap-4">
        {links.map(([href, label]) => <a key={href} href={href} onClick={closeMenu} className="text-gray-600 hover:text-primary-500 text-sm font-medium">{label}</a>)}
        <a href="student/logbook/shop.html" onClick={closeMenu} className="text-gray-600 hover:text-primary-500 text-sm font-medium"><i className="fas fa-book" /> Logbook</a>
        <a href="login.html" onClick={closeMenu} className={`guest-only px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-center items-center justify-center ${isLoggedIn ? "hidden" : "flex"}`}>Login</a>
        <a href="register.html?source=tutorial" onClick={closeMenu} className={`guest-only px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium text-center items-center justify-center ${isLoggedIn ? "hidden" : "flex"}`}>Get Started</a>
        <a href={dashboardHref} onClick={closeMenu} className={`logged-in-only px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium text-center items-center justify-center ${isLoggedIn ? "flex" : "hidden"}`}><i className="fas fa-tachometer-alt" /> Dashboard</a>
      </div>
    </div>
  </>;
}

function useLandingAnimations() {
  useEffect(() => {
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add("visible"); });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }) : null;
    document.querySelectorAll(".fade-up").forEach(el => observer ? observer.observe(el) : el.classList.add("visible"));
    return () => observer?.disconnect();
  }, []);
}


function LandingLogbookPromo() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="logbook-promo fade-up">
          <div className="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full mb-4 tracking-wide">NEW</div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Practical Logbooks, Delivered to You</h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">Order your practical logbook online. Prepared, printed, and ready for pickup within 48 hours.</p>
          <a href="student/logbook/shop.html" className="inline-flex items-center gap-2 px-7 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition-all shadow-sm hover:shadow-md">
            Place an Order <i className="fas fa-arrow-right text-sm"></i>
          </a>
        </div>
      </div>
    </section>
  );
}

function LandingBenefits() {
  const benefits = [
    { icon: "fa-globe", title: "All Online Registration", description: "Sign up from anywhere — no physical paperwork required." },
    { icon: "fa-qrcode", title: "QR Code Attendance", description: "No manual registers — scan and go." },
    { icon: "fa-chart-simple", title: "Real-Time Dashboard", description: "Track attendance, payments, and progress anytime." },
    { icon: "fa-headset", title: "24/7 Support", description: "Get help whenever you need it." },
  ];
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 fade-up">
          <span className="inline-block px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-4">Why Students Love Us</span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Succeed</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {benefits.map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100 hover-lift">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0">
                <i className={`fas ${benefit.icon}`}></i>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">{benefit.title}</h4>
                <p className="text-sm text-gray-500">{benefit.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LandingTestimonials() {
  const testimonials = [
    { quote: "CourseMate helped me understand difficult topics I struggled with all semester. The QR attendance system is so convenient.", initials: "JD", name: "John Daniel", programme: "Computer Science, 300L" },
    { quote: "The monthly payment plan made it affordable. I love tracking my attendance and progress on the dashboard.", initials: "SM", name: "Gift Michael", programme: "Biology, 200L" },
  ];
  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 fade-up">
          <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">Testimonials</span>
          <h2 className="text-3xl font-bold text-gray-900">What Our Students Say</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial) => (
            <div key={testimonial.initials} className="bg-white rounded-xl p-6 border border-gray-100 hover-lift">
              <div className="flex text-primary-500 mb-2" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }, (_, index) => <i key={index} className="fas fa-star"></i>)}
              </div>
              <p className="text-gray-600">"{testimonial.quote}"</p>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">{testimonial.initials}</div>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-xs text-gray-500">{testimonial.programme}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


function LandingPrograms() {
  const programs = [
    { icon: "fa-laptop-code", name: "Computer Science" },
    { icon: "fa-network-wired", name: "Information Technology" },
    { icon: "fa-shield-alt", name: "Cyber Security" },
    { icon: "fa-dna", name: "Biology" },
    { icon: "fa-calculator", name: "Maths & CS" },
    { icon: "fa-atom", name: "Physics" },
    { icon: "fa-bullhorn", name: "Mass Communication" },
    { icon: "fa-landmark", name: "Political Science" },
  ];
  return (
    <section id="programs" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10 fade-up">
          <span className="inline-block px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium mb-4">Our Programs</span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Departments We Cover</h2>
          <p className="text-lg text-gray-600">We offer tutorial sessions for a wide range of undergraduate programs.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          {programs.map((program) => (
            <div key={program.name} className="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
              <i className={`fas ${program.icon} text-2xl text-primary-500 mb-2`}></i>
              <p className="font-medium text-gray-900 text-sm">{program.name}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-sm text-gray-500 mt-4">And more <a href="#feedback" className="text-primary-500 hover:underline">contact us</a> if your department isn't listed.</p>
      </div>
    </section>
  );
}


function LandingFaq() {
  const [openIndex, setOpenIndex] = useState(-1);
  const questions = [
    { question: "How much does the program cost?", answer: <>We offer flexible payment options: <strong>₦20,000</strong> for the full program or <strong>₦5,000/month</strong> for monthly instalments.</> },
    { question: "When are classes held?", answer: <>Classes are held <strong>Monday, Wednesday, and Friday</strong> — consistent, focused sessions every week.</> },
    { question: "What if I miss a session?", answer: <>No worries! You'll receive an email notification and can catch up with the session materials on your dashboard.</> },
    { question: "How do I track my attendance?", answer: <>You'll scan your QR code at each session. Your attendance is updated automatically on your dashboard in real-time.</> },
  ];
  return (
    <section id="faq" className="py-16 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 fade-up">
          <span className="inline-block px-4 py-2 bg-yellow-50 text-yellow-700 rounded-full text-sm font-medium mb-4">FAQ</span>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {questions.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item.question} className="bg-white rounded-lg border border-gray-200 p-4 hover-lift">
                <button type="button" className="faq-question flex justify-between items-center w-full text-left" aria-expanded={isOpen} onClick={() => setOpenIndex(isOpen ? -1 : index)}>
                  <h3 className="font-semibold text-gray-900">{item.question}</h3>
                  <i className={`fas fa-chevron-down text-gray-500 transition-transform ${isOpen ? "rotate-180" : ""}`}></i>
                </button>
                <div className={`faq-answer mt-2 text-gray-600 ${isOpen ? "open" : ""}`} hidden={!isOpen}>{item.answer}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


function LandingFeedback() {
  const [modal, setModal] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const supabaseUrl = "https://mbniynyvcxzspjmzgovp.supabase.co";
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const email = String(values.get("email") || "").trim();
    const subject = String(values.get("subject") || "").trim();
    const message = String(values.get("message") || "").trim();
    if (!name || !email || !subject || !message) return;
    setSubmitting(true);
    try {
      if (!anonKey) throw new Error("Feedback service configuration is missing.");
      const response = await fetch(supabaseUrl + "/rest/v1/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: anonKey, Authorization: "Bearer " + anonKey, Prefer: "return=minimal" },
        body: JSON.stringify({ full_name: name, email, subject, message, created_at: new Date().toISOString() })
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      try {
        await fetch("/api/send-email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "feedback", to: "coursematetutorial@gmail.com", full_name: name, email, subject, message }) });
      } catch (emailError) { console.warn("Email notification failed:", emailError); }
      form.reset();
      setModal("success");
    } catch (error) {
      console.error("Feedback error:", error);
      setModal("error");
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <>
      <section id="feedback" className="py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 fade-up">
            <span className="inline-block px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium mb-4">Contact Us</span>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Have Questions? We're Here to Help</h2>
            <p className="text-lg text-gray-600">Send us a message and we'll get back to you as soon as possible.</p>
          </div>
          <div className="bg-gray-50 rounded-2xl shadow-md p-8 border border-gray-100 hover-lift">
            <form onSubmit={handleSubmit}>
              <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="fbName">Full Name</label><input name="name" type="text" id="fbName" placeholder="John Doe" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required /></div>
              <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="fbEmail">Email Address</label><input name="email" type="email" id="fbEmail" placeholder="you@example.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required /></div>
              <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="fbSubject">Subject</label><input name="subject" type="text" id="fbSubject" placeholder="Brief title" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required /></div>
              <div className="mb-4"><label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="fbMessage">Message</label><textarea name="message" id="fbMessage" rows={4} placeholder="Tell us what's on your mind..." className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required /></div>
              <button type="submit" disabled={submitting} className="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2 disabled:opacity-60">
                <i className={submitting ? "fas fa-spinner fa-spin" : "fas fa-paper-plane"}></i> {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </section>
      {modal && <div className="modal-overlay active" role="dialog" aria-modal="true" aria-labelledby="feedbackModalTitle" onClick={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
        <div className="modal-box">
          <div className={`icon-circle ${modal === "success" ? "success" : "error"}`}><i className={modal === "success" ? "fas fa-check-circle" : "fas fa-exclamation-triangle"}></i></div>
          <h3 id="feedbackModalTitle" className="text-2xl font-bold text-gray-900 mb-2">{modal === "success" ? "Message Sent!" : "Something Went Wrong"}</h3>
          <p className="text-gray-600 mb-6">{modal === "success" ? "Your feedback has been received. We'll get back to you within 24 hours." : "Please try again later. If the issue persists, contact support."}</p>
          <button type="button" onClick={() => setModal(null)} className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium transition-all">Got it</button>
        </div>
      </div>}
    </>
  );
}

function LandingFooter() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="text-xl font-bold text-primary-500 flex items-center gap-1"><i className="fas fa-graduation-cap"></i> Course<span className="font-light text-white">Mate</span></div>
            <p className="text-gray-400 text-sm mt-2">Tutorial management for undergraduate students.</p>
            <div className="flex gap-4 mt-4">
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors" aria-label="X"><i className="fab fa-x-twitter"></i></a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors" aria-label="YouTube"><i className="fab fa-youtube"></i></a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors" aria-label="WhatsApp"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>
          <div><h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Quick Links</h4><ul className="space-y-2"><li><a href="#services" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Services</a></li><li><a href="#about" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">About Us</a></li><li><a href="#programs" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Programs</a></li><li><a href="#faq" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">FAQ</a></li><li><a href="#feedback" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Contact</a></li></ul></div>
          <div><h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Student</h4><ul className="space-y-2"><li><a href="login.html" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Login</a></li><li><a href="register.html" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Register</a></li><li><a href="/admin-redirect.html" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Dashboard</a></li><li><a href="student/logbook/shop.html" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Buy Logbook</a></li></ul></div>
          <div><h4 className="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Contact</h4><ul className="space-y-2 text-gray-400 text-sm"><li><i className="fas fa-envelope mr-2 w-5"></i><a href="mailto:coursematetutorial@gmail.com" className="hover:text-primary-400 transition-colors">coursematetutorial@gmail.com</a></li><li><i className="fas fa-phone mr-2 w-5"></i> <a href="tel:+23407013673960" className="hover:text-primary-400 transition-colors">+234 0701 367 3960</a></li><li><i className="fas fa-map-marker-alt mr-2 w-5"></i> 25, Owolabi Balogun St, Behind NOUN Back Gate Lagos, Nigeria.</li></ul></div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">&copy; 2026 CourseMate Tutorial. All rights reserved.</div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  useLandingAnimations();
  return <>
    <LandingNavigation />
    <LandingHero />
    <LandingStats />
    <LandingServices />
    <LandingAbout />
    <LandingHowItWorks />
    <LandingLogbookPromo />
    <LandingBenefits />
    <LandingTestimonials />
    <LandingPrograms />
    <LandingFaq />
    <LandingFeedback />
    <LandingFooter />
  </>;
}
