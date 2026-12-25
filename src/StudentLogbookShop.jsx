import { useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://mbniynyvcxzspjmzgovp.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJIUzI1NiIsInJlZiI6Im1ibml5bnl2Y3h6c3BqbXpnb3ZwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwMTY5MTksImV4cCI6MjEwMDU5MjkxOX0.cp3F1zyJg0BAqPD0iLDbW2YHOD6JLZWtkthHINMX0RA"
);
const CART_KEY = "logbookCart";

function readCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
  catch { return []; }
}

export default function StudentLogbookShop() {
  useEffect(() => {
    let active = true;
    const byId = (id) => document.getElementById(id);
    const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));
    const showToast = (message, type = "info") => {
      const container = byId("toastContainer");
      if (!container) return;
      const toast = document.createElement("div");
      toast.className = "toast " + type;
      const icons = { success: "fa-check-circle", error: "fa-exclamation-circle", warning: "fa-exclamation-triangle", info: "fa-info-circle" };
      const icon = document.createElement("i");
      icon.className = "fas " + (icons[type] || icons.info);
      icon.style.color = "var(--primary)";
      const text = document.createElement("span");
      text.style.flex = "1";
      text.textContent = message;
      const close = document.createElement("button");
      close.className = "toast-close";
      close.textContent = "×";
      close.addEventListener("click", () => toast.remove());
      toast.append(icon, text, close);
      container.appendChild(toast);
      window.setTimeout(() => toast.isConnected && toast.remove(), 3500);
    };
    const updateNavbarBadge = () => {
      const badge = byId("navCartBadge");
      if (!badge) return;
      const count = readCart().length;
      badge.textContent = count;
      badge.classList.toggle("hidden-badge", count === 0);
    };
    const updateCartUI = () => {
      const cart = readCart();
      const floating = byId("floatingCart");
      const floatingCount = byId("floatingCartCount");
      if (floating) floating.classList.toggle("visible", cart.length > 0);
      if (floatingCount) floatingCount.textContent = cart.length;
      updateNavbarBadge();
      document.querySelectorAll(".logbook-card").forEach((card) => {
        const button = card.querySelector(".btn-cart");
        if (!button) return;
        const inCart = cart.some((item) => item.code === card.dataset.code);
        button.classList.toggle("in-cart", inCart);
        button.innerHTML = inCart ? '<i class="fas fa-check"></i> In Cart' : '<i class="fas fa-cart-plus"></i> Add to Cart';
      });
    };
    const addToCart = (code, name, price) => {
      const cart = readCart();
      if (cart.some((item) => item.code === code)) {
        showToast("Already in cart", "info");
        return;
      }
      cart.push({ code, name, price });
      saveCart(cart);
      updateCartUI();
      showToast(name + " added to cart", "success");
    };
    const removeFromCart = (code) => {
      saveCart(readCart().filter((item) => item.code !== code));
      updateCartUI();
    };
    const renderNavbar = () => {
      const navLinks = byId("navLinks");
      if (!navLinks) return;
      const isTutorialStudent = localStorage.getItem("isTutorialStudent") === "true";
      const adminEmail = localStorage.getItem("adminEmail");
      const isMobile = window.innerWidth < 640;
      let markup = "";
      if (adminEmail) {
        markup += '<a href="/admin/dashboard.html"><i class="fas fa-tachometer-alt"></i> Admin</a>';
        markup += '<a href="/admin/print-orders.html"><i class="fas fa-print"></i> Print Queue</a>';
        markup += '<a href="#" data-shop-logout><i class="fas fa-sign-out-alt"></i> Logout</a>';
      } else if (isTutorialStudent) {
        markup += '<a href="../../student/dashboard.html"><i class="fas fa-tachometer-alt"></i> Dashboard</a>';
        markup += '<a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
        markup += '<a href="cart.html" class="cart-link"><i class="fas fa-shopping-cart"></i> Cart <span class="cart-badge hidden-badge" id="navCartBadge">0</span></a>';
        markup += '<a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a>';
        if (!isMobile) markup += '<a href="#" data-shop-logout><i class="fas fa-sign-out-alt"></i> Logout</a>';
      } else {
        markup += '<a href="../../index.html"><i class="fas fa-home"></i> Home</a>';
        markup += '<a href="shop.html"><i class="fas fa-book"></i> Shop</a>';
        markup += '<a href="cart.html" class="cart-link"><i class="fas fa-shopping-cart"></i> Cart <span class="cart-badge hidden-badge" id="navCartBadge">0</span></a>';
        markup += '<a href="my-orders.html"><i class="fas fa-list"></i> My Orders</a>';
        markup += '<a href="../../login.html"><i class="fas fa-sign-in-alt"></i> Login</a>';
        if (!isMobile) markup += '<a href="../../register.html"><i class="fas fa-user-plus"></i> Register</a>';
      }
      navLinks.innerHTML = markup;
    };
    const loadLogbooks = async () => {
      try {
        const { data, error } = await supabase.from("logbooks").select("*").order("code");
        if (error) throw error;
        if (!active) return;
        const loading = byId("loadingState");
        const grid = byId("logbookGrid");
        if (!data || data.length === 0) {
          loading.innerHTML = '<p style="color: var(--muted);">No logbooks available.</p>';
          return;
        }
        grid.innerHTML = data.map((book) => {
          const code = String(book.code || "");
          const name = String(book.name || "");
          const price = Number(book.price || 0);
          const description = book.description || "Official practical logbook. Order for 48-hour delivery or buy instantly for pickup.";
          const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
          return '<div class="logbook-card" data-code="' + escape(code) + '">' +
            '<div class="course-code">' + escape(code) + '</div>' +
            '<div class="course-name">' + escape(name) + '</div>' +
            '<p class="description">' + escape(description) + '</p>' +
            '<div class="price-row"><span class="price">₦' + price.toLocaleString() + '</span><span class="price-note">one-time</span></div>' +
            '<button type="button" class="btn btn-cart" data-cart-code="' + escape(code) + '"><i class="fas fa-cart-plus"></i> Add to Cart</button>' +
            '<button type="button" class="btn btn-instant" data-buy-code="' + escape(code) + '"><i class="fas fa-bolt"></i> Buy Instant</button>' +
          '</div>';
        }).join("");
        loading.classList.add("hidden");
        grid.classList.remove("hidden");
        updateCartUI();
        grid.querySelectorAll("[data-cart-code]").forEach((button) => button.addEventListener("click", () => {
          const book = data.find((item) => String(item.code) === button.dataset.cartCode);
          if (!book) return;
          if (button.classList.contains("in-cart")) {
            removeFromCart(String(book.code));
            showToast(book.name + " removed from cart", "warning");
          } else addToCart(String(book.code), book.name || "", Number(book.price || 0));
        }));
        grid.querySelectorAll("[data-buy-code]").forEach((button) => button.addEventListener("click", () => {
          const book = data.find((item) => String(item.code) === button.dataset.buyCode);
          if (!book) return;
          sessionStorage.setItem("selectedLogbook", JSON.stringify({ code: book.code, name: book.name, price: Number(book.price || 0) }));
          window.location.href = "quick-buy.html";
        }));
      } catch (error) {
        console.error("Load error:", error);
        if (active && byId("loadingState")) byId("loadingState").innerHTML = '<p style="color: #dc2626;">Failed to load logbooks.</p>';
      }
    };
    const logout = () => {
      ["studentEmail", "studentName", "isTutorialStudent", "adminEmail"].forEach((key) => localStorage.removeItem(key));
      sessionStorage.clear();
      window.location.href = "../../index.html";
    };
    const goToCart = () => { window.location.href = "cart.html"; };
    const handleResize = () => renderNavbar();
    const handleClick = (event) => {
      if (event.target.closest("[data-shop-logout]")) {
        event.preventDefault();
        logout();
      }
      if (event.target.closest("#floatingCart")) goToCart();
    };
    window.addEventListener("resize", handleResize);
    document.addEventListener("click", handleClick);
    renderNavbar();
    loadLogbooks();
    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("click", handleClick);
    };
  }, []);

  return (
    <div className="logbook-shop-page">
      <style>{String.raw`
        :root { --bg: #f9fafb; --card: #fff; --text: #111827; --border: #e5e7eb; --muted: #6b7280; --primary: #008751; --primary-light: #E8F5E9; --primary-dark: #006d3f; }
        * { box-sizing: border-box; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; margin: 0; padding: 0; min-height: 100vh; }
        .navbar { background: var(--card); border-bottom: 1px solid var(--border); padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
        .navbar .brand { font-size: 1.25rem; font-weight: 700; color: var(--primary); text-decoration: none; }
        .navbar .brand span { font-weight: 300; color: var(--text); }
        .navbar .nav-links { display: flex; gap: 1rem; flex-wrap: wrap; align-items: center; }
        .navbar a { color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500; display: inline-flex; align-items: center; gap: 0.4rem; position: relative; }
        .navbar a:hover { color: var(--primary); }

        /* Cart badge */
        .cart-link { position: relative; }
        .cart-badge {
            position: absolute;
            top: -8px;
            right: -10px;
            background: #dc2626;
            color: white;
            font-size: 0.65rem;
            font-weight: 700;
            min-width: 18px;
            height: 18px;
            border-radius: 999px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 5px;
        }
        .cart-badge.hidden-badge { display: none; }

        .container { max-width: 1100px; margin: 0 auto; padding: 2rem 1.5rem; }

        .page-header { text-align: center; margin-bottom: 2.5rem; }
        .page-header h1 { font-size: 1.9rem; font-weight: 700; margin: 0; }
        .page-header p { color: var(--muted); font-size: 0.95rem; margin-top: 0.4rem; }

        .logbook-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; }

        .logbook-card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.5rem;
            transition: all 0.25s ease;
            position: relative;
            display: flex;
            flex-direction: column;
        }
        .logbook-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 30px rgba(0,0,0,0.08);
            border-color: #A5D6A7;
        }
        .logbook-card .course-code { font-size: 1.6rem; font-weight: 700; color: var(--primary); letter-spacing: -0.02em; line-height: 1; margin-bottom: 0.5rem; }
        .logbook-card .course-name { font-size: 0.95rem; color: var(--text); font-weight: 500; margin-bottom: 0.4rem; line-height: 1.4; }
        .logbook-card .description { font-size: 0.8rem; color: var(--muted); margin-bottom: 1rem; line-height: 1.5; flex: 1; }
        .logbook-card .price-row { display: flex; align-items: baseline; gap: 0.5rem; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border); }
        .logbook-card .price { font-size: 1.4rem; font-weight: 700; color: var(--text); }
        .logbook-card .price-note { font-size: 0.75rem; color: var(--muted); }

        .logbook-card .btn {
            width: 100%; padding: 0.7rem; border: none; border-radius: 10px;
            font-weight: 600; cursor: pointer; display: flex; align-items: center;
            justify-content: center; gap: 0.5rem; font-size: 0.9rem;
            transition: background 0.2s; touch-action: manipulation;
            -webkit-tap-highlight-color: transparent; font-family: inherit;
            margin-bottom: 0.5rem;
        }
        .logbook-card .btn:last-child { margin-bottom: 0; }
        .logbook-card .btn-cart { background: transparent; color: var(--primary); border: 2px solid var(--primary); }
        .logbook-card .btn-cart:hover { background: var(--primary-light); }
        .logbook-card .btn-cart.in-cart { background: #22c55e; color: white; border-color: #22c55e; }
        .logbook-card .btn-instant { background: var(--primary); color: white; }
        .logbook-card .btn-instant:hover { background: var(--primary-dark); }
        .logbook-card .btn:active { transform: scale(0.98); }

        .logbook-card::before {
            content: ''; position: absolute; top: 0; left: 1.5rem; right: 1.5rem; height: 3px;
            background: var(--primary); border-radius: 0 0 3px 3px; opacity: 0; transition: opacity 0.25s;
        }
        .logbook-card:hover::before { opacity: 1; }

        /* Floating cart button */
        .floating-cart {
            position: fixed;
            bottom: 24px;
            right: 24px;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 999px;
            padding: 1rem 1.5rem;
            font-weight: 600;
            font-size: 0.95rem;
            box-shadow: 0 12px 30px rgba(0,135,81,0.3);
            cursor: pointer;
            display: none;
            align-items: center;
            gap: 0.6rem;
            z-index: 999;
            transition: transform 0.2s, box-shadow 0.2s;
            font-family: inherit;
        }
        .floating-cart:hover { transform: translateY(-2px); box-shadow: 0 16px 40px rgba(0,135,81,0.4); }
        .floating-cart.visible { display: flex; }
        .floating-cart .badge {
            background: white;
            color: var(--primary);
            border-radius: 999px;
            padding: 0.1rem 0.5rem;
            font-size: 0.8rem;
            font-weight: 700;
        }

        .loader { width: 30px; height: 30px; border: 3px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; max-width: 380px; width: 100%; }
        .toast { background: var(--card); border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; box-shadow: 0 8px 30px rgba(0,0,0,0.12); border-left: 4px solid var(--primary); display: flex; align-items: center; gap: 0.75rem; font-size: 0.9rem; animation: slideIn 0.3s ease; }
        .toast.success { border-left-color: #22c55e; }
        .toast.error { border-left-color: #dc2626; }
        .toast.warning { border-left-color: #f59e0b; }
        .toast .toast-close { background: none; border: none; color: #9ca3af; cursor: pointer; font-size: 1rem; margin-left: auto; }
        @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

        .hidden { display: none !important; }

        @media (max-width: 768px) {
            .navbar { padding: 0.75rem 1rem; flex-direction: column; align-items: flex-start; }
            .navbar .nav-links { width: 100%; gap: 0.75rem; font-size: 0.8rem; }
            .navbar .nav-links a { font-size: 0.8rem; }
            .container { padding: 1.25rem 1rem; }
            .page-header h1 { font-size: 1.5rem; }
            .page-header p { font-size: 0.85rem; }
            .logbook-grid { grid-template-columns: 1fr; }
            .logbook-card { padding: 1.25rem; }
        }
    `}</style>
      <div dangerouslySetInnerHTML={{ __html: `<nav class="navbar">
        <a href="../../index.html" class="brand">Course<span>Mate</span></a>
        <div class="nav-links" id="navLinks"></div>
    </nav>

    <div id="toastContainer" class="toast-container"></div>

    <div class="container">
        <div class="page-header">
            <h1>Practical Logbooks</h1>
            <p>Add items to cart and checkout together, or buy instantly for pickup.</p>
        </div>

        <div id="loadingState" style="text-align: center; padding: 3rem 0;">
            <div class="loader"></div>
            <p style="color: var(--muted); margin-top: 0.5rem;">Loading available logbooks...</p>
        </div>

        <div id="logbookGrid" class="logbook-grid hidden"></div>
    </div>

    <!-- Floating Cart Button -->
    <button id="floatingCart" class="floating-cart" onclick="goToCart()">
        <i class="fas fa-shopping-cart"></i>
        <span>View Cart</span>
        <span class="badge" id="floatingCartCount">0</span>
    </button>` }} />
    </div>
  );
}
