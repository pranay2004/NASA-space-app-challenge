import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Pause, Play, RefreshCw, Telescope, Tags, Star } from 'lucide-react';

import UniverseViewer from '@/components/UniverseViewer';
import FocusDisplay from '@/components/FocusDisplay'; // Import the new component
import { getMockCelestialObjects } from '@/lib/nasaApi';
import { CelestialObject } from '@/types/celestial';
import { SOLAR_SYSTEM } from '@/lib/solarData';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useUniverseStore } from '@/hooks/useUniverseStore';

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

export default function Dashboard() {
  const navigate = useNavigate();
  const [objects] = useState<CelestialObject[]>(() => getMockCelestialObjects());
  const [selectedObject, setSelectedObject] = useState<CelestialObject | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const { isPlaying, toggleIsPlaying, showLabels, toggleLabels } = useUniverseStore();

  const handleReset = () => {
    setResetKey((prevKey) => prevKey + 1);
    setSelectedObject(null); // This will hide the FocusDisplay
  };
  
  const handlePlanetSelect = (id: string) => {
    const obj = objects.find(o => o.id === id);
    setSelectedObject(obj || null);
  };
  
  const planets = SOLAR_SYSTEM.filter(body => body.type === 'planet' || (body.type === 'star' && body.id === 'sun'));

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Telescope className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold tracking-tighter">UNIVERSE</h1>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu>
            {/* --- Main Controls --- */}
            <SidebarMenuItem>
              <SidebarMenuButton onClick={() => navigate('/')} className="glow-on-hover">
                <Home />
                <span>Home</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem>
              <SidebarMenuButton onClick={toggleIsPlaying}>
                {isPlaying ? <Pause /> : <Play />}
                <span>{isPlaying ? 'Pause Simulation' : 'Play Simulation'}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleReset}>
                <RefreshCw />
                <span>Reset View</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            
            <SidebarMenuItem className="p-2">
              <div className="flex items-center justify-between w-full">
                <Label htmlFor="show-labels" className="flex items-center gap-2 text-sm font-medium text-sidebar-foreground/80 cursor-pointer">
                  <Tags className="h-4 w-4" />
                  <span>Show Labels</span>
                </Label>
                <Switch 
                  id="show-labels" 
                  checked={showLabels}
                  onCheckedChange={toggleLabels}
                />
              </div>
            </SidebarMenuItem>

            <SidebarSeparator />

            {/* --- Planet Navigation --- */}
            <SidebarGroup>
              <SidebarGroupLabel className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <span>Celestial Bodies</span>
              </SidebarGroupLabel>
              {planets.map((planet) => (
                 <SidebarMenuItem key={planet.id}>
                    <SidebarMenuButton
                      onClick={() => handlePlanetSelect(planet.id)}
                      isActive={selectedObject?.id === planet.id}
                      tooltip={planet.name}
                    >
                      <span className="w-4 text-center">{getPlanetEmoji(planet.id)}</span>
                      <span>{planet.name}</span>
                    </SidebarMenuButton>
                 </SidebarMenuItem>
              ))}
            </SidebarGroup>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      
      <main className="h-screen w-full relative">
        <div className="absolute top-4 left-4 z-50 md:hidden">
            <SidebarTrigger />
        </div>
        
        {/* The FocusDisplay component is rendered here */}
        <FocusDisplay key={selectedObject?.id} object={selectedObject} />

        <UniverseViewer
          key={resetKey}
          objects={objects}
          selectedObject={selectedObject}
          onObjectSelect={setSelectedObject}
        />
      </main>
    </SidebarProvider>
  );
}