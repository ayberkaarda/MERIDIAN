import { AdditiveBlending, ShaderMaterial, Vector3 } from 'three';
import type { DeviceTier } from '@/lib/tiers';
import planetVertex from '@/shaders/planet.vert';
import planetFragment from '@/shaders/planet.frag';
import atmosphereVertex from '@/shaders/atmosphere.vert';
import atmosphereFragment from '@/shaders/atmosphere.frag';

export const planetQuality: Record<DeviceTier, [number, number]> = {
  high: [224, 160],
  mid: [160, 112],
  low: [128, 96],
};

// The light grazes the upper left limb, leaving the cities on the near side in twilight.
export const PLANET_LIGHT_DIRECTION = new Vector3(-0.58, 0.815, -0.62).normalize();
export const ATMOSPHERE_SCALE = 1.32;

export function createPlanetMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: planetVertex,
    fragmentShader: planetFragment,
    uniforms: {
      uAtlas: { value: null },
      uLightDirection: { value: PLANET_LIGHT_DIRECTION },
      uTime: { value: 0 },
      uExposure: { value: 1 },
    },
    toneMapped: false,
  });
}

export function createAtmosphereMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: atmosphereVertex,
    fragmentShader: atmosphereFragment,
    uniforms: {
      uLightDirection: { value: PLANET_LIGHT_DIRECTION },
      uIntensity: { value: 1 },
      uTime: { value: 0 },
      uScreenHeight: { value: 900 },
      uShowOrbit: { value: 0 },
    },
    blending: AdditiveBlending,
    transparent: true,
    premultipliedAlpha: true,
    toneMapped: false,
    depthWrite: false,
  });
}

export function updatePlanetShading(
  surface: ShaderMaterial, atmosphere: ShaderMaterial, step: number, returning: boolean, height: number,
) {
  const { uExposure, uTime } = surface.uniforms;
  const { uIntensity, uShowOrbit, uScreenHeight, uTime: orbitTime } = atmosphere.uniforms;
  if (uExposure) uExposure.value = returning ? 0.16 : 1;
  if (uIntensity) uIntensity.value = returning ? 0.12 : 1;
  if (uShowOrbit) uShowOrbit.value = returning ? 0 : 1;
  if (uScreenHeight) uScreenHeight.value = height;
  if (uTime) uTime.value += step;
  if (orbitTime) orbitTime.value += step;
}
