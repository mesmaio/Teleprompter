import { WORDS_PER_MINUTE } from '../constants/sampleScript';
import type { ParsedScript, ScriptSection } from '../types/studio';

/** Count whitespace-delimited words in a string. */
export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/** Estimate reading duration in seconds at ~140 WPM (minimum 30s for non-empty scripts, 0 for empty). */
export function estimateReadSeconds(wordCount: number, minSeconds = 30): number {
  if (wordCount <= 0) return 0;
  return Math.max(minSeconds, Math.round((wordCount / WORDS_PER_MINUTE) * 60));
}

export interface InlineToken {
  type: 'text' | 'bold' | 'italic' | 'code';
  value: string;
}

/** Tokenize inline markdown (`code`, **bold**, *italic*) safely without dangerouslySetInnerHTML. */
export function tokenizeInlineMarkdown(input: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: input.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: 'text', value: input.slice(lastIndex) });
  }
  return tokens;
}

/** Parse Markdown or plain-text script content into structured teleprompter sections. */
export function parseScript(rawText: string, title = 'Custom Script'): ParsedScript {
  const cleaned = (rawText || '').replace(/\r\n/g, '\n').trim();
  const normalizedTitle = (title || 'Custom Script').trim() || 'Custom Script';

  const lines = cleaned.split('\n');
  const sections: ScriptSection[] = [];
  let currentSection: ScriptSection = { id: 'sec-0', title: 'Start of Script', blocks: [] };
  let paragraphBuffer: string[] = [];

  function flushParagraph() {
    if (paragraphBuffer.length > 0) {
      currentSection.blocks.push({ type: 'p', text: paragraphBuffer.join(' ') });
      paragraphBuffer = [];
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      continue;
    }

    const h1Match = line.match(/^#\s+(.+)$/);
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);

    if (h1Match || h2Match) {
      flushParagraph();
      if (currentSection.blocks.length > 0 || sections.length > 0) {
        sections.push(currentSection);
      }
      const headingText = (h2Match ? h2Match[1] : h1Match![1]).trim();
      currentSection = {
        id: `sec-${sections.length + 1}`,
        title: headingText,
        blocks: [{ type: 'h2', text: headingText }],
      };
      continue;
    }

    if (h3Match) {
      flushParagraph();
      currentSection.blocks.push({ type: 'h3', text: h3Match[1].trim() });
      continue;
    }

    if (/^(\[CAMERA\]|🎥|CAMERA:)/i.test(line)) {
      flushParagraph();
      const cueText = line.replace(/^\[CAMERA\]\s*/i, '🎥 CAMERA: ');
      currentSection.blocks.push({ type: 'cue-camera', text: cueText });
      continue;
    }

    if (/^(\[SCREEN\]|💻|SCREEN:)/i.test(line)) {
      flushParagraph();
      const cueText = line.replace(/^\[SCREEN\]\s*/i, '💻 SCREEN: ');
      currentSection.blocks.push({ type: 'cue', text: cueText });
      continue;
    }

    paragraphBuffer.push(line);
  }

  flushParagraph();
  if (currentSection.blocks.length > 0 || sections.length === 0) {
    sections.push(currentSection);
  }

  const wordCount = countWords(cleaned);
  const estimatedDurationSeconds = Math.max(30, estimateReadSeconds(wordCount, 30));

  return {
    title: normalizedTitle,
    rawText: cleaned,
    sections,
    wordCount,
    estimatedDurationSeconds,
  };
}
