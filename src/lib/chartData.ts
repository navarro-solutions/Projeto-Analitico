import { MESES } from './format';
import type { AtendimentoRecord } from '../types';

export interface TrendPoint {
  labels: string[];
  counts: number[];
  custos: number[];
}

export function trendData(data: AtendimentoRecord[]): TrendPoint {
  const byKey: Record<string, { total: number; custo: number }> = {};
  data.forEach((r) => {
    if (!r.dt) return;
    const k = r.dt.slice(0, 7);
    if (!byKey[k]) byKey[k] = { total: 0, custo: 0 };
    byKey[k].total++;
    byKey[k].custo += r.custo;
  });
  const keys = Object.keys(byKey).sort();
  const labels = keys.map((k) => {
    const [y, m] = k.split('-');
    return `${MESES[+m - 1].slice(0, 3)}/${y.slice(2)}`;
  });
  return { labels, counts: keys.map((k) => byKey[k].total), custos: keys.map((k) => byKey[k].custo) };
}

export function topEntries(counts: Record<string, number>, n: number, excludeEmpty = true): [string, number][] {
  return Object.entries(counts)
    .filter(([k]) => k && (!excludeEmpty || k !== '(Não informado)'))
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
}

export function countBy(data: AtendimentoRecord[], key: (r: AtendimentoRecord) => string): Record<string, number> {
  const cnt: Record<string, number> = {};
  data.forEach((r) => {
    const k = key(r);
    cnt[k] = (cnt[k] || 0) + 1;
  });
  return cnt;
}

export function sumBy(data: AtendimentoRecord[], key: (r: AtendimentoRecord) => string, value: (r: AtendimentoRecord) => number): Record<string, number> {
  const sum: Record<string, number> = {};
  data.forEach((r) => {
    const k = key(r);
    sum[k] = (sum[k] || 0) + value(r);
  });
  return sum;
}
