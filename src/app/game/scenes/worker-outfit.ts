/** Outfit slots — swap these later from the avatar shop. */
export interface WorkerOutfit {
  skinColor: number;
  shirtColor: number;
  pantsColor: number;
  shoeColor: number;
  vestColor: number;
  capColor: number;
  capBrimColor: number;
  badgeText: string;
  badgeColor: number;
  hairColor: number;
}

export const DEFAULT_OUTFIT: WorkerOutfit = {
  skinColor: 0xffdbac,
  shirtColor: 0x2563eb,
  pantsColor: 0x374151,
  shoeColor: 0x1e293b,
  vestColor: 0xf59e0b,
  capColor: 0xf59e0b,
  capBrimColor: 0xb45309,
  badgeText: 'BB',
  badgeColor: 0xffffff,
  hairColor: 0x3b2f2f,
};

export const OUTFIT_PRESETS: Record<string, WorkerOutfit> = {
  baggageBoy: DEFAULT_OUTFIT,
  sortingWorker: {
    ...DEFAULT_OUTFIT,
    vestColor: 0x22c55e,
    capColor: 0x22c55e,
    badgeText: 'SW',
  },
};
