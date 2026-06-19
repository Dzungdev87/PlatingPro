'use client';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ModelChart({ modelData, onModelClick }) {
  const items = modelData || [];

  // Gradient from cyan to violet mapped over items
  const colors = items.map((_, i) => {
    const ratio = items.length > 1 ? i / (items.length - 1) : 0;
    const r = Math.round(0 + ratio * 124);
    const g = Math.round(212 - ratio * 174);
    const b = Math.round(255 - ratio * 18);
    return `rgba(${r},${g},${b},0.8)`;
  });

  const data = {
    labels: items.map(d => d.model),
    datasets: [{
      label: 'Quantity (pcs)',
      data: items.map(d => d.quantity),
      backgroundColor: colors,
      borderRadius: 4,
    }],
  };

  const options = {
    indexAxis: 'y',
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
          label: ctx => ` ${ctx.parsed.x.toLocaleString('vi-VN')} pcs`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: {
          color: '#c0cfe0', font: { size: 11 },
          callback: v => v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v,
        },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#f0f6ff', font: { size: 11, weight: '500' } },
      },
    },
    onClick: (_, elements) => {
      if (elements.length && onModelClick) {
        onModelClick(items[elements[0].index].model);
      }
    },
  };

  return (
    <div style={{ height: '100%', minHeight: 260 }}>
      {items.length === 0
        ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 80 }}>No data</p>
        : <Bar data={data} options={options} />
      }
    </div>
  );
}
