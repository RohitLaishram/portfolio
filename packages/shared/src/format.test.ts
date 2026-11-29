import { describe, expect, it } from 'vitest';
import { formatMonth, formatPeriod, formatYearRange } from './format';

describe('format', () => {
  it('formats a month', () => {
    expect(formatMonth('2025-04')).toBe('Apr 2025');
    expect(formatMonth('2024-12')).toBe('Dec 2024');
  });

  it('formats a period, with null end as Present', () => {
    expect(formatPeriod('2025-04', '2025-07')).toBe('Apr 2025 – Jul 2025');
    expect(formatPeriod('2024-09', null)).toBe('Sep 2024 – Present');
  });

  it('formats compact year ranges', () => {
    expect(formatYearRange('2024-09', null)).toBe('2024–now');
    expect(formatYearRange('2025-04', '2025-07')).toBe('2025');
    expect(formatYearRange('2020-08', '2024-08')).toBe('2020–24');
  });
});
