import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CREW_MEMBERS, CrewMember } from '../shared/data/crew-members';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from '../services/game-progress.service';

@Component({
  selector: 'app-crew',
  templateUrl: './crew.page.html',
  styleUrls: ['./crew.page.scss'],
  standalone: false,
})
export class CrewPage implements OnInit {
  progress: SavedProgress = { ...DEFAULT_PROGRESS };

  crew = CREW_MEMBERS;

  constructor(private router: Router, private progressService: GameProgressService) {}

  ngOnInit(): void {
    this.refresh();
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  statusLabel(member: CrewMember): string {
    if (member.status === 'on-shift') return 'ON SHIFT';
    if (member.status === 'training') return 'TRAINING';
    return 'AVAILABLE';
  }

  onShiftCount(): number {
    return this.crew.filter((m) => m.status === 'on-shift').length;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  assign(member: CrewMember): void {
    if (member.status !== 'available') return;
    member.status = 'on-shift';
  }

  private refresh(): void {
    this.progress = this.progressService.getProgress();
  }
}
