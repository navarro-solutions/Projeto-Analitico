export interface AtendimentoRecord {
  dt: string | null; // data de abertura, ISO yyyy-mm-dd
  dtc: string | null; // data de conclusão, ISO yyyy-mm-dd
  cliente: string;
  tecnico: string;
  tipo: string;
  setor: string;
  setorOrigem: string;
  defeito: string;
  status: string;
  retorno: boolean;
  custo: number;
  tma: number | null; // horas entre abertura e conclusão
}

export type SourceState = 'loading' | 'live' | 'file' | 'snapshot' | 'error';

export interface SourceInfo {
  state: SourceState;
  summary: string;
  detail?: string;
}

export interface FilterState {
  start: string;
  end: string;
  setores: Set<string>;
}

export interface CustoResumo {
  modo: 'economia' | 'setor' | 'campo';
  cor: 'green' | 'red';
  valor: number;
  label: string;
  sub: string;
  subPdf: string;
}
