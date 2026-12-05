import { ArrowUpRight } from 'lucide-react'
import Reveal from '../components/common/Reveal.jsx'
import FloatingGroceries from '../components/common/FloatingGroceries.jsx'
import aboutStillLife from '../assets/imagery/about-still-life.jpg'

export default function AboutSection({ onNavigate }) {
  const goToSignUp = (event) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate('/signup')
  }

  return (
    <section id="about" className="about-section page-section" aria-labelledby="about-title">
      <FloatingGroceries className="floating-groceries--about" items={['bread']} />
      <div className="section-shell about-layout">
        <Reveal className="about-mark">
          <figure className="about-photo">
            <img src={aboutStillLife} alt="A market basket, bread, pear and olive oil beside a grocer’s open ledger" loading="lazy" decoding="async" />
            <figcaption><span>Retail intelligence, considered.</span></figcaption>
          </figure>
          <span className="about-mark-caption">Patterns, made visible.</span><i />
        </Reveal>
        <Reveal className="about-copy" delay={100}>
          <span className="section-kicker section-kicker-light"><i />About RetailIQ</span>
          <h2 id="about-title">Better retail begins with <em>understanding.</em></h2>
          <p>RetailIQ brings market basket analysis into a clear, considered workspace—helping teams see how products relate and make more informed decisions about what comes next.</p>
          <p>We believe useful intelligence should feel approachable: grounded in the data, legible to the people making decisions, and practical enough to act on.</p>
          <a className="about-link" href="/signup" onClick={goToSignUp}>Explore RetailIQ <ArrowUpRight size={17} aria-hidden="true" /></a>
        </Reveal>
      </div>
    </section>
  )
}
