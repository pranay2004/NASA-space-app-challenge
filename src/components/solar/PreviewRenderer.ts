import * as THREE from 'three'

export type PreviewHandle = {
  mount: HTMLDivElement
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  dispose: () => void
}

export function createPreviewRenderer(mount: HTMLDivElement, width = 400, height = 400) : PreviewHandle {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)
  const camera = new THREE.PerspectiveCamera(45, width/height, 0.1, 2000)
  camera.position.set(0, 0, 3)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  try { (renderer as any).outputEncoding = (THREE as any).sRGBEncoding } catch(e){}
  try { (renderer as any).physicallyCorrectLights = true } catch(e){}
  mount.innerHTML = ''
  mount.appendChild(renderer.domElement)

  const dispose = () => {
    try { renderer.dispose() } catch(e){}
    try { if (renderer.domElement && mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement) } catch(e){}
    scene.traverse((o:any) => { try { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); if (o.material.dispose) o.material.dispose() } } catch(e){} })
  }

  return { mount, renderer, scene, camera, dispose }
}

export default createPreviewRenderer
