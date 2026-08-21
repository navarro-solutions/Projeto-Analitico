import type { ReactNode } from 'react';
import { fmtInt, fmtMoney } from '../lib/format';
import type { KpiValues } from '../lib/kpi';
import { IconConcl, IconCusto, IconEconomia, IconRetorno, IconTma, IconTotal } from './icons';

interface KpiCardProps {
  accent: string;
  label: string;
  icon: ReactNode;
  value: string;
  sub: ReactNode;
  progress?: number;
}

function KpiCard({ accent, label, icon, value, sub, progress }: KpiCardProps) {
  return (
    <div className="kpi" style={{ '--accent': accent } as React.CSSProperties}>
      <div className="kpi-top">
        <span className="kpi-label">{label}</span>
        <div className="kpi-icon">{icon}</div>
      </div>
      <div className="kpi-value">{value}</div>
      {progress !== undefined && (
        <div className="progress">
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
      <div className="kpi-sub">{sub}</div>
    </div>
  );
}

export function KpiGrid({ kpi }: { kpi: KpiValues }) {
  const tmaLabel = kpi.tmaHoras >= 24 ? `${(kpi.tmaHoras / 24).toFixed(1)}d` : `${kpi.tmaHoras.toFixed(1)}h`;

  return (
    <div className="kpis">
      <KpiCard
        accent="var(--gold)"
        label="Total de Atendimentos"
        icon={<IconTotal />}
        value={fmtInt(kpi.total)}
        sub={<><b>{kpi.setoresMonitorados}</b> categorias de serviço monitoradas</>}
      />
      <KpiCard
        accent="var(--green)"
        label="Concluídos vs. Em Aberto"
        icon={<IconConcl />}
        value={`${kpi.pctConcl}%`}
        progress={kpi.pctConcl}
        sub={
          <>
            <b>{fmtInt(kpi.concl)}</b> concluídos · <b>{fmtInt(kpi.total - kpi.concl)}</b> em aberto
          </>
        }
      />
      <KpiCard
        accent="var(--amber)"
        label="Retornos (Reincidências)"
        icon={<IconRetorno />}
        value={fmtInt(kpi.retornos)}
        sub={<><b>{kpi.pctRetorno}%</b> de taxa de reincidência</>}
      />
      <KpiCard
        accent="var(--bronze)"
        label="Tempo Médio de Atendimento"
        icon={<IconTma />}
        value={tmaLabel}
        sub={
          <>
            média de <b>{kpi.tmaHoras.toFixed(0)}h</b> ({kpi.tmaCount} OS c/ datas)
          </>
        }
      />
      <KpiCard
        accent={kpi.custo.cor === 'green' ? 'var(--green)' : 'var(--red)'}
        label={kpi.custo.label}
        icon={kpi.custo.modo === 'economia' ? <IconEconomia /> : <IconCusto />}
        value={fmtMoney(kpi.custo.valor)}
        sub={kpi.custo.sub}
      />
    </div>
  );
}
