import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CAREER_RANKS } from '../shared/data/career-ranks';
import { CareerService } from '../services/career.service';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-company',
  templateUrl: './company.page.html',
  styleUrls: ['./company.page.scss'],
  standalone: false,
})
export class CompanyPage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };
  readonly careerLadder = CAREER_RANKS.filter((r) => r.minLevel <= 150);

  constructor(
    private router: Router,
    private progressService: GameProgressService,
    private careerService: CareerService
  ) {}

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get playerLevel(): number {
    return this.progress.highestLevelUnlocked;
  }

  get rank() {
    return this.careerService.getCurrentRank();
  }

  get nextRank() {
    return this.careerService.getNextRank();
  }

  get rankProgress(): number {
    return this.careerService.getRankProgress();
  }

  get salaryRate(): number {
    return this.careerService.getSalaryRate();
  }

  get reputation(): number {
    return Math.min(100, 12 + this.progress.completedLevels.length * 3);
  }

  get companyValue(): number {
    return this.progress.coins * 4 + this.progress.xp * 2;
  }

  get totalStars(): number {
    return this.careerService.getTotalStars();
  }

  isRankReached(rankMinLevel: number): boolean {
    return this.playerLevel >= rankMinLevel;
  }

  isCurrentRank(stage: number): boolean {
    return this.rank.stage === stage;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
