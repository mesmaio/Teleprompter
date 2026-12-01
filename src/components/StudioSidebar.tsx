import type { RefObject } from 'react';
import { formatTime } from '../lib/formatters';
import type { LayoutMode, RecordingResult, ScriptSection } from '../types/studio';

interface StudioSidebarProps {
  cameraVideoRef: RefObject<HTMLVideoElement | null>;
  screenVideoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  hasCamera: boolean;
  hasScreen: boolean;
  vuPercent: number;
  layoutMode: LayoutMode;
  sections: ScriptSection[];
  wordCount: number;
  estimatedDurationSeconds: number;
  isRecording: boolean;
  isPaused: boolean;
  hasRecordedOnce: boolean;
  elapsedSeconds: number;
  recordingResult: RecordingResult | null;
  onLayoutChange: (mode: LayoutMode) => void;
  onStartCamera: () => void;
  onStartScreenShare: () => void;
  onToggleRecording: () => void;
  onTogglePause: () => void;
  onDownloadRecording: () => void;
  onJumpToSection: (sectionId: string) => void;
}

export function StudioSidebar({
  cameraVideoRef,
  screenVideoRef,
  canvasRef,
  hasCamera,
  hasScreen,
  vuPercent,
  layoutMode,
  sections,
  wordCount,
  estimatedDurationSeconds,
  isRecording,
  isPaused,
  hasRecordedOnce,
  elapsedSeconds,
  recordingResult,
  onLayoutChange,
  onStartCamera,
  onStartScreenShare,
  onToggleRecording,
  onTogglePause,
  onDownloadRecording,
  onJumpToSection,
}: StudioSidebarProps) {
  const targetSeconds = Math.max(30, estimatedDurationSeconds || 300);
  const progressPercent = Math.min(100, (elapsedSeconds / targetSeconds) * 100);

  let timerTone: 'default' | 'warn' | 'danger' = 'default';
  if (elapsedSeconds >= targetSeconds) {
    timerTone = 'danger';
  } else if (elapsedSeconds >= targetSeconds * 0.85) {
    timerTone = 'warn';
  }

  const timerClass =
    timerTone === 'danger'
      ? 'timer-display danger'
      : timerTone === 'warn'
        ? 'timer-display warn'
        : 'timer-display';

  const progressColor =
    timerTone === 'danger'
      ? 'var(--danger)'
      : timerTone === 'warn'
        ? 'var(--warning)'
        : 'var(--success)';

  return (
    <div className="studio-column">
      <div className="video-preview-box">
        <video ref={cameraVideoRef} autoPlay playsInline muted style={{ display: 'none' }} />
        <video ref={screenVideoRef} autoPlay playsInline muted style={{ display: 'none' }} />
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }}
        />
        {isRecording && (
          <div className="rec-indicator">
            <div className="rec-dot" />
            <span>{isPaused ? 'PAUSED' : 'REC'}</span>
          </div>
        )}
      </div>

      <div className="studio-controls">
        <div className="timer-card">
          <div className={timerClass}>{formatTime(elapsedSeconds)}</div>
          <div className="timer-subtext">
            Est. Read Time: {formatTime(estimatedDurationSeconds)} ({wordCount} words)
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar"
              style={{ width: `${progressPercent}%`, backgroundColor: progressColor }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sectionJumpSelect"
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              display: 'block',
              marginBottom: '6px',
            }}
          >
            Jump to Section:
          </label>
          <select
            id="sectionJumpSelect"
            className="section-selector"
            onChange={(e) => onJumpToSection(e.target.value)}
          >
            {sections.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.title}
              </option>
            ))}
          </select>
        </div>

        <div className="vu-meter-box">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mic:</span>
          <div className="vu-meter-bar">
            <div className="vu-fill" style={{ width: `${vuPercent}%` }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn${layoutMode === 'full_face' ? ' btn-primary' : ''}`}
            style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }}
            onClick={() => onLayoutChange('full_face')}
          >
            👤 Full Face
          </button>
          <button
            type="button"
            className={`btn${layoutMode === 'pip' ? ' btn-primary' : ''}`}
            style={{ flex: 1, justifyContent: 'center', fontSize: '0.8rem' }}
            onClick={() => onLayoutChange('pip')}
          >
            🖥️ Screen + Circle
          </button>
        </div>

        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-primary btn-large"
            disabled={hasCamera}
            onClick={onStartCamera}
          >
            {hasCamera ? '✅ Camera & Mic Active' : '📷 1. Enable Camera & Mic'}
          </button>
          <button
            type="button"
            className={`btn btn-large${hasScreen ? ' btn-primary' : ''}`}
            onClick={onStartScreenShare}
          >
            {hasScreen ? '✅ Screen / Tab Active' : '🖥️ 2. Share Screen / Tab'}
          </button>
          <button
            type="button"
            className={`btn btn-large${isRecording ? '' : ' btn-danger'}`}
            disabled={!hasCamera}
            onClick={onToggleRecording}
          >
            {isRecording
              ? '⏹ Stop Recording'
              : hasRecordedOnce
                ? '🔴 Record Again'
                : '🔴 3. Start Recording'}
          </button>
          {isRecording && (
            <button type="button" className="btn btn-large" onClick={onTogglePause}>
              {isPaused ? '▶ Resume Recording' : '⏸ Pause Recording'}
            </button>
          )}
        </div>

        <p
          style={{
            fontSize: '0.75rem',
            color: 'var(--text-muted)',
            lineHeight: 1.4,
            background: '#0f172a',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid var(--border-color)',
          }}
        >
          <strong>Tip:</strong> Click <em>"Share Screen / Tab"</em> to share your entire screen, a
          specific window, or a browser tab. You can switch between <strong>Full Face</strong> (for
          your intro) and <strong>Screen + Circle</strong> live while recording!
        </p>

        {recordingResult && (
          <div className="download-card" style={{ display: 'flex' }}>
            <h4 style={{ color: '#6ee7b7' }}>Recording Finished!</h4>
            <p style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>
              Recorded Time: {formatTime(recordingResult.durationSeconds)} (
              {(recordingResult.blobSizeBytes / (1024 * 1024)).toFixed(1)} MB)
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: '6px' }}
              onClick={onDownloadRecording}
            >
              💾 Download Video File (.webm)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
