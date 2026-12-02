import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WeatherService } from './weather';

describe('WeatherService', () => {
  let service: WeatherService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(WeatherService);

    http.expectOne((request) => request.url.includes('/v1/forecast')).flush({
      current: { temperature_2m: 12, wind_speed_10m: 5, weather_code: 3 },
    });
  });

  afterEach(() => http.verify());

  it('searches a city and loads its weather', () => {
    service.searchLocation('Tokyo');

    http.expectOne((request) =>
      request.urlWithParams.startsWith('https://geocoding-api.open-meteo.com/v1/search')
      && request.urlWithParams.includes('name=Tokyo')
    ).flush({
      results: [{
        name: 'Tokyo',
        admin1: 'Tokyo',
        country: 'Japan',
        latitude: 35.6762,
        longitude: 139.6503,
      }],
    });

    http.expectOne((request) =>
      request.urlWithParams.includes('/v1/forecast')
      && request.urlWithParams.includes('latitude=35.6762')
      && request.urlWithParams.includes('longitude=139.6503')
    ).flush({
      current: { temperature_2m: 18, wind_speed_10m: 8, weather_code: 1 },
    });

    expect(service.location()).toBe('Tokyo, Japan');
    expect(service.temperature()).toBe(18);
    expect(service.loading()).toBe(false);
  });

  it('shows a useful error when no city matches', () => {
    service.searchLocation('No Such City');

    http.expectOne((request) =>
      request.urlWithParams.startsWith('https://geocoding-api.open-meteo.com/v1/search')
    ).flush({ results: [] });

    expect(service.error()).toBe('No location found for "No Such City". Try another city.');
    expect(service.loading()).toBe(false);
  });
});
