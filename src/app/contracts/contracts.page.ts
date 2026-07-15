import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CARGO_CONTRACTS, CargoContract } from '../shared/data/cargo-contracts';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-contracts',
  templateUrl: './contracts.page.html',
  styleUrls: ['./contracts.page.scss'],
  standalone: false,
})
export class ContractsPage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };

  contracts = CARGO_CONTRACTS;
  acceptedIds = new Set<string>();

  constructor(private router: Router, private progressService: GameProgressService) {}

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  get playerLevel(): number {
    return this.progress.highestLevelUnlocked;
  }

  isAvailable(contract: CargoContract): boolean {
    return this.playerLevel >= contract.unlockLevel && !this.acceptedIds.has(contract.id);
  }

  isLocked(contract: CargoContract): boolean {
    return this.playerLevel < contract.unlockLevel;
  }

  accept(contract: CargoContract): void {
    if (!this.isAvailable(contract)) return;
    this.acceptedIds.add(contract.id);
    this.router.navigate(['/game', this.playerLevel]);
  }

  availableCount(): number {
    return this.contracts.filter((c) => this.isAvailable(c)).length;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
