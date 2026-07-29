import { useRef, useState, type DragEvent } from 'react';
import { IconUpload } from './icons';
import type { SourceInfo } from '../types';

interface SourceBarProps {
  source: SourceInfo;
  onConnect: (url: string) => void;
  onImportFiles: (files: FileList | File[]) => void;
}

export function SourceBar({ source, onConnect, onImportFiles }: SourceBarProps) {
  const [url, setUrl] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleDrag(e: DragEvent<HTMLDivElement>, active: boolean) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(active);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const files = e.dataTransfer?.files;
    if (files && files.length) onImportFiles(files);
  }

  return (
    <div
      className={`source-bar no-print${dragging ? ' dragging' : ''}`}
      onDragEnter={(e) => handleDrag(e, true)}
      onDragOver={(e) => handleDrag(e, true)}
      onDragLeave={(e) => handleDrag(e, false)}
      onDrop={handleDrop}
    >
      <span className={`src-dot ${source.state}`} />
      <span className="src-label">
        <b>{source.summary}</b>
        {source.detail ? <> · {source.detail}</> : null}
      </span>
      <input
        className="src-input"
        placeholder="Cole aqui o link da planilha do Google Sheets (ou o ID)"
        spellCheck={false}
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onConnect(url);
        }}
      />
      <button className="btn" onClick={() => onConnect(url)}>
        Conectar
      </button>
      <button className="btn" onClick={() => fileInputRef.current?.click()}>
        <IconUpload /> Importar arquivo
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls,.xlsm"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files && e.target.files.length) onImportFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
