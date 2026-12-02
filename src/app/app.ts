import { Component, inject, signal } from '@angular/core';
import { ZodiacService } from './services/zodiac';
import { ClockService } from './services/clock';
import { WeatherService } from './services/weather';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly zodiac = inject(ZodiacService);
  protected readonly clock = inject(ClockService);
  protected readonly weather = inject(WeatherService);
  protected readonly shareStatus = signal('');
  protected readonly weatherLocation = signal('Amsterdam');

  onBirthdayChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.zodiac.setBirthday(value);
  }

  onWeatherLocationInput(event: Event): void {
    this.weatherLocation.set((event.target as HTMLInputElement).value);
  }

  searchWeatherLocation(event: Event): void {
    event.preventDefault();
    this.weather.searchLocation(this.weatherLocation());
  }

  async shareZodiac(): Promise<void> {
    const shareUrl = new URL(window.location.href);
    shareUrl.searchParams.set('birthday', this.zodiac.birthday());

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