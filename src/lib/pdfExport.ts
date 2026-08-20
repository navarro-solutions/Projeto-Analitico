import { fmtDate, fmtInt, fmtMoney } from './format';
import { computeKpis } from './kpi';
import type { ChartInstance } from './chartSetup';
import type { AtendimentoRecord } from '../types';

const PAL = {
  bg: [11, 20, 32] as [number, number, number],
  panel: [16, 28, 44] as [number, number, number],
  panel2: [19, 34, 52] as [number, number, number],
  border: [34, 51, 74] as [number, number, number],
  text: [231, 237, 245] as [number, number, number],
  muted: [140, 160, 184] as [number, number, number],
  muted2: [95, 112, 134] as [number, number, number],
  cyan: [45, 212, 232] as [number, number, number],
  green: [52, 211, 153] as [number, number, number],
  amber: [245, 166, 35] as [number, number, number],
  red: [244, 97, 92] as [number, number, number],
  violet: [155, 140, 242] as [number, number, number],
};
const CORES = ['#2DD4E8', '#F5A623', '#9B8CF2', '#34D399', '#F4615C', '#5EA8FF', '#E879C1', '#FBBF24', '#4ADE80', '#F87171'];
const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16),
];

interface CapturedImage {
  url: string;
  w: number;
  h: number;
}

function capturaChart(chart: ChartInstance | null | undefined, escala = 3): CapturedImage | null {
  if (!chart) return null;
  const dprAntigo = chart.options.devicePixelRatio;
  const animAntiga = chart.options.animation;
  try {
    chart.options.devicePixelRatio = escala;
    chart.options.animation = false;
    chart.resize();
    chart.update('none');
    const cv = chart.canvas;
    const tmp = document.createElement('canvas');
    tmp.width = cv.width;
    tmp.height = cv.height;
    const x = tmp.getContext('2d');
    if (!x) return null;
    x.fillStyle = '#101C2C';
    x.fillRect(0, 0, tmp.width, tmp.height);
    x.drawImage(cv, 0, 0);
    return { url: tmp.toDataURL('image/png'), w: tmp.width, h: tmp.height };
  } finally {
    chart.options.devicePixelRatio = dprAntigo;
    chart.options.animation = animAntiga;
    chart.resize();
    chart.update('none');
  }
}

const chave = (r: AtendimentoRecord) => String(r.defeito || '').trim().toUpperCase();

interface GerarPdfParams {
  dados: AtendimentoRecord[]; // registros filtrados
  allRecords: AtendimentoRecord[];
  start: string;
  end: string;
  setores: Set<string>;
  charts: Record<string, ChartInstance | null | undefined>;
}

export async function gerarPDF({ dados, allRecords, start, end, setores, charts }: GerarPdfParams): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const PW = 210, PH = 297, M = 12, CW = PW - 2 * M;

  const fundo = () => {
    doc.setFillColor(...PAL.bg);
    doc.rect(0, 0, PW, PH, 'F');
  };
  const painel = (x: number, y: number, w: number, h: number, r = 2) => {
    doc.setFillColor(...PAL.panel);
    doc.setDrawColor(...PAL.border);
    doc.setLineWidth(0.2);
    doc.roundedRect(x, y, w, h, r, r, 'FD');
  };
  fundo();

  /* ---------- cabeçalho ---------- */
  doc.setFillColor(...PAL.panel2);
  doc.rect(0, 0, PW, 26, 'F');
  doc.setFillColor(...PAL.cyan);
  doc.rect(0, 0, PW, 0.8, 'F');
  doc.setTextColor(...PAL.text);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Central de Operações', M, 11);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...PAL.muted);
  doc.text('Gestão de Atendimentos · CFTV · Alarmes · Controle de Acesso', M, 16);
  doc.setFontSize(7.4);
  doc.setTextColor(...PAL.muted2);
  const setoresTxt = [...setores].join(' · ') || 'nenhum';
  doc.text(`${fmtDate(start)} a ${fmtDate(end)}   |   ${setoresTxt}`, M, 21.5);
  doc.setTextColor(...PAL.cyan);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(fmtInt(dados.length), PW - M, 13, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.6);
  doc.setTextColor(...PAL.muted2);
  doc.text('ATENDIMENTOS', PW - M, 17.5, { align: 'right' });
  doc.text(new Date().toLocaleString('pt-BR'), PW - M, 21.5, { align: 'right' });
  let y = 32;

  const espaco = (h: number) => {
    if (y + h > PH - 14) {
      doc.addPage();
      fundo();
      y = M + 4;
    }
  };

  /* ---------- KPIs ---------- */
  const kpi = computeKpis(dados, allRecords, setores);
  const kpis: [string, string, string, [number, number, number]][] = [
    ['TOTAL DE ATENDIMENTOS', fmtInt(kpi.total), `${kpi.setoresMonitorados} setores`, PAL.cyan],
    ['CONCLUÍDOS', `${kpi.pctConcl}%`, `${fmtInt(kpi.concl)} de ${fmtInt(kpi.total)}`, PAL.green],
    ['RETORNOS', fmtInt(kpi.retornos), `${kpi.pctRetorno}% de reincidência`, PAL.amber],
    ['TEMPO MÉDIO', kpi.tmaHoras >= 24 ? `${(kpi.tmaHoras / 24).toFixed(1)}d` : `${kpi.tmaHoras.toFixed(1)}h`, `${kpi.tmaCount} OS c/ datas`, PAL.violet],
    [kpi.custo.label.toUpperCase(), fmtMoney(kpi.custo.valor), kpi.custo.subPdf, kpi.custo.cor === 'green' ? PAL.green : PAL.red],
  ];
  const bw = (CW - 4 * 2.5) / 5, bh = 21;
  kpis.forEach((k, i) => {
    const x = M + i * (bw + 2.5);
    painel(x, y, bw, bh);
    doc.setFillColor(...k[3]);
    doc.rect(x + 1, y, bw - 2, 0.7, 'F');
    doc.setTextColor(...PAL.muted2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(5.4);
    doc.text(doc.splitTextToSize(k[0], bw - 5)[0], x + 3, y + 6);
    doc.setTextColor(...PAL.text);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(String(k[1]).length > 9 ? 8.5 : 11);
    doc.text(String(k[1]), x + 3, y + 13.5);
    doc.setTextColor(...PAL.muted2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.6);
    doc.text(doc.splitTextToSize(k[2], bw - 5)[0], x + 3, y + 18);
  });
  y += bh + 7;

  /* ---------- helper de bloco de gráfico ---------- */
  const bloco = (titulo: string, chave: string, x: number, w: number, alturaMax?: number): number => {
    const img = capturaChart(charts[chave] || undefined);
    if (!img) return 0;
    let h = (w * img.h) / img.w;
    if (alturaMax && h > alturaMax) h = alturaMax;
    painel(x, y, w, h + 9);
    doc.setTextColor(...PAL.text);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(titulo, x + 3.5, y + 6);
    doc.addImage(img.url, 'PNG', x + 2, y + 7.5, w - 4, h);
    return h + 9;
  };

  /* ---------- tendência ---------- */
  let h = bloco('Tendência Mensal — volume e custo', 'trend', M, CW, 44);
  y += h + 5;

  /* ---------- técnicos e clientes ---------- */
  const half = (CW - 5) / 2;
  espaco(60);
  const h1 = bloco('Top 10 Técnicos — atendimentos', 'techCount', M, half, 52);
  const yGuard = y;
  const h2 = bloco('Top 10 Clientes — atendimentos', 'clientes', M + half + 5, half, 52);
  y = yGuard + Math.max(h1, h2) + 5;

  /* ---------- defeitos: donut + legenda vetorial ---------- */
  const cnt: Record<string, number> = {};
  dados.forEach((r) => {
    const k = chave(r);
    cnt[k] = (cnt[k] || 0) + 1;
  });
  const arr = Object.entries(cnt)
    .filter(([k]) => k && k !== '(NÃO INFORMADO)')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const totTop = arr.reduce((a, b) => a + b[1], 0) || 1;
  const maxTop = arr.length ? arr[0][1] : 1;

  const dh = Math.max(56, arr.length * 8.6 + 14);
  espaco(dh + 6);
  painel(M, y, CW, dh);
  doc.setTextColor(...PAL.text);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Tipos de Defeito Mais Frequentes', M + 3.5, y + 6);

  const dImg = capturaChart(charts.defeitos || undefined);
  const dSize = dh - 13;
  if (dImg) doc.addImage(dImg.url, 'PNG', M + 3, y + 9, dSize, dSize);

  const lx = M + dSize + 9, lw = CW - dSize - 15;
  arr.forEach((a, i) => {
    const yy = y + 13.5 + i * 8.4, cor = hexRgb(CORES[i % CORES.length]);
    doc.setFillColor(...cor);
    doc.roundedRect(lx, yy - 2.4, 2.4, 2.4, 0.5, 0.5, 'F');
    doc.setTextColor(...PAL.text);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(doc.splitTextToSize(a[0], lw - 30)[0], lx + 4.5, yy);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.6);
    doc.text(fmtInt(a[1]), lx + lw - 13, yy, { align: 'right' });
    doc.setTextColor(...PAL.muted2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    doc.text(`${Math.round((a[1] / totTop) * 100)}%`, lx + lw, yy, { align: 'right' });
    doc.setFillColor(12, 24, 38);
    doc.roundedRect(lx + 4.5, yy + 1.5, lw - 4.5, 1.2, 0.5, 0.5, 'F');
    doc.setFillColor(...cor);
    doc.roundedRect(lx + 4.5, yy + 1.5, ((lw - 4.5) * a[1]) / maxTop, 1.2, 0.5, 0.5, 'F');
  });
  doc.setTextColor(...PAL.muted2);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.text(`${fmtInt(totTop)} ocorrências no top ${arr.length}`, M + 3 + dSize / 2, y + dh - 2, { align: 'center' });
  y += dh + 5;

  /* ---------- volume vs retornos ---------- */
  espaco(70);
  h = bloco('Volume Total vs. Retornos por Defeito', 'defeitosRet', M, CW, 78);
  y += h + 5;

  /* ---------- tabelas ---------- */
  interface Col { t: string; x: number; a: 'l' | 'r' }
  const tabela = (titulo: string, cols: Col[], linhas: string[][]) => {
    if (!linhas.length) return;
    const alt = 12 + linhas.length * 6.2;
    espaco(alt + 4);
    painel(M, y, CW, alt);
    doc.setTextColor(...PAL.text);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(titulo, M + 3.5, y + 6);
    let yy = y + 9.5;
    doc.setFillColor(...PAL.panel2);
    doc.rect(M + 2, yy, CW - 4, 5, 'F');
    doc.setFontSize(5.8);
    doc.setTextColor(...PAL.muted2);
    doc.setFont('helvetica', 'bold');
    cols.forEach((cl) => doc.text(cl.t, M + cl.x, yy + 3.4, { align: cl.a === 'r' ? 'right' : 'left' }));
    yy += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    linhas.forEach((ln, i) => {
      if (i % 2) {
        doc.setFillColor(...PAL.panel2);
        doc.rect(M + 2, yy, CW - 4, 6.2, 'F');
      }
      ln.forEach((v, ci) => {
        const cl = cols[ci];
        doc.setTextColor(...(ci === 0 ? PAL.text : PAL.muted));
        if (ci === 0) doc.setFont('helvetica', 'normal');
        else doc.setFont('helvetica', 'bold');
        const larg = (cols[ci + 1] ? cols[ci + 1].x : CW) - cl.x - 4;
        const txt = cl.a === 'r' ? String(v) : doc.splitTextToSize(String(v), larg)[0];
        doc.text(txt, M + cl.x, yy + 4.2, { align: cl.a === 'r' ? 'right' : 'left' });
      });
      yy += 6.2;
    });
    y += alt + 5;
  };

  const cost: Record<string, number> = {};
  dados.forEach((r) => {
    cost[r.tecnico] = (cost[r.tecnico] || 0) + r.custo;
  });
  tabela(
    'Top 5 Técnicos por Custo',
    [{ t: 'TÉCNICO', x: 5, a: 'l' }, { t: 'CUSTO', x: CW - 5, a: 'r' }],
    Object.entries(cost)
      .filter(([k, v]) => v > 0 && k !== '(Não informado)')
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map((a, i) => [`${i + 1}.  ${a[0]}`, fmtMoney(a[1])])
  );

  const cli: Record<string, number> = {};
  dados.forEach((r) => {
    cli[r.cliente] = (cli[r.cliente] || 0) + 1;
  });
  const cr: Record<string, number> = {};
  dados
    .filter((r) => r.retorno)
    .forEach((r) => {
      cr[r.cliente] = (cr[r.cliente] || 0) + 1;
    });
  tabela(
    'Clientes com Mais Retornos',
    [{ t: 'CLIENTE', x: 5, a: 'l' }, { t: 'RETORNOS', x: CW - 32, a: 'r' }, { t: '% DO TOTAL', x: CW - 5, a: 'r' }],
    Object.entries(cr)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map((a, i) => [`${i + 1}.  ${a[0]}`, fmtInt(a[1]), `${Math.round((a[1] / (cli[a[0]] || a[1])) * 100)}%`])
  );

  /* ---------- rodapé ---------- */
  const tot = doc.getNumberOfPages();
  for (let p = 1; p <= tot; p++) {
    doc.setPage(p);
    doc.setDrawColor(...PAL.border);
    doc.setLineWidth(0.2);
    doc.line(M, PH - 10, PW - M, PH - 10);
    doc.setFontSize(6.2);
    doc.setTextColor(...PAL.muted2);
    doc.setFont('helvetica', 'normal');
    doc.text('Setor real quando preenchido na planilha; estimado quando ausente.', M, PH - 6);
    doc.text(`${p} / ${tot}`, PW - M, PH - 6, { align: 'right' });
  }

  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dashboard_atendimentos_${start}_a_${end}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
