import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { sanitizeFilename } from '../lib/formatters';
import type { RecordingResult } from '../types/studio';

interface UseRecorderOptions {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  mediaStream: MediaStream | null;
  scriptTitle: string;
  onStartScrolling: () => void;
  onStopScrolling: () => void;
}

export function useRecorder({
  canvasRef,
  mediaStream,
  scriptTitle,
  onStartScrolling,
  onStopScrolling,
}: UseRecorderOptions) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const elapsedRef = useRef(0);

  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasRecordedOnce, setHasRecordedOnce] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordingResult, setRecordingResult] = useState<RecordingResult | null>(null);

  useEffect(() => {
    if (!isRecording || isPaused) return;
    const id = window.setInterval(() => {
      elapsedRef.current += 1;
      setElapsedSeconds(elapsedRef.current);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording, isPaused]);

  useEffect(() => {
    return () => {
      if (recordingResult?.url) {
        URL.revokeObjectURL(recordingResult.url);
      }
    };
  }, [recordingResult]);

  const startRecording = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    chunksRef.current = [];
    const canvasStream = canvas.captureStream(30);
    const combinedTracks = [
      ...canvasStream.getVideoTracks(),
      ...(mediaStream ? mediaStream.getAudioTracks() : []),
    ];
    const finalStream = new MediaStream(combinedTracks);

    let options: MediaRecorderOptions = {
      mimeType: 'video/webm;codecs=vp9,opus',
      videoBitsPerSecond: 3_500_000,
    };
    if (!MediaRecorder.isTypeSupported(options.mimeType ?? '')) {
      options = { mimeType: 'video/webm', videoBitsPerSecond: 3_500_000 };
    }

    const recorder = new MediaRecorder(finalStream, options);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordingResult({
        url,
        blobSizeBytes: blob.size,
        durationSeconds: elapsedRef.current,
      });
    };

    recorder.start(1000);
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    setRecordingResult(null);
    setIsRecording(true);
    setIsPaused(false);
    setHasRecordedOnce(true);
    onStartScrolling();
  }, [canvasRef, mediaStream, onStartScrolling]);

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsRecording(false);
    setIsPaused(false);
    onStopScrolling();
  }, [onStopScrolling]);

  const toggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  const togglePause = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;
    if (recorder.state === 'recording') {
      recorder.pause();
      setIsPaused(true);
      onStopScrolling();
    } else if (recorder.state === 'paused') {
      recorder.resume();
      setIsPaused(false);
      onStartScrolling();
    }
  }, [onStartScrolling, onStopScrolling]);

  const downloadRecording = useCallback(() => {
    if (!recordingResult) return;
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = recordingResult.url;
    a.download = `${sanitizeFilename(scriptTitle)}.webm`;
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      document.body.removeChild(a);
    }, 100);
  }, [recordingResult, scriptTitle]);

  return {
    isRecording,
    isPaused,
    hasRecordedOnce,
    elapsedSeconds,
    recordingResult,
    toggleRecording,
    togglePause,
    downloadRecording,
  };
}
