import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { useCursor } from '@react-three/drei';
import * as THREE from 'three';
import { PortfolioData, ProjectItem, SkillCategory } from '../types';
import { GalleryStrings } from './strings';
import { cam, goRoom, ROOM_CENTERS, ROOM_SIZE, WALL_T, HEIGHT, DOORS, Wall } from './nav';
import {
  makeTexture, textBoard, flow, parchment, ornament, plasterTexture, stoneFloor, goldTexture, skyTexture, softShadowTexture,
  roomLabelTexture, F, GOLD, INK, CREAM, BURGUNDY, Block,
} from './boards';

const HALF = ROOM_SIZE / 2;
const DOOR_W = 3.2;
const DOOR_R = DOOR_W / 2;
const DOOR_STRAIGHT = 2.8;
const SLOT_X = 4.5;

/* ---------- fuentes ---------- */
const useFontsReady = () => {
  const [ready, setReady] = useState(0);
  useEffect(() => {
    Promise.all([
      document.fonts.load('700 40px "Cinzel Decorative"'),
      document.fonts.load('600 40px Cinzel'),
      document.fonts.load('500 30px "Cormorant Garamond"'),
      document.fonts.load('700 30px "Cormorant Garamond"'),
      document.fonts.load('italic 500 30px "Cormorant Garamond"'),
    ])
      .catch(() => {})
      .then(() => setReady(1));
  }, []);
  return ready;
};

/* ---------- textura de imagen segura (con recorte tipo cover) ---------- */
const fitCover = (tex: THREE.Texture, aspect: number) => {
  const img = tex.image as { width: number; height: number } | undefined;
  if (!img || !img.width) return;
  const ia = img.width / img.height;
  if (ia > aspect) {
    tex.repeat.set(aspect / ia, 1);
    tex.offset.set((1 - aspect / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / aspect);
    tex.offset.set(0, (1 - ia / aspect) / 2);
  }
};

const placeholder = (title: string) =>
  makeTexture(900, 625, (g) => {
    const grad = g.createLinearGradient(0, 0, 900, 625);
    grad.addColorStop(0, '#7a1a30');
    grad.addColorStop(1, '#c9a24a');
    g.fillStyle = grad;
    g.fillRect(0, 0, 900, 625);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = '600 54px serif';
    g.textAlign = 'center';
    g.fillText(title.split(' — ')[0].slice(0, 22), 450, 330);
  });

const useSafeTexture = (url: string, title: string, aspect: number) => {
  const [tex, setTex] = useState<THREE.Texture>(() => {
    const t = placeholder(title);
    fitCover(t, aspect);
    return t;
  });
  useEffect(() => {
    let alive = true;
    new THREE.TextureLoader().setCrossOrigin('anonymous').load(
      url,
      (t) => {
        if (!alive) return;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        fitCover(t, aspect);
        setTex(t);
      },
      undefined,
      () => console.warn('No se pudo cargar la imagen:', url),
    );
    return () => {
      alive = false;
    };
  }, [url, aspect]);
  return tex;
};

/* ---------- materiales ---------- */
let _gold: THREE.Texture | null = null;
const getGold = () => (_gold ??= goldTexture());
let _shadow: THREE.Texture | null = null;
const getShadow = () => (_shadow ??= softShadowTexture());

const Gold: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <meshStandardMaterial
    map={getGold()}
    bumpMap={getGold()}
    bumpScale={dark ? 1.2 : 2.2}
    color={dark ? '#b08a3a' : '#ffffff'}
    roughness={0.34}
    metalness={0.4}
    emissive={dark ? '#2a1c04' : '#4d3606'}
    emissiveIntensity={0.55}
  />
);

/* ---------- perlas decorativas en el perímetro de un marco ---------- */
const Beads: React.FC<{ w: number; h: number; z: number }> = ({ w, h, z }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const pts = useMemo(() => {
    const a: [number, number][] = [];
    const nx = Math.max(2, Math.round(w / 0.2));
    const ny = Math.max(2, Math.round(h / 0.2));
    for (let i = 0; i <= nx; i++) {
      const x = -w / 2 + (i * w) / nx;
      a.push([x, h / 2], [x, -h / 2]);
    }
    for (let j = 1; j < ny; j++) {
      const y = -h / 2 + (j * h) / ny;
      a.push([-w / 2, y], [w / 2, y]);
    }
    return a;
  }, [w, h]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    pts.forEach(([x, y], i) => {
      m.makeTranslation(x, y, z);
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [pts, z]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, pts.length]}>
      <sphereGeometry args={[0.05, 8, 6]} />
      <Gold />
    </instancedMesh>
  );
};

/* ---------- lámpara de cuadro ---------- */
const PictureLight: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <group position={[0, h / 2 + 1.4, 0]}>
    <mesh position={[0, -0.05, 0.3]}>
      <boxGeometry args={[0.08, 0.08, 0.6]} />
      <Gold dark />
    </mesh>
    <mesh position={[0, 0, 0.62]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.07, 0.07, Math.min(w * 0.5, 2.8), 12]} />
      <Gold />
    </mesh>
    <mesh position={[0, -0.06, 0.62]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.03, 0.03, Math.min(w * 0.46, 2.6), 8]} />
      <meshBasicMaterial color="#fff3cf" toneMapped={false} />
    </mesh>
  </group>
);

/* ---------- marco dorado barroco ---------- */
const GoldFrame: React.FC<{ w: number; h: number; art: React.ReactNode; crest?: boolean; light?: boolean }> = ({
  w, h, art, crest = true, light = true,
}) => (
  <group>
    <mesh position={[0, 0, 0.012]}>
      <planeGeometry args={[w + 1.9, h + 1.9]} />
      <meshBasicMaterial map={getShadow()} transparent depthWrite={false} />
    </mesh>
    <mesh position={[0, 0, 0.06]}>
      <boxGeometry args={[w + 0.72, h + 0.72, 0.12]} />
      <Gold />
    </mesh>
    <mesh position={[0, 0, 0.11]}>
      <boxGeometry args={[w + 0.44, h + 0.44, 0.2]} />
      <Gold dark />
    </mesh>
    <mesh position={[0, 0, 0.15]}>
      <boxGeometry args={[w + 0.22, h + 0.22, 0.26]} />
      <Gold />
    </mesh>
    <Beads w={w + 0.55} h={h + 0.55} z={0.145} />
    <Beads w={w + 0.14} h={h + 0.14} z={0.285} />
    <mesh position={[0, 0, 0.292]}>
      <planeGeometry args={[w + 0.08, h + 0.08]} />
      <meshStandardMaterial color="#efe3c6" roughness={0.9} />
    </mesh>
    <group position={[0, 0, 0.297]}>{art}</group>
    {[-1, 1].flatMap((sx) =>
      [-1, 1].map((sy) => (
        <group key={sx + ':' + sy} position={[sx * (w / 2 + 0.36), sy * (h / 2 + 0.36), 0.17]}>
          <mesh>
            <sphereGeometry args={[0.19, 16, 12]} />
            <Gold />
          </mesh>
          <mesh position={[sx * -0.02, sy * -0.02, 0.12]} scale={[1, 1, 0.5]}>
            <sphereGeometry args={[0.11, 12, 10]} />
            <Gold dark />
          </mesh>
        </group>
      )),
    )}
    {crest && (
      <group position={[0, h / 2 + 0.62, 0.15]}>
        <mesh>
          <sphereGeometry args={[0.2, 16, 12]} />
          <Gold />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.38, -0.08, 0]} rotation={[0, 0, s * -0.5]} scale={[1.6, 0.7, 0.7]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <Gold />
          </mesh>
        ))}
        <mesh position={[0, 0.3, 0]}>
          <coneGeometry args={[0.1, 0.34, 8]} />
          <Gold />
        </mesh>
      </group>
    )}
    {light && <PictureLight w={w} h={h} />}
  </group>
);

/* ---------- placa metálica ---------- */
const Plaque: React.FC<{ w: number; h: number; tex: THREE.Texture; y: number }> = ({ w, h, tex, y }) => (
  <group position={[0, y, 0.17]}>
    <mesh position={[0, 0, 0.03]}>
      <boxGeometry args={[w + 0.12, h + 0.12, 0.06]} />
      <Gold />
    </mesh>
    <mesh position={[0, 0, 0.066]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} roughness={0.7} />
    </mesh>
  </group>
);

/* ---------- espejo ovalado dorado (decoración) ---------- */
const Mirror: React.FC = () => (
  <group position={[0, 4.1, 0]} scale={[1.1, 1.5, 1]}>
    <mesh position={[0, 0, 0.05]}>
      <circleGeometry args={[1.55, 48]} />
      <Gold />
    </mesh>
    <mesh position={[0, 0, 0.1]}>
      <circleGeometry args={[1.38, 48]} />
      <Gold dark />
    </mesh>
    <mesh position={[0, 0, 0.14]}>
      <circleGeometry args={[1.22, 48]} />
      <meshStandardMaterial color="#27333b" roughness={0.12} metalness={0.7} emissive="#0e1519" />
    </mesh>
    <mesh position={[0, 1.7, 0.1]} scale={[1, 0.75, 1]}>
      <sphereGeometry args={[0.24, 16, 12]} />
      <Gold />
    </mesh>
  </group>
);

/* ---------- Slot: posiciona contenido sobre una pared de una sala ---------- */
const WALL_XF: Record<Wall, { p: [number, number]; r: number }> = {
  N: { p: [0, -HALF], r: 0 },
  S: { p: [0, HALF], r: Math.PI },
  E: { p: [HALF, 0], r: -Math.PI / 2 },
  W: { p: [-HALF, 0], r: Math.PI / 2 },
};

const Slot: React.FC<{ room: number; wall: Wall; slot: 0 | 1 | 'c'; children: React.ReactNode }> = ({ room, wall, slot, children }) => {
  const [cx, cz] = ROOM_CENTERS[room];
  const xf = WALL_XF[wall];
  const x = slot === 'c' ? 0 : slot === 0 ? -SLOT_X : SLOT_X;
  return (
    <group position={[cx + xf.p[0], 0, cz + xf.p[1]]} rotation={[0, xf.r, 0]}>
      <group position={[x, 0, 0]}>{children}</group>
    </group>
  );
};

/* ---------- geometría de pared (con o sin puerta en arco) ---------- */
const makeWallGeometry = (door: boolean) => {
  const s = new THREE.Shape();
  s.moveTo(-HALF, 0);
  if (door) {
    s.lineTo(-DOOR_R, 0);
    s.lineTo(-DOOR_R, DOOR_STRAIGHT);
    s.absarc(0, DOOR_STRAIGHT, DOOR_R, Math.PI, 0, true);
    s.lineTo(DOOR_R, 0);
  }
  s.lineTo(HALF, 0);
  s.lineTo(HALF, HEIGHT);
  s.lineTo(-HALF, HEIGHT);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: WALL_T, bevelEnabled: false, curveSegments: 28 });
  g.translate(0, 0, -WALL_T);
  return g;
};

/* ---------- Lámpara de araña ---------- */
const Chandelier: React.FC = () => (
  <group position={[0, HEIGHT - 3.6, 0]}>
    <mesh position={[0, 1.9, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 3.6, 6]} />
      <Gold dark />
    </mesh>
    <mesh>
      <sphereGeometry args={[0.3, 16, 12]} />
      <Gold />
    </mesh>
    <mesh position={[0, -0.25, 0]}>
      <coneGeometry args={[0.22, 0.5, 12]} />
      <Gold />
    </mesh>
    {[1.15, 0.7].map((r, k) => (
      <group key={r} position={[0, -0.1 - k * 0.3, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.05, 8, 40]} />
          <Gold />
        </mesh>
        {Array.from({ length: k === 0 ? 8 : 6 }).map((_, i, a) => {
          const ang = (i / a.length) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(ang) * r, 0, Math.sin(ang) * r]}>
              <mesh position={[0, 0.17, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 0.3, 8]} />
                <meshStandardMaterial color="#f6efdc" />
              </mesh>
              <mesh position={[0, 0.38, 0]} scale={[1, 1.5, 1]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshBasicMaterial color="#ffd68a" toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    ))}
    <pointLight position={[0, -0.6, 0]} intensity={55} distance={30} decay={1.3} color="#ffd9a0" />
  </group>
);

/* ---------- Estructura de una sala ---------- */
const Pilaster: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.2, 0]}>
      <boxGeometry args={[1.0, 0.4, 1.0]} />
      <Gold dark />
    </mesh>
    <mesh position={[0, HEIGHT / 2, 0]}>
      <cylinderGeometry args={[0.34, 0.38, HEIGHT - 0.8, 20]} />
      <meshStandardMaterial color="#efe6d3" roughness={0.5} />
    </mesh>
    <mesh position={[0, HEIGHT - 0.3, 0]}>
      <boxGeometry args={[1.0, 0.45, 1.0]} />
      <Gold />
    </mesh>
  </group>
);

const WallShell: React.FC<{
  wall: Wall;
  door: boolean;
  target?: number;
  here: number;
  damask: THREE.Texture;
  geo: THREE.BufferGeometry;
}> = ({ wall, door, target, here, damask, geo }) => {
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const xf = WALL_XF[wall];
  const side = (HALF - DOOR_R) / 2;
  const wain: [number, number][] = door
    ? [
        [-(DOOR_R + side), HALF - DOOR_R],
        [DOOR_R + side, HALF - DOOR_R],
      ]
    : [[0, ROOM_SIZE]];
  return (
    <group position={[ROOM_CENTERS[here][0] + xf.p[0], 0, ROOM_CENTERS[here][1] + xf.p[1]]} rotation={[0, xf.r, 0]}>
      <mesh geometry={geo}>
        <meshStandardMaterial map={damask} roughness={0.95} />
      </mesh>
      {/* zócalo de madera + moldura dorada */}
      {wain.map(([x, w], i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.75, 0.06]}>
            <boxGeometry args={[w, 1.5, 0.12]} />
            <meshStandardMaterial color="#3a2114" roughness={0.55} />
          </mesh>
          {Array.from({ length: Math.max(1, Math.floor(w / 1.7)) }).map((_, k, arr) => (
            <mesh key={k} position={[-w / 2 + ((k + 0.5) * w) / arr.length, 0.75, 0.135]}>
              <boxGeometry args={[(w / arr.length) * 0.82, 1.08, 0.03]} />
              <meshStandardMaterial color="#4d2b19" roughness={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 1.54, 0.09]}>
            <boxGeometry args={[w, 0.1, 0.18]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0.06, 0.09]}>
            <boxGeometry args={[w, 0.12, 0.18]} />
            <meshStandardMaterial color="#2a170d" roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* cornisa */}
      <mesh position={[0, HEIGHT - 0.3, 0.16]}>
        <boxGeometry args={[ROOM_SIZE, 0.6, 0.32]} />
        <meshStandardMaterial color="#e6d9ba" roughness={0.7} />
      </mesh>
      <mesh position={[0, HEIGHT - 0.62, 0.2]}>
        <boxGeometry args={[ROOM_SIZE, 0.08, 0.4]} />
        <Gold />
      </mesh>
      <mesh position={[0, HEIGHT - 0.95, 0.12]}>
        <boxGeometry args={[ROOM_SIZE, 0.3, 0.24]} />
        <meshStandardMaterial color="#efe3d3" roughness={0.7} />
      </mesh>
      <Dentils y={HEIGHT - 0.72} />
      {door && (
        <group>
          <mesh position={[0, DOOR_STRAIGHT, 0.04]}>
            <torusGeometry args={[DOOR_R + 0.08, 0.1, 10, 48, Math.PI]} />
            <Gold />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * (DOOR_R + 0.08), DOOR_STRAIGHT / 2, 0.04]}>
              <boxGeometry args={[0.2, DOOR_STRAIGHT, 0.2]} />
              <Gold />
            </mesh>
          ))}
          <mesh position={[0, DOOR_STRAIGHT + DOOR_R + 0.18, 0.08]}>
            <boxGeometry args={[0.34, 0.4, 0.2]} />
            <Gold />
          </mesh>
          {/* zona clicable de la puerta */}
          {target !== undefined && (
            <mesh
              position={[0, (DOOR_STRAIGHT + DOOR_R) / 2, 0.02]}
              onPointerOver={(e) => {
                if (cam.view < 0) return;
                e.stopPropagation();
                setHover(true);
              }}
              onPointerOut={() => setHover(false)}
              onClick={(e) => {
                if (cam.view < 0 || cam.drag > 6) return;
                e.stopPropagation();
                setHover(false);
                goRoom(target);
              }}
            >
              <planeGeometry args={[DOOR_W, DOOR_STRAIGHT + DOOR_R]} />
              <meshBasicMaterial transparent opacity={hover ? 0.14 : 0} color="#ffe9b0" depthWrite={false} />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
};

const Dentils: React.FC<{ y: number }> = ({ y }) => {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const n = 64;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      m.makeTranslation(-HALF + 0.12 + (i * (ROOM_SIZE - 0.24)) / (n - 1), y, 0.28);
      ref.current.setMatrixAt(i, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <boxGeometry args={[0.12, 0.17, 0.1]} />
      <meshStandardMaterial color="#f3e9d6" roughness={0.7} />
    </instancedMesh>
  );
};

const Plant: React.FC<{ x: number; z: number; s?: number }> = ({ x, z, s = 1 }) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.38, 0.28, 0.7, 16]} />
      <meshStandardMaterial color="#8a4b32" roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.72, 0]}>
      <cylinderGeometry args={[0.36, 0.36, 0.05, 16]} />
      <meshStandardMaterial color="#2c1a10" />
    </mesh>
    {Array.from({ length: 11 }).map((_, i) => {
      const a = (i / 11) * Math.PI * 2;
      const tilt = 0.5 + (i % 3) * 0.22;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.3, 1.3 + (i % 4) * 0.12, Math.sin(a) * 0.3]} rotation={[Math.sin(a) * tilt, 0, -Math.cos(a) * tilt]} scale={[0.22, 1, 0.07]}>
          <sphereGeometry args={[0.5, 10, 8]} />
          <meshStandardMaterial color={i % 2 ? '#2f6b3a' : '#3f8248'} roughness={0.7} />
        </mesh>
      );
    })}
  </group>
);

const OPEN = 11.4;
const Skylight: React.FC = () => {
  const bw = (ROOM_SIZE - OPEN) / 2;
  const bands: [number, number, number, number][] = [
    [0, -(OPEN / 2 + bw / 2), ROOM_SIZE, bw],
    [0, OPEN / 2 + bw / 2, ROOM_SIZE, bw],
    [-(OPEN / 2 + bw / 2), 0, bw, OPEN],
    [OPEN / 2 + bw / 2, 0, bw, OPEN],
  ];
  const bars = [0, 1, 2, 3, 4].map((k) => -OPEN / 2 + (k * OPEN) / 4);
  return (
    <group>
      {bands.map(([x, z, w, d], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, HEIGHT - 0.2, 0]}>
            <boxGeometry args={[w, 0.4, d]} />
            <meshStandardMaterial color="#f1e8da" roughness={0.9} />
          </mesh>
          {/* luces empotradas */}
          {Array.from({ length: 4 }).map((_, k) => {
            const long = w > d;
            const off = -(long ? w : d) / 2 + ((k + 0.5) * (long ? w : d)) / 4;
            return (
              <group key={k} position={[long ? off : 0, HEIGHT - 0.41, long ? 0 : off]} rotation={[Math.PI / 2, 0, 0]}>
                <mesh>
                  <circleGeometry args={[0.2, 20]} />
                  <meshBasicMaterial color="#fff3d0" toneMapped={false} />
                </mesh>
                <mesh position={[0, 0, -0.005]}>
                  <ringGeometry args={[0.2, 0.28, 20]} />
                  <Gold />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}
      {/* marco dorado del lucernario */}
      {[
        [0, -OPEN / 2, OPEN + 0.3, 0.16],
        [0, OPEN / 2, OPEN + 0.3, 0.16],
        [-OPEN / 2, 0, 0.16, OPEN],
        [OPEN / 2, 0, 0.16, OPEN],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, HEIGHT - 0.44, z]}>
          <boxGeometry args={[w, 0.12, d]} />
          <Gold />
        </mesh>
      ))}
      {/* vidrio */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT - 0.12, 0]}>
        <planeGeometry args={[OPEN, OPEN]} />
        <meshBasicMaterial color="#8cc4f5" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {/* perfiles de acero */}
      {bars.map((v, k) => (
        <group key={k}>
          <mesh position={[v, HEIGHT - 0.2, 0]}>
            <boxGeometry args={[0.16, 0.26, OPEN]} />
            <meshStandardMaterial color="#1c2630" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, HEIGHT - 0.2, v]}>
            <boxGeometry args={[OPEN, 0.26, 0.16]} />
            <meshStandardMaterial color="#1c2630" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Sky: React.FC = () => {
  const tex = useMemo(skyTexture, []);
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    ref.current.visible = cam.view >= 0;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]} position={[0, HEIGHT + 16, 0]}>
      <planeGeometry args={[300, 300]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const RoomShell: React.FC<{
  index: number;
  strings: GalleryStrings;
  fonts: number;
  damask: THREE.Texture;
  floorTex: { map: THREE.Texture; bump: THREE.Texture };
  geos: { door: THREE.BufferGeometry; plain: THREE.BufferGeometry };
}> = ({ index, strings, fonts, damask, floorTex, geos }) => {
  const [cx, cz] = ROOM_CENTERS[index];
  const ceilRef = useRef<THREE.Group>(null!);
  const labelRef = useRef<THREE.Mesh>(null!);
  const hoverRef = useRef<THREE.Mesh>(null!);
  const [hover, setHover] = useState(false);
  useCursor(hover);
  const roman = ['I', 'II', 'III', 'IV'][index];
  const labelTex = useMemo(
    () => roomLabelTexture(roman, strings.rooms[index].short),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [roman, strings, fonts],
  );
  const { camera } = useThree();
  useFrame(() => {
    ceilRef.current.visible = cam.view >= 0 || camera.position.y < HEIGHT - 1;
    labelRef.current.visible = cam.view < 0;
    hoverRef.current.visible = hover && cam.view < 0;
  });
  const doors = DOORS[index];
  return (
    <group>
      {/* suelo de mármol (clicable en el plano general) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[cx, 0, cz]}
        onPointerOver={(e) => {
          if (cam.view >= 0) return;
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => {
          if (cam.view >= 0 || cam.drag > 6) return;
          e.stopPropagation();
          goRoom(index);
        }}
      >
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshStandardMaterial map={floorTex.map} bumpMap={floorTex.bump} bumpScale={2.2} color="#cfc7b9" roughness={0.32} metalness={0.12} />
      </mesh>
      {/* alfombra circular */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.012, cz]}>
        <circleGeometry args={[3.3, 48]} />
        <meshStandardMaterial color={BURGUNDY} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.016, cz]}>
        <ringGeometry args={[2.85, 3.0, 48]} />
        <meshStandardMaterial color={GOLD} roughness={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.016, cz]}>
        <ringGeometry args={[1.5, 1.58, 48]} />
        <meshStandardMaterial color={GOLD} roughness={0.5} />
      </mesh>
      <mesh ref={hoverRef} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.03, cz]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <meshBasicMaterial color="#ffd68a" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh ref={labelRef} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.05, cz]}>
        <planeGeometry args={[11, 5.5]} />
        <meshBasicMaterial map={labelTex} transparent depthWrite={false} />
      </mesh>

      {/* paredes */}
      {(['N', 'E', 'S', 'W'] as Wall[]).map((w) => (
        <WallShell
          key={w}
          wall={w}
          here={index}
          door={doors[w] !== undefined}
          target={doors[w]}
          damask={damask}
          geo={doors[w] !== undefined ? geos.door : geos.plain}
        />
      ))}
      {/* pilastras en las esquinas */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => <Pilaster key={sx + ':' + sz} x={cx + sx * (HALF + 0.05)} z={cz + sz * (HALF + 0.05)} />),
      )}

      {/* plantas */}
      <Plant x={cx - 6.7} z={cz - 6.7} />
      <Plant x={cx + 6.7} z={cz + 6.7} s={1.15} />

      {/* techo de cristal + araña */}
      <group ref={ceilRef}>
        <group position={[cx, 0, cz]}>
          <Skylight />
          <Chandelier />
        </group>
      </group>
    </group>
  );
};

/* ---------- Obras ---------- */
const ProjectPiece: React.FC<{
  project: ProjectItem;
  n: number;
  big: boolean;
  fonts: number;
  strings: GalleryStrings;
  onSelect: (p: ProjectItem) => void;
}> = ({ project, n, big, fonts, strings, onSelect }) => {
  const W = big ? 6.6 : 5.2;
  const H = big ? 4.0 : 3.4;
  const tex = useSafeTexture(project.image, project.title, W / H);
  const art = useRef<THREE.Group>(null!);
  const [hover, setHover] = useState(false);
  useCursor(hover);

  const plate = useMemo(
    () =>
      makeTexture(1400, 330, (g) => {
        const grad = g.createLinearGradient(0, 0, 1400, 330);
        grad.addColorStop(0, '#e9d9a8');
        grad.addColorStop(1, '#c9a24a');
        g.fillStyle = grad;
        g.fillRect(0, 0, 1400, 330);
        g.strokeStyle = '#7b5818';
        g.lineWidth = 4;
        g.strokeRect(14, 14, 1372, 302);
        g.textAlign = 'center';
        g.fillStyle = '#6b1426';
        g.font = F.title(36);
        g.fillText(`${String(n).padStart(2, '0')} · ${project.year}`, 700, 70);
        g.fillStyle = INK;
        g.font = F.title(62);
        let s = 62;
        const title = project.title.split(' — ')[0];
        while (g.measureText(title).width > 1280 && s > 30) {
          s -= 2;
          g.font = F.title(s);
        }
        g.fillText(title, 700, 160);
        g.font = F.italic(38);
        g.fillStyle = '#3b2412';
        g.fillText(project.tags.slice(0, 4).join('  ·  '), 700, 230);
        g.font = F.title(26);
        g.fillStyle = '#6b1426';
        g.fillText(strings.viewProject.toUpperCase() + '  →', 700, 292);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [project, n, strings, fonts],
  );

  useFrame((_, dt) => {
    art.current.position.z = THREE.MathUtils.damp(art.current.position.z, hover ? 0.3 : 0, 6, dt);
    const s = THREE.MathUtils.damp(art.current.scale.x, hover ? 1.03 : 1, 6, dt);
    art.current.scale.set(s, s, 1);
  });

  return (
    <group>
      <group
        ref={art}
        position={[0, 4.25, 0]}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          if (cam.view < 0) return;
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (cam.view < 0 || cam.drag > 6) return;
          e.stopPropagation();
          onSelect(project);
        }}
      >
        <GoldFrame
          w={W}
          h={H}
          art={
            <mesh>
              <planeGeometry args={[W, H]} />
              <meshStandardMaterial map={tex} roughness={0.5} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={hover ? 0.3 : 0.1} />
            </mesh>
          }
        />
      </group>
      <Plaque w={big ? 4.6 : 3.8} h={big ? 0.92 : 0.78} tex={plate} y={1.0} />
    </group>
  );
};

const TextBoard: React.FC<{ tex: THREE.Texture; w?: number; h?: number }> = ({ tex, w = 5.6, h = 4.2 }) => (
  <group position={[0, 4.1, 0]}>
    <GoldFrame
      w={w}
      h={h}
      art={
        <mesh>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={tex} roughness={0.85} />
        </mesh>
      }
    />
  </group>
);

const SocialPlaque: React.FC<{ tex: THREE.Texture; y: number; onClick: () => void }> = ({ tex, y, onClick }) => {
  const [hover, setHover] = useState(false);
  useCursor(hover);
  return (
    <group
      position={[0, y, 0]}
      onPointerOver={(e) => {
        if (cam.view < 0) return;
        e.stopPropagation();
        setHover(true);
      }}
      onPointerOut={() => setHover(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[5.5, 0.92, 0.1]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0, 0.105]}>
        <planeGeometry args={[5.3, 0.82]} />
        <meshStandardMaterial
          map={tex}
          roughness={0.8}
          emissive={hover ? '#ffd68a' : '#000000'}
          emissiveMap={tex}
          emissiveIntensity={hover ? 0.4 : 0}
        />
      </mesh>
    </group>
  );
};

/* ---------- Contenido de las salas ---------- */
const LEVEL: Record<string, number> = { Expert: 4, Advanced: 3, Proficient: 2, Exploring: 1 };

const skillTexture = (cat: SkillCategory, k: number, strings: GalleryStrings) =>
  makeTexture(1300, 975, (g) => {
    parchment(g, 1300, 975);
    g.textAlign = 'center';
    g.fillStyle = '#a0402a';
    g.font = F.title(28);
    g.fillText(`${strings.stack.toUpperCase()} · ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][k] ?? k + 1}`, 650, 100);
    g.fillStyle = BURGUNDY;
    let s = 56;
    g.font = F.title(s);
    while (g.measureText(cat.title).width > 1100 && s > 28) {
      s -= 2;
      g.font = F.title(s);
    }
    g.fillText(cat.title, 650, 170);
    ornament(g, 650, 202, 200);
    flow(g, [{ t: cat.description, f: F.italic, s: 31, c: '#4a2f1c', align: 'center', lh: 1.15 }], 110, 222, 1080, 100);
    const rows = cat.skills.slice(0, 10);
    const half = Math.ceil(rows.length / 2);
    const colW = 540;
    [rows.slice(0, half), rows.slice(half)].forEach((col, ci) => {
      const x0 = 95 + ci * (colW + 40);
      col.forEach((sk, i) => {
        const y = 390 + i * 108;
        g.textAlign = 'left';
        g.fillStyle = INK;
        g.font = F.bodyB(33);
        let nm = sk.name;
        while (g.measureText(nm).width > colW - 8 && nm.length > 4) nm = nm.slice(0, -2);
        if (nm !== sk.name) nm += '…';
        g.fillText(nm, x0, y);
        const lv = LEVEL[sk.level] ?? 2;
        for (let d = 0; d < 4; d++) {
          g.beginPath();
          g.arc(x0 + 12 + d * 34, y + 34, 11, 0, Math.PI * 2);
          g.fillStyle = d < lv ? '#a0402a' : 'rgba(43,24,16,0.15)';
          g.fill();
        }
        g.fillStyle = 'rgba(43,24,16,0.6)';
        g.font = F.italic(26);
        g.fillText(`${sk.level} · ${sk.years}`, x0 + 160, y + 42);
      });
    });
  });

const titleTexture = (data: PortfolioData, strings: GalleryStrings) =>
  makeTexture(2200, 720, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 720);
    grad.addColorStop(0, '#4a0c1b');
    grad.addColorStop(1, '#2c0610');
    g.fillStyle = grad;
    g.fillRect(0, 0, 2200, 720);
    g.strokeStyle = GOLD;
    g.lineWidth = 8;
    g.strokeRect(24, 24, 2152, 672);
    g.lineWidth = 2;
    g.strokeRect(46, 46, 2108, 628);
    g.textAlign = 'center';
    g.fillStyle = GOLD;
    g.font = F.title(34);
    g.fillText(strings.kicker.toUpperCase(), 1100, 120);
    g.fillStyle = CREAM;
    g.font = F.display(150);
    g.fillText(strings.title, 1100, 268);
    g.font = F.title(54);
    g.fillStyle = GOLD;
    g.fillText(data.profile.name.toUpperCase(), 1100, 346);
    ornament(g, 1100, 388, 380, GOLD);
    flow(
      g,
      [
        { t: strings.desc, f: F.body, s: 44, c: CREAM, align: 'center', lh: 1.2, gap: 14 },
        { t: strings.tour, f: F.title, s: 27, c: GOLD, align: 'center' },
      ],
      220,
      418,
      1760,
      250,
    );
  });

interface SceneProps {
  data: PortfolioData;
  strings: GalleryStrings;
  onSelect: (p: ProjectItem) => void;
}

const Content: React.FC<SceneProps & { fonts: number }> = ({ data, strings, onSelect, fonts }) => {
  const { profile, projects, skillCategories, experiences, educations } = data;
  const portrait = useSafeTexture(profile.avatarUrl, profile.name, 1.5 / 1.75);

  const T = useMemo(() => {
    const b = (t: string, s: number, c = INK, extra: Partial<Block> = {}): Block => ({ t, f: F.body, s, c, lh: 1.18, ...extra });
    const who = textBoard(1300, 975, strings.who, profile.name, [
      b(`${profile.role}${profile.pronouns ? ' · ' + profile.pronouns : ''}`, 36, '#a0402a', { f: F.italic, align: 'center', gap: 22 }),
      b(profile.headline, 36, INK, { gap: 20 }),
      b(`◈  ${profile.location}`, 34, '#4a2f1c', { gap: 6 }),
      b(`◈  ${profile.availability}`, 34, '#4a2f1c'),
    ]);
    const bio = [0, 2].map((i) =>
      textBoard(
        1300,
        975,
        strings.bio,
        i === 0 ? 'I' : 'II',
        profile.bioParagraphs.slice(i, i + 2).map((p) => b(p, 36, INK, { gap: 18 })),
      ),
    );
    const stats = textBoard(1300, 975, strings.profile, strings.stats, [
      ...profile.stats.flatMap((s) => [
        b(`${s.value} — ${s.label}`, 38, BURGUNDY, { f: F.bodyB }),
        b(s.sublabel, 30, '#4a2f1c', { f: F.italic, gap: 12 }),
      ]),
      b(strings.values.toUpperCase(), 26, '#a0402a', { f: F.title, gap: 6 }),
      ...profile.coreValues.map((v) => b(`${v.title}: ${v.description}`, 28, INK, { gap: 8, maxLines: 3 })),
    ]);
    const exp = textBoard(
      1300,
      975,
      strings.experience,
      strings.experience,
      experiences.flatMap((e) => [
        b(`${e.role} — ${e.company}`, 38, BURGUNDY, { f: F.bodyB }),
        b(`${e.period} · ${e.location}`, 29, '#a0402a', { f: F.italic }),
        b(e.description, 31, INK, { gap: 22, maxLines: 4 }),
      ]),
    );
    const edu = textBoard(
      1300,
      975,
      strings.education,
      strings.education,
      educations.flatMap((e) => [
        b(e.degree, 33, BURGUNDY, { f: F.bodyB, maxLines: 2 }),
        b(`${e.institution} · ${e.period}${e.honors ? ' · ' + e.honors : ''}`, 27, '#4a2f1c', { f: F.italic, gap: 14, maxLines: 2 }),
      ]),
    );
    const contact = textBoard(1300, 975, strings.contact, strings.thanks, [
      b(profile.email, 54, BURGUNDY, { f: F.bodyB, align: 'center', gap: 20 }),
      b(profile.socialLinks.find((l) => l.platform === 'phone')?.username ?? '', 40, INK, { align: 'center', gap: 20 }),
      b(profile.location, 38, '#4a2f1c', { f: F.italic, align: 'center', gap: 20 }),
      b(profile.availability, 36, INK, { align: 'center' }),
    ]);
    const skills = skillCategories.map((c, k) => skillTexture(c, k, strings));
    return { who, bio, stats, exp, edu, contact, skills, title: titleTexture(data, strings) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, strings, fonts]);

  const socials = useMemo(
    () =>
      profile.socialLinks.map((l) =>
        makeTexture(1560, 250, (g) => {
          const grad = g.createLinearGradient(0, 0, 1560, 0);
          grad.addColorStop(0, '#4a0c1b');
          grad.addColorStop(1, '#2c0610');
          g.fillStyle = grad;
          g.fillRect(0, 0, 1560, 250);
          g.strokeStyle = GOLD;
          g.lineWidth = 5;
          g.strokeRect(10, 10, 1540, 230);
          g.textAlign = 'left';
          g.fillStyle = GOLD;
          g.font = F.title(50);
          g.fillText(l.label.toUpperCase().slice(0, 28), 50, 100);
          g.fillStyle = CREAM;
          g.font = F.body(48);
          let t = l.username;
          while (g.measureText(t).width > 1450 && t.length > 8) t = t.slice(0, -2);
          g.fillText(t === l.username ? t : t + '…', 50, 180);
        }),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile, fonts],
  );
  const socialsHead = useMemo(
    () =>
      makeTexture(1560, 200, (g) => {
        g.textAlign = 'center';
        g.fillStyle = GOLD;
        g.font = F.title(84);
        g.fillText(strings.socials.toUpperCase(), 780, 112);
        ornament(g, 780, 160, 460, GOLD);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [strings, fonts],
  );

  const open = (url: string) => () => {
    if (cam.view < 0 || cam.drag > 6) return;
    window.open(url, url.startsWith('mailto') || url.startsWith('tel') ? '_self' : '_blank', 'noopener');
  };

  const skillSpots: [Wall, 0 | 1][] = [['N', 0], ['N', 1], ['E', 0], ['E', 1], ['S', 0], ['S', 1]];
  const projSpots3: [Wall, 0 | 1][] = [['S', 0], ['S', 1], ['E', 0], ['E', 1]];
  const walls4: Wall[] = ['N', 'W', 'S'];

  return (
    <>
      {/* SALA I — Presentación */}
      <Slot room={0} wall="N" slot="c">
        <group position={[0, 4.35, 0]}>
          <GoldFrame
            w={12.4}
            h={4.06}
            art={
              <mesh>
                <planeGeometry args={[12.4, 4.06]} />
                <meshStandardMaterial map={T.title} roughness={0.8} />
              </mesh>
            }
          />
        </group>
      </Slot>
      <Slot room={0} wall="W" slot={0}>
        <group position={[0, 4.1, 0]} scale={[1.65, 1.95, 1]}>
          <mesh position={[0, 0, 0.05]}>
            <circleGeometry args={[1.2, 56]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <circleGeometry args={[1.08, 56]} />
            <Gold dark />
          </mesh>
          <mesh position={[0, 0, 0.14]}>
            <circleGeometry args={[0.98, 56]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0, 0.18]}>
            <circleGeometry args={[0.9, 56]} />
            <meshStandardMaterial map={portrait} roughness={0.5} emissive="#ffffff" emissiveMap={portrait} emissiveIntensity={0.1} />
          </mesh>
        </group>
        <mesh position={[0, 6.5, 0.1]}>
          <sphereGeometry args={[0.22, 16, 12]} />
          <Gold />
        </mesh>
      </Slot>
      <Slot room={0} wall="W" slot={1}>
        <TextBoard tex={T.who} />
      </Slot>
      <Slot room={0} wall="S" slot={0}>
        <TextBoard tex={T.bio[0]} />
      </Slot>
      <Slot room={0} wall="S" slot={1}>
        <TextBoard tex={T.bio[1]} />
      </Slot>
      <Slot room={0} wall="E" slot={0}>
        <group>
          <mesh position={[0, 6.15, 0.02]}>
            <planeGeometry args={[5.4, 0.7]} />
            <meshBasicMaterial map={socialsHead} transparent />
          </mesh>
          {profile.socialLinks.slice(0, 4).map((l, i) => (
            <SocialPlaque key={l.id} tex={socials[i]} y={5.1 - i * 1.15} onClick={open(l.url)} />
          ))}
        </group>
      </Slot>
      <Slot room={0} wall="E" slot={1}>
        <TextBoard tex={T.stats} />
      </Slot>

      {/* SALA II — Skills, stack y conocimientos */}
      {skillCategories.slice(0, 6).map((c, k) => (
        <Slot key={c.id} room={1} wall={skillSpots[k][0]} slot={skillSpots[k][1]}>
          <TextBoard tex={T.skills[k]} />
        </Slot>
      ))}
      <Slot room={1} wall="W" slot={0}>
        <TextBoard tex={T.exp} />
      </Slot>
      <Slot room={1} wall="W" slot={1}>
        <TextBoard tex={T.edu} />
      </Slot>

      {/* SALA III — Proyectos I */}
      {projects.slice(0, 4).map((p, i) => (
        <Slot key={p.id} room={2} wall={projSpots3[i][0]} slot={projSpots3[i][1]}>
          <ProjectPiece project={p} n={i + 1} big={false} fonts={fonts} strings={strings} onSelect={onSelect} />
        </Slot>
      ))}
      {(
        [
          ['N', 0],
          ['N', 1],
          ['W', 0],
          ['W', 1],
        ] as [Wall, 0 | 1][]
      ).map(([w, s]) => (
        <Slot key={w + s} room={2} wall={w} slot={s}>
          <Mirror />
        </Slot>
      ))}

      {/* SALA IV — Proyectos II */}
      {projects.slice(4, 7).map((p, i) => (
        <Slot key={p.id} room={3} wall={walls4[i]} slot="c">
          <ProjectPiece project={p} n={i + 5} big fonts={fonts} strings={strings} onSelect={onSelect} />
        </Slot>
      ))}
      <Slot room={3} wall="E" slot={0}>
        <Mirror />
      </Slot>
      <Slot room={3} wall="E" slot={1}>
        <TextBoard tex={T.contact} />
      </Slot>
    </>
  );
};

/* ---------- Cámara + controles ---------- */
const Rig: React.FC = () => {
  const { camera, gl } = useThree();
  const cp = useRef(new THREE.Vector3());
  const cq = useRef(new THREE.Quaternion());
  const init = useRef(false);
  const tmp = useMemo(() => new THREE.PerspectiveCamera(), []);
  const persp = camera as THREE.PerspectiveCamera;

  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = 'none';
    let down = false;
    let btn = 0;
    let lx = 0;
    let ly = 0;
    const clampO = (v: number) => THREE.MathUtils.clamp(v, -5.5, 5.5);
    const pd = (e: PointerEvent) => {
      if (cam.locked) return;
      down = true;
      cam.drag = 0;
      btn = e.button;
      lx = e.clientX;
      ly = e.clientY;
    };
    const pm = (e: PointerEvent) => {
      if (!down || cam.locked) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX;
      ly = e.clientY;
      cam.drag += Math.abs(dx) + Math.abs(dy);
      const alt = btn === 2 || e.shiftKey;
      if (cam.view < 0) {
        if (alt) {
          cam.az -= dx * 0.006;
          cam.pol = THREE.MathUtils.clamp(cam.pol - dy * 0.004, 0.05, 1.2);
        } else {
          const k = cam.dist / 900;
          cam.panX = THREE.MathUtils.clamp(cam.panX - Math.cos(cam.az) * dx * k - Math.sin(cam.az) * dy * k, -25, 25);
          cam.panZ = THREE.MathUtils.clamp(cam.panZ + Math.sin(cam.az) * dx * k - Math.cos(cam.az) * dy * k, -25, 25);
        }
      } else if (alt) {
        const k = 0.012;
        cam.ox = clampO(cam.ox - Math.cos(cam.yaw) * dx * k - Math.sin(cam.yaw) * dy * k);
        cam.oz = clampO(cam.oz + Math.sin(cam.yaw) * dx * k - Math.cos(cam.yaw) * dy * k);
      } else {
        cam.yaw -= dx * 0.0045;
        cam.pitch = THREE.MathUtils.clamp(cam.pitch - dy * 0.003, -0.6, 1.05);
      }
    };
    const pu = () => {
      down = false;
    };
    const wheel = (e: WheelEvent) => {
      if (cam.locked) return;
      e.preventDefault();
      if (cam.view < 0) cam.dist = THREE.MathUtils.clamp(cam.dist * Math.exp(e.deltaY * 0.001), 14, 75);
      else cam.zoom = THREE.MathUtils.clamp(cam.zoom - e.deltaY * 0.0012, 0, 1);
    };
    const key = (e: KeyboardEvent) => {
      if (cam.locked || cam.view < 0) return;
      const fx = -Math.sin(cam.yaw);
      const fz = -Math.cos(cam.yaw);
      if (e.key === 'ArrowLeft') cam.yaw += 0.12;
      if (e.key === 'ArrowRight') cam.yaw -= 0.12;
      if (e.key === 'ArrowUp' || e.key === 'w') {
        cam.ox = clampO(cam.ox + fx * 0.6);
        cam.oz = clampO(cam.oz + fz * 0.6);
      }
      if (e.key === 'ArrowDown' || e.key === 's') {
        cam.ox = clampO(cam.ox - fx * 0.6);
        cam.oz = clampO(cam.oz - fz * 0.6);
      }
    };
    const ctx = (e: Event) => e.preventDefault();
    el.addEventListener('pointerdown', pd);
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    el.addEventListener('contextmenu', ctx);
    return () => {
      el.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      el.removeEventListener('contextmenu', ctx);
    };
  }, [gl]);

  useFrame((_, dt) => {
    const gp = new THREE.Vector3();
    const look = new THREE.Vector3();
    let gfov = 60;
    if (cam.view < 0) {
      gp.set(
        cam.panX + Math.sin(cam.az) * Math.sin(cam.pol) * cam.dist,
        Math.cos(cam.pol) * cam.dist,
        cam.panZ + Math.cos(cam.az) * Math.sin(cam.pol) * cam.dist,
      );
      look.set(cam.panX, 0, cam.panZ);
      gfov = 42;
    } else {
      const [cx, cz] = ROOM_CENTERS[cam.view];
      const fx = -Math.sin(cam.yaw);
      const fz = -Math.cos(cam.yaw);
      const dolly = cam.zoom * 4.5;
      gp.set(
        cx + THREE.MathUtils.clamp(cam.ox + fx * dolly, -6.8, 6.8),
        2.7,
        cz + THREE.MathUtils.clamp(cam.oz + fz * dolly, -6.8, 6.8),
      );
      look.set(
        gp.x + fx * Math.cos(cam.pitch) * 10,
        gp.y + Math.sin(cam.pitch) * 10,
        gp.z + fz * Math.cos(cam.pitch) * 10,
      );
      gfov = 66 - cam.zoom * 24;
    }
    tmp.position.copy(gp);
    tmp.lookAt(look);
    const goalQ = tmp.quaternion.clone();

    if (!init.current) {
      init.current = true;
      if (cam.instant) {
        cp.current.copy(gp);
        cq.current.copy(goalQ);
        persp.fov = gfov;
      } else {
        // vuelo de entrada: desde el plano general hacia la sala I
        cp.current.set(0, Math.cos(0.32) * 54, Math.sin(0.32) * 54);
        tmp.position.copy(cp.current);
        tmp.lookAt(0, 0, 0);
        cq.current.copy(tmp.quaternion);
        persp.fov = 42;
      }
      cam.instant = false;
    }
    const k = 1 - Math.exp(-3.2 * dt);
    cp.current.lerp(gp, k);
    cq.current.slerp(goalQ, k);
    camera.position.copy(cp.current);
    camera.quaternion.copy(cq.current);
    persp.fov = THREE.MathUtils.damp(persp.fov, gfov, 3.2, dt);
    persp.updateProjectionMatrix();
  });
  return null;
};

export const GalleryScene: React.FC<SceneProps> = ({ data, strings, onSelect }) => {
  const fonts = useFontsReady();
  const damask = useMemo(plasterTexture, []);
  const floorTex = useMemo(stoneFloor, []);
  const geos = useMemo(() => ({ door: makeWallGeometry(true), plain: makeWallGeometry(false) }), []);
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      camera={{ fov: 62, near: 0.1, far: 220, position: [0, 40, 30] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0 }}
    >
      <color attach="background" args={['#150809']} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#dcecff', '#b8997e', 0.7]} />
      <directionalLight position={[6, 40, 10]} intensity={1.0} color="#fff3dc" />
      <Sky />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1d0e0f" roughness={1} />
      </mesh>
      <Suspense fallback={null}>
        {[0, 1, 2, 3].map((i) => (
          <RoomShell key={i} index={i} strings={strings} fonts={fonts} damask={damask} floorTex={floorTex} geos={geos} />
        ))}
        <Content data={data} strings={strings} onSelect={onSelect} fonts={fonts} />
      </Suspense>
      <Rig />
    </Canvas>
  );
};
