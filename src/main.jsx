import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./tailwind.css";
import "../css/style.css";
import "./styles.css";

class AppStartupBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("CourseMate React startup/render error:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: "100vh", padding: "32px 20px", background: "#fff", color: "#111827", fontFamily: "Inter, system-ui, sans-serif" }}>
          <div style={{ maxWidth: "720px", margin: "48px auto", padding: "28px", border: "1px solid #fecaca", borderRadius: "14px", background: "#fff7f7" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "12px" }}>CourseMate could not load this page</h1>
            <p style={{ marginBottom: "16px", color: "#4b5563" }}>The React page encountered an error. The original production website has not been changed.</p>
            <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", padding: "14px", borderRadius: "8px", background: "#fff", border: "1px solid #fee2e2", fontSize: "13px" }}>{String(this.state.error?.message || this.state.error)}</pre>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  document.body.innerHTML = '<main style="padding:32px;font:16px system-ui;color:#111827"><h1>CourseMate could not start</h1><p>The page is missing its React root element.</p></main>';
} else {
  createRoot(rootElement).render(
    <React.StrictMode>
      <AppStartupBoundary>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AppStartupBoundary>
    </React.StrictMode>
  );
}
