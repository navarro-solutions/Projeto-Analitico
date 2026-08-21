import { useMemo } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { countBy } from '../../lib/chartData';
import { gridStyle, type ChartInstance } from '../../lib/chartSetup';
import { colorFor, fmtInt } from '../../lib/format';
import type { AtendimentoRecord } from '../../types';

interface DefeitosSectionProps {
  data: AtendimentoRecord[];
  registerChart: (key: string, instance: ChartInstance | null | undefined) => void;
}

/* agrupa ignorando maiúsc./minúsc.: "PREVENTIVA" e "Preventiva" são o mesmo defeito */
const chave = (r: AtendimentoRecord) => String(r.defeito || '').trim().toUpperCase();

export function DefeitosSection({ data, registerChart }: DefeitosSectionProps) {
  const cnt = useMemo(() => countBy(data, chave), [data]);
  const arr = useMemo(
    () =>
      Object.entries(cnt)
        .filter(([k]) => k && k !== '(NÃO INFORMADO)')
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8),
    [cnt]
  );
  const totTop = arr.reduce((a, b) => a + b[1], 0) || 1;
  const maxTop = arr.length ? arr[0][1] : 1;
  const ret = useMemo(() => countBy(data.filter((r) => r.retorno), chave), [data]);

  return (
    <>
      <div className="section-title">
        <div className="bar" />
        <h2>Tipos de Defeito</h2>
        <span>volume &amp; retornos</span>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="card-head">
            <h3>Top Defeitos</h3>
            <span className="tag">{Object.keys(cnt).length} tipo(s)</span>
          </div>
          <div className="donut-wrap">
            <div className="donut-canvas">
              <Doughnut
                ref={(instance) => registerChart('defeitos', instance)}
                data={{
                  labels: arr.map((a) => a[0]),
                  datasets: [
                    {
                      data: arr.map((a) => a[1]),
                      backgroundColor: arr.map((_, i) => colorFor(i)),
                      borderColor: '#161513',
                      borderWidth: 3,
                      hoverOffset: 8,
                      hoverBorderColor: '#161513',
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '70%',
                  layout: { padding: 6 },
                  plugins: {
                    // @ts-expect-error custom plugin options
                    donutLabels: { enabled: true },
                    legend: { display: false },
                    tooltip: { callbacks: { label: (cx) => ` ${cx.label}: ${fmtInt(cx.parsed)}` } },
                  },
                }}
              />
            </div>
            <div className="donut-legend">
              {arr.map(([nome, valor], i) => (
                <div className="lg-row" key={nome}>
                  <div className="lg-top">
                    <span className="lg-dot" style={{ background: colorFor(i) }} />
                    <span className="lg-name" title={nome}>{nome}</span>
                    <span className="lg-val">{fmtInt(valor)}</span>
                    <span className="lg-pct">{Math.round((valor / totTop) * 100)}%</span>
                  </div>
                  <div className="lg-bar">
                    <span style={{ width: `${((valor / maxTop) * 100).toFixed(1)}%`, background: colorFor(i) }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>Defeitos vs Retornos</h3>
            <span className="tag">top {arr.length} por volume</span>
          </div>
          <div className="chart-box tall">
            <Bar
              ref={(instance) => registerChart('defeitosRet', instance)}
              data={{
                labels: arr.map((a) => a[0]),
                datasets: [
                  {
                    label: 'Volume total',
                    data: arr.map((a) => a[1]),
                    backgroundColor: '#E8B92333',
                    borderColor: '#E8B923',
                    borderWidth: 1.2,
                    borderRadius: 4,
                    barPercentage: 0.9,
                    categoryPercentage: 0.72,
                  },
                  {
                    label: 'Retornos',
                    data: arr.map((a) => ret[a[0]] || 0),
                    backgroundColor: '#E5484Dcc',
                    borderColor: '#E5484D',
                    borderWidth: 1.2,
                    borderRadius: 4,
                    barPercentage: 0.9,
                    categoryPercentage: 0.72,
                  },
                ],
              }}
              options={{
                indexAxis: 'y' as const,
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { right: 40, top: 4 } },
                plugins: {
                  legend: { position: 'top', align: 'end', labels: { boxWidth: 10, boxHeight: 10, padding: 14, font: { size: 11 } } },
                  // @ts-expect-error custom plugin options
                  valueLabels: { enabled: true, size: 10, color: '#E8E4D6' },
                  tooltip: { callbacks: { label: (cx) => ` ${cx.dataset.label}: ${fmtInt(cx.parsed.x ?? 0)}` } },
                },
                scales: {
                  x: { grid: gridStyle, beginAtZero: true, grace: '10%', ticks: { font: { size: 10 } } },
                  y: {
                    grid: { display: false },
                    ticks: {
                      font: { size: 10 },
                      color: '#A8A296',
                      callback(this: unknown, value: string | number) {
                        const scale = this as { getLabelForValue: (v: number) => string };
                        const l = scale.getLabelForValue(Number(value));
                        return l.length > 22 ? l.slice(0, 21) + '…' : l;
                      },
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
