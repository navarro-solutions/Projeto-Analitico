import { parseCSV } from './csv';
import { rowsToRecords } from './normalize';
import type { AtendimentoRecord } from '../types';

export function extractSheetId(input: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';
  const m = trimmed.match(/\/d\/([a-zA-Z0-9-_]{20,})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return '';
}

export function gvizURL(id: string, aba: string): string {
  return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(aba)}`;
}

async function fetchAba(id: string, aba: string): Promise<AtendimentoRecord[]> {
  const res = await fetch(gvizURL(id, aba), { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} na aba "${aba}"`);
  const txt = await res.text();
  if (txt.trim().startsWith('<')) throw new Error('acesso negado (planilha não está pública)');
  return rowsToRecords(parseCSV(txt, ','));
}

export interface CarregarOnlineResult {
  recs: AtendimentoRecord[];
  okAbas: string[];
  falhas: string[];
}

export async function carregarOnline(id: string, abas: string[]): Promise<CarregarOnlineResult> {
  const results = await Promise.allSettled(abas.map((a) => fetchAba(id, a)));
  const recs: AtendimentoRecord[] = [];
  const okAbas: string[] = [];
  const falhas: string[] = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.length) {
      recs.push(...r.value);
      okAbas.push(abas[i]);
    } else falhas.push(abas[i]);
  });
  if (!recs.length) throw new Error('nenhuma aba retornou dados');
  return { recs, okAbas, falhas };
}
