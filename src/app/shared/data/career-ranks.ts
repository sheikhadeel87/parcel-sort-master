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
  { stage: 1, title: 'Baggage Boy', location: 'Small local cargo shop', minLevel: 1, maxLevel: 9, icon: '👷', chapter: 'Pakistan Local', salaryRate: 2 },
  { stage: 2, title: 'Parcel Helper', location: 'Local courier hub', minLevel: 10, maxLevel: 24, icon: '📦', chapter: 'Pakistan Local', salaryRate: 4 },
  { stage: 3, title: 'Sorting Worker', location: 'Bigger warehouse', minLevel: 25, maxLevel: 40, icon: '🧥', chapter: 'Pakistan Local', salaryRate: 8 },
  { stage: 4, title: 'Luggage Supervisor', location: 'Airport luggage line', minLevel: 41, maxLevel: 50, icon: '🛂', chapter: 'Pakistan Local', salaryRate: 12 },
  { stage: 5, title: 'Cart Operator', location: 'City sorting center', minLevel: 51, maxLevel: 99, icon: '🛒', chapter: 'Pakistan National', salaryRate: 15 },
  { stage: 6, title: 'Warehouse Staff', location: 'National cargo hub', minLevel: 100, maxLevel: 149, icon: '🏭', chapter: 'Pakistan National', salaryRate: 30 },
  { stage: 7, title: 'Counter Assistant', location: 'Front cargo office', minLevel: 150, maxLevel: 249, icon: '🧾', chapter: 'Pakistan National', salaryRate: 45 },
  { stage: 8, title: 'Airport Cargo Staff', location: 'Airport terminal', minLevel: 250, maxLevel: 399, icon: '✈', chapter: 'Gulf Region', salaryRate: 80 },
  { stage: 9, title: 'Route Supervisor', location: 'International cargo hub', minLevel: 400, maxLevel: 599, icon: '🌍', chapter: 'Europe Routes', salaryRate: 150 },
  { stage: 10, title: 'Branch Manager', location: 'Another country branch', minLevel: 600, maxLevel: 799, icon: '🏢', chapter: 'North America', salaryRate: 300 },
  { stage: 11, title: 'Country Manager', location: 'New continent region', minLevel: 800, maxLevel: 999, icon: '🌐', chapter: 'Global Expansion', salaryRate: 500 },
  { stage: 12, title: 'Cargo Plane Owner', location: 'Own cargo route', minLevel: 1000, maxLevel: 1499, icon: '🛩', chapter: 'Plane Ownership', salaryRate: 900 },
  { stage: 13, title: 'Airline Owner', location: 'Global cargo empire', minLevel: 1500, maxLevel: 9999, icon: '👑', chapter: 'Airline Empire', salaryRate: 2000 },
];

/** Levels that trigger a promotion-test celebration (plan milestones). */
export const PROMOTION_MILESTONE_LEVELS = [10, 25, 40, 50, 100, 250, 400, 600, 800, 1000, 1500];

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
