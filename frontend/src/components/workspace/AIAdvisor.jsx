import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Plus, Sparkles, X } from 'lucide-react'
import { generateInsights } from '../../services/backendApi.js'

function formatInsights(value) {
  return value
    .replace(/\$\\(?:right|left)arrow\$/g, ' → ')
    .replace(/\\(?:right|left)arrow/g, '→')
    .replaceAll(String.raw`\[`, '[')
    .replaceAll(String.raw`\]`, ']')
    .replaceAll(String.raw`\(`, '(')
    .replaceAll(String.raw`\)`, ')')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    .replace(/^\s*\*\s?/gm, '• ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[ \t]+\n/g, '\n')
}

export default function AIAdvisor({ page }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [insights, setInsights] = useState('')
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const panelRef = useRef(null)
  useEffect(() => { if (open) panelRef.current?.scrollTo({ top: panelRef.current.scrollHeight, behavior: 'smooth' }) }, [open, insights, loading])
  const createInsights = async () => {
    if (loading) return
    setLoading(true); setError(''); setInsights('')
    try {
      const response = await generateInsights()
      const insightText = typeof response.insights === 'string' ? response.insights : JSON.stringify(response.insights, null, 2)
      setInsights(formatInsights(insightText))
      setSummary(response.analysis_summary || null)
    } catch (issue) { setError(issue.message || 'Insights could not be generated. Run an analysis and try again.') }
    finally { setLoading(false) }
  }
  return <div className="ai-advisor">
    {open && <section className="ai-panel" aria-label="AI Business Advisor" aria-live="polite">
      <header className="ai-panel-header"><span className="ai-mark"><Sparkles size={17}/></span><div><strong>RetailIQ Business Insights</strong><small>Generated from saved analysis · {page}</small></div><button type="button" aria-label="Clear generated insights" title="Clear generated insights" onClick={() => { setInsights(''); setSummary(null); setError('') }}><Plus size={17}/></button><button type="button" aria-label="Close advisor" onClick={() => setOpen(false)}><X size={17}/></button></header>
      <div className="ai-context"><span className="status-dot"/>Context · Active market basket analysis <span>Backend generated</span></div>
      <div className="ai-messages" ref={panelRef}>
        {!insights && !error && !loading && <div className="ai-empty"><span className="ai-empty-icon"><Sparkles size={19}/></span><h3>Make the pattern useful.</h3><p>Generate a business summary from the active analysis, association rules and frequent itemsets.</p></div>}
        {loading && <div className="ai-message is-assistant"><span>RetailIQ</span><p className="ai-typing">Generating business insights<i/><i/><i/></p></div>}
        {error && <div className="ai-error" role="alert"><span>{error}</span><button type="button" onClick={createInsights}>Try again</button></div>}
        {insights && <div className="ai-message is-assistant"><span>RetailIQ · Generated insights</span><p className="ai-insight-text">{insights}</p></div>}
        {summary && <div className="ai-footnote"><Check size={12}/>{summary.total_transactions} transactions · {summary.total_products} products · {summary.association_rules} rules</div>}
      </div>
      <div className="ai-compose"><button type="button" className="button button-primary workspace-button ai-generate-button" onClick={createInsights} disabled={loading}><Sparkles size={15}/><span>{loading ? 'Generating insights…' : insights ? 'Generate fresh insights' : 'Generate insights'}</span></button></div>
      <div className="ai-footnote"><Check size={12}/>Insights summarize the active saved analysis; this endpoint does not accept chat messages.</div>
    </section>}
    <button className={`ai-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Close AI Advisor' : 'Open AI Advisor'} aria-expanded={open}>{open ? <ChevronDown size={19}/> : <><Sparkles size={18}/><span>Ask RetailIQ</span></>}</button>
  </div>
}
