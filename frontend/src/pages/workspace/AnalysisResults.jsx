import { useEffect, useMemo, useState } from 'react'
import { Filter, Info } from 'lucide-react'
import { getAnalysisHistory, getAnalysisItemsets, getAnalysisRules, getDatasets } from '../../services/backendApi.js'
import { mapItemsets, mapRules } from '../../services/workspaceService.js'
import DataTable from '../../components/workspace/DataTable.jsx'
import { Badge, MetricInfo, PageHeading, Panel } from '../../components/workspace/WorkspacePrimitives.jsx'

function MetricBar({ value, max = 1 }) { return <span className="metric-bar"><i style={{ width: `${Math.min(100, value / max * 100)}%` }}/><b>{(value * 100).toFixed(1)}%</b></span> }

export default function AnalysisResults() {
  const [tab, setTab] = useState('rules')
  const [minimumLift, setMinimumLift] = useState('1.00')
  const [history, setHistory] = useState([])
  const [datasets, setDatasets] = useState([])
  const [analysisId, setAnalysisId] = useState('')
  const [itemsets, setItemsets] = useState([])
  const [rules, setRules] = useState([])
  const [loadedAnalysisId, setLoadedAnalysisId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [algorithm, setAlgorithm] = useState('all')
  useEffect(() => {
    let current = true
    Promise.all([getAnalysisHistory(), getDatasets()]).then(([historyResponse, datasetResponse]) => {
      if (!current) return
      const analyses = historyResponse.analyses || []
      setHistory(analyses)
      setDatasets(datasetResponse.datasets || [])
      setAnalysisId(analyses[0] ? String(analyses[0].id) : '')
      setLoading(false)
    }).catch((issue) => { if (current) { setError(issue.message); setLoading(false) } })
    return () => { current = false }
  }, [])
  useEffect(() => {
    if (!analysisId) return
    let current = true
    Promise.all([getAnalysisItemsets(analysisId), getAnalysisRules(analysisId)]).then(([itemsResponse, rulesResponse]) => {
      if (!current) return
      setItemsets(mapItemsets(itemsResponse.itemsets))
      setRules(mapRules(rulesResponse.rules))
      setLoadedAnalysisId(analysisId)
    }).catch((issue) => { if (current) { setError(issue.message); setLoadedAnalysisId(analysisId) } })
    return () => { current = false }
  }, [analysisId])
  const selected = history.find((analysis) => String(analysis.id) === analysisId)
  const resultsLoading = loading || Boolean(analysisId && loadedAnalysisId !== analysisId)
  const algorithms = selected?.algorithms || []
  const allowedAlgorithms = algorithms.map((entry) => entry.algorithm)
  const visibleRules = useMemo(() => rules.filter((rule) => rule.lift >= Number(minimumLift) && (algorithm === 'all' || rule.algorithm === algorithm)), [rules, minimumLift, algorithm])
  const visibleItemsets = useMemo(() => itemsets.filter((item) => algorithm === 'all' || item.algorithm === algorithm), [itemsets, algorithm])
  const totalRuleCount = algorithms.reduce((sum, entry) => sum + entry.total_rules, 0)
  const totalItemsetCount = algorithms.reduce((sum, entry) => sum + entry.total_itemsets, 0)
  const relatedDataset = datasets.find((dataset) => dataset.id === selected?.dataset_id)
  const ruleColumns = [{ key: 'antecedent', label: 'If customers buy', render: (v) => <span className="rule-cell-products">{v.map((x) => <i key={x}>{x}</i>)}</span> }, { key: 'consequent', label: 'They also buy', render: (v) => <span className="rule-cell-products">{v.map((x) => <i key={x}>{x}</i>)}</span> }, { key: 'support', label: <>Support <MetricInfo label="Support" text="Share of all transactions containing both sides of this rule."/></>, render: (v) => <MetricBar value={v}/> }, { key: 'confidence', label: <>Confidence <MetricInfo label="Confidence" text="Likelihood of the consequent when the antecedent is present."/></>, render: (v) => <MetricBar value={v}/> }, { key: 'lift', label: <>Lift <MetricInfo label="Lift" text="How much more often the products occur together than expected by chance."/></>, render: (v) => <Badge tone="bronze">{v.toFixed(2)}×</Badge> }, { key: 'algorithm', label: 'Algorithm' }]
  const itemsetColumns = [{ key: 'items', label: 'Frequent itemset', render: (v) => <span className="rule-cell-products">{v.map((x) => <i key={x}>{x}</i>)}</span> }, { key: 'itemCount', label: 'Items in set', render: (_, row) => `${row.items.length} items` }, { key: 'support', label: <>Support <MetricInfo label="Support" text="Share of transactions containing every item in this set."/></>, render: (v) => <MetricBar value={v}/> }, { key: 'algorithm', label: 'Algorithm' }]
  return <>
    <PageHeading eyebrow="MARKET BASKET ANALYSIS" title="The patterns, in context." description="Review frequent combinations and the directional rules that connect them." action={history.length > 0 && <label className="report-analysis-select"><span className="sr-only">Select historical analysis</span><select aria-label="Select analysis session" value={analysisId} onChange={(event) => { setAlgorithm('all'); setError(''); setAnalysisId(event.target.value) }}>{history.map((entry) => <option key={entry.id} value={entry.id}>Analysis #{entry.id} · {new Date(entry.created_at).toLocaleString()}</option>)}</select></label>}/>
    {error && <div className="inline-alert is-error" role="alert">{error}</div>}
    {resultsLoading && <div className="association-page-state" role="status">Loading saved analysis results…</div>}
    {!resultsLoading && !history.length && <div className="association-empty-state"><div><Info size={23}/></div><span className="panel-eyebrow">NO ANALYSIS HISTORY</span><h2>Run an analysis to see results.</h2><p>Successful analysis sessions are saved and available here.</p><a href="/app/setup">Open Analysis Setup</a></div>}
    {!resultsLoading && selected && <>
      <div className="demo-notice"><Info size={15}/><span>Analysis #{selected.id} · {relatedDataset?.filename || `Dataset #${selected.dataset_id}`} · {new Date(selected.created_at).toLocaleString()}</span></div>
      <div className="results-summary"><div><span>Frequent itemsets</span><strong>{totalItemsetCount}</strong></div><div><span>Association rules</span><strong>{totalRuleCount}</strong></div><div><span>Algorithms</span><strong>{algorithms.length}</strong></div><div><span>Dataset transactions</span><strong>{relatedDataset?.unique_transactions?.toLocaleString() ?? '—'}</strong></div></div>
      <Panel title="Explore the result set" eyebrow="ANALYSIS OUTPUT" className="results-panel">
        <div className="results-tabs" role="tablist" aria-label="Analysis result type"><button role="tab" aria-selected={tab === 'rules'} className={tab === 'rules' ? 'is-active' : ''} onClick={() => setTab('rules')}>Association rules <span>{visibleRules.length}</span></button><button role="tab" aria-selected={tab === 'itemsets'} className={tab === 'itemsets' ? 'is-active' : ''} onClick={() => setTab('itemsets')}>Frequent itemsets <span>{visibleItemsets.length}</span></button></div>
        <div className="results-toolbar"><span className="results-toolbar-note">{tab === 'rules' ? 'Directional associations, ranked by lift' : 'Product combinations that recur across baskets'}</span><label className="filter-control"><Filter size={14}/><span>Algorithm</span><select value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}><option value="all">All algorithms</option>{allowedAlgorithms.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>{tab === 'rules' && <label className="filter-control"><span>Minimum lift</span><select value={minimumLift} onChange={(event) => setMinimumLift(event.target.value)}><option value="1.00">1.00×</option><option value="1.50">1.50×</option><option value="2.00">2.00×</option></select></label>}</div>
        {tab === 'rules' ? <DataTable columns={ruleColumns} rows={visibleRules} searchKeys={['antecedent', 'consequent', 'algorithm', 'lift']} pageSize={6} empty="No rules match these filters. Try a lower lift threshold." searchPlaceholder="Search products or rules"/> : <DataTable columns={itemsetColumns} rows={visibleItemsets} searchKeys={['items', 'algorithm', 'support']} pageSize={6} empty="No itemsets match this search." searchPlaceholder="Search product combinations"/>}
      </Panel>
      <div className="metric-notes"><span><strong>Support</strong> how common the combination is across all baskets.</span><span><strong>Confidence</strong> how often a consequent appears with its antecedent.</span><span><strong>Lift</strong> the strength of the relationship above chance; values over 1 indicate a positive association.</span></div>
    </>}
  </>
}
