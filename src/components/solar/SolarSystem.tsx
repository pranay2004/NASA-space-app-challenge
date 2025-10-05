import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { SOLAR_SYSTEM, scaleDistanceKmToScene } from '@/lib/solarData';
import { preloadTextures } from '@/lib/textureLoader';
import { createSolarBody } from './solarBody';

/* Minimal local Button component as a fallback when ./ui/button is missing */
type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { size?: 'sm' | 'md' | 'lg' };
export const Button: React.FC<ButtonProps> = ({ children, size = 'md', className = '', ...rest }) => {
  const sizeClass = size === 'sm' ? 'px-2 py-1 text-sm' : size === 'lg' ? 'px-4 py-2 text-lg' : 'px-3 py-1.5';
  return (
    <button className={`${sizeClass} ${className}`} {...rest}>
      {children}
    </button>
  );
};

/* Minimal local Card components as a fallback when ./ui/card is missing */
type CardProps = React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode };

export const Card: React.FC<CardProps> = ({ children, className, ...rest }) => (
  <div className={className} {...rest}>
    {children}
  </div>
);

export const CardHeader: React.FC<CardProps> = ({ children, className, ...rest }) => (
  <div className={className} {...rest}>
    {children}
  </div>
);

export const CardContent: React.FC<CardProps> = ({ children, className, ...rest }) => (
  <div className={className} {...rest}>
    {children}
  </div>
);

export const CardTitle: React.FC<CardProps> = ({ children, className, ...rest }) => (
  <div className={className} {...rest}>
    {children}
  </div>
);

export default function SolarSystem() {
  const mountRef = useRef<HTMLDivElement>(null);
  const starfieldRef = useRef<THREE.Points | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // --- Scene Setup ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000010);
    const camera = new THREE.PerspectiveCamera(60, mount.clientWidth / mount.clientHeight, 0.1, 80000);
    camera.position.set(0, 800, 2400);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxDistance = 30000;

    // --- Lighting ---
    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
    directionalLight.position.set(1, 1, 1).normalize();
    scene.add(directionalLight);
    
    // --- Starfield ---
    const starGeo = new THREE.BufferGeometry();
    const starCount = 10000;
    const positions = new Float32Array(starCount * 3);
    const sphereRadius = 35000;
    for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        const phi = Math.acos(2 * Math.random() - 1);
        const theta = Math.random() * 2 * Math.PI;
        positions[i3] = sphereRadius * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = sphereRadius * Math.sin(phi) * Math.sin(theta);
        positions[i3 + 2] = sphereRadius * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starfieldRef.current = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 3.0 }));
    scene.add(starfieldRef.current);

    // --- Body Creation ---
    const bodiesRef: Record<string, THREE.Mesh> = {};
    const orbitLinesRef: THREE.Line[] = [];

    (async () => {
      const urls: string[] = [];
      SOLAR_SYSTEM.forEach(p => {
        if (p.texture) Object.values(p.texture).forEach(u => {if (u) urls.push(u as string)});
      });
      const texMap = await preloadTextures(Array.from(new Set(urls)));

      SOLAR_SYSTEM.forEach((p) => {
        if (p.parentId) return; // Skip moons in this simple setup
        const textures = {
          color: p.texture?.color ? texMap[p.texture.color] : null,
          normal: p.texture?.normal ? texMap[p.texture.normal] : null,
          clouds: p.texture?.clouds ? texMap[p.texture.clouds] : null,
          rings: p.texture?.rings ? texMap[p.texture.rings] : null,
        };

        const { mesh } = createSolarBody({ 
            id: p.id, 
            radiusKm: p.radiusKm, 
            textures, 
            emissiveColor: p.emissive, 
            hasRing: p.hasRing,
            fallbackColor: p.fallbackColor
        });

        const orbitRadius = p.distanceFromSunKm ? scaleDistanceKmToScene(p.distanceFromSunKm) : 0;
        mesh.userData = {
          orbitRadius,
          orbitSpeed: p.orbitalPeriodDays ? (1 / p.orbitalPeriodDays) * 60 : 0,
          rotationSpeed: p.rotationPeriodHours ? (1 / p.rotationPeriodHours) * 0.1 : 0,
        };
        mesh.position.x = orbitRadius;
        scene.add(mesh);
        bodiesRef[p.id] = mesh;

        if (orbitRadius > 0) {
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(new THREE.Path().absellipse(0, 0, orbitRadius, orbitRadius, 0, Math.PI * 2, false, 0).getPoints(256));
          const orbitLine = new THREE.Line(orbitGeo, new THREE.LineBasicMaterial({ color: 0x8888aa, transparent: true, opacity: 0.3 }));
          orbitLine.rotation.x = Math.PI / 2;
          scene.add(orbitLine);
          orbitLinesRef.push(orbitLine);
        }
      });
    })();

    let animationFrameId: number;
    const animate = (time: number) => {
      const t = time * 0.0001 * speed;
      
      if (isPlaying) {
        Object.values(bodiesRef).forEach((mesh) => {
          mesh.rotation.y += mesh.userData.rotationSpeed || 0;
          if (mesh.userData.orbitRadius > 0) {
            const angle = t * mesh.userData.orbitSpeed;
            mesh.position.x = Math.cos(angle) * mesh.userData.orbitRadius;
            mesh.position.z = Math.sin(angle) * mesh.userData.orbitRadius;
          }
        });
      }

      if (starfieldRef.current) {
        starfieldRef.current.position.copy(camera.position);
      }

      orbitLinesRef.forEach(line => line.visible = showOrbits);
      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate(performance.now());
    
    const handleResize = () => {
        camera.aspect = mount.clientWidth / mount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      controls.dispose();
      renderer.dispose();
      if(mount) mount.innerHTML = '';
    };
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-black">
        <Card className="m-4 z-10 bg-card/80 backdrop-blur-sm border-border/50">
            <CardHeader className='p-4'>
                <CardTitle>Solar System Controls</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-4 items-center p-4 pt-0">
                <Button onClick={() => setIsPlaying(!isPlaying)} size="sm">{isPlaying ? 'Pause' : 'Play'}</Button>
                <div className='flex items-center gap-2'>
                    <label htmlFor="speed" className="text-sm font-medium">Speed</label>
                    <input id="speed" type="range" min="0.1" max="20" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
                </div>
                <div className="flex items-center gap-2">
                    <input id="orbits" type="checkbox" checked={showOrbits} onChange={(e) => setShowOrbits(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                    <label htmlFor="orbits" className="text-sm font-medium">Show Orbits</label>
                </div>
            </CardContent>
        </Card>
        <div ref={mountRef} className="flex-1 w-full h-full absolute top-0 left-0 -z-0" />
    </div>
  );
}