import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'

export default function Profile() {
  const [me, setMe] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    axios
      .get(process.env.NEXT_PUBLIC_API_URL + '/user/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => setMe(data))
      .catch((err) => {
        if (err.response?.status === 401) {
          localStorage.removeItem('token')
          router.push('/login')
        }
      })
      .finally(() => setLoading(false))
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-[#0d1a14]">
        Loading...
      </div>
    )
  }

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#0d1a14] flex"
      style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
    >
      {/* Sidebar */}
      <aside className="w-64 bg-[#122917] border-r border-[#19e69b]/40 flex flex-col p-4">
        {/* Sidebar content: you can add nav links or logo here */}
        <div className="text-[#19e69b] font-bold text-xl mb-6">Sidebar</div>
        {/* Add sidebar items or leave empty */}
      </aside>

      {/* Profile container centered in remaining space */}
      <main className="relative z-10 flex flex-col items-center justify-center flex-grow px-8">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d1a14] to-[#183c2b] opacity-95 -z-10"></div>

        {/* Animated faint chart watermark */}
        <div className="absolute inset-0 opacity-10 -z-10">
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

        {/* Profile Card */}
        {me && (
          <div className="w-full max-w-lg bg-[#173228]/70 backdrop-blur-md border border-[#19e69b]/40 rounded-2xl p-8 shadow-[0_0_30px_-10px_#19e69b] transition-all duration-500 hover:shadow-[0_0_40px_-5px_#19e69b]">
            <h1 className="text-2xl font-bold text-white mb-6 text-center">👤 Profile</h1>

            <div className="bg-[#1b3124]/70 border border-[#366347] p-6 rounded-lg space-y-5">
              {/* Avatar and user info */}
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-20 h-20 bg-[#19e69b] rounded-full flex items-center justify-center shadow-md">
                  <span className="text-3xl text-[#11221c] font-bold">
                    {me.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">{me.name}</h2>
                  <p className="text-[#93c8b4] text-sm">{me.email}</p>
                </div>
              </div>

              {/* Account info */}
              <div className="border-t border-[#366347] pt-4">
                <h3 className="text-base font-semibold text-white mb-3 text-center">
                  Account Information
                </h3>
                <div className="grid gap-3">
                  <div className="bg-[#24473a]/70 p-3 rounded-lg">
                    <div className="text-[#93c8b4] text-xs">Full Name</div>
                    <div className="text-white font-medium text-sm">{me.name}</div>
                  </div>

                  <div className="bg-[#24473a]/70 p-3 rounded-lg">
                    <div className="text-[#93c8b4] text-xs">Email Address</div>
                    <div className="text-white font-medium text-sm">{me.email}</div>
                  </div>

                  <div className="bg-[#24473a]/70 p-3 rounded-lg">
                    <div className="text-[#93c8b4] text-xs">Member Since</div>
                    <div className="text-white font-medium text-sm">
                      {new Date(me.createdAt || Date.now()).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
