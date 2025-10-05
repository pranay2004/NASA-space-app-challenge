import * as THREE from 'three'
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { preloadTextures } from '@/lib/textureLoader'
import { SOLAR_SYSTEM } from '@/lib/solarData'
import { createSolarBody, createBlackHole } from './solarBody'
import { scaleDistanceKmToScene, scaleRadiusKmToScene } from '@/lib/solarData'

export type BodyNode = {
  id: string
  object: THREE.Object3D
  orbitLine?: THREE.Line
  label?: CSS2DObject
}

export class SolarManager {
  scene: THREE.Scene
  map: Map<string, BodyNode>
  asteroidBelt: THREE.InstancedMesh | null = null;
  // Store more complete data for animation
  asteroidOrbitalData: { 
    radius: number; 
    angle: number; 
    speed: number; 
    y: number;
    rotation: THREE.Euler;
    scale: THREE.Vector3;
  }[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.map = new Map()
  }

  createAsteroidBelt() {
    const asteroidCount = 2000;
    const beltInnerRadius = scaleDistanceKmToScene(3.2e8); // Between Mars and Jupiter
    const beltOuterRadius = scaleDistanceKmToScene(4.8e8);
    
    // Use a single, simple geometry for all instances
    const geometry = new THREE.IcosahedronGeometry(1, 0); 
    const material = new THREE.MeshStandardMaterial({ color: 0x969696, roughness: 0.8 });
    this.asteroidBelt = new THREE.InstancedMesh(geometry, material, asteroidCount);

    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
        const radius = beltInnerRadius + Math.random() * (beltOuterRadius - beltInnerRadius);
        const angle = Math.random() * Math.PI * 2;
        const y = (Math.random() - 0.5) * 50; // Increased belt height/thickness

        // Store data for animation and initial setup
        const rotation = new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        const scale = new THREE.Vector3(
            5 + Math.random() * 5, 
            5 + Math.random() * 5, 
            5 + Math.random() * 5
        );
        this.asteroidOrbitalData.push({
            radius,
            angle,
            speed: (0.1 + Math.random() * 0.2) * (1 / radius) * 1000,
            y,
            rotation,
            scale
        });
        
        // Set initial position, rotation, and scale for each instance
        dummy.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        dummy.rotation.copy(rotation);
        dummy.scale.copy(scale);

        dummy.updateMatrix();
        this.asteroidBelt.setMatrixAt(i, dummy.matrix);
    }

    this.scene.add(this.asteroidBelt);
  }

  async buildFromSolarSystem() {
    this.createAsteroidBelt();
    const urls: string[] = []
    SOLAR_SYSTEM.forEach((p) => {
      if (p.texture) Object.values(p.texture).forEach((u) => { if (u) urls.push(u as string) })
    })
    const texMap = await preloadTextures(Array.from(new Set(urls)))

    // First, create stars, planets, and black holes
    for (const p of SOLAR_SYSTEM) {
      if (p.parentId) continue;

      try {
        let mesh;
        if (p.type === 'blackhole') {
          mesh = createBlackHole().mesh;
        } else {
          const textures = {
            color: p.texture?.color ? texMap[p.texture.color] : null,
            normal: p.texture?.normal ? texMap[p.texture.normal] : null,
            clouds: p.texture?.clouds ? texMap[p.texture.clouds] : null,
            rings: p.texture?.rings ? texMap[p.texture.rings] : null,
          };
          mesh = createSolarBody({ 
              id: p.id, 
              radiusKm: p.radiusKm, 
              textures, 
              hasRing: p.hasRing, 
              emissiveColor: p.emissive, 
              fallbackColor: p.fallbackColor, 
              segments: 64 
            }).mesh;
        }

        mesh.name = p.id;
        const dist = p.distanceFromSunKm ? scaleDistanceKmToScene(p.distanceFromSunKm) : 0;
        mesh.position.set(dist, 0, 0);

        const radius = scaleRadiusKmToScene(p.radiusKm);
        mesh.userData = {
          ...mesh.userData,
          rotationSpeed: p.rotationPeriodHours ? (1 / Math.max(0.1, Math.abs(p.rotationPeriodHours))) * 0.1 : 0,
          orbitRadius: dist,
          orbitSpeed: p.orbitalPeriodDays ? (1 / Math.max(1, p.orbitalPeriodDays)) * 60.0 : 0,
          radius: radius,
        };

        const labelDiv = document.createElement('div');
        labelDiv.className = 'celestial-label';
        labelDiv.textContent = p.name;
        const label = new CSS2DObject(labelDiv);
        label.position.set(0, radius * 1.5 + 5, 0);
        mesh.add(label);
        
        let orbitLine: THREE.Line | undefined;
        if (dist > 0) {
          const orbitGeo = new THREE.BufferGeometry().setFromPoints(
            new THREE.Path().absellipse(0, 0, dist, dist, 0, Math.PI * 2, false, 0).getPoints(256)
          );
          orbitLine = new THREE.Line(orbitGeo, new THREE.LineBasicMaterial({ color: 0x8888aa, transparent: true, opacity: 0.25 }));
          orbitLine.rotation.x = Math.PI / 2;
          this.scene.add(orbitLine);
        }

        this.map.set(p.id, { id: p.id, object: mesh, orbitLine, label });
        this.scene.add(mesh);

      } catch (e) { console.warn('SolarManager: failed to create primary object', p.id, e); }
    }

    // Then, create moons
    for (const m of SOLAR_SYSTEM) {
      if (!m.parentId) continue;

      const parentNode = this.map.get(m.parentId);
      if (!parentNode) {
        console.warn(`Parent object '${m.parentId}' not found for moon '${m.id}'`);
        continue;
      }
      
      try {
        const textures = { color: m.texture?.color ? texMap[m.texture.color] : null };
        const { mesh } = createSolarBody({ 
            id: m.id, 
            radiusKm: m.radiusKm, 
            textures, 
            fallbackColor: m.fallbackColor, 
            segments: 32 
        });
        mesh.name = m.id;

        const dist = m.distanceFromParentKm ? scaleDistanceKmToScene(m.distanceFromParentKm, 0.1) : 0;
        mesh.position.set(dist, 0, 0);

        mesh.userData = {
          rotationSpeed: (1 / Math.max(0.1, m.rotationPeriodHours || 24)) * 0.1,
          orbitRadius: dist,
          orbitSpeed: (1 / Math.max(1, m.orbitalPeriodDays || 27)) * 10.0,
          radius: scaleRadiusKmToScene(m.radiusKm),
        };
        
        parentNode.object.add(mesh);
        this.map.set(m.id, { id: m.id, object: mesh });

      } catch (e) { console.warn('SolarManager: failed to create moon', m.id, e); }
    }
  }

  update(t: number, dt: number) {
    // Animate planets and moons
    this.map.forEach((node) => {
      const ud = node.object.userData;
      if (ud.orbitRadius && ud.orbitSpeed) {
        const angle = t * ud.orbitSpeed;
        node.object.position.x = Math.cos(angle) * ud.orbitRadius;
        node.object.position.z = Math.sin(angle) * ud.orbitRadius;
      }
      if (ud.isBlackHole) {
        (node.object as any).material.uniforms.time.value = t * 10;
      } else {
        node.object.rotation.y += (ud.rotationSpeed || 0) * dt * 60.0;
      }
    });

    // Animate asteroid belt efficiently
    if (this.asteroidBelt) {
        const dummy = new THREE.Object3D();
        this.asteroidOrbitalData.forEach((d, i) => {
            const angle = d.angle + t * d.speed;

            // Update dummy object with stored rotation/scale and new position
            dummy.position.set(Math.cos(angle) * d.radius, d.y, Math.sin(angle) * d.radius);
            dummy.rotation.copy(d.rotation);
            dummy.scale.copy(d.scale);

            dummy.updateMatrix();
            this.asteroidBelt!.setMatrixAt(i, dummy.matrix);
        });
        this.asteroidBelt.instanceMatrix.needsUpdate = true;
    }
  }

  getNodes(): BodyNode[] {
    return Array.from(this.map.values());
  }

  dispose() {
    this.map.forEach((n) => {
      if (n.orbitLine) this.scene.remove(n.orbitLine);
      if (n.label) n.object.remove(n.label);
      this.scene.remove(n.object);
      n.object.traverse((o: any) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) {
            o.material.forEach(mat => {
                if(mat.map) mat.map.dispose();
                mat.dispose()
            });
          } else {
            if(o.material.map) o.material.map.dispose();
            o.material.dispose();
          }
        }
      });
    });
    this.map.clear();
  }
}