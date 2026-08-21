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
        <img src="/gotham-logo.jpg" alt="Gotham Portaria" className="brand-logo" />
        <div>
          <h1>Painel de Atendimentos Técnicos</h1>
          <p>GOTHAM PORTARIA · GESTÃO DE ATENDIMENTOS · CFTV · ALARMES · CONTROLE DE ACESSO</p>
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
