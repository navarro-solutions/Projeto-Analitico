import { useCallback, useEffect, useRef, useState } from 'react';
import { CONFIG } from '../config';
import { SNAPSHOT } from '../data/snapshot';
import { carregarOnline, extractSheetId } from '../lib/sheets';
import { importarArquivos } from '../lib/fileImport';
import { toast } from '../lib/toast';
import { fmtInt } from '../lib/format';
import type { AtendimentoRecord, SourceInfo } from '../types';

export function useAtendimentos() {
  const [records, setRecords] = useState<AtendimentoRecord[]>(SNAPSHOT);
  const [source, setSource] = useState<SourceInfo>({
    state: 'snapshot',
    summary: 'Cópia local — conecte a planilha ou importe um arquivo',
  });
  const hasRecords = useRef(SNAPSHOT.length > 0);

  const bootstrap = useCallback((recs: AtendimentoRecord[], info: SourceInfo) => {
    hasRecords.current = recs.length > 0;
    setRecords(recs);
    setSource(info);
  }, []);

  const syncSheetId = useCallback(
    async (id: string) => {
      setSource({ state: 'loading', summary: 'Conectando à planilha online…' });
      try {
        const { recs, okAbas, falhas } = await carregarOnline(id, CONFIG.ABAS);
        const aviso = falhas.length ? ` · não lidas: ${falhas.join(', ')}` : '';
        bootstrap(recs, {
          state: 'live',
          summary: 'Planilha online',
          detail: `${okAbas.length} aba(s) · atualizado ${new Date().toLocaleTimeString('pt-BR')}${aviso}`,
        });
        toast(`Sincronizado: ${fmtInt(recs.length)} registros`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setSource({
          state: 'error',
          summary: `Falha ao ler a planilha: ${message}`,
          detail: hasRecords.current ? undefined : 'usando cópia local',
        });
        if (!hasRecords.current) {
          bootstrap(SNAPSHOT, { state: 'snapshot', summary: 'Cópia local (planilha online indisponível)' });
        }
        toast('Não foi possível ler a planilha');
      }
    },
    [bootstrap]
  );

  /* botão "Conectar": exige um link/ID válido digitado */
  const connectSheet = useCallback(
    (url: string) => {
      const id = extractSheetId(url);
      if (!id) {
        toast('Link inválido — cole a URL completa do Sheets');
        return;
      }
      syncSheetId(id);
    },
    [syncSheetId]
  );

  /* botão "Sincronizar": usa o link digitado, ou a planilha configurada */
  const resyncSheet = useCallback(
    (url: string) => {
      const id = extractSheetId(url) || CONFIG.SHEET_ID;
      if (id) syncSheetId(id);
      else toast('Configure a planilha para sincronizar');
    },
    [syncSheetId]
  );

  const importFiles = useCallback(
    async (files: FileList | File[]) => {
      setSource({ state: 'loading', summary: 'Lendo arquivo…' });
      try {
        const { recs, lidas, vazias, nomes } = await importarArquivos(files);
        const aviso = vazias.length ? ` · ignoradas: ${vazias.join(', ')}` : '';
        bootstrap(recs, {
          state: 'file',
          summary: nomes,
          detail: `${lidas.length} aba(s): ${lidas.join(', ')}${aviso}`,
        });
        toast(`Importado: ${fmtInt(recs.length)} registros`);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setSource({ state: 'error', summary: `Falha ao ler o arquivo: ${message}` });
        toast('Não foi possível ler o arquivo');
      }
    },
    [bootstrap]
  );

  useEffect(() => {
    // fetch inicial de dados externos (planilha) ao montar — caso de uso
    // explicitamente coberto pelas regras de effects do React
    if (CONFIG.SHEET_ID && !CONFIG.SHEET_ID.startsWith('__')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncSheetId(CONFIG.SHEET_ID);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { records, source, importFiles, connectSheet, resyncSheet };
}
