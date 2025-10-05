import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Eye, Info, Star } from 'lucide-react';
import { CelestialObject } from '@/types/celestial';

interface ObjectCardProps {
  object: CelestialObject;
  onViewDetails: (id: string) => void;
  onView3D?: (id: string) => void;
  index?: number;
}

const typeColors = {
  planet: 'bg-blue-500',
  star: 'bg-yellow-500',
  galaxy: 'bg-purple-500',
  blackhole: 'bg-gray-900',
  moon: 'bg-gray-400',
  asteroid: 'bg-orange-500',
  nebula: 'bg-pink-500',
};

const typeEmojis = {
  planet: '🪐',
  star: '⭐',
  galaxy: '🌌',
  blackhole: '🕳️',
  moon: '🌙',
  asteroid: '☄️',
  nebula: '🌟',
};

export default function ObjectCard({ object, onViewDetails, onView3D, index }: ObjectCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
      <div className="relative overflow-hidden rounded-t-lg">
        <img
          src={object.image}
          alt={object.name}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            // Fallback to a placeholder if image fails to load
            e.currentTarget.src = `https://via.placeholder.com/400x300/1a1a1a/ffffff?text=${object.name}`;
          }}
        />
        {typeof index === 'number' && (
          <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">{index}.</div>
        )}
        <div className="absolute top-2 left-2">
          <Badge 
            className={`${typeColors[object.type]} text-white border-0`}
          >
            <span className="mr-1">{typeEmojis[object.type]}</span>
            {object.type.charAt(0).toUpperCase() + object.type.slice(1)}
          </Badge>
        </div>
        {object.distance && (
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-black/50 text-white border-0">
              {object.distance}
            </Badge>
          </div>
        )}
      </div>

      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <span className="text-xl font-bold">{object.name}</span>
          <Star className="h-5 w-5 text-muted-foreground hover:text-yellow-500 cursor-pointer" />
        </CardTitle>
        <CardDescription className="text-sm line-clamp-2">
          {object.description}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Key facts */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            {object.mass && (
              <div>
                <span className="font-medium text-muted-foreground">Mass:</span>
                <div className="text-xs">{object.mass}</div>
              </div>
            )}
            {object.radius && (
              <div>
                <span className="font-medium text-muted-foreground">Radius:</span>
                <div className="text-xs">{object.radius}</div>
              </div>
            )}
          </div>

          {/* Quick fact */}
          {object.facts.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-2">
              <p className="text-xs text-muted-foreground italic">
                💡 {object.facts[0]}
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              onClick={() => onViewDetails(object.id)}
              className="flex-1 gap-2"
            >
              <Info className="h-4 w-4" />
              Details
            </Button>
            {onView3D && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onView3D(object.id)}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                3D View
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}