import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { CelestialObject } from '@/types/celestial';

interface FocusDisplayProps {
  object: CelestialObject | null;
}

// Helper to get an emoji for each celestial body
const getPlanetEmoji = (id: string) => {
  const emojiMap: Record<string, string> = {
    sun: '☀️',
    mercury: '🪐',
    venus: '🪐',
    earth: '🌍',
    mars: '🪐',
    jupiter: '🪐',
    saturn: '🪐',
    uranus: '🪐',
    neptune: '🪐',
  };
  return emojiMap[id] || '⭐';
};

export default function FocusDisplay({ object }: FocusDisplayProps) {
  // The component uses a key on its parent to re-trigger the animation on change
  if (!object) {
    return null;
  }

  return (
    <div className="absolute top-4 right-4 z-50 w-72 md:w-80">
      <Card className="bg-gray-900/50 backdrop-blur-xl border-blue-500/30 text-white animate-in fade-in-0 slide-in-from-right-10 duration-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-xl text-cyan-300">
            <span className="text-2xl">{getPlanetEmoji(object.id)}</span>
            {object.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <p className="font-semibold text-cyan-400/80">Mass</p>
            <p className="text-gray-300">{object.mass || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-cyan-400/80">Radius</p>
            <p className="text-gray-300">{object.radius || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-cyan-400/80">Temperature</p>
            <p className="text-gray-300">{object.temperature || 'N/A'}</p>
          </div>
          <div>
            <p className="font-semibold text-cyan-400/80">Distance</p>
            <p className="text-gray-300">{object.distance || 'N/A'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}