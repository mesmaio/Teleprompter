import { useCallback, useEffect, useRef, useState } from 'react';

export function useMediaDevices(onScreenShareStarted?: () => void) {
  const cameraVideoRef = useRef<HTMLVideoElement | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const vuRafRef = useRef<number | null>(null);

  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [vuPercent, setVuPercent] = useState(0);

  const startCameraAndMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });

      setMediaStream(stream);
      if (cameraVideoRef.current) {
        cameraVideoRef.current.srcObject = stream;
      }

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 64;
      audioContextRef.current = audioCtx;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const updateVU = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const avg = sum / bufferLength;
        setVuPercent(Math.min(100, Math.round((avg / 128) * 100)));
        vuRafRef.current = requestAnimationFrame(updateVU);
      };
      updateVU();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      alert(`Camera or Microphone permission denied or not found: ${message}`);
    }
  }, []);

  const startScreenCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
        selfBrowserSurface: 'exclude',
      } as DisplayMediaStreamOptions);

      setScreenStream(stream);
      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = stream;
      }
      onScreenShareStarted?.();

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          setScreenStream(null);
          if (screenVideoRef.current) {
            screenVideoRef.current.srcObject = null;
          }
        };
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'NotAllowedError') {
        alert(`Screen capture failed: ${err.message}`);
      }
    }
  }, [onScreenShareStarted]);

  useEffect(() => {
    return () => {
      if (vuRafRef.current !== null) cancelAnimationFrame(vuRafRef.current);
      audioContextRef.current?.close().catch(() => {});
      mediaStream?.getTracks().forEach((t) => t.stop());
      screenStream?.getTracks().forEach((t) => t.stop());
    };
  }, [mediaStream, screenStream]);

  return {
    cameraVideoRef,
    screenVideoRef,
    mediaStream,
    screenStream,
    hasCamera: Boolean(mediaStream),
    hasScreen: Boolean(screenStream),
    vuPercent,
    startCameraAndMic,
    startScreenCapture,
  };
}
