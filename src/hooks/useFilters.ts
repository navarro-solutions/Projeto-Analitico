import { useEffect, useMemo, useState } from 'react';
import { toISO } from '../lib/date';
import { toast } from '../lib/toast';
import type { AtendimentoRecord } from '../types';

export type QuickKey = 'hoje' | '7d' | '30d' | 'mes' | 'tudo' | null;

function computeBounds(records: AtendimentoRecord[]) {
  const dates = records.map((r) => r.dt).filter(Boolean).sort() as string[];
  return { start: dates[0] || '', end: dates[dates.length - 1] || '' };
}

function computeSetores(records: AtendimentoRecord[]): Set<string> {
  const contagem: Record<string, number> = {};
  records.forEach((r) => {
    contagem[r.setor] = (contagem[r.setor] || 0) + 1;
  });
  return new Set(Object.keys(contagem));
}

export function useFilters(records: AtendimentoRecord[]) {
  const [start, setStart] = useState(() => computeBounds(records).start);
  const [end, setEnd] = useState(() => computeBounds(records).end);
  const [setores, setSetores] = useState<Set<string>>(() => computeSetores(records));
  const [quick, setQuick] = useState<QuickKey>('tudo');

  /* toda vez que uma nova fonte de dados é carregada (nova referência de
     `records`), os filtros são sincronizados de volta para o intervalo
     completo e todos os setores selecionados — sincronização do estado local
     com uma fonte de dados externa (planilha/arquivo importado). */
  useEffect(() => {
    const bounds = computeBounds(records);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStart(bounds.start);
    setEnd(bounds.end);
    setSetores(computeSetores(records));
    setQuick('tudo');
  }, [records]);

  const setorCounts = useMemo(() => {
    const contagem: Record<string, number> = {};
    records.forEach((r) => {
      contagem[r.setor] = (contagem[r.setor] || 0) + 1;
    });
    return Object.entries(contagem).sort((a, b) => b[1] - a[1]);
  }, [records]);

  const dataBounds = useMemo(() => {
    const b = computeBounds(records);
    return { min: b.start, max: b.end };
  }, [records]);

  const filtered = useMemo(
    () =>
      records.filter((r) => {
        if (!r.dt) return false;
        if (r.dt < start || r.dt > end) return false;
        if (!setores.has(r.setor)) return false;
        return true;
      }),
    [records, start, end, setores]
  );

  function setStartManual(v: string) {
    setStart(v);
    setQuick(null);
  }
  function setEndManual(v: string) {
    setEnd(v);
    setQuick(null);
  }

  function toggleSetor(s: string) {
    setSetores((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  }

  function applyQuick(key: Exclude<QuickKey, null>) {
    const { min, max } = dataBounds;
    if (!min || !max) return;
    const maxD = new Date(max + 'T00:00:00');
    let s = min, e = max;
    if (key === 'hoje') {
      s = max;
      e = max;
    } else if (key === '7d') {
      const d = new Date(maxD);
      d.setDate(d.getDate() - 7);
      s = toISO(d) || min;
      e = max;
    } else if (key === '30d') {
      const d = new Date(maxD);
      d.setDate(d.getDate() - 30);
      s = toISO(d) || min;
      e = max;
    } else if (key === 'mes') {
      s = max.slice(0, 8) + '01';
      e = max;
    }
    setStart(s);
    setEnd(e);
    setQuick(key);
  }

  function reset() {
    const bounds = computeBounds(records);
    setStart(bounds.start);
    setEnd(bounds.end);
    setSetores(new Set(records.map((r) => r.setor)));
    setQuick('tudo');
    toast('Filtros limpos');
  }

  return {
    start,
    end,
    setores,
    quick,
    dataBounds,
    setorCounts,
    filtered,
    setStartManual,
    setEndManual,
    toggleSetor,
    applyQuick,
    reset,
  };
}
