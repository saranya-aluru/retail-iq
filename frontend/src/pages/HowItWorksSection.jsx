import { useState } from 'react'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import Reveal from '../components/common/Reveal.jsx'
import FloatingGroceries from '../components/common/FloatingGroceries.jsx'
import relationshipStillLife from '../assets/imagery/workflow-relationships.jpg'
import bundleStillLife from '../assets/imagery/workflow-bundle.jpg'

const steps = [
  { id: 'prepare', number: '01', label: 'Bring your data', title: 'Start with the transactions you already have.', body: 'Upload a transaction file and choose the dataset you want to understand. RetailIQ keeps the path from raw rows to useful patterns clear.', visual: 'transactions' },
  { id: 'discover', number: '02', label: 'Find the patterns', title: 'Let the relationships come into view.', body: 'Set the thresholds that fit your use case, then review frequent itemsets and association rules with their supporting metrics.', visual: 'relationships' },
  { id: 'activate', number: '03', label: 'Put insight to work', title: 'Turn what you learn into your next move.', body: 'Explore connected products, shape thoughtful bundles and take clear summaries into your merchandising decisions.', visual: 'bundles' },
]

function StepVisual({ type }) {
  if (type === 'transactions') return (
    <div className="step-visual transaction-visual" aria-label="Example transaction rows">
      <div className="visual-heading"><span>Recent baskets</span><span>3 transactions</span></div>
      {[
        ['T-1048', 'Sourdough', 'Olive oil', 'Tomatoes'],
        ['T-1049', 'Coffee', 'Oat milk'],
        ['T-1050', 'Tomatoes', 'Pasta', 'Parmesan'],
      ].map(([id, ...items]) => <div className="transaction-row" key={id}><span className="transaction-id">{id}</span><span className="item-chips">{items.map((item) => <span className="item-chip" key={item}>{item}</span>)}</span><Check size={15} aria-hidden="true" /></div>)}
      <div className="visual-footnote"><span className="status-dot" />Structured, ready to explore</div>
    </div>
  )
  if (type === 'relationships') return (
    <figure className="step-visual step-photo relationship-photo">
      <img src={relationshipStillLife} alt="Rigatoni, tomatoes and parmesan grouped together on a muted sage cloth" loading="lazy" decoding="async" />
      <figcaption className="step-photo-caption"><span>Shared across baskets</span><b>Tomatoes <i>↔</i> Pasta</b></figcaption>
      <span className="step-photo-badge">Association · Lift 2.4</span>
    </figure>
  )
  return (
    <figure className="step-visual step-photo bundle-photo">
      <img src={bundleStillLife} alt="A carefully arranged market basket with pasta, tomato preserve, olive oil, pear and parmesan" loading="lazy" decoding="async" />
      <figcaption className="step-photo-caption"><span>Suggested bundle</span><b>Pantry pairings, thoughtfully chosen</b></figcaption>
      <span className="step-photo-badge">High affinity · Ready to explore</span>
    </figure>
  )
}

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0)
  const active = steps[activeStep]

  const onTabKeyDown = (event) => {
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!direction) return
    event.preventDefault()
    const next = (activeStep + direction + steps.length) % steps.length
    setActiveStep(next)
    document.getElementById(`step-tab-${steps[next].id}`)?.focus()
  }

  return (
    <section id="how-it-works" className="workflow-section page-section" aria-labelledby="workflow-title">
      <FloatingGroceries className="floating-groceries--workflow" items={['tomato', 'oil']} />
      <div className="section-shell">
        <Reveal className="workflow-heading">
          <span className="section-kicker"><i />A clear path to a sharper view</span>
          <h2 id="workflow-title">From basket data<br />to <em>better decisions.</em></h2>
          <p>A thoughtful workflow keeps the analysis useful at every step.</p>
        </Reveal>
        <div className="workflow-experience">
          <Reveal className="workflow-steps" role="tablist" aria-label="How RetailIQ works" onKeyDown={onTabKeyDown}>
            {steps.map((step, index) => <button key={step.id} id={`step-tab-${step.id}`} type="button" role="tab" aria-selected={activeStep === index} aria-controls="workflow-panel" tabIndex={activeStep === index ? 0 : -1} className={activeStep === index ? 'workflow-tab is-active' : 'workflow-tab'} onClick={() => setActiveStep(index)}>
              <span className="workflow-number">{step.number}</span><span className="workflow-label">{step.label}</span><ChevronRight size={17} aria-hidden="true" />
            </button>)}
            <div className="workflow-step-note">Clear inputs. Interpretable results. Practical next steps.</div>
          </Reveal>
          <div id="workflow-panel" className="workflow-panel" role="tabpanel" aria-labelledby={`step-tab-${active.id}`} key={active.id}>
            <div className="workflow-panel-copy"><span className="section-kicker">Step {active.number}</span><h3>{active.title}</h3><p>{active.body}</p><a className="text-link" href="/signup">Get started <ArrowRight size={16} aria-hidden="true" /></a></div>
            <StepVisual type={active.visual} />
          </div>
        </div>
      </div>
    </section>
  )
}
