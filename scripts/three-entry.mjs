// FOUNDER cover. Rebuild with three@0.187.0 and rolldown@1.2.16 available locally:
// rolldown scripts/three-entry.mjs -f esm -p browser --minify -o js/vendor/three-r187.min.js
// Distribute the matching three package LICENSE alongside the bundle.
export {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, Float32BufferAttribute,
  Mesh, ShaderMaterial, DoubleSide, AdditiveBlending, Vector2
} from 'three';
