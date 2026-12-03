import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
}

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  label: string;
}

export interface WeatherDescription {
  condition: string;
  chinese: string;
  icon: string;
}

interface GeocodingResponse {
  results?: Array<Omit<WeatherLocation, 'label'>>;
}

interface ReverseGeocodingResponse {
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private activeRequest?: Subscription;
  private suggestionsRequest?: Subscription;
  private reverseGeocodingRequest?: Subscription;
  // Invalidates older geolocation responses when a newer location action starts.
  private currentLocationRequest = 0;

  private readonly _location = signal('Amsterdam');
  private readonly _temperature = signal<number | null>(null);
  private readonly _windSpeed = signal<number | null>(null);
  private readonly _weatherCode = signal<number | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _suggestions = signal<WeatherLocation[]>([]);
  private readonly _suggestionError = signal<string | null>(null);
  private readonly _locationNotice = signal<string | null>(null);

  readonly location = this._location.asReadonly();
  readonly selectedCity = this.location;
  readonly temperature = this._temperature.asReadonly();
  readonly windSpeed = this._windSpeed.asReadonly();
  readonly weatherCode = this._weatherCode.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly isLoading = this.loading;
  readonly error = this._error.asReadonly();
  readonly suggestions = this._suggestions.asReadonly();
  readonly suggestionError = this._suggestionError.asReadonly();
  readonly locationNotice = this._locationNotice.asReadonly();

  readonly weather = computed(() => ({
    temperature: this._temperature(),
    windSpeed: this._windSpeed(),
    code: this._weatherCode(),
    description: this.describeWeatherCode(this._weatherCode()),
  }));

  constructor() {
    this.loadWeather(52.3676, 4.9041, 'Amsterdam');
  }

  // Open-Meteo uses WMO codes; return display text and an icon for each code group.
  describeWeatherCode(code: number | null): WeatherDescription {
    if (code === 0) return { condition: 'Clear', chinese: '晴', icon: '☀' };
    if (code === 1) return { condition: 'Mostly clear', chinese: '晴朗', icon: '🌤' };
    if (code === 2) return { condition: 'Partly cloudy', chinese: '多云', icon: '⛅' };
    if (code === 3) return { condition: 'Overcast', chinese: '阴', icon: '☁' };
    if ([45, 48].includes(code ?? -1)) return { condition: 'Fog', chinese: '雾', icon: '🌫' };
    if ([51, 53, 55, 56, 57].includes(code ?? -1)) return { condition: 'Drizzle', chinese: '毛毛雨', icon: '🌦' };
    if ([61, 63, 65, 66, 67].includes(code ?? -1)) return { condition: 'Rain', chinese: '雨', icon: '🌧' };
    if ([71, 73, 75, 77].includes(code ?? -1)) return { condition: 'Snow', chinese: '雪', icon: '❄' };
    if ([80, 81, 82].includes(code ?? -1)) return { condition: 'Rain showers', chinese: '阵雨', icon: '🌦' };
    if ([85, 86].includes(code ?? -1)) return { condition: 'Snow showers', chinese: '阵雪', icon: '🌨' };
    if ([95, 96, 99].includes(code ?? -1)) return { condition: 'Thunderstorm', chinese: '雷暴', icon: '⛈' };
    return { condition: 'Unknown', chinese: '未知', icon: '•' };
  }

  loadCurrentLocation(): void {
    const requestId = ++this.currentLocationRequest;
    this.reverseGeocodingRequest?.unsubscribe();
    this._locationNotice.set(null);

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this._locationNotice.set(
        'Location is not supported by this browser. Showing Amsterdam weather instead.',
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Ignore a late browser callback if the user has since selected another location.
        if (requestId !== this.currentLocationRequest) {
          return;
        }

        const { latitude, longitude } = position.coords;
        this.loadWeather(latitude, longitude, 'Your location');
        this.lookupLocationName(latitude, longitude, this.currentLocationRequest);
      },
      (error) => {
        // The first-render Amsterdam forecast remains available when geolocation fails.
        if (requestId !== this.currentLocationRequest) {
          return;
        }

        const reason = error.code === 1
          ? 'Location permission was denied.'
          : error.code === 3
            ? 'Location lookup timed out.'
            : 'Your location is unavailable.';
        this._locationNotice.set(`${reason} Showing Amsterdam weather instead.`);
      },
      { enableHighAccuracy: false, maximumAge: 300000, timeout: 10000 },
    );
  }

  searchLocation(query: string): void {
    const name = query.trim();
    this.cancelCurrentLocationRequest();
    this.clearSuggestions();
    this._locationNotice.set(null);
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

  suggestLocations(query: string): void {
    const name = query.trim();
    this.cancelCurrentLocationRequest();
    this.suggestionsRequest?.unsubscribe();
    this._suggestions.set([]);
    this._suggestionError.set(null);

    if (name.length < 2) {
      return;
    }

    const url =
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(name)}&count=5&language=en&format=json`;

    // Wait briefly after the latest keystroke before sending a suggestions request.
    this.suggestionsRequest = timer(250)
      .pipe(
        switchMap(() => this.http.get<GeocodingResponse>(url)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (response) => {
          this._suggestions.set(
            (response.results ?? []).map((result) => ({
              ...result,
              label: this.formatLocation(result),
            })),
          );
        },
        error: () => {
          this._suggestionError.set('Location suggestions are unavailable. You can still search.');
        },
      });
  }

  selectLocation(location: WeatherLocation): void {
    this.cancelCurrentLocationRequest();
    this.clearSuggestions();
    this.loadWeather(location.latitude, location.longitude, location.label);
  }

  loadWeather(lat: number, lon: number, label = this._location()): void {
    this.cancelCurrentLocationRequest();
    // Cancel an older forecast so a slower response cannot overwrite the latest city.
    this.activeRequest?.unsubscribe();
    this._location.set(label);
    this._loading.set(true);
    this._error.set(null);
    this._locationNotice.set(null);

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

  private clearSuggestions(): void {
    this.suggestionsRequest?.unsubscribe();
    this._suggestions.set([]);
    this._suggestionError.set(null);
  }

  private cancelCurrentLocationRequest(): void {
    // Incrementing the token also invalidates callbacks that cannot be unsubscribed.
    this.currentLocationRequest += 1;
    this.reverseGeocodingRequest?.unsubscribe();
  }

  private lookupLocationName(latitude: number, longitude: number, requestId: number): void {
    const url =
      `https://nominatim.openstreetmap.org/reverse` +
      `?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`;

    this.reverseGeocodingRequest = this.http.get<ReverseGeocodingResponse>(url)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (requestId !== this.currentLocationRequest) {
            return;
          }

          const address = response.address;
          // Prefer the smallest available locality, then add region/country for clarity.
          const locality = address?.city
            ?? address?.town
            ?? address?.village
            ?? address?.municipality
            ?? address?.county
            ?? address?.state;
          const label = [locality, address?.state, address?.country]
            .filter((part, index, parts) => part && parts.indexOf(part) === index)
            .join(', ');

          if (label) {
            this._location.set(label);
          } else {
            this._locationNotice.set('Weather loaded, but the location name could not be determined.');
          }
        },
        error: () => {
          if (requestId === this.currentLocationRequest) {
            this._locationNotice.set('Weather loaded, but the location name could not be determined.');
          }
        },
      });
  }

  private formatLocation(location: Omit<WeatherLocation, 'label'>): string {
    return [location.name, location.admin1, location.country]
      .filter((part, index, parts) => part && parts.indexOf(part) === index)
      .join(', ');
  }
}
