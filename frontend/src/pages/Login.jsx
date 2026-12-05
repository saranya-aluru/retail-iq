import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../components/layout/AuthLayout.jsx'
import { getUserProfile, saveUserProfile } from '../services/userProfile.js'

export default function Login({ onNavigate }) {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const email = event.currentTarget.elements.email.value.trim().toLowerCase()
    const existingProfile = getUserProfile()
    saveUserProfile({ email, name: existingProfile?.email === email ? existingProfile.name : '' })
    setMessage('Opening the demo workspace…')
    window.setTimeout(() => onNavigate?.('/app/overview'), 300)
  }

  return (
    <AuthLayout mode="login" title="Welcome back." subtitle="Sign in to continue exploring your customer baskets." onNavigate={onNavigate}>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field"><span>Work email</span><input type="email" name="email" autoComplete="email" placeholder="you@company.com" required /></label>
        <label className="auth-field"><span>Password</span><span className="password-wrap"><input type={showPassword ? 'text' : 'password'} name="password" autoComplete="current-password" placeholder="Enter your password" required /><button className="password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
        <button className="auth-submit" type="submit">Log in <ArrowRight size={17} aria-hidden="true" /></button>
        {message && <p className="auth-form-message" role="status">{message}</p>}
      </form>
    </AuthLayout>
  )
}
