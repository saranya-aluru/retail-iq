import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Check, FileText, Printer, Sparkles } from 'lucide-react'
import { CategoryChart, TrendChart } from '../../components/workspace/Charts.jsx'
import { Badge, PageHeading, Panel, StatCard } from '../../components/workspace/WorkspacePrimitives.jsx'
import { downloadReport, getAnalysisHistory, getDatasets } from '../../services/backendApi.js'
import { getWorkspaceSnapshot } from '../../services/workspaceService.js'

export default function Reports() {
  const [snapshot, setSnapshot] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [downloadState, setDownloadState] = useState({ loading: '', error: '', success: '' })
  useEffect(() => {
    let current = true
    getWorkspaceSnapshot().then((data) => { if (current) setSnapshot(data) }).catch((issue) => { if (current) setLoadError(issue.message) })
    return () => { current = false }
  }, [])
  const analysis = snapshot?.activeAnalysis
  const metrics = analysis?.algorithms || []
  const itemsetCount = metrics.reduce((sum, item) => sum + item.total_itemsets, 0)
  const ruleCount = metrics.reduce((sum, item) => sum + item.total_rules, 0)
  const topLift = Math.max(0, ...(snapshot?.rules || []).map((rule) => rule.lift))
  const trend = useMemo(() => (snapshot?.datasets || []).slice(0, 12).reverse().map((item) => ({ label: new Date(item.upload_timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), transactions: item.unique_transactions })), [snapshot?.datasets])
  const productCounts = useMemo(() => {
    const counts = new Map()
    ;(snapshot?.itemsets || []).forEach((set) => set.items.forEach((product) => counts.set(product, (counts.get(product) || 0) + 1)))
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5)
  }, [snapshot?.itemsets])
  async function exportBackendReport(format) {
    setDownloadState({ loading: format, error: '', success: '' })
    try {
      const [datasetResponse, historyResponse] = await Promise.all([getDatasets(), getAnalysisHistory()])
      const activeDataset = datasetResponse.datasets?.[0]
      const activeAnalysis = (historyResponse.analyses || []).find((entry) => entry.dataset_id === activeDataset?.id)
      if (activeDataset?.id !== snapshot.activeDataset?.id || activeAnalysis?.id !== analysis.id) {
        throw new Error('The active dataset or analysis changed. Refresh Reports before downloading.')
      }
      const { blob, headers } = await downloadReport(format)
      const disposition = headers.get('content-disposition') || ''
      const filenameMatch = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i)
      const filename = decodeURIComponent(filenameMatch?.[1] || filenameMatch?.[2] || `retailiq-report.${format === 'excel' ? 'xlsx' : format}`)
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl; anchor.download = filename; document.body.appendChild(anchor); anchor.click(); anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
      setDownloadState({ loading: '', error: '', success: `${format.toUpperCase()} report download started.` })
    } catch (issue) { setDownloadState({ loading: '', error: issue.message || 'Report download failed.', success: '' }) }
  }
  const hasAnalysis = Boolean(analysis)
  return <>
    <PageHeading eyebrow="REPORTS & EXPORTS" title="A clear view to share." description="Review a summary of the active saved analysis and choose an export format." action={<button className="button button-primary workspace-button" onClick={() => exportBackendReport('pdf')} disabled={!hasAnalysis || Boolean(downloadState.loading)}><ArrowDownToLine size={15}/> {downloadState.loading === 'pdf' ? 'Downloading…' : 'Download PDF'}</button>} />
    {loadError && <div className="inline-alert is-error" role="alert">{loadError}</div>}
    {!snapshot && !loadError && <div className="association-page-state" role="status">Loading report data…</div>}
    {snapshot && !hasAnalysis && <div className="association-empty-state"><div><FileText size={23}/></div><span className="panel-eyebrow">NO COMPLETED ANALYSIS</span><h2>Run an analysis before creating a report.</h2><p>Report downloads use the current active analysis.</p><a href="/app/setup">Open Analysis Setup</a></div>}
    {hasAnalysis && <>
      <div className="demo-notice"><Sparkles size={15}/><span>Report preview is based on the active saved analysis; backend exports use the same current analysis.</span></div>
      <div className="report-toolbar"><div className="report-analysis-select"><span>REPORT FOR</span><strong>Analysis #{analysis.id}</strong><small>{snapshot.activeDataset?.filename} · {new Date(analysis.created_at).toLocaleString()}</small></div><div><button className="button button-primary workspace-button" onClick={() => window.print()}><Printer size={15}/> Print report</button></div></div>
      {downloadState.error && <div className="inline-alert is-error" role="alert">{downloadState.error}</div>}
      {downloadState.success && <div className="inline-alert is-success" role="status"><Check size={15}/> {downloadState.success}</div>}
      <section className="report-preview" aria-label="Printable analysis report"><header className="report-cover"><div><span className="report-brand-mark"><FileText size={16}/> RETAILIQ · ANALYSIS BRIEF</span><h2>Analysis #{analysis.id}</h2><p>Market basket results for the active saved dataset.</p></div><div className="report-cover-meta"><span>DATASET<strong>{snapshot.activeDataset?.filename}</strong></span><span>PREPARED<strong>{new Date(analysis.created_at).toLocaleDateString()}</strong></span><Badge tone="bronze">Saved analysis</Badge></div></header>
        <div className="stats-grid report-stats"><StatCard label="Transactions analysed" value={Number(snapshot.summary?.total_transactions || 0).toLocaleString()} note="active dataset"/><StatCard label="Frequent itemsets" value={itemsetCount} note="saved results"/><StatCard label="Association rules" value={ruleCount} note="saved results"/><StatCard label="Highest lift" value={`${topLift.toFixed(2)}×`} note={topLift ? 'in returned rules' : 'no rules returned'}/></div>
        <div className="report-charts"><Panel title="Dataset activity" eyebrow="TRANSACTIONS BY UPLOAD">{trend.length > 1 ? <TrendChart data={trend} compact/> : <p className="muted-copy">Upload more datasets to compare transaction counts.</p>}</Panel><Panel title="Products in frequent itemsets" eyebrow="PRODUCT SIGNALS">{productCounts.length ? <CategoryChart items={productCounts}/> : <p className="muted-copy">No frequent itemsets were returned.</p>}</Panel></div>
        <Panel title="Rules with a strong signal" eyebrow="SELECT ASSOCIATIONS" className="report-rules"><div className="report-rule-rows">{[...(snapshot.rules || [])].sort((a, b) => b.lift - a.lift).slice(0, 4).map((rule) => <div key={rule.id}><span>{rule.algorithm || 'Rule'}</span><strong>{rule.antecedent.join(' + ')} <ArrowRight size={14}/> {rule.consequent.join(' + ')}</strong><span>{(rule.support * 100).toFixed(1)}% support</span><span>{(rule.confidence * 100).toFixed(1)}% confidence</span><Badge tone="bronze">Lift {rule.lift.toFixed(2)}</Badge></div>)}</div></Panel>
        <div className="report-footnote"><span>Prepared by RetailIQ · Analysis #{analysis.id}</span><span>Associations describe co-occurrence and do not establish causation.</span></div>
      </section>
      <div className="report-export-grid"><Panel title="Share this view" eyebrow="EXPORT OPTIONS"><p className="muted-copy">Download a report generated by the RetailIQ backend or print this analysis summary.</p><div className="export-actions"><button className="button button-outline workspace-button" disabled={Boolean(downloadState.loading)} onClick={() => exportBackendReport('csv')}><ArrowDownToLine size={15}/> {downloadState.loading === 'csv' ? 'Downloading…' : 'Download CSV'}</button><button className="button button-outline workspace-button" disabled={Boolean(downloadState.loading)} onClick={() => exportBackendReport('excel')}><ArrowDownToLine size={15}/> {downloadState.loading === 'excel' ? 'Downloading…' : 'Download Excel'}</button></div></Panel></div>
    </>}
  </>
}
