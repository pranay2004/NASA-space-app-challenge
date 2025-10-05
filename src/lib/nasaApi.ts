import axios from 'axios';
import { APODResponse, NASAImageResponse, CelestialObject } from '@/types/celestial';

const NASA_API_KEY = (import.meta.env?.VITE_NASA_API_KEY as string) || 'DEMO_KEY'; // Vite env var or fallback
const NASA_BASE_URL = 'https://api.nasa.gov';
const NASA_IMAGES_URL = 'https://images-api.nasa.gov';

// Create axios instance with default config
const nasaApi = axios.create({
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Get Astronomy Picture of the Day
export const getAPOD = async (date?: string): Promise<APODResponse> => {
  try {
    const params = new URLSearchParams({
      api_key: NASA_API_KEY,
    });
    
    if (date) {
      params.append('date', date);
    }

    const response = await nasaApi.get(`${NASA_BASE_URL}/planetary/apod?${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching APOD:', error);
    throw new Error('Failed to fetch Astronomy Picture of the Day');
  }
};

// Search NASA images
export const searchNASAImages = async (query: string, limit: number = 10): Promise<NASAImageResponse> => {
  try {
    const params = new URLSearchParams({
      q: query,
      media_type: 'image',
      page_size: limit.toString(),
    });

    const response = await nasaApi.get(`${NASA_IMAGES_URL}/search?${params}`);
    return response.data;
  } catch (error) {
    console.error('Error searching NASA images:', error);
    throw new Error('Failed to search NASA images');
  }
};

// Mock celestial objects with real NASA data
export const getMockCelestialObjects = (): CelestialObject[] => {
  return [
    // Additional planets/moons added so Explorer displays more bodies
    {
      id: 'mercury',
      name: 'Mercury',
      type: 'planet',
      description: 'The smallest planet in our solar system and closest to the Sun.',
      image: 'https://images-assets.nasa.gov/image/PIA16853/PIA16853~thumb.jpg',
      distance: '0.39 AU from Sun',
      mass: '3.30 × 10^23 kg',
      radius: '2,440 km',
      temperature: '430°C day / -180°C night',
      composition: ['Rocky silicates', 'Iron core'],
      facts: ['No substantial atmosphere', 'Extreme temperature swings'],
      coordinates: { x: 5, y: 0, z: 0 }
    },
    {
      id: 'venus',
      name: 'Venus',
      type: 'planet',
      description: 'A rocky planet with a dense, toxic atmosphere and runaway greenhouse effect.',
      image: 'https://images-assets.nasa.gov/image/PIA00271/PIA00271~thumb.jpg',
      distance: '0.72 AU from Sun',
      mass: '4.87 × 10^24 kg',
      radius: '6,052 km',
      temperature: '462°C average',
      composition: ['Carbon dioxide', 'Nitrogen'],
      facts: ['Hottest planet in the solar system', 'Rotates retrograde'],
      coordinates: { x: 8, y: 0, z: -2 }
    },
    {
      id: 'earth',
      name: 'Earth',
      type: 'planet',
      description: 'The third planet from the Sun and the only known planet to harbor life.',
      image: 'https://images-assets.nasa.gov/image/PIA00342/PIA00342~thumb.jpg',
      distance: '0 AU from Sun',
      mass: '5.97 × 10²⁴ kg',
      radius: '6,371 km',
      temperature: '15°C average',
      composition: ['Nitrogen (78%)', 'Oxygen (21%)', 'Other gases (1%)'],
      discoveryDate: 'Known since ancient times',
      facts: [
        'Earth is the only planet known to support life',
        'About 71% of Earth\'s surface is covered by water',
        'Earth has one natural satellite: the Moon',
        'A day on Earth lasts 24 hours',
        'Earth\'s atmosphere protects us from harmful solar radiation'
      ],
      coordinates: { x: 0, y: 0, z: 0 }
    },
    {
      id: 'mars',
      name: 'Mars',
      type: 'planet',
      description: 'The fourth planet from the Sun, known as the Red Planet due to iron oxide on its surface.',
      image: 'https://images-assets.nasa.gov/image/PIA04413/PIA04413~thumb.jpg',
      distance: '1.52 AU from Sun',
      mass: '6.39 × 10²³ kg',
      radius: '3,390 km',
      temperature: '-80°C average',
      composition: ['Carbon dioxide (95%)', 'Nitrogen (3%)', 'Argon (2%)'],
      discoveryDate: 'Known since ancient times',
      facts: [
        'Mars has the largest volcano in the solar system: Olympus Mons',
        'A day on Mars lasts 24 hours and 37 minutes',
        'Mars has two small moons: Phobos and Deimos',
        'Evidence suggests Mars once had liquid water on its surface',
        'Mars experiences seasons similar to Earth due to its axial tilt'
      ],
      coordinates: { x: 15, y: 0, z: 5 }
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      type: 'planet',
      description: 'The largest planet in our solar system, a gas giant with a Great Red Spot storm.',
      image: 'https://images-assets.nasa.gov/image/PIA07782/PIA07782~thumb.jpg',
      distance: '5.20 AU from Sun',
      mass: '1.90 × 10²⁷ kg',
      radius: '69,911 km',
      temperature: '-110°C average',
      composition: ['Hydrogen (89%)', 'Helium (10%)', 'Other gases (1%)'],
      discoveryDate: 'Known since ancient times',
      facts: [
        'Jupiter has at least 79 known moons, including the four largest: Io, Europa, Ganymede, and Callisto',
        'The Great Red Spot is a storm larger than Earth that has raged for centuries',
        'Jupiter acts as a "cosmic vacuum cleaner" protecting inner planets from asteroids',
        'A day on Jupiter lasts only 10 hours despite its massive size',
        'Jupiter has a faint ring system discovered in 1979'
      ],
      coordinates: { x: -20, y: 8, z: -10 }
    },
    {
      id: 'saturn',
      name: 'Saturn',
      type: 'planet',
      description: 'Gas giant known for its prominent ring system.',
      image: 'https://images-assets.nasa.gov/image/PIA03017/PIA03017~thumb.jpg',
      distance: '9.58 AU from Sun',
      mass: '5.68 × 10^26 kg',
      radius: '58,232 km',
      temperature: '-178°C average',
      composition: ['Hydrogen', 'Helium'],
      facts: ['Extensive ring system', 'Many moons including Titan'],
      coordinates: { x: -60, y: 0, z: 30 }
    },
    {
      id: 'uranus',
      name: 'Uranus',
      type: 'planet',
      description: 'An ice giant with an extreme axial tilt, appearing aqua-colored.',
      image: 'https://images-assets.nasa.gov/image/PIA18182/PIA18182~thumb.jpg',
      distance: '19.2 AU from Sun',
      mass: '8.68 × 10^25 kg',
      radius: '25,362 km',
      temperature: '-224°C average',
      composition: ['Hydrogen', 'Helium', 'Methane'],
      facts: ['Rotates on its side', 'Has faint rings'],
      coordinates: { x: -120, y: 10, z: -40 }
    },
    {
      id: 'neptune',
      name: 'Neptune',
      type: 'planet',
      description: 'The most distant known major planet in the solar system, a deep blue ice giant.',
      image: 'https://images-assets.nasa.gov/image/PIA01492/PIA01492~thumb.jpg',
      distance: '30.05 AU from Sun',
      mass: '1.02 × 10^26 kg',
      radius: '24,622 km',
      temperature: '-214°C average',
      composition: ['Hydrogen', 'Helium', 'Water', 'Methane'],
      facts: ['Strong supersonic winds', 'Has 14 known moons'],
      coordinates: { x: -180, y: -30, z: 60 }
    },
    {
      id: 'pluto',
      name: 'Pluto',
      type: 'planet',
      description: 'A dwarf planet in the Kuiper belt with a complex surface and atmosphere.',
      image: 'https://images-assets.nasa.gov/image/PIA19911/PIA19911~thumb.jpg',
      distance: '39.5 AU from Sun',
      mass: '1.31 × 10^22 kg',
      radius: '1,188 km',
      temperature: '-229°C average',
      composition: ['Rock', 'Ice', 'Nitrogen'],
      facts: ['Visited by New Horizons in 2015', 'Has five known moons'],
      coordinates: { x: -220, y: 0, z: 120 }
    },
    {
      id: 'moon',
      name: 'Moon',
      type: 'moon',
      description: 'Earth\'s only natural satellite and the fifth-largest moon in the solar system.',
      image: 'https://images-assets.nasa.gov/image/PIA01256/PIA01256~thumb.jpg',
      distance: '0.00257 AU from Earth',
      mass: '7.35 × 10^22 kg',
      radius: '1,737 km',
      temperature: '-20°C day / -173°C night',
      composition: ['Rock', 'Regolith'],
      facts: ['Has been visited by humans', 'Causes tides on Earth'],
      coordinates: { x: 0.5, y: 0, z: 0 }
    },
    {
      id: 'ganymede',
      name: 'Ganymede',
      type: 'moon',
      description: 'Largest moon in the solar system, orbiting Jupiter.',
      image: 'https://images-assets.nasa.gov/image/PIA02210/PIA02210~thumb.jpg',
      distance: '5.2 AU from Sun (Jupiter system)',
      mass: '1.48 × 10^23 kg',
      radius: '2,634 km',
      temperature: '-160°C average',
      composition: ['Rock', 'Ice'],
      facts: ['Largest moon in the solar system', 'Has its own magnetic field'],
      coordinates: { x: -22, y: 8, z: -11 }
    },
    {
      id: 'europa',
      name: 'Europa',
      type: 'moon',
      description: 'Icy moon of Jupiter that may harbor a subsurface ocean.',
      image: 'https://images-assets.nasa.gov/image/PIA19048/PIA19048~thumb.jpg',
      distance: '5.2 AU from Sun (Jupiter system)',
      mass: '4.80 × 10^22 kg',
      radius: '1,560 km',
      temperature: '-160°C average',
      composition: ['Ice', 'Rock'],
      facts: ['Potential subsurface ocean', 'Interesting for astrobiology'],
      coordinates: { x: -21, y: 7, z: -9 }
    },
    {
      id: 'sun',
      name: 'The Sun',
      type: 'star',
      description: 'The star at the center of our solar system, providing light and energy to all planets.',
      image: 'https://images-assets.nasa.gov/image/PIA03149/PIA03149~thumb.jpg',
      distance: '0 AU (center of system)',
      mass: '1.99 × 10³⁰ kg',
      radius: '696,340 km',
      temperature: '5,778 K surface',
      composition: ['Hydrogen (73%)', 'Helium (25%)', 'Other elements (2%)'],
      discoveryDate: 'Known since ancient times',
      facts: [
        'The Sun contains 99.86% of the mass in the solar system',
        'Every second, the Sun converts 600 million tons of hydrogen into helium',
        'Light from the Sun takes about 8 minutes to reach Earth',
        'The Sun\'s core temperature reaches 15 million degrees Celsius',
        'The Sun is about 4.6 billion years old and is middle-aged for a star'
      ],
      coordinates: { x: -50, y: 0, z: 0 }
    },
    {
      id: 'andromeda',
      name: 'Andromeda Galaxy',
      type: 'galaxy',
      description: 'The nearest major galaxy to the Milky Way, containing over one trillion stars.',
      image: 'https://images-assets.nasa.gov/image/PIA17563/PIA17563~thumb.jpg',
      distance: '2.5 million light-years',
      mass: '1.5 × 10¹² solar masses',
      radius: '110,000 light-years',
      temperature: 'Variable',
      composition: ['Stars', 'Gas', 'Dust', 'Dark matter'],
      discoveryDate: '964 AD by Abd al-Rahman al-Sufi',
      facts: [
        'Andromeda is approaching the Milky Way at 250,000 mph',
        'It will collide with our galaxy in about 4.5 billion years',
        'Contains approximately one trillion stars',
        'Also known as Messier 31 or M31',
        'Visible to the naked eye from Earth on clear, dark nights'
      ],
      coordinates: { x: 100, y: 50, z: 200 }
    },
    {
      id: 'sagittarius-a',
      name: 'Sagittarius A*',
      type: 'blackhole',
      description: 'The supermassive black hole at the center of our Milky Way galaxy.',
      image: 'https://images-assets.nasa.gov/image/PIA25440/PIA25440~thumb.jpg',
      distance: '26,000 light-years from Earth',
      mass: '4.1 million solar masses',
      radius: '12 million km (event horizon)',
      temperature: 'Near absolute zero',
      composition: ['Collapsed matter', 'Spacetime distortion'],
      discoveryDate: '1974 (radio source), 2020 (direct image)',
      facts: [
        'First black hole to be directly imaged by the Event Horizon Telescope',
        'Nothing can escape once it crosses the event horizon',
        'Causes stars to orbit at incredible speeds nearby',
        'Creates gravitational lensing effects',
        'Plays a crucial role in galaxy formation and evolution'
      ],
      coordinates: { x: 0, y: 0, z: -100 }
    }
  ];
};

// Get celestial objects with optional filtering
export const getCelestialObjects = async (filters?: { type?: string; query?: string }): Promise<CelestialObject[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let objects = getMockCelestialObjects();
  
  if (filters?.type) {
    objects = objects.filter(obj => obj.type === filters.type);
  }
  
  if (filters?.query) {
    const query = filters.query.toLowerCase();
    objects = objects.filter(obj => 
      obj.name.toLowerCase().includes(query) ||
      obj.description.toLowerCase().includes(query)
    );
  }
  
  return objects;
};

// Get single celestial object by ID
export const getCelestialObjectById = async (id: string): Promise<CelestialObject | null> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const objects = getMockCelestialObjects();
  return objects.find(obj => obj.id === id) || null;
};