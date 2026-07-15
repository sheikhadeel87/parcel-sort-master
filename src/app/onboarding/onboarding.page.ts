import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ProgressSyncService } from '../services/progress-sync.service';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: false,
})
export class OnboardingPage {
  displayName = '';
  avatarOptions = [
    { id: 'default-uniform', icon: '👷', label: 'Baggage Boy' },
    { id: 'helper-uniform', icon: '👔', label: 'Helper' },
    { id: 'cap', icon: '🧢', label: 'Cap & Vest' },
  ];
  selectedAvatar = 'default-uniform';
  error = '';
  saving = false;

  constructor(
    private router: Router,
    private syncService: ProgressSyncService
  ) {}

  async startCareer(): Promise<void> {
    const name = this.displayName.trim();
    if (name.length < 2) {
      this.error = 'Enter your worker name (at least 2 characters)';
      return;
    }

    this.saving = true;
    this.error = '';

    try {
      await this.syncService.registerNewPlayer(name, this.selectedAvatar);
      this.router.navigate(['/home']);
    } catch (err) {
      this.error = err instanceof Error ? err.message : 'Could not save worker profile';
    } finally {
      this.saving = false;
    }
  }
}
