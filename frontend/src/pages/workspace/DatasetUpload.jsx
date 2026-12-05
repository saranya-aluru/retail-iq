import { useRef, useState } from 'react'
import { ArrowRight, Check, FileSpreadsheet, FileUp, Info, RotateCcw, X } from 'lucide-react'
import { submitDataset } from '../../services/workspaceService.js'
import { Badge, PageHeading, Panel } from '../../components/workspace/WorkspacePrimitives.jsx'

function formatSize(bytes) { return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB` }

export default function DatasetUpload() {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [dataset, setDataset] = useState(null)
  const [error, setError] = useState('')
  const [processing, setProcessing] = useState(false)
  const pick = (candidate) => {
    setError(''); setDataset(null)
    if (!candidate) return
    if (!candidate.name.toLowerCase().endsWith('.csv')) { setFile(null); setError('This file type isn’t supported. Please choose a .csv file.'); return }
    setFile(candidate)
  }
  const startUpload = async () => {
    if (!file) return
    setProcessing(true); setError('')
    try {
      const result = await submitDataset(file)
      setDataset({ name: result.filename || file.name, report: result.cleaning_report || {} })
      window.dispatchEvent(new Event('retailiq:data-changed'))
    } catch (issue) { setError(issue.message || 'Upload failed. Please try again.') }
    finally { setProcessing(false) }
  }
  const report = dataset?.report || {}
  return <>
    <PageHeading eyebrow="DATA MANAGEMENT" title="Bring your baskets into focus." description="Upload a transaction CSV to prepare it for exploration and analysis." />
    <div className="demo-notice"><Info size={15}/><span>Your CSV is validated and processed by the RetailIQ backend. Raw CSV files are not stored.</span></div>
    <div className="upload-layout">
      <Panel title="Add a transaction file" eyebrow="CSV UPLOAD" className="upload-panel">
        {!dataset ? <>
          <div className={`dropzone${dragging ? ' is-dragging' : ''}${file ? ' has-file' : ''}`} onDragEnter={(event) => { event.preventDefault(); setDragging(true) }} onDragOver={(event) => event.preventDefault()} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); pick(event.dataTransfer.files?.[0]) }}>
            <input ref={inputRef} type="file" accept=".csv,text/csv" hidden onChange={(event) => pick(event.target.files?.[0])}/>
            <span className="dropzone-icon"><FileUp size={22}/></span><h2>{file ? file.name : 'Drop your CSV file here'}</h2><p>{file ? `${formatSize(file.size)} · Ready to upload` : 'or choose a file from your computer'}</p>
            {!file && <button type="button" className="button button-outline workspace-button" onClick={() => inputRef.current?.click()}>Browse files <ArrowRight size={15}/></button>}
            {file && <div className="selected-file"><span><FileSpreadsheet size={17}/>{formatSize(file.size)}</span><button type="button" aria-label="Remove selected file" onClick={() => setFile(null)}><X size={16}/></button></div>}
          </div>
          {error && <div className="inline-alert is-error" role="alert"><X size={15}/>{error}</div>}
          {processing && <div className="upload-progress" role="status"><div><span>Uploading and processing your file</span><strong>…</strong></div><div className="progress-track"><i className="is-loading"/></div><small>Waiting for the backend to validate and prepare the dataset…</small></div>}
          <div className="upload-actions"><button type="button" className="button button-primary workspace-button" disabled={!file || processing} onClick={startUpload}>{processing ? 'Uploading…' : 'Upload dataset'} <ArrowRight size={15}/></button></div>
        </> : <div className="upload-success" role="status"><span className="success-mark"><Check size={24}/></span><Badge tone="sage">Ready to explore</Badge><h2>{dataset.name}</h2><p>Your dataset was uploaded and saved. It is now the active dataset for analysis.</p><div className="upload-metadata"><span><strong>{Number(report.unique_transactions || 0).toLocaleString()}</strong> transactions</span><span><strong>{report.unique_products || 0}</strong> unique products</span><span><strong>{report.removed_rows || 0}</strong> rows removed</span></div><div className="upload-actions"><a className="button button-primary workspace-button" href="/app/explorer">Explore dataset <ArrowRight size={15}/></a><button type="button" className="text-action" onClick={() => { setDataset(null); setFile(null) }}><RotateCcw size={14}/> Upload another</button></div></div>}
      </Panel>
      <aside className="upload-aside"><Panel title="A clear starting point" eyebrow="FILE GUIDE"><p className="muted-copy">RetailIQ reads transaction-level data and looks for products that appear together.</p><ul className="requirements-list"><li><Check size={15}/><span><strong>CSV format</strong><small>Processed by the FastAPI upload endpoint</small></span></li><li><Check size={15}/><span><strong>Transaction data</strong><small>Required columns are validated by the backend</small></span></li><li><Check size={15}/><span><strong>Product names included</strong><small>Backend preprocessing prepares each basket</small></span></li></ul><div className="schema-note"><span>MULTIPART FIELD</span><code>file</code></div></Panel><div className="upload-privacy"><Info size={16}/><span><strong>Private by design</strong><small>Dataset metadata and cleaned transaction data are persisted for analysis.</small></span></div></aside>
    </div>
    {dataset && <Panel title="Cleaning summary" eyebrow="SAVED DATASET" className="upload-preview"><div className="preview-lines"><div><span>Original rows</span><span>{report.original_rows ?? '—'}</span></div><div><span>Cleaned rows</span><span>{report.cleaned_rows ?? '—'}</span></div><div><span>Unique transactions</span><span>{report.unique_transactions ?? '—'}</span></div><div><span>Unique products</span><span>{report.unique_products ?? '—'}</span></div></div></Panel>}
  </>
}
