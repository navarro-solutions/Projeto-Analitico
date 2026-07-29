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
  '#2DD4E8', '#F5A623', '#9B8CF2', '#34D399', '#F4615C',
  '#5EA8FF', '#E879C1', '#FBBF24', '#4ADE80', '#F87171',
];
export const colorFor = (i: number): string => PALETTE[i % PALETTE.length];

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
