import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import StockTicker from '../components/StockTicker'
import SP500Chart from '../components/SP500Chart'
import CompanyStockChart from '../components/CompanyStockChart'

const sp500Companies = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA']

export default function Dashboard() {
  const [me, setMe] = useState<any>(null)
  const [error, setError] = useState('')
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
        console.error('Auth error:', err)
        if (err.response?.status === 401) {
          localStorage.removeItem('token')
          router.push('/login')
        } else {
          setError('Failed to load profile')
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

  if (!me) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white bg-[#0d1a14]">
        Redirecting to login...
      </div>
    )
  }

  return (
    <main
      className="ml-60 min-h-screen p-10 bg-gradient-to-b from-[#0d1a14] to-[#183c2b] flex-1 overflow-x-hidden animate-fadeIn"
      style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
    >
      {/* Stock Ticker Header */}
      <div className="sticky top-0 z-10 bg-[#0d1a14]/90 backdrop-blur-md border-b border-[#24473a]">
        <StockTicker />
      </div>

      {/* Dashboard Intro */}
      <div className="max-w-6xl mx-auto mt-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight drop-shadow-[0_0_12px_#19e69b80]">
            🧭 CausalCast Dashboard
          </h1>
          <p className="text-[#93c8b4] text-lg">
            Welcome back, <span className="text-[#19e69b] font-semibold">{me.name}</span> — here’s 
            market overview.
          </p>
          {error && <p className="text-red-400 mt-2">{error}</p>}
        </div>

        {/* S&P 500 Chart Section */}
        <div className="bg-[#1b3124]/80 border border-[#366347] rounded-xl shadow-[0_0_25px_-10px_#19e69b40] hover:shadow-[0_0_35px_-5px_#19e69b80] transition-all duration-300 p-6 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            📊 S&P 500 Market Performance
          </h2>
          <SP500Chart />
        </div>

        {/* Company Overview Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-wide">
            S&P 500 Market Overview
          </h2>
          <p className="text-[#93c8b4] text-sm">
            Real-time stock visualization for top-performing companies
          </p>
        </div>

        {/* Company Charts Grid */}
        <div
          className="
            grid 
            grid-cols-1 
            sm:grid-cols-2 
            md:grid-cols-3 
            gap-x-6
            gap-y-10
            justify-items-center
            max-w-6xl
            mx-auto
          "
        >
          {sp500Companies.map((symbol) => (
            <div
              key={symbol}
              className="bg-[#1b3124]/80 border border-[#366347] rounded-xl p-4 w-full max-w-sm shadow-[0_0_20px_-10px_#19e69b40] hover:shadow-[0_0_30px_-5px_#19e69b80] transition-all duration-300"
            >
              <CompanyStockChart symbol={symbol} />
            </div>
          ))}
        </div>
      </div>

      {/* Footer line / visual separator */}
      <div className="mt-16 mb-4 border-t border-[#24473a] max-w-6xl mx-auto opacity-60"></div>
      <p className="text-center text-[#93c8b4] text-xs pb-6">
        © {new Date().getFullYear()} CausalCast — Empowering Predictive Market Intelligence
      </p>
    </main>
  )
}

















// import { useEffect, useState } from 'react'
// import { useRouter } from 'next/router'
// import axios from 'axios'
// import StockTicker from '../components/StockTicker' 
// import SP500Chart from '../components/SP500Chart'
// import CompanyStockChart from '../components/CompanyStockChart';


// const sp500Companies = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'TSLA'];
// export default function Dashboard() {
//   const [me, setMe] = useState<any>(null)
//   const [error, setError] = useState('')
//   const [loading, setLoading] = useState(true)
//   const router = useRouter()

//   useEffect(() => {
//     const token = localStorage.getItem('token')
//     if (!token) {
//       router.push('/login')
//       return
//     }

//     axios
//       .get(process.env.NEXT_PUBLIC_API_URL + '/user/me', {
//         headers: { Authorization: `Bearer ${token}` },
//       })
//       .then(({ data }) => setMe(data))
//       .catch((err) => {
//         console.error('Auth error:', err)
//         if (err.response?.status === 401) {
//           localStorage.removeItem('token')
//           router.push('/login')
//         } else {
//           setError('Failed to load profile')
//         }
//       })
//       .finally(() => setLoading(false))
//   }, [router])

//   if (loading) {
//     return <div className="min-h-screen flex items-center justify-center">Loading...</div>
//   }

//   if (!me) {
//     return <div className="min-h-screen flex items-center justify-center">Redirecting to login...</div>
//   }

//   return (
//     <main
//       className="ml-60 min-h-screen p-10 bg-[#11221c] flex-1 overflow-x-hidden"
//       style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
//     >
     
//       <StockTicker />
//       <div className="mb-8">
//           <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
//           {me && <p className="text-[#93c8b4]">Welcome back, {me.name}!</p>}
//           {error && <p className="text-red-400 mt-2">{error}</p>}
//       </div>

//       <div className="max-w-6xl mx-auto mt-8">
//         <SP500Chart />
//       </div>
      

//       <div className="mt-16"></div>


//       <div className="text-center mb-10">
//         <h2 className="text-3xl font-bold text-white mb-2 tracking-wide">
//           S&P 500 Market Overview
//         </h2>
//         <p className="text-gray-400 text-sm">
//           Real-time stock visualization for top companies
//         </p>
//       </div>

//       {/* Grid of Company Charts */}
//       <div
//         className="
//           grid 
//           grid-cols-1 
//           sm:grid-cols-2 
//           md:grid-cols-3 
//           gap-x-4
//           gap-y-8
//           justify-items-center
//           max-w-6xl
//           mx-auto
//         "
//       >
//         {sp500Companies.map((symbol) => (
//           <CompanyStockChart key={symbol} symbol={symbol} />
//         ))}
//       </div>

        
//     </main>
//   )
// }
