// Matemática de animação e cor usada por todo o estúdio.
export const TAU = Math.PI * 2;
export const mistura = (a, b, k) => a + (b - a) * k;
export const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// passagem suave de 0 a 1 entre os instantes a e b
export const suave = (a, b, t) => { const k = limita((t - a) / (b - a)); return k * k * (3 - 2 * k); };
// mola: sai de 0, passa um pouco de 1 e assenta
export const mola = (t, t0, d = .55) => {
  const k = (t - t0) / d;
  return k <= 0 ? 0 : k > 2.2 ? 1 : 1 - Math.exp(-5 * k) * Math.cos(k * 9);
};
// tranco: balanço curto em volta de 0, para impactos
export const tranco = (t, t0, f = 1) => { const k = t - t0; return k < 0 || k > .8 ? 0 : f * Math.exp(-6 * k) * Math.sin(k * 24); };
// valor por marcas [tempo, valor], com passagem suave entre elas
export const marcas = (t, ...p) => {
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t < p[i][0]) return mistura(p[i - 1][1], p[i][1], suave(p[i - 1][0], p[i][0], t));
  return p.at(-1)[1];
};

const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const tom = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(mistura(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };
export const claridade = h => { const [r, g, b] = rgb(h); return (.299 * r + .587 * g + .114 * b) / 255; };

// Curva fechada suave que passa por todos os pontos (Catmull-Rom)
export function suaviza(pts, passos = 8) {
  const n = pts.length, r = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let j = 0; j < passos; j++) {
      const t = j / passos, t2 = t * t, t3 = t2 * t;
      r.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  return r;
}
