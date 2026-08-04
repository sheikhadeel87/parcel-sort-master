import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import Phaser from 'phaser';
import { getLevel, MAX_LEVEL } from './data/levels';
import { GameBridge, GameStats } from './game-bridge';
import { GAME_HEIGHT, GAME_WIDTH } from './scenes/game-layout';
import { SortingScene } from './scenes/sorting-scene';
import { GameProgressService } from '../services/game-progress.service';
import { CartService } from '../services/cart.service';
import { CareerService } from '../services/career.service';
import { ProgressSyncService } from '../services/progress-sync.service';
import { CareerRank } from '../shared/data/career-ranks';
import { MarketplaceService } from '../services/marketplace.service';
import { RewardedAdService } from '../services/rewarded-ad.service';
import {
  calculateShiftRewards,
  calculateStars,
  ShiftRewards,
  starDisplay,
} from './utils/shift-rewards';

@Component({
  selector: 'app-game',
  templateUrl: './game.page.html',
  styleUrls: ['./game.page.scss'],
  standalone: false,
})
export class GamePage implements AfterViewInit, OnDestroy {
  @ViewChild('gameHost', { static: true }) gameHost!: ElementRef<HTMLDivElement>;

  levelId = 1;
  levelName = 'First Shift';
  objectiveHint = '';
  levelUnlock = '';
  levelScenarioTag = '';
  stats: GameStats = {
    score: 0,
    sorted: 0,
    mistakes: 0,
    missed: 0,
    target: 0,
    timeLeftSec: null,
    minScore: 80,
    comboMultiplier: 1,
    comboStreak: 0,
    bestCombo: 1,
    cartLoad: 0,
    cartCapacity: 0,
    routeStreak: 0,
    routeDestination: null,
    routeBonusEarned: 0,
    cartUses: 0,
    vehicleName: '',
  };

  levelEnded = false;
  levelWon = false;
  endMessage = '';
  paused = false;
  mistakePips: number[] = [];
  maxMissed = 3;

  rewards: ShiftRewards | null = null;
  starLabel = '';
  salaryMultiplier: 2 | 3 | null = null;
  salaryBonusClaimed = false;
  showLuckyOffer = false;
  continueUsed = false;
  totalCoins = 0;
  showCoachHint = true;
  unlockedGear: string[] = [];
  promotionRank: CareerRank | null = null;
  isPromotionTest = false;

  private game?: Phaser.Game;
  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ngZone: NgZone,
    private progressService: GameProgressService,
    private marketplace: MarketplaceService,
    private cartService: CartService,
    private careerService: CareerService,
    private syncService: ProgressSyncService,
    private adService: RewardedAdService
  ) {}

  ngAfterViewInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const nextLevelId = Number(params.get('levelId') ?? '1');
      if (nextLevelId === this.levelId && this.game) {
        return;
      }

      this.levelId = nextLevelId;
      this.destroyGame();
      this.resetEndState();
      requestAnimationFrame(() => this.initGame());
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.destroyGame();
  }

  retryLevel(): void {
    this.destroyGame();
    this.resetEndState();
    requestAnimationFrame(() => this.initGame());
  }

  goHome(): void {
    void this.leaveShiftThenNavigate(['/home']);
  }

  nextLevel(): void {
    if (!this.hasNextLevel) return;
    void this.leaveShiftThenNavigate(['/game', this.levelId + 1]);
  }

  /** After a won shift, maybe show interstitial before leaving (never mid-sort). */
  private async leaveShiftThenNavigate(commands: (string | number)[]): Promise<void> {
    if (this.levelEnded && this.levelWon) {
      await this.adService.maybeShowInterstitial(this.levelId);
    }
    this.router.navigate(commands);
  }

  get hasNextLevel(): boolean {
    return this.levelId < MAX_LEVEL;
  }

  openMarketplace(): void {
    this.router.navigate(['/marketplace']);
  }

  get objectivePercent(): number {
    return this.stats.target > 0 ? (this.stats.sorted / this.stats.target) * 100 : 0;
  }

  get scoreGoalMet(): boolean {
    return this.stats.score >= this.stats.minScore;
  }

  get displaySalary(): number {
    if (!this.rewards) return 0;
    if (!this.salaryBonusClaimed || !this.salaryMultiplier) {
      return this.rewards.totalSalary;
    }
    const bonus = this.rewards.totalSalary * (this.salaryMultiplier - 1);
    return this.rewards.totalSalary + bonus;
  }

  get canClaimSalaryBonus(): boolean {
    return this.levelWon && !!this.rewards && !this.salaryBonusClaimed;
  }

  get failReason(): string {
    return this.endMessage || 'Shift requirements not met';
  }

  get currentRankTitle(): string {
    return this.careerService.getCurrentRank(this.levelId).title;
  }

  get rankPayRate(): number {
    return this.careerService.getSalaryRate(this.levelId);
  }

  get isSeniorSorterTrial(): boolean {
    return this.levelId === 50;
  }

  get isFragileMasterShift(): boolean {
    return this.levelId === 60;
  }

  togglePause(): void {
    if (!this.game || this.levelEnded) return;
    this.paused = !this.paused;
    if (this.paused) this.game.scene.pause('SortingScene');
    else this.game.scene.resume('SortingScene');
  }

  async watchAdDoubleSalary(): Promise<void> {
    if (!this.canClaimSalaryBonus) return;
    const watched = await this.adService.showRewardedAd('salary_2x');
    if (watched) this.claimSalaryBonus(2);
  }

  async watchAdTripleSalary(): Promise<void> {
    if (!this.canClaimSalaryBonus) return;
    const watched = await this.adService.showRewardedAd('salary_3x');
    if (watched) this.claimSalaryBonus(3);
  }

  async watchAdContinue(): Promise<void> {
    if (this.continueUsed || this.levelWon) return;

    const watched = await this.adService.showRewardedAd('continue_shift');
    if (!watched) return;

    const scene = this.game?.scene.getScene('SortingScene') as SortingScene | undefined;
    if (!scene?.continueShift()) return;

    this.continueUsed = true;
    this.levelEnded = false;
    this.levelWon = false;
    this.endMessage = '';
  }

  private claimSalaryBonus(multiplier: 2 | 3): void {
    if (!this.rewards || this.salaryBonusClaimed) return;

    const bonusAmount = this.rewards.totalSalary * (multiplier - 1);
    this.salaryMultiplier = multiplier;
    this.salaryBonusClaimed = true;
    const progress = this.progressService.applySalaryBonus(multiplier, bonusAmount);
    this.totalCoins = progress.coins;
  }

  private resetEndState(): void {
    this.levelEnded = false;
    this.levelWon = false;
    this.endMessage = '';
    this.rewards = null;
    this.starLabel = '';
    this.salaryMultiplier = null;
    this.salaryBonusClaimed = false;
    this.showLuckyOffer = false;
    this.continueUsed = false;
    this.showCoachHint = true;
    this.unlockedGear = [];
    this.promotionRank = null;
    this.isPromotionTest = false;
  }

  private initGame(): void {
    const level = getLevel(this.levelId);
    this.levelName = level.name;
    this.objectiveHint = level.objectiveHint ?? `Sort ${level.parcelsToSort} parcels`;
    this.levelUnlock = level.unlock ?? '';
    this.levelScenarioTag = level.scenarioTag ?? '';
    this.paused = false;
    this.mistakePips = Array.from({ length: level.maxMistakes }, (_, i) => i + 1);
    this.maxMissed = level.maxMissed;
    this.totalCoins = this.progressService.getProgress().coins;

    this.stats = {
      score: 0,
      sorted: 0,
      mistakes: 0,
      missed: 0,
      target: level.parcelsToSort,
      timeLeftSec: level.timeLimitSec > 0 ? level.timeLimitSec : null,
      minScore: level.minScore,
      comboMultiplier: 1,
      comboStreak: 0,
      bestCombo: 1,
      cartLoad: 0,
      cartCapacity: 0,
      routeStreak: 0,
      routeDestination: null,
      routeBonusEarned: 0,
      cartUses: 0,
      vehicleName: '',
    };

    GameBridge.onStatsUpdate = (stats) => {
      this.ngZone.run(() => {
        this.stats = stats;
      });
    };

    GameBridge.onDragStart = () => {
      this.ngZone.run(() => {
        this.showCoachHint = false;
      });
    };

    GameBridge.onLevelEnd = (won, stats, message) => {
      this.ngZone.run(() => {
        this.stats = stats;
        this.levelEnded = true;
        this.endMessage = message;

        if (won) {
          const stars = calculateStars(stats, true);
          const level = getLevel(this.levelId);

          if (level.minStarsRequired && stars < level.minStarsRequired) {
            this.levelWon = false;
            this.endMessage = `Need at least ${level.minStarsRequired} stars to pass!`;
            this.rewards = null;
            this.starLabel = starDisplay(stars);
            return;
          }

          const minCartUses = level.minCartUses ?? 0;
          if (minCartUses > 0 && stats.cartUses < minCartUses) {
            this.levelWon = false;
            this.endMessage = `Use your cart for at least ${minCartUses} parcels!`;
            this.rewards = null;
            this.starLabel = starDisplay(stars);
            return;
          }

          this.levelWon = true;
          const rewards = calculateShiftRewards(this.levelId, stats, stars, level.perfectAccuracyBonusPct ?? 0);
          this.rewards = rewards;
          this.starLabel = starDisplay(stars);
          this.showLuckyOffer = this.levelId % 5 === 0;
          const result = this.progressService.recordLevelComplete(this.levelId, rewards);
          const grantedIds = this.marketplace.grantLevelUnlocks(this.levelId);
          this.unlockedGear = grantedIds
            .map((id) => this.marketplace.getItem(id)?.name ?? id)
            .filter(Boolean);
          this.totalCoins = result.progress.coins;
          this.promotionRank = this.careerService.checkPromotion(this.levelId);
          this.isPromotionTest = this.careerService.isPromotionMilestone(this.levelId);
          this.syncService.flushSoon();
        } else {
          this.levelWon = false;
        }
      });
    };

    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: this.gameHost.nativeElement,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      backgroundColor: '#1a1410',
      scene: [SortingScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: GAME_WIDTH,
        height: GAME_HEIGHT,
      },
      input: {
        activePointers: 3,
        touch: { capture: true },
      },
      render: {
        antialias: true,
        pixelArt: false,
        roundPixels: true,
      },
    });

    this.game.scene.start('SortingScene', {
      level,
      vehicleStats: this.cartService.getEquippedStats(),
    });
  }

  private destroyGame(): void {
    GameBridge.reset();
    this.game?.destroy(true);
    this.game = undefined;
  }
}
