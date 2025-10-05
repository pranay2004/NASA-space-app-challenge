# Solar system assets & components - changelog

Date: 2025-10-04

Added:

- `public/textures/planets/manifest.json` — manifest listing downloadable textures and local target filenames.
- `public/textures/planets/download-textures.ps1` — PowerShell script to fetch manifest assets into the folder.
- `src/lib/solarData.ts` — typed physical data for Sun and planets with utility scaling functions.
- `src/lib/textureLoader.ts` — simple texture preloader wrapper around three.TextureLoader.
- `src/components/solar/solarBody.ts` — factory to create a three Mesh for a body (emissive support for Sun).
- `src/components/solar/SolarSystem.tsx` — React component that preloads textures, assembles Sun and planets, adds orbit visuals, and provides play/pause/speed/orbit toggles.

Notes & TODOs:

- Textures are pulled from public mirrors (SolarSystemScope, NASA) and may require attribution. Check source URLs in `manifest.json` before redistribution.
- Several textures referenced in code are placeholders and the script will skip files already present. If a texture fails to download, the component falls back to solid materials.
- Performance: textures are loaded at runtime. For production, consider pre-optimizing (resize/compress to WebP) and commit to `/public` to avoid remote fetch delays.
- Missing or higher-quality maps (normal/specular/clouds) can be added to the manifest and SolarSystem will pick them up automatically if the `texture` property is updated in `src/lib/solarData.ts`.

Next steps (recommended):

1. Run `.\public\textures\planets\download-textures.ps1` from PowerShell to fetch textures.
2. Inspect downloaded assets and optimize (convert to webp, generate mipmaps, reduce resolution for mobile).
3. Integrate `SolarSystem` into an appropriate page or `UniverseViewer` (non-destructive) — currently it's additive.
4. Optionally refactor `SolarSystem` to expose more hooks (e.g., selection, camera focus) and add labels/UI overlays.
