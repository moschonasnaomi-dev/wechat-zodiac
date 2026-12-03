import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ClockService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly _now = signal<Date>(new Date());
  readonly now = this._now.asReadonly();

  readonly time = computed(() =>
    this._now().toLocaleTimeString('nl-NL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  readonly date = computed(() =>
    this._now().toLocaleDateString('nl-NL', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  );

  readonly greeting = computed(() => {
    const hour = this._now().getHours();
    if (hour < 12) return '早上好 Good morning';
    if (hour < 18) return '下午好 Good afternoon';
    return '晚上好 Good evening';
  });

  constructor() {
    // Keep the displayed time reactive, and stop the interval with the service lifecycle.
    const id = setInterval(() => this._now.set(new Date()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }
}
