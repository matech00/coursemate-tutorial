import { Link, Route, Routes } from "react-router-dom";

function MigrationHome() {
  return (
    <main className="cm-migration">
      <header className="cm-migration__nav">
        <a className="cm-migration__brand" href="/">Course<span>Mate</span></a>
        <nav aria-label="Main navigation">
          <a href="/#services">Services</a>
          <a href="/#about">About</a>
          <a href="/#programs">Programs</a>
          <a href="/#faq">FAQ</a>
          <Link to="/login.html">Login</Link>
          <Link className="cm-migration__button" to="/register.html">Get Started</Link>
        </nav>
      </header>
      <section className="cm-migration__hero">
        <div>
          <p className="cm-migration__eyebrow">YOUR UNDERGRADUATE SUCCESS PARTNER</p>
          <h1>Master Your <span>Undergraduate</span> Courses</h1>
          <p className="cm-migration__lead">Expert-led tutorial sessions and practical learning support to help you understand your courses and perform with confidence.</p>
          <div className="cm-migration__actions">
            <Link className="cm-migration__button" to="/register.html">Get Started</Link>
            <a className="cm-migration__secondary" href="/#services">Explore Services</a>
          </div>
        </div>
        <div className="cm-migration__visual" aria-label="CourseMate learning support preview">
          <div className="cm-migration__visual-card">
            <span className="cm-migration__visual-icon">CM</span>
            <strong>Learn with clarity.</strong>
            <span>Prepare with confidence.</span>
          </div>
        </div>
      </section>
      <p className="cm-migration__notice">React migration foundation preview — the existing production homepage remains unchanged.</p>
    </main>
  );
}

export default function App() {
  return <Routes><Route path="*" element={<MigrationHome />} /></Routes>;
}
