'use client';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function NGChart({ ngData }) {
  const items = (ngData || []).filter(d => d.count > 0);

  const data = {
    labels: items.map(d => d.label),
    datasets: [{
      label: 'NG Count',
      data: items.map(d => d.count),
      backgroundColor: 'rgba(244,63,94,0.7)',
      borderColor: 'rgba(244,63,94,1)',
      borderWidth: 1,
      borderRadius: 4,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(14,22,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f6ff',
        bodyColor: '#c0d0e8',
        callbacks: {
          label: ctx => ` ${ctx.parsed.y.toLocaleString('vi-VN')} pcs`,
          afterLabel: ctx => {
            const item = items[ctx.dataIndex];
            return `Rate: ${item.pct}%`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#c0cfe0', font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: { color: '#c0cfe0', font: { size: 11 } },
      },
    },
  };

  if (items.length === 0) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>✅ No NG defects in selection</p>
      </div>
    );
  }

  return (
    <div style={{ height: '100%', minHeight: 200 }}>
      <Bar data={data} options={options} />
    </div>
  );
}
