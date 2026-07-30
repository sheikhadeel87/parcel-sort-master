import { Component, OnInit } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { ProgressSyncService } from './services/progress-sync.service';
import { RewardedAdService } from './services/rewarded-ad.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(
    private syncService: ProgressSyncService,
    private adService: RewardedAdService
  ) {}

  ngOnInit(): void {
    void this.syncService.bootstrap();
    void this.adService.initialize();

    if (Capacitor.isNativePlatform()) {
      App.addListener('pause', () => this.syncService.flushSoon());
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          this.syncService.flushSoon();
        }
      });
    }
  }
}
