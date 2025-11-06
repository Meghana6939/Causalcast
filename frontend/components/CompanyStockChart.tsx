'use client'

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend, Filler);

interface CompanyStockChartProps {
  symbol: string;
}

export default function CompanyStockChart({ symbol }: CompanyStockChartProps) {
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [price, setPrice] = useState<number | null>(null);
  const [changePercent, setChangePercent] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_FINNHUB_API_KEY;
        if (!apiKey) {
          setError('Finnhub API key missing');
          return;
        }

        const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`;
        const { data } = await axios.get(url);

        if (!data.c) {
          setError('No valid data');
          setLoading(false);
          return;
        }

        setPrice(data.c);
        setChangePercent(data.dp);

        const prices = [data.o, (data.o + data.c) / 2, data.h, data.c];
        const labels = ['Open', 'Mid', 'High', 'Close'];

        setChartData({
          labels,
          datasets: [
            {
              label: `${symbol}`,
              data: prices,
              borderColor: data.c >= data.pc ? '#22c55e' : '#ef4444',
              backgroundColor:
                data.c >= data.pc
                  ? 'rgba(34,197,94,0.08)'
                  : 'rgba(239,68,68,0.08)',
              borderWidth: 1.8,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
            },
          ],
        });
      } catch (err) {
        console.error(err);
        setError('Error fetching data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [symbol]);

  if (loading)
    return <div className="text-gray-400 text-xs text-center">Loading {symbol}...</div>;
  if (error)
    return <div className="text-red-400 text-xs text-center">{symbol}: {error}</div>;

  const up = chartData.datasets[0].borderColor === '#22c55e';

  return (
    <div className="bg-[#0f1c18] p-3 rounded-xl shadow-md hover:shadow-green-500/10 transition-all duration-300 w-44 h-44 flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col items-center">
        <h2 className="text-white font-semibold text-xs mb-1">{symbol}</h2>
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-white">
            ${price?.toFixed(2)}
          </span>
          <span
            className={`text-[10px] font-medium ${
              up ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {up ? '▲' : '▼'} {changePercent?.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-24 w-full">
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: '#1e293b',
                titleColor: '#22c55e',
                bodyColor: '#f1f5f9',
                borderColor: '#22c55e',
                borderWidth: 1,
                displayColors: false,
              },
            },
            scales: {
              x: {
                ticks: { display: false },
                grid: { display: false },
              },
              y: {
                ticks: { display: false },
                grid: { display: false },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
