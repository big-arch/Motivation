// FOUNDER cover and notebook. Rebuild with three@0.187.0 and esbuild@0.28.2:
// esbuild scripts/three-entry.mjs --bundle --format=esm --platform=browser --minify --outfile=js/vendor/three-r187.min.js
// Distribute the matching three package LICENSE alongside the bundle.
export {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Mesh, ShaderMaterial, DoubleSide, AdditiveBlending, Vector2,
  Group, BoxGeometry, PlaneGeometry, CanvasTexture, MeshStandardMaterial, MeshBasicMaterial,
  SRGBColorSpace, CylinderGeometry, SphereGeometry, DirectionalLight, HemisphereLight, BackSide,
  PCFShadowMap, Raycaster, Vector3, Color, Shape, ExtrudeGeometry
} from 'three';
