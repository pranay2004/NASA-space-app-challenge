import * as THREE from 'three'

const loader = new THREE.TextureLoader()

export function preloadTextures(urls: string[]): Promise<Record<string, THREE.Texture | null>> {
  const promises = urls.map((u) => new Promise<[string, THREE.Texture | null]>((resolve) => {
    loader.load(u, (tex) => {
      // Let the renderer handle color space, not the loader.
      tex.generateMipmaps = true;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      resolve([u, tex])
    }, undefined, () => resolve([u, null]))
  }))
  return Promise.all(promises).then((pairs) => Object.fromEntries(pairs))
}

export default loader