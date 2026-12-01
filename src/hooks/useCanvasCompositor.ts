import { useEffect, useRef, type RefObject } from 'react';
import type { LayoutMode } from '../types/studio';

interface UseCanvasCompositorOptions {
  cameraVideoRef: RefObject<HTMLVideoElement | null>;
  screenVideoRef: RefObject<HTMLVideoElement | null>;
  mediaStream: MediaStream | null;
  screenStream: MediaStream | null;
  layoutMode: LayoutMode;
}

export function useCanvasCompositor({
  cameraVideoRef,
  screenVideoRef,
  mediaStream,
  screenStream,
  layoutMode,
}: UseCanvasCompositorOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const drawCompositeFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      const cameraVideo = cameraVideoRef.current;
      const screenVideo = screenVideoRef.current;
      const hasCam = Boolean(mediaStream && cameraVideo && cameraVideo.readyState >= 2 && cameraVideo.videoWidth > 0);
      const hasScr = Boolean(screenStream && screenVideo && screenVideo.readyState >= 2 && screenVideo.videoWidth > 0);

      if (layoutMode === 'pip' && hasScr && screenVideo) {
        const sw = screenVideo.videoWidth;
        const sh = screenVideo.videoHeight;
        const scale = Math.min(W / sw, H / sh);
        const dw = sw * scale;
        const dh = sh * scale;
        const dx = (W - dw) / 2;
        const dy = (H - dh) / 2;
        ctx.drawImage(screenVideo, dx, dy, dw, dh);

        if (hasCam && cameraVideo) {
          const radius = 105;
          const margin = 28;
          const cx = W - margin - radius;
          const cy = H - margin - radius;

          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = 4;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a';
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.clip();

          const vw = cameraVideo.videoWidth;
          const vh = cameraVideo.videoHeight;
          const cropSize = Math.min(vw, vh);
          const sx = (vw - cropSize) / 2;
          const sy = (vh - cropSize) / 2;

          ctx.translate(cx, cy);
          ctx.scale(-1, 1);
          ctx.drawImage(cameraVideo, sx, sy, cropSize, cropSize, -radius, -radius, radius * 2, radius * 2);
          ctx.restore();

          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.lineWidth = 4;
          ctx.strokeStyle = '#00e676';
          ctx.stroke();
        }
      } else if (hasCam && cameraVideo) {
        const vw = cameraVideo.videoWidth;
        const vh = cameraVideo.videoHeight;
        const scale = Math.max(W / vw, H / vh);
        const dw = vw * scale;
        const dh = vh * scale;

        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(-1, 1);
        ctx.drawImage(cameraVideo, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
      } else {
        ctx.fillStyle = '#8a8a8a';
        ctx.font = '600 24px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ENABLE CAMERA & MIC (AND OPTIONAL SCREEN / TAB) TO PREVIEW', W / 2, H / 2);
      }
    };

    const intervalId = window.setInterval(drawCompositeFrame, 1000 / 30);
    return () => window.clearInterval(intervalId);
  }, [cameraVideoRef, screenVideoRef, mediaStream, screenStream, layoutMode]);

  return { canvasRef };
}
