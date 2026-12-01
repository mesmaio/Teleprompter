import { useCallback, useEffect, useRef, useState } from 'react';

interface UseTeleprompterOptions {
  isModalOpen: boolean;
  onCloseModal: () => void;
}

export function useTeleprompter({ isModalOpen, onCloseModal }: UseTeleprompterOptions) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [speed, setSpeed] = useState(3);
  const [fontSize, setFontSize] = useState(1.45);
  const [isMirrored, setIsMirrored] = useState(false);

  useEffect(() => {
    if (!isScrolling) return;
    const delay = Math.max(10, 60 - speed * 5);
    const id = window.setInterval(() => {
      if (wrapperRef.current) {
        wrapperRef.current.scrollTop += 1;
      }
    }, delay);
    return () => window.clearInterval(id);
  }, [isScrolling, speed]);

  const startScroll = useCallback(() => {
    setIsScrolling(true);
    setHasStarted(true);
  }, []);

  const stopScroll = useCallback(() => {
    setIsScrolling(false);
  }, []);

  const toggleScroll = useCallback(() => {
    setIsScrolling((prev) => {
      if (!prev) setHasStarted(true);
      return !prev;
    });
  }, []);

  const resetScroll = useCallback(() => {
    setIsScrolling(false);
    setHasStarted(false);
    if (wrapperRef.current) {
      wrapperRef.current.scrollTop = 0;
    }
  }, []);

  const increaseFontSize = useCallback(() => {
    setFontSize((prev) => Math.min(2.5, Number((prev + 0.15).toFixed(2))));
  }, []);

  const decreaseFontSize = useCallback(() => {
    setFontSize((prev) => Math.max(1.0, Number((prev - 0.15).toFixed(2))));
  }, []);

  const toggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  const jumpToSection = useCallback((sectionId: string) => {
    if (!sectionId) return;
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const tag = active?.tagName ?? '';
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(active?.isContentEditable);

      if (isTyping || isModalOpen) {
        if (e.code === 'Escape' && isModalOpen) {
          onCloseModal();
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        toggleScroll();
      } else if (e.code === 'ArrowUp') {
        e.preventDefault();
        if (wrapperRef.current) wrapperRef.current.scrollTop -= 50;
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        if (wrapperRef.current) wrapperRef.current.scrollTop += 50;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, onCloseModal, toggleScroll]);

  return {
    wrapperRef,
    isScrolling,
    hasStarted,
    speed,
    setSpeed,
    fontSize,
    isMirrored,
    startScroll,
    stopScroll,
    toggleScroll,
    resetScroll,
    increaseFontSize,
    decreaseFontSize,
    toggleMirror,
    jumpToSection,
  };
}
