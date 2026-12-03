import { Component, inject, input, output } from '@angular/core';
import { ShareService } from '../../services/share';

@Component({
  selector: 'app-share-sheet',
  styleUrl: './share-sheet.scss',
  templateUrl: './share-sheet.html',
})
export class ShareSheet {
  readonly open = input(false);
  readonly closed = output<void>();
  protected readonly share = inject(ShareService);
  protected readonly nativeShareSupported =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  close(): void {
    this.closed.emit();
  }

  copyLink(): void {
    void this.share.copyLink();
  }

  nativeShare(): void {
    void this.share.nativeShare();
  }

  openWhatsApp(): void {
    this.share.openWhatsApp();
  }

  openX(): void {
    this.share.openX();
  }

  openLinkedIn(): void {
    this.share.openLinkedIn();
  }
}
