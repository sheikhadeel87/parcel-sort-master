export interface CargoContract {
  id: string;
  title: string;
  employer: string;
  route: string;
  reward: number;
  xp: number;
  parcels: number;
  unlockLevel: number;
  urgent?: boolean;
}

export const CARGO_CONTRACTS: CargoContract[] = [
  { id: 'c1', title: 'Morning Sort Rush', employer: 'Local Hub', route: 'Lahore → Karachi', reward: 350, xp: 40, parcels: 20, unlockLevel: 1 },
  { id: 'c2', title: 'Fragile Pharma Boxes', employer: 'MediCargo', route: 'Islamabad Cold Chain', reward: 520, xp: 55, parcels: 15, unlockLevel: 10, urgent: true },
  { id: 'c3', title: 'E-commerce Peak', employer: 'SpeedBox', route: 'Multan Distribution', reward: 680, xp: 70, parcels: 30, unlockLevel: 15 },
  { id: 'c4', title: 'Night Warehouse Fill', employer: 'National Cargo', route: 'Karachi Hub', reward: 900, xp: 90, parcels: 35, unlockLevel: 20 },
  { id: 'c5', title: 'Dubai Export Prep', employer: 'Gulf Freight Co.', route: 'Karachi → Dubai', reward: 2200, xp: 150, parcels: 50, unlockLevel: 50 },
  { id: 'c6', title: 'Alliance Broadcast', employer: 'Plane Owner Network', route: 'International Sort', reward: 5000, xp: 300, parcels: 80, unlockLevel: 100 },
];
