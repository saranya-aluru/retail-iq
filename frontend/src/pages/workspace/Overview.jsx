import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, Boxes, FileText, Network, Package, ShoppingBasket, Sparkles, Upload } from 'lucide-react'
import { CategoryChart, TrendChart } from '../../components/workspace/Charts.jsx'
import { Badge, PageHeading, Panel, StatCard } from '../../components/workspace/WorkspacePrimitives.jsx'
import { getWorkspaceSnapshot } from '../../services/workspaceService.js'

export default function Overview({ onNavigate }) {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    getWorkspaceSnapshot().then((data) => { if (current) setSnapshot(data) }).catch((issue) => { if (current) setError(issue.message) })
    return () => { current = false }
  }, [])
  const dataset = snapshot?.activeDataset
  const summary = snapshot?.summary
  const analysis = snapshot?.activeAnalysis
  const algorithms = analysis?.algorithms || []
  const itemsetCount = algorithms.reduce((sum, value) => sum + value.total_itemsets, 0)
  const ruleCount = algorithms.reduce((sum, value) => sum + value.total_rules, 0)
  const trend = useMemo(() => (snapshot?.datasets || []).slice(0, 12).reverse().map((item) => ({
    label: new Date(item.upload_timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    transactions: item.unique_transactions,
  })), [snapshot?.datasets])
  const productCounts = useMemo(() => {
    const counts = new Map()
    ;(snapshot?.itemsets || []).forEach((set) => set.items.forEach((product) => counts.set(product, (counts.get(product) || 0) + 1)))
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5)
  }, [snapshot?.itemsets])
  const strongestRules = useMemo(() => [...(snapshot?.rules || [])].sort((a, b) => b.lift - a.lift).slice(0, 3), [snapshot?.rules])
  const datasetsById = useMemo(() => Object.fromEntries((snapshot?.datasets || []).map((item) => [item.id, item])), [snapshot?.datasets])
  return <>
    <PageHeading eyebrow="RETAIL ANALYTICS" title="A considered view of your baskets." description="Explore the datasets and analysis sessions saved in RetailIQ." action={<button className="button button-primary workspace-button" onClick={() => onNavigate('/app/setup')}>New analysis <ArrowRight size={16}/></button>} />
    {error && <div className="inline-alert is-error" role="alert">{error}</div>}
    {!snapshot && !error && <div className="association-page-state" role="status">Loading your saved RetailIQ data…</div>}
    {snapshot && !dataset && <div className="association-empty-state"><div><Upload size={23}/></div><span className="panel-eyebrow">GET STARTED</span><h2>Upload a dataset to begin.</h2><p>Once saved, your dataset and analysis history will appear in this workspace.</p><a href="/app/upload">Upload a CSV</a></div>}
    {dataset && <>
      <div className="demo-notice"><Sparkles size={15}/><span>Active dataset · {dataset.filename} · {Number(summary?.total_transactions ?? dataset.unique_transactions).toLocaleString()} transactions</span><button type="button" onClick={() => onNavigate('/app/upload')}>Upload another dataset <ArrowRight size={14}/></button></div>
      <div className="stats-grid">
        <StatCard label="Transactions" value={Number(summary?.total_transactions ?? dataset.unique_transactions).toLocaleString()} note="in the active dataset" icon={ShoppingBasket}/>
        <StatCard label="Products" value={summary?.total_products ?? dataset.unique_products} note="unique products" icon={Package}/>
        <StatCard label="Frequent itemsets" value={itemsetCount} note={analysis ? `in analysis #${analysis.id}` : 'run an analysis to calculate'} icon={Boxes}/>
        <StatCard label="Association rules" value={ruleCount} note={analysis ? `${algorithms.length} algorithm result${algorithms.length === 1 ? '' : 's'}` : 'run an analysis to calculate'} icon={Network}/>
      </div>
      <div className="overview-grid">
        <Panel title="Dataset activity" eyebrow="TRANSACTIONS BY UPLOAD" className="overview-trend">
          {trend.length > 1 ? <TrendChart data={trend} measure="transactions"/> : <p className="muted-copy">Upload another dataset to compare transaction counts over time.</p>}
        </Panel>
        <Panel title="Products in frequent itemsets" eyebrow="PRODUCT SIGNALS" className="overview-categories">
          {productCounts.length ? <CategoryChart items={productCounts}/> : <p className="muted-copy">Run an analysis to see products that recur in frequent itemsets.</p>}
        </Panel>
        <Panel title="Frequent products" eyebrow="ITEMSET APPEARANCES" className="overview-products" action={<button className="text-action" onClick={() => onNavigate('/app/results')}>Explore results <ArrowRight size={14}/></button>}>
          {productCounts.length ? <div className="frequency-list">{productCounts.map((product, index) => <div className="frequency-row" key={product.name}><span className="frequency-rank">{String(index + 1).padStart(2, '0')}</span><div className="frequency-info"><div><strong>{product.name}</strong><small>frequent itemset appearances</small></div><span>{product.count}</span><div className="frequency-track"><i style={{ width: `${Math.max(8, product.count / productCounts[0].count * 100)}%` }}/></div></div></div>)}</div> : <p className="muted-copy">No itemset results are available yet.</p>}
        </Panel>
        <Panel title="Rules worth a closer look" eyebrow="HIGHEST LIFT" className="overview-rules" action={<button className="text-action" onClick={() => onNavigate('/app/results')}>All results <ArrowRight size={14}/></button>}>
          {strongestRules.length ? <div className="rule-highlight-list">{strongestRules.map((rule) => <div className="rule-highlight" key={rule.id}><div className="rule-product-flow"><span>{rule.antecedent.join(' + ')}</span><ArrowRight size={14}/><span>{rule.consequent.join(' + ')}</span></div><div><span>Support {(rule.support * 100).toFixed(1)}%</span><span>Confidence {(rule.confidence * 100).toFixed(1)}%</span><Badge tone="bronze">Lift {rule.lift.toFixed(2)}</Badge></div></div>)}</div> : <p className="muted-copy">Run an analysis to discover association rules.</p>}
        </Panel>
        <Panel title="Recent analyses" eyebrow="SAVED HISTORY" className="overview-analyses" action={<button className="text-action" onClick={() => onNavigate('/app/results')}>View history <ArrowRight size={14}/></button>}>
          {snapshot?.analyses?.length ? <div className="recent-analysis-list">{snapshot.analyses.slice(0, 4).map((entry) => <button type="button" className="recent-analysis" key={entry.id} onClick={() => onNavigate('/app/results')}><span className="analysis-mark"><FileText size={16}/></span><span className="recent-analysis-copy"><strong>Analysis #{entry.id} · {entry.algorithm}</strong><small>{datasetsById[entry.dataset_id]?.filename || `Dataset #${entry.dataset_id}`} · {new Date(entry.created_at).toLocaleString()}</small></span><span className="recent-analysis-meta">{entry.algorithms.reduce((sum, item) => sum + item.total_rules, 0)} rules</span><ArrowUpRight size={15}/></button>)}</div> : <p className="muted-copy">No analysis sessions have been saved for this dataset.</p>}
        </Panel>
      </div>
      <div className="shortcut-row"><button onClick={() => onNavigate('/app/upload')}><Upload size={18}/><span><strong>Bring in a dataset</strong><small>Start with a CSV of transactions</small></span><ArrowRight size={16}/></button><button onClick={() => onNavigate('/app/network')}><Network size={18}/><span><strong>Explore relationships</strong><small>Follow products across baskets</small></span><ArrowRight size={16}/></button><button onClick={() => onNavigate('/app/reports')}><FileText size={18}/><span><strong>Share a clear summary</strong><small>Prepare a report from the active analysis</small></span><ArrowRight size={16}/></button></div>
    </>}
  </>
}
