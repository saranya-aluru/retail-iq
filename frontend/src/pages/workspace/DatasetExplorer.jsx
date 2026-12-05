import { useEffect, useMemo, useState } from 'react'
import { Columns3, Database, Filter } from 'lucide-react'
import { Badge, PageHeading, Panel, StatCard } from '../../components/workspace/WorkspacePrimitives.jsx'
import DataTable from '../../components/workspace/DataTable.jsx'
import { getWorkspaceSnapshot } from '../../services/workspaceService.js'

export default function DatasetExplorer() {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let current = true
    getWorkspaceSnapshot().then((data) => { if (current) setSnapshot(data) }).catch((issue) => { if (current) setError(issue.message) })
    return () => { current = false }
  }, [])
  const dataset = snapshot?.activeDataset
  const summary = snapshot?.summary
  const rows = useMemo(() => (snapshot?.products || []).map((name, index) => ({ id: index + 1, name })), [snapshot?.products])
  const columns = [{ key: 'id', label: 'Product #' }, { key: 'name', label: 'Product name', render: (name) => <span className="table-product-list"><i>{name}</i></span> }]
  const datasetColumns = [{ key: 'id', label: 'Dataset ID' }, { key: 'filename', label: 'Filename' }, { key: 'unique_transactions', label: 'Transactions' }, { key: 'unique_products', label: 'Products' }, { key: 'upload_timestamp', label: 'Uploaded', render: (value) => new Date(value).toLocaleString() }]
  return <>
    <PageHeading eyebrow="DATA MANAGEMENT" title="Explore your dataset." description="Understand the shape and quality of the transactions behind your analysis." />
    {error && <div className="inline-alert is-error" role="alert">{error}</div>}
    {!snapshot && !error && <div className="association-page-state" role="status">Loading saved datasets…</div>}
    {snapshot && !dataset && <div className="association-empty-state"><div><Database size={23}/></div><span className="panel-eyebrow">NO DATASET UPLOADED</span><h2>Upload a dataset to explore its products.</h2><p>Saved datasets will appear here after a CSV upload.</p><a href="/app/upload">Upload a dataset</a></div>}
    {dataset && <>
      <div className="dataset-status-line"><Badge tone="sage">Active dataset</Badge><span>{dataset.filename}</span><span>·</span><span>{new Date(dataset.upload_timestamp).toLocaleString()}</span><span className="mock-label">Dataset #{dataset.id}</span></div>
      <div className="stats-grid explorer-stats"><StatCard label="Transactions" value={Number(summary?.total_transactions ?? dataset.unique_transactions).toLocaleString()} note="unique transactions" icon={Database}/><StatCard label="Products" value={summary?.total_products ?? dataset.unique_products} note="distinct products"/><StatCard label="Cleaned rows" value={Number(dataset.cleaned_rows).toLocaleString()} note="rows retained" icon={Columns3}/><StatCard label="Rows removed" value={Number(dataset.removed_rows).toLocaleString()} note="during preprocessing" icon={Filter}/></div>
      <div className="explorer-grid"><Panel title="Dataset structure" eyebrow="FILE PROFILE" className="dataset-profile"><div className="profile-details"><div><span>File name</span><strong>{dataset.filename}</strong></div><div><span>Dataset ID</span><strong>{dataset.id}</strong></div><div><span>Uploaded</span><strong>{new Date(dataset.upload_timestamp).toLocaleString()}</strong></div><div><span>Original rows</span><strong>{Number(dataset.original_rows).toLocaleString()}</strong></div></div><div className="quality-meter"><div><span>Rows retained after cleaning</span><strong>{dataset.original_rows ? `${((dataset.cleaned_rows / dataset.original_rows) * 100).toFixed(1)}%` : '—'}</strong></div><i><b style={{ width: `${dataset.original_rows ? Math.min(100, (dataset.cleaned_rows / dataset.original_rows) * 100) : 0}%` }}/></i></div><div className="column-pills"><span><Columns3 size={13}/>Transaction count: {summary?.total_transactions ?? dataset.unique_transactions}</span><span><Columns3 size={13}/>Product columns: {summary?.total_product_columns ?? '—'}</span></div></Panel><Panel title="At a glance" eyebrow="SAVED DATASET" className="dataset-glance"><div className="dataset-glance-big"><strong>{dataset.unique_transactions ? (dataset.cleaned_rows / dataset.unique_transactions).toFixed(1) : '—'}</strong><span>cleaned rows per transaction</span></div><div className="glance-pairs"><span>Unique transactions<strong>{dataset.unique_transactions}</strong></span><span>Unique products<strong>{dataset.unique_products}</strong></span><span>Import status<strong>Saved</strong></span></div></Panel></div>
      <Panel title="Products in this dataset" eyebrow={`PRODUCTS · ${rows.length}`} className="transaction-table-panel"><DataTable columns={columns} rows={rows} searchKeys={['name']} pageSize={8} empty="No products were returned for this dataset." searchPlaceholder="Search products"/></Panel>
      <Panel title="Saved datasets" eyebrow={`${snapshot.datasets.length} DATASETS`} className="transaction-table-panel"><DataTable columns={datasetColumns} rows={snapshot.datasets} searchKeys={['filename', 'id']} pageSize={6} empty="No datasets have been saved." searchPlaceholder="Search saved datasets"/></Panel>
    </>}
  </>
}
