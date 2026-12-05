import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react'

export function PageHeading({ eyebrow, title, description, action, children }) {
  return <div className="page-heading"><div><div className="page-eyebrow">{eyebrow || 'RETAILIQ ANALYTICS'}</div><h1>{title}</h1>{description && <p>{description}</p>}{children}</div>{action && <div className="page-heading-action">{action}</div>}</div>
}
export function StatCard({ label, value, note, trend, icon: Icon }) {
  return <article className="stat-card"><div className="stat-card-top"><span>{label}</span>{Icon && <span className="stat-icon"><Icon size={17}/></span>}</div><strong className="stat-value">{value}</strong><div className="stat-note">{trend && <span className={trend > 0 ? 'trend-up' : 'trend-down'}>{trend > 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {Math.abs(trend)}%</span>}{note}</div></article>
}
export function Panel({ title, eyebrow, action, children, className = '' }) { return <section className={`workspace-panel ${className}`}><header className="panel-header"><div>{eyebrow && <span className="panel-eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>{action}</header>{children}</section> }
export function MetricInfo({ label, text }) { return <span className="metric-info" title={text} tabIndex="0" aria-label={`${label}: ${text}`}><Info size={13}/></span> }
export function Badge({ children, tone = 'neutral' }) { return <span className={`status-badge is-${tone}`}>{children}</span> }
export function Select({ label, value, onChange, options, ariaLabel }) { return <label className="workspace-select-label"><span>{label}</span><select aria-label={ariaLabel || label} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option value={option.value ?? option} key={option.value ?? option}>{option.label ?? option}</option>)}</select></label> }
