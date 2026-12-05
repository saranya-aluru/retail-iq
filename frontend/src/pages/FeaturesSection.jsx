import { ArrowDownRight, ArrowUpRight, Boxes, GitBranch, Lightbulb, ShoppingBasket } from 'lucide-react'
import Reveal from '../components/common/Reveal.jsx'
import FloatingGroceries from '../components/common/FloatingGroceries.jsx'
import featuresStillLife from '../assets/imagery/features-still-life.jpg'

const features = [
  { icon: ShoppingBasket, title: 'Understand the basket', text: 'See what customers choose together.' },
  { icon: GitBranch, title: 'Read relationships', text: 'Put support, confidence and lift in context.' },
  { icon: Boxes, title: 'Shape smarter bundles', text: 'Turn complementary products into considered pairings.' },
  { icon: Lightbulb, title: 'Move from data to direction', text: 'Bring patterns into practical focus.' },
]

function BasketEditorial() {
  return (
    <figure className="feature-stilllife">
      <img src={featuresStillLife} alt="Sourdough, olive oil, tomatoes, pasta and parmesan arranged on warm stone" loading="lazy" decoding="async" />
      <span className="feature-photo-note"><i /> A familiar basket, seen more clearly</span>
      <figcaption><span>Everyday choices, connected.</span><b>Sourdough · Olive oil · Tomatoes · Pasta · Parmesan</b></figcaption>
    </figure>
  )
}

export default function FeaturesSection() {
  return (
    <section id="features" className="features-section page-section" aria-labelledby="features-title">
      <FloatingGroceries className="floating-groceries--features" items={['pear']} />
      <div className="section-shell">
        <div className="features-layout">
          <Reveal className="features-intro">
            <span className="section-kicker"><i />A closer look at every purchase</span>
            <h2 id="features-title">Find the meaning<br />in every <em>basket.</em></h2>
            <p>Every basket holds a signal. RetailIQ helps you see the product relationships that can shape a better next move.</p>
            <a className="text-link" href="#how-it-works">Follow the story <ArrowDownRight size={17} aria-hidden="true" /></a>
          </Reveal>
          <Reveal className="features-visual" delay={100}><BasketEditorial /></Reveal>
        </div>
        <div className="feature-list" role="list" aria-label="RetailIQ capabilities">
          {features.map(({ icon: Icon, title, text }, index) => (
            <Reveal as="article" className="feature-row" key={title} delay={index * 70} role="listitem">
              <span className="feature-index">0{index + 1}</span><span className="feature-icon"><Icon size={19} strokeWidth={1.5} aria-hidden="true" /></span>
              <div className="feature-copy"><h3>{title}</h3><p>{text}</p></div><ArrowUpRight className="feature-arrow" size={18} strokeWidth={1.5} aria-hidden="true" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
