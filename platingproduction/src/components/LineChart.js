'use client';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { LINE_COLORS } from '@/lib/sheetConfig';

ChartJS.register(ArcElement, Tooltip, Legend);

// Plugin: center total text
const centerTextPlugin = {
  id: 'centerText',
  beforeDraw(chart) {
    const { width, height, ctx } = chart;
    const { chartArea } = chart;
    if (!chartArea) return;
    const cx = (chartArea.left + chartArea.right) / 2;
    const cy = (chartArea.top + chartArea.bottom) / 2;
    const total = chart.data.datasets[0].data.reduce((s, v) => s + v, 0);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.fillStyle = '#f0f6ff';
    ctx.fillText(total >= 1000 ? (total / 1000).toFixed(1) + 'k' : total, cx, cy - 10);

    ctx.font = '12px Inter, sans-serif';
    ctx.fillStyle = '#c0cfe0';
    ctx.fillText('total pcs', cx, cy + 16);
    ctx.restore();
  },
};

export default function LineChart({ lineData, onLineClick }) {
  const items = lineData || [];

  const colors = items.map(d => LINE_COLORS[d.line] || '#8b9bb4');

  const data = {
    labels: items.map(d => d.line),
    datasets: [{
      data: items.map(d => d.quantity),
      backgroundColor: colors.map(c => c + 'cc'),
      borderColor: colors,
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#e2ebf8',
          font: { size: 12, weight: '500' },
          usePointStyle: true,
          pointStyle: 'rectRounded',
          boxWidth: 12,
          boxHeight: 12,
          padding: 16,
          generateLabels: (chart) =>
            chart.data.labels.map((label, i) => {
              const qty = chart.data.datasets[0].data[i];
              const pct = items[i]?.pct || '0';
              const qtyFormatted = qty >= 1000 ? (qty / 1000).toFixed(1) + 'k' : qty;
              return {
                text: `${label}  ${qtyFormatted} pcs  (${pct}%)`,
                fillStyle: chart.data.datasets[0].backgroundColor[i],
                strokeStyle: chart.data.datasets[0].borderColor[i],
                lineWidth: 2,
                hidden: false,
                index: i,
                fontColor: '#e2ebf8',
              };
            }),
        },
      },
      tooltip: {
        backgroundColor: 'rgba(14,22,36,0.95)',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f0f6ff',
        bodyColor: '#8b9bb4',
        callbacks: {
          label: ctx => {
            const qty = ctx.parsed;
            const pct = items[ctx.dataIndex]?.pct || '0';
            return ` ${qty.toLocaleString('vi-VN')} pcs (${pct}%)`;
          },
        },
      },
    },
    onClick: (_, elements) => {
      if (elements.length && onLineClick) {
        onLineClick(items[elements[0].index].line);
      }
    },
  };

  return (
    <div style={{ height: '100%', minHeight: 310, position: 'relative' }}>
      {items.length === 0
        ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', paddingTop: 80 }}>No data</p>
        : <Doughnut data={data} options={options} plugins={[centerTextPlugin]} />
      }
    </div>
  );
}
