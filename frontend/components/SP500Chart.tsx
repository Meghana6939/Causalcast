// components/SP500Chart.tsx
import React, { useState, useEffect } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface EODData {
  date: string;
  close: number;
}

// Helper to get date string in YYYY-MM-DD format
const formatDate = (date: Date) => date.toISOString().split('T')[0];

// Calculate date ranges based on timeline choice
const getDateRange = (timeline: string) => {
  const now = new Date();
  let fromDate = new Date();

  switch (timeline) {
    case '1d':
      fromDate.setDate(now.getDate() - 3); // fetch extra days to cover non-trading days
      break;
    case '1w':
      fromDate.setDate(now.getDate() - 10);
      break;
    case '1m':
      fromDate.setMonth(now.getMonth() - 1);
      break;
    case '3m':
      fromDate.setMonth(now.getMonth() - 3);
      break;
    case '6m':
      fromDate.setMonth(now.getMonth() - 6);
      break;
    case '1y':
      fromDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      fromDate.setFullYear(now.getFullYear() - 1);
  }

  return { from: formatDate(fromDate), to: formatDate(now) };
};

const timelines = ['1d', '1w', '1m', '3m', '6m', '1y'];

const SP500Chart: React.FC = () => {
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeline, setTimeline] = useState('1m');
  const [latestDate, setLatestDate] = useState<string | null>(null);

  useEffect(() => {
    const fetchSP500Data = async () => {
      setLoading(true);
      const accessKey = process.env.NEXT_PUBLIC_MARKETSTACK_API_KEY;
      const { from, to } = getDateRange(timeline);

      const url = `https://api.marketstack.com/v1/eod?access_key=${accessKey}&symbols=SPY&date_from=${from}&date_to=${to}&limit=500`;

      try {
        const response = await fetch(url);
        const data = await response.json();

        if (!data.data || data.data.length === 0) {
          setError('No data found');
          setLoading(false);
          return;
        }

        // Sort data ascending by date
        const sortedData: EODData[] = data.data.sort(
          (a: EODData, b: EODData) => new Date(a.date).getTime() - new Date(b.date).getTime()
        );

        // Find latest trading date in the data
        const lastDate = sortedData[sortedData.length - 1]?.date.slice(0, 10) ?? null;
        setLatestDate(lastDate);

        const labels = sortedData.map((item) => item.date.slice(0, 10));
        const closePrices = sortedData.map((item) => item.close);

        setChartData({
          labels,
          datasets: [
            {
              label: 'S&P 500 Close Price',
              data: closePrices,
              borderColor: 'rgba(25, 198, 147, 1)',
              backgroundColor: 'rgba(25, 198, 147, 0.3)',
              fill: true,
              tension: 0.3,
            },
          ],
        });
        setError(null);
      } catch (err) {
        setError('Failed to fetch data');
      }
      setLoading(false);
    };

    fetchSP500Data();
  }, [timeline]);

  return (
    <div className="bg-[#1b3124] p-6 rounded-lg">
      <h2 className="text-white text-xl mb-2 font-semibold">S&P 500 ETF Price Chart</h2>
      {latestDate && (
        <p className="text-[#93c8b4] mb-4 text-sm">
          Showing latest available data up to: <span className="font-semibold">{latestDate}</span>
        </p>
      )}

      {/* Timeline buttons */}
      <div className="mb-4 flex space-x-3">
        {timelines.map((t) => (
          <button
            key={t}
            onClick={() => setTimeline(t)}
            className={`px-4 py-1 rounded ${
              timeline === t ? 'bg-[#19e69b] text-black' : 'bg-[#366347] text-[#93c8b4]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <p className="text-white">Loading chart...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {chartData && !loading && !error && (
        <Line
          data={chartData}
          options={{
            responsive: true,
            interaction: {
              mode: 'index',
              intersect: false,
            },
            plugins: {
              legend: {
                labels: {
                  color: 'white',
                },
              },
              tooltip: {
                enabled: true,
              },
            },
            scales: {
              x: {
                ticks: {
                  color: 'white',
                  maxTicksLimit: 10,
                },
                grid: {
                  color: 'rgba(255,255,255,0.1)',
                },
              },
              y: {
                ticks: {
                  color: 'white',
                },
                grid: {
                  color: 'rgba(255,255,255,0.1)',
                },
              },
            },
          }}
        />
      )}
    </div>
  );
};

export default SP500Chart;
