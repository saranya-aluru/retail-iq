const PROFILE_KEY = 'retailiq.profile'

export function getUserProfile() {
  try {
    const profile = JSON.parse(window.localStorage.getItem(PROFILE_KEY) || 'null')
    return profile && typeof profile === 'object' ? profile : null
  } catch {
    return null
  }
}

export function saveUserProfile({ name = '', email = '' }) {
  const profile = { name: name.trim(), email: email.trim().toLowerCase() }
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    window.dispatchEvent(new Event('retailiq:profile-changed'))
  } catch {
    // The workspace can still open if browser storage is unavailable.
  }
  return profile
}
