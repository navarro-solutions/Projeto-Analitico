/* Detecta o separador: Excel em pt-BR salva com ";", Google Sheets com "," */
export function detectarSeparador(text: string): string {
  const amostra = text.slice(0, 5000).split(/\r?\n/).slice(0, 5).join('\n');
  let fora = true;
  const cont: Record<string, number> = { ';': 0, ',': 0, '\t': 0 };
  for (const ch of amostra) {
    if (ch === '"') fora = !fora;
    else if (fora && cont[ch] !== undefined) cont[ch]++;
  }
  return Object.keys(cont).reduce((a, b) => (cont[b] > cont[a] ? b : a), ',');
}

export function parseCSV(text: string, sep?: string): string[][] {
  const D = sep || detectarSeparador(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else inQ = false;
      } else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === D) {
        row.push(field);
        field = '';
      } else if (c === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (c !== '\r') field += c;
    }
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}
