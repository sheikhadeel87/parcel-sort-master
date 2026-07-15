import { DEFAULT_PROGRESS, SavedProgress } from '../services/game-progress.service';

function totalStars(levelStars: Record<string, number>): number {
  return Object.values(levelStars).reduce((sum, s) => sum + s, 0);
}

/** Pick the save that is furthest ahead; merge stars when tied on level. */
export function mergeProgress(local: SavedProgress, remote: SavedProgress): SavedProgress {
  const localLevel = local.highestLevelUnlocked;
  const remoteLevel = remote.highestLevelUnlocked;

  let base = remoteLevel > localLevel ? { ...remote } : remoteLevel < localLevel ? { ...local } : { ...local };

  if (remoteLevel === localLevel) {
    const remoteStars = totalStars(remote.levelStars);
    const localStars = totalStars(local.levelStars);
    base = remoteStars > localStars || (remoteStars === localStars && remote.xp > local.xp) ? { ...remote } : { ...local };
  }

  const mergedStars = { ...base.levelStars };
  for (const [key, stars] of Object.entries(local.levelStars)) {
    mergedStars[key] = Math.max(mergedStars[key] ?? 0, stars);
  }
  for (const [key, stars] of Object.entries(remote.levelStars)) {
    mergedStars[key] = Math.max(mergedStars[key] ?? 0, stars);
  }

  const ownedItems = [...new Set([...base.ownedItems, ...local.ownedItems, ...remote.ownedItems])];
  const boostCounts = { ...local.boostCounts, ...remote.boostCounts };
  for (const key of Object.keys(boostCounts)) {
    boostCounts[key] = Math.max(local.boostCounts[key] ?? 0, remote.boostCounts[key] ?? 0);
  }

  return {
    ...DEFAULT_PROGRESS,
    ...base,
    coins: Math.max(local.coins, remote.coins),
    xp: Math.max(local.xp, remote.xp),
    gems: Math.max(local.gems, remote.gems),
    highestLevelUnlocked: Math.max(localLevel, remoteLevel),
    completedLevels: [...new Set([...local.completedLevels, ...remote.completedLevels])].sort((a, b) => a - b),
    levelStars: mergedStars,
    ownedItems: ownedItems.length ? ownedItems : DEFAULT_PROGRESS.ownedItems,
    boostCounts,
  };
}
