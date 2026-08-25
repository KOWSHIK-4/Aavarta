import { useRef, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useThree, useLoader } from '@react-three/fiber';
import { OrbitControls, Stars, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { ArtLocation } from '../../types/location';
import { locations } from '../../data/locations';
import { latLonToVector3, GLOBE_RADIUS } from '../../utils/geo';
import {
  useCountryBorders,
  useIndiaStates,
  type BoundaryPolygon,
} from '../../hooks/useGeoJsonData';

const EARTH_TEXTURE_URL =
  'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const EARTH_BUMP_URL =
  'https://unpkg.com/three-globe/example/img/earth-topology.png';

/* ─── Shared geometry & materials (created once) ─── */

const DOT_RADIUS = 0.005;
const GLOW_RADIUS = 0.009;
const MARKER_SEGMENTS = 10;

const dotGeometry = new THREE.SphereGeometry(DOT_RADIUS, MARKER_SEGMENTS, MARKER_SEGMENTS);
const glowGeometry = new THREE.SphereGeometry(GLOW_RADIUS, MARKER_SEGMENTS, MARKER_SEGMENTS);

const dotMaterial = new THREE.MeshBasicMaterial({ color: '#00e5ff' });
const glowMaterial = new THREE.MeshBasicMaterial({
  color: '#00e5ff',
  transparent: true,
  opacity: 0.18,
  depthWrite: false,
});

const hoverDotMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const hoverGlowMaterial = new THREE.MeshBasicMaterial({
  color: '#00e5ff',
  transparent: true,
  opacity: 0.4,
  depthWrite: false,
});

/* ─── Pre-computed marker positions (computed once, never recomputed) ─── */

const markerData: { loc: ArtLocation; pos: [number, number, number] }[] =
  locations.map((loc) => {
    const v = latLonToVector3(loc.latitude, loc.longitude, GLOBE_RADIUS + 0.012);
    return { loc, pos: [v.x, v.y, v.z] as [number, number, number] };
  });

/* ─── Earth sphere with satellite texture ─── */

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);

  const [colorMap, bumpMap] = useLoader(THREE.TextureLoader, [
    EARTH_TEXTURE_URL,
    EARTH_BUMP_URL,
  ]);

  useEffect(() => {
    colorMap.colorSpace = THREE.SRGBColorSpace;
  }, [colorMap]);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[GLOBE_RADIUS, 128, 64]} />
      <meshPhongMaterial
        map={colorMap}
        bumpMap={bumpMap}
        bumpScale={0.02}
        specular={new THREE.Color('#333333')}
        shininess={15}
      />
    </mesh>
  );
}

/* ─── Atmosphere glow ─── */

function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS + 0.06, 64, 64]} />
      <meshBasicMaterial
        color="#4fc3f7"
        transparent
        opacity={0.12}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

/* ─── Boundary lines renderer ─── */

function BoundaryLines({
  polygons,
  color,
  opacity,
  elevation,
}: {
  polygons: BoundaryPolygon[];
  color: string;
  opacity: number;
  elevation: number;
}) {
  const linesArray = useMemo(() => {
    return polygons.map((coords) => {
      return coords.map(([lat, lon]) => {
        const v = latLonToVector3(lat, lon, GLOBE_RADIUS + elevation);
        return [v.x, v.y, v.z] as [number, number, number];
      });
    });
  }, [polygons, elevation]);

  return (
    <group>
      {linesArray.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color={color}
          lineWidth={0.6}
          transparent
          opacity={opacity}
        />
      ))}
    </group>
  );
}

/* ─── Location markers (optimized: shared geometry, no React state during hover) ─── */

function Markers({
  onHover,
  onSelect,
}: {
  onHover: (loc: ArtLocation | null) => void;
  onSelect: (loc: ArtLocation) => void;
}) {
  const hoveredId = useRef<string | null>(null);
  const dotRefs = useRef<Map<string, THREE.Mesh>>(new Map());
  const glowRefs = useRef<Map<string, THREE.Mesh>>(new Map());
  const onHoverRef = useRef(onHover);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onHoverRef.current = onHover;
  }, [onHover]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const setHovered = (loc: ArtLocation | null) => {
    const id = loc?.id ?? null;
    if (id === hoveredId.current) return;

    // unhover previous
    const prevId = hoveredId.current;
    if (prevId) {
      const d = dotRefs.current.get(prevId);
      const g = glowRefs.current.get(prevId);
      if (d) d.material = dotMaterial;
      if (g) {
        g.material = glowMaterial;
        g.scale.setScalar(1);
      }
    }

    // hover new
    hoveredId.current = id;
    if (id) {
      const d = dotRefs.current.get(id);
      const g = glowRefs.current.get(id);
      if (d) d.material = hoverDotMaterial;
      if (g) {
        g.material = hoverGlowMaterial;
        g.scale.setScalar(1.6);
      }
    }

    onHoverRef.current(loc);
  };

  return (
    <group>
      {markerData.map(({ loc, pos }) => (
        <group key={loc.id} position={pos}>
          {/* dot */}
          <mesh
            ref={(m) => {
              if (m) dotRefs.current.set(loc.id, m);
            }}
            geometry={dotGeometry}
            material={dotMaterial}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(loc);
            }}
            onPointerOut={() => setHovered(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectRef.current(loc);
            }}
          />
          {/* glow */}
          <mesh
            ref={(m) => {
              if (m) glowRefs.current.set(loc.id, m);
            }}
            geometry={glowGeometry}
            material={glowMaterial}
          />
        </group>
      ))}
    </group>
  );
}

/* ─── Camera: focus on India at startup ─── */

function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    const target = latLonToVector3(20, 78, GLOBE_RADIUS * 2.6);
    camera.position.set(target.x, target.y, target.z);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

/* ─── Scene: textured globe + boundaries + markers ─── */

function Scene({
  onHover,
  onSelect,
}: {
  onHover: (loc: ArtLocation | null) => void;
  onSelect: (loc: ArtLocation) => void;
}) {
  const countryBorders = useCountryBorders();
  const indiaStates = useIndiaStates();

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 3, 5]} intensity={1.5} />
      <directionalLight position={[-3, -2, -3]} intensity={0.3} />

      {/* Stars */}
      <Stars radius={100} depth={50} count={5000} factor={4} fade speed={1} />

      {/* Camera */}
      <CameraController />

      {/* Orbit controls — rotateSpeed 1.0 for responsive drag */}
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        autoRotate={false}
        minDistance={GLOBE_RADIUS * 1.3}
        maxDistance={GLOBE_RADIUS * 4}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI - 0.1}
        rotateSpeed={1.0}
        zoomSpeed={0.8}
        enableDamping={true}
        dampingFactor={0.08}
      />

      {/* Globe group — no rotation needed; latLonToVector3 matches Three.js sphere UV layout */}
      <group>
        {/* Earth sphere */}
        <Suspense fallback={
          <mesh>
            <sphereGeometry args={[GLOBE_RADIUS, 64, 32]} />
            <meshBasicMaterial color="#1a3a5c" />
          </mesh>
        }>
          <Earth />
        </Suspense>

        {/* Atmosphere */}
        <Atmosphere />

        {/* Country boundaries — fetched from Natural Earth via CDN */}
        <BoundaryLines
          polygons={countryBorders}
          color="#ffffff"
          opacity={0.35}
          elevation={0.003}
        />

        {/* India state boundaries */}
        <BoundaryLines
          polygons={indiaStates}
          color="#00e5ff"
          opacity={0.3}
          elevation={0.004}
        />

        {/* Location markers */}
        <Markers onHover={onHover} onSelect={onSelect} />
      </group>
    </>
  );
}

/* ─── Loading fallback ─── */

function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[GLOBE_RADIUS, 64, 32]} />
      <meshBasicMaterial color="#1a3a5c" />
    </mesh>
  );
}

/* ─── Main export ─── */

export default function GlobeScene({
  onHover,
  onSelect,
}: {
  onHover: (loc: ArtLocation | null) => void;
  onSelect: (loc: ArtLocation) => void;
}) {
  return (
    <Canvas
      camera={{ fov: 50, near: 0.1, far: 200 }}
      gl={{ antialias: true, alpha: false }}
      style={{ background: '#000000' }}
    >
      <color attach="background" args={['#000000']} />
      <Suspense fallback={<LoadingFallback />}>
        <Scene onHover={onHover} onSelect={onSelect} />
      </Suspense>
    </Canvas>
  );
}
