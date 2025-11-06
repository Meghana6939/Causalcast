import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'

export default function History() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    axios
      .get(process.env.NEXT_PUBLIC_API_URL + '/prediction/history', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(({ data }) => setItems(data))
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
    <main
      className="ml-60 min-h-screen p-10 bg-gradient-to-b from-[#0d1a14] to-[#183c2b] flex-1 overflow-x-hidden"
      style={{ fontFamily: 'Manrope, "Noto Sans", sans-serif' }}
    >
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8 tracking-tight">
          📈 Prediction History
        </h1>

        <div className="grid gap-6 animate-fadeIn">
          {items.map((it) => (
            <div
              key={it._id}
              className="bg-[#1b3124]/80 border border-[#366347] p-6 rounded-xl shadow-[0_0_25px_-10px_#19e69b40] transition-all duration-300 hover:shadow-[0_0_35px_-5px_#19e69b80]"
            >
              {/* Header Section */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-sm text-[#93c8b4]">
                    {new Date(it.createdAt).toLocaleString()}
                  </div>
                  <div className="text-xl font-bold text-white mt-1">
                    {it.ticker}
                  </div>
                </div>
                <button
                  className="bg-[#19e69b] text-[#11221c] px-4 py-2 rounded font-medium hover:bg-[#39e079] transition-colors"
                  onClick={async () => {
                    const token = localStorage.getItem('token')
                    try {
                      const response = await axios.get(
                        (process.env.NEXT_PUBLIC_API_URL || '') +
                          `/prediction/${it._id}/pdf`,
                        {
                          headers: { Authorization: `Bearer ${token}` },
                          responseType: 'blob',
                        }
                      )
                      const url = window.URL.createObjectURL(
                        new Blob([response.data])
                      )
                      const link = document.createElement('a')
                      link.href = url
                      link.setAttribute(
                        'download',
                        `${it.ticker}_prediction.pdf`
                      )
                      document.body.appendChild(link)
                      link.click()
                      link.parentNode?.removeChild(link)
                      window.URL.revokeObjectURL(url)
                    } catch {
                      alert('Failed to download PDF')
                    }
                  }}
                >
                  📄 Download PDF
                </button>
              </div>

              {/* Summary Cards */}
              {it.result && (
                <>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-[#24473a]/80 p-4 rounded-lg border border-[#2f5a45]">
                      <div className="text-[#93c8b4] text-sm">📊 Volatility Forecast</div>
                      <div className="text-2xl font-bold text-[#19e69b]">
                        {(it.result.volatility_pred_next * 100)?.toFixed(2)}%
                      </div>
                    </div>
                    <div className="bg-[#24473a]/80 p-4 rounded-lg border border-[#2f5a45]">
                      <div className="text-[#93c8b4] text-sm">💭 Average Sentiment</div>
                      <div className="text-2xl font-bold text-[#19e69b]">
                        {it.result.avg_sentiment_score?.toFixed(3)}
                      </div>
                    </div>
                  </div>

                  {/* Collapsible Detailed Analysis */}
                  <details className="mt-4 group">
                    <summary className="cursor-pointer text-white font-medium hover:text-[#19e69b]">
                      🔍 View Detailed Analysis
                    </summary>

                    <div className="mt-3 bg-[#24473a]/80 border border-[#366347] rounded-lg p-4 space-y-5">
                      {/* Sentiment Confidence */}
                      {it.result.dan3_probs_avg && (
                        <div>
                          <h3 className="text-[#19e69b] font-semibold text-lg mb-3">
                            💬 Model Confidence in Sentiment (AI-based)
                          </h3>
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="bg-[#1b3124] rounded p-3">
                              <div className="text-[#93c8b4] text-sm">Negative</div>
                              <div className="text-white font-bold">
                                {(it.result.dan3_probs_avg[0] * 100).toFixed(1)}%
                              </div>
                            </div>
                            <div className="bg-[#1b3124] rounded p-3">
                              <div className="text-[#93c8b4] text-sm">Neutral</div>
                              <div className="text-white font-bold">
                                {(it.result.dan3_probs_avg[1] * 100).toFixed(1)}%
                              </div>
                            </div>
                            <div className="bg-[#1b3124] rounded p-3">
                              <div className="text-[#93c8b4] text-sm">Positive</div>
                              <div className="text-white font-bold">
                                {(it.result.dan3_probs_avg[2] * 100).toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Volatility Insight */}
                      {it.result.volatility_pred_next && (
                        <div>
                          <h3 className="text-[#19e69b] font-semibold text-lg mb-2">
                            📈 Volatility Prediction Insight
                          </h3>
                          <p className="text-[#93c8b4] leading-relaxed">
                            Based on recent market activity and sentiment trends, the expected
                            next-period volatility is{' '}
                            <span className="text-white font-semibold">
                              {(it.result.volatility_pred_next * 100).toFixed(2)}%
                            </span>. This suggests how much the market may fluctuate
                            in the upcoming period.
                          </p>
                        </div>
                      )}
                    </div>
                  </details>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
