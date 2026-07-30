import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { environment } from '../../environments/environment';

const INTERSTITIAL_STORAGE_KEY = 'parcel_sort_master_ad_shifts';

/**
 * AdMob rewarded + interstitial ads.
 * - Native (Android/iOS): @capacitor-community/admob with Google test IDs until real units are set
 * - Web / ionic serve: short stub so UI flows still work while testing in browser
 */
@Injectable({ providedIn: 'root' })
export class RewardedAdService {
  private showing = false;
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this.doInitialize();
    await this.initPromise;
  }

  async showRewardedAd(placement: string): Promise<boolean> {
    if (this.showing) return false;
    this.showing = true;

    try {
      await this.initialize();

      if (!this.isNativeAdsAvailable()) {
        console.info(`[AdMob stub] Rewarded: ${placement}`);
        await this.delay(environment.adStubDelayMs ?? 800);
        return true;
      }

      const { AdMob, RewardAdPluginEvents } = await import('@capacitor-community/admob');
      let earned = false;

      const rewardedListener = await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
        earned = true;
      });

      try {
        await AdMob.prepareRewardVideoAd({
          adId: environment.admob.rewardedUnitId,
          isTesting: environment.admob.useTestAds,
        });
        await AdMob.showRewardVideoAd();
        console.info(`[AdMob] Rewarded closed (${placement}), earned=${earned}`);
        return earned;
      } finally {
        await rewardedListener.remove();
      }
    } catch (err) {
      console.warn(`[AdMob] Rewarded failed (${placement}) — falling back to stub`, err);
      await this.delay(environment.adStubDelayMs ?? 800);
      return true;
    } finally {
      this.showing = false;
    }
  }

  /**
   * Full-screen interstitial after every N completed shifts (never during sorting).
   * Call only from end-of-shift navigation (Next / Home), not mid-game.
   */
  async maybeShowInterstitial(completedLevelId: number): Promise<void> {
    if (completedLevelId < (environment.admob.interstitialMinLevel ?? 4)) {
      return;
    }

    const shifts = this.readShiftCount() + 1;
    this.writeShiftCount(shifts);

    const every = environment.admob.interstitialEveryNShifts ?? 4;
    if (shifts % every !== 0) {
      return;
    }

    if (this.showing) return;
    this.showing = true;

    try {
      await this.initialize();

      if (!this.isNativeAdsAvailable()) {
        console.info(`[AdMob stub] Interstitial after shift #${shifts}`);
        await this.delay(600);
        return;
      }

      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.prepareInterstitial({
        adId: environment.admob.interstitialUnitId,
        isTesting: environment.admob.useTestAds,
      });
      await AdMob.showInterstitial();
      console.info(`[AdMob] Interstitial shown after shift #${shifts}`);
    } catch (err) {
      console.warn('[AdMob] Interstitial failed', err);
    } finally {
      this.showing = false;
    }
  }

  private async doInitialize(): Promise<void> {
    if (!this.isNativeAdsAvailable()) {
      this.initialized = true;
      return;
    }

    try {
      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.initialize({
        initializeForTesting: environment.admob.useTestAds,
        testingDevices: environment.admob.testingDevices ?? [],
      });
      this.initialized = true;
      console.info('[AdMob] Initialized');
    } catch (err) {
      console.warn('[AdMob] Initialize failed — ads will stub', err);
      this.initialized = true;
    }
  }

  private isNativeAdsAvailable(): boolean {
    return Capacitor.isNativePlatform() && !!environment.admob?.rewardedUnitId;
  }

  private readShiftCount(): number {
    try {
      return Number(localStorage.getItem(INTERSTITIAL_STORAGE_KEY) ?? '0') || 0;
    } catch {
      return 0;
    }
  }

  private writeShiftCount(count: number): void {
    try {
      localStorage.setItem(INTERSTITIAL_STORAGE_KEY, String(count));
    } catch {
      /* ignore */
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
