import { Injectable, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ZodiacService } from './zodiac';

@Injectable({ providedIn: 'root' })
export class ShareService {
  private readonly route = inject(ActivatedRoute, { optional: true });
  private readonly zodiac = inject(ZodiacService);
  private readonly destroyRef = inject(DestroyRef);

  readonly status = signal('');

  constructor() {
    this.route?.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        // Keep birthday as the canonical state and accept the older key for existing links.
        const birthday = params.get('bday') ?? params.get('birthday');
        if (birthday) {
          // Avoid navigating again while the app is only applying URL state.
          this.zodiac.setBirthday(birthday, false);
        }
      });
  }

  buildShareUrl(): string {
    const url = new URL(window.location.href);
    // Replace existing search data so shared links carry only the supported state.
    url.search = '';
    url.searchParams.set('bday', this.zodiac.birthday());
    url.searchParams.set('q', String(this.zodiacQuery()));
    return url.toString();
  }

  buildShareText(): string {
    return `My Chinese zodiac is ${this.zodiac.animal()} (${this.zodiac.element()}) — ${this.zodiac.englishQuote()}`;
  }

  async copyLink(): Promise<void> {
    const url = this.buildShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      this.status.set('链接已复制 · Link copied');
    } catch {
      this.status.set('Could not copy the link');
    }
  }

  async nativeShare(): Promise<void> {
    if (!navigator.share) {
      await this.copyLink();
      return;
    }

    try {
      await navigator.share({
        title: `My Chinese Zodiac: ${this.zodiac.animal()}`,
        text: this.buildShareText(),
        url: this.buildShareUrl(),
      });
      this.status.set('链接已分享 · Link shared');
    } catch (error: unknown) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        this.status.set('Unable to share');
      }
    }
  }

  openWhatsApp(): void {
    const text = `${this.buildShareText()} ${this.buildShareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  openX(): void {
    const text = `${this.buildShareText()} ${this.buildShareUrl()}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  openLinkedIn(): void {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(this.buildShareUrl())}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  private zodiacQuery(): number {
    const year = this.zodiac.birthYear();
    if (year === null) return 1;
    // q is the 1-based position in the 12-animal cycle expected by shared links.
    return (((year - 4) % 12) + 12) % 12 + 1;
  }
}
