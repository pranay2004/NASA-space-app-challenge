import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Monitor, Smartphone, Headphones, ArrowRight, Telescope, Globe, Zap, Shield } from 'lucide-react';
import { ExplorationMode } from '@/types/celestial';

export default function Index() {
  const navigate = useNavigate();
  const [selectedMode, setSelectedMode] = useState<string>('');

  const modes: ExplorationMode[] = [
    {
      id: 'desktop',
      name: 'Desktop Explorer',
      description: 'Explore the universe with full desktop experience featuring interactive 3D visualizations and comprehensive data.',
      icon: 'Monitor',
      available: true,
    },
    {
      id: 'ar',
      name: 'Augmented Reality',
      description: 'Bring celestial objects into your real environment using your device camera and AR technology.',
      icon: 'Smartphone',
      available: false, // Will be implemented in future versions
    },
    {
      id: 'vr',
      name: 'Virtual Reality',
      description: 'Immerse yourself completely in a virtual universe with VR headsets for the ultimate space exploration.',
      icon: 'Headphones',
      available: false, // Will be implemented in future versions
    },
  ];

  const features = [
    {
      icon: <Telescope className="h-6 w-6" />,
      title: 'NASA Data Integration',
      description: 'Real astronomical data from NASA APIs including APOD, planetary information, and space imagery.',
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: '3D Universe Simulation',
      description: 'Interactive 3D visualization of celestial objects with accurate positioning and movement.',
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: 'Real-time Updates',
      description: 'Live data synchronization with NASA databases for the most current astronomical information.',
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: 'Educational Content',
      description: 'Comprehensive learning materials and fascinating facts about planets, stars, and galaxies.',
    },
  ];

  const handleModeSelect = (modeId: string) => {
    if (modeId === 'desktop') {
      navigate('/dashboard');
    } else {
      setSelectedMode(modeId);
      // Show coming soon message for AR/VR modes
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Monitor':
        return <Monitor className="h-8 w-8" />;
      case 'Smartphone':
        return <Smartphone className="h-8 w-8" />;
      case 'Headphones':
        return <Headphones className="h-8 w-8" />;
      default:
        return <Monitor className="h-8 w-8" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Animated stars background */}
        <div className="absolute inset-0">
          {Array.from({ length: 100 }).map((_, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full opacity-70 animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 3 + 1}px`,
                height: `${Math.random() * 3 + 1}px`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${Math.random() * 3 + 2}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 container mx-auto px-4 py-20 text-center">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="px-4 py-2 text-sm">
                🚀 Powered by NASA APIs
              </Badge>
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Universe Explorer
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                Embark on an incredible journey through space and time. Explore planets, stars, galaxies, 
                and black holes with real NASA data in stunning 3D environments.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => handleModeSelect('desktop')}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3"
              >
                Start Exploring
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              {/* <Button
                size="lg"
                variant="outline"
                className="border-gray-400 text-gray-300 hover:bg-gray-800 text-lg px-8 py-3"
              >
                Watch Demo
              </Button> */}
            </div>
          </div>
        </div>
      </div>

      {/* Mode Selection */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Experience</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Select how you want to explore the universe. Each mode offers unique ways to discover and learn about celestial objects.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {modes.map((mode) => (
            <Card
              key={mode.id}
              className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 ${
                mode.available
                  ? 'hover:shadow-2xl hover:shadow-blue-500/20 bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700'
                  : 'opacity-75 bg-gradient-to-br from-gray-900 to-gray-800 border-gray-600'
              }`}
              onClick={() => mode.available && handleModeSelect(mode.id)}
            >
              {!mode.available && (
                <div className="absolute top-4 right-4 z-10">
                  <Badge variant="secondary" className="bg-yellow-600 text-white">
                    Coming Soon
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full w-fit">
                  {getIcon(mode.icon)}
                </div>
                <CardTitle className="text-xl font-bold text-white">{mode.name}</CardTitle>
              </CardHeader>
              
              <CardContent className="text-center">
                <CardDescription className="text-gray-400 leading-relaxed mb-6">
                  {mode.description}
                </CardDescription>
                
                <Button
                  className={`w-full ${
                    mode.available
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                      : 'bg-gray-600 cursor-not-allowed'
                  }`}
                  disabled={!mode.available}
                >
                  {mode.available ? 'Launch Experience' : 'Coming Soon'}
                  {mode.available && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powered by Real Science</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Our platform integrates with NASA's official APIs to provide you with accurate, up-to-date astronomical data and imagery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="mx-auto mb-4 p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full w-fit">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-blue-900 to-purple-900 border-blue-700">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Explore the Cosmos?
            </h2>
            <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
              Join thousands of space enthusiasts, students, and educators who are discovering the wonders of the universe through our interactive platform.
            </p>
            <Button
              size="lg"
              onClick={() => handleModeSelect('desktop')}
              className="bg-white text-blue-900 hover:bg-gray-100 text-lg px-8 py-3 font-semibold"
            > 
              Start Your Journey
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900/50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-400">
              Built with ❤️ using NASA's Open APIs • Data courtesy of NASA
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Educational purposes • Not affiliated with NASA
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}