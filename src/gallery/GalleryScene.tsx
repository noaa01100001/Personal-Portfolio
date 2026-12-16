import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ProjectItem, SkillCategory } from '../types';
import { nav, SPACING, FIRST_Z, setMax, scrollBy } from './nav';

export const HALF_W = 5.2;
export const HEIGHT = 5.4;
const PANEL_DEPTH = 0.5;
const PALETTE = ['#e8621a', '#e0457b', '#f2c200', '#2aa7a0', '#6a5acd', '#d94f3d', '#3b82c4', '#7aa63a'];
const INK = '#2a1d16';

const zOf = (slot: number) => -(FIRST_Z + slot * SPACING);
const sideOf = (slot: number) => (slot % 2 === 0 ? -1 : 1);

/* ---------- utilidades de texto en canvas ---------- */
const wrap = (g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines = 99) => {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxW && line) {
      lines++;
      if (lines >= maxLines) {
        g.fillText(line + '…', x, y);
        return y + lh;
      }
      g.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  g.fillText(line, x, y);
  return y + lh;
};

const makeTexture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const useFontsReady = () => {
  const [ready, setReady] = useState(0);
  useEffect(() => {
    Promise.all([
      document.fonts.load('600 40px Syne'),
      document.fonts.load('400 30px "Plus Jakarta Sans"'),
      document.fonts.load('italic 30px "Instrument Serif"'),
    ])
      .catch(() => {})
      .then(() => setReady(1));
  }, []);
  return ready;
};

/* ---------- textura segura ---------- */
const placeholder = (title: string) =>
  makeTexture(900, 625, (g) => {
    const grad = g.createLinearGradient(0, 0, 900, 625);
    grad.addColorStop(0, '#e0457b');
    grad.addColorStop(1, '#e8621a');
    g.fillStyle = grad;
    g.fillRect(0, 0, 900, 625);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = '600 54px sans-serif';
    g.textAlign = 'center';
    g.fillText(title.split(' — ')[0].slice(0, 22), 450, 330);
  });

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

/* ---------- Pared con panel de color (tipo tabique de museo) ---------- */
const WallPanel: React.FC<{ slot: number; color: string; children?: React.ReactNode }> = ({ slot, color, children }) => {
  const side = sideOf(slot);
  const tint = useMemo(() => new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.28), [color]);
  return (
    <group position={[side * HALF_W, 0, zOf(slot)]} rotation={[0, -side * Math.PI / 2, 0]}>
      <mesh position={[0, (HEIGHT - 0.3) / 2, PANEL_DEPTH / 2]}>
        <boxGeometry args={[SPACING - 0.4, HEIGHT - 0.3, PANEL_DEPTH]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.7, PANEL_DEPTH + 0.004]}>
        <circleGeometry args={[2.9, 64]} />
        <meshStandardMaterial color={tint} roughness={0.85} />
      </mesh>
      <group position={[0, 0, PANEL_DEPTH + 0.01]}>{children}</group>
    </group>
  );
};

/* ---------- Cuadro (un proyecto) ---------- */
const Frame: React.FC<{
  project: ProjectItem;
  slot: number;
  fonts: number;
  onSelect: (p: ProjectItem) => void;
}> = ({ project, slot, fonts, onSelect }) => {
  const tex = useSafeTexture(project.image, project.title);
  const art = useRef<THREE.Group>(null!);
  const [hover, setHover] = useState(false);
  const side = sideOf(slot);
  const color = PALETTE[slot % PALETTE.length];
  const W = 3.3;
  const H = 2.4;

  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image as { width: number; height: number } | undefined;
    if (!img || tex.userData.fitted) return;
    const ia = img.width / img.height;
    const fa = W / H;
    if (ia > fa) {
      tex.repeat.set(fa / ia, 1);
      tex.offset.set((1 - fa / ia) / 2, 0);
    } else {
      tex.repeat.set(1, ia / fa);
      tex.offset.set(0, (1 - ia / fa) / 2);
    }
    tex.userData.fitted = true;
  }, [tex]);

  const label = useMemo(
    () =>
      makeTexture(512, 700, (g) => {
        g.fillStyle = '#fbf8f3';
        g.fillRect(0, 0, 512, 700);
        g.fillStyle = color;
        g.fillRect(40, 44, 70, 6);
        g.fillStyle = color;
        g.font = '600 26px "Plus Jakarta Sans", sans-serif';
        g.fillText(`${String(slot + 1).padStart(2, '0')} · ${project.year}`, 40, 100);
        g.fillStyle = INK;
        g.font = '600 46px Syne, sans-serif';
        let y = wrapY(g, project.title.split(' — ')[0], 40, 160, 430, 54, 3);
        g.fillStyle = 'rgba(42,29,22,0.72)';
        g.font = '400 24px "Plus Jakarta Sans", sans-serif';
        y = wrap(g, project.tagline, 40, y + 14, 430, 34, 6);
        g.fillStyle = color;
        g.font = '600 20px "Plus Jakarta Sans", sans-serif';
        wrap(g, project.tags.slice(0, 4).join('  ·  '), 40, Math.min(y + 20, 640), 430, 28, 2);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project, color, slot, fonts],
  );

  useEffect(() => {
    document.body.style.cursor = hover ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hover]);

  useFrame((_, dt) => {
    art.current.position.z = THREE.MathUtils.damp(art.current.position.z, hover ? 0.28 : 0, 6, dt);
    const s = THREE.MathUtils.damp(art.current.scale.x, hover ? 1.04 : 1, 6, dt);
    art.current.scale.set(s, s, 1);
  });

  const lx = -side * (W / 2 + 1.15);
  return (
    <WallPanel slot={slot} color={color}>
      {/* cartela */}
      <mesh position={[lx, 2.55, 0.01]}>
        <planeGeometry args={[1.55, 2.1]} />
        <meshStandardMaterial map={label} roughness={0.9} />
      </mesh>
      {/* obra */}
      <group
        ref={art}
        position={[-lx * 0.0 + side * 0.0 + (side * 0.55), 2.75, 0]}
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
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[W + 0.42, H + 0.42, 0.14]} />
          <meshStandardMaterial color="#b98a3e" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.145]}>
          <planeGeometry args={[W + 0.16, H + 0.16]} />
          <meshStandardMaterial color="#f4efe6" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.15]}>
          <planeGeometry args={[W, H]} />
          <meshStandardMaterial map={tex} roughness={0.5} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={hover ? 0.3 : 0.08} />
        </mesh>
      </group>
      {/* banco */}
      <mesh position={[-side * 0 + 0, 0.25, 1.6]}>
        <boxGeometry args={[2.2, 0.08, 0.7]} />
        <meshStandardMaterial color="#c9a678" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.11, 1.6]}>
        <boxGeometry args={[2.0, 0.22, 0.5]} />
        <meshStandardMaterial color="#2a1d16" roughness={0.8} />
      </mesh>
    </WallPanel>
  );
};

function wrapY(g: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines: number) {
  return wrap(g, text, x, y, maxW, lh, maxLines);
}

/* ---------- Panel de habilidades ---------- */
const LEVEL: Record<string, number> = { Expert: 4, Advanced: 3, Proficient: 2, Exploring: 1 };

const SkillWall: React.FC<{ cat: SkillCategory; slot: number; k: number; fonts: number }> = ({ cat, slot, k, fonts }) => {
  const color = PALETTE[(k + 3) % PALETTE.length];
  const side = sideOf(slot);
  const board = useMemo(
    () =>
      makeTexture(1024, 1100, (g) => {
        g.fillStyle = '#fbf8f3';
        g.fillRect(0, 0, 1024, 1100);
        g.fillStyle = color;
        g.fillRect(60, 70, 110, 8);
        g.font = '600 28px "Plus Jakarta Sans", sans-serif';
        g.fillText(`STACK · ${String(k + 1).padStart(2, '0')}`, 60, 130);
        g.fillStyle = INK;
        g.font = '600 66px Syne, sans-serif';
        let y = wrap(g, cat.title, 60, 215, 900, 74, 2);
        g.fillStyle = 'rgba(42,29,22,0.7)';
        g.font = '400 28px "Plus Jakarta Sans", sans-serif';
        y = wrap(g, cat.description, 60, y + 6, 900, 38, 3);
        y += 24;
        const rows = cat.skills.slice(0, 9);
        const step = Math.min(70, (1040 - y) / rows.length);
        rows.forEach((s) => {
          g.fillStyle = 'rgba(42,29,22,0.12)';
          g.fillRect(60, y - 36, 904, 2);
          g.fillStyle = INK;
          g.font = '600 31px "Plus Jakarta Sans", sans-serif';
          g.fillText(s.name.length > 30 ? s.name.slice(0, 29) + '…' : s.name, 60, y);
          const lv = LEVEL[s.level] ?? 2;
          for (let d = 0; d < 4; d++) {
            g.beginPath();
            g.arc(790 + d * 40, y - 11, 12, 0, Math.PI * 2);
            g.fillStyle = d < lv ? color : 'rgba(42,29,22,0.14)';
            g.fill();
          }
          y += step;
        });
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cat, color, k, fonts],
  );
  return (
    <WallPanel slot={slot} color={color}>
      <group position={[side * 0.0, 2.75, 0]}>
        <mesh position={[0, 0, 0.08]}>
          <boxGeometry args={[3.9, 4.1, 0.1]} />
          <meshStandardMaterial color="#b98a3e" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[3.72, 3.92]} />
          <meshStandardMaterial map={board} roughness={0.9} />
        </mesh>
      </group>
    </WallPanel>
  );
};

/* ---------- Cartel de sala ---------- */
const RoomTitle: React.FC<{ slot: number; fonts: number; title: string; sub: string }> = ({ slot, fonts, title, sub }) => {
  const side = sideOf(slot);
  const tex = useMemo(
    () =>
      makeTexture(1400, 700, (g) => {
        g.clearRect(0, 0, 1400, 700);
        g.fillStyle = '#fbf8f3';
        g.font = '600 150px Syne, sans-serif';
        wrap(g, title, 60, 300, 1280, 160, 2);
        g.font = 'italic 64px "Instrument Serif", Georgia, serif';
        g.fillText(sub, 60, 600);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [title, sub, fonts],
  );
  return (
    <WallPanel slot={slot} color="#2a1d16">
      <mesh position={[0, 2.75, 0.01]}>
        <planeGeometry args={[6.8, 3.4]} />
        <meshBasicMaterial map={tex} transparent />
      </mesh>
    </WallPanel>
  );
};

/* ---------- Sala ---------- */
const Hall: React.FC<{ slots: number }> = ({ slots }) => {
  const length = FIRST_Z + slots * SPACING + 10;
  const zc = -length / 2 + 6;

  const floorTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d')!;
    g.fillStyle = '#b8793a';
    g.fillRect(0, 0, 512, 512);
    const cols = ['#b8793a', '#c4853f', '#a96d33', '#bf7f3b', '#b07236'];
    // espiga simplificada: tablones en ladrillo alternados 45°
    const pw = 128, ph = 32;
    for (let r = 0; r < 16; r++) {
      for (let q = -1; q < 5; q++) {
        const x = q * pw + (r % 2) * (pw / 2);
        g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        g.fillRect(x, r * ph, pw, ph);
        g.strokeStyle = 'rgba(60,30,10,0.35)';
        g.lineWidth = 2;
        g.strokeRect(x, r * ph, pw, ph);
        g.strokeStyle = 'rgba(255,230,190,0.07)';
        g.beginPath();
        g.moveTo(x + 6, r * ph + 10);
        g.lineTo(x + pw - 6, r * ph + 12);
        g.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set((HALF_W * 2) / 4, length / 4);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [length]);

  const beams = useMemo(() => Array.from({ length: Math.ceil(length / 6) }, (_, i) => -i * 6 + 2), [length]);
  const lights = useMemo(() => Array.from({ length: Math.ceil(length / 3.5) }, (_, i) => -i * 3.5), [length]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]}>
        <planeGeometry args={[HALF_W * 2, length]} />
        <meshStandardMaterial map={floorTex} roughness={0.38} metalness={0.08} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT, zc]}>
        <planeGeometry args={[HALF_W * 2, length]} />
        <meshStandardMaterial color="#f1ece3" roughness={1} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh rotation={[0, -s * Math.PI / 2, 0]} position={[s * HALF_W, HEIGHT / 2, zc]}>
            <planeGeometry args={[length, HEIGHT]} />
            <meshStandardMaterial color="#f4efe6" roughness={0.95} />
          </mesh>
          <mesh position={[s * (HALF_W - 0.04), 0.09, zc]}>
            <boxGeometry args={[0.08, 0.18, length]} />
            <meshStandardMaterial color="#e7dfd2" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, HEIGHT / 2, -(length - 6)]}>
        <planeGeometry args={[HALF_W * 2, HEIGHT]} />
        <meshStandardMaterial color="#f4efe6" roughness={1} />
      </mesh>
      {beams.map((z) => (
        <mesh key={z} position={[0, HEIGHT - 0.22, z]}>
          <boxGeometry args={[HALF_W * 2, 0.44, 0.35]} />
          <meshStandardMaterial color="#e6dfd2" roughness={1} />
        </mesh>
      ))}
      {/* rieles y focos */}
      {[-1, 1].map((s) => (
        <mesh key={'r' + s} position={[s * 3.3, HEIGHT - 0.5, zc]}>
          <boxGeometry args={[0.07, 0.05, length]} />
          <meshStandardMaterial color="#1b1b1b" />
        </mesh>
      ))}
      {lights.map((z) =>
        [-1, 1].map((s) => (
          <group key={z + ':' + s} position={[s * 3.3, HEIGHT - 0.62, z]} rotation={[0, 0, s * 0.35]}>
            <mesh>
              <cylinderGeometry args={[0.1, 0.13, 0.22, 12]} />
              <meshStandardMaterial color="#1b1b1b" />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <circleGeometry args={[0.1, 12]} />
              <meshBasicMaterial color="#fff6df" />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
};

/* ---------- Cámara + entrada ---------- */
const Rig: React.FC<{ onActive: (i: number, progress: number) => void; slots: number }> = ({ onActive, slots }) => {
  const { camera, gl } = useThree();
  const last = useRef(-2);
  const lastP = useRef(-1);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);

  useEffect(() => {
    setMax(slots);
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
  }, [slots, gl]);

  useFrame((_, dt) => {
    nav.current = THREE.MathUtils.damp(nav.current, nav.target, 3.2, dt);
    const t = performance.now() / 1000;
    camera.position.set(
      THREE.MathUtils.damp(camera.position.x, nav.mouseX * 0.5, 3, dt),
      2.6 + Math.sin(t * 0.9) * 0.015 - nav.mouseY * 0.12,
      -nav.current,
    );
    yawRef.current = THREE.MathUtils.damp(yawRef.current, -nav.mouseX * 0.6, 4, dt);
    pitchRef.current = THREE.MathUtils.damp(pitchRef.current, -nav.mouseY * 0.16, 4, dt);
    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitchRef.current, yawRef.current, 0);

    const idx = Math.round((nav.current + 3 - FIRST_Z) / SPACING);
    const clamped = Math.max(-1, Math.min(slots, idx));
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
  skills: SkillCategory[];
  onSelect: (p: ProjectItem) => void;
  onActive: (i: number, progress: number) => void;
}> = ({ projects, skills, onSelect, onActive }) => {
  const fonts = useFontsReady();
  const roomSlot = projects.length; // cartel de la sala 2
  const slots = projects.length + 1 + skills.length;
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ fov: 64, near: 0.1, far: 90, position: [0, 2.6, 0] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0 }}
    >
      <color attach="background" args={['#efe6d8']} />
      <fog attach="fog" args={['#efe6d8', 14, 52]} />
      <ambientLight intensity={1.5} />
      <hemisphereLight args={["#fff7ea", "#c99a66", 1.1]} />
      <directionalLight position={[0, 6, 4]} intensity={0.6} />
      <Suspense fallback={null}>
        <Hall slots={slots} />
        {projects.map((p, i) => (
          <Frame key={p.id} project={p} slot={i} fonts={fonts} onSelect={onSelect} />
        ))}
        <RoomTitle slot={roomSlot} fonts={fonts} title="Habilidades & Stack" sub="Sala 02 — lo que sé hacer" />
        {skills.map((c, k) => (
          <SkillWall key={c.id} cat={c} slot={roomSlot + 1 + k} k={k} fonts={fonts} />
        ))}
      </Suspense>
      <Rig slots={slots} onActive={onActive} />
    </Canvas>
  );
};
