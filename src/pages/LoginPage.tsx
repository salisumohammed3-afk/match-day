import { useState } from 'react'
import { Mail, Loader2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export function LoginPage() {
  const { signInWithEmail, signInWithGoogle } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setError(null)

    const { error } = await signInWithEmail(email.trim())
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  const handleGoogle = async () => {
    setError(null)
    const { error } = await signInWithGoogle()
    if (error) setError(error.message)
  }

  return (
    <div className="min-h-screen bg-united-bg flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-united-red mx-auto mb-4 flex items-center justify-center shadow-lg shadow-united-red/20">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Match Day</h1>
          <p className="text-united-text-muted text-sm mt-1">Man United Edition</p>
        </div>

        {sent ? (
          <div className="bg-united-card rounded-2xl p-6 border border-united-border text-center">
            <Mail size={32} className="text-united-gold mx-auto mb-3" />
            <h2 className="text-white font-semibold mb-1">Check your email</h2>
            <p className="text-united-text-muted text-sm">
              We sent a magic link to <strong className="text-united-text">{email}</strong>
            </p>
            <button
              onClick={() => setSent(false)}
              className="mt-4 text-xs text-united-text-muted hover:text-united-red transition-colors"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <div className="bg-united-card rounded-2xl p-6 border border-united-border">
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-united-bg text-white rounded-xl px-4 py-3 text-sm border border-united-border focus:border-united-red focus:outline-none placeholder:text-united-text-muted"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-united-red text-white rounded-xl px-4 py-3 text-sm font-semibold hover:bg-united-red-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                {loading ? 'Sending...' : 'Sign in with Magic Link'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-united-border" />
              <span className="text-xs text-united-text-muted">or</span>
              <div className="flex-1 h-px bg-united-border" />
            </div>

            <button
              onClick={handleGoogle}
              className="w-full bg-white text-gray-800 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>

            {error && (
              <p className="mt-3 text-xs text-united-red text-center">{error}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
