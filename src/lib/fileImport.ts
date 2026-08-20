import { parseCSV } from './csv';
import { rowsToRecords } from './normalize';
import type { AtendimentoRecord } from '../types';

interface AbaRows {
  aba: string;
  rows: unknown[][];
}

async function lerArquivo(file: File): Promise<AbaRows[]> {
  const nome = file.name.toLowerCase();
  if (nome.endsWith('.csv')) {
    let txt = await file.text();
    if (txt.charCodeAt(0) === 0xfeff) txt = txt.slice(1); // remove BOM
    return [{ aba: file.name.replace(/\.csv$/i, ''), rows: parseCSV(txt) }];
  }
  const buf = await file.arrayBuffer();
  const XLSX = await import('xlsx');
  const wb = XLSX.read(buf, { type: 'array', cellDates: true });
  return wb.SheetNames.map((n) => ({
    aba: n,
    rows: XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '', blankrows: false }) as unknown[][],
  }));
}

export interface ImportResult {
  recs: AtendimentoRecord[];
  lidas: string[];
  vazias: string[];
  nomes: string;
}

export async function importarArquivos(files: FileList | File[]): Promise<ImportResult> {
  const list = Array.from(files);
  if (!list.length) throw new Error('nenhum arquivo selecionado');
  const recs: AtendimentoRecord[] = [];
  const lidas: string[] = [];
  const vazias: string[] = [];
  for (const f of list) {
    const abas = await lerArquivo(f);
    for (const { aba, rows } of abas) {
      const r = rowsToRecords(rows);
      if (r.length) {
        recs.push(...r);
        lidas.push(`${aba} (${r.length})`);
      } else vazias.push(aba);
    }
  }
  if (!recs.length) throw new Error('nenhuma linha reconhecida — confira os cabeçalhos das colunas');
  const nomes = list.map((f) => f.name).join(', ');
  return { recs, lidas, vazias, nomes };
}
