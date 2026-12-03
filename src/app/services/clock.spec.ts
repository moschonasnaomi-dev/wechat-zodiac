import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ClockService } from './clock';

describe('ClockService', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  function greetingAt(hour: number): string {
    vi.setSystemTime(new Date(2026, 0, 1, hour, 0, 0));
    TestBed.configureTestingModule({});
    return TestBed.inject(ClockService).greeting();
  }

  it('should provide formatted date and time signals', () => {
    vi.setSystemTime(new Date(2026, 0, 1, 10, 30, 0));
    TestBed.configureTestingModule({});
    const service = TestBed.inject(ClockService);
    expect(service.date()).toBeTruthy();
    expect(service.time()).toBeTruthy();
  });

  it('should provide the morning greeting before noon', () => {
    expect(greetingAt(9)).toBe('早上好 Good morning');
  });

  it('should provide the afternoon greeting from noon until 6 PM', () => {
    expect(greetingAt(12)).toBe('下午好 Good afternoon');
  });

  it('should provide the evening greeting from 6 PM', () => {
    expect(greetingAt(18)).toBe('晚上好 Good evening');
  });
});
