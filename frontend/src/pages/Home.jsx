
import {
  ArrowRight,
  Play,
  Menu,
  ShoppingBag,
} from "lucide-react";

import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      {/* Navigation */}
      <nav className="home-nav">
        <a href="/" className="home-brand">
          <span className="brand-mark">R</span>
          <span>Retail<span className="brand-iq">IQ</span></span>
        </a>

        <div className="nav-links">
          <a href="#home" className="nav-active">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <a href="/login" className="login-link">Log In</a>
          <a href="/register" className="signup-button">
            Sign Up <ArrowRight size={15} />
          </a>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={23} />
        </button>
      </nav>

      {/* Hero */}
      <main className="hero-section" id="home">

        <section className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line"></span>
            RETAIL INTELLIGENCE REIMAGINED
          </div>

          <h1>
            Every Basket
            <br />
            Tells a <span>Story.</span>
          </h1>

          <p className="hero-description">
            Discover the hidden connections behind every purchase.
            Transform your retail data into smarter decisions with
            intelligent market basket analysis.
          </p>

          <div className="hero-buttons">
            <a href="/register" className="hero-primary">
              Get Started <ArrowRight size={17} />
            </a>

            <a href="#how-it-works" className="hero-secondary">
              <span className="play-icon"><Play size={13} fill="currentColor" /></span>
              Watch Demo
            </a>
          </div>

          <div className="hero-caption">
            <span className="caption-icon"><ShoppingBag size={16} /></span>
            <span>Understand purchases. Discover possibilities.</span>
          </div>
        </section>

        {/* 3D supermarket will be mounted here */}
        <section className="hero-visual" aria-label="Interactive RetailIQ supermarket">
          <div className="scene-glow"></div>

          <div className="scene-placeholder">
            <div className="store-sign">
              <span className="store-sign-mark">R</span>
              <span>RetailIQ</span>
            </div>

            <div className="store-roof"></div>

            <div className="store-awning">
              <span></span><span></span><span></span>
              <span></span><span></span><span></span>
            </div>

            <div className="store-front">
              <div className="store-window">
                <div className="shelf shelf-one">
                  <i></i><i></i><i></i><i></i>
                </div>
                <div className="shelf shelf-two">
                  <i></i><i></i><i></i><i></i>
                </div>
              </div>

              <div className="store-door">
                <span></span>
              </div>
            </div>

            <div className="produce-crates">
              <div className="crate">
                <i></i><i></i><i></i>
              </div>
              <div className="crate crate-two">
                <i></i><i></i><i></i>
              </div>
            </div>

            <div className="store-floor"></div>
          </div>

          <div className="scene-caption">
            <span className="scene-caption-dot"></span>
            A smarter way to see retail
          </div>
        </section>
      </main>

      <div className="hero-bottom-line">
        <span>INSIGHT BEGINS WITH EVERY TRANSACTION</span>
        <span>01 — RETAIL INTELLIGENCE</span>
      </div>

    </div>
  );
}

export default Home;
