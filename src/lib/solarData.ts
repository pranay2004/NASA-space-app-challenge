// This file defines the data structure and provides all celestial body information.
export interface PlanetData {
  id: string;
  name: string;
  type: 'star' | 'planet' | 'moon' | 'dwarf_planet' | 'blackhole' | 'galaxy' | 'nebula';
  parentId?: string;
  radiusKm: number;
  distanceFromSunKm?: number;
  distanceFromParentKm?: number;
  orbitalPeriodDays?: number;
  rotationPeriodHours?: number;
  texture?: { color?: string; normal?: string; clouds?: string; rings?: string; };
  fallbackColor: number | string;
  emissive?: number;
  hasRing?: boolean;
  mass?: string;
  temperature?: string;
  composition?: { gas: string; percentage: number }[];
  facts: string[];
}

export const AU_KM = 149597870.7;

export function scaleDistanceKmToScene(km: number, scale = 0.000005) { return km * scale; }
export function scaleRadiusKmToScene(km: number, scale = 0.0005) { return Math.max(0.5, km * scale); }

export const SOLAR_SYSTEM: PlanetData[] = [
  { id: 'sun', name: 'Sun', type: 'star', radiusKm: 696340, distanceFromSunKm: 0, rotationPeriodHours: 609.12, texture: { color: '/textures/planets/sun.jpg' }, fallbackColor: 0xff6b3a, emissive: 0xffcc00, mass: '1.989 × 10^30 kg', temperature: '5,505 °C (Surface)', composition: [{ gas: 'Hydrogen', percentage: 73 }, { gas: 'Helium', percentage: 25 }, { gas: 'Other', percentage: 2 }], facts: ['The Sun accounts for 99.86% of the mass in the solar system.', 'It generates energy through nuclear fusion.'], },
  { id: 'mercury', name: 'Mercury', type: 'planet', radiusKm: 2439.7, distanceFromSunKm: 57910000, orbitalPeriodDays: 88, rotationPeriodHours: 1407.6, texture: { color: '/textures/planets/mercury.jpg' }, fallbackColor: 0x9f9f9f, mass: '3.30 × 10^23 kg', temperature: '430°C (Day) / -180°C (Night)', composition: [{ gas: 'Oxygen', percentage: 42 }, { gas: 'Sodium', percentage: 29 }, { gas: 'Hydrogen', percentage: 22 }], facts: ['Mercury is the smallest planet and has extreme temperature swings.'] },
  { id: 'venus', name: 'Venus', type: 'planet', radiusKm: 6051.8, distanceFromSunKm: 108200000, orbitalPeriodDays: 224.7, rotationPeriodHours: -5832.5, texture: { color: '/textures/planets/venus.jpg' }, fallbackColor: 0xd2a672, mass: '4.87 × 10^24 kg', temperature: '462 °C (Average)', composition: [{ gas: 'CO₂', percentage: 96.5 }, { gas: 'Nitrogen', percentage: 3.5 }], facts: ['A day on Venus is longer than its year and it rotates backwards.'] },
  { id: 'earth', name: 'Earth', type: 'planet', radiusKm: 6371, distanceFromSunKm: 149600000, orbitalPeriodDays: 365.2, rotationPeriodHours: 24, texture: { color: '/textures/planets/earth.jpg', normal: '/textures/planets/earth_normal.jpg', clouds: '/textures/planets/earth_clouds.png' }, fallbackColor: 0x3d6d9a, mass: '5.97 × 10^24 kg', temperature: '15 °C (Average)', composition: [{ gas: 'Nitrogen', percentage: 78 }, { gas: 'Oxygen', percentage: 21 }, { gas: 'Argon', percentage: 1 }], facts: ['Earth is the only known planet to harbor life.', '71% of its surface is covered by water.'] },
  { id: 'mars', name: 'Mars', type: 'planet', radiusKm: 3389.5, distanceFromSunKm: 227900000, orbitalPeriodDays: 687, rotationPeriodHours: 24.6, texture: { color: '/textures/planets/mars.jpg' }, fallbackColor: 0xc1440e, mass: '6.39 × 10^23 kg', temperature: '-65 °C (Average)', composition: [{ gas: 'CO₂', percentage: 95 }, { gas: 'Nitrogen', percentage: 3 }, { gas: 'Argon', percentage: 2 }], facts: ['Mars has the largest volcano in the solar system, Olympus Mons.'] },
  { id: 'jupiter', name: 'Jupiter', type: 'planet', radiusKm: 69911, distanceFromSunKm: 778500000, orbitalPeriodDays: 4333, rotationPeriodHours: 9.9, texture: { color: '/textures/planets/jupiter.jpg' }, fallbackColor: 0xbcaea0, mass: '1.90 × 10^27 kg', temperature: '-110 °C (Average)', composition: [{ gas: 'Hydrogen', percentage: 90 }, { gas: 'Helium', percentage: 10 }], facts: ['Jupiter is so massive it could contain all other planets combined.'] },
  { id: 'saturn', name: 'Saturn', type: 'planet', radiusKm: 58232, distanceFromSunKm: 1433000000, orbitalPeriodDays: 10759, rotationPeriodHours: 10.7, texture: { color: '/textures/planets/saturn.jpg', rings: '/textures/planets/saturn_ring.png' }, fallbackColor: 0xe3d9b1, hasRing: true, mass: '5.68 × 10^26 kg', temperature: '-140 °C (Average)', composition: [{ gas: 'Hydrogen', percentage: 96 }, { gas: 'Helium', percentage: 3 }], facts: ["Saturn's rings are made mostly of ice particles.", 'It is the least dense planet; it would float in water.'] },
  { id: 'moon', name: 'Moon', type: 'moon', parentId: 'earth', radiusKm: 1737.1, distanceFromParentKm: 384400, orbitalPeriodDays: 27.3, rotationPeriodHours: 655.7, texture: { color: '/textures/planets/moon.jpg' }, fallbackColor: 0x888888, mass: '7.34 × 10^22 kg', temperature: '-20 °C (Average)', composition: [], facts: ["The Moon is Earth's only natural satellite and causes tides on Earth."] },
  { id: 'phobos', name: 'Phobos', type: 'moon', parentId: 'mars', radiusKm: 11.2, distanceFromParentKm: 9378, orbitalPeriodDays: 0.3, rotationPeriodHours: 7.6, fallbackColor: 0x5a4d47, facts: ['Phobos orbits Mars faster than Mars rotates and will eventually be destroyed by its gravity.'] },
  { id: 'deimos', name: 'Deimos', type: 'moon', parentId: 'mars', radiusKm: 6.2, distanceFromParentKm: 23460, orbitalPeriodDays: 1.26, rotationPeriodHours: 30.3, fallbackColor: 0x786a63, facts: ['Deimos is one of the smallest known moons in the Solar System.'] },

  // --- Deep Space Objects ---
  { id: 'sagittarius-a', name: 'Sagittarius A*', type: 'blackhole', radiusKm: 12000000, distanceFromSunKm: 2.459e17, fallbackColor: 0x000000, mass: '4.31 million solar masses', temperature: 'Near absolute zero', composition: [], facts: ['This is the supermassive black hole at the center of our Milky Way galaxy.', 'It was first imaged by the Event Horizon Telescope collaboration in 2022.'] },
  { id: 'andromeda', name: 'Andromeda', type: 'galaxy', radiusKm: 1.04e18, fallbackColor: 0x8c97ff, texture: { color: '/textures/planets/andromeda.jpg' }, mass: '1.5 trillion solar masses', facts: ['The closest major galaxy to the Milky Way.', 'It is on a collision course with our galaxy, expected in 4.5 billion years.'] },
  { id: 'orion-nebula', name: 'Orion Nebula', type: 'nebula', radiusKm: 1.135e14, fallbackColor: 0xff8cff, texture: { color: '/textures/planets/orion.jpg' }, mass: '2,000 solar masses', facts: ['A stellar nursery where new stars are being born.', 'Visible to the naked eye as a fuzzy patch in Orion\'s sword.'] },
];