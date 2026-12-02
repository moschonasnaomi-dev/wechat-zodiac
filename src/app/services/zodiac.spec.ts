import { TestBed } from '@angular/core/testing';
import { Zodiac } from './zodiac';

describe('Zodiac', () => {
  let service: Zodiac;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Zodiac);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
