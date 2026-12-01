import { useCallback, useState } from 'react';
import { SAMPLE_SCRIPT, SAMPLE_SCRIPT_TITLE, STORAGE_KEY } from '../constants/sampleScript';
import { parseScript } from '../lib/scriptParser';
import type { ParsedScript } from '../types/studio';

function loadInitialScript(): ParsedScript {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { title?: string; rawText?: string };
      if (parsed && parsed.rawText) {
        return parseScript(parsed.rawText, parsed.title || 'Saved Script');
      }
    }
  } catch {
    // Fallback to sample script if localStorage is unavailable or malformed
  }
  return parseScript(SAMPLE_SCRIPT, SAMPLE_SCRIPT_TITLE);
}

export function useScriptStorage() {
  const [script, setScript] = useState<ParsedScript>(() => loadInitialScript());

  const applyScript = useCallback((rawText: string, title = 'Custom Script') => {
    const parsed = parseScript(rawText, title);
    setScript(parsed);
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ title: parsed.title, rawText: parsed.rawText }),
      );
    } catch {
      // Ignore storage quota errors
    }
    return parsed;
  }, []);

  const loadFile = useCallback(
    (file: File, onLoaded?: () => void) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
        const baseName = file.name.replace(/\.[^.]+$/, '');
        applyScript(text, baseName);
        onLoaded?.();
      };
      reader.readAsText(file);
    },
    [applyScript],
  );

  return { script, applyScript, loadFile };
}
