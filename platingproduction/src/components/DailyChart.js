'use client';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { SUPERVISOR_COLORS } from '@/lib/sheetConfig';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DailyChart({ dailyData, onDayClick }) {
  const { days = [], supervisors = {} } = dailyData || {};

  const supNames = Object.keys(supervisors);
  const colorMap = { ...SUPERVISOR_COLORS };

  const datasets = supNames.map((sup, i) => ({
    label: sup,
    data: supervisors[sup],
    backgroundColor: colorMap[sup] || `hsl(${i * 80}, 70%, 60%)`,
    borderRadius: { topLeft: 4, topRight: 4 },
    borderSkipped: false,
  }));

  const data = {
    labels: days.map(d => `Day ${d}`),
    datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#d4dff0', font: { size: 12 }, usePointStyle: true, pointStyleWidth: 10, padding: 16 },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(14,22,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f6ff',
        bodyColor: '#c0d0e8',
        callbacks: {
          footer: (items) => {
            const total = items.reduce((s, i) => s + i.parsed.y, 0);
            return `Total: ${total.toLocaleString('vi-VN')} pcs`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { color: '#c0cfe0', font: { size: 11 } },
      },
      y: {
        stacked: true,
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: {
          color: '#c0cfe0', font: { size: 11 },
          callback: v => v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v,
        },
        border: { color: 'rgba(255,255,255,0.08)' },
      },
    },
    onClick: (_, elements) => {
      if (elements.length && onDayClick) {
        const dayLabel = days[elements[0].index];
        onDayClick(dayLabel);
      }
    },
    cursor: 'pointer',
  };

  return (
    <div style={{ height: '100%', minHeight: 240 }}>
      {days.length === 0
        ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 80 }}>No data</p>
        : <Bar data={data} options={options} />
      }
    </div>
  );
}
