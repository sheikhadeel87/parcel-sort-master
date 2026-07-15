export interface CrewMember {
  id: string;
  name: string;
  role: string;
  avatar: string;
  level: number;
  status: 'available' | 'on-shift' | 'training';
  bonus: string;
}

export const CREW_MEMBERS: CrewMember[] = [
  { id: 'khan', name: 'Supervisor Khan', role: 'Floor Boss', avatar: '👨‍💼', level: 42, status: 'on-shift', bonus: '+5% combo window' },
  { id: 'ali', name: 'Ali R.', role: 'Sorter', avatar: '👷', level: 8, status: 'available', bonus: '+3% sort speed' },
  { id: 'sara', name: 'Sara M.', role: 'Scanner Tech', avatar: '👩‍🔧', level: 14, status: 'training', bonus: 'Label hint unlock' },
  { id: 'usman', name: 'Usman K.', role: 'Cart Driver', avatar: '🧑‍✈️', level: 22, status: 'available', bonus: '+8% route bonus' },
  { id: 'nadia', name: 'Nadia H.', role: 'Night Shift Lead', avatar: '🌙', level: 18, status: 'on-shift', bonus: 'Night shift XP +10%' },
];
