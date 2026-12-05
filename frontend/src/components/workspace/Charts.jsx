import { useId } from 'react'

export function TrendChart({ data, compact = false, measure = 'transactions' }) {
  const gradientId = useId().replace(/:/g, '')
  const width = 760, height = compact ? 180 : 240, pad = { top: 15, right: 14, bottom: 28, left: 36 }
  const values = data.map((item) => item[measure])
  const margin = measure === 'revenue' ? 900 : 50
  const min = Math.min(...values) - margin
  const max = Math.max(...values) + margin * .6
  const x = (index) => pad.left + index * (width - pad.left - pad.right) / (data.length - 1)
  const y = (value) => pad.top + (max - value) * (height - pad.top - pad.bottom) / (max - min)
  const line = data.map((item, index) => `${index ? 'L' : 'M'}${x(index)},${y(item[measure])}`).join(' ')
  const area = `${line} L${x(data.length - 1)},${height - pad.bottom} L${x(0)},${height - pad.bottom} Z`
  return <div className="chart-frame"><svg className="trend-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weekly transaction trend">
    <defs><linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#a77a4e" stopOpacity=".22"/><stop offset="100%" stopColor="#a77a4e" stopOpacity="0"/></linearGradient></defs>
    {[0, 1, 2, 3].map((tick) => { const value = min + (max - min) * tick / 3; const label = measure === 'revenue' ? `$${Math.round(value / 1000)}k` : Math.round(value); return <g key={tick}><line x1={pad.left} x2={width - pad.right} y1={y(value)} y2={y(value)} stroke="#e9ded2" strokeDasharray="3 5"/><text x={pad.left - 8} y={y(value) + 4} textAnchor="end">{label}</text></g>})}
    <path d={area} fill={`url(#${gradientId})`}/><path d={line} fill="none" stroke="#8b603c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
    {data.map((item, index) => <g key={item.label} className="chart-point"><circle cx={x(index)} cy={y(item[measure])} r="11" fill="transparent"><title>{item.label}: {measure === 'revenue' ? `$${item.revenue.toLocaleString()} revenue` : `${item.transactions} transactions`}</title></circle><circle cx={x(index)} cy={y(item[measure])} r="3.5" fill="#8b603c"/><text x={x(index)} y={height - 7} textAnchor="middle">{index % 2 === 0 ? item.label.slice(0, 3) : ''}</text></g>)}
  </svg></div>
}

export function CategoryChart({ items }) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  const colors = ['#79523a', '#a77a4e', '#c6a27f', '#8d9270', '#d9bfa6']
  return <div className="category-chart"><div className="donut-wrap"><svg viewBox="0 0 160 160" role="img" aria-label="Product appearances across frequent itemsets"><circle cx="80" cy="80" r="58" fill="none" stroke="#eadfd3" strokeWidth="18"/>{items.map((item, index) => { const length = 364 * item.count / total; const offset = items.slice(0, index).reduce((sum, previous) => sum + 364 * previous.count / total, 0); return <circle key={item.name} cx="80" cy="80" r="58" fill="none" stroke={colors[index % colors.length]} strokeWidth="18" strokeDasharray={`${length} ${364 - length}`} strokeDashoffset={-offset} transform="rotate(-90 80 80)"><title>{item.name}: {Math.round(item.count / total * 100)}%</title></circle> })}</svg><div className="donut-center"><strong>{items.length}</strong><span>products</span></div></div><ul className="chart-legend">{items.map((item, index) => <li key={item.name}><i style={{ background: colors[index % colors.length] }}/><span>{item.name}</span><strong>{Math.round(item.count / total * 100)}%</strong></li>)}</ul></div>
}
