import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Rocket, Database, BookOpen, VrHeadset, Smartphone, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

export default function Landing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const orreryRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // GSAP Animations
  useEffect(() => {
    let alive = true;
    const el = rootRef.current;
    if (!el) return;

    let gsap: any, ScrollTrigger: any;

    const initGsap = async () => {
      try {
        const gsapModule = await import('gsap');
        gsap = gsapModule.default;
        const stModule = await import('gsap/ScrollTrigger');
        ScrollTrigger = stModule.default;
        gsap.registerPlugin(ScrollTrigger);
        return true;
      } catch {
        console.warn('GSAP or ScrollTrigger not installed. Animations will be disabled. Run `pnpm add gsap`');
        return false;
      }
    };

    const animatePage = () => {
      if (!gsap || !alive) return;

      // --- Mouse Parallax Animation ---
      const parallaxLayers = gsap.utils.toArray('.parallax-layer');
      el.addEventListener('mousemove', (e) => {
        const { clientX, clientY } = e;
        const { offsetWidth, offsetHeight } = el;
        const xPercent = (clientX / offsetWidth - 0.5) * 2;
        const yPercent = (clientY / offsetHeight - 0.5) * 2;

        gsap.to(parallaxLayers, {
          x: (i) => -xPercent * (i + 1) * 4,
          y: (i) => -yPercent * (i + 1) * 4,
          duration: 0.5,
          ease: 'power2.out',
        });
      });

      // --- Hero Text Animation ---
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-badge', { y: -30, opacity: 0, duration: 1, delay: 0.3 })
        .from('.hero-title > .char', { y: '100%', opacity: 0, duration: 1, stagger: 0.05 }, "-=0.7")
        .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.8 }, "-=0.8")
        .from('.hero-cta', { y: 20, opacity: 0, duration: 0.8 }, "-=0.6");

      // --- Scroll-Triggered Animations ---
      if (ScrollTrigger) {
        // Section Titles
        gsap.utils.toArray('.section-title').forEach((title: any) => {
            gsap.from(title, {
                y: 40,
                opacity: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: { trigger: title, start: 'top 85%' }
            });
        });

        // Feature Cards
        gsap.from('.feature-card', {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.2,
            scrollTrigger: { trigger: '.feature-grid', start: 'top 80%' }
        });

        // Orrery Animation
        if(orreryRef.current) {
            gsap.from(orreryRef.current, {
                scale: 0.8,
                opacity: 0,
                duration: 1.2,
                ease: 'power3.out',
                scrollTrigger: { trigger: orreryRef.current, start: 'top 75%' }
            });
            gsap.to('.orbit-mercury', { rotation: 360, duration: 8.8, repeat: -1, ease: 'none' });
            gsap.to('.orbit-venus', { rotation: 360, duration: 22.5, repeat: -1, ease: 'none' });
            gsap.to('.orbit-earth', { rotation: 360, duration: 36.5, repeat: -1, ease: 'none' });
            gsap.to('.orbit-mars', { rotation: 360, duration: 68.7, repeat: -1, ease: 'none' });
        }

        // Coming Soon Cards
        gsap.from('.coming-soon-card', {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.2,
            scrollTrigger: { trigger: '.coming-soon-grid', start: 'top 80%' }
        });
      }
    };

    initGsap().then(isGsapReady => {
      if(isGsapReady) animatePage();
    });

    return () => { alive = false; ScrollTrigger?.killAll(); };
  }, []);

  return (
    <div ref={rootRef} className="bg-background text-white overflow-x-hidden">
      <div className="parallax-bg">
        <div className="parallax-layer opacity-60" style={{ backgroundImage: 'url(https://images.nasa.gov/images/star-forming_region_s106_in_the_constellation_cygnus_-_hubble_space_telescope_1200x1200.jpg)' , backgroundSize: 'cover' }}></div>
        <div className="parallax-layer opacity-40 mix-blend-screen" style={{ backgroundImage: 'url(https://images.nasa.gov/images/the_carina_nebula_in_infrared_-_hubble_space_telescope_1200x1200.jpg)', backgroundSize: 'cover', transform: 'scaleX(-1)' }}></div>
      </div>

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="container mx-auto px-4 min-h-screen flex flex-col justify-center items-center text-center">
          <Badge variant="outline" className="hero-badge text-cyan-300 border-cyan-400/50 mb-6 px-4 py-2">
            Powered by NASA Open APIs
          </Badge>
          <h1 className="hero-title text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-300 via-cyan-300 to-purple-400 bg-clip-text text-transparent" aria-label="Journey Through the Cosmos">
            {'Journey Through the Cosmos'.split('').map((char, i) => <span className="char inline-block" key={i}>{char === ' ' ? '\u00A0' : char}</span>)}
          </h1>
          <p className="hero-subtitle mt-6 text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Embark on a breathtaking journey through our solar system. Interact with planets, stars, and galaxies in a stunning 3D simulation built with real astronomical data.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="hero-cta mt-10 bg-cyan-400 text-slate-900 hover:bg-cyan-300 text-lg font-bold px-8 py-6 glow-on-hover"
          >
            Launch Explorer
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </section>

        {/* Core Features Section */}
        <section className="container mx-auto px-4 py-24">
          <div className="text-center mb-16">
            <h2 className="section-title text-4xl md:text-5xl font-bold">A Universe of Features</h2>
          </div>
          <div className="feature-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard icon={<Rocket />} title="3D Universe Simulation" description="Navigate a high-fidelity 3D model of our solar system with accurate orbital mechanics." />
            <FeatureCard icon={<Database />} title="Real NASA Data" description="Every planet is rendered using up-to-date information directly from NASA's public APIs." />
            <FeatureCard icon={<Zap />} title="Real-time Physics" description="Watch celestial bodies orbit and rotate according to their real-world cycles, with adjustable time-scaling." />
            <FeatureCard icon={<BookOpen />} title="Educational Content" description="Learn fascinating facts and key statistics for each object you discover in the info panel." />
          </div>
        </section>

        {/* Orrery Section */}
        <section className="container mx-auto px-4 py-24 flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
                <h2 className="section-title text-4xl md:text-5xl font-bold">The Solar System in Motion</h2>
                <p className="text-gray-300 mt-6 text-lg leading-relaxed">
                    Witness a stylized, real-time animation of the inner planets orbiting the Sun. Our main explorer expands this to the entire solar system, including moons, the asteroid belt, and beyond, all rendered in stunning 3D.
                </p>
            </div>
            <div ref={orreryRef} className="lg:w-1/2 w-full aspect-square relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-yellow-300 rounded-full shadow-[0_0_20px_#fde047]"></div>
                <OrreryPlanet name="mercury" size="2%" orbitSize="20%" duration={8.8} />
                <OrreryPlanet name="venus" size="3%" orbitSize="35%" duration={22.5} />
                <OrreryPlanet name="earth" size="3.5%" orbitSize="50%" duration={36.5} />
                <OrreryPlanet name="mars" size="2.5%" orbitSize="70%" duration={68.7} />
            </div>
        </section>


        {/* Coming Soon Section */}
        <section className="container mx-auto px-4 py-24">
           <div className="text-center mb-16">
            <h2 className="section-title text-4xl md:text-5xl font-bold">The Next Frontier</h2>
          </div>
          <div className="coming-soon-grid flex flex-col md:flex-row justify-center items-center gap-8">
            <ComingSoonCard icon={<Smartphone />} title="Augmented Reality (AR)" description="Bring the planets into your world. Project celestial bodies onto your environment using your device's camera." />
            <ComingSoonCard icon={<VrHeadset />} title="Virtual Reality (VR)" description="Step into the cosmos. Immerse yourself completely in our solar system with a fully interactive VR experience." />
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-800/50 mt-20">
            <div className="container mx-auto px-4 py-8 text-center text-gray-500">
                <p>Data courtesy of NASA's Open APIs. Not affiliated with NASA.</p>
            </div>
        </footer>
      </div>
    </div>
  );
}

// Helper components
const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="feature-card holo-card p-6 text-center">
    <div className="mx-auto mb-4 p-4 bg-gray-800/70 rounded-full w-fit border border-cyan-500/30 text-cyan-300">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-cyan-200 mb-2">{title}</h3>
    <p className="text-gray-400">{description}</p>
  </div>
);

const ComingSoonCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="coming-soon-card holo-card p-6 text-center max-w-md border-purple-500/20">
        <div className="flex justify-center items-center mb-4">
            <div className="p-4 bg-gray-800/70 rounded-full w-fit border border-purple-500/30 text-purple-300">
            {icon}
            </div>
        </div>
        <h3 className="text-xl font-bold text-purple-200 mb-2">{title}</h3>
        <Badge variant="outline" className="text-purple-300 border-purple-400/50 mt-2">
            Coming Soon
        </Badge>
        <p className="text-gray-400 mt-4">{description}</p>
    </div>
);

const OrreryPlanet = ({ name, size, orbitSize, duration }: { name: string, size: string, orbitSize: string, duration: number }) => {
    const planetColors: Record<string, string> = {
        mercury: 'bg-gray-400',
        venus: 'bg-yellow-600',
        earth: 'bg-blue-500',
        mars: 'bg-red-700',
    }
    return (
        <div className={cn('orbit', `orbit-${name}`)} style={{ width: orbitSize, height: orbitSize }}>
            <div className={cn('orrery-planet', planetColors[name])} style={{ width: size, height: size }}></div>
        </div>
    );
};