import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { useRouter } from 'next/router'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { data } = await axios.post(process.env.NEXT_PUBLIC_API_URL + '/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      router.push('/dashboard')
    } catch (err: any) {
      if (err.response?.data?.message) setError(err.response.data.message)
      else setError('Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="relative flex items-center justify-center min-h-screen overflow-hidden bg-[#0d1a14]"
      style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0d1a14] to-[#183c2b] opacity-95"></div>

      {/* Animated faint chart watermark */}
      <div className="absolute inset-0 opacity-10">
        <svg
          viewBox="0 0 1440 320"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full animate-pulse"
        >
          <path
            fill="none"
            stroke="#19e69b"
            strokeWidth="1"
            d="M0,160 L120,180 L240,130 L360,200 L480,100 L600,150 L720,70 L840,160 L960,110 L1080,190 L1200,130 L1320,170 L1440,120"
          />
        </svg>
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 flex items-center justify-between border-b border-[#24473a] px-8 py-3 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-3 text-white">
          <div className="size-4">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M4 42.4379C4 42.4379 14.0962 36.0744 24 41.1692C35.0664 46.8624 44 42.2078 44 42.2078L44 7.01134C44 7.01134 35.068 11.6577 24.0031 5.96913C14.0971 0.876274 4 7.27094 4 7.27094L4 42.4379Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <Link href="/" className="text-white text-lg font-semibold tracking-tight">
            CausalCast
          </Link>
        </div>
        <Link
          href="/signup"
          className="flex items-center justify-center h-9 px-4 rounded-lg bg-[#19e69b] text-[#11221c] text-sm font-semibold hover:bg-[#16d28e] transition"
        >
          Sign up
        </Link>
      </header>

      {/* Glassy glowing login card */}
      <div className="relative z-10 w-full max-w-md bg-[#173228]/70 backdrop-blur-md border border-[#19e69b]/40 rounded-2xl p-8 shadow-[0_0_30px_-10px_#19e69b] transition-all duration-500 hover:shadow-[0_0_40px_-5px_#19e69b]">
        <h2 className="text-center text-white text-2xl font-bold mb-6">
          Welcome back to <span className="text-[#19e69b]">CausalCast</span>
        </h2>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col">
            <span className="text-white text-sm font-medium mb-2">Email</span>
            <input
              placeholder="Enter your email"
              type="email"
              className="w-full h-12 rounded-lg bg-[#24473a]/70 text-white px-4 text-sm placeholder:text-[#93c8b4] focus:outline-none focus:ring-2 focus:ring-[#19e69b]/70 transition"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="flex flex-col">
            <span className="text-white text-sm font-medium mb-2">Password</span>
            <input
              placeholder="Enter your password"
              type="password"
              className="w-full h-12 rounded-lg bg-[#24473a]/70 text-white px-4 text-sm placeholder:text-[#93c8b4] focus:outline-none focus:ring-2 focus:ring-[#19e69b]/70 transition"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-[#19e69b] text-[#11221c] text-sm font-bold hover:bg-[#16d28e] transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <Link
            href="/signup"
            className="w-full h-11 flex items-center justify-center rounded-lg bg-[#24473a]/70 text-white text-sm font-semibold hover:bg-[#2a5746] transition"
          >
            Don't have an account? Sign up
          </Link>
        </form>
      </div>
    </div>
  )
}



































