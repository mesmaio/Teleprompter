import { useState, type DragEvent, type RefObject } from 'react';
import { tokenizeInlineMarkdown } from '../lib/scriptParser';
import type { ScriptSection } from '../types/studio';

interface PrompterPaneProps {
  wrapperRef: RefObject<HTMLDivElement | null>;
  sections: ScriptSection[];
  isScrolling: boolean;
  hasStarted: boolean;
  speed: number;
  fontSize: number;
  isMirrored: boolean;
  onToggleScroll: () => void;
  onResetScroll: () => void;
  onSpeedChange: (speed: number) => void;
  onFontIncrease: () => void;
  onFontDecrease: () => void;
  onToggleMirror: () => void;
  onFileDrop: (file: File) => void;
}

function InlineFormattedText({ text }: { text: string }) {
  const tokens = tokenizeInlineMarkdown(text);
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.type === 'code') return <code key={idx}>{token.value}</code>;
        if (token.type === 'bold') return <strong key={idx}>{token.value}</strong>;
        if (token.type === 'italic') return <em key={idx}>{token.value}</em>;
        return <span key={idx}>{token.value}</span>;
      })}
    </>
  );
}

export function PrompterPane({
  wrapperRef,
  sections,
  isScrolling,
  hasStarted,
  speed,
  fontSize,
  isMirrored,
  onToggleScroll,
  onResetScroll,
  onSpeedChange,
  onFontIncrease,
  onFontDecrease,
  onToggleMirror,
  onFileDrop,
}: PrompterPaneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      onFileDrop(file);
    }
  };

  const scrollButtonLabel = isScrolling
    ? '⏸ Pause Scroll (Space)'
    : hasStarted
      ? '▶ Resume Scroll (Space)'
      : '▶ Start Scrolling (Space)';

  return (
    <div className="prompter-column">
      <div className="prompter-toolbar">
        <div className="toolbar-group">
          <button
            type="button"
            className={isScrolling ? 'btn' : 'btn btn-primary'}
            onClick={onToggleScroll}
          >
            {scrollButtonLabel}
          </button>
          <button type="button" className="btn" onClick={onResetScroll}>
            ⏮ Reset
          </button>
        </div>

        <div className="toolbar-group">
          <span className="control-label">Speed:</span>
          <input
            type="range"
            className="speed-slider"
            min={1}
            max={10}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
          />
          <span style={{ fontSize: '0.8rem', width: '20px' }}>{speed}</span>
        </div>

        <div className="toolbar-group">
          <span className="control-label">Size:</span>
          <button
            type="button"
            className="btn"
            style={{ padding: '4px 8px' }}
            onClick={onFontDecrease}
          >
            A-
          </button>
          <button
            type="button"
            className="btn"
            style={{ padding: '4px 8px' }}
            onClick={onFontIncrease}
          >
            A+
          </button>
          <button
            type="button"
            className="btn"
            title="Toggle Mirror Mode"
            style={isMirrored ? { background: 'var(--accent)', color: '#0f172a' } : undefined}
            onClick={onToggleMirror}
          >
            🪞
          </button>
        </div>
      </div>

      <div className="focus-line" />

      <div
        ref={wrapperRef}
        className={`prompter-content-wrapper${isDragOver ? ' drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div
          className={`prompter-content${isMirrored ? ' mirror' : ''}`}
          style={{ fontSize: `${fontSize}rem` }}
        >
          {sections.map((section) => (
            <div key={section.id} id={section.id} className="section-block">
              {section.blocks.map((block, index) => {
                if (block.type === 'h2') {
                  return (
                    <h2 key={index}>
                      <InlineFormattedText text={block.text} />
                    </h2>
                  );
                }
                if (block.type === 'h3') {
                  return (
                    <h3 key={index}>
                      <InlineFormattedText text={block.text} />
                    </h3>
                  );
                }
                if (block.type === 'cue-camera') {
                  return (
                    <div key={index} className="cue cue-camera">
                      <InlineFormattedText text={block.text} />
                    </div>
                  );
                }
                if (block.type === 'cue') {
                  return (
                    <div key={index} className="cue">
                      <InlineFormattedText text={block.text} />
                    </div>
                  );
                }
                return (
                  <p key={index}>
                    <InlineFormattedText text={block.text} />
                  </p>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
