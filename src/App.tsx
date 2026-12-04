import { useCallback, useEffect, useMemo, useRef } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import type { ChartInstance } from './lib/chartSetup';
import { TopBar } from './components/TopBar';
import { SourceBar } from './components/SourceBar';
import { FilterBar } from './components/FilterBar';
import { KpiGrid } from './components/KpiGrid';
import { Toast } from './components/Toast';
import { TrendChart } from './components/charts/TrendChart';
import { TeamSection } from './components/charts/TeamSection';
import { ClientesSection } from './components/charts/ClientesSection';
import { DefeitosSection } from './components/charts/DefeitosSection';
import { useAtendimentos } from './hooks/useAtendimentos';
import { useFilters } from './hooks/useFilters';
import { setupCharts } from './lib/chartSetup';
import { computeKpis } from './lib/kpi';
import { exportCsv } from './lib/csvExport';
import { gerarPDF } from './lib/pdfExport';
import { toast } from './lib/toast';
import { fmtInt } from './lib/format';

setupCharts();

const SOURCE_FOOT: Record<string, string> = {
  live: 'fonte: planilha online',
  file: 'fonte: arquivo importado',
  snapshot: 'fonte: cópia local',
  loading: '',
  error: '',
};

function App() {
  const { records, source, importFiles, connectSheet, resyncSheet } = useAtendimentos();
  const filters = useFilters(records);
  const chartsRef = useRef<Record<string, ChartInstance | null | undefined>>({});

  const registerChart = useCallback((key: string, instance: ChartInstance | null | undefined) => {
    chartsRef.current[key] = instance;
  }, []);

  const kpi = useMemo(
    () => computeKpis(filters.filtered, records, filters.setores),
    [filters.filtered, records, filters.setores]
  );

  useEffect(() => {
    document.title = 'Painel de Atendimentos Técnicos — Gotham Portaria';
  }, []);

  function handleExportCsv() {
    exportCsv(filters.filtered, filters.start, filters.end);
    toast(`CSV exportado · ${filters.filtered.length} linhas`);
  }

  async function handleExportPdf() {
    toast('Gerando PDF…');
    try {
      await gerarPDF({
        dados: filters.filtered,
        allRecords: records,
        start: filters.start,
        end: filters.end,
        setores: filters.setores,
        charts: chartsRef.current,
      });
      toast('PDF gerado com sucesso');
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast('Erro ao gerar PDF: ' + message);
    }
  }

  return (
    <div className="wrap">
      <TopBar
        onExportCsv={handleExportCsv}
        onExportPdf={handleExportPdf}
        onSync={() => resyncSheet('')}
        syncing={source.state === 'loading'}
      />

      <SourceBar source={source} onConnect={connectSheet} onImportFiles={importFiles} />

      <FilterBar
        start={filters.start}
        end={filters.end}
        dataBounds={filters.dataBounds}
        quick={filters.quick}
        setorCounts={filters.setorCounts}
        setores={filters.setores}
        onStartChange={filters.setStartManual}
        onEndChange={filters.setEndManual}
        onQuick={filters.applyQuick}
        onToggleSetor={filters.toggleSetor}
        onReset={filters.reset}
      />

      <span className="result-tag">
        {fmtInt(filters.filtered.length)} atendimento(s) no filtro atual · {filters.start} — {filters.end}
      </span>

      <KpiGrid kpi={kpi} />

      <TrendChart data={filters.filtered} registerChart={registerChart} />
      <TeamSection data={filters.filtered} registerChart={registerChart} />
      <ClientesSection data={filters.filtered} registerChart={registerChart} />
      <DefeitosSection data={filters.filtered} registerChart={registerChart} />

      <footer>
        <span>
          <b>{fmtInt(records.length)}</b> registros carregados no total
        </span>
        <span>{SOURCE_FOOT[source.state]}</span>
      </footer>

      <Toast />
      <SpeedInsights />
    </div>
  );
}

export default App;
