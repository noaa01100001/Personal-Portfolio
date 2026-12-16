// Estado de navegación compartido entre el DOM y la escena 3D (fuera de React para evitar re-renders por frame).
export const SPACING = 8;
export const FIRST_Z = 9;

export const nav = {
  target: 0,
  current: 0,
  max: 1,
  locked: false,
  mouseX: 0,
  mouseY: 0,
};

export const setMax = (count: number) => {
  nav.max = FIRST_Z + (count - 1) * SPACING + 6;
};

export const clamp = (v: number) => Math.min(nav.max, Math.max(0, v));
export const scrollBy = (d: number) => {
  if (!nav.locked) nav.target = clamp(nav.target + d);
};
export const scrollTo = (v: number) => {
  nav.target = clamp(v);
};
export const frameDistance = (i: number) => FIRST_Z + i * SPACING - 3;

// Salto directo a una posición con ?z=NN (útil para pruebas y capturas)
if (typeof window !== 'undefined') {
  const z = new URLSearchParams(window.location.search).get('z');
  if (z) {
    nav.target = Number(z);
    nav.current = Number(z);
  }
}
