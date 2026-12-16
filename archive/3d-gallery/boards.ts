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

/* ======================= Texturas detalladas ======================= */

// Yeso rosado con nubes de color, grano y damasco tono sobre tono
export const plasterTexture = () => {
  const S = 1024;
  const t = makeTexture(S, S, (g) => {
    g.fillStyle = '#d8b2a1';
    g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * S;
      const y = Math.random() * S;
      const r = 80 + Math.random() * 240;
      const light = Math.random() > 0.5;
      for (const dx of [-S, 0, S])
        for (const dy of [-S, 0, S]) {
          const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          gr.addColorStop(0, light ? 'rgba(255,236,226,0.11)' : 'rgba(120,70,60,0.09)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr;
          g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
        }
    }
    for (let i = 0; i < 12000; i++) {
      g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,242,232' : '92,52,42'},${Math.random() * 0.07})`;
      g.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 3, 1 + Math.random() * 3);
    }
    // damasco sutil
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const cx = (128 + i * 256 + (j % 2) * 128) % S;
        const cy = 128 + j * 256;
        g.save();
        g.translate(cx, cy);
        g.fillStyle = 'rgba(255,240,232,0.075)';
        g.beginPath();
        g.moveTo(0, -95);
        g.bezierCurveTo(56, -55, 56, -8, 0, 32);
        g.bezierCurveTo(-56, -8, -56, -55, 0, -95);
        g.fill();
        g.strokeStyle = 'rgba(255,240,232,0.1)';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(0, 32);
        g.bezierCurveTo(46, 54, 70, 88, 40, 110);
        g.moveTo(0, 32);
        g.bezierCurveTo(-46, 54, -70, 88, -40, 110);
        g.stroke();
        g.restore();
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 4, 1 / 4);
  return t;
};

// Suelo de piedra con taracea geométrica (rombos), vetas y juntas
export const stoneFloor = () => {
  const S = 256;
  const N = 4;
  const W = S * N;
  const map = makeTexture(W, W, (g) => {
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const x = c * S;
        const y = r * S;
        const alt = (r + c) % 2 === 0;
        g.fillStyle = alt ? '#eadfca' : '#d8cab0';
        g.fillRect(x, y, S, S);
        for (let k = 0; k < 420; k++) {
          g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,250,238' : '110,92,70'},${Math.random() * 0.07})`;
          g.fillRect(x + Math.random() * S, y + Math.random() * S, 1 + Math.random() * 3, 1 + Math.random() * 2);
        }
        for (let k = 0; k < 5; k++) {
          g.strokeStyle = `rgba(105,88,68,${0.08 + Math.random() * 0.12})`;
          g.lineWidth = 1 + Math.random() * 1.5;
          const x0 = x + Math.random() * S;
          const y0 = y + Math.random() * S;
          g.beginPath();
          g.moveTo(x0, y0);
          g.bezierCurveTo(x0 + 50, y0 + 30, x0 - 40, y0 + 90, x0 + 30, y0 + 160);
          g.stroke();
        }
        g.save();
        g.beginPath();
        g.rect(x, y, S, S);
        g.clip();
        g.translate(x + S / 2, y + S / 2);
        g.rotate(Math.PI / 4);
        const d = S * 0.34;
        g.fillStyle = alt ? '#b7a47f' : '#c8b891';
        g.fillRect(-d, -d, d * 2, d * 2);
        g.strokeStyle = '#6a5740';
        g.lineWidth = 4;
        g.strokeRect(-d, -d, d * 2, d * 2);
        g.strokeStyle = '#9a8460';
        g.lineWidth = 2;
        g.strokeRect(-d * 0.72, -d * 0.72, d * 1.44, d * 1.44);
        g.fillStyle = '#7a6548';
        g.fillRect(-d * 0.22, -d * 0.22, d * 0.44, d * 0.44);
        g.restore();
        g.fillStyle = '#85704f';
        for (const [cx, cy] of [[x, y], [x + S, y], [x, y + S], [x + S, y + S]]) {
          g.save();
          g.translate(cx, cy);
          g.rotate(Math.PI / 4);
          g.fillRect(-12, -12, 24, 24);
          g.restore();
        }
        g.strokeStyle = '#a69573';
        g.lineWidth = 5;
        g.strokeRect(x + 2.5, y + 2.5, S - 5, S - 5);
      }
  });
  const bump = makeTexture(W, W, (g) => {
    g.fillStyle = '#bdbdbd';
    g.fillRect(0, 0, W, W);
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const x = c * S;
        const y = r * S;
        g.strokeStyle = '#000';
        g.lineWidth = 8;
        g.strokeRect(x + 4, y + 4, S - 8, S - 8);
        g.save();
        g.translate(x + S / 2, y + S / 2);
        g.rotate(Math.PI / 4);
        const d = S * 0.34;
        g.strokeStyle = '#555';
        g.lineWidth = 5;
        g.strokeRect(-d, -d, d * 2, d * 2);
        g.restore();
      }
  });
  bump.colorSpace = THREE.NoColorSpace;
  for (const t of [map, bump]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2); // 8 unidades por repetición → baldosas de 2
  }
  return { map, bump };
};

export const goldTexture = () => {
  const t = makeTexture(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 256, 256);
    gr.addColorStop(0, '#f8e08c');
    gr.addColorStop(0.35, '#c99a35');
    gr.addColorStop(0.62, '#f0d072');
    gr.addColorStop(1, '#a87c24');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 4; i++) {
        const cx = 32 + i * 64;
        const cy = 32 + row * 64;
        const flip = (i + row) % 2 === 0 ? 1 : -1;
        g.strokeStyle = 'rgba(105,70,14,0.6)';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(cx, cy, 22, flip > 0 ? 0 : Math.PI, flip > 0 ? Math.PI * 1.5 : Math.PI * 2.5);
        g.stroke();
        g.strokeStyle = 'rgba(255,246,196,0.55)';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx - 2, cy - 2, 22, flip > 0 ? 0 : Math.PI, flip > 0 ? Math.PI * 1.5 : Math.PI * 2.5);
        g.stroke();
        g.fillStyle = 'rgba(105,70,14,0.55)';
        g.beginPath();
        g.arc(cx, cy, 5, 0, Math.PI * 2);
        g.fill();
      }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

export const skyTexture = () => {
  const t = makeTexture(1024, 1024, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, '#1d6fcf');
    gr.addColorStop(1, '#6fb4ee');
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 130; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const r = 50 + Math.random() * 130;
      for (const dx of [-1024, 0, 1024])
        for (const dy of [-1024, 0, 1024]) {
          g.save();
          g.translate(x + dx, y + dy);
          g.scale(1.8, 1);
          const cg = g.createRadialGradient(0, 0, 0, 0, 0, r);
          cg.addColorStop(0, 'rgba(255,255,255,0.32)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = cg;
          g.fillRect(-r, -r, r * 2, r * 2);
          g.restore();
        }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  return t;
};

export const softShadowTexture = () =>
  makeTexture(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 10, 64, 64, 64);
    gr.addColorStop(0, 'rgba(20,6,6,0.75)');
    gr.addColorStop(1, 'rgba(20,6,6,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });
