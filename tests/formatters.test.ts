import { describe, expect, it } from 'vitest';
import { formatTime, sanitizeFilename } from '../src/lib/formatters';

describe('formatTime', () => {
  it('formats zero and negative values as 00:00', () => {
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(-15)).toBe('00:00');
  });

  it('pads minutes and seconds to two digits', () => {
    expect(formatTime(5)).toBe('00:05');
    expect(formatTime(65)).toBe('01:05');
    expect(formatTime(754)).toBe('12:34');
  });
});

describe('sanitizeFilename', () => {
  it('converts titles to lowercase kebab-case', () => {
    expect(sanitizeFilename('Product Demo Walkthrough!')).toBe('product-demo-walkthrough');
  });

  it('falls back when title has no alphanumeric characters', () => {
    expect(sanitizeFilename('   ---   ')).toBe('teleprompter-recording');
  });
});
