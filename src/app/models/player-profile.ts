export interface PlayerProfile {
  id: string;
  displayName: string;
  avatarId: string;
  onboarded: boolean;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_PLAYER_PROFILE: Omit<PlayerProfile, 'id' | 'createdAt' | 'updatedAt'> = {
  displayName: '',
  avatarId: 'default-uniform',
  onboarded: false,
};
