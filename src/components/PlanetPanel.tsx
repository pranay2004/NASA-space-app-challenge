import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Info, Scale, Thermometer } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

import { SOLAR_SYSTEM } from '@/lib/solarData';
import PlanetPreview from './PlanetPreview'; // Import the new component

interface PlanetPanelProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

export default function PlanetPanel({ open, onOpenChange, selectedId }: PlanetPanelProps) {
  const selected = SOLAR_SYSTEM.find((s) => s.id === selectedId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[90vw] h-[90vh] bg-gray-900/50 backdrop-blur-xl border-blue-500/30 text-white p-0">
        {!selected ? (
          <div className="flex items-center justify-center h-full">Select a celestial object to view details.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 h-full">
            {/* Left Side: Use the new PlanetPreview component */}
            <div className="h-full w-full rounded-l-lg bg-black/20">
              <PlanetPreview planet={selected} />
            </div>

            {/* Right Side: Information */}
            <div className="p-6 overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-4xl font-bold tracking-wider text-cyan-300 flex items-center gap-4">
                   {selected.name}
                   <Badge variant="outline" className="text-cyan-300 border-cyan-400/50">{selected.type.replace('_', ' ')}</Badge>
                </DialogTitle>
              </DialogHeader>
              
              <Separator className="my-4 bg-blue-400/30" />

              {/* Key Stats */}
              <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                      <Scale className="h-6 w-6 text-cyan-400"/>
                      <div>
                          <div className="font-semibold">Mass</div>
                          <div className="text-sm text-gray-300">{selected.mass || 'N/A'}</div>
                      </div>
                  </div>
                  <div className="flex items-center gap-3">
                      <Thermometer className="h-6 w-6 text-cyan-400"/>
                      <div>
                          <div className="font-semibold">Temperature</div>
                          <div className="text-sm text-gray-300">{selected.temperature || 'N/A'}</div>
                      </div>
                  </div>
              </div>
              
              {/* Composition Chart */}
              {selected.composition && selected.composition.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-xl font-semibold mb-2 text-cyan-300">Atmosphere Composition</h3>
                  <div style={{ width: '100%', height: 200 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={selected.composition} dataKey="percentage" nameKey="gas" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                          {selected.composition.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{background: '#111827', border: '1px solid #38bdf8'}} itemStyle={{color: '#e5e7eb'}}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
              
              {/* Fun Facts */}
              <div className="mt-6">
                  <h3 className="text-xl font-semibold mb-3 text-cyan-300">Did you know?</h3>
                  <div className="space-y-3">
                      {selected.facts.map((fact, index) => (
                          <div key={index} className="flex gap-3 items-start p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                              <Info className="h-5 w-5 mt-0.5 text-cyan-400 shrink-0" />
                              <p className="text-gray-300 text-sm">{fact}</p>
                          </div>
                      ))}
                  </div>
              </div>

            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}