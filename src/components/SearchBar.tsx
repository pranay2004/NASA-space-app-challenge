import React, { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SearchFilters, CelestialObject } from '@/types/celestial';

interface SearchBarProps {
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
}

export default function SearchBar({ onSearch, loading = false }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    const filters: SearchFilters = {
      query: query.trim() || undefined,
      type: (type as CelestialObject['type']) || undefined,
    };
    onSearch(filters);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearFilters = () => {
    setQuery('');
    setType('');
    onSearch({});
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Main search bar */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search for planets, stars, galaxies, black holes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="pl-10 pr-4 py-3 text-lg"
            disabled={loading}
          />
        </div>
        <Button 
          onClick={handleSearch} 
          disabled={loading}
          size="lg"
          className="px-6"
        >
          {loading ? 'Searching...' : 'Search'}
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => setShowFilters(!showFilters)}
          className="px-4"
        >
          <Filter className="h-4 w-4" />
        </Button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-card border rounded-lg p-4 space-y-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium mb-2 block">Object Type</label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger>
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All types</SelectItem>
                  <SelectItem value="planet">Planets</SelectItem>
                  <SelectItem value="star">Stars</SelectItem>
                  <SelectItem value="galaxy">Galaxies</SelectItem>
                  <SelectItem value="blackhole">Black Holes</SelectItem>
                  <SelectItem value="moon">Moons</SelectItem>
                  <SelectItem value="asteroid">Asteroids</SelectItem>
                  <SelectItem value="nebula">Nebulae</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={handleSearch} disabled={loading}>
                Apply Filters
              </Button>
              <Button variant="outline" onClick={clearFilters}>
                Clear All
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Quick category buttons */}
      <div className="flex flex-wrap gap-2 justify-center">
        {[
          { type: 'planet', label: 'Planets', icon: '🪐' },
          { type: 'star', label: 'Stars', icon: '⭐' },
          { type: 'galaxy', label: 'Galaxies', icon: '🌌' },
          { type: 'blackhole', label: 'Black Holes', icon: '🕳️' },
        ].map((category) => (
          <Button
            key={category.type}
            variant={type === category.type ? 'default' : 'outline'}
            size="sm"
            onClick={() => {
              setType(category.type);
              onSearch({ type: category.type as CelestialObject['type'] });
            }}
            className="gap-2"
          >
            <span>{category.icon}</span>
            {category.label}
          </Button>
        ))}
      </div>
    </div>
  );
}