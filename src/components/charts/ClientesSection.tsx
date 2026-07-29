import { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { countBy, topEntries } from '../../lib/chartData';
import { gridStyle, type ChartInstance } from '../../lib/chartSetup';
import type { AtendimentoRecord } from '../../types';

interface ClientesSectionProps {
  data: AtendimentoRecord[];
  registerChart: (key: string, instance: ChartInstance | null | undefined) => void;
}

export function ClientesSection({ data, registerChart }: ClientesSectionProps) {
  const cnt = useMemo(() => countBy(data, (r) => r.cliente), [data]);
  const arr = useMemo(() => topEntries(cnt, 10), [cnt]);
  const ra = useMemo(() => {
    const ret = countBy(data.filter((r) => r.retorno), (r) => r.cliente);
    return Object.entries(ret).sort((a, b) => b[1] - a[1]);
  }, [data]);

  return (
    <>
      <div className="section-title">
        <div className="bar" />
        <h2>Análise de Clientes</h2>
        <span>volume e reincidência</span>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="card-head">
            <h3>Top 10 Clientes · Mais Atendimentos</h3>
            <span className="tag">{arr.length} cliente(s)</span>
          </div>
          <div className="chart-box tall">
            <Bar
              ref={(instance) => registerChart('clientes', instance)}
              data={{
                labels: arr.map((a) => a[0]),
                datasets: [
                  {
                    label: 'Atendimentos',
                    data: arr.map((a) => a[1]),
                    backgroundColor: '#9B8CF2aa',
                    borderColor: '#9B8CF2',
                    borderWidth: 1.4,
                    borderRadius: 6,
                    maxBarThickness: 22,
                  },
                ],
              }}
              options={{
                indexAxis: 'y' as const,
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { right: 38 } },
                plugins: {
                  legend: { display: false },
                  // @ts-expect-error custom plugin options
                  valueLabels: { enabled: true, size: 11 },
                },
                scales: {
                  x: { grid: gridStyle, beginAtZero: true, grace: '8%' },
                  y: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>Clientes com Mais Retornos</h3>
            <span className="tag">{ra.length} cliente(s)</span>
          </div>
          {ra.length ? (
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th style={{ textAlign: 'right' }}>Retornos</th>
                  <th style={{ textAlign: 'right' }}>% do total</th>
                </tr>
              </thead>
              <tbody>
                {ra.map(([nome, retornos], i) => {
                  const total = cnt[nome] || retornos;
                  const p = Math.round((retornos / total) * 100);
                  const pillClass = p >= 30 ? 'red' : p >= 15 ? 'amber' : 'green';
                  return (
                    <tr key={nome}>
                      <td>
                        <span className="rank">#{i + 1}</span> {nome}
                      </td>
                      <td className="num">{retornos}</td>
                      <td className="num">
                        <span className={`pill ${pillClass}`}>{p}%</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="empty-note">Nenhum retorno registrado no filtro atual.</div>
          )}
        </div>
      </div>
    </>
  );
}
