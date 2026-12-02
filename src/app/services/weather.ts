import { Service } from '@angular/core';

@Service()
export class Weather {}
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

interface GeocodingResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private activeRequest?: Subscription;

  private readonly _location = signal('Amsterdam');
  private readonly _temperature = signal<number | null>(null);
  private readonly _windSpeed = signal<number | null>(null);
  private readonly _weatherCode = signal<number | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly location = this._location.asReadonly();
  readonly temperature = this._temperature.asReadonly();
  readonly windSpeed = this._windSpeed.asReadonly();
  readonly weatherCode = this._weatherCode.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  constructor() {
    this.loadWeather(52.3676, 4.9041, 'Amsterdam');
  }

  searchLocation(query: string): void {
    const name = query.trim();
    if (!name) {
      this.activeRequest?.unsubscribe();
      this._loading.set(false);
      this._error.set('Enter a city name to search.');
      return;
    }

    this.activeRequest?.unsubscribe();
    this._loading.set(true);
    this._error.set(null);

    const url =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;

    this.activeRequest = this.http.get<GeocodingResponse>(url)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const result = response.results?.[0];
          if (!result) {
            this._loading.set(false);
            this._error.set(`No location found for "${name}". Try another city.`);
            return;
          }

          const location = [result.name, result.admin1, result.country]
            .filter((part, index, parts) => part && parts.indexOf(part) === index)
            .join(', ');
          this.loadWeather(result.latitude, result.longitude, location);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not search for that location. Please try again.');
        },
      });
  }

  loadWeather(lat: number, lon: number, label = this._location()): void {
    this.activeRequest?.unsubscribe();
    this._location.set(label);
    this._loading.set(true);
    this._error.set(null);

    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,wind_speed_10m,weather_code`;

    this.activeRequest = this.http.get<OpenMeteoResponse>(url)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: (res) => {
        this._temperature.set(res.current.temperature_2m);
        this._windSpeed.set(res.current.wind_speed_10m);
        this._weatherCode.set(res.current.weather_code);
        this._loading.set(false);
      },
      error: () => {
        this._error.set('Could not load weather data.');
        this._loading.set(false);
      },
      });
  }
}
