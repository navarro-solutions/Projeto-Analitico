export const fmtInt = (n: number): string => n.toLocaleString('pt-BR');

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m] as string));

export const fmtMoney = (n: number): string =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const fmtDate = (s: string | null | undefined): string => {
  if (!s) return '—';
  const [y, m, d] = s.split('-');
  return `${d}/${m}/${y}`;
};

const PALETTE = [
  '#E8821A', '#F2A050', '#C96B12', '#F7C08A', '#B85A0E',
  '#FFD9AD', '#9C4B0C', '#FCE4C7', '#D9720F', '#FFB670',
];
export const colorFor = (i: number): string => PALETTE[i % PALETTE.length];

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
