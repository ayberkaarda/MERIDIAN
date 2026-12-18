import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RepeatWrapping, TextureLoader, type Group, type Mesh, type ShaderMaterial, type BufferGeometry } from 'three';
import { useMeridianStore } from '@/store';
import { getScenePhase, SUN_COVER_AT } from '../cameraPath';
import { setAnimating } from '../frameDemand';
import {
  ATMOSPHERE_SCALE,
  createAtmosphereMaterial,
  createPlanetMaterial,
  planetQuality,
  updatePlanetShading,
} from '../materials/planetMaterial';

const ROTATION_SPEED = 0.006;
const INITIAL_LONGITUDE = -2.58;
type PlanetMesh = Mesh<BufferGeometry, ShaderMaterial>;

export function Planet() {
  const tier = useMeridianStore((state) => state.tier);
  const [width, height] = planetQuality[tier];
  const root = useRef<Group>(null);
  const body = useRef<PlanetMesh>(null);
  const shell = useRef<PlanetMesh>(null);
  const canvas = useThree(({ gl }) => gl.domElement);
  const small = useThree(({ size, gl }) => size.width < 800 || gl.capabilities.maxTextureSize < 4096);
  const surface = useMemo(() => createPlanetMaterial(), []);
  const atmosphere = useMemo(() => createAtmosphereMaterial(), []);

  useEffect(() => {
    const uniform = body.current?.material.uniforms.uAtlas;
    if (!uniform) return;
    const source = small ? '/textures/earth-2048.webp' : '/textures/earth-4096.webp';
    let disposed = false;
    // A missing atlas leaves the still frame in place and the rest of the
    // scene usable. Scalar channels intentionally stay in NoColorSpace.
    const atlas = new TextureLoader().load(source, (map) => {
      if (disposed) return;
      map.wrapS = RepeatWrapping;
      map.anisotropy = 4;
      uniform.value = map;
    });
    return () => {
      disposed = true;
      uniform.value = null;
      atlas.dispose();
      delete canvas.dataset.earthReady;
    };
  }, [canvas, small]);
  useEffect(() => () => surface.dispose(), [surface]);
  useEffect(() => () => atmosphere.dispose(), [atmosphere]);
  useEffect(() => () => setAnimating('planet', false), []);

  useFrame(({ size }, delta) => {
    const state = useMeridianStore.getState();
    const phase = getScenePhase(state);
    const returning = phase === 'return';
    const covered = returning && !state.reducedMotion && state.themeProgress >= SUN_COVER_AT;
    const ground = body.current?.material;
    const air = shell.current?.material;
    const visible = !!ground?.uniforms.uAtlas?.value && !covered && (returning || (phase === 'path' && state.activeAct === 'departure'));
    if (root.current) root.current.visible = visible;
    const turning = visible && !state.reducedMotion;
    setAnimating('planet', turning);
    if (!visible || !ground || !air) return;
    const step = turning ? Math.min(delta, 0.1) : 0;
    if (body.current) body.current.rotation.y += ROTATION_SPEED * step;
    updatePlanetShading(ground, air, step, returning, size.height);
  });

  return (
    <group ref={root} rotation={[0.52, 0, -0.26, 'ZXY']}>
      <mesh ref={body} rotation={[0, INITIAL_LONGITUDE, 0]} material={surface}
        onAfterRender={() => {
          if (!canvas.hasAttribute('data-earth-ready')) canvas.setAttribute('data-earth-ready', '');
        }}
      >
        <sphereGeometry args={[1, width, height]} />
      </mesh>
      <mesh ref={shell} scale={ATMOSPHERE_SCALE} material={atmosphere} renderOrder={1}>
        <sphereGeometry args={[1, 64, 48]} />
      </mesh>
    </group>
  );
}
