export interface WorldRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  icon: string;
  unlockLevel: number;
  incomePerShift: number;
  parcels: number;
}

export const WORLD_ROUTES: WorldRoute[] = [
  { id: 'lhr-local', name: 'Lahore Local', from: 'LHR', to: 'LHR Hub', icon: '🏙', unlockLevel: 1, incomePerShift: 120, parcels: 10 },
  { id: 'khi-express', name: 'Karachi Express', from: 'LHR', to: 'KHI', icon: '🚐', unlockLevel: 5, incomePerShift: 180, parcels: 15 },
  { id: 'isb-line', name: 'Islamabad Line', from: 'KHI', to: 'ISB', icon: '🛣', unlockLevel: 8, incomePerShift: 220, parcels: 18 },
  { id: 'mtn-route', name: 'Multan Route', from: 'LHR', to: 'MTN', icon: '🌾', unlockLevel: 15, incomePerShift: 280, parcels: 22 },
  { id: 'peshawar', name: 'Peshawar Freight', from: 'ISB', to: 'PEW', icon: '🏔', unlockLevel: 35, incomePerShift: 420, parcels: 28 },
  { id: 'dubai-intl', name: 'Dubai International', from: 'KHI', to: 'DXB', icon: '✈', unlockLevel: 50, incomePerShift: 900, parcels: 40 },
  { id: 'istanbul', name: 'Istanbul Cargo', from: 'DXB', to: 'IST', icon: '🌍', unlockLevel: 150, incomePerShift: 2400, parcels: 55 },
  { id: 'london', name: 'London Air Cargo', from: 'IST', to: 'LHR-UK', icon: '🛫', unlockLevel: 400, incomePerShift: 6500, parcels: 70 },
];
