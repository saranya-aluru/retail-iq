import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowRight, Move3d, RotateCcw, ShoppingBasket } from 'lucide-react'
import supermarketPreview from '../assets/supermarket/preview/retailiq-supermarket-preview.png'
import FeaturesSection from './FeaturesSection.jsx'
import HowItWorksSection from './HowItWorksSection.jsx'
import AboutSection from './AboutSection.jsx'
import SiteFooter from './SiteFooter.jsx'
import './WorkspaceHome.css'
import './Sections.css'

const SupermarketScene = lazy(() => import('../three/supermarket/SupermarketScene.jsx'))
const navigation = [['Home', '#home'], ['Features', '#features'], ['How It Works', '#how-it-works'], ['About', '#about']]

export default function Home({ onNavigate }) {
  const [autoRotate, setAutoRotate] = useState(false)
  const [webgl] = useState(() => typeof window !== 'undefined' && Boolean(window.WebGLRenderingContext))
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const sections = document.querySelectorAll('#home, #features, #how-it-works, #about')
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActiveSection(visible.target.id)
    }, { rootMargin: '-120px 0px -62% 0px', threshold: [0, .2, .45, .7] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const routeTo = (path) => (event) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <div className="landing-page">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="RetailIQ home">
          <ShoppingBasket aria-hidden="true" strokeWidth={1.55} /><span>RetailIQ</span>
        </a>
        <span className="header-divider" aria-hidden="true" />
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map(([label, href]) => <a key={label} className={activeSection === href.slice(1) ? 'nav-link is-active' : 'nav-link'} aria-current={activeSection === href.slice(1) ? 'location' : undefined} href={href}>{label}</a>)}
        </nav>
        <div className="account-nav">
          <a className="login-link" href="/login" onClick={routeTo('/login')}>Log In</a>
          <a className="signup-link" href="/signup" onClick={routeTo('/signup')}>Sign Up <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </header>

      <main>
        <section id="home" className="hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <div className="eyebrow"><span>Retail intelligence platform</span><i aria-hidden="true" /></div>
            <h1 id="hero-heading">Every Basket<br />Tells a <em>Story.</em></h1>
            <p className="hero-description">Uncover product relationships, create smarter bundles and make data-driven retail decisions with Market Basket Analysis.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="/signup" onClick={routeTo('/signup')}>Get Started <ArrowRight size={19} aria-hidden="true" /></a>
            </div>
            <div className="hero-note"><span className="note-rule" />A clearer view of every customer journey</div>
          </div>
          <div className="scene-stage" aria-label="Interactive miniature RetailIQ market">
            {webgl ? <Suspense fallback={<div className="scene-loading">Preparing the market…</div>}><SupermarketScene autoRotate={autoRotate} /></Suspense> : (
              <div className="webgl-fallback"><img src={supermarketPreview} alt="RetailIQ miniature supermarket preview" /><p>Your browser can’t display the interactive market scene.</p></div>
            )}
            {webgl && <div className="scene-controls" aria-label="3D scene controls">
              <span className="drag-hint"><Move3d size={15} aria-hidden="true" /> Drag to explore</span>
              <button type="button" className="control-button" onClick={() => window.dispatchEvent(new CustomEvent('retailiq:reset-view'))} aria-label="Reset camera position" title="Reset view"><RotateCcw size={15} aria-hidden="true" /></button>
              <button type="button" className={autoRotate ? 'control-button is-on' : 'control-button'} onClick={() => setAutoRotate((value) => !value)} aria-pressed={autoRotate} aria-label={autoRotate ? 'Pause automatic rotation' : 'Start automatic rotation'} title="Auto rotate"><span className="rotate-glyph">↻</span></button>
            </div>}
          </div>
          <div className="hero-floor" aria-hidden="true"><svg viewBox="0 0 1680 210" preserveAspectRatio="none"><path d="M0 33 C150 70 183 18 367 60 C590 110 681 178 897 165 C1110 152 1179 96 1380 95 C1504 95 1591 124 1680 145 L1680 210 L0 210Z" /><path className="floor-highlight" d="M0 111 C174 77 296 102 453 143 C673 200 812 206 1001 172 C1189 138 1311 115 1441 128 C1550 139 1621 169 1680 177" /></svg></div>
        </section>
        <FeaturesSection />
        <HowItWorksSection />
        <AboutSection onNavigate={onNavigate} />
      </main>
      <SiteFooter onNavigate={onNavigate} />

    </div>
  )
}
