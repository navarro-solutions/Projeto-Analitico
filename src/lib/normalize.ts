import { CONFIG } from '../config';
import type { AtendimentoRecord } from '../types';
import { toISO as toISOInternal } from './date';

export function normHeader(h: unknown): string {
  return String(h || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

export function pick(obj: Record<string, unknown>, ...names: string[]): unknown {
  for (const n of names) {
    if (obj[n] !== undefined && obj[n] !== '') return obj[n];
  }
  return '';
}

export function parseDate(v: unknown): Date | null {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return isNaN(v.getTime()) ? null : v;
  if (typeof v === 'number') {
    /* número de série do Excel */
    if (v > 20000 && v < 80000) {
      const d = new Date(Math.round((v - 25569) * 864e5));
      return isNaN(d.getTime()) ? null : d;
    }
    return null;
  }
  const s = String(v).trim();
  if (!s) return null;
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2}):(\d{2}))?/); /* dd/mm/aaaa */
  if (m) {
    const d = +m[1], mo = +m[2], y = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    return new Date(y, mo - 1, d, m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
  }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/); /* aaaa-mm-dd */
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
  return null;
}

export const toISO = toISOInternal;

export function parseMoney(s: unknown): number {
  if (s === undefined || s === null) return 0;
  if (typeof s === 'number') return isFinite(s) ? s : 0;
  let str = String(s).trim();
  if (!str) return 0;
  str = str.replace(/R\$/gi, '').replace(/\s/g, '').replace(/[^\d.,-]/g, '');
  if (!str) return 0;
  const hasDot = str.includes('.'), hasComma = str.includes(',');
  if (hasDot && hasComma) {
    str = str.replace(/\./g, '').replace(',', '.'); // 1.234,56 -> ponto = milhar
  } else if (hasComma) {
    str = str.replace(',', '.'); // 220,00
  } else if (hasDot) {
    if (!/\.\d{1,2}$/.test(str)) str = str.replace(/\./g, ''); // 220.00 vs 1.234
  }
  const v = parseFloat(str);
  return isNaN(v) ? 0 : v;
}

export function normTipo(t: string): string {
  const up = (t || '').trim().toUpperCase();
  if (up.includes('SOLICIT')) return 'Solicitação de Equipamentos';
  if (up.includes('PREVENT')) return 'Preventiva';
  if (up.includes('INSTAL')) return 'Instalação';
  if (up.includes('ADMINIST')) return 'Administrativo';
  if (up.includes('CORRET')) return 'Corretiva';
  if (!up) return 'Não informado';
  return up.charAt(0) + up.slice(1).toLowerCase();
}

/* Registro de setores livres: a 1ª grafia encontrada vira a oficial, evitando
   que "Estoque" e "ESTOQUE" virem dois filtros diferentes. */
const SETOR_CANON: Record<string, string> = {};
export function normSetorReal(s: string): string {
  const trimmed = (s || '').trim();
  if (!trimmed) return '';
  const u = trimmed.toUpperCase();
  if (u.includes('REMOTO')) return 'Atendimento Remoto';
  if (u.includes('CAMPO')) return 'Atendimento em Campo';
  if (u.includes('ADMINIST') || u.includes('ESTOQUE')) return 'Administrativo/Estoque';
  if (u.includes('PREVENT')) return 'Manutenção Preventiva';
  if (u.includes('INSTALA')) return 'Instalação de Equipamentos';
  if (!SETOR_CANON[u]) SETOR_CANON[u] = trimmed;
  return SETOR_CANON[u];
}

export function setorHeuristico(defeito: string, tipo: string): string {
  const d = (defeito || '').toUpperCase();
  if (d.includes('REMOTO')) return 'Atendimento Remoto';
  if (tipo === 'Preventiva') return 'Manutenção Preventiva';
  if (tipo === 'Instalação' || d.includes('INSTALA')) return 'Instalação de Equipamentos';
  if (tipo === 'Solicitação de Equipamentos' || tipo === 'Administrativo') return 'Administrativo/Estoque';
  return 'Atendimento em Campo';
}

/* Converte linhas cruas (array de arrays) em registros normalizados */
export function rowsToRecords(rows: unknown[][]): AtendimentoRecord[] {
  if (!rows || rows.length < 2) return [];
  const headers = rows[0].map(normHeader);
  const out: AtendimentoRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.every((c) => c === null || c === undefined || String(c).trim() === '')) continue;
    const o: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      o[h] = r[idx] === undefined || r[idx] === null ? '' : r[idx];
    });
    const txt = (v: unknown) => String(v === null || v === undefined ? '' : v).trim();

    const cliente = txt(pick(o, 'cliente'));
    const tecnico = txt(pick(o, 'tecnico', 'tecnico responsavel'));
    const abertura = parseDate(pick(o, 'data de abertura', 'abertura', 'data abertura'));
    if (!cliente && !tecnico && !abertura) continue;

    const conclusao = parseDate(pick(o, 'data de conclusao', 'conclusao', 'data conclusao'));
    const tipo = normTipo(txt(pick(o, 'tipo de atendimento', 'tipo atendimento')));
    const defeito = txt(pick(o, 'tipo de defeito', 'defeito')) || '(Não informado)';
    const setorReal = normSetorReal(txt(pick(o, 'setor')));
    let setor = setorReal || setorHeuristico(defeito, tipo);
    let origem = setorReal ? 'Real' : 'Estimado';
    /* preventiva vira setor próprio, mesmo que a planilha diga "Campo" */
    if (
      CONFIG.SEPARAR_PREVENTIVAS &&
      tipo === 'Preventiva' &&
      setor !== 'Atendimento Remoto' &&
      setor !== 'Manutenção Preventiva'
    ) {
      setor = 'Manutenção Preventiva';
      origem = 'Regra: preventiva';
    }
    const custo = parseMoney(pick(o, 'valor atendimento', 'valoratendimento', 'valor do atendimento'));

    let tma: number | null = null;
    if (abertura && conclusao) {
      const h = (conclusao.getTime() - abertura.getTime()) / 36e5;
      if (h >= 0) tma = Math.round(h * 10) / 10;
    }
    out.push({
      dt: toISO(abertura),
      dtc: toISO(conclusao),
      cliente: cliente || '(Não informado)',
      tecnico: tecnico || '(Não informado)',
      tipo,
      setor,
      setorOrigem: origem,
      defeito,
      status: txt(pick(o, 'status')) || '(Não informado)',
      retorno: txt(pick(o, 'retorno')).toLowerCase() === 'sim',
      custo,
      tma,
    });
  }
  return out;
}
