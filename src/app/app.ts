import { Component, inject } from '@angular/core';
import { ZodiacService } from './services/zodiac';
import { ClockService } from './services/clock';
import { WeatherService } from './services/weather';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
})
export class App {
  protected readonly zodiac = inject(ZodiacService);
  protected readonly clock = inject(ClockService);
  protected readonly weather = inject(WeatherService);

  onBirthdayChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.zodiac.setBirthday(value);
  }

  refreshWeather(): void {
    this.weather.loadWeather(52.3676, 4.9041, 'Amsterdam');
  }
}