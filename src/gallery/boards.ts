import * as THREE from 'three';

export const GOLD = '#c9a24a';
export const BURGUNDY = '#5a1020';
export const INK = '#2b1810';
export const CREAM = '#f3e7cc';

export const F = {
  display: (s: number) => `700 ${s}px "Cinzel Decorative", Cinzel, serif`,
  title: (s: number) => `600 ${s}px Cinzel, serif`,
  body: (s: number) => `500 ${s}px "Cormorant Garamond", Georgia, serif`,
  bodyB: (s: number) => `700 ${s}px "Cormorant Garamond", Georgia, serif`,
  italic: (s: number) => `italic 500 ${s}px "Cormorant Garamond", Georgia, serif`,
};

export const makeTexture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/* ---------- flujo de texto con autoajuste ---------- */
export interface Block {
  t: string;
  f: (s: number) => string;
  s: number;
  c: string;
  lh?: number; // interlineado relativo
  gap?: number; // espacio posterior (px a escala 1)
  align?: 'left' | 'center';
  maxLines?: number;
}

const run = (g: CanvasRenderingContext2D, blocks: Block[], x: number, y: number, maxW: number, sc: number, draw: boolean) => {
  for (const b of blocks) {
    const size = Math.round(b.s * sc);
    g.font = b.f(size);
    g.fillStyle = b.c;
    g.textAlign = b.align === 'center' ? 'center' : 'left';
    const tx = b.align === 'center' ? x + maxW / 2 : x;
    const lh = size * (b.lh ?? 1.25);
    const words = b.t.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (g.measureText(test).width > maxW && line) {
        lines.push(line);
        line = w;
      } else line = test;
    }
    lines.push(line);
    const shown = b.maxLines ? lines.slice(0, b.maxLines) : lines;
    if (b.maxLines && lines.length > b.maxLines) shown[shown.length - 1] += '…';
    y += size * 0.85;
    shown.forEach((l, i) => {
      if (draw) g.fillText(l, tx, y);
      if (i < shown.length - 1) y += lh;
    });
    y += lh - size * 0.85 + (b.gap ?? 0) * sc;
  }
  return y;
};

export const flow = (g: CanvasRenderingContext2D, blocks: Block[], x: number, y: number, maxW: number, maxH: number) => {
  let sc = 1;
  while (sc > 0.3 && run(g, blocks, x, y, maxW, sc, false) - y > maxH) sc *= 0.94;
  return run(g, blocks, x, y, maxW, sc, true);
};

/* ---------- pergamino con borde dorado ---------- */
export const parchment = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f6ecd3');
  grad.addColorStop(1, '#ead9b4');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(120,80,30,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  g.strokeStyle = '#a77a2c';
  g.lineWidth = 6;
  g.strokeRect(22, 22, w - 44, h - 44);
  g.lineWidth = 2;
  g.strokeRect(36, 36, w - 72, h - 72);
  // esquinas florales
  g.fillStyle = '#a77a2c';
  for (const [cx, cy] of [[36, 36], [w - 36, 36], [36, h - 36], [w - 36, h - 36]]) {
    g.beginPath();
    g.moveTo(cx, cy - 14);
    g.lineTo(cx + 14, cy);
    g.lineTo(cx, cy + 14);
    g.lineTo(cx - 14, cy);
    g.closePath();
    g.fill();
  }
};

export const ornament = (g: CanvasRenderingContext2D, cx: number, y: number, len: number, color = '#a77a2c') => {
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - len, y);
  g.lineTo(cx - 18, y);
  g.moveTo(cx + 18, y);
  g.lineTo(cx + len, y);
  g.stroke();
  g.beginPath();
  g.moveTo(cx, y - 9);
  g.lineTo(cx + 9, y);
  g.lineTo(cx, y + 9);
  g.lineTo(cx - 9, y);
  g.closePath();
  g.fill();
};

export const textBoard = (w: number, h: number, kicker: string, title: string, blocks: Block[]) =>
  makeTexture(w, h, (g) => {
    parchment(g, w, h);
    const pad = 90;
    const maxW = w - pad * 2;
    g.textAlign = 'center';
    g.fillStyle = '#a0402a';
    g.font = F.title(30);
    g.fillText(kicker.toUpperCase(), w / 2, 108);
    g.fillStyle = BURGUNDY;
    g.font = F.title(58);
    let size = 58;
    while (g.measureText(title).width > maxW && size > 26) {
      size -= 2;
      g.font = F.title(size);
    }
    g.fillText(title, w / 2, 178);
    ornament(g, w / 2, 214, 200);
    flow(g, blocks, pad, 245, maxW, h - 245 - pad + 20);
  });

/* ---------- papel tapiz damasco ---------- */
export const damaskTexture = () => {
  const t = makeTexture(512, 512, (g) => {
    g.fillStyle = '#5a1020';
    g.fillRect(0, 0, 512, 512);
    const motif = (cx: number, cy: number) => {
      g.save();
      g.translate(cx, cy);
      g.fillStyle = '#74182f';
      g.beginPath();
      g.moveTo(0, -120);
      g.bezierCurveTo(70, -70, 70, -10, 0, 40);
      g.bezierCurveTo(-70, -10, -70, -70, 0, -120);
      g.fill();
      g.fillStyle = '#4a0b19';
      g.beginPath();
      g.moveTo(0, -80);
      g.bezierCurveTo(34, -50, 34, -15, 0, 15);
      g.bezierCurveTo(-34, -15, -34, -50, 0, -80);
      g.fill();
      g.strokeStyle = '#a8702f';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(0, 40);
      g.bezierCurveTo(60, 70, 90, 110, 50, 140);
      g.moveTo(0, 40);
      g.bezierCurveTo(-60, 70, -90, 110, -50, 140);
      g.stroke();
      g.fillStyle = '#a8702f';
      g.beginPath();
      g.arc(0, -10, 5, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    for (const [x, y] of [[128, 128], [384, 384], [-128, 128], [640, 128], [128, 640], [384, -128], [640, 384], [-128, 384]]) motif(x, y);
    g.strokeStyle = 'rgba(168,112,47,0.35)';
    g.lineWidth = 2;
    for (let i = -512; i <= 1024; i += 128) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 512, 512);
      g.moveTo(i, 512);
      g.lineTo(i + 512, 0);
      g.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 3, 1 / 3);
  return t;
};

export const marbleFloor = () => {
  const t = makeTexture(512, 512, (g) => {
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const dark = (r + c) % 2 === 0;
        g.fillStyle = dark ? '#1b1614' : '#eee6d6';
        g.fillRect(c * 128, r * 128, 128, 128);
        g.strokeStyle = dark ? 'rgba(201,162,74,0.55)' : 'rgba(150,120,70,0.35)';
        g.lineWidth = 3;
        g.strokeRect(c * 128 + 5, r * 128 + 5, 118, 118);
        // vetas
        g.strokeStyle = dark ? 'rgba(255,255,255,0.07)' : 'rgba(80,60,40,0.12)';
        g.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          g.beginPath();
          const x0 = c * 128 + Math.random() * 128;
          const y0 = r * 128 + Math.random() * 128;
          g.moveTo(x0, y0);
          g.bezierCurveTo(x0 + 30, y0 + 20, x0 - 20, y0 + 50, x0 + 25, y0 + 80);
          g.stroke();
        }
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2); // 8 unidades por repetición → baldosas de 2
  return t;
};

export const ceilingTexture = () =>
  makeTexture(512, 512, (g) => {
    g.fillStyle = '#eadfc6';
    g.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const x = c * 128;
        const y = r * 128;
        g.fillStyle = '#dfd0ae';
        g.fillRect(x + 10, y + 10, 108, 108);
        g.strokeStyle = GOLD;
        g.lineWidth = 5;
        g.strokeRect(x + 6, y + 6, 116, 116);
        g.lineWidth = 2;
        g.strokeRect(x + 16, y + 16, 96, 96);
        g.fillStyle = GOLD;
        g.beginPath();
        g.arc(x + 64, y + 64, 12, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = GOLD;
        g.beginPath();
        g.arc(x + 64, y + 64, 26, 0, Math.PI * 2);
        g.stroke();
      }
  });

export const roomLabelTexture = (roman: string, name: string) =>
  makeTexture(1024, 512, (g) => {
    g.textAlign = 'center';
    g.fillStyle = 'rgba(243,231,204,0.96)';
    g.font = F.display(210);
    g.fillText(roman, 512, 250);
    g.font = F.title(54);
    g.fillText(name.toUpperCase(), 512, 360);
    ornament(g, 512, 410, 280, 'rgba(201,162,74,0.9)');
  });
