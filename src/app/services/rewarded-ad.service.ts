import { Injectable } from '@angular/core';

/** Stub for Capacitor AdMob rewarded ads — replace with @capacitor-community/admob in production. */
@Injectable({ providedIn: 'root' })
export class RewardedAdService {
  private showing = false;

  async showRewardedAd(placement: string): Promise<boolean> {
    if (this.showing) {
      return false;
    }

    this.showing = true;
    console.info(`[RewardedAd stub] Showing ad: ${placement}`);

    await new Promise((resolve) => setTimeout(resolve, 800));
    this.showing = false;
    return true;
  }
}
