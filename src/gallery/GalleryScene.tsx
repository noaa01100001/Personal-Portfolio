import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem } from '../types';
import { nav, SPACING, FIRST_Z, setMax, scrollBy } from './nav';

const ACCENT = '#c2284d';
const HALF_W = 4.2;
const HEIGHT = 5.6;

/* ---------- Textura segura: si la imagen falla, usa un placeholder ---------- */
const placeholder = (title: string) => {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 625;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 900, 625);
  grad.addColorStop(0, '#2a0a14');
  grad.addColorStop(1, '#0b0b0d');
  g.fillStyle = grad;
  g.fillRect(0, 0, 900, 625);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = '600 54px sans-serif';
  g.textAlign = 'center';
  g.fillText(title.split(' — ')[0].slice(0, 22), 450, 330);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const useSafeTexture = (url: string, title: string) => {
  const [tex, setTex] = useState<THREE.Texture>(() => placeholder(title));
  useEffect(() => {
    let alive = true;
    new THREE.TextureLoader().setCrossOrigin('anonymous').load(
      url,
      (t) => alive && setTex(t),
      undefined,
      () => console.warn('No se pudo cargar la imagen:', url),
    );
    return () => {
      alive = false;
    };
  }, [url]);
  return tex;
};

/* ---------- Cuadro (un proyecto) ---------- */
const Frame: React.FC<{
  project: ProjectItem;
  index: number;
  onSelect: (p: ProjectItem) => void;
}> = ({ project, index, onSelect }) => {
  const tex = useSafeTexture(project.image, project.title);
  const group = useRef<THREE.Group>(null!);
  const glow = useRef<THREE.MeshBasicMaterial>(null!);
  const [hover, setHover] = useState(false);

  const side = index % 2 === 0 ? -1 : 1; // -1 izquierda, 1 derecha
  const z = -(FIRST_Z + index * SPACING);
  const W = 3.6;
  const H = 2.5;

  // Recorte tipo "cover" para que la imagen no se deforme
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image as { width: number; height: number };
    if (!img) return;
    const ia = img.width / img.height;
    const fa = W / H;
    if (ia > fa) {
      tex.repeat.set(fa / ia, 1);
      tex.offset.set((1 - fa / ia) / 2, 0);
    } else {
      tex.repeat.set(1, ia / fa);
      tex.offset.set(0, (1 - ia / fa) / 2);
    }
  }, [tex]);

  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hover]);

  useFrame((_, dt) => {
    const targetOut = hover ? 0.35 : 0;
    group.current.position.x = THREE.MathUtils.damp(
      group.current.position.x,
      side * (HALF_W - 0.12) - side * targetOut,
      6,
      dt,
    );
    const s = hover ? 1.04 : 1;
    group.current.scale.x = THREE.MathUtils.damp(group.current.scale.x, s, 6, dt);
    group.current.scale.y = group.current.scale.x;
    glow.current.opacity = THREE.MathUtils.damp(glow.current.opacity, hover ? 0.9 : 0.0, 6, dt);
  });

  return (
    <group position={[0, 2.9, z]}>
      <group
        ref={group}
        position={[side * (HALF_W - 0.12), 0, 0]}
        rotation={[0, -side * Math.PI / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
      >
        {/* halo */}
        <mesh position={[0, 0, -0.05]}>
          <planeGeometry args={[W + 0.9, H + 0.9]} />
          <meshBasicMaterial ref={glow} color={ACCENT} transparent opacity={0} toneMapped={false} />
        </mesh>
        {/* marco */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[W + 0.32, H + 0.32, 0.18]} />
          <meshStandardMaterial color="#0b0b0b" roughness={0.35} metalness={0.6} />
        </mesh>
        {/* paspartú */}
        <mesh position={[0, 0, 0.095]}>
          <planeGeometry args={[W + 0.1, H + 0.1]} />
          <meshStandardMaterial color="#e9e4dc" roughness={0.9} />
        </mesh>
        {/* obra */}
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[W, H]} />
          <meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={hover ? 0.35 : 0.12} />
        </mesh>
        {/* placa */}
        <mesh position={[0, -H / 2 - 0.55, 0.05]}>
          <planeGeometry args={[1.1, 0.22]} />
          <meshStandardMaterial color="#c9a96a" metalness={0.8} roughness={0.35} />
        </mesh>
      </group>
      <pointLight
        position={[side * (HALF_W - 2.4), 2.4, 1.2]}
        intensity={hover ? 45 : 26}
        distance={11}
        decay={1.6}
        color="#fff1dc"
      />
    </group>
  );
};

/* ---------- Sala ---------- */
const Hall: React.FC<{ count: number }> = ({ count }) => {
  const length = FIRST_Z + count * SPACING + 10;
  const floorTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#0c0c0d';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,0.06)';
    g.lineWidth = 2;
    g.strokeRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(HALF_W, length / 2);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [length]);

  const zc = -length / 2 + 6;
  return (
    <group>
      {/* suelo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]}>
        <planeGeometry args={[HALF_W * 2, length]} />
        <meshStandardMaterial map={floorTex} roughness={0.25} metalness={0.5} />
      </mesh>
      {/* techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT, zc]}>
        <planeGeometry args={[HALF_W * 2, length]} />
        <meshStandardMaterial color="#070708" roughness={1} />
      </mesh>
      {/* paredes */}
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[0, -s * Math.PI / 2, 0]} position={[s * HALF_W, HEIGHT / 2, zc]}>
          <planeGeometry args={[length, HEIGHT]} />
          <meshStandardMaterial color="#121214" roughness={0.95} />
        </mesh>
      ))}
      {/* zócalo luminoso */}
      {[-1, 1].map((s) => (
        <mesh key={'b' + s} position={[s * (HALF_W - 0.02), 0.05, zc]}>
          <boxGeometry args={[0.04, 0.06, length]} />
          <meshBasicMaterial color={ACCENT} toneMapped={false} />
        </mesh>
      ))}
      {/* pared del fondo */}
      <mesh position={[0, HEIGHT / 2, -(length - 6)]}>
        <planeGeometry args={[HALF_W * 2, HEIGHT]} />
        <meshStandardMaterial color="#0d0d0f" roughness={1} />
      </mesh>
      {/* tira de luz del techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT - 0.02, zc]}>
        <planeGeometry args={[0.12, length]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  );
};

/* ---------- Cámara + entrada ---------- */
const Rig: React.FC<{ onActive: (i: number, progress: number) => void; count: number }> = ({ onActive, count }) => {
  const { camera, gl } = useThree();
  const last = useRef(-2);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const lastP = useRef(-1);

  useEffect(() => {
    setMax(count);
    const el = gl.domElement.parentElement!.parentElement!;
    const wheel = (e: WheelEvent) => {
      if (nav.locked) return;
      e.preventDefault();
      scrollBy(e.deltaY * 0.012);
    };
    const key = (e: KeyboardEvent) => {
      if (nav.locked) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) scrollBy(SPACING);
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) scrollBy(-SPACING);
    };
    let y0 = 0;
    const ts = (e: TouchEvent) => (y0 = e.touches[0].clientY);
    const tm = (e: TouchEvent) => {
      const y = e.touches[0].clientY;
      scrollBy((y0 - y) * 0.04);
      y0 = y;
    };
    const mm = (e: MouseEvent) => {
      nav.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      nav.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    window.addEventListener('mousemove', mm);
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchmove', tm, { passive: true });
    return () => {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      window.removeEventListener('mousemove', mm);
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchmove', tm);
    };
  }, [count, gl]);

  useFrame((_, dt) => {
    nav.current = THREE.MathUtils.damp(nav.current, nav.target, 3.2, dt);
    const z = -nav.current;
    // bamboleo suave + paralaje del ratón
    const t = performance.now() / 1000;
    camera.position.set(
      THREE.MathUtils.damp(camera.position.x, nav.mouseX * 0.6, 3, dt),
      2.7 + Math.sin(t * 0.9) * 0.015 - nav.mouseY * 0.15,
      z,
    );
    yawRef.current = THREE.MathUtils.damp(yawRef.current, -nav.mouseX * 0.55, 4, dt);
    pitchRef.current = THREE.MathUtils.damp(pitchRef.current, -nav.mouseY * 0.18, 4, dt);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitchRef.current, yawRef.current, 0);

    // cuadro más cercano
    const idx = Math.round((nav.current + 3 - FIRST_Z) / SPACING);
    const clamped = Math.max(-1, Math.min(count, idx));
    const p = Math.round((nav.current / nav.max) * 1000) / 1000;
    if (clamped !== last.current || p !== lastP.current) {
      last.current = clamped;
      lastP.current = p;
      onActive(clamped, p);
    }
  });
  return null;
};

export const GalleryScene: React.FC<{
  projects: ProjectItem[];
  onSelect: (p: ProjectItem) => void;
  onActive: (i: number, progress: number) => void;
}> = ({ projects, onSelect, onActive }) => (
  <Canvas
    dpr={[1, 1.75]}
    camera={{ fov: 62, near: 0.1, far: 80, position: [0, 2.7, 0] }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
    style={{ position: 'fixed', inset: 0 }}
  >
    <color attach="background" args={['#030303']} />
    <fog attach="fog" args={['#030303', 6, 34]} />
    <ambientLight intensity={0.35} />
    <Suspense fallback={null}>
      <Hall count={projects.length} />
      {projects.map((p, i) => (
        <Frame key={p.id} project={p} index={i} onSelect={onSelect} />
      ))}
    </Suspense>
    <Rig count={projects.length} onActive={onActive} />
  </Canvas>
);
