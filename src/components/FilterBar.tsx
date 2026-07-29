import type { QuickKey } from '../hooks/useFilters';
import { fmtInt } from '../lib/format';

interface FilterBarProps {
  start: string;
  end: string;
  dataBounds: { min: string; max: string };
  quick: QuickKey;
  setorCounts: [string, number][];
  setores: Set<string>;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  onQuick: (key: Exclude<QuickKey, null>) => void;
  onToggleSetor: (s: string) => void;
  onReset: () => void;
}

const QUICK_OPTIONS: { key: Exclude<QuickKey, null>; label: string }[] = [
  { key: 'hoje', label: 'Hoje' },
  { key: '7d', label: '7 dias' },
  { key: '30d', label: '30 dias' },
  { key: 'mes', label: 'Mês atual' },
  { key: 'tudo', label: 'Tudo' },
];

export function FilterBar({
  start,
  end,
  dataBounds,
  quick,
  setorCounts,
  setores,
  onStartChange,
  onEndChange,
  onQuick,
  onToggleSetor,
  onReset,
}: FilterBarProps) {
  return (
    <div className="filterbar no-print">
      <div className="f-group">
        <div className="f-label">Período</div>
        <div className="f-row">
          <input
            type="date"
            value={start}
            min={dataBounds.min}
            max={dataBounds.max}
            onChange={(e) => onStartChange(e.target.value)}
          />
          <span style={{ color: 'var(--muted-2)', fontSize: 12 }}>até</span>
          <input
            type="date"
            value={end}
            min={dataBounds.min}
            max={dataBounds.max}
            onChange={(e) => onEndChange(e.target.value)}
          />
        </div>
      </div>
      <div className="f-divider" />
      <div className="f-group">
        <div className="f-label">Seleção rápida</div>
        <div className="f-row">
          {QUICK_OPTIONS.map((q) => (
            <div
              key={q.key}
              className={`chip${quick === q.key ? ' active' : ''}`}
              onClick={() => onQuick(q.key)}
            >
              {q.label}
            </div>
          ))}
        </div>
      </div>
      <div className="f-divider" />
      <div className="f-group" style={{ flex: 1, minWidth: 280 }}>
        <div className="f-label">Setor / Tipo de serviço</div>
        <div className="f-row">
          {setorCounts.map(([s, count]) => (
            <div
              key={s}
              className={`seg-chip${setores.has(s) ? ' active' : ''}`}
              onClick={() => onToggleSetor(s)}
            >
              <span className="dot" />
              {s}{' '}
              <b style={{ fontFamily: 'var(--mono)', fontSize: 11, opacity: 0.65 }}>{fmtInt(count)}</b>
            </div>
          ))}
        </div>
      </div>
      <button className="f-reset" onClick={onReset}>
        Limpar filtros
      </button>
    </div>
  );
}
