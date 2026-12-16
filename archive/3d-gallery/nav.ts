// Estado de cámara/navegación compartido entre el DOM y la escena 3D (fuera de React para evitar re-renders por frame).
export const ROOM_SIZE = 16;
export const WALL_T = 0.5;
export const HEIGHT = 9.5;
const C = ROOM_SIZE / 2 + WALL_T; // 8.5

// Plano 2x2: I (arriba-izq) · II (arriba-der) / IV (abajo-izq) · III (abajo-der). Recorrido en "U": I → II → III → IV
export const ROOM_CENTERS: [number, number][] = [
  [-C, -C],
  [C, -C],
  [C, C],
  [-C, C],
];
// Orientación inicial al entrar a cada sala (yaw 0 mira al norte, -z)
export const DEFAULT_YAW = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

export type Wall = 'N' | 'E' | 'S' | 'W';
export const DOORS: Record<number, Partial<Record<Wall, number>>> = {
  0: { E: 1 },
  1: { W: 0, S: 2 },
  2: { N: 1, W: 3 },
  3: { E: 2 },
};

export const cam = {
  view: 0, // -1 = plano general, 0..3 = sala
  locked: false,
  drag: 0, // distancia arrastrada en el último gesto (para ignorar clicks tras arrastrar)
  // plano
  panX: 0,
  panZ: 0,
  dist: 50,
  az: 0,
  pol: 0.5,
  // sala
  yaw: 0,
  pitch: 0,
  ox: 0,
  oz: 0,
  zoom: 0,
  instant: false,
};

type Listener = (view: number) => void;
const listeners = new Set<Listener>();
export const subscribe = (fn: Listener) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const emit = () => listeners.forEach((l) => l(cam.view));

export const goRoom = (i: number) => {
  cam.view = i;
  cam.yaw = DEFAULT_YAW[i];
  cam.pitch = 0;
  cam.ox = 0;
  cam.oz = 0;
  cam.zoom = 0.3;
  emit();
};
export const goPlan = () => {
  cam.view = -1;
  cam.panX = 0;
  cam.panZ = 0;
  cam.dist = 54;
  cam.az = 0;
  cam.pol = 0.32;
  emit();
};

// Parámetros de URL para pruebas/capturas: ?v=plan|0..3&yaw=1.2&zoom=0.8
if (typeof window !== 'undefined') {
  const q = new URLSearchParams(window.location.search);
  const v = q.get('v');
  if (v === 'plan') {
    goPlan();
    cam.instant = true;
  } else if (v !== null && !Number.isNaN(Number(v))) {
    goRoom(Number(v));
    cam.instant = true;
  } else {
    goRoom(0);
  }
  if (q.get('yaw')) cam.yaw = Number(q.get('yaw'));
  if (q.get('pitch')) cam.pitch = Number(q.get('pitch'));
  if (q.get('zoom')) cam.zoom = Number(q.get('zoom'));
}
