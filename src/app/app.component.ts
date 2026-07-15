import { Component, OnInit } from '@angular/core';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { ProgressSyncService } from './services/progress-sync.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(private syncService: ProgressSyncService) {}

  ngOnInit(): void {
    void this.syncService.bootstrap();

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
