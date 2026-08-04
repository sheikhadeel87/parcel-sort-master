export interface CareerRank {
  stage: number;
  title: string;
  location: string;
  minLevel: number;
  maxLevel: number;
  icon: string;
  chapter: string;
  /** Base pay multiplier tier (plan §19) */
  salaryRate: number;
}

export const CAREER_RANKS: CareerRank[] = [
  { stage: 1, title: 'Baggage Boy', location: 'Small local cargo shop', minLevel: 1, maxLevel: 4, icon: '👷', chapter: 'Pakistan Local', salaryRate: 1 },
  { stage: 2, title: 'Parcel Helper', location: 'Local courier hub', minLevel: 5, maxLevel: 9, icon: '📦', chapter: 'Pakistan Local', salaryRate: 2 },
  { stage: 3, title: 'Sorting Trainee', location: 'City sorting floor', minLevel: 10, maxLevel: 19, icon: '🏷️', chapter: 'Pakistan Local', salaryRate: 3 },
  { stage: 4, title: 'Junior Sorter', location: 'City sorting floor', minLevel: 20, maxLevel: 29, icon: '🛒', chapter: 'Pakistan Local', salaryRate: 5 },
  { stage: 5, title: 'Sorting Worker', location: 'Bigger warehouse', minLevel: 30, maxLevel: 49, icon: '🧥', chapter: 'Pakistan Local', salaryRate: 8 },
  { stage: 6, title: 'Senior Sorter', location: 'Fragile parcel desk', minLevel: 50, maxLevel: 74, icon: '⚠️', chapter: 'Pakistan Local', salaryRate: 12 },
  { stage: 7, title: 'Cart Operator', location: 'City sorting center', minLevel: 75, maxLevel: 99, icon: '🛒', chapter: 'Pakistan National', salaryRate: 15 },
  { stage: 8, title: 'Route Assistant', location: 'Local route desk', minLevel: 100, maxLevel: 124, icon: '🗺️', chapter: 'Pakistan National', salaryRate: 22 },
  { stage: 9, title: 'Courier Staff', location: 'Bike route office', minLevel: 125, maxLevel: 149, icon: '🏍️', chapter: 'Pakistan National', salaryRate: 30 },
  { stage: 10, title: 'Van Dispatcher', location: 'Delivery van bay', minLevel: 150, maxLevel: 179, icon: '🚐', chapter: 'Pakistan National', salaryRate: 45 },
  { stage: 11, title: 'Truck Coordinator', location: 'Truck route yard', minLevel: 180, maxLevel: 219, icon: '🚚', chapter: 'Pakistan National', salaryRate: 65 },
  { stage: 12, title: 'Warehouse Lead', location: 'National cargo hub', minLevel: 220, maxLevel: 259, icon: '🏭', chapter: 'Pakistan National', salaryRate: 90 },
  { stage: 13, title: 'Counter Officer', location: 'Customer contract counter', minLevel: 260, maxLevel: 299, icon: '🧾', chapter: 'Pakistan National', salaryRate: 125 },
  { stage: 14, title: 'Airport Cargo Trainee', location: 'Airport cargo area', minLevel: 300, maxLevel: 349, icon: '🛫', chapter: 'Airport Cargo', salaryRate: 170 },
  { stage: 15, title: 'Cargo Loader', location: 'Airplane loading bay', minLevel: 350, maxLevel: 399, icon: '🏗️', chapter: 'Airport Cargo', salaryRate: 230 },
  { stage: 16, title: 'Cargo Supervisor', location: 'Multi-belt cargo hall', minLevel: 400, maxLevel: 449, icon: '🎛️', chapter: 'Airport Cargo', salaryRate: 300 },
  { stage: 17, title: 'Route Manager', location: 'Gulf route office', minLevel: 450, maxLevel: 519, icon: '🌍', chapter: 'Gulf Routes', salaryRate: 400 },
  { stage: 18, title: 'International Manager', location: 'Europe cargo hub', minLevel: 520, maxLevel: 599, icon: '🌐', chapter: 'Europe Routes', salaryRate: 550 },
  { stage: 19, title: 'Plane Partner', location: 'Cargo investment office', minLevel: 600, maxLevel: 699, icon: '🛩️', chapter: 'Plane Investment', salaryRate: 750 },
  { stage: 20, title: 'Cargo Airline Owner', location: 'Global cargo airline HQ', minLevel: 700, maxLevel: 9999, icon: '👑', chapter: 'Airline Empire', salaryRate: 1000 },
];

/** Levels that trigger a promotion-test celebration (plan milestones). */
export const PROMOTION_MILESTONE_LEVELS = [
  5, 10, 20, 30, 50, 75, 100, 125, 150, 180, 220, 260, 300, 350, 400, 450, 520, 600, 700,
];

export function getCareerRank(level: number): CareerRank {
  return (
    CAREER_RANKS.find((rank) => level >= rank.minLevel && level <= rank.maxLevel) ??
    CAREER_RANKS[CAREER_RANKS.length - 1]
  );
}

export function getNextCareerRank(level: number): CareerRank | null {
  const current = getCareerRank(level);
  return CAREER_RANKS.find((rank) => rank.stage === current.stage + 1) ?? null;
}

export function getRankProgressPercent(level: number): number {
  const rank = getCareerRank(level);
  const span = rank.maxLevel - rank.minLevel + 1;
  const done = Math.max(0, level - rank.minLevel);
  return Math.min(100, Math.round((done / span) * 100));
}

export function getLevelsToNextRank(level: number): number {
  const next = getNextCareerRank(level);
  if (!next) return 0;
  return Math.max(0, next.minLevel - level);
}

export function getPromotionRank(completedLevelId: number): CareerRank | null {
  const before = getCareerRank(completedLevelId);
  const after = getCareerRank(completedLevelId + 1);
  return after.stage > before.stage ? after : null;
}

export function getSalaryRateForLevel(level: number): number {
  return getCareerRank(level).salaryRate;
}

export function getPrestigeStars(totalStars: number): number {
  if (totalStars >= 45) return 3;
  if (totalStars >= 20) return 2;
  if (totalStars >= 8) return 1;
  return 0;
}

export function prestigeStarDisplay(totalStars: number): string {
  const filled = getPrestigeStars(totalStars);
  return '★'.repeat(filled) + '☆'.repeat(3 - filled);
}

export function xpForNextHubLevel(xp: number, nextLevelXp = 2000): number {
  return Math.max(0, nextLevelXp - xp);
}
