import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import WorkspaceHome from './pages/WorkspaceHome.jsx'
import Login from './pages/Login.jsx'
import SignUp from './pages/SignUp.jsx'
import WorkspaceLayout from './components/workspace/WorkspaceLayout.jsx'
import Overview from './pages/workspace/Overview.jsx'
import DatasetUpload from './pages/workspace/DatasetUpload.jsx'
import DatasetExplorer from './pages/workspace/DatasetExplorer.jsx'
import AnalysisSetup from './pages/workspace/AnalysisSetup.jsx'
import AnalysisResults from './pages/workspace/AnalysisResults.jsx'
import ProductNetwork from './pages/workspace/ProductNetwork.jsx'
import BundleStudio from './pages/workspace/BundleStudio.jsx'
import Reports from './pages/workspace/Reports.jsx'
import './pages/Sections.css'
import './styles/workspace.css'
import './styles/workspace-pages.css'
import './styles/workspace-responsive.css'
import './styles/workspace-overrides.css'

const workspacePages = {
  overview: Overview,
  upload: DatasetUpload,
  explorer: DatasetExplorer,
  setup: AnalysisSetup,
  results: AnalysisResults,
  network: ProductNetwork,
  bundles: BundleStudio,
  reports: Reports,
}
const titles = { overview: 'Overview', upload: 'Upload Dataset', explorer: 'Dataset Explorer', setup: 'Analysis Setup', results: 'Analysis Results', network: 'Product Network', bundles: 'Bundle Studio', reports: 'Reports' }

export default function App() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const syncPath = () => setPath(window.location.pathname)
    window.addEventListener('popstate', syncPath)
    return () => window.removeEventListener('popstate', syncPath)
  }, [])
  useEffect(() => {
    const pageKey = path.split('/')[2] || 'overview'
    const pageTitle = titles[pageKey]
    document.title = path.startsWith('/app') ? `${pageTitle || 'Overview'} · RetailIQ Workspace` : path === '/login' ? 'Log In · RetailIQ' : ['/signup', '/register'].includes(path) ? 'Sign Up · RetailIQ' : path === '/discover' ? 'Discover RetailIQ' : 'RetailIQ — Every Basket Tells a Story'
  }, [path])

  const navigate = (destination) => {
    const nextPath = destination === '/register' ? '/signup' : destination
    window.history.pushState({}, '', nextPath)
    setPath(window.location.pathname)
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const target = window.location.hash && document.querySelector(window.location.hash)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else window.scrollTo(0, 0)
    }))
  }

  if (path === '/login') return <Login onNavigate={navigate} />
  if (path === '/signup' || path === '/register') return <SignUp onNavigate={navigate} />
  // The ZIP landing page includes its complete stylesheet and 3D scene. Use it
  // as the default landing page; keep the pre-existing landing component
  // available at /classic so neither implementation is discarded.
  if (path === '/' || path === '/discover') return <WorkspaceHome onNavigate={navigate} />
  if (path === '/classic') return <Home />
  if (path.startsWith('/app')) {
    const pageKey = path.split('/')[2] || 'overview'
    const Page = workspacePages[pageKey] || Overview
    return <WorkspaceLayout path={path} onNavigate={navigate}><Page onNavigate={navigate} /></WorkspaceLayout>
  }
  return <WorkspaceHome onNavigate={navigate} />
}
