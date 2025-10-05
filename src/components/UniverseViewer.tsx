import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';
import { SolarManager } from './solar/solarManager';
import PlanetPanel from './PlanetPanel';
import { CelestialObject } from '@/types/celestial';
import { SOLAR_SYSTEM } from '@/lib/solarData';
import { useUniverseStore } from '@/hooks/useUniverseStore';

// --- (createStarfield helper function remains the same) ---
const createStarfield = () => {
  const starCount = 15000;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  const sphereRadius = 30000;

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * 2 * Math.PI;

    positions[i3] = sphereRadius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = sphereRadius * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = sphereRadius * Math.cos(phi);
  }

  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 3.0, sizeAttenuation: true }));
};

// --- Component Props ---
interface UniverseViewerProps {
  objects: CelestialObject[];
  selectedObject?: CelestialObject | null;
  onObjectSelect?: (object: CelestialObject | null) => void;
  onSearchResultClick?: (id: string) => void; // New prop to communicate up to Dashboard
}

export default function UniverseViewer({ objects, selectedObject, onObjectSelect }: UniverseViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const starfieldRef = useRef<THREE.Points | null>(null);
  const refs = useRef({
    renderer: null as THREE.WebGLRenderer | null,
    labelRenderer: null as CSS2DRenderer | null,
    scene: null as THREE.Scene | null,
    camera: null as THREE.PerspectiveCamera | null,
    controls: null as OrbitControls | null,
    composer: null as EffectComposer | null,
    solarManager: null as SolarManager | null,
    selectionIndicator: null as THREE.Mesh | null,
    animationFrameId: null as number | null,
    raycaster: new THREE.Raycaster(),
  }).current;

  // --- Component State ---
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelSelectedId, setPanelSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // --- Global State ---
  const { isPlaying, showLabels } = useUniverseStore();

  // --- (useEffect for label visibility remains the same) ---
  useEffect(() => {
    if (refs.solarManager) {
      refs.solarManager.getNodes().forEach(node => {
        if (node.label) {
          node.label.visible = showLabels;
        }
      });
    }
  }, [showLabels, refs.solarManager]);

  // --- Main Setup Effect (runs once) ---
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    
    // ... (Renderers, Scene, Camera, Controls, Lighting, Scenery setup remains the same)
    refs.renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
    refs.renderer.setSize(mount.clientWidth, mount.clientHeight);
    refs.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    if ('outputColorSpace' in refs.renderer) {
      (refs.renderer as any).outputColorSpace = (THREE as any).SRGBColorSpace;
    } else if ('outputEncoding' in refs.renderer) {
      (refs.renderer as any).outputEncoding = (THREE as any).sRGBEncoding;
    }
    mount.appendChild(refs.renderer.domElement);

    refs.labelRenderer = new CSS2DRenderer();
    refs.labelRenderer.setSize(mount.clientWidth, mount.clientHeight);
    refs.labelRenderer.domElement.style.position = 'absolute';
    refs.labelRenderer.domElement.style.top = '0px';
    refs.labelRenderer.domElement.style.pointerEvents = 'none';
    mount.appendChild(refs.labelRenderer.domElement);
    
    refs.scene = new THREE.Scene();
    refs.scene.background = new THREE.Color(0x000005);
    refs.camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 50000);
    resetCamera(true);

    refs.controls = new OrbitControls(refs.camera, refs.renderer.domElement);
    refs.controls.enableDamping = true;
    refs.controls.dampingFactor = 0.05;
    refs.controls.minDistance = 10;
    refs.controls.maxDistance = 30000;

    refs.scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5);
    directionalLight.position.set(1, 1, 1).normalize();
    refs.scene.add(directionalLight);
    
    starfieldRef.current = createStarfield();
    refs.scene.add(starfieldRef.current);
    setupPostProcessing();
    setupSelectionIndicator();

    refs.solarManager = new SolarManager(refs.scene);
    refs.solarManager.buildFromSolarSystem();
    
    const handleResize = () => onResize();
    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (refs.animationFrameId) cancelAnimationFrame(refs.animationFrameId);
      refs.solarManager?.dispose();
      refs.controls?.dispose();
      refs.renderer?.dispose();
      if(mount) mount.innerHTML = '';
    };
  }, []);

  // --- Effect to handle object selection from dashboard ---
  useEffect(() => {
    if (selectedObject) {
      focusOnObject(selectedObject.id);
    } else {
        // When selection is cleared, reset camera and selection indicator
        resetCamera();
        updateSelectionIndicator(null);
    }
  }, [selectedObject]);

  // --- (Search logic remains the same) ---
  const searchResults = useMemo(() => {
    if (!searchQuery) return [];
    return SOLAR_SYSTEM.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery]);


  // --- Setup & Helper Functions ---
  const setupPostProcessing = () => {
    if (!refs.renderer || !refs.scene || !refs.camera || !mountRef.current) return;
    const renderPass = new RenderPass(refs.scene, refs.camera);
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(mountRef.current.clientWidth, mountRef.current.clientHeight), 0.8, 0.4, 0.85);
    refs.composer = new EffectComposer(refs.renderer);
    refs.composer.addPass(renderPass);
    refs.composer.addPass(bloomPass);
  };
  
  const setupSelectionIndicator = () => {
    if(!refs.scene) return;
    const geometry = new THREE.RingGeometry(1, 1.05, 64);
    const material = new THREE.MeshBasicMaterial({ color: 0x00ffff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
    refs.selectionIndicator = new THREE.Mesh(geometry, material);
    refs.selectionIndicator.rotation.x = Math.PI / 2;
    refs.selectionIndicator.visible = false;
    refs.scene.add(refs.selectionIndicator);
  };

  const onResize = () => {
    const mount = mountRef.current;
    if (!mount || !refs.camera || !refs.renderer || !refs.composer || !refs.labelRenderer) return;
    const { clientWidth, clientHeight } = mount;
    refs.camera.aspect = clientWidth / clientHeight;
    refs.camera.updateProjectionMatrix();
    refs.renderer.setSize(clientWidth, clientHeight);
    refs.composer.setSize(clientWidth, clientHeight);
    refs.labelRenderer.setSize(clientWidth, clientHeight);
  };
  
  // --- Animation & Rendering (with target following) ---
  const animate = () => {
    refs.animationFrameId = requestAnimationFrame(animate);
    
    if (!refs.renderer || !refs.scene || !refs.camera || !refs.controls || !refs.composer || !refs.labelRenderer) {
        return;
    };
    
    if (isPlaying) {
      refs.solarManager?.update(performance.now() * 0.0001, 1 / 60);
    }

    // --- CAMERA TARGET LOGIC ---
    if (selectedObject && refs.solarManager) {
        const node = refs.solarManager.map.get(selectedObject.id);
        if (node) {
            const targetPosition = new THREE.Vector3();
            // Get the object's position in world space
            node.object.getWorldPosition(targetPosition);
            // Continuously update the controls' target to follow the object
            refs.controls.target.copy(targetPosition);
        }
    } else {
        // If no object is selected, target the sun (origin)
        refs.controls.target.set(0, 0, 0);
    }
    
    refs.controls.update();

    if (starfieldRef.current) {
        starfieldRef.current.position.copy(refs.camera.position);
    }

    refs.composer.render();
    refs.labelRenderer.render(refs.scene, refs.camera);
  };

  // --- Camera & Interaction ---
  const smoothFocus = (toPos: THREE.Vector3) => {
    const { camera } = refs;
    if (!camera) return;
    const fromPos = camera.position.clone();
    let t = 0;
    
    function animateFocus() {
      t = Math.min(1, t + 0.025); // Slightly faster animation
      const easeT = 1 - Math.pow(1 - t, 3); // Ease out cubic
      camera!.position.lerpVectors(fromPos, toPos, easeT);
      if (t < 1) requestAnimationFrame(animateFocus);
    }
    animateFocus();
  };
  
  const focusOnObject = (id: string) => {
    const node = refs.solarManager?.map.get(id);
    if (!node) return;
    const targetPosition = new THREE.Vector3();
    node.object.getWorldPosition(targetPosition);
    const radius = node.object.userData.radius || 10;
    
    // Calculate a camera position that is offset from the planet's current position
    const cameraOffset = new THREE.Vector3(0, radius * 1.5, radius * 4);
    const cameraPosition = targetPosition.clone().add(cameraOffset);
    
    smoothFocus(cameraPosition);
    updateSelectionIndicator(id);
  };
  
  const resetCamera = (instant = false) => {
    const pos = new THREE.Vector3(0, 500, 1500);
    if (instant && refs.camera) {
      refs.camera.position.copy(pos);
    } else {
      smoothFocus(pos);
    }
    // No need to call onObjectSelect(null) here, as the parent's handleReset does it
  };

  const updateSelectionIndicator = (id: string | null) => {
    const indicator = refs.selectionIndicator;
    if (!indicator) return;
    if (!id) {
        if(indicator.parent) indicator.parent.remove(indicator); // Detach from old parent
        indicator.visible = false;
        return;
    }
    const node = refs.solarManager?.map.get(id);
    if (node) {
        const radius = node.object.userData.radius || 10;
        indicator.scale.set(radius * 1.5, radius * 1.5, 1);
        node.object.add(indicator); // Attach to the new planet
        indicator.position.set(0, 0, 0);
        indicator.visible = true;
    } else {
        indicator.visible = false;
    }
  };

  const handleSearchResultClick = (id: string) => {
    const obj = objects.find(o => o.id === id);
    if (onObjectSelect) onObjectSelect(obj || null);
    setPanelSelectedId(id);
    setPanelOpen(true);
    setSearchQuery('');
  };

  return (
    <>
      <div ref={mountRef} className="w-full h-full cursor-pointer bg-black vignette-overlay" />

      {/* Search Overlay UI */}
      <div className="search-overlay">
        <div className="search-input-wrapper">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input 
            placeholder="Search the Universe..."
            className="pl-12 h-12 text-lg bg-gray-900/70 backdrop-blur-md border-2 border-blue-500/50 focus:border-blue-400 focus:ring-blue-400 text-white"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && <X className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 cursor-pointer hover:text-white" onClick={() => setSearchQuery('')} />}
        </div>
        {searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map(item => (
              <div key={item.id} className="search-result-item" onClick={() => handleSearchResultClick(item.id)}>
                <span className='text-xl'>{item.type === 'planet' ? '🪐' : item.type === 'star' ? '⭐' : item.type === 'moon' ? '🌕' : '🌌'}</span>
                <div>
                  <div className='font-bold text-white'>{item.name}</div>
                  <div className='text-sm text-gray-400 capitalize'>{item.type.replace('_', ' ')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PlanetPanel
        open={panelOpen}
        onOpenChange={setPanelOpen}
        selectedId={panelSelectedId}
        onSelect={handleSearchResultClick}
      />
    </>
  );
}