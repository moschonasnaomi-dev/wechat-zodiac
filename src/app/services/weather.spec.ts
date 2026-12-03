import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { WeatherService } from './weather';

describe('WeatherService', () => {
  let service: WeatherService;
  let http: HttpTestingController;
  let geolocationDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    geolocationDescriptor = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(WeatherService);

    http.expectOne((request) => request.url.includes('/v1/forecast')).flush({
      current: { temperature_2m: 12, wind_speed_10m: 5, weather_code: 3 },
    });
  });

  afterEach(() => {
    http.verify();
    if (geolocationDescriptor) {
      Object.defineProperty(navigator, 'geolocation', geolocationDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'geolocation');
    }
  });

  it('loads the forecast for the browser current location', () => {
    const position: GeolocationPosition = {
      coords: {
        latitude: 40.7128,
        longitude: -74.006,
        accuracy: 10,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
        toJSON: () => ({}),
      },
      timestamp: Date.now(),
      toJSON: () => ({}),
    };
    const geolocation: Geolocation = {
      getCurrentPosition: (successCallback) => successCallback(position),
      watchPosition: () => 0,
      clearWatch: () => undefined,
    };
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: geolocation });

    service.loadCurrentLocation();

    http.expectOne((request) =>
      request.urlWithParams.includes('/v1/forecast')
      && request.urlWithParams.includes('latitude=40.7128')
      && request.urlWithParams.includes('longitude=-74.006')
    ).flush({
      current: { temperature_2m: 21, wind_speed_10m: 6, weather_code: 1 },
    });

    http.expectOne((request) =>
      request.urlWithParams.startsWith('https://nominatim.openstreetmap.org/reverse')
      && request.urlWithParams.includes('lat=40.7128')
      && request.urlWithParams.includes('lon=-74.006')
    ).flush({
      address: {
        city: 'New York',
        state: 'New York',
        country: 'United States',
      },
    });

    expect(service.location()).toBe('New York, United States');
    expect(service.temperature()).toBe(21);
  });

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

  it('suggests matching locations and loads weather for the selected place', async () => {
    service.suggestLocations('San');
    await new Promise<void>((resolve) => setTimeout(resolve, 275));

    http.expectOne((request) =>
      request.urlWithParams.startsWith('https://geocoding-api.open-meteo.com/v1/search')
      && request.urlWithParams.includes('name=San')
      && request.urlWithParams.includes('count=5')
    ).flush({
      results: [{
        name: 'San Francisco',
        admin1: 'California',
        country: 'United States',
        latitude: 37.7749,
        longitude: -122.4194,
      }],
    });

    expect(service.suggestions()[0].label).toBe('San Francisco, California, United States');

    service.selectLocation(service.suggestions()[0]);

    http.expectOne((request) =>
      request.urlWithParams.includes('/v1/forecast')
      && request.urlWithParams.includes('latitude=37.7749')
      && request.urlWithParams.includes('longitude=-122.4194')
    ).flush({
      current: { temperature_2m: 16, wind_speed_10m: 10, weather_code: 2 },
    });

    expect(service.location()).toBe('San Francisco, California, United States');
    expect(service.suggestions()).toEqual([]);
    expect(service.temperature()).toBe(16);
  });

  it('exposes loading, selected city, and mapped WMO weather data', () => {
    expect(service.isLoading()).toBe(service.loading());
    expect(service.selectedCity()).toBe('Amsterdam');
    expect(service.describeWeatherCode(0)).toEqual({
      condition: 'Clear',
      chinese: '晴',
      icon: '☀',
    });
    expect(service.describeWeatherCode(61).chinese).toBe('雨');
    expect(service.describeWeatherCode(71).chinese).toBe('雪');
  });

});
