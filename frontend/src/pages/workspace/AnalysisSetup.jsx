import { useEffect, useState } from 'react'
import { ArrowRight, Check, CircleHelp, Clock3, Play, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Badge, PageHeading, Panel } from '../../components/workspace/WorkspacePrimitives.jsx'
import { getWorkspaceSnapshot, submitAnalysis } from '../../services/workspaceService.js'

export default function AnalysisSetup({ onNavigate }) {
  const [snapshot, setSnapshot] = useState(null)
  const [support, setSupport] = useState('5')
  const [confidence, setConfidence] = useState('45')
  const [lift, setLift] = useState('1.20')
  const [maxItems, setMaxItems] = useState('4')
  const [algorithm, setAlgorithm] = useState('both')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  useEffect(() => {
    let current = true
    getWorkspaceSnapshot().then((data) => { if (current) setSnapshot(data) }).catch((issue) => { if (current) setError(issue.message) })
    return () => { current = false }
  }, [])
  const dataset = snapshot?.activeDataset
  const start = async () => {
    if (!dataset) { setError('Upload a dataset before running an analysis.'); return }
    if ([support, confidence].some((value) => !Number.isFinite(Number(value)) || Number(value) <= 0 || Number(value) > 100) || !Number.isFinite(Number(lift)) || Number(lift) <= 0) { setError('Support and confidence must be between 0 and 100. Lift must be greater than 0.'); return }
    if (Number(lift) < 1) { setError('Set minimum lift to 1.00 or higher to highlight meaningful associations.'); return }
    setError(''); setStatus('running'); setResult(null)
    try {
      const response = await submitAnalysis({ algorithm, min_support: Number(support) / 100, min_confidence: Number(confidence) / 100, min_lift: Number(lift), max_len: Number(maxItems) })
      setResult(response)
      setStatus('complete')
      window.dispatchEvent(new Event('retailiq:data-changed'))
    } catch (issue) { setError(issue.message || 'Analysis failed. Please try again.'); setStatus('idle') }
  }
  return <>
    <PageHeading eyebrow="MARKET BASKET ANALYSIS" title="Set the lens for your analysis." description="Choose the active dataset and decide which patterns are meaningful enough to explore." />
    <div className="demo-notice"><Sparkles size={15}/><span>Analyses run on the active dataset and are saved as separate historical sessions.</span></div>
    <div className="setup-layout"><div className="setup-main">
      <Panel title="Choose your data" eyebrow="01 · ACTIVE DATASET" className="setup-panel">{dataset ? <div className="selected-dataset-summary"><span className="summary-mark"><SlidersHorizontal size={17}/></span><div><strong>{dataset.filename}</strong><small>{Number(dataset.unique_transactions).toLocaleString()} transactions · {dataset.unique_products} unique products</small></div><Badge tone="sage">Active</Badge></div> : <div className="inline-alert" role="status">{snapshot ? <>No dataset is uploaded. <a href="/app/upload">Upload a CSV</a> to continue.</> : 'Loading dataset status…'}</div>}</Panel>
      <Panel title="Set your thresholds" eyebrow="02 · PARAMETERS" className="setup-panel"><p className="muted-copy">These thresholds are sent to the backend market basket algorithms.</p><div className="parameter-grid">
        <label className="parameter-field"><span>Algorithm</span><div className="parameter-input"><select value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}><option value="both">Apriori + FP-Growth</option><option value="apriori">Apriori</option><option value="fpgrowth">FP-Growth</option></select></div><small>Both algorithms are saved separately in the same analysis session.</small></label>
        <label className="parameter-field"><span>Minimum support <span title="How often an itemset appears across all baskets." tabIndex="0"><CircleHelp size={13}/></span></span><div className="parameter-input"><input type="number" min="0.01" max="100" step="0.5" value={support} onChange={(event) => setSupport(event.target.value)}/><i>%</i></div><small>Share of baskets containing the product set.</small></label>
        <label className="parameter-field"><span>Minimum confidence <span title="How often the consequent appears when the antecedent is present." tabIndex="0"><CircleHelp size={13}/></span></span><div className="parameter-input"><input type="number" min="0.01" max="100" step="1" value={confidence} onChange={(event) => setConfidence(event.target.value)}/><i>%</i></div><small>Reliability of the relationship direction.</small></label>
        <label className="parameter-field"><span>Minimum lift <span title="How much more often items occur together than expected by chance." tabIndex="0"><CircleHelp size={13}/></span></span><div className="parameter-input"><input type="number" min="1" max="20" step="0.1" value={lift} onChange={(event) => setLift(event.target.value)}/><i>×</i></div><small>Relative strength above random chance.</small></label>
        <label className="parameter-field"><span>Maximum items per set</span><div className="parameter-input"><input type="number" min="2" max="10" step="1" value={maxItems} onChange={(event) => setMaxItems(event.target.value)}/><i>items</i></div><small>Keep combinations focused and interpretable.</small></label>
      </div></Panel>
      {error && <div className="inline-alert is-error" role="alert">{error}</div>}
      {status === 'running' && <div className="analysis-progress" role="status"><div><Clock3 size={16}/><strong>Running market basket analysis</strong><span>…</span></div><div className="progress-track"><i className="is-loading"/></div><small>The backend is calculating itemsets and association rules…</small></div>}
      {status === 'complete' && <div className="inline-alert is-success" role="status"><Check size={16}/> Analysis saved. {result?.primary_algorithm} is the primary result.</div>}
      <div className="setup-actions"><button type="button" className="button button-primary workspace-button" disabled={status === 'running' || !dataset} onClick={start}>{status === 'running' ? 'Running analysis…' : status === 'complete' ? 'Run another analysis' : 'Run analysis'} <Play size={14}/></button>{status === 'complete' && <button type="button" className="text-action" onClick={() => onNavigate('/app/results')}>View results <ArrowRight size={14}/></button>}{status === 'complete' && <button type="button" className="icon-button" aria-label="Reset configuration state" onClick={() => { setStatus('idle'); setResult(null) }}><RotateCcw size={16}/></button>}</div>
    </div><aside className="setup-aside"><Panel title="Your analysis, at a glance" eyebrow="CONFIGURATION SUMMARY"><div className="config-summary"><div><span>Active dataset</span><strong>{dataset?.filename || 'No dataset'}</strong></div><div><span>Algorithm</span><strong>{algorithm}</strong></div><div><span>Minimum support</span><strong>{support || '—'}%</strong></div><div><span>Minimum confidence</span><strong>{confidence || '—'}%</strong></div><div><span>Minimum lift</span><strong>{lift || '—'}×</strong></div><div><span>Maximum itemset size</span><strong>{maxItems || '—'} items</strong></div></div><div className="config-note"><Sparkles size={15}/><span>Previous analysis sessions remain available in history.</span></div></Panel><div className="setup-aside-note"><strong>What happens next?</strong><p>RetailIQ saves each successful run and links it to the active dataset.</p><a href="/app/results" onClick={(event) => { event.preventDefault(); onNavigate('/app/results') }}>View analysis history <ArrowRight size={14}/></a></div></aside></div>
  </>
}
