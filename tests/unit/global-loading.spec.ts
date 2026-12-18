import { describe, expect, it } from 'vitest';
import { globalLoading, startLoading, stopLoading } from '@/utils/share';

describe('globalLoading', () => {
  it('stays loading until every lock is released', () => {
    startLoading();
    startLoading();
    expect(globalLoading.value).toBe(true);

    stopLoading();
    expect(globalLoading.value).toBe(true);

    stopLoading();
    expect(globalLoading.value).toBe(false);
  });

  it('ignores extra releases when no lock is held', () => {
    stopLoading();
    stopLoading();

    expect(globalLoading.value).toBe(false);
  });
});
