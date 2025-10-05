export interface CelestialObject {
  id: string;
  name: string;
  type: 'planet' | 'star' | 'galaxy' | 'blackhole' | 'moon' | 'asteroid' | 'nebula';
  description: string;
  image: string;
  distance?: string;
  mass?: string;
  radius?: string;
  temperature?: string;
  composition?: string[];
  discoveryDate?: string;
  facts: string[];
  coordinates: {
    x: number;
    y: number;
    z: number;
  };
}

export interface NASAImageResponse {
  collection: {
    items: Array<{
      data: Array<{
        title: string;
        description: string;
        date_created: string;
        keywords?: string[];
      }>;
      links?: Array<{
        href: string;
        rel: string;
      }>;
    }>;
  };
}

export interface APODResponse {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  date: string;
  media_type: string;
  copyright?: string;
}

export interface ExplorationMode {
  id: 'desktop' | 'ar' | 'vr';
  name: string;
  description: string;
  icon: string;
  available: boolean;
}

export interface SearchFilters {
  type?: CelestialObject['type'];
  distance?: 'near' | 'far' | 'very_far';
  size?: 'small' | 'medium' | 'large';
  query?: string;
}