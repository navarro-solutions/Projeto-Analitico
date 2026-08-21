import { useMemo } from 'react';
import { Chart as ReactChart } from 'react-chartjs-2';
import { trendData } from '../../lib/chartData';
import { gridStyle, type ChartInstance } from '../../lib/chartSetup';
import type { AtendimentoRecord } from '../../types';

interface TrendChartProps {
  data: AtendimentoRecord[];
  registerChart: (key: string, instance: ChartInstance | null | undefined) => void;
}

export function TrendChart({ data, registerChart }: TrendChartProps) {
  const trend = useMemo(() => trendData(data), [data]);

  return (
    <>
      <div className="section-title">
        <div className="bar" />
        <h2>Tendência Mensal</h2>
        <span>volume &amp; custo</span>
      </div>
      <div className="card">
        <div className="chart-box">
          <ReactChart
            ref={(instance) => registerChart('trend', instance)}
            type="bar"
            data={{
              labels: trend.labels,
              datasets: [
                {
                  type: 'bar' as const,
                  label: 'Atendimentos',
                  data: trend.counts,
                  backgroundColor: '#E8B92355',
                  borderColor: '#E8B923',
                  borderWidth: 1.4,
                  borderRadius: 5,
                  yAxisID: 'y',
                  order: 2,
                },
                {
                  type: 'line' as const,
                  label: 'Custo (R$)',
                  data: trend.custos,
                  borderColor: '#F5F3EA',
                  backgroundColor: '#F5F3EA33',
                  borderWidth: 2.4,
                  tension: 0.35,
                  pointRadius: 3,
                  pointBackgroundColor: '#F5F3EA',
                  yAxisID: 'y1',
                  order: 1,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              scales: {
                y: { position: 'left', grid: gridStyle, title: { display: true, text: 'Atendimentos', color: '#6E695D' } },
                y1: { position: 'right', grid: { display: false }, title: { display: true, text: 'Custo (R$)', color: '#6E695D' } },
                x: { grid: { display: false } },
              },
              plugins: {
                legend: { position: 'top', align: 'end' },
                // @ts-expect-error custom plugin options
                valueLabels: { enabled: true, size: 10, datasets: [0] },
              },
            }}
          />
        </div>
      </div>
    </>
  );
}
