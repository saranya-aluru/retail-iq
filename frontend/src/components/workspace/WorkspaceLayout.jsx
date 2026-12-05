import { useEffect, useState } from 'react'
import { Activity, ArrowRight, BarChart3, ChevronDown, Database, FileBarChart2, LayoutDashboard, Menu, Network, PanelLeftClose, PanelLeftOpen, ShoppingBasket, Sparkles, Upload } from 'lucide-react'
import AIAdvisor from './AIAdvisor.jsx'
import { getWorkspaceSnapshot } from '../../services/workspaceService.js'
import { getUserProfile } from '../../services/userProfile.js'

const items = [
  ['overview', 'Overview', LayoutDashboard], ['upload', 'Upload Dataset', Upload], ['explorer', 'Dataset Explorer', Database],
  ['setup', 'Analysis Setup', Activity], ['results', 'Analysis Results', BarChart3], ['network', 'Product Network', Network],
  ['bundles', 'Bundle Studio', ShoppingBasket], ['reports', 'Reports', FileBarChart2],
]
const titles = Object.fromEntries(items.map(([key, label]) => [key, label]))

export default function WorkspaceLayout({ path, onNavigate, children }) {
  const requestedPage = path.split('/')[2]
  const current = items.some(([key]) => key === requestedPage) ? requestedPage : 'overview'
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [snapshot, setSnapshot] = useState(null)
  const [profile, setProfile] = useState(getUserProfile)
  useEffect(() => {
    let current = true
    const refresh = () => getWorkspaceSnapshot().then((data) => { if (current) setSnapshot(data) }).catch(() => { if (current) setSnapshot(null) })
    refresh()
    window.addEventListener('retailiq:data-changed', refresh)
    return () => { current = false; window.removeEventListener('retailiq:data-changed', refresh) }
  }, [])
  useEffect(() => {
    const refreshProfile = () => setProfile(getUserProfile())
    window.addEventListener('retailiq:profile-changed', refreshProfile)
    return () => window.removeEventListener('retailiq:profile-changed', refreshProfile)
  }, [])
  const datasetName = snapshot?.activeDataset?.filename || (snapshot ? 'No dataset uploaded' : 'Loading dataset…')
  const itemsetCount = snapshot?.activeAnalysis?.algorithms?.reduce((sum, result) => sum + result.total_itemsets, 0) || 0
  const profileName = profile?.name || profile?.email || 'Workspace user'
  const profileMonogram = profile?.name
    ? profile.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
    : (profile?.email || 'WU').slice(0, 2).toUpperCase()
  const go = (key) => (event) => { event.preventDefault(); onNavigate(`/app/${key}`); setMobileOpen(false) }
  return <div className={`workspace-shell${collapsed ? ' sidebar-collapsed' : ''}`}>
    {mobileOpen && <button className="workspace-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`workspace-sidebar${mobileOpen ? ' is-open' : ''}`}>
      <a className="workspace-brand" href="/app/overview" onClick={go('overview')}><ShoppingBasket size={28} strokeWidth={1.5} /><span>RetailIQ</span></a>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="workspace-nav" aria-label="Workspace navigation">
        {items.map(([key, label, Icon]) => <a key={key} href={`/app/${key}`} onClick={go(key)} className={`workspace-nav-link${current === key ? ' is-active' : ''}`} aria-current={current === key ? 'page' : undefined} aria-label={label} title={collapsed ? label : undefined}><Icon size={18} strokeWidth={1.7} /><span>{label}</span>{key === 'results' && itemsetCount > 0 && <span className="nav-count">{itemsetCount}</span>}</a>)}
      </nav>
      <a className="sidebar-dataset" href="/app/explorer" onClick={go('explorer')}><span className="status-dot"/><div><strong>{datasetName}</strong><small>{snapshot?.activeDataset ? `Active dataset · #${snapshot.activeDataset.id}` : 'No active dataset'}</small></div><ChevronDown size={15}/></a>
      <div className="sidebar-bottom"><div className="sidebar-help"><Sparkles size={16}/><span>Insights, made useful.</span></div><a href="/" onClick={(event) => { event.preventDefault(); onNavigate('/') }} className="sidebar-public-link">← Public website</a></div>
    </aside>
    <div className="workspace-main">
      <header className="workspace-topbar">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19}/></button>
        <button className="icon-button sidebar-toggle" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen size={18}/> : <PanelLeftClose size={18}/>}</button>
        <div className="topbar-title"><span>RETAILIQ WORKSPACE</span><strong>{titles[current] || 'Overview'}</strong></div>
        <div className="topbar-spacer"/>
        <a className="topbar-dataset" href="/app/explorer" onClick={go('explorer')} aria-label="Open active dataset"><span className="status-dot"/><span>{datasetName}</span><ChevronDown size={14}/></a>
        <div className="profile-menu-wrap"><button className="profile-button" aria-label="Account menu" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}><span className="profile-monogram">{profileMonogram}</span><span className="profile-name" title={profileName}>{profileName}</span><ChevronDown size={14}/></button>{profileOpen && <div className="profile-menu"><strong>{profileName}</strong><span>{profile?.email || 'Profile is stored in this browser'}</span><button type="button" onClick={() => { setProfileOpen(false); onNavigate('/') }}>Return to public website <ArrowRight size={13}/></button></div>}</div>
      </header>
      <main className="workspace-content" key={current}>{children}</main>
    </div>
    <AIAdvisor page={titles[current] || 'Overview'} onNavigate={onNavigate}/>
  </div>
}
