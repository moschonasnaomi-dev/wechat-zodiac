import { Service } from '@angular/core';

@Service()
export class Weather {}
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);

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

  loadWeather(lat: number, lon: number, label = this._location()): void {
    this._location.set(label);
    this._loading.set(true);
    this._error.set(null);

    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,wind_speed_10m,weather_code`;

    this.http.get<OpenMeteoResponse>(url).subscribe({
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
