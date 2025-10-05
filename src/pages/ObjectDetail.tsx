import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Eye, Share2, Star, MapPin, Thermometer, Scale, Calendar } from 'lucide-react';
import { CelestialObject } from '@/types/celestial';
import { getCelestialObjectById } from '@/lib/nasaApi';

export default function ObjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [object, setObject] = useState<CelestialObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (id) {
      loadObject(id);
    }
  }, [id]);

  const loadObject = async (objectId: string) => {
    try {
      setLoading(true);
      const data = await getCelestialObjectById(objectId);
      setObject(data);
    } catch (error) {
      console.error('Error loading object:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-8 text-center">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading celestial object...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!object) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🔭</div>
            <h2 className="text-xl font-semibold mb-2">Object Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The celestial object you're looking for doesn't exist.
            </p>
            <Button onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const typeEmojis = {
    planet: '🪐',
    star: '⭐',
    galaxy: '🌌',
    blackhole: '🕳️',
    moon: '🌙',
    asteroid: '☄️',
    nebula: '🌟',
  };

  const typeColors = {
    planet: 'bg-blue-500',
    star: 'bg-yellow-500',
    galaxy: 'bg-purple-500',
    blackhole: 'bg-gray-900',
    moon: 'bg-gray-400',
    asteroid: 'bg-orange-500',
    nebula: 'bg-pink-500',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b bg-background/80 backdrop-blur sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="text-3xl">{typeEmojis[object.type]}</div>
                <div>
                  <h1 className="text-2xl font-bold">{object.name}</h1>
                  <div className="flex items-center gap-2">
                    <Badge className={`${typeColors[object.type]} text-white border-0`}>
                      {object.type.charAt(0).toUpperCase() + object.type.slice(1)}
                    </Badge>
                    {object.distance && (
                      <Badge variant="outline">{object.distance}</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Star className="h-4 w-4 mr-2" />
                Favorite
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button size="sm">
                <Eye className="h-4 w-4 mr-2" />
                3D View
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Image */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                <img
                  src={object.image}
                  alt={object.name}
                  className="w-full h-96 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = `https://via.placeholder.com/800x400/1a1a1a/ffffff?text=${object.name}`;
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Quick Facts */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Facts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {object.mass && (
                  <div className="flex items-center gap-3">
                    <Scale className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Mass</div>
                      <div className="text-sm text-muted-foreground">{object.mass}</div>
                    </div>
                  </div>
                )}
                
                {object.radius && (
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Radius</div>
                      <div className="text-sm text-muted-foreground">{object.radius}</div>
                    </div>
                  </div>
                )}

                {object.temperature && (
                  <div className="flex items-center gap-3">
                    <Thermometer className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Temperature</div>
                      <div className="text-sm text-muted-foreground">{object.temperature}</div>
                    </div>
                  </div>
                )}

                {object.discoveryDate && (
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="font-medium">Discovery</div>
                      <div className="text-sm text-muted-foreground">{object.discoveryDate}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Information */}
        <div className="mt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="composition">Composition</TabsTrigger>
              <TabsTrigger value="facts">Fun Facts</TabsTrigger>
              <TabsTrigger value="related">Related</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>About {object.name}</CardTitle>
                  <CardDescription>
                    Detailed information about this {object.type}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-lg leading-relaxed">{object.description}</p>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Physical Properties</h4>
                      <div className="space-y-2 text-sm">
                        {object.mass && <div><strong>Mass:</strong> {object.mass}</div>}
                        {object.radius && <div><strong>Radius:</strong> {object.radius}</div>}
                        {object.temperature && <div><strong>Temperature:</strong> {object.temperature}</div>}
                        {object.distance && <div><strong>Distance:</strong> {object.distance}</div>}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-2">Discovery Information</h4>
                      <div className="space-y-2 text-sm">
                        {object.discoveryDate && <div><strong>Discovered:</strong> {object.discoveryDate}</div>}
                        <div><strong>Type:</strong> {object.type.charAt(0).toUpperCase() + object.type.slice(1)}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="composition" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Composition</CardTitle>
                  <CardDescription>
                    What {object.name} is made of
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {object.composition && object.composition.length > 0 ? (
                    <div className="space-y-3">
                      {object.composition.map((component, index) => (
                        <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                          <div className="w-3 h-3 bg-primary rounded-full"></div>
                          <span>{component}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      Composition data not available for this {object.type}.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="facts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Fascinating Facts</CardTitle>
                  <CardDescription>
                    Interesting things about {object.name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {object.facts.map((fact, index) => (
                      <div key={index} className="flex gap-3 p-4 bg-muted/30 rounded-lg">
                        <div className="text-2xl">💡</div>
                        <p className="leading-relaxed">{fact}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="related" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Related Objects</CardTitle>
                  <CardDescription>
                    Other celestial objects you might find interesting
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">🔭</div>
                    <p className="text-muted-foreground">
                      Related objects feature coming soon! We're working on connecting 
                      celestial objects based on their relationships and properties.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}