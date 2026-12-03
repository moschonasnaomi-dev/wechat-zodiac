import { Component, inject, OnInit, signal } from '@angular/core';
import { ZodiacService } from './services/zodiac';
import { ClockService } from './services/clock';
import { WeatherLocation, WeatherService } from './services/weather';

@Component({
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
  protected readonly shareStatus = signal('');
  protected readonly weatherLocation = signal('');
  protected readonly darkMode = signal(false);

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
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('birthday', this.zodiac.birthday());

    // Use native sharing when available, otherwise fall back to the clipboard.
    const shareData: ShareData = {
      title: `My Chinese Zodiac: ${this.zodiac.animal()}`,
      text: `Discover my Chinese zodiac reading: ${this.zodiac.animal()}, ${this.zodiac.element()}.`,
      url: shareUrl.toString(),
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        this.shareStatus.set('Your zodiac link is ready to share.');
      } else {
        await navigator.clipboard.writeText(shareUrl.toString());
        this.shareStatus.set('Your zodiac link has been copied.');
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        this.shareStatus.set('Sharing was cancelled.');
        return;
      }

      this.shareStatus.set('Unable to share or copy the link. Please copy it from the address bar.');
      console.error('Could not share zodiac link.', error);
    }
  }
}