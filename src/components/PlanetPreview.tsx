import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { PlanetData, scaleRadiusKmToScene } from '@/lib/solarData';
import { preloadTextures } from '@/lib/textureLoader';
import { Skeleton } from './ui/skeleton';

interface PlanetPreviewProps {
  planet: PlanetData | undefined;
}

export default function PlanetPreview({ planet }: PlanetPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const isLoading = useRef(true);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // --- Core Three.js Setup ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    let planetMesh: THREE.Mesh | null = null;
    
    // --- Model Update Function ---
    const updateModel = async (planetData: PlanetData) => {
      isLoading.current = true;
      if (planetMesh) {
        scene.remove(planetMesh);
        planetMesh.geometry.dispose();
        (planetMesh.material as THREE.Material).dispose();
      }

      const radius = scaleRadiusKmToScene(planetData.radiusKm, 0.1);
      const geometry = new THREE.SphereGeometry(radius, 64, 64);
      
      const material = new THREE.MeshStandardMaterial({
        color: new THREE.Color(planetData.fallbackColor as any),
        roughness: 0.9,
      });

      if (planetData.texture?.color) {
        const texMap = await preloadTextures([planetData.texture.color]);
        material.map = texMap[planetData.texture.color];
        material.needsUpdate = true;
      }

      planetMesh = new THREE.Mesh(geometry, material);
      scene.add(planetMesh);

      // Adjust camera to fit the model
      camera.position.z = radius * 3;
      controls.update();
      isLoading.current = false;
    };

    if (planet) {
      updateModel(planet);
    }

    // --- Animation Loop ---
    let animationFrameId: number;
    const animate = () => {
      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };
    animate();

    // --- Responsive Resizing ---
    const resizeObserver = new ResizeObserver(() => {
        if (mount && renderer) {
            camera.aspect = mount.clientWidth / mount.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(mount.clientWidth, mount.clientHeight);
        }
    });
    resizeObserver.observe(mount);

    // --- Cleanup ---
    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      if(mount) mount.innerHTML = '';
      if(planetMesh) {
        planetMesh.geometry.dispose();
        (planetMesh.material as THREE.Material).dispose();
      }
    };
  }, [planet]);

  if (!planet) {
    return <Skeleton className="h-full w-full rounded-l-lg" />;
  }

  return <div ref={mountRef} className="h-full w-full rounded-l-lg min-h-[200px]" />;
}