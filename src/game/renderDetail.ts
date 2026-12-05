import * as THREE from 'three';

/**
 * Small, shared material/geometry enrichments for the blocky runtime models.
 * Everything here is generated at runtime: no extra assets, no per-frame cost.
 */

export interface FacetOptions {
  /** Brightness spread between downward and upward faces. */
  contrast?: number;
  /** Tiny random per-face brightness jitter. */
  jitter?: number;
  /** Slight warm/cool split between faces pointing on X/Z. */
  tint?: number;
}

/**
 * Adds subtle per-face vertex colours so large flat surfaces read as facets
 * instead of one washed-out block. The material must set `vertexColors = true`.
 * Returns a non-indexed geometry when the input was indexed.
 */
export function addFacetShading(
  geometry: THREE.BufferGeometry,
  { contrast = 0.16, jitter = 0.022, tint = 0.018 }: FacetOptions = {},
): THREE.BufferGeometry {
  if (!geometry.getAttribute('position') || geometry.getAttribute('color')) return geometry;

  const geo = geometry.index ? geometry.toNonIndexed() : geometry;
  const position = geo.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const color = new THREE.Color();

  for (let i = 0; i + 2 < position.count; i += 3) {
    a.fromBufferAttribute(position, i);
    b.fromBufferAttribute(position, i + 1);
    c.fromBufferAttribute(position, i + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    normal.crossVectors(ab, ac);
    if (normal.lengthSq() < 1e-10) normal.set(0, 1, 0);
    else normal.normalize();

    const up = normal.y * 0.5 + 0.5;
    const hash = Math.abs(Math.sin((i / 3) * 12.9898 + normal.x * 7.233 + normal.z * 3.117) * 43758.5453) % 1;
    const shade = 1 - contrast * 0.5 + contrast * (up * 0.78 + hash * 0.22);
    const warm = 1 + normal.x * tint;
    const cool = 1 - normal.z * tint;
    const j = (hash - 0.5) * jitter;

    color.setRGB(
      Math.min(1, Math.max(0.72, shade * warm + j)),
      Math.min(1, Math.max(0.72, shade + j)),
      Math.min(1, Math.max(0.72, shade * cool + j)),
    );
    for (let k = 0; k < 3; k++) {
      colors[(i + k) * 3] = color.r;
      colors[(i + k) * 3 + 1] = color.g;
      colors[(i + k) * 3 + 2] = color.b;
    }
  }

  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geo;
}

/**
 * Adds a restrained view-space Fresnel rim to a standard material. This is
 * what separates dark clothing / barrels from the dark room without another
 * light pass, and it is cheap enough for every character instance.
 */
export function addRimLight(
  material: THREE.MeshStandardMaterial,
  color: THREE.ColorRepresentation,
  strength = 0.18,
): void {
  if (material.userData.lowpolyRim) return;
  material.userData.lowpolyRim = true;
  const rimColor = new THREE.Color(color);

  material.onBeforeCompile = shader => {
    shader.uniforms.rimColor = { value: rimColor };
    shader.uniforms.rimStrength = { value: strength };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 rimColor;\nuniform float rimStrength;',
      )
      .replace(
        '#include <output_fragment>',
        `float lowpolyRim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.35);
        outgoingLight += rimColor * (lowpolyRim * rimStrength);
        #include <output_fragment>`,
      );
  };
  // All instances share the same program; the colour/strength are uniforms.
  material.customProgramCacheKey = () => 'lowpoly-rim-v1';
  material.needsUpdate = true;
}
