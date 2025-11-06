import { useEffect, useState } from 'react'
import axios from 'axios'

export default function StockTicker() {
  const [stocks, setStocks] = useState<any[]>([])

  useEffect(() => {
    const fetchStocks = async () => {
      try {
        const symbols = [
            'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA', 'TSLA',
            'NFLX', 'ADBE', 'INTC', 'AMD', 'CRM', 'PEP', 'KO', 'NKE', 'V', 'MA', 'JPM'
          ]
        const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY
        const responses = await Promise.all(
          symbols.map(sym =>
            axios.get(`https://finnhub.io/api/v1/quote?symbol=${sym}&token=${apiKey}`)
          )
        )
        const data = responses.map((r, i) => ({
          symbol: symbols[i],
          current: r.data.c,
          change: r.data.d,
          percent: r.data.dp
        }))
        setStocks(data)
      } catch (err) {
        console.error('Failed to fetch stock data', err)
      }
    }

    fetchStocks()
    const interval = setInterval(fetchStocks, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative overflow-hidden bg-[#1b3124] border border-[#366347] rounded-lg mb-6 w-full h-10 flex items-center">
      <div className="absolute w-[200%] flex gap-8 animate-scroll">
        {stocks.length > 0 ? (
          <>
            {stocks.concat(stocks).map((stock, index) => (
              <div
                key={index}
                className="flex items-center gap-3 px-4 py-0.5 min-w-max"
              >
                <span className="font-semibold text-white min-w-[48px] text-center">
                  {stock.symbol}
                </span>
                <span className="min-w-[70px] text-right">
                  ${stock.current?.toFixed(2)}
                </span>
                <span
                  className={`min-w-[70px] text-right font-medium ${
                    stock.change >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {stock.change >= 0
                    ? `▲ ${stock.change.toFixed(2)}`
                    : `▼ ${stock.change.toFixed(2)}`}
                </span>
                <span className="min-w-[60px] text-right text-[#93c8b4]">
                  ({stock.percent?.toFixed(2)}%)
                </span>
              </div>
            ))}
          </>
        ) : (
          <span className="text-[#93c8b4] px-4">Fetching live stock data...</span>
        )}
      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          animation: scroll 40s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  )
}
