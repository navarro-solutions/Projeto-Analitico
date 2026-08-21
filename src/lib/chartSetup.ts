import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
  type Plugin,
} from 'chart.js';
import { fmtInt } from './format';

interface ValueLabelsOptions {
  enabled?: boolean;
  size?: number;
  color?: string;
  hideZero?: boolean;
  datasets?: number[];
  formatter?: (v: number) => string;
}

/* Plugin: valores impressos nas barras (sem precisar de hover) */
export const ValueLabels: Plugin<'bar', ValueLabelsOptions> = {
  id: 'valueLabels',
  afterDatasetsDraw(chart, _args, opts) {
    if (!opts || !opts.enabled) return;
    const ctx = chart.ctx;
    ctx.save();
    ctx.font = `700 ${opts.size || 11}px 'Inter',sans-serif`;
    chart.data.datasets.forEach((ds, di) => {
      const meta = chart.getDatasetMeta(di);
      if (meta.type !== 'bar' || meta.hidden) return;
      if (opts.datasets && !opts.datasets.includes(di)) return;
      meta.data.forEach((el, i) => {
        const v = (ds.data as number[])[i];
        if (v === null || v === undefined) return;
        if (opts.hideZero && !v) return;
        const txt = opts.formatter ? opts.formatter(v) : fmtInt(v);
        ctx.fillStyle = opts.color || '#F5F3EA';
        const point = el as unknown as { x: number; y: number };
        if (chart.options.indexAxis === 'y') {
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, point.x + 7, point.y);
        } else {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(txt, point.x, point.y - 4);
        }
      });
    });
    ctx.restore();
  },
};

interface DonutLabelsOptions {
  enabled?: boolean;
}

/* Plugin: total no centro do donut */
export const DonutLabels: Plugin<'doughnut', DonutLabelsOptions> = {
  id: 'donutLabels',
  afterDatasetsDraw(chart, _args, opts) {
    if (!opts || !opts.enabled) return;
    const meta = chart.getDatasetMeta(0);
    const ds = chart.data.datasets[0];
    if (!meta || !ds) return;
    const total = (ds.data as number[]).reduce((a, b) => a + (b || 0), 0) || 1;
    const ctx = chart.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const first = meta.data[0] as unknown as { x: number; y: number } | undefined;
    if (first) {
      ctx.fillStyle = '#F5F3EA';
      ctx.font = "700 30px 'Inter',sans-serif";
      ctx.fillText(fmtInt(total), first.x, first.y - 7);
      ctx.fillStyle = '#6E695D';
      ctx.font = "600 9px 'Inter',sans-serif";
      ctx.fillText('OCORRÊNCIAS', first.x, first.y + 13);
      ctx.strokeStyle = '#2C2A24';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(first.x - 22, first.y + 3);
      ctx.lineTo(first.x + 22, first.y + 3);
      ctx.stroke();
    }
    ctx.restore();
  },
};

let initialized = false;
export function setupCharts() {
  if (initialized) return;
  initialized = true;
  Chart.register(
    CategoryScale,
    LinearScale,
    BarController,
    BarElement,
    LineController,
    LineElement,
    PointElement,
    DoughnutController,
    ArcElement,
    Tooltip,
    Legend,
    ValueLabels,
    DonutLabels
  );
  Chart.defaults.color = '#A8A296';
  Chart.defaults.font.family = "'Inter',sans-serif";
  Chart.defaults.font.size = 11.5;
  Chart.defaults.plugins.tooltip.backgroundColor = '#1c1a14';
  Chart.defaults.plugins.tooltip.borderColor = '#e8b92355';
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.padding = 10;
  Chart.defaults.plugins.tooltip.cornerRadius = 8;
}

export const gridStyle = { color: '#2c2a2480', drawTicks: false };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ChartInstance = Chart<any, any, any>;
