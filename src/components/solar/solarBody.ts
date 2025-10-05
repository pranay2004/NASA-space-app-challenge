import * as THREE from 'three';
import { scaleRadiusKmToScene } from '@/lib/solarData';

export interface SolarBodyOptions {
  id: string;
  name?: string;
  radiusKm: number;
  segments?: number;
  textures?: { color?: THREE.Texture | null; normal?: THREE.Texture | null; clouds?: THREE.Texture | null; rings?: THREE.Texture | null; };
  emissiveColor?: number | string;
  fallbackColor?: number | string;
  hasRing?: boolean;
}

export function createSolarBody(options: SolarBodyOptions) {
    const seg = options.segments ?? 64;
    const radius = scaleRadiusKmToScene(options.radiusKm);
    const geo = new THREE.SphereGeometry(radius, seg, seg);

    // VISIBILITY FIX: Planets now use a standard material that correctly reflects light.
    const mat = new THREE.MeshStandardMaterial({
        color: options.fallbackColor ? new THREE.Color(options.fallbackColor as any) : 0xeeeeee,
        roughness: 0.8,
        map: options.textures?.color || null,
        normalMap: options.textures?.normal || null,
    });

    if (options.emissiveColor) {
        // This is only for the Sun. It will glow.
        mat.emissive = new THREE.Color(options.emissiveColor as any);
        mat.emissiveMap = options.textures?.color || null;
        mat.emissiveIntensity = 3.0;
        // The Sun is a light source, so its base color should be black.
        mat.color.set(0x000000); 
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = options.id;
    mesh.userData.radius = radius;

    if (options.textures?.clouds) {
        const cloudGeo = new THREE.SphereGeometry(radius * 1.01, seg, seg);
        const cloudMat = new THREE.MeshPhongMaterial({ map: options.textures.clouds, transparent: true, opacity: 0.4, depthWrite: false });
        const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        mesh.add(cloudMesh);
    }

    if (options.hasRing && options.textures?.rings) {
        const inner = radius * 1.5;
        const outer = radius * 2.8;
        const ringGeo = new THREE.RingGeometry(inner, outer, 128);
        const pos = ringGeo.attributes.position as THREE.BufferAttribute;
        const v3 = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++){
            v3.fromBufferAttribute(pos, i);
            (ringGeo.attributes.uv as THREE.BufferAttribute).setXY(i, (v3.length() - inner) / (outer-inner), 1);
        }

        const ringMat = new THREE.MeshBasicMaterial({ map: options.textures.rings, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = -Math.PI / 2;
        mesh.add(ringMesh);
    }
    
    return { mesh };
}

export function createBlackHole() {
  const geometry = new THREE.PlaneGeometry(30, 30);
  const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const fragmentShader = `
    varying vec2 vUv;
    uniform float time;
    void main() {
      vec2 center = vec2(0.5, 0.5);
      vec2 uv = vUv - center;
      float radius = length(uv) * 2.0;
      float angle = atan(uv.y, uv.x);
      
      float hole = 1.0 - smoothstep(0.2, 0.205, radius);
      
      float disk = smoothstep(0.9, 0.2, radius);
      
      float noise = 0.0;
      float timeFactor = time * 0.2;
      noise += (sin(radius * 15.0 - angle * 3.0 + timeFactor) + 1.0) / 2.0;
      noise *= (sin(angle * 8.0 + radius * 8.0 + timeFactor * 0.8) + 1.0) / 2.0;
      noise = pow(noise, 2.0);
      
      vec3 color = mix(vec3(1.0, 0.4, 0.1), vec3(0.9, 0.7, 1.0), noise);
      
      float finalAlpha = disk * noise * 1.5;
      
      gl_FragColor = vec4(color * finalAlpha, hole);
    }
  `;
  
  const material = new THREE.ShaderMaterial({
    uniforms: { time: { value: 0.0 } },
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = Math.PI / 2;
  mesh.userData.isBlackHole = true;
  return { mesh };
}