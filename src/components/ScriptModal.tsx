import { useEffect, useRef, useState } from 'react';
import { SAMPLE_SCRIPT, SAMPLE_SCRIPT_TITLE } from '../constants/sampleScript';
import { formatTime } from '../lib/formatters';
import { countWords, estimateReadSeconds } from '../lib/scriptParser';

interface ScriptModalProps {
  isOpen: boolean;
  initialTitle: string;
  initialText: string;
  onClose: () => void;
  onApply: (rawText: string, title: string) => void;
}

export function ScriptModal({
  isOpen,
  initialTitle,
  initialText,
  onClose,
  onApply,
}: ScriptModalProps) {
  const [title, setTitle] = useState(initialTitle);
  const [text, setText] = useState(initialText);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTitle);
      setText(initialText);
      window.setTimeout(() => textareaRef.current?.focus(), 0);
    }
  }, [isOpen, initialTitle, initialText]);

  if (!isOpen) return null;

  const words = countWords(text);
  const estSeconds = estimateReadSeconds(words, 10);

  const handleApply = () => {
    if (!text.trim()) {
      alert('Please enter or paste a script before applying.');
      return;
    }
    onApply(text, title || 'Custom Script');
    onClose();
  };

  return (
    <div
      className="modal-backdrop open"
      aria-hidden={!isOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h3>Paste or Edit Script</h3>
          <button
            type="button"
            className="btn"
            style={{ padding: '4px 10px' }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <input
            className="modal-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Script title (e.g. Product Demo Walkthrough)"
          />
          <textarea
            ref={textareaRef}
            className="modal-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Paste your Markdown or plain text script here...\n\nUse ## Section Name for jumpable sections.\nUse [CAMERA] or [SCREEN] for cue callouts.`}
          />
          <div className="modal-hint">
            {words} words • Est. read time: {formatTime(estSeconds)}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTitle(SAMPLE_SCRIPT_TITLE);
              setText(SAMPLE_SCRIPT);
            }}
          >
            ✨ Load Sample Script
          </button>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleApply}>
              Apply to Teleprompter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
