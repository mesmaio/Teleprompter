import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { PrompterPane } from './components/PrompterPane';
import { ScriptModal } from './components/ScriptModal';
import { StudioSidebar } from './components/StudioSidebar';
import { useCanvasCompositor } from './hooks/useCanvasCompositor';
import { useMediaDevices } from './hooks/useMediaDevices';
import { useRecorder } from './hooks/useRecorder';
import { useScriptStorage } from './hooks/useScriptStorage';
import { useTeleprompter } from './hooks/useTeleprompter';
import type { LayoutMode } from './types/studio';

export function App() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('pip');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { script, applyScript, loadFile } = useScriptStorage();

  const closeModal = useCallback(() => setIsModalOpen(false), []);
  const prompter = useTeleprompter({ isModalOpen, onCloseModal: closeModal });

  const switchToPip = useCallback(() => setLayoutMode('pip'), []);
  const media = useMediaDevices(switchToPip);

  const { canvasRef } = useCanvasCompositor({
    cameraVideoRef: media.cameraVideoRef,
    screenVideoRef: media.screenVideoRef,
    mediaStream: media.mediaStream,
    screenStream: media.screenStream,
    layoutMode,
  });

  const recorder = useRecorder({
    canvasRef,
    mediaStream: media.mediaStream,
    scriptTitle: script.title,
    onStartScrolling: prompter.startScroll,
    onStopScrolling: prompter.stopScroll,
  });

  const handleApplyScript = useCallback(
    (rawText: string, title: string) => {
      applyScript(rawText, title);
      prompter.resetScroll();
    },
    [applyScript, prompter],
  );

  const handleFileSelected = useCallback(
    (file: File) => {
      loadFile(file, prompter.resetScroll);
    },
    [loadFile, prompter.resetScroll],
  );

  return (
    <>
      <Header
        scriptTitle={script.title}
        wordCount={script.wordCount}
        estimatedDurationSeconds={script.estimatedDurationSeconds}
        onFileSelected={handleFileSelected}
        onOpenEditor={() => setIsModalOpen(true)}
      />

      <div className="studio-container">
        <PrompterPane
          wrapperRef={prompter.wrapperRef}
          sections={script.sections}
          isScrolling={prompter.isScrolling}
          hasStarted={prompter.hasStarted}
          speed={prompter.speed}
          fontSize={prompter.fontSize}
          isMirrored={prompter.isMirrored}
          onToggleScroll={prompter.toggleScroll}
          onResetScroll={prompter.resetScroll}
          onSpeedChange={prompter.setSpeed}
          onFontIncrease={prompter.increaseFontSize}
          onFontDecrease={prompter.decreaseFontSize}
          onToggleMirror={prompter.toggleMirror}
          onFileDrop={handleFileSelected}
        />

        <StudioSidebar
          cameraVideoRef={media.cameraVideoRef}
          screenVideoRef={media.screenVideoRef}
          canvasRef={canvasRef}
          hasCamera={media.hasCamera}
          hasScreen={media.hasScreen}
          vuPercent={media.vuPercent}
          layoutMode={layoutMode}
          sections={script.sections}
          wordCount={script.wordCount}
          estimatedDurationSeconds={script.estimatedDurationSeconds}
          isRecording={recorder.isRecording}
          isPaused={recorder.isPaused}
          hasRecordedOnce={recorder.hasRecordedOnce}
          elapsedSeconds={recorder.elapsedSeconds}
          recordingResult={recorder.recordingResult}
          onLayoutChange={setLayoutMode}
          onStartCamera={media.startCameraAndMic}
          onStartScreenShare={media.startScreenCapture}
          onToggleRecording={recorder.toggleRecording}
          onTogglePause={recorder.togglePause}
          onDownloadRecording={recorder.downloadRecording}
          onJumpToSection={prompter.jumpToSection}
        />
      </div>

      <ScriptModal
        isOpen={isModalOpen}
        initialTitle={script.title}
        initialText={script.rawText}
        onClose={closeModal}
        onApply={handleApplyScript}
      />
    </>
  );
}
