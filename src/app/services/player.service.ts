import { Injectable } from '@angular/core';
import { DEFAULT_PLAYER_PROFILE, PlayerProfile } from '../models/player-profile';

const PROFILE_STORAGE_KEY = 'parcel_sort_master_player';

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private profile: PlayerProfile = this.load();

  getProfile(): PlayerProfile {
    return { ...this.profile };
  }

  isOnboarded(): boolean {
    return this.profile.onboarded && this.profile.displayName.trim().length > 0;
  }

  get displayName(): string {
    return this.profile.displayName.trim() || 'Worker';
  }

  get avatarId(): string {
    return this.profile.avatarId;
  }

  get playerId(): string {
    return this.profile.id;
  }

  hasCloudAccount(): boolean {
    return !this.profile.id.startsWith('guest_');
  }

  /** First-time setup — saved to localStorage once. */
  completeOnboarding(displayName: string, avatarId = 'default-uniform'): PlayerProfile {
    const trimmed = displayName.trim();
    if (!trimmed) {
      throw new Error('Display name is required');
    }

    const now = new Date().toISOString();
    this.profile = {
      ...this.profile,
      displayName: trimmed,
      avatarId,
      onboarded: true,
      updatedAt: now,
      createdAt: this.profile.createdAt || now,
    };
    this.persist();
    return this.getProfile();
  }

  updateProfile(partial: Partial<Pick<PlayerProfile, 'displayName' | 'avatarId'>>): PlayerProfile {
    this.profile = {
      ...this.profile,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    this.persist();
    return this.getProfile();
  }

  /** When Supabase auth is wired, attach remote user id here. */
  linkRemoteUser(remoteUserId: string): void {
    if (this.profile.id === remoteUserId) return;
    this.profile = { ...this.profile, id: remoteUserId, updatedAt: new Date().toISOString() };
    this.persist();
  }

  private load(): PlayerProfile {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!raw) {
        return this.createGuestProfile();
      }
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        id: parsed.id ?? this.newGuestId(),
        displayName: parsed.displayName ?? '',
        avatarId: parsed.avatarId ?? DEFAULT_PLAYER_PROFILE.avatarId,
        onboarded: !!parsed.onboarded,
        createdAt: parsed.createdAt ?? new Date().toISOString(),
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
      };
    } catch {
      return this.createGuestProfile();
    }
  }

  private createGuestProfile(): PlayerProfile {
    const now = new Date().toISOString();
    return {
      id: this.newGuestId(),
      ...DEFAULT_PLAYER_PROFILE,
      createdAt: now,
      updatedAt: now,
    };
  }

  private newGuestId(): string {
    return `guest_${crypto.randomUUID?.() ?? Date.now().toString(36)}`;
  }

  private persist(): void {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(this.profile));
  }
}
