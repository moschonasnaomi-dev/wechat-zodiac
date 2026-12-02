import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Fortune & Time');
  });

  it('toggles dark mode and exposes its state to assistive technology', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const toggle = host.querySelector<HTMLButtonElement>('.theme-toggle');
    const label = host.querySelector<HTMLElement>('.theme-toggle-label');
    expect(toggle?.getAttribute('aria-pressed')).toBe('false');
    expect(label?.textContent?.trim()).toBe('Dark mode');

    toggle?.click();
    fixture.detectChanges();

    expect(host.classList.contains('dark-theme')).toBe(true);
    expect(toggle?.getAttribute('aria-pressed')).toBe('true');
    expect(label?.textContent?.trim()).toBe('Light mode');
    expect(toggle?.getAttribute('aria-label')).toBe('Light mode');
  });
});
