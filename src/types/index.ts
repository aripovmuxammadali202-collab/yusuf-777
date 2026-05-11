export type ResourceType = 'gold' | 'energy' | 'happiness' | 'population';

export interface Resources {
  gold: number;
  energy: number;
  happiness: number;
  population: number;
}

export type BuildingType = 'village_house' | 'modern_block' | 'garden' | 'solar_panel' | 'factory';

export interface Building {
  id: string;
  type: BuildingType;
  x: number;
  y: number;
  level: number;
}

export interface Task {
  id: string;
  description: string;
  target: number;
  current: number;
  rewardGold: number;
  completed: boolean;
}

export const BUILDING_STATS: Record<BuildingType, { 
  name: string; 
  cost: number; 
  energyCost: number; 
  populationAdd: number; 
  happinessAdd: number; 
  goldGen: number; 
  description: string;
  color: string;
}> = {
  village_house: {
    name: 'Village House',
    cost: 50,
    energyCost: 10,
    populationAdd: 5,
    happinessAdd: 2,
    goldGen: 2,
    description: 'A cozy traditional home for your villagers.',
    color: '#D4A373'
  },
  modern_block: {
    name: 'Modern Block',
    cost: 200,
    energyCost: 30,
    populationAdd: 20,
    happinessAdd: 5,
    goldGen: 10,
    description: 'A futuristic residential unit.',
    color: '#A2D2FF'
  },
  garden: {
    name: 'Floating Garden',
    cost: 100,
    energyCost: 15,
    populationAdd: 0,
    happinessAdd: 15,
    goldGen: 0,
    description: 'A beautiful park that makes everyone happy.',
    color: '#CCD5AE'
  },
  solar_panel: {
    name: 'Solar Hub',
    cost: 150,
    energyCost: 0,
    populationAdd: 0,
    happinessAdd: -2,
    goldGen: 5,
    description: 'Produces energy from the void.',
    color: '#FFEA00'
  },
  factory: {
    name: 'Abstract Forge',
    cost: 300,
    energyCost: 50,
    populationAdd: 0,
    happinessAdd: -10,
    goldGen: 40,
    description: 'Highly efficient, but citizens dislike the noise.',
    color: '#6D6875'
  }
};
