import { IconCsv, IconPdf, IconSync } from './icons';

interface TopBarProps {
  onExportCsv: () => void;
  onExportPdf: () => void;
  onSync: () => void;
  syncing: boolean;
}

export function TopBar({ onExportCsv, onExportPdf, onSync, syncing }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="brand">
        <div className="brand-mark" />
        <div>
          <h1>Central de Operações</h1>
          <p>GESTÃO DE ATENDIMENTOS · CFTV · ALARMES · CONTROLE DE ACESSO · PORTARIA REMOTA</p>
        </div>
      </div>
      <div className="top-actions no-print">
        <button className="btn" onClick={onExportCsv}>
          <IconCsv /> CSV
        </button>
        <button className="btn" onClick={onExportPdf}>
          <IconPdf /> PDF
        </button>
        <button className="btn primary" onClick={onSync} disabled={syncing}>
          <IconSync /> {syncing ? 'Sincronizando…' : 'Sincronizar planilha'}
        </button>
      </div>
    </div>
  );
}
