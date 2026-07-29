import { fmtDate } from './format';
import type { AtendimentoRecord } from '../types';

export function exportCsv(data: AtendimentoRecord[], start: string, end: string): void {
  const head = [
    'Data Abertura', 'Data Conclusão', 'Cliente', 'Técnico', 'Tipo de Atendimento',
    'Setor', 'Origem do Setor', 'Tipo de Defeito', 'Status', 'Retorno', 'Custo (R$)', 'TMA (h)',
  ];
  const q = (s: unknown) => '"' + String(s).replace(/"/g, '""') + '"';
  const lines = [head.join(';')];
  data.forEach((r) =>
    lines.push(
      [
        fmtDate(r.dt), fmtDate(r.dtc), q(r.cliente), q(r.tecnico), q(r.tipo), q(r.setor),
        q(r.setorOrigem), q(r.defeito), q(r.status), r.retorno ? 'Sim' : 'Não',
        r.custo.toFixed(2).replace('.', ','), r.tma ?? '',
      ].join(';')
    )
  );
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atendimentos_${start}_a_${end}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
