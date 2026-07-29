import { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { countBy, sumBy, topEntries } from '../../lib/chartData';
import { gridStyle, type ChartInstance } from '../../lib/chartSetup';
import { colorFor, fmtMoney } from '../../lib/format';
import type { AtendimentoRecord } from '../../types';

interface TeamSectionProps {
  data: AtendimentoRecord[];
  registerChart: (key: string, instance: ChartInstance | null | undefined) => void;
}

export function TeamSection({ data, registerChart }: TeamSectionProps) {
  const arr = useMemo(() => topEntries(countBy(data, (r) => r.tecnico), 10), [data]);
  const ca = useMemo(() => {
    const cost = sumBy(data, (r) => r.tecnico, (r) => r.custo);
    return Object.entries(cost)
      .filter(([k, v]) => k && k !== '(Não informado)' && v > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [data]);
  const maxCost = ca.length ? ca[0][1] : 1;

  return (
    <>
      <div className="section-title">
        <div className="bar" />
        <h2>Desempenho de Equipe e Custos</h2>
        <span>ranking de técnicos</span>
      </div>
      <div className="grid2">
        <div className="card">
          <div className="card-head">
            <h3>Top 10 Técnicos · Mais Atendimentos</h3>
            <span className="tag">{arr.length} técnico(s)</span>
          </div>
          <div className="chart-box tall">
            <Bar
              ref={(instance) => registerChart('techCount', instance)}
              data={{
                labels: arr.map((a) => a[0]),
                datasets: [
                  {
                    label: 'Atendimentos',
                    data: arr.map((a) => a[1]),
                    backgroundColor: arr.map((_, i) => colorFor(i)),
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
            <h3>Top 5 Técnicos · Maior Custo (R$)</h3>
            <span className="tag">{ca.length} técnico(s)</span>
          </div>
          {ca.length ? (
            <table>
              <thead>
                <tr>
                  <th>Técnico</th>
                  <th>Distribuição</th>
                  <th style={{ textAlign: 'right' }}>Custo</th>
                </tr>
              </thead>
              <tbody>
                {ca.map(([nome, custo], i) => (
                  <tr key={nome}>
                    <td>
                      <span className="rank">#{i + 1}</span> {nome}
                    </td>
                    <td style={{ width: '46%' }}>
                      <div className="bar-cell">
                        <div className="track">
                          <span style={{ width: `${((custo / maxCost) * 100).toFixed(1)}%`, background: colorFor(i) }} />
                        </div>
                      </div>
                    </td>
                    <td className="num">{fmtMoney(custo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-note">Nenhum atendimento com custo registrado no filtro atual.</div>
          )}
        </div>
      </div>
    </>
  );
}
