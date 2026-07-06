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
import { getLevel } from './data/levels';
import { GameBridge, GameStats } from './game-bridge';
import { GAME_HEIGHT, GAME_WIDTH } from './scenes/game-layout';
import { SortingScene } from './scenes/sorting-scene';
import { GameProgressService } from '../services/game-progress.service';

@Component({
  selector: 'app-game',
  templateUrl: './game.page.html',
  styleUrls: ['./game.page.scss'],
  standalone: false,
})
export class GamePage implements AfterViewInit, OnDestroy {
  @ViewChild('gameHost', { static: true }) gameHost!: ElementRef<HTMLDivElement>;

  levelId = 1;
  stats: GameStats = {
    score: 0,
    sorted: 0,
    mistakes: 0,
    target: 0,
    timeLeftSec: null,
  };

  levelEnded = false;
  levelWon = false;
  endMessage = '';
  paused = false;
  mistakePips = [1, 2, 3, 4, 5];

  private game?: Phaser.Game;
  private routeSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ngZone: NgZone,
    private progressService: GameProgressService
  ) {}

  ngAfterViewInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const nextLevelId = Number(params.get('levelId') ?? '1');
      if (nextLevelId === this.levelId && this.game) {
        return;
      }

      this.levelId = nextLevelId;
      this.destroyGame();
      this.levelEnded = false;
      this.levelWon = false;
      this.endMessage = '';
      requestAnimationFrame(() => this.initGame());
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.destroyGame();
  }

  retryLevel(): void {
    this.destroyGame();
    this.levelEnded = false;
    this.levelWon = false;
    this.endMessage = '';
    requestAnimationFrame(() => this.initGame());
  }

  goHome(): void {
    this.router.navigate(['/home']);
  }

  nextLevel(): void {
    this.router.navigate(['/game', this.levelId + 1]);
  }

  get objectivePercent(): number {
    return this.stats.target > 0 ? (this.stats.sorted / this.stats.target) * 100 : 0;
  }

  togglePause(): void {
    if (!this.game || this.levelEnded) return;
    this.paused = !this.paused;
    if (this.paused) this.game.scene.pause('SortingScene');
    else this.game.scene.resume('SortingScene');
  }

  private initGame(): void {
    const level = getLevel(this.levelId);
    this.paused = false;
    this.stats = {
      score: 0,
      sorted: 0,
      mistakes: 0,
      target: level.parcelsToSort,
      timeLeftSec: level.timeLimitSec > 0 ? level.timeLimitSec : null,
    };

    GameBridge.onStatsUpdate = (stats) => {
      this.ngZone.run(() => {
        this.stats = stats;
      });
    };

    GameBridge.onLevelEnd = (won, stats) => {
      this.ngZone.run(() => {
        this.stats = stats;
        this.levelEnded = true;
        this.levelWon = won;
        this.endMessage = won
          ? `Shift complete! You sorted ${stats.sorted}/${stats.target} parcels.`
          : `Shift failed. You sorted ${stats.sorted}/${stats.target} parcels.`;

        if (won) {
          this.progressService.recordLevelComplete(this.levelId, stats.score);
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
        activePointers: 1,
      },
      render: {
        antialias: true,
        pixelArt: false,
        roundPixels: true,
      },
    });

    this.game.scene.start('SortingScene', { level });
  }

  private destroyGame(): void {
    GameBridge.reset();
    this.game?.destroy(true);
    this.game = undefined;
  }
}
