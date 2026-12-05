import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import AuthLayout from '../components/layout/AuthLayout.jsx'
import { saveUserProfile } from '../services/userProfile.js'

export default function SignUp({ onNavigate }) {
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const password = form.elements.password.value
    const confirmPassword = form.elements.confirmPassword.value
    if (password !== confirmPassword) {
      setHasError(true)
      setMessage('Those passwords do not match. Please check them and try again.')
      return
    }
    saveUserProfile({ name: form.elements.name.value, email: form.elements.email.value })
    setHasError(false)
    setMessage('Your demo workspace is ready. No information has been sent.')
    window.setTimeout(() => onNavigate?.('/app/overview'), 450)
  }

  return (
    <AuthLayout mode="signup" title="Make room for insight." subtitle="Create your RetailIQ account to start finding the patterns in every basket." onNavigate={onNavigate}>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="auth-field"><span>Your name</span><input type="text" name="name" autoComplete="name" placeholder="Name" required /></label>
        <label className="auth-field"><span>Work email</span><input type="email" name="email" autoComplete="email" placeholder="you@company.com" required /></label>
        <label className="auth-field"><span>Create password</span><span className="password-wrap"><input type={showPassword ? 'text' : 'password'} name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required /><button className="password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
        <label className="auth-field"><span>Confirm password</span><input type={showPassword ? 'text' : 'password'} name="confirmPassword" autoComplete="new-password" placeholder="Enter your password again" minLength={8} required /></label>
        <button className="auth-submit" type="submit">Create account <ArrowRight size={17} aria-hidden="true" /></button>
        {message && <p className={hasError ? 'auth-form-message is-error' : 'auth-form-message'} role={hasError ? 'alert' : 'status'}>{message}</p>}
      </form>
    </AuthLayout>
  )
}
