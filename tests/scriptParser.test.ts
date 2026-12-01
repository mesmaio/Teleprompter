import { describe, expect, it } from 'vitest';
import { SAMPLE_SCRIPT, SAMPLE_SCRIPT_TITLE } from '../src/constants/sampleScript';
import { countWords, estimateReadSeconds, parseScript, tokenizeInlineMarkdown } from '../src/lib/scriptParser';

describe('countWords & estimateReadSeconds', () => {
  it('counts words accurately', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   hello   world\nnext line  ')).toBe(4);
  });

  it('estimates reading duration with a minimum floor for non-empty scripts', () => {
    expect(estimateReadSeconds(0)).toBe(0);
    expect(estimateReadSeconds(10)).toBe(30);
    expect(estimateReadSeconds(280)).toBe(120);
  });
});

describe('tokenizeInlineMarkdown', () => {
  it('tokenizes bold, italic, code, and plain text', () => {
    const tokens = tokenizeInlineMarkdown('Run `npm test` with **strict** *types*.');
    expect(tokens).toEqual([
      { type: 'text', value: 'Run ' },
      { type: 'code', value: 'npm test' },
      { type: 'text', value: ' with ' },
      { type: 'bold', value: 'strict' },
      { type: 'text', value: ' ' },
      { type: 'italic', value: 'types' },
      { type: 'text', value: '.' },
    ]);
  });
});

describe('parseScript', () => {
  it('parses sections, subsections, cues, and paragraphs', () => {
    const parsed = parseScript(SAMPLE_SCRIPT, SAMPLE_SCRIPT_TITLE);
    expect(parsed.title).toBe(SAMPLE_SCRIPT_TITLE);
    expect(parsed.sections).toHaveLength(3);
    expect(parsed.sections[0].title).toBe('Opening Introduction');
    expect(parsed.sections[0].blocks[0]).toEqual({ type: 'h2', text: 'Opening Introduction' });
    expect(parsed.sections[0].blocks[1].type).toBe('cue-camera');
    expect(parsed.sections[1].blocks[1].type).toBe('cue');
    expect(parsed.wordCount).toBeGreaterThan(50);
  });

  it('handles plain text without headings in a default section', () => {
    const parsed = parseScript('First line.\nSecond line.\n\nSecond paragraph.', 'Quick Note');
    expect(parsed.sections).toHaveLength(1);
    expect(parsed.sections[0].title).toBe('Start of Script');
    expect(parsed.sections[0].blocks).toEqual([
      { type: 'p', text: 'First line. Second line.' },
      { type: 'p', text: 'Second paragraph.' },
    ]);
  });
});
