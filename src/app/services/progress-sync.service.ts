import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { mergeProgress } from '../utils/progress-merge';
import { DebouncedSave } from './debounced-save';
import { DEFAULT_PROGRESS, GameProgressService, SavedProgress } from './game-progress.service';
import { PlayerService } from './player.service';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class ProgressSyncService {
  private dirty = false;
  private bootstrapped = false;
  private readonly cloudSync: DebouncedSave;

  constructor(
    private progressService: GameProgressService,
    private playerService: PlayerService,
    private supabaseService: SupabaseService
  ) {
    this.cloudSync = new DebouncedSave(environment.cloudSyncDelayMs, () => this.syncToCloud());
    this.progressService.registerOnPersisted(() => this.markDirty());
  }

  /** Restore session + pull cloud save on app start. */
  async bootstrap(): Promise<void> {
    if (this.bootstrapped || !this.supabaseService.isConfigured()) return;
    this.bootstrapped = true;

    if (!this.playerService.isOnboarded()) return;

    try {
      const supabase = this.supabaseService.getClient();
      const { data: sessionData } = await supabase.auth.getSession();
      let userId = sessionData.session?.user?.id;

      if (!userId) {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error || !data.user) {
          console.warn('[ProgressSync] Anonymous session restore failed', error?.message);
          return;
        }
        userId = data.user.id;
        this.playerService.linkRemoteUser(userId);
      } else if (this.playerService.playerId !== userId) {
        this.playerService.linkRemoteUser(userId);
      }

      await this.pullFromCloud(userId);
    } catch (err) {
      console.warn('[ProgressSync] Bootstrap failed', err);
    }
  }

  /** Create Supabase auth + profile on first onboarding. */
  async registerNewPlayer(displayName: string, avatarId: string): Promise<void> {
    if (!this.supabaseService.isConfigured()) {
      this.playerService.completeOnboarding(displayName, avatarId);
      return;
    }

    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) {
      if (error?.message?.toLowerCase().includes('anonymous')) {
        console.warn('[ProgressSync] Anonymous auth disabled — saving locally only');
        this.playerService.completeOnboarding(displayName, avatarId);
        return;
      }
      throw new Error(error?.message ?? 'Could not create player account');
    }

    const userId = data.user.id;
    this.playerService.completeOnboarding(displayName, avatarId);
    this.playerService.linkRemoteUser(userId);

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: userId,
      display_name: displayName,
      avatar_id: avatarId,
      updated_at: new Date().toISOString(),
    });

    if (profileError) {
      throw new Error(profileError.message);
    }

    const progress = this.progressService.getProgressForSync();
    const { error: progressError } = await supabase.from('player_progress').upsert({
      user_id: userId,
      progress,
      updated_at: new Date().toISOString(),
    });

    if (progressError) {
      throw new Error(progressError.message);
    }

    this.dirty = false;
  }

  markDirty(): void {
    if (!this.playerService.isOnboarded()) return;
    this.dirty = true;
    this.cloudSync.schedule();
  }

  flushSoon(): void {
    if (!this.dirty) return;
    this.cloudSync.schedule(true);
  }

  cancelPending(): void {
    this.cloudSync.cancel();
  }

  private async pullFromCloud(userId: string): Promise<void> {
    const supabase = this.supabaseService.getClient();
    const { data, error } = await supabase
      .from('player_progress')
      .select('progress, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('[ProgressSync] Pull failed', error.message);
      return;
    }

    if (!data?.progress) return;

    const remote = this.normalizeProgress(data.progress as Partial<SavedProgress>);
    const local = this.progressService.getProgressForSync();
    const merged = mergeProgress(local, remote);

    if (JSON.stringify(merged) !== JSON.stringify(local)) {
      this.progressService.applyRemoteProgress(merged);
    }
  }

  private async syncToCloud(): Promise<void> {
    if (!this.dirty || !this.supabaseService.isConfigured() || !this.playerService.isOnboarded()) {
      this.dirty = false;
      return;
    }

    const supabase = this.supabaseService.getClient();
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id ?? this.playerService.playerId;

    if (!userId || userId.startsWith('guest_')) {
      this.cloudSync.schedule();
      return;
    }

    const progress = this.progressService.getProgressForSync();
    const now = new Date().toISOString();

    try {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: userId,
        display_name: this.playerService.displayName,
        avatar_id: this.playerService.avatarId,
        updated_at: now,
      });

      if (profileError) throw profileError;

      const { error: progressError } = await supabase.from('player_progress').upsert({
        user_id: userId,
        progress,
        updated_at: now,
      });

      if (progressError) throw progressError;

      this.dirty = false;
    } catch (err) {
      console.warn('[ProgressSync] Cloud sync failed — will retry', err);
      this.cloudSync.schedule();
    }
  }

  private normalizeProgress(raw: Partial<SavedProgress>): SavedProgress {
    return {
      ...DEFAULT_PROGRESS,
      ...raw,
      levelStars: raw.levelStars ?? {},
      ownedItems: raw.ownedItems?.length ? raw.ownedItems : DEFAULT_PROGRESS.ownedItems,
      equippedOutfit: raw.equippedOutfit ?? DEFAULT_PROGRESS.equippedOutfit,
      equippedVehicle: raw.equippedVehicle ?? '',
      equippedAccessory: raw.equippedAccessory ?? '',
      boostCounts: raw.boostCounts ?? {},
    };
  }
}
