import { useEffect } from "react";
import AuthPages from "./AuthPages.jsx";
import StudentDashboard from "./StudentDashboard.jsx";
import StudentProfile from "./StudentProfile.jsx";
import StudentAttendance from "./StudentAttendance.jsx";
import StudentSettings from "./StudentSettings.jsx";
import StudentPayments from "./StudentPayments.jsx";
import StudentQR from "./StudentQR.jsx";
import StudentIDCard from "./StudentIDCard.jsx";
import StudentLogbookShop from "./StudentLogbookShop.jsx";
import StudentLogbookCart from "./StudentLogbookCart.jsx";
import StudentLogbookCheckout from "./StudentLogbookCheckout.jsx";
import StudentLogbookConfirmation from "./StudentLogbookConfirmation.jsx";
import StudentLogbookMyOrders from "./StudentLogbookMyOrders.jsx";
import StudentLogbookQuickBuy from "./StudentLogbookQuickBuy.jsx";
import StudentLogbookReceipt from "./StudentLogbookReceipt.jsx";
import AdminRedirect from "./AdminRedirect.jsx";
import AdminAccessGuard from "./AdminAccessGuard.jsx";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminStudents from "./AdminStudents.jsx";
import AdminPayments from "./AdminPayments.jsx";
import AdminAttendance from "./AdminAttendance.jsx";
import AdminAnalytics from "./AdminAnalytics.jsx";
import AdminAnnouncements from "./AdminAnnouncements.jsx";
import AdminFlyer from "./AdminFlyer.jsx";
import AdminPrintOrders from "./AdminPrintOrders.jsx";
import AdminSellerDashboard from "./AdminSellerDashboard.jsx";
import AdminSuperSettings from "./AdminSuperSettings.jsx";
import PaymentPage from "./PaymentPage.jsx";

const originalHomepageMarkup = String.raw`<!-- ========== FEEDBACK MODAL ========== -->
    <div id="feedbackModal" class="modal-overlay">
        <div class="modal-box">
            <div class="icon-circle success" id="modalIcon"><i class="fas fa-check-circle"></i></div>
            <h3 id="feedbackModalTitle" class="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h3>
            <p id="feedbackModalMessage" class="text-gray-600 mb-6">Your feedback has been received. We'll get back to you within 24 hours.</p>
            <button onclick="closeFeedbackModal()" class="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium transition-all">Got it</button>
        </div>
    </div>

    <!-- ========== NAVBAR ========== -->
    <nav class="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-200 h-16 flex items-center px-4 md:px-8">
        <div class="max-w-7xl w-full mx-auto flex justify-between items-center">
            <a href="/" class="text-2xl font-bold text-primary-500 flex items-center gap-2">
                <i class="fas fa-graduation-cap text-2xl"></i>
                Course<span class="font-light text-gray-600">Mate</span>
            </a>

            <div class="hidden md:flex items-center gap-6">
                <a href="#services" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">Services</a>
                <a href="#about" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">About</a>
                <a href="#programs" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">Programs</a>
                <a href="#faq" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">FAQ</a>
                <a href="#feedback" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">Contact</a>
                <a href="student/logbook/shop.html" class="text-gray-600 hover:text-primary-500 text-sm font-medium transition-colors">
                    <i class="fas fa-book"></i> Logbook
                </a>
                <a href="login.html" class="guest-only px-4 py-2 border border-gray-300 rounded-lg hover:border-primary-500 hover:text-primary-500 text-sm font-medium transition-all items-center">Login</a>
                <a href="register.html?source=tutorial" class="guest-only px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm font-medium transition-all shadow-sm hover:shadow-md items-center">Get Started</a>
                <a href="student/dashboard.html" class="logged-in-only px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm font-medium transition-all shadow-sm hover:shadow-md items-center">
                    <i class="fas fa-tachometer-alt"></i> Dashboard
                </a>
            </div>

            <button id="mobileMenuToggle" class="md:hidden text-gray-600 text-2xl hover:text-primary-500 transition">
                <i class="fas fa-bars"></i>
            </button>
        </div>
    </nav>

    <!-- ========== MOBILE MENU ========== -->
    <div id="mobileMenu" class="md:hidden hidden bg-white border-b border-gray-200 px-4 py-4 shadow-lg">
        <div class="flex flex-col gap-4">
            <a href="#services" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">Services</a>
            <a href="#about" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">About</a>
            <a href="#programs" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">Programs</a>
            <a href="#faq" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">FAQ</a>
            <a href="#feedback" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">Contact</a>
            <a href="student/logbook/shop.html" class="text-gray-600 hover:text-primary-500 text-sm font-medium" onclick="closeMobileMenu()">
                <i class="fas fa-book"></i> Logbook
            </a>
            <a href="login.html" class="guest-only px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-center items-center justify-center" onclick="closeMobileMenu()">Login</a>
            <a href="register.html?source=tutorial" class="guest-only px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium text-center items-center justify-center" onclick="closeMobileMenu()">Get Started</a>
            <a href="student/dashboard.html" class="logged-in-only px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium text-center items-center justify-center" onclick="closeMobileMenu()">
                <i class="fas fa-tachometer-alt"></i> Dashboard
            </a>
        </div>
    </div>

    <!-- ========== HERO ========== -->
    <section class="pt-24 pb-16 bg-gradient-to-b from-primary-50/70 to-white overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid md:grid-cols-2 gap-12 items-center">
                <!-- LEFT: Text -->
                <div class="fade-up">
                    <h1 class="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-4">
                        Master Your Courses with <span class="gradient-text">Expert-Led Tutorials</span>
                    </h1>
                    <p class="text-lg text-gray-600 mb-6 max-w-lg leading-relaxed">
                        Register online, attend expert-led physical sessions, track your attendance with QR codes, and monitor your academic progress in real time.
                    </p>
                    <div class="flex flex-wrap gap-4">
                        <a href="register.html?source=tutorial" class="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium transition-all shadow-sm hover:shadow-lg flex items-center gap-2">
                            <i class="fas fa-rocket"></i> Enroll Now
                        </a>
                        <a href="student/logbook/shop.html" class="px-6 py-3 bg-white text-primary-500 border-2 border-primary-500 rounded-lg hover:bg-primary-50 font-medium transition-all flex items-center gap-2">
                            <i class="fas fa-book"></i> Buy Logbook
                        </a>
                    </div>
                    <div class="flex flex-wrap gap-4 mt-6">
                        <span class="inline-flex items-center gap-1 text-sm text-gray-500"><i class="fas fa-shield-alt text-primary-500"></i> 100% Secure</span>
                        <span class="inline-flex items-center gap-1 text-sm text-gray-500"><i class="fas fa-qrcode text-primary-500"></i> QR Attendance</span>
                        <span class="inline-flex items-center gap-1 text-sm text-gray-500"><i class="fas fa-headset text-primary-500"></i> 24/7 Support</span>
                    </div>
                </div>

                <!-- RIGHT: Hero Image -->
                <div class="fade-up relative flex justify-center">
                    <div class="hero-image-wrap w-full max-w-md">
                        <img src="hero.jpg" alt="Student celebrating graduation" loading="eager" />

                        <!-- Text overlay for mobile (hidden on desktop) -->
                        <div class="hero-image-overlay">
                            <div class="stat">
                                <div class="value">90+</div>
                                <div class="label">Students</div>
                            </div>
                            <div class="divider"></div>
                            <div class="stat">
                                <div class="value">95%</div>
                                <div class="label">Attendance</div>
                            </div>
                        </div>

                        <!-- Floating cards for desktop only -->
                        <div class="floating-card floating-card-1">
                            <div class="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-users text-primary-500 text-sm"></i>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">Students</p>
                                <p class="text-sm font-bold text-gray-900">90+</p>
                            </div>
                        </div>
                        <div class="floating-card floating-card-2">
                            <div class="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center">
                                <i class="fas fa-check text-green-600 text-sm"></i>
                            </div>
                            <div>
                                <p class="text-xs text-gray-500">Attendance</p>
                                <p class="text-sm font-bold text-gray-900">95%</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== STATS BAR ========== -->
    <section class="py-8 bg-white border-y border-gray-100">
        <div class="max-w-4xl mx-auto px-4">
            <div class="grid grid-cols-3 gap-4">
                <div class="text-center">
                    <p class="text-3xl font-bold text-primary-500">90+</p>
                    <p class="text-sm text-gray-500">Students Enrolled</p>
                </div>
                <div class="text-center border-l border-r border-gray-200">
                    <p class="text-3xl font-bold text-primary-500">95%</p>
                    <p class="text-sm text-gray-500">Attendance Rate</p>
                </div>
                <div class="text-center">
                    <p class="text-3xl font-bold text-primary-500">4.8</p>
                    <p class="text-sm text-gray-500">Student Rating</p>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== OUR SERVICES ========== -->
    <section id="services" class="py-16 bg-white">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 fade-up">
                <span class="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">Our Services</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Two Ways We Help You Succeed</h2>
                <p class="text-lg text-gray-600 max-w-2xl mx-auto">Whether you need expert guidance or practical materials, we've got you covered.</p>
            </div>

            <div class="grid md:grid-cols-2 gap-6">
                <!-- Service 1: Tutorial -->
                <div class="bg-gradient-to-br from-primary-50 to-white border-2 border-primary-100 rounded-2xl p-8 hover-lift transition-all">
                    <div class="w-14 h-14 bg-primary-500 text-white rounded-2xl flex items-center justify-center text-xl mb-5">
                        <i class="fas fa-chalkboard-user"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Tutorial Sessions</h3>
                    <p class="text-gray-600 mb-5 leading-relaxed">
                        Expert-led physical classes held every week. Structured, focused, and designed to help you master your courses.
                    </p>
                    <ul class="space-y-2 mb-6">
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> Monday, Wednesday, Friday</li>
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> Full payment or monthly plan</li>
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> QR attendance tracking</li>
                    </ul>
                    <a href="register.html?source=tutorial" class="inline-flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">
                        Enroll Now <i class="fas fa-arrow-right text-sm"></i>
                    </a>
                </div>

                <!-- Service 2: Logbook -->
                <div class="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-8 hover-lift transition-all">
                    <div class="w-14 h-14 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-xl mb-5">
                        <i class="fas fa-box-open"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-900 mb-3">Practical Logbooks</h3>
                    <p class="text-gray-600 mb-5 leading-relaxed">
                        Order your NOUN practical logbook online. Prepared, printed, and ready for pickup within 48 hours.
                    </p>
                    <ul class="space-y-2 mb-6">
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> CIT104, IFT191, MTH101, BIO191, PHY191</li>
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> Ready within 48 hours</li>
                        <li class="flex items-center gap-2 text-sm text-gray-600"><i class="fas fa-check text-primary-500"></i> Pickup at our study centre</li>
                    </ul>
                    <a href="student/logbook/shop.html" class="inline-flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">
                        Order Logbook <i class="fas fa-arrow-right text-sm"></i>
                    </a>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== ABOUT ========== -->
    <section id="about" class="py-16 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid md:grid-cols-2 gap-12 items-center">
                <div class="fade-up">
                    <img src="about.jpg" alt="Students studying together" loading="lazy" class="about-image" />
                </div>
                <div class="fade-up">
                    <span class="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">About Us</span>
                    <h2 class="text-3xl font-bold text-gray-900 mb-4">What is CourseMate Tutorial?</h2>
                    <p class="text-lg text-gray-600 leading-relaxed mb-6">
                        CourseMate Tutorial is a <strong>physical tutorial program</strong> designed for undergraduate students who want to <strong>master their courses</strong> with structured, expert-led sessions that complement their university curriculum.
                    </p>
                    <div class="space-y-4">
                        <div class="flex items-start gap-3">
                            <div class="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5">
                                <i class="fas fa-users text-sm"></i>
                            </div>
                            <div>
                                <h4 class="font-semibold text-gray-900">Expert Instructors</h4>
                                <p class="text-sm text-gray-500">Learn from tutors who know the curriculum inside out.</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <div class="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5">
                                <i class="fas fa-calendar-alt text-sm"></i>
                            </div>
                            <div>
                                <h4 class="font-semibold text-gray-900">Structured Sessions</h4>
                                <p class="text-sm text-gray-500">Monday, Wednesday, Friday — consistent, focused learning.</p>
                            </div>
                        </div>
                        <div class="flex items-start gap-3">
                            <div class="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0 mt-0.5">
                                <i class="fas fa-qrcode text-sm"></i>
                            </div>
                            <div>
                                <h4 class="font-semibold text-gray-900">Track Your Progress</h4>
                                <p class="text-sm text-gray-500">Real-time dashboard for attendance, payments, and performance.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== HOW IT WORKS ========== -->
    <section id="how-it-works" class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-10 fade-up">
                <span class="inline-block px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium mb-4">How It Works</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Get Started in 3 Simple Steps</h2>
                <p class="text-lg text-gray-600">From your house to the classroom — all online.</p>
            </div>

            <div class="grid md:grid-cols-2 gap-12 items-center">
                <div class="fade-up order-2 md:order-1">
                    <img src="tutorial.jpg" alt="Student with study materials" loading="lazy" class="how-image" />
                </div>
                <div class="fade-up space-y-6 order-1 md:order-2">
                    <div class="flex items-start gap-4">
                        <div class="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div>
                        <div>
                            <h3 class="font-semibold text-gray-900 text-lg">Register Online</h3>
                            <p class="text-sm text-gray-500 mt-1">Create your account, choose your department, and enroll in the program.</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div>
                        <div>
                            <h3 class="font-semibold text-gray-900 text-lg">Complete Payment</h3>
                            <p class="text-sm text-gray-500 mt-1">Pay securely online — full program fee or monthly instalment.</p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div>
                        <div>
                            <h3 class="font-semibold text-gray-900 text-lg">Attend & Track</h3>
                            <p class="text-sm text-gray-500 mt-1">Show up for classes, scan your QR code, and track your attendance in real-time.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== LOGBOOK PROMO (Redesigned) ========== -->
    <section class="py-16 bg-gray-50">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="logbook-promo fade-up">
                <div class="inline-block px-3 py-1 bg-primary-50 text-primary-700 text-xs font-semibold rounded-full mb-4 tracking-wide">
                    NEW
                </div>
                <h2 class="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                    Practical Logbooks, Delivered to You
                </h2>
                <p class="text-gray-600 mb-6 max-w-md mx-auto leading-relaxed">
                    Order your practical logbook online. Prepared, printed, and ready for pickup within 48 hours.
                </p>
                <a href="student/logbook/shop.html" class="inline-flex items-center gap-2 px-7 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition-all shadow-sm hover:shadow-md">
                    Place an Order
                    <i class="fas fa-arrow-right text-sm"></i>
                </a>
            </div>
        </div>
    </section>

    <!-- ========== WHY STUDENTS LOVE US ========== -->
    <section class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-10 fade-up">
                <span class="inline-block px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-4">Why Students Love Us</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Succeed</h2>
            </div>
            <div class="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                <div class="flex items-start gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100 hover-lift">
                    <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0">
                        <i class="fas fa-globe"></i>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-900">All Online Registration</h4>
                        <p class="text-sm text-gray-500">Sign up from anywhere — no physical paperwork required.</p>
                    </div>
                </div>
                <div class="flex items-start gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100 hover-lift">
                    <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0">
                        <i class="fas fa-qrcode"></i>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-900">QR Code Attendance</h4>
                        <p class="text-sm text-gray-500">No manual registers — scan and go.</p>
                    </div>
                </div>
                <div class="flex items-start gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100 hover-lift">
                    <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0">
                        <i class="fas fa-chart-simple"></i>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-900">Real-Time Dashboard</h4>
                        <p class="text-sm text-gray-500">Track attendance, payments, and progress anytime.</p>
                    </div>
                </div>
                <div class="flex items-start gap-4 bg-gray-50 rounded-xl p-4 border border-gray-100 hover-lift">
                    <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-500 flex-shrink-0">
                        <i class="fas fa-headset"></i>
                    </div>
                    <div>
                        <h4 class="font-semibold text-gray-900">24/7 Support</h4>
                        <p class="text-sm text-gray-500">Get help whenever you need it.</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== TESTIMONIALS ========== -->
    <section class="py-16 bg-gray-50">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-12 fade-up">
                <span class="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-4">Testimonials</span>
                <h2 class="text-3xl font-bold text-gray-900">What Our Students Say</h2>
            </div>
            <div class="grid md:grid-cols-2 gap-6">
                <div class="bg-white rounded-xl p-6 border border-gray-100 hover-lift">
                    <div class="flex text-primary-500 mb-2">
                        <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                    </div>
                    <p class="text-gray-600">"CourseMate helped me understand difficult topics I struggled with all semester. The QR attendance system is so convenient."</p>
                    <div class="flex items-center gap-3 mt-4">
                        <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">JD</div>
                        <div>
                            <p class="font-semibold text-gray-900">John Daniel</p>
                            <p class="text-xs text-gray-500">Computer Science, 300L</p>
                        </div>
                    </div>
                </div>
                <div class="bg-white rounded-xl p-6 border border-gray-100 hover-lift">
                    <div class="flex text-primary-500 mb-2">
                        <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                    </div>
                    <p class="text-gray-600">"The monthly payment plan made it affordable. I love tracking my attendance and progress on the dashboard."</p>
                    <div class="flex items-center gap-3 mt-4">
                        <div class="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold">SM</div>
                        <div>
                            <p class="font-semibold text-gray-900">Gift Michael</p>
                            <p class="text-xs text-gray-500">Biology, 200L</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== PROGRAMS ========== -->
    <section id="programs" class="py-16 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center max-w-3xl mx-auto mb-10 fade-up">
                <span class="inline-block px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium mb-4">Our Programs</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Departments We Cover</h2>
                <p class="text-lg text-gray-600">We offer tutorial sessions for a wide range of undergraduate programs.</p>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-laptop-code text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Computer Science</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-network-wired text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Information Technology</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-shield-alt text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Cyber Security</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-dna text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Biology</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-calculator text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Maths & CS</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-atom text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Physics</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-bullhorn text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Mass Communication</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-200 hover:shadow-md transition-all hover:border-primary-500/30 hover-lift">
                    <i class="fas fa-landmark text-2xl text-primary-500 mb-2"></i>
                    <p class="font-medium text-gray-900 text-sm">Political Science</p>
                </div>
            </div>
            <p class="text-center text-sm text-gray-500 mt-4">And more <a href="#feedback" class="text-primary-500 hover:underline">contact us</a> if your department isn't listed.</p>
        </div>
    </section>

    <!-- ========== FAQ ========== -->
    <section id="faq" class="py-16 bg-gray-50">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-10 fade-up">
                <span class="inline-block px-4 py-2 bg-yellow-50 text-yellow-700 rounded-full text-sm font-medium mb-4">FAQ</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            </div>
            <div class="space-y-4">
                <div class="bg-white rounded-lg border border-gray-200 p-4 hover-lift">
                    <div class="faq-question flex justify-between items-center" onclick="toggleFaq(this)">
                        <h3 class="font-semibold text-gray-900">How much does the program cost?</h3>
                        <i class="fas fa-chevron-down text-gray-500 transition-transform"></i>
                    </div>
                    <div class="faq-answer mt-2 text-gray-600">
                        We offer flexible payment options: <strong>&#8358;20,000</strong> for the full program or <strong>&#8358;5,000/month</strong> for monthly instalments.
                    </div>
                </div>
                <div class="bg-white rounded-lg border border-gray-200 p-4 hover-lift">
                    <div class="faq-question flex justify-between items-center" onclick="toggleFaq(this)">
                        <h3 class="font-semibold text-gray-900">When are classes held?</h3>
                        <i class="fas fa-chevron-down text-gray-500 transition-transform"></i>
                    </div>
                    <div class="faq-answer mt-2 text-gray-600">
                        Classes are held <strong>Monday, Wednesday, and Friday</strong> — consistent, focused sessions every week.
                    </div>
                </div>
                <div class="bg-white rounded-lg border border-gray-200 p-4 hover-lift">
                    <div class="faq-question flex justify-between items-center" onclick="toggleFaq(this)">
                        <h3 class="font-semibold text-gray-900">What if I miss a session?</h3>
                        <i class="fas fa-chevron-down text-gray-500 transition-transform"></i>
                    </div>
                    <div class="faq-answer mt-2 text-gray-600">
                        No worries! You'll receive an email notification and can catch up with the session materials on your dashboard.
                    </div>
                </div>
                <div class="bg-white rounded-lg border border-gray-200 p-4 hover-lift">
                    <div class="faq-question flex justify-between items-center" onclick="toggleFaq(this)">
                        <h3 class="font-semibold text-gray-900">How do I track my attendance?</h3>
                        <i class="fas fa-chevron-down text-gray-500 transition-transform"></i>
                    </div>
                    <div class="faq-answer mt-2 text-gray-600">
                        You'll scan your QR code at each session. Your attendance is updated automatically on your dashboard in real-time.
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ========== FEEDBACK ========== -->
    <section id="feedback" class="py-16 bg-white">
        <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-10 fade-up">
                <span class="inline-block px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium mb-4">Contact Us</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-4">Have Questions? We're Here to Help</h2>
                <p class="text-lg text-gray-600">Send us a message and we'll get back to you as soon as possible.</p>
            </div>
            <div class="bg-gray-50 rounded-2xl shadow-md p-8 border border-gray-100 hover-lift">
                <form id="feedbackForm" onsubmit="handleFeedback(event)">
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input type="text" id="fbName" placeholder="John Doe" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required />
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input type="email" id="fbEmail" placeholder="you@example.com" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required />
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                        <input type="text" id="fbSubject" placeholder="Brief title" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required />
                    </div>
                    <div class="mb-4">
                        <label class="block text-sm font-medium text-gray-700 mb-1">Message</label>
                        <textarea id="fbMessage" rows="4" placeholder="Tell us what's on your mind..." class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white" required></textarea>
                    </div>
                    <button type="submit" class="w-full py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-semibold transition-all shadow-sm hover:shadow-md flex items-center justify-center gap-2">
                        <i class="fas fa-paper-plane"></i> Send Message
                    </button>
                </form>
            </div>
        </div>
    </section>

    <!-- ========== FOOTER ========== -->
    <footer class="bg-gray-900 text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid md:grid-cols-4 gap-8">
                <div>
                    <div class="text-xl font-bold text-primary-500 flex items-center gap-1">
                        <i class="fas fa-graduation-cap"></i> Course<span class="font-light text-white">Mate</span>
                    </div>
                    <p class="text-gray-400 text-sm mt-2">Tutorial management for undergraduate students.</p>
                    <div class="flex gap-4 mt-4">
                        <a href="#" class="text-gray-400 hover:text-primary-400 transition-colors"><i class="fab fa-facebook-f"></i></a>
                        <a href="#" class="text-gray-400 hover:text-primary-400 transition-colors"><i class="fab fa-x-twitter"></i></a>
                        <a href="#" class="text-gray-400 hover:text-primary-400 transition-colors"><i class="fab fa-instagram"></i></a>
                        <a href="#" class="text-gray-400 hover:text-primary-400 transition-colors"><i class="fab fa-youtube"></i></a>
                        <a href="#" class="text-gray-400 hover:text-primary-400 transition-colors"><i class="fab fa-whatsapp"></i></a>
                    </div>
                </div>
                <div>
                    <h4 class="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Quick Links</h4>
                    <ul class="space-y-2">
                        <li><a href="#services" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Services</a></li>
                        <li><a href="#about" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">About Us</a></li>
                        <li><a href="#programs" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Programs</a></li>
                        <li><a href="#faq" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">FAQ</a></li>
                        <li><a href="#feedback" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Student</h4>
                    <ul class="space-y-2">
                        <li><a href="login.html" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Login</a></li>
                        <li><a href="register.html" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Register</a></li>
                        <li><a href="student/dashboard.html" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Dashboard</a></li>
                        <li><a href="student/logbook/shop.html" class="text-gray-400 hover:text-primary-400 text-sm transition-colors">Buy Logbook</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-sm font-semibold uppercase tracking-wider mb-4 text-gray-400">Contact</h4>
                    <ul class="space-y-2 text-gray-400 text-sm">
                        <li><i class="fas fa-envelope mr-2 w-5"></i><a href="mailto:coursematetutoria@gmail.com" class="hover:text-primary-400 transition-colors">coursematetutoria@gmail.com</a></li>
                        <li><i class="fas fa-phone mr-2 w-5"></i> <a href="tel:+23407013673960" class="hover:text-primary-400 transition-colors">+234 0701 367 3960</a></li>
                        <li><i class="fas fa-map-marker-alt mr-2 w-5"></i> 25, Owolabi Balogun St, Behind NOUN Back Gate Lagos, Nigeria.</li>
                    </ul>
                </div>
            </div>
            <div class="border-t border-gray-800 mt-8 pt-8 text-center text-gray-500 text-sm">
                &copy; 2026 CourseMate Tutorial. All rights reserved.
            </div>
        </div>
    </footer>

    <!-- ========== SCRIPTS ========== -->`;

function useOriginalHomepageBehaviour() {
  useEffect(() => {
    const SUPABASE_URL = "https://mbniynyvcxzspjmzgovp.supabase.co";
    const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA";
    if (window.supabase && SUPABASE_ANON_KEY) window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const updateNavbar = () => {
      const isLoggedIn = !!(localStorage.getItem("studentEmail") || localStorage.getItem("adminEmail"));
      document.querySelectorAll(".guest-only").forEach(el => { el.style.display = isLoggedIn ? "none" : "inline-flex"; });
      document.querySelectorAll(".logged-in-only").forEach(el => { el.style.display = isLoggedIn ? "inline-flex" : "none"; });
    };
    updateNavbar();
    const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add("visible"); });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }) : null;
    document.querySelectorAll(".fade-up").forEach(el => observer ? observer.observe(el) : el.classList.add("visible"));

    const menuButton = document.getElementById("mobileMenuToggle");
    const menu = document.getElementById("mobileMenu");
    const closeMenu = () => {
      menu?.classList.add("hidden");
      if (menuButton) menuButton.innerHTML = '<i class="fas fa-bars"></i>';
    };
    window.closeMobileMenu = closeMenu;
    const toggleMenu = () => {
      menu?.classList.toggle("hidden");
      if (menuButton && menu) menuButton.innerHTML = menu.classList.contains("hidden") ? '<i class="fas fa-bars"></i>' : '<i class="fas fa-times"></i>';
    };
    menuButton?.addEventListener("click", toggleMenu);

    window.toggleFaq = element => {
      const answer = element.nextElementSibling;
      const icon = element.querySelector(".fa-chevron-down");
      if (!answer) return;
      answer.classList.toggle("open");
      const open = answer.classList.contains("open");
      answer.style.maxHeight = open ? answer.scrollHeight + "px" : "0";
      if (icon) icon.style.transform = open ? "rotate(180deg)" : "rotate(0)";
    };
    const firstFaq = document.querySelector(".faq-question");
    if (firstFaq) window.toggleFaq(firstFaq);

    const openFeedbackModal = type => {
      const modal = document.getElementById("feedbackModal");
      const title = document.getElementById("feedbackModalTitle");
      const message = document.getElementById("feedbackModalMessage");
      const icon = document.getElementById("modalIcon");
      if (!modal || !title || !message || !icon) return;
      const success = type === "success";
      title.textContent = success ? "Message Sent!" : "Something Went Wrong";
      message.textContent = success ? "Your feedback has been received. We'll get back to you within 24 hours." : "Please try again later. If the issue persists, contact support.";
      icon.className = "icon-circle " + (success ? "success" : "error");
      icon.innerHTML = success ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-exclamation-triangle"></i>';
      modal.classList.add("active");
    };
    window.closeFeedbackModal = () => document.getElementById("feedbackModal")?.classList.remove("active");
    const closeBackdrop = event => {
      if (event.target === document.getElementById("feedbackModal")) window.closeFeedbackModal();
    };
    document.addEventListener("click", closeBackdrop);

    window.handleFeedback = async event => {
      event.preventDefault();
      const val = id => document.getElementById(id)?.value.trim() || "";
      const name = val("fbName"), email = val("fbEmail"), subject = val("fbSubject"), message = val("fbMessage");
      if (!name || !email || !subject || !message) { alert("Please fill in all fields."); return; }
      try {
        if (!SUPABASE_ANON_KEY) throw new Error("Feedback service configuration is missing.");
        const response = await fetch(SUPABASE_URL + "/rest/v1/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + SUPABASE_ANON_KEY, Prefer: "return=minimal" },
          body: JSON.stringify({ full_name: name, email, subject, message, created_at: new Date().toISOString() })
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        try {
          await fetch("/api/send-email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "feedback", to: "coursematetutorial@gmail.com", full_name: name, email, subject, message }) });
        } catch (emailError) { console.warn("Email notification failed:", emailError); }
        document.getElementById("feedbackForm")?.reset();
        openFeedbackModal("success");
      } catch (error) {
        console.error("Feedback error:", error);
        openFeedbackModal("error");
      }
    };

    return () => {
      observer?.disconnect();
      menuButton?.removeEventListener("click", toggleMenu);
      document.removeEventListener("click", closeBackdrop);
      delete window.toggleFaq; delete window.handleFeedback; delete window.closeFeedbackModal; delete window.closeMobileMenu;
    };
  }, []);
}

export default function App() {
  const path = window.location.pathname.toLowerCase();
  if (["/login.html", "/register.html", "/forgot-password.html", "/reset-password.html", "/complete-profile.html", "/google-success.html"].some(route => path.endsWith(route))) return <AuthPages />;
  if (path.endsWith("/student/dashboard.html")) return <StudentDashboard />;
  if (path.endsWith("/student/profile.html")) return <StudentProfile />;
  if (path.endsWith("/student/attendance.html")) return <StudentAttendance />;
  if (path.endsWith("/student/settings.html")) return <StudentSettings />;
  if (path.endsWith("/student/payments.html")) return <StudentPayments />;
  if (path.endsWith("/student/qr.html")) return <StudentQR />;
  if (path.endsWith("/student/id-card.html")) return <StudentIDCard />;
  if (path.endsWith("/student/logbook/shop.html")) return <StudentLogbookShop />;
  if (path.endsWith("/student/logbook/cart.html")) return <StudentLogbookCart />;
  if (path.endsWith("/student/logbook/checkout.html")) return <StudentLogbookCheckout />;
  if (path.endsWith("/student/logbook/confirmation.html")) return <StudentLogbookConfirmation />;
  if (path.endsWith("/student/logbook/my-orders.html")) return <StudentLogbookMyOrders />;
  if (path.endsWith("/student/logbook/quick-buy.html")) return <StudentLogbookQuickBuy />;
  if (path.endsWith("/student/logbook/receipt.html")) return <StudentLogbookReceipt />;
  if (path.endsWith("/admin-redirect.html")) return <AdminRedirect />;
  if (path.endsWith("/admin/dashboard.html")) return <AdminAccessGuard><AdminDashboard /></AdminAccessGuard>;
  if (path.endsWith("/admin/students.html")) return <AdminAccessGuard><AdminStudents /></AdminAccessGuard>;
  if (path.endsWith("/admin/payments.html")) return <AdminAccessGuard><AdminPayments /></AdminAccessGuard>;
  if (path.endsWith("/admin/attendance.html")) return <AdminAccessGuard><AdminAttendance /></AdminAccessGuard>;
  if (path.endsWith("/admin/analytics.html")) return <AdminAccessGuard><AdminAnalytics /></AdminAccessGuard>;
  if (path.endsWith("/admin/announcements.html")) return <AdminAccessGuard><AdminAnnouncements /></AdminAccessGuard>;
  if (path.endsWith("/admin/flyer.html")) return <AdminAccessGuard><AdminFlyer /></AdminAccessGuard>;
  if (path.endsWith("/admin/print-orders.html")) return <AdminAccessGuard requiredRole="super_admin"><AdminPrintOrders /></AdminAccessGuard>;
  if (path.endsWith("/admin/seller-dashboard.html")) return <AdminSellerDashboard />;
  if (path.endsWith("/admin/super-settings.html")) return <AdminAccessGuard requiredRole="super_admin"><AdminSuperSettings /></AdminAccessGuard>;
  if (path.endsWith("/payment.html")) return <PaymentPage />;
  if (path.endsWith("/admin/settings.html")) return <AdminAccessGuard><AdminSettings /></AdminAccessGuard>;
  useOriginalHomepageBehaviour();
  return <div dangerouslySetInnerHTML={{ __html: originalHomepageMarkup }} />;
}
