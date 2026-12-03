import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ZodiacService } from './zodiac';

describe('ZodiacService', () => {
  let service: ZodiacService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    service = TestBed.inject(ZodiacService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('uses the previous lunar zodiac year before Lunar New Year', () => {
    service.setBirthday('2024-02-09');
    expect(service.birthYear()).toBe(2023);
    expect(service.animal()).toBe('Rabbit');
  });

  it('uses the new lunar zodiac year on Lunar New Year', () => {
    service.setBirthday('2024-02-10');
    expect(service.birthYear()).toBe(2024);
    expect(service.animal()).toBe('Dragon');
    expect(service.element()).toBe('Wood');
  });

  it('provides Chinese, pinyin, English, and proverb wisdom', () => {
    service.setBirthday('2024-02-10');
    expect(service.quote().chinese).toBeTruthy();
    expect(service.quote().pinyin).toBeTruthy();
    expect(service.quote().english).toBeTruthy();
    expect(service.proverb()).toBeTruthy();
  });

  it('derives the Heavenly Stem element from the birth year', () => {
    service.setBirthDate('2024-02-10');
    expect(service.element()).toBe('Wood');
    expect(service.elementHanzi()).toBe('木');

    service.setBirthDate('2025-02-10');
    expect(service.element()).toBe('Wood');

    service.setBirthDate('2026-02-18');
    expect(service.element()).toBe('Fire');
  });

  it('provides yin or yang force and zodiac metadata', () => {
    service.setBirthDate('2024-02-10');
    expect(service.force()).toBe('阳 Yang');
    expect(service.forceDescription()).toContain('Wood');
    expect(service.chineseName()).toBe('龙');
    expect(service.pinyin()).toBe('Lóng');
    expect(service.traits()).toBeTruthy();
    expect(service.luckyNumbers().length).toBeGreaterThan(0);
  });

  it('steps the birth year and cycles random quotes', () => {
    service.setBirthDate('2024-02-10');
    service.stepYear(-1);
    expect(service.birthDate()).toBe('2023-02-10');

    service.nextRandomQuote();
    expect([0, 1]).toContain(service.quoteIndex());
  });
});
