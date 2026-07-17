import React, { useState, useEffect, useRef, useCallback } from "react";
const ROASTS = [
  {
    id: "midnight-clove",
    name: "Midnight Clove",
    origin: "Sumatra, Aceh",
    notes: "Dark cocoa, clove, cedar smoke",
    curve: "Full City+ · 14 min",
  },
  {
    id: "amber-fig",
    name: "Amber Fig",
    origin: "Ethiopia, Yirgacheffe",
    notes: "Dried fig, bergamot, honey",
    curve: "City · 11 min",
  },
  {
    id: "rust-belt",
    name: "Rust Belt Blend",
    origin: "Colombia + Brazil",
    notes: "Brown sugar, walnut, orange peel",
    curve: "Full City · 12.5 min",
  },
  {
    id: "quiet-ash",
    name: "Quiet Ash",
    origin: "Guatemala, Huehuetenango",
    notes: "Graphite, plum, dark chocolate",
    curve: "Vienna · 15 min",
  },
];

// A small pool of "journal" entries used to simulate paginated / dynamically
// loaded content (component 2: dynamic content loading).
const JOURNAL_ALL = [
  { id: 1, title: "Why we stop roasting at first crack + 40s", tag: "Process" },
  { id: 2, title: "Tasting notes: the Yirgacheffe lot, week 3", tag: "Cupping" },
  { id: 3, title: "Sourcing trip: Huehuetenango, March", tag: "Origin" },
  { id: 4, title: "Reading a roast curve like a roaster does", tag: "Process" },
  { id: 5, title: "What 'development time ratio' actually means", tag: "Process" },
  { id: 6, title: "Meet the co-op behind Rust Belt Blend", tag: "Origin" },
];

// ---------------------------------------------------------------------------
// RoastCurve — the signature animated SVG motif
// Draws a temperature-vs-time roast curve using stroke-dash animation.
// Reused (smaller, static) as a section divider elsewhere.
// ---------------------------------------------------------------------------
function RoastCurve({ animate = true, className = "" }) {
  const pathRef = useRef(null);

  useEffect(() => {
    if (!animate || !pathRef.current) return;
    const path = pathRef.current;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    // Trigger the draw-on animation on mount
    requestAnimationFrame(() => {
      path.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.2,.7,.2,1)";
      path.style.strokeDashoffset = "0";
    });
  }, [animate]);

  return (
    <svg
      className={className}
      viewBox="0 0 480 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        ref={pathRef}
        d="M4 140 C 60 138, 90 120, 120 96 C 160 64, 170 40, 220 30 C 270 20, 300 44, 340 52 C 390 62, 420 40, 476 18"
        stroke="#C9A227"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* first-crack marker */}
      <circle cx="220" cy="30" r="5" fill="#B5502F" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// NavBar — responsive navigation (requirement 1)
// Collapses into a hamburger + slide-down panel under 768px.
// ---------------------------------------------------------------------------
function NavBar() {
  const [open, setOpen] = useState(false);
  const links = ["Roasts", "Journal", "Wholesale", "Contact"];

  return (
    <header className="site-header">
      <div className="nav-inner">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <RoastCurve animate={false} className="brand-mark" />
          <span>Ember &amp; Thistle</span>
        </a>

        {/* Desktop links */}
        <nav className="nav-links" aria-label="Primary">
          {links.map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`}>
              {l}
            </a>
          ))}
        </nav>

        {/* Mobile toggle */}
        <button
          className="nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`bar ${open ? "bar-open" : ""}`} />
          <span className={`bar ${open ? "bar-open" : ""}`} />
          <span className={`bar ${open ? "bar-open" : ""}`} />
        </button>
      </div>

      {/* Mobile panel */}
      <div className={`nav-mobile ${open ? "nav-mobile-open" : ""}`}>
        {links.map((l) => (
          <a key={l} href={`#${l.toLowerCase()}`} onClick={() => setOpen(false)}>
            {l}
          </a>
        ))}
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Hero — headline + animated signature curve (requirement 2: animation)
// ---------------------------------------------------------------------------
function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Small-batch, drum-roasted</p>
        <h1>
          We roast to the <span className="ital">second</span>, not the batch.
        </h1>
        <p className="hero-sub">
          Six bags a week, logged temperature curves for every roast, and a
          journal that shows our work instead of hiding it.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#roasts">
            See this week's roasts
          </a>
          <a className="btn btn-ghost" href="#contact">
            Ask us anything
          </a>
        </div>
      </div>
      <div className="hero-visual">
        <RoastCurve className="hero-curve" />
        <p className="curve-caption">Full City+ curve · logged this morning, 6:12am</p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// RoastSlider — interactive carousel (requirement 2: sliders)
// Manual arrows + dot nav + swipe-friendly transform transition.
// ---------------------------------------------------------------------------
function RoastSlider() {
  const [index, setIndex] = useState(0);
  const count = ROASTS.length;

  const go = useCallback((dir) => {
    setIndex((i) => (i + dir + count) % count);
  }, [count]);

  // Simple autoplay, paused on hover/focus for accessibility
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), 5000);
    return () => clearInterval(t);
  }, [paused, go]);

  return (
    <section id="roasts" className="slider-section">
      <div className="section-head">
        <h2>This week's roasts</h2>
        <RoastCurve animate={false} className="divider-curve" />
      </div>

      <div
        className="slider"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <button className="slider-arrow left" aria-label="Previous roast" onClick={() => go(-1)}>
          ‹
        </button>

        <div className="slider-track-wrap">
          <div
            className="slider-track"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {ROASTS.map((r) => (
              <article className="roast-card" key={r.id}>
                <p className="roast-origin">{r.origin}</p>
                <h3>{r.name}</h3>
                <p className="roast-notes">{r.notes}</p>
                <p className="roast-curve-label">{r.curve}</p>
              </article>
            ))}
          </div>
        </div>

        <button className="slider-arrow right" aria-label="Next roast" onClick={() => go(1)}>
          ›
        </button>
      </div>

      <div className="slider-dots" role="tablist" aria-label="Choose roast">
        {ROASTS.map((r, i) => (
          <button
            key={r.id}
            role="tab"
            aria-selected={i === index}
            aria-label={r.name}
            className={`dot ${i === index ? "dot-active" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Journal — dynamic content loading (requirement 2)
// Simulates an API call with a short delay + loading state.
// ---------------------------------------------------------------------------
function Journal() {
  const PAGE_SIZE = 3;
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    // Simulated network latency — swap for a real fetch() in production
    setTimeout(() => {
      setVisibleCount((c) => Math.min(c + PAGE_SIZE, JOURNAL_ALL.length));
      setLoading(false);
    }, 700);
  };

  const items = JOURNAL_ALL.slice(0, visibleCount);
  const hasMore = visibleCount < JOURNAL_ALL.length;

  return (
    <section id="journal" className="journal-section">
      <div className="section-head">
        <h2>From the roast log</h2>
        <RoastCurve animate={false} className="divider-curve" />
      </div>

      <ul className="journal-list">
        {items.map((entry, i) => (
          <li
            className="journal-item"
            key={entry.id}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="journal-tag">{entry.tag}</span>
            <span className="journal-title">{entry.title}</span>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button className="btn btn-ghost" onClick={loadMore} disabled={loading}>
          {loading ? "Loading…" : "Load more entries"}
        </button>
      )}
      {!hasMore && (
        <p className="journal-end">That's everything from the log so far.</p>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// ContactForm — client-side validation (requirement 3)
// Validates on blur + on submit; shows inline errors; no libraries needed.
// ---------------------------------------------------------------------------
function validate(values) {
  const errors = {};
  if (!values.name.trim()) {
    errors.name = "Tell us your name.";
  } else if (values.name.trim().length < 2) {
    errors.name = "That name looks too short.";
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim()) {
    errors.email = "We need an email to reply to.";
  } else if (!emailRe.test(values.email.trim())) {
    errors.email = "That email address doesn't look right.";
  }

  if (!values.message.trim()) {
    errors.message = "Add a message so we know how to help.";
  } else if (values.message.trim().length < 10) {
    errors.message = "A few more words would help us understand.";
  }

  return errors;
}

function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (touched[field]) {
      setErrors(validate(next));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const foundErrors = validate(values);
    setErrors(foundErrors);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(foundErrors).length === 0) {
      setSubmitted(true);
      // In production: send `values` to your API endpoint here.
    }
  };

  if (submitted) {
    return (
      <section id="contact" className="contact-section">
        <div className="section-head">
          <h2>Ask us anything</h2>
          <RoastCurve animate={false} className="divider-curve" />
        </div>
        <p className="form-success">
          Got it, {values.name.split(" ")[0]} — we'll write back within a day or two.
        </p>
      </section>
    );
  }

  return (
    <section id="contact" className="contact-section">
      <div className="section-head">
        <h2>Ask us anything</h2>
        <RoastCurve animate={false} className="divider-curve" />
      </div>

      <form className="contact-form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={values.name}
            onChange={handleChange("name")}
            onBlur={handleBlur("name")}
            aria-invalid={!!errors.name}
            aria-describedby="name-error"
          />
          {touched.name && errors.name && (
            <span className="field-error" id="name-error">{errors.name}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={values.email}
            onChange={handleChange("email")}
            onBlur={handleBlur("email")}
            aria-invalid={!!errors.email}
            aria-describedby="email-error"
          />
          {touched.email && errors.email && (
            <span className="field-error" id="email-error">{errors.email}</span>
          )}
        </div>

        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea
            id="message"
            rows={4}
            value={values.message}
            onChange={handleChange("message")}
            onBlur={handleBlur("message")}
            aria-invalid={!!errors.message}
            aria-describedby="message-error"
          />
          {touched.message && errors.message && (
            <span className="field-error" id="message-error">{errors.message}</span>
          )}
        </div>

        <button className="btn btn-primary" type="submit">
          Send message
        </button>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Root component
// ---------------------------------------------------------------------------
export default function EmberThistleSite() {
  return (
    <div className="site">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .site {
          --bg: #1E1B16;
          --surface: #2A241D;
          --ember: #B5502F;
          --gold: #C9A227;
          --cream: #EDE6D6;
          --cream-dim: #B9AF9C;
          font-family: 'Inter', sans-serif;
          background: var(--bg);
          color: var(--cream);
          min-height: 100vh;
          line-height: 1.5;
        }
        .site * { box-sizing: border-box; }
        .site h1, .site h2, .site h3 { font-family: 'Fraunces', serif; margin: 0; }
        .site .ital { font-style: italic; color: var(--gold); }
        .site a { color: inherit; text-decoration: none; }

        /* ---- Header / Nav ---- */
        .site-header { position: sticky; top: 0; z-index: 20; background: rgba(30,27,22,0.92); backdrop-filter: blur(6px); border-bottom: 1px solid #38322a; }
        .nav-inner { max-width: 1100px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 14px 24px; }
        .brand { display: flex; align-items: center; gap: 8px; font-family: 'Fraunces', serif; font-weight: 600; font-size: 18px; letter-spacing: 0.01em; }
        .brand-mark { width: 34px; height: 14px; }
        .nav-links { display: flex; gap: 28px; font-size: 14px; color: var(--cream-dim); }
        .nav-links a:hover { color: var(--gold); }
        .nav-toggle { display: none; flex-direction: column; gap: 5px; background: none; border: none; cursor: pointer; padding: 6px; }
        .nav-toggle .bar { width: 22px; height: 2px; background: var(--cream); transition: transform .25s ease, opacity .25s ease; }
        .nav-toggle .bar-open:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .nav-toggle .bar-open:nth-child(2) { opacity: 0; }
        .nav-toggle .bar-open:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
        .nav-mobile { max-height: 0; overflow: hidden; transition: max-height .3s ease; display: flex; flex-direction: column; background: var(--surface); }
        .nav-mobile a { padding: 14px 24px; border-top: 1px solid #38322a; font-size: 15px; }
        .nav-mobile-open { max-height: 260px; }

        @media (max-width: 768px) {
          .nav-links { display: none; }
          .nav-toggle { display: flex; }
        }

        /* ---- Hero ---- */
        .hero { max-width: 1100px; margin: 0 auto; padding: 64px 24px 40px; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; }
        .eyebrow { font-family: 'IBM Plex Mono', monospace; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ember); margin: 0 0 14px; }
        .hero h1 { font-size: clamp(32px, 5vw, 52px); font-weight: 600; line-height: 1.08; margin-bottom: 18px; }
        .hero-sub { color: var(--cream-dim); font-size: 16px; max-width: 46ch; margin-bottom: 28px; }
        .hero-actions { display: flex; gap: 14px; flex-wrap: wrap; }
        .hero-visual { background: var(--surface); border: 1px solid #3b342a; border-radius: 8px; padding: 24px; }
        .hero-curve { width: 100%; height: auto; }
        .curve-caption { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--cream-dim); margin-top: 10px; }

        @media (max-width: 768px) {
          .hero { grid-template-columns: 1fr; padding-top: 40px; }
        }

        /* ---- Buttons ---- */
        .btn { display: inline-block; padding: 12px 22px; border-radius: 4px; font-size: 14px; font-weight: 600; cursor: pointer; border: 1px solid transparent; transition: transform .15s ease, background .2s ease; }
        .btn:hover { transform: translateY(-1px); }
        .btn-primary { background: var(--ember); color: #fff; }
        .btn-primary:hover { background: #9c4327; }
        .btn-ghost { background: transparent; border-color: #4a4237; color: var(--cream); }
        .btn-ghost:hover { border-color: var(--gold); color: var(--gold); }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

        /* ---- Section headers / divider motif ---- */
        .section-head { max-width: 1100px; margin: 0 auto; padding: 0 24px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
        .section-head h2 { font-size: 26px; }
        .divider-curve { width: 90px; height: 30px; opacity: 0.6; }

        /* ---- Slider ---- */
        .slider-section { padding: 56px 0; border-top: 1px solid #33291f; }
        .slider { max-width: 1100px; margin: 0 auto; padding: 0 24px; display: flex; align-items: center; gap: 16px; }
        .slider-track-wrap { overflow: hidden; flex: 1; }
        .slider-track { display: flex; transition: transform .5s cubic-bezier(.2,.7,.2,1); }
        .roast-card { min-width: 100%; background: var(--surface); border: 1px solid #3b342a; border-radius: 8px; padding: 28px; }
        .roast-origin { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--gold); margin: 0 0 8px; }
        .roast-card h3 { font-size: 24px; margin-bottom: 10px; }
        .roast-notes { color: var(--cream-dim); margin-bottom: 14px; }
        .roast-curve-label { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--ember); }
        .slider-arrow { background: var(--surface); border: 1px solid #4a4237; color: var(--cream); width: 40px; height: 40px; border-radius: 50%; font-size: 20px; cursor: pointer; flex-shrink: 0; }
        .slider-arrow:hover { border-color: var(--gold); color: var(--gold); }
        .slider-dots { display: flex; justify-content: center; gap: 8px; margin-top: 20px; }
        .dot { width: 8px; height: 8px; border-radius: 50%; border: none; background: #4a4237; cursor: pointer; padding: 0; }
        .dot-active { background: var(--gold); }

        /* ---- Journal ---- */
        .journal-section { max-width: 1100px; margin: 0 auto; padding: 56px 24px; border-top: 1px solid #33291f; }
        .journal-list { list-style: none; margin: 0 0 24px; padding: 0; display: flex; flex-direction: column; gap: 2px; }
        .journal-item { display: flex; align-items: center; gap: 14px; padding: 16px 4px; border-bottom: 1px solid #33291f; animation: fadeUp .4s ease both; }
        .journal-tag { font-family: 'IBM Plex Mono', monospace; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ember); border: 1px solid #4a4237; border-radius: 999px; padding: 2px 10px; flex-shrink: 0; }
        .journal-title { font-size: 15px; }
        .journal-end { color: var(--cream-dim); font-size: 14px; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

        /* ---- Contact ---- */
        .contact-section { max-width: 640px; margin: 0 auto; padding: 56px 24px 80px; border-top: 1px solid #33291f; }
        .contact-form { display: flex; flex-direction: column; gap: 18px; margin-top: 4px; }
        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-size: 13px; color: var(--cream-dim); }
        .field input, .field textarea { background: var(--surface); border: 1px solid #4a4237; border-radius: 4px; padding: 10px 12px; color: var(--cream); font-family: 'Inter', sans-serif; font-size: 14px; resize: vertical; }
        .field input:focus, .field textarea:focus { outline: none; border-color: var(--gold); }
        .field input[aria-invalid="true"], .field textarea[aria-invalid="true"] { border-color: var(--ember); }
        .field-error { font-size: 12px; color: #E08A6C; }
        .form-success { font-size: 16px; color: var(--gold); }
      `}</style>

      <NavBar />
      <Hero />
      <RoastSlider />
      <Journal />
      <ContactForm />
    </div>
  );
}