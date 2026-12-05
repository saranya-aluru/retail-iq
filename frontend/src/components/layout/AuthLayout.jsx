import { ArrowLeft, ArrowRight, ShoppingBasket } from 'lucide-react'
import '../../styles/Auth.css'

const copyrightYear = new Date().getFullYear()

export default function AuthLayout({ children, title, subtitle, mode, onNavigate }) {
  const routeTo = (path) => (event) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <a className="auth-brand" href="/" onClick={routeTo('/')}><ShoppingBasket size={39} strokeWidth={1.45} aria-hidden="true" /><span>RetailIQ</span></a>
        <a className="auth-return" href="/#home" onClick={routeTo('/#home')}><ArrowLeft size={16} aria-hidden="true" /> Back to home</a>
      </header>
      <div className="auth-layout">
        <aside className="auth-story">
          <span className="auth-kicker"><i />A clearer view of every customer journey</span>
          <p className="auth-story-quote">Every basket<br />holds a <em>connection.</em></p>
          <div className="auth-story-rule" />
          <p className="auth-story-note">Bring the relationships between products into focus—and make your next retail decision with greater clarity.</p>
          <span className="auth-story-index">Retail intelligence, considered.</span>
        </aside>
        <section className="auth-panel" aria-labelledby="auth-title">
          <div className="auth-panel-top"><span>{mode === 'login' ? 'Workspace access' : 'Create your account'}</span><span className="auth-step-mark">RetailIQ</span></div>
          <h1 id="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <div className="auth-switch">{mode === 'login' ? <>New to RetailIQ? <a href="/signup" onClick={routeTo('/signup')}>Create an account <ArrowRight size={14} aria-hidden="true" /></a></> : <>Already have an account? <a href="/login" onClick={routeTo('/login')}>Log in <ArrowRight size={14} aria-hidden="true" /></a></>}</div>
          <p className="auth-integration-note">Secure account access will be connected to your RetailIQ workspace.</p>
        </section>
      </div>
      <footer className="auth-footer"><span>© {copyrightYear} RetailIQ</span><span>Thoughtful intelligence for modern retail.</span></footer>
    </main>
  )
}
