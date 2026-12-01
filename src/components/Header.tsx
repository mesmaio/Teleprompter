import { useRef, type ChangeEvent } from 'react';
import { formatTime } from '../lib/formatters';

interface HeaderProps {
  scriptTitle: string;
  wordCount: number;
  estimatedDurationSeconds: number;
  onFileSelected: (file: File) => void;
  onOpenEditor: () => void;
}

export function Header({
  scriptTitle,
  wordCount,
  estimatedDurationSeconds,
  onFileSelected,
  onOpenEditor,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <header>
      <div className="brand">
        <h1>Teleprompter Studio</h1>
        <span>
          {scriptTitle} • {wordCount} words (~{formatTime(estimatedDurationSeconds)})
        </span>
      </div>

      <div className="header-actions">
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown,.txt,.text"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
              fileInputRef.current.click();
            }
          }}
        >
          📁 Upload Script (.md / .txt)
        </button>
        <button type="button" className="btn" onClick={onOpenEditor}>
          ✏️ Paste / Edit Script
        </button>
      </div>
    </header>
  );
}
