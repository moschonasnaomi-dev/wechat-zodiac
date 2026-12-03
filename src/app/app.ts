import { Component, inject, OnInit, signal } from '@angular/core';
import { ZodiacService } from './services/zodiac';
import { ClockService } from './services/clock';
import { WeatherLocation, WeatherService } from './services/weather';
import { ShareService } from './services/share';
import { ShareSheet } from './components/share-sheet/share-sheet';

@Component({
  imports: [ShareSheet],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: {
    '[class.dark-theme]': 'darkMode()',
  },
})
export class App implements OnInit {
  protected readonly zodiac = inject(ZodiacService);
  protected readonly clock = inject(ClockService);
  protected readonly weather = inject(WeatherService);
  protected readonly share = inject(ShareService);
  protected readonly weatherLocation = signal('');
  protected readonly darkMode = signal(false);
  protected readonly shareSheetOpen = signal(false);

  ngOnInit(): void {
    this.weather.loadCurrentLocation();
  }

  toggleDarkMode(): void {
    this.darkMode.update((enabled) => !enabled);
  }

  onBirthdayChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.zodiac.setBirthday(value);
  }

  stepZodiacYear(delta: 1 | -1): void {
    this.zodiac.stepYear(delta);
  }

  nextZodiacQuote(): void {
    this.zodiac.nextRandomQuote();
  }

  onWeatherLocationInput(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.weatherLocation.set(query);
    this.weather.suggestLocations(query);
  }

  selectWeatherLocation(location: WeatherLocation): void {
    this.weatherLocation.set(location.label);
    this.weather.selectLocation(location);
  }

  searchWeatherLocation(event: Event): void {
    event.preventDefault();
    this.weather.searchLocation(this.weatherLocation());
  }

  async shareZodiac(): Promise<void> {
    this.shareSheetOpen.set(true);
  }
}