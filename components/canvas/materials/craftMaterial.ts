import {
  Color,
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
  type Matrix4,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { DeviceTier } from '@/lib/tiers';

export interface CraftQuality {
  /** Radial segments of round hull sections. */
  radialSegments: number;
  /** Torus segments of the docking ring: around the ring and around the tube. */
  ringSegments: readonly [number, number];
  /** Antenna, struts and the secondary tank only exist above the low tier. */
  details: boolean;
  /** MeshPhysicalMaterial with anisotropy, or a plain standard material. */
  physical: boolean;
}

// Preserve round silhouettes at close range, even on smaller screens.
export const craftQuality: Record<DeviceTier, CraftQuality> = {
  high: { radialSegments: 48, ringSegments: [64, 12], details: true, physical: true },
  mid: { radialSegments: 32, ringSegments: [48, 8], details: true, physical: true },
  low: { radialSegments: 24, ringSegments: [32, 6], details: false, physical: false },
};

export type CraftFinish = 'hull' | 'radiator' | 'dark' | 'insulation';

interface FinishDefinition {
  color: string;
  roughness: number;
  metalness: number;
  /** Strength of the brushed highlight along the UV tangent. */
  anisotropy: number;
  anisotropyRotation: number;
}

/** Pale ceramic hull, indigo panels, steel fittings and copper insulation. */
const FINISHES: Record<CraftFinish, FinishDefinition> = {
  hull: { color: '#adbacc', roughness: 0.64, metalness: 0.22, anisotropy: 0.22, anisotropyRotation: 0 },
  radiator: { color: '#274788', roughness: 0.34, metalness: 0.26, anisotropy: 0.32, anisotropyRotation: Math.PI / 2 },
  insulation: { color: '#f58a39', roughness: 0.44, metalness: 0.42, anisotropy: 0.25, anisotropyRotation: 0 },
  dark: { color: '#22344b', roughness: 0.36, metalness: 0.58, anisotropy: 0.12, anisotropyRotation: 0 },
};

/** Key: neutral white from above the docking end, on the camera side of the sweep. */
export const CRAFT_KEY = { color: new Color('#f3efe8'), intensity: 2.8, position: [-6, 7, 5] as const };
/** Fill: cool and low, from the opposite flank (--cool, desaturated). */
export const CRAFT_FILL = { color: new Color('#8dbfff'), intensity: 0.86, position: [6, -3, 3] as const };
/** Rim: strong and from behind the radiator plane, so the mid sweep reads as a backlit silhouette. */
export const CRAFT_RIM = { color: new Color('#ffffff'), intensity: 3.6, position: [1.5, 3, -8] as const };

/*
 * Values shared by every craft program. The rim light alone barely reaches a
 * silhouette under flat shading, so a facet-wise Fresnel term on the rim side
 * carries the edge. The wash blends the final (display-space) colour into the
 * light page colour, so the craft dissolves into the filling sun disc while
 * staying opaque: no sorting artefacts and no program switch.
 */
const craftUniforms = {
  uRimDirection: { value: new Vector3(0, 0, -1) },
  uRimColor: { value: new Color('#92c9ff') },
  uRimStrength: { value: 0.5 },
  uWash: { value: 0 },
  /** --bg-light in display space: compared against the final output colour. */
  uWashColor: { value: new Vector3(0xf4 / 255, 0xf1 / 255, 0xea / 255) },
};

const RIM_STRENGTH = 0.72;
const rimWorldDirection = new Vector3();

/**
 * Per-frame update for all craft materials: rim direction in view space (from a
 * craft-local light position and the craft yaw), rim gain and wash amount.
 */
export function updateCraftShading(viewMatrix: Matrix4, craftYaw: number, rimGain: number, wash: number): void {
  const [x, y, z] = CRAFT_RIM.position;
  const cos = Math.cos(craftYaw);
  const sin = Math.sin(craftYaw);
  rimWorldDirection.set(x * cos + z * sin, y, -x * sin + z * cos).normalize();
  craftUniforms.uRimDirection.value.copy(rimWorldDirection).transformDirection(viewMatrix);
  craftUniforms.uRimStrength.value = RIM_STRENGTH * rimGain;
  craftUniforms.uWash.value = wash;
}

const RIM_CHUNK = /* glsl */ `
  float craftFacing = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  float craftRimSide = smoothstep(-0.15, 0.6, dot(normal, uRimDirection));
  outgoingLight += uRimColor * (uRimStrength * craftFacing * craftFacing * craftFacing * craftRimSide);
  #include <opaque_fragment>`;

const WASH_CHUNK = /* glsl */ `#include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uWashColor, uWash);`;

// Filter the radiator seams over a pixel so they remain stable edge-on.
const PANEL_CHUNK = /* glsl */ `
  vec2 cells = vPanel * vec2(3.0, 12.0);
  vec2 widthPx = max(fwidth(cells), vec2(0.0001));
  vec2 dist = abs(fract(cells + 0.5) - 0.5);
  vec2 seam = 1.0 - smoothstep(vec2(0.009), vec2(0.014) + widthPx, dist);
  seam *= 1.0 - smoothstep(0.25, 0.65, widthPx);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.57, 0.77), 0.48 * max(seam.x, seam.y));`;

function extendCraftShader(shader: WebGLProgramParametersWithUniforms, finish: CraftFinish): void {
  if (finish === 'radiator') {
    shader.vertexShader = 'varying vec2 vPanel;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vPanel = uv;'
    );
    shader.fragmentShader = 'varying vec2 vPanel;\n' + shader.fragmentShader.replace('#include <map_fragment>', PANEL_CHUNK);
  }
  Object.assign(shader.uniforms, craftUniforms);
  shader.fragmentShader = shader.fragmentShader
    .replace(
      'void main() {',
      'uniform vec3 uRimDirection;\nuniform vec3 uRimColor;\nuniform float uRimStrength;\nuniform float uWash;\nuniform vec3 uWashColor;\nvoid main() {',
    )
    .replace('#include <opaque_fragment>', RIM_CHUNK)
    .replace('#include <colorspace_fragment>', WASH_CHUNK);
}

/** Matte craft material: smooth curved surfaces, subtle anisotropy above the low tier. */
export function createCraftMaterial(finish: CraftFinish, quality: CraftQuality): MeshStandardMaterial {
  const definition = FINISHES[finish];
  const shared = {
    color: new Color(definition.color),
    roughness: definition.roughness,
    metalness: definition.metalness,
    // The open engine bell is seen from inside on the aft half of the sweep.
    ...(finish === 'dark' ? { side: DoubleSide } : {}),
  };
  const material = quality.physical
    ? new MeshPhysicalMaterial({
        ...shared,
        anisotropy: definition.anisotropy,
        anisotropyRotation: definition.anisotropyRotation,
      })
    : new MeshStandardMaterial(shared);
  material.onBeforeCompile = (shader) => extendCraftShader(shader, finish);
  material.customProgramCacheKey = () => `meridian-craft-${finish}`;
  return material;
}
