import { CONFIG } from '../config';
import { fmtInt, fmtMoney } from './format';
import type { AtendimentoRecord, CustoResumo } from '../types';

/* Custo médio real de uma visita em campo (base para a economia do remoto) */
export function custoVisitaCampo(allRecords: AtendimentoRecord[]): number {
  if (CONFIG.CUSTO_VISITA_CAMPO) return CONFIG.CUSTO_VISITA_CAMPO;
  const vals = allRecords.filter((r) => r.setor === 'Atendimento em Campo' && r.custo > 0).map((r) => r.custo);
  if (!vals.length) return 0;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

/* Modo economia: ativo quando o único setor filtrado é Atendimento Remoto */
export function modoEconomia(setores: Set<string>): boolean {
  return setores.size === 1 && setores.has('Atendimento Remoto');
}

const ROTULOS: Record<string, string> = {
  'Atendimento em Campo': 'Campo',
  'Atendimento Remoto': 'Remoto',
  'Manutenção Preventiva': 'Preventiva',
  'Instalação de Equipamentos': 'Instalação',
  'Administrativo/Estoque': 'Administrativo',
};
export function rotuloSetorCurto(s: string): string {
  return ROTULOS[s] || s;
}

/* Define o que o 5º cartão mostra conforme o filtro de setor ativo */
export function resumoCusto(dados: AtendimentoRecord[], allRecords: AtendimentoRecord[], setores: Set<string>): CustoResumo {
  const sel = [...setores];
  if (modoEconomia(setores)) {
    const ref = custoVisitaCampo(allRecords);
    const qtd = dados.filter((r) => r.setor === 'Atendimento Remoto').length;
    return {
      modo: 'economia',
      cor: 'green',
      valor: qtd * ref,
      label: 'Economia Estimada · Remoto',
      sub: ref
        ? `${fmtInt(qtd)} chamados sem deslocamento × ${fmtMoney(ref)} (visita média em campo)`
        : 'sem base de custo de visita em campo no período',
      subPdf: `${fmtInt(qtd)} sem deslocamento`,
    };
  }
  if (sel.length === 1) {
    const total = dados.reduce((a, r) => a + r.custo, 0);
    const comValor = dados.filter((r) => r.custo > 0).length;
    return {
      modo: 'setor',
      cor: 'red',
      valor: total,
      label: `Custo Total · ${rotuloSetorCurto(sel[0])}`,
      sub: `${fmtInt(comValor)} de ${fmtInt(dados.length)} OS com valor lançado`,
      subPdf: `${fmtInt(comValor)} de ${fmtInt(dados.length)} OS com valor`,
    };
  }
  const campo = dados.filter((r) => r.setor === 'Atendimento em Campo').reduce((a, r) => a + r.custo, 0);
  const geral = dados.reduce((a, r) => a + r.custo, 0);
  return {
    modo: 'campo',
    cor: 'red',
    valor: campo,
    label: 'Custo Total · Campo',
    sub: `${fmtMoney(geral)} custo geral (todos os setores)`,
    subPdf: 'visitas em campo',
  };
}

export interface KpiValues {
  total: number;
  pctConcl: number;
  concl: number;
  retornos: number;
  pctRetorno: number;
  tmaHoras: number;
  tmaCount: number;
  setoresMonitorados: number;
  custo: CustoResumo;
}

export function computeKpis(dados: AtendimentoRecord[], allRecords: AtendimentoRecord[], setores: Set<string>): KpiValues {
  const total = dados.length;
  const concl = dados.filter((r) => r.status === 'Concluída').length;
  const pctConcl = total ? Math.round((concl / total) * 1000) / 10 : 0;
  const retornos = dados.filter((r) => r.retorno).length;
  const pctRetorno = total ? Math.round((retornos / total) * 1000) / 10 : 0;
  const tmas = dados.map((r) => r.tma).filter((v): v is number => v !== null && v !== undefined);
  const tmaHoras = tmas.length ? tmas.reduce((a, b) => a + b, 0) / tmas.length : 0;
  const setoresMonitorados = new Set(allRecords.map((r) => r.setor)).size;
  return {
    total,
    pctConcl,
    concl,
    retornos,
    pctRetorno,
    tmaHoras,
    tmaCount: tmas.length,
    setoresMonitorados,
    custo: resumoCusto(dados, allRecords, setores),
  };
}
