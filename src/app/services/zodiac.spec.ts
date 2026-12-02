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
});
