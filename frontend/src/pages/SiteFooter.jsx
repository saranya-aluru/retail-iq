import { ArrowUpRight, ShoppingBasket } from 'lucide-react'

const copyrightYear = new Date().getFullYear()
const footerLinks = [
  { label: 'Home', href: '#home' }, { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' }, { label: 'About', href: '#about' },
]

export default function SiteFooter({ onNavigate }) {
  const routeTo = (path) => (event) => {
    if (!onNavigate) return
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <footer id="footer" className="site-footer">
      <div className="section-shell footer-main">
        <div className="footer-brand-block">
          <a className="footer-brand" href="#home"><ShoppingBasket size={33} strokeWidth={1.4} aria-hidden="true" /><span>RetailIQ</span></a>
          <p>Every basket has a story.<br />Make the relationships easier to see.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation"><span className="footer-label">Explore</span>{footerLinks.map((link) => <a href={link.href} key={link.label}>{link.label}</a>)}</nav>
        <div className="footer-account"><span className="footer-label">Your workspace</span><a href="/login" onClick={routeTo('/login')}>Log in <ArrowUpRight size={15} aria-hidden="true" /></a><a href="/signup" onClick={routeTo('/signup')}>Create an account <ArrowUpRight size={15} aria-hidden="true" /></a></div>
        <a className="back-to-top" href="#home" aria-label="Back to top">↑</a>
      </div>
      <div className="section-shell footer-bottom"><span>© {copyrightYear} RetailIQ</span><span>Thoughtful intelligence for modern retail.</span></div>
    </footer>
  )
}
