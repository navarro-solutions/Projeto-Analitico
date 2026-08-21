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
  '#E8B923', '#F2D272', '#B08D57', '#FFFFFF', '#8A7B4E',
  '#D8D3C4', '#C99A1F', '#6E695D', '#F4E3A1', '#A67C3D',
];
export const colorFor = (i: number): string => PALETTE[i % PALETTE.length];

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
