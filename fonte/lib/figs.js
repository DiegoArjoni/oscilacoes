// Figuras estáticas (SVG) usadas no conteúdo, na apostila, nos slides e nos exercícios.
// Cores por classe: .ax eixos, .gr grade, .c1 sinal (azul), .c2 laranja, .c3 vermelho, .c4 violeta, .mut cinza.
const TAU = 2 * Math.PI;
const f2 = (v, d = 2) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d).replace('.', ',').replace(/,?0+$/, m => (m.startsWith(',') ? '' : m)).replace(/,$/, '');
const num = v => {
  const s = (+v.toFixed(6)).toString().replace('.', ',');
  return s;
};

function arrowDefs(id) {
  return `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>`;
}
let uid = 0;

// ---------- gráfico genérico ----------
function plot(o) {
  const W = o.w || 560, H = o.h || 260, L = o.L || 54, R = o.R || 18, T = o.T || 16, B = o.B || 40;
  const pw = W - L - R, ph = H - T - B;
  const [x0, x1, xs] = o.x, [y0, y1, ys] = o.y;
  const X = x => L + (x - x0) / (x1 - x0) * pw, Y = y => T + (y1 - y) / (y1 - y0) * ph;
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'gráfico'}" class="plot">${arrowDefs(id)}`;
  // grade e marcas
  for (let x = Math.ceil(x0 / xs - 1e-9) * xs; x <= x1 + 1e-9; x += xs) {
    s += `<line class="gr" x1="${X(x)}" y1="${T}" x2="${X(x)}" y2="${T + ph}"/>`;
    s += `<text class="tk" x="${X(x)}" y="${Y(Math.max(y0, Math.min(0, y1))) + 15}" text-anchor="middle">${num(x)}</text>`;
  }
  for (let y = Math.ceil(y0 / ys - 1e-9) * ys; y <= y1 + 1e-9; y += ys) {
    s += `<line class="gr" x1="${L}" y1="${Y(y)}" x2="${L + pw}" y2="${Y(y)}"/>`;
    if (Math.abs(y) > 1e-9 || y0 >= 0) s += `<text class="tk" x="${L - 7}" y="${Y(y) + 4}" text-anchor="end">${num(y)}</text>`;
  }
  const yz = Y(Math.max(y0, Math.min(0, y1)));
  s += `<line class="ax" x1="${L}" y1="${yz}" x2="${L + pw + 8}" y2="${yz}" marker-end="url(#${id})"/>`;
  s += `<line class="ax" x1="${L}" y1="${T + ph}" x2="${L}" y2="${T - 8}" marker-end="url(#${id})"/>`;
  s += `<text class="lb" x="${L + pw}" y="${yz - 7}" text-anchor="end">${o.xl || ''}</text>`;
  s += `<text class="lb" x="${L + 6}" y="${T + 4}">${o.yl || ''}</text>`;
  (o.curves || []).forEach(c => {
    let d = '';
    const n = c.n || 500, a = c.from ?? x0, b = c.to ?? x1;
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(c.f(x)).toFixed(1); }
    s += `<path class="${c.cls || 'c1'} ln${c.dash ? ' dash' : ''}" d="${d}"/>`;
  });
  (o.hlines || []).forEach(h => { s += `<line class="${h.cls || 'mut'} ln dash thin" x1="${X(h.from ?? x0)}" y1="${Y(h.y)}" x2="${X(h.to ?? x1)}" y2="${Y(h.y)}"/>`; if (h.t) s += `<text class="an ${h.cls || 'mut'}" x="${X(h.tx ?? h.to ?? x1) - 2}" y="${Y(h.y) - 5}" text-anchor="end">${h.t}</text>`; });
  (o.vlines || []).forEach(h => { s += `<line class="${h.cls || 'mut'} ln dash thin" x1="${X(h.x)}" y1="${Y(h.from ?? y0)}" x2="${X(h.x)}" y2="${Y(h.to ?? y1)}"/>`; if (h.t) s += `<text class="an ${h.cls || 'mut'}" x="${X(h.x) + 4}" y="${Y(h.ty ?? (h.to ?? y1)) + 12}">${h.t}</text>`; });
  (o.spans || []).forEach(sp => { // cota horizontal (ex.: período)
    const yy = Y(sp.y); s += `<line class="${sp.cls || 'c2'} ln thin" x1="${X(sp.a)}" y1="${yy}" x2="${X(sp.b)}" y2="${yy}" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an ${sp.cls || 'c2'}" x="${(X(sp.a) + X(sp.b)) / 2}" y="${sp.below ? yy + 16 : yy - 6}" text-anchor="middle">${sp.t}</text>`;
  });
  (o.vspans || []).forEach(sp => {
    const xx = X(sp.x); s += `<line class="${sp.cls || 'c2'} ln thin" x1="${xx}" y1="${Y(sp.a)}" x2="${xx}" y2="${Y(sp.b)}" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an ${sp.cls || 'c2'}" x="${xx + 6}" y="${(Y(sp.a) + Y(sp.b)) / 2 + 4}">${sp.t}</text>`;
  });
  (o.dots || []).forEach(d => { s += `<circle class="${d.cls || 'c1'} fill" cx="${X(d.x)}" cy="${Y(d.y)}" r="4.5"/>`; if (d.t) s += `<text class="an ${d.cls || 'c1'}" x="${X(d.x) + (d.dx ?? 7)}" y="${Y(d.y) + (d.dy ?? -7)}" ${d.anchor ? `text-anchor="${d.anchor}"` : ''}>${d.t}</text>`; });
  (o.texts || []).forEach(t => { s += `<text class="an ${t.cls || ''}" x="${X(t.x)}" y="${Y(t.y)}" ${t.anchor ? `text-anchor="${t.anchor}"` : ''}>${t.t}</text>`; });
  return s + '</svg>';
}

// ---------- desenhos ----------
function spring(x0, y0, x1, y1, coils = 8, amp = 9) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, lead = Math.min(12, L * .12);
  let d = `M${x0} ${y0}L${x0 + ux * lead} ${y0 + uy * lead}`;
  const n = coils * 2;
  for (let i = 1; i <= n; i++) { const s = lead + (L - 2 * lead) * (i - .5) / n, sd = (i % 2 ? 1 : -1) * amp; d += `L${(x0 + ux * s + nx * sd).toFixed(1)} ${(y0 + uy * s + ny * sd).toFixed(1)}`; }
  d += `L${x1 - ux * lead} ${y1 - uy * lead}L${x1} ${y1}`;
  return `<path class="spring" d="${d}"/>`;
}
function hatchV(x, y0, y1, left = true) { let s = `<line class="ink thick" x1="${x}" y1="${y0}" x2="${x}" y2="${y1}"/>`; for (let y = y0 + 6; y < y1; y += 10) s += `<line class="mut" x1="${x}" y1="${y}" x2="${x + (left ? -8 : 8)}" y2="${y + 8}"/>`; return s; }
function hatchH(y, x0, x1, up = false) { let s = `<line class="ink thick" x1="${x0}" y1="${y}" x2="${x1}" y2="${y}"/>`; for (let x = x0 + 6; x < x1; x += 10) s += `<line class="mut" x1="${x}" y1="${y}" x2="${x - 8}" y2="${y + (up ? -8 : 8)}"/>`; return s; }

const FIG = {};

FIG.massamola = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 560 230" role="img" aria-label="Sistema massa-mola horizontal" class="diag">${arrowDefs(id)}`;
  // linha 1: equilíbrio
  [[60, 0], [160, 70]].forEach(([y, dx], i) => {
    s += hatchV(40, y - 34, y + 24) + hatchH(y + 24, 40, 520);
    s += spring(40, y, 220 + dx, y, 9, 10);
    s += `<rect class="blk" x="${220 + dx}" y="${y - 30}" width="64" height="54" rx="3"/><text class="lb" x="${252 + dx}" y="${y + 2}" text-anchor="middle">m</text>`;
    const lines = i ? ['Deslocado de x > 0:', 'a mola puxa de volta'] : ['Mola relaxada:', 'x = 0 e F = 0'];
    s += `<text class="an mut" x="380" y="${y - 6}">${lines[0]}</text><text class="an mut" x="380" y="${y + 12}">${lines[1]}</text>`;
    if (i) {
      s += `<line class="c2 ln thick" x1="${252 + dx}" y1="${y + 38}" x2="${252 + dx - 70}" y2="${y + 38}" marker-end="url(#${id})"/><text class="an c2" x="${252 + dx - 76}" y="${y + 42}" text-anchor="end">F = −kx</text>`;
      s += `<line class="c1 ln" x1="252" y1="${y - 46}" x2="${252 + dx}" y2="${y - 46}" marker-end="url(#${id})"/><text class="an c1" x="${252 + dx / 2}" y="${y - 52}" text-anchor="middle">x</text>`;
    }
  });
  s += `<line class="mut ln dash thin" x1="252" y1="14" x2="252" y2="200"/><text class="an mut" x="256" y="214">equilíbrio</text>`;
  return s + '</svg>';
};

FIG.vertical = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 560 300" role="img" aria-label="Mola vertical: comprimento natural, equilíbrio e posição deslocada" class="diag">${arrowDefs(id)}`;
  const cols = [[90, 120, 'natural'], [280, 170, 'equilíbrio'], [470, 215, 'deslocado']];
  cols.forEach(([x, yb, t], i) => {
    s += hatchH(30, x - 50, x + 50, true);
    s += spring(x, 30, x, yb, 8, 11);
    if (i) s += `<rect class="blk" x="${x - 26}" y="${yb}" width="52" height="44" rx="3"/><text class="lb" x="${x}" y="${yb + 27}" text-anchor="middle">m</text>`;
    else s += `<line class="ink thick" x1="${x - 16}" y1="${yb}" x2="${x + 16}" y2="${yb}"/>`;
    s += `<text class="an mut" x="${x}" y="290" text-anchor="middle">${t}</text>`;
  });
  s += `<line class="mut ln dash thin" x1="40" y1="120" x2="540" y2="120"/><line class="c3 ln dash thin" x1="240" y1="170" x2="540" y2="170"/>`;
  s += `<line class="c4 ln" x1="330" y1="120" x2="330" y2="170" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an c4" x="337" y="150">δ</text>`;
  s += `<line class="c1 ln" x1="525" y1="170" x2="525" y2="215" marker-end="url(#${id})"/><text class="an c1" x="531" y="198">y</text>`;
  // DCL no equilíbrio
  s += `<line class="c2 ln thick" x1="210" y1="194" x2="210" y2="150" marker-end="url(#${id})"/><text class="an c2" x="204" y="160" text-anchor="end">kδ</text>`;
  s += `<line class="c3 ln thick" x1="210" y1="194" x2="210" y2="238" marker-end="url(#${id})"/><text class="an c3" x="204" y="236" text-anchor="end">mg</text>`;
  return s + '</svg>';
};

FIG.pendulo = () => {
  const id = 'm' + (++uid), px = 200, py = 30, L = 200, th = 0.42;
  const bx = px + L * Math.sin(th), by = py + L * Math.cos(th);
  let s = `<svg viewBox="0 0 520 320" role="img" aria-label="Pêndulo simples com forças" class="diag">${arrowDefs(id)}`;
  s += hatchH(py, px - 60, px + 60, true);
  s += `<line class="mut ln dash thin" x1="${px}" y1="${py}" x2="${px}" y2="${py + L + 30}"/>`;
  s += `<line class="ink" x1="${px}" y1="${py}" x2="${bx}" y2="${by}" stroke-width="2"/>`;
  s += `<path class="c4 ln" d="M${px} ${py + 60} A60 60 0 0 0 ${px + 60 * Math.sin(th)} ${py + 60 * Math.cos(th)}"/><text class="an c4" x="${px + 14}" y="${py + 78}">θ</text>`;
  s += `<path class="c1 ln dash thin" d="M${px} ${py + L} A${L} ${L} 0 0 0 ${bx} ${by}"/><text class="an c1" x="${px - 8}" y="${py + L - 6}" text-anchor="end">s = Lθ</text>`;
  s += `<text class="an" x="${(px + bx) / 2 + 8}" y="${(py + by) / 2}">L</text>`;
  // forças
  s += `<line class="c3 ln thick" x1="${bx}" y1="${by}" x2="${bx}" y2="${by + 80}" marker-end="url(#${id})"/><text class="an c3" x="${bx + 6}" y="${by + 82}">mg</text>`;
  const tx = -Math.cos(th), ty = Math.sin(th); // tangente no sentido de θ decrescente
  const ft = 80 * Math.sin(th);
  s += `<line class="c2 ln thick" x1="${bx}" y1="${by}" x2="${bx + tx * ft}" y2="${by + ty * ft}" marker-end="url(#${id})"/><text class="an c2" x="${bx + tx * ft - 4}" y="${by + ty * ft + 24}" text-anchor="middle">mg sen θ</text>`;
  s += `<line class="c1 ln" x1="${bx}" y1="${by}" x2="${bx - 70 * Math.sin(th)}" y2="${by - 70 * Math.cos(th)}" marker-end="url(#${id})"/><text class="an c1" x="${bx - 70 * Math.sin(th) + 8}" y="${by - 70 * Math.cos(th) + 4}">T</text>`;
  s += `<circle class="bob" cx="${bx}" cy="${by}" r="13"/>`;
  s += `<text class="an mut" x="330" y="70">Componente tangencial</text><text class="an mut" x="330" y="88">da resultante: −mg sen θ</text>`;
  return s + '</svg>';
};

FIG.fasor = () => {
  const id = 'm' + (++uid), cx = 130, cy = 140, R = 90, ph = 0.75;
  let s = `<svg viewBox="0 0 600 280" role="img" aria-label="Fasor girando e sua projeção gerando a senoide" class="diag">${arrowDefs(id)}`;
  s += `<circle class="mut ln thin" cx="${cx}" cy="${cy}" r="${R}" fill="none"/>`;
  s += `<line class="ax" x1="${cx - R - 20}" y1="${cy}" x2="${cx + R + 20}" y2="${cy}"/><line class="ax" x1="${cx}" y1="${cy + R + 20}" x2="${cx}" y2="${cy - R - 22}" marker-end="url(#${id})"/>`;
  const ex = cx + R * Math.cos(ph), ey = cy - R * Math.sin(ph);
  s += `<line class="c1 ln thick" x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}" marker-end="url(#${id})"/><text class="an c1" x="${(cx + ex) / 2 - 6}" y="${(cy + ey) / 2 - 8}" text-anchor="end">A</text>`;
  s += `<path class="c4 ln" d="M${cx + 30} ${cy} A30 30 0 0 0 ${cx + 30 * Math.cos(ph)} ${cy - 30 * Math.sin(ph)}"/><text class="an c4" x="${cx + 36}" y="${cy - 8}">ω₀t + θ₀</text>`;
  s += `<line class="c1 ln dash thin" x1="${ex}" y1="${ey}" x2="${cx}" y2="${ey}"/><circle class="c1 fill" cx="${cx}" cy="${ey}" r="5"/><text class="an c1" x="${cx - 8}" y="${ey + 4}" text-anchor="end">x</text>`;
  // senoide
  const x0 = 270, wpx = 300;
  s += `<line class="ax" x1="${x0}" y1="${cy}" x2="${x0 + wpx + 10}" y2="${cy}" marker-end="url(#${id})"/><text class="lb" x="${x0 + wpx}" y="${cy - 8}" text-anchor="end">t</text>`;
  s += `<line class="ax" x1="${x0}" y1="${cy + R + 14}" x2="${x0}" y2="${cy - R - 18}" marker-end="url(#${id})"/><text class="lb" x="${x0 + 6}" y="${cy - R - 8}">x(t) = A sen(ω₀t + θ₀)</text>`;
  let d = ''; for (let i = 0; i <= 300; i++) { const u = i / 300 * 2.2 * TAU; d += (i ? 'L' : 'M') + (x0 + i / 300 * wpx).toFixed(1) + ' ' + (cy - R * Math.sin(u + ph)).toFixed(1); }
  s += `<path class="c1 ln" d="${d}"/>`;
  s += `<line class="c1 ln dash thin" x1="${cx}" y1="${ey}" x2="${x0}" y2="${ey}"/><circle class="c1 fill" cx="${x0}" cy="${ey}" r="4"/>`;
  s += `<text class="an mut" x="${x0 + 8}" y="${ey + 18}">x(0) = A sen θ₀</text>`;
  return s + '</svg>';
};

FIG.xt = () => { // x(t) anotado: amplitude, período e fase inicial
  const A = 1, w = TAU / 4, th = 1.0;
  return plot({ w: 600, h: 290, x: [0, 9, 1], y: [-1.65, 1.45, 0.5], xl: 't', yl: 'x', aria: 'Gráfico x(t) com amplitude, período e fase inicial, comparado com a curva de fase zero',
    curves: [{ f: t => A * Math.sin(w * t), cls: 'mut', dash: 1 }, { f: t => A * Math.sin(w * t + th), cls: 'c1' }],
    hlines: [{ y: 1, t: '+A', cls: 'c2' }, { y: -1, t: '−A', cls: 'c2' }],
    spans: [{ a: (Math.PI / 2 - th) / w, b: (Math.PI / 2 - th) / w + 4, y: 1.25, t: 'período T' },
            { a: (3 * Math.PI / 2 - th) / w, b: 3, y: -1.2, t: 'θ₀/ω', cls: 'c3', below: 1 }],
    dots: [{ x: 0, y: Math.sin(th), cls: 'c3' }],
    texts: [{ x: 5.15, y: -1.27, t: '● x(0) = A sen θ₀', cls: 'c3' }, { x: 5.15, y: -1.52, t: 'tracejada: mesma onda com θ₀ = 0', cls: 'mut' }] });
};

FIG.leitura_amp = () => { // pico 5,2, vale 1,2, equilíbrio 3,2
  const f = t => 3.2 + 2 * Math.sin(TAU * t / 1.2);
  return plot({ w: 560, h: 230, x: [0, 3.6, 0.5], y: [0, 6.4, 1], xl: 't', yl: 'x (cm)', aria: 'Registro com picos em 5,2 cm, vales em 1,2 cm e equilíbrio em 3,2 cm',
    curves: [{ f, cls: 'c1', to: 2.2 }],
    hlines: [{ y: 5.2, t: 'picos 5,2', cls: 'c2' }, { y: 1.2, t: 'vales 1,2', cls: 'c2' }, { y: 3.2, t: 'equilíbrio 3,2', cls: 'mut' }],
    vspans: [{ x: 2.35, a: 1.2, b: 5.2, t: '4,0', cls: 'c3' }, { x: 2.7, a: 3.2, b: 5.2, t: 'A', cls: 'c1' }] });
};
FIG.leitura_per = () => { // picos em 0,30 + 0,40 k
  const w = TAU / 0.4, pk = [0, 1, 2, 3, 4, 5].map(k => 0.3 + 0.4 * k);
  return plot({ w: 560, h: 220, x: [0, 2.6, 0.2], y: [-1.5, 1.75, 1], xl: 't (s)', yl: 'x', aria: 'Registro com seis picos, o primeiro em 0,30 s e o sexto em 2,30 s',
    curves: [{ f: t => Math.sin(w * t - Math.PI), cls: 'c1' }],
    dots: pk.map((x, i) => ({ x, y: 1, cls: 'c3', t: String(i + 1), dx: -3, dy: -8 })),
    spans: [{ a: 0.3, b: 2.3, y: -1.3, t: '5 ciclos = 2,00 s', cls: 'c3', below: 1 }],
    vlines: [{ x: 0.3, from: -1.3, to: 1, cls: 'mut' }, { x: 2.3, from: -1.3, to: 1, cls: 'mut' }] });
};
FIG.leitura_fase = () => plot({ w: 560, h: 240, x: [0, 1.2, 0.25], y: [-2.7, 2.7, 1], xl: 't / T', yl: 'x (cm)', aria: 'Duas curvas que passam por x = −1 cm em t = 0: uma subindo, com fase −π/6, e outra descendo, com fase 7π/6',
  curves: [{ f: t => 2 * Math.sin(TAU * t - Math.PI / 6), cls: 'c1' }, { f: t => 2 * Math.sin(TAU * t + 7 * Math.PI / 6), cls: 'c3', dash: 1 }],
  hlines: [{ y: -1, cls: 'mut', t: 'x(0) = −1' }],
  dots: [{ x: 0, y: -1, cls: 'ink' }],
  texts: [{ x: 0.33, y: 2.25, t: 'subindo: θ₀ = −π/6', cls: 'c1' }, { x: 0.36, y: -2.35, t: 'descendo: θ₀ = 7π/6', cls: 'c3' }] });

FIG.leitura_x = () => { // registro para o exemplo integrado da aula 1
  const A = 4, T = 0.8, w = TAU / T, th = 5 * Math.PI / 6, p1 = (2.5 * Math.PI - th) / w, p2 = p1 + 2 * T;
  return plot({ w: 600, h: 270, x: [0, 2.4, 0.2], y: [-5.5, 5.5, 1], xl: 't (s)', yl: 'x (cm)', aria: 'Registro senoidal com amplitude 4 cm, período 0,8 s, começando em 2 cm e descendo',
    curves: [{ f: t => A * Math.sin(w * t + th), cls: 'c1' }],
    vlines: [{ x: p1, t: (Math.round(p1 * 1000) / 1000).toString().replace('.', ','), cls: 'mut', from: 0, to: 4, ty: -1.2 }, { x: p2, t: (Math.round(p2 * 1000) / 1000).toString().replace('.', ','), cls: 'mut', from: 0, to: 4, ty: -1.2 }],
    hlines: [{ y: 4, t: '+4', cls: 'c2' }, { y: -4, t: '−4', cls: 'c2' }],
    dots: [{ x: 0, y: 2, cls: 'c3', t: 'x(0) = 2 cm', dx: 10, dy: -8 }, { x: p1, y: 4, cls: 'c1' }, { x: p2, y: 4, cls: 'c1' }] });
};

FIG.xva = () => plot({ w: 600, h: 260, x: [0, 2, 0.25], y: [-1.3, 1.3, 0.5], xl: 't / T', yl: '', aria: 'Posição, velocidade e aceleração no MHS',
  curves: [{ f: t => Math.sin(TAU * t), cls: 'c1' }, { f: t => Math.cos(TAU * t), cls: 'c2' }, { f: t => -Math.sin(TAU * t), cls: 'c3', dash: 1 }],
  texts: [{ x: 0.27, y: 1.12, t: 'x/A', cls: 'c1' }, { x: 0.02, y: 1.12, t: 'v/(Aω₀)', cls: 'c2' }, { x: 0.78, y: 1.12, t: 'a/(Aω₀²)', cls: 'c3' }] });

FIG.energiaX = () => plot({ w: 600, h: 270, x: [-1.25, 1.25, 0.25], y: [0, 1.25, 0.25], xl: 'x / A', yl: 'energia / E', aria: 'Energias em função da posição',
  curves: [{ f: x => x * x, cls: 'c1', from: -1.12, to: 1.12 }, { f: x => 1 - x * x, cls: 'c2', from: -1, to: 1 }],
  hlines: [{ y: 1, t: 'E = ½kA²', cls: 'ink', from: -1, to: 1, tx: 1.22 }],
  vlines: [{ x: -1, from: 0, to: 1, cls: 'mut' }, { x: 1, from: 0, to: 1, cls: 'mut' }],
  dots: [{ x: -0.7071, y: 0.5, t: 'K = U', cls: 'c4', dx: -8, anchor: 'end' }, { x: 0.7071, y: 0.5, cls: 'c4' }],
  texts: [{ x: 0.42, y: 0.08, t: 'U = ½kx²', cls: 'c1' }, { x: 0, y: 0.9, t: 'K = ½k(A² − x²)', cls: 'c2', anchor: 'middle' }, { x: -1.02, y: 1.08, t: 'retorno', cls: 'mut', anchor: 'end' }] });

FIG.energiaT = () => plot({ w: 600, h: 250, x: [0, 1.5, 0.25], y: [0, 1.25, 0.25], xl: 't / T', yl: 'energia / E', aria: 'Energias cinética e potencial no tempo',
  curves: [{ f: t => Math.sin(TAU * t) ** 2, cls: 'c1' }, { f: t => Math.cos(TAU * t) ** 2, cls: 'c2' }],
  hlines: [{ y: 1, t: 'E', cls: 'ink' }, { y: 0.5, t: 'média de K e de U = E/2', cls: 'mut' }],
  texts: [{ x: 0.25, y: 1.07, t: 'U', cls: 'c1', anchor: 'middle' }, { x: 0.5, y: 1.07, t: 'K', cls: 'c2', anchor: 'middle' }] });

FIG.poco = () => { // potencial genérico e aproximação parabólica
  const U = x => 1 - Math.exp(-1.3 * (x - 1)) ; const V = x => U(x) ** 2; // Morse normalizado
  const k = 2 * 1.3 * 1.3;
  return plot({ w: 600, h: 270, x: [0, 4, 0.5], y: [0, 1.2, 0.25], xl: 'x', yl: 'U(x)', aria: 'Poço de potencial e aproximação parabólica',
    curves: [{ f: V, cls: 'c1', from: 0.32, to: 4 }, { f: x => 0.5 * k * (x - 1) ** 2, cls: 'c2', dash: 1, from: 0.33, to: 1.72 }],
    hlines: [{ y: 0.12, from: 0.78, to: 1.3, cls: 'ink', t: 'E pequena', tx: 2.2 }],
    dots: [{ x: 1, y: 0, t: 'x_eq (mínimo)', cls: 'c3', dx: 8, dy: -8 }],
    texts: [{ x: 3.9, y: 0.72, t: 'potencial real', cls: 'c1', anchor: 'end' }, { x: 1.75, y: 1.05, t: '½U″(x_eq)(x − x_eq)²', cls: 'c2' }] });
};

FIG.cilindro = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 520 190" role="img" aria-label="Cilindro rolando preso a uma mola" class="diag">${arrowDefs(id)}`;
  s += hatchV(40, 40, 150) + hatchH(150, 40, 480);
  s += spring(40, 100, 260, 100, 9, 9);
  s += `<circle class="blk" cx="300" cy="100" r="50"/><circle class="ink fill" cx="300" cy="100" r="4"/>`;
  s += `<line class="c1 ln" x1="300" y1="40" x2="360" y2="40" marker-end="url(#${id})"/><text class="an c1" x="330" y="34" text-anchor="middle">x</text>`;
  s += `<text class="an mut" x="365" y="90">m, R</text><text class="an mut" x="365" y="108">rola sem deslizar</text><text class="an mut" x="150" y="84" text-anchor="middle">k</text>`;
  return s + '</svg>';
};

FIG.parachoque = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 560 170" role="img" aria-label="Vagão atingindo para-choque de mola" class="diag">${arrowDefs(id)}`;
  s += hatchH(130, 20, 540) + hatchV(520, 40, 130, false);
  s += `<rect class="blk" x="70" y="56" width="190" height="62" rx="6"/><circle class="ink fill" cx="110" cy="122" r="9"/><circle class="ink fill" cx="220" cy="122" r="9"/><text class="lb" x="165" y="92" text-anchor="middle">vagão m</text>`;
  s += `<line class="c1 ln thick" x1="150" y1="40" x2="230" y2="40" marker-end="url(#${id})"/><text class="an c1" x="240" y="44">v</text>`;
  s += `<rect class="ink fill" x="330" y="70" width="8" height="40"/>` + spring(338, 90, 520, 90, 8, 12) + `<text class="an mut" x="430" y="66" text-anchor="middle">k</text>`;
  return s + '</svg>';
};

FIG.boia = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 520 220" role="img" aria-label="Boia cilíndrica flutuando" class="diag">${arrowDefs(id)}`;
  s += `<rect class="water" x="20" y="90" width="480" height="120"/><line class="c1 ln" x1="20" y1="90" x2="500" y2="90"/>`;
  s += `<rect class="blk" x="220" y="30" width="80" height="150" rx="4"/>`;
  s += `<line class="c4 ln" x1="320" y1="90" x2="320" y2="180" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an c4" x="328" y="140">h (submerso)</text>`;
  s += `<text class="an mut" x="40" y="80">superfície da água</text><text class="an mut" x="230" y="24">área da seção S</text>`;
  return s + '</svg>';
};

FIG.mola_massa = () => {
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 520 150" role="img" aria-label="Mola com massa própria" class="diag">${arrowDefs(id)}`;
  s += hatchV(40, 30, 120) + hatchH(120, 40, 480);
  s += spring(40, 80, 300, 80, 12, 12).replace('class="spring"', 'class="spring heavy"');
  s += `<rect class="blk" x="300" y="52" width="64" height="56" rx="3"/><text class="lb" x="332" y="84" text-anchor="middle">M</text>`;
  s += `<text class="an mut" x="170" y="48" text-anchor="middle">mola de massa mₘ, rigidez k</text>`;
  return s + '</svg>';
};

// gráficos dos exemplos
FIG.ex_t01_3 = () => plot({ w: 600, h: 240, x: [0, 32, 4], y: [-12, 12, 4], xl: 't (s)', yl: 'x (cm)', aria: 'x(t) com período 16 s e amplitude 10 cm', curves: [{ f: t => 10 * Math.sin(TAU / 16 * t), cls: 'c1' }] });
FIG.ex_t01_7 = () => plot({ w: 600, h: 240, x: [0, 20, 2.5], y: [-8, 8, 2], xl: 't (s)', yl: 'v (cm/s)', aria: 'v(t) com período 10 s e amplitude 7 cm/s', curves: [{ f: t => 7 * Math.cos(TAU / 10 * t), cls: 'c2' }] });
FIG.ex_t02_3 = () => plot({ w: 600, h: 240, x: [0, 1.2, 0.1], y: [-4.5, 4.5, 1], xl: 't (s)', yl: 'v (m/s)', aria: 'v(t) com período 0,60 s, máximo 4,0 m/s e v(0) = 1,5 m/s', curves: [{ f: t => 4 * Math.cos(TAU / 0.6 * t - 1.1864), cls: 'c2' }], dots: [{ x: 0, y: 1.5, t: '1,5', cls: 'c3', dx: 7, dy: 4 }] });
FIG.ex_t02_5 = () => plot({ w: 600, h: 240, x: [0, 7, 0.5], y: [-2.5, 2.5, 0.5], xl: 't (s)', yl: 'v (m/s)', aria: 'v(t) com período π s e máximo 2,0 m/s', curves: [{ f: t => 2 * Math.cos(2 * t), cls: 'c2' }], vlines: [{ x: Math.PI, t: 't = π s', from: -2.5, to: 2.5, cls: 'mut' }] });
FIG.n_a1_6 = () => plot({ w: 600, h: 240, x: [0, 1, 0.125], y: [-5, 5, 1], xl: 't (s)', yl: 'x (cm)', aria: 'x(t) com amplitude 4 cm, período 0,5 s e x(0) = 2 cm crescendo', curves: [{ f: t => 4 * Math.sin(4 * Math.PI * t + Math.PI / 6), cls: 'c1' }], dots: [{ x: 0, y: 2, cls: 'c3' }] });


FIG.periodicos = () => {
  const W = 600, H = 300, rows = [
    ['Senoide (movimento harmônico)', t => Math.sin(TAU * t), 'c1'],
    ['Pulsos periódicos (ex.: batimento cardíaco)', t => { const u = t - Math.floor(t); return u < 0.08 ? Math.sin(Math.PI * u / 0.08) : (u > 0.3 && u < 0.45 ? 0.3 * Math.sin(Math.PI * (u - 0.3) / 0.15) : 0); }, 'c3'],
    ['Soma de harmônicos (ex.: vibração de máquina)', t => 0.7 * Math.sin(TAU * t) + 0.35 * Math.sin(3 * TAU * t + 0.6), 'c2']];
  const id = 'm' + (++uid);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Três sinais periódicos com o mesmo período" class="diag">${arrowDefs(id)}`;
  rows.forEach(([t, f, c], i) => {
    const y0 = 50 + i * 95, x0 = 20, pw = 560, sc = 26;
    s += `<text class="an mut" x="${x0}" y="${y0 - 30}">${t}</text><line class="gr" x1="${x0}" y1="${y0}" x2="${x0 + pw}" y2="${y0}"/>`;
    let d = ''; for (let k = 0; k <= 600; k++) { const tt = k / 600 * 3.2; d += (k ? 'L' : 'M') + (x0 + tt / 3.2 * pw).toFixed(1) + ' ' + (y0 - sc * f(tt)).toFixed(1); }
    s += `<path class="${c} ln" d="${d}"/>`;
    const a = x0 + 1 / 3.2 * pw, b = x0 + 2 / 3.2 * pw;
    s += `<line class="mut ln thin" x1="${a}" y1="${y0 + 34}" x2="${b}" y2="${y0 + 34}" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an mut" x="${(a + b) / 2}" y="${y0 + 30}" text-anchor="middle">T</text>`;
  });
  return s + '</svg>';
};
FIG.scotch = () => {
  const id = 'm' + (++uid), cx = 170, cy = 160, r = 70, a = 0.6;
  const px = cx + r * Math.cos(a), py = cy - r * Math.sin(a);
  let s = `<svg viewBox="0 0 560 290" role="img" aria-label="Mecanismo scotch yoke: manivela e corrediça" class="diag">${arrowDefs(id)}`;
  s += `<line class="mut ln dash thin" x1="40" y1="${cy}" x2="520" y2="${cy}"/>`;
  s += `<circle class="mut ln thin dash" cx="${cx}" cy="${cy}" r="${r}"/><circle class="ink fill" cx="${cx}" cy="${cy}" r="5"/>`;
  s += `<rect class="blk" x="${cx - r - 20}" y="${py - 10}" width="${2 * r + 40}" height="20" rx="4" fill-opacity=".55"/>`;
  s += `<rect class="blk" x="${cx + r + 20}" y="${py - 4}" width="120" height="8"/><rect class="blk" x="${cx + r + 140}" y="${py - 30}" width="40" height="60" rx="3"/><text class="an mut" x="${cx + r + 160}" y="${py + 48}" text-anchor="middle">pistão</text>`;
  s += `<line class="ink" stroke-width="5" x1="${cx}" y1="${cy}" x2="${px}" y2="${py}"/><circle class="bob" cx="${px}" cy="${py}" r="7"/>`;
  s += `<path class="c4 ln" d="M${cx + 26} ${cy} A26 26 0 0 0 ${cx + 26 * Math.cos(a)} ${cy - 26 * Math.sin(a)}"/><text class="an c4" x="${cx + 30}" y="${cy + 18}">ωt + θ₀</text>`;
  s += `<line class="c1 ln" x1="${cx + r + 200}" y1="${cy}" x2="${cx + r + 200}" y2="${py}" marker-end="url(#${id})"/><text class="an c1" x="${cx + r + 206}" y="${(cy + py) / 2 + 4}">y</text>`;
  s += `<text class="an mut" x="${cx}" y="${cy + r + 30}" text-anchor="middle">manivela de raio r girando com ω</text>`;
  s += `<text class="an c1" x="${cx + r + 160}" y="${py - 40}" text-anchor="middle">y = r sen(ωt + θ₀)</text>`;
  return s + '</svg>';
};
FIG.n_a1_graf = () => plot({ w: 600, h: 240, x: [0, 1.6, 0.2], y: [-3.5, 3.5, 1], xl: 't (s)', yl: 'x (cm)', aria: 'x(t) com amplitude 3 cm, período 0,8 s e x(0) negativo descendo', curves: [{ f: t => 3 * Math.sin(TAU / 0.8 * t + Math.PI + Math.PI / 6), cls: 'c1' }], dots: [{ x: 0, y: -1.5, cls: 'c3' }] });

module.exports = { FIG, plot, spring, hatchH, hatchV, arrowDefs };

// ======== figuras das aulas 3 a 15 ========
const M_ = (r, z) => 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2);
const TR_ = (r, z) => Math.sqrt(1 + (2 * z * r) ** 2) * M_(r, z);
const clip = (v, a) => Math.max(-a, Math.min(a, v));
const ZC = [['c3', 0.05], ['c2', 0.1], ['c1', 0.2], ['c4', 0.5], ['mut', 1.0]];
FIG.regimes = () => {
  const w = TAU, sub = t => { const z = 0.1, wd = w * Math.sqrt(1 - z * z); return Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t)); };
  const cri = t => (1 + w * t) * Math.exp(-w * t);
  const sup = t => { const z = 2, q = Math.sqrt(z * z - 1), s1 = -w * (z - q), s2 = -w * (z + q); return (s2 * Math.exp(s1 * t) - s1 * Math.exp(s2 * t)) / (s2 - s1); };
  return plot({ w: 600, h: 260, x: [0, 3, 0.5], y: [-1, 1.1, 0.5], xl: 't / T₀', yl: 'x / x₀', aria: 'Resposta livre nos três regimes de amortecimento',
    curves: [{ f: sub, cls: 'c1' }, { f: cri, cls: 'c3' }, { f: sup, cls: 'c2' }],
    texts: [{ x: 0.55, y: -0.82, t: 'subamortecido (ζ = 0,1)', cls: 'c1' }, { x: 0.42, y: 0.62, t: 'crítico (ζ = 1)', cls: 'c3' }, { x: 1.45, y: 0.62, t: 'superamortecido (ζ = 2)', cls: 'c2' }] });
};
FIG.envoltoria = () => {
  const z = 0.06, w = TAU, wd = w * Math.sqrt(1 - z * z), x = t => Math.exp(-z * w * t) * Math.cos(wd * t);
  const Td = TAU / wd;
  return plot({ w: 600, h: 260, x: [0, 5, 1], y: [-1.1, 1.15, 0.5], xl: 't (s)', yl: 'x', aria: 'Decaimento subamortecido com envoltória exponencial',
    curves: [{ f: x, cls: 'c1' }, { f: t => Math.exp(-z * w * t), cls: 'c2', dash: 1 }, { f: t => -Math.exp(-z * w * t), cls: 'c2', dash: 1 }],
    dots: [{ x: 0, y: 1, t: 'x₁', cls: 'c3', dx: 8, dy: 4 }, { x: Td, y: Math.exp(-z * w * Td), t: 'x₂', cls: 'c3', dx: 6, dy: -8 }, { x: 2 * Td, y: Math.exp(-2 * z * w * Td), t: 'x₃', cls: 'c3', dx: 6, dy: -8 }],
    spans: [{ a: 3 * Td, b: 4 * Td, y: 0.75, t: 'T_d' }], texts: [{ x: 4.95, y: 0.5, t: '±C e^(−γt)', cls: 'c2', anchor: 'end' }] });
};
FIG.amplificacao = () => plot({ w: 600, h: 280, x: [0, 3, 0.5], y: [0, 6, 1], xl: 'r = ω_F / ω₀', yl: 'M = A / (F₀/k)', aria: 'Fator de amplificação para vários amortecimentos',
  curves: ZC.map(([c, z]) => ({ f: r => Math.min(M_(r, z), 6.3), cls: c, n: 800 })),
  hlines: [{ y: 1, cls: 'mut', t: 'M = 1' }],
  texts: [{ x: 1.08, y: 5.7, t: 'ζ = 0,05', cls: 'c3' }, { x: 1.12, y: 4.6, t: '0,1', cls: 'c2' }, { x: 1.1, y: 2.75, t: '0,2', cls: 'c1' }, { x: 1.25, y: 1.25, t: '0,5', cls: 'c4' }, { x: 0.35, y: 0.55, t: '1,0', cls: 'mut' }] });
FIG.fase = () => plot({ w: 600, h: 260, x: [0, 3, 0.5], y: [0, 180, 45], xl: 'r = ω_F / ω₀', yl: 'φ (graus)', aria: 'Ângulo de fase em função da razão de frequências',
  curves: ZC.map(([c, z]) => ({ f: r => Math.atan2(2 * z * r, 1 - r * r) * 180 / Math.PI, cls: c, n: 800 })),
  hlines: [{ y: 90, cls: 'mut', t: '90° na ressonância' }] });
FIG.transmiss = () => plot({ w: 600, h: 280, x: [0, 4, 0.5], y: [0, 5, 1], xl: 'r = ω / ω₀', yl: 'TR', aria: 'Transmissibilidade para vários amortecimentos',
  curves: ZC.slice(0, 4).map(([c, z]) => ({ f: r => Math.min(TR_(r, z), 5.3), cls: c, n: 800 })),
  hlines: [{ y: 1, cls: 'mut' }], vlines: [{ x: Math.SQRT2, cls: 'ink', t: 'r = √2', from: 0, to: 5, ty: 4.2 }],
  texts: [{ x: 2.3, y: 1.4, t: 'isolamento: TR < 1', cls: 'c1' }, { x: 0.15, y: 4.4, t: 'amplificação', cls: 'c3' }] });
FIG.desbal = () => plot({ w: 600, h: 260, x: [0, 4, 0.5], y: [0, 5, 1], xl: 'r = ω / ω₀', yl: 'M X / (m₀ e)', aria: 'Resposta à massa rotativa desbalanceada',
  curves: ZC.slice(0, 4).map(([c, z]) => ({ f: r => Math.min(r * r * M_(r, z), 5.3), cls: c, n: 800 })), hlines: [{ y: 1, cls: 'mut', t: '→ 1 em alta rotação' }] });
FIG.batimento = () => plot({ w: 600, h: 240, x: [0, 20, 2], y: [-2.3, 2.3, 1], xl: 't (s)', yl: 'x', aria: 'Batimento entre frequência natural e de excitação',
  curves: [{ f: t => Math.sin(TAU * 1.0 * t) - Math.sin(TAU * 1.1 * t), cls: 'c1', n: 1600 }, { f: t => 2 * Math.abs(Math.sin(Math.PI * 0.1 * t)), cls: 'c2', dash: 1 }, { f: t => -2 * Math.abs(Math.sin(Math.PI * 0.1 * t)), cls: 'c2', dash: 1 }] });
FIG.ressonancia0 = () => plot({ w: 600, h: 240, x: [0, 10, 1], y: [-6, 6, 2], xl: 't (s)', yl: 'x', aria: 'Ressonância sem amortecimento: amplitude crescendo linearmente',
  curves: [{ f: t => 0.5 * t * Math.sin(TAU * t), cls: 'c3', n: 1600 }, { f: t => 0.5 * t, cls: 'mut', dash: 1 }, { f: t => -0.5 * t, cls: 'mut', dash: 1 }] });
FIG.transiente = () => { const z = 0.08, w0 = TAU, wf = 0.7 * TAU, r = 0.7; const Mr = M_(r, z), ph = Math.atan2(2 * z * r, 1 - r * r);
  // solução completa a partir do repouso (aproximação numérica por RK4)
  const pts = []; let x = 0, v = 0, t = 0; const h = 0.002; const f = (t, x, v) => Math.sin(wf * t) * w0 * w0 - 2 * z * w0 * v - w0 * w0 * x;
  for (let i = 0; i <= 12 / h; i++) { if (i % 5 === 0) pts.push([t, x]); const a1 = f(t, x, v), k1x = v, k2x = v + h / 2 * a1, a2 = f(t + h / 2, x + h / 2 * k1x, v + h / 2 * a1), k3x = v + h / 2 * a2, a3 = f(t + h / 2, x + h / 2 * k2x, v + h / 2 * a2), k4x = v + h * a3, a4 = f(t + h, x + h * k3x, v + h * a3); x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (a1 + 2 * a2 + 2 * a3 + a4); t += h; }
  const interp = tt => { const i = Math.min(pts.length - 2, Math.floor(tt / (5 * h))); return pts[i][1]; };
  return plot({ w: 600, h: 250, x: [0, 12, 2], y: [-2.6, 2.6, 1], xl: 't (s)', yl: 'x / (F₀/k)', aria: 'Resposta completa: regime transitório e permanente',
    curves: [{ f: interp, cls: 'c1', n: 1200 }, { f: t => Mr * Math.sin(wf * t - ph), cls: 'c2', dash: 1 }],
    texts: [{ x: 0.3, y: 2.25, t: 'transitório + permanente', cls: 'c1' }, { x: 7.2, y: 2.25, t: 'só permanente', cls: 'c2' }] }); };
FIG.impulso = () => { const z = 0.05, w = TAU, wd = w * Math.sqrt(1 - z * z);
  return plot({ w: 600, h: 240, x: [0, 5, 1], y: [-1.1, 1.1, 0.5], xl: 't (s)', yl: 'x / (I/mω_d)', aria: 'Resposta ao impulso de um sistema subamortecido',
    curves: [{ f: t => Math.exp(-z * w * t) * Math.sin(wd * t), cls: 'c1' }], dots: [{ x: 0, y: 0, t: 'impulso I em t = 0', cls: 'c3', dx: 8, dy: -10 }] }); };
FIG.pulso = () => plot({ w: 600, h: 240, x: [0, 1.6, 0.2], y: [0, 2.2, 0.5], xl: 't_d / T₀', yl: 'x_máx / (F₀/k)', aria: 'Resposta máxima a um pulso retangular em função da duração',
  curves: [{ f: u => u < 0.5 ? 2 * Math.abs(Math.sin(Math.PI * u)) : 2, cls: 'c1', n: 600, from: 0.001 }, { f: u => TAU * u, cls: 'c2', dash: 1, from: 0, to: 0.33 }],
  texts: [{ x: 0.2, y: 1.95, t: 'impulso: x ≈ I/(mω₀)', cls: 'c2' }, { x: 0.75, y: 1.75, t: 'pulso longo: 2 F₀/k', cls: 'c1' }] });
FIG.onda = () => plot({ w: 600, h: 230, x: [0, 2, 0.25], y: [-1.4, 1.4, 0.5], xl: 'x (m)', yl: 'y', aria: 'Onda progressiva em dois instantes',
  curves: [{ f: x => Math.sin(TAU * x), cls: 'c1' }, { f: x => Math.sin(TAU * (x - 0.15)), cls: 'c2', dash: 1 }],
  spans: [{ a: 0.25, b: 1.25, y: 1.2, t: 'λ' }], texts: [{ x: 1.02, y: -1.25, t: 'tracejada: um instante depois →', cls: 'c2' }] });
FIG.modos = () => { const id = 'm' + (++uid); let s = `<svg viewBox="0 0 600 300" role="img" aria-label="Três primeiros modos de uma corda fixa nas extremidades" class="diag">`;
  [1, 2, 3].forEach((n, i) => { const y0 = 55 + i * 92, x0 = 40, L = 400;
    s += `<line class="ink" stroke-width="4" x1="${x0}" y1="${y0 - 26}" x2="${x0}" y2="${y0 + 26}"/><line class="ink" stroke-width="4" x1="${x0 + L}" y1="${y0 - 26}" x2="${x0 + L}" y2="${y0 + 26}"/>`;
    [1, -1].forEach((sg, k) => { let d = ''; for (let j = 0; j <= 200; j++) { const u = j / 200; d += (j ? 'L' : 'M') + (x0 + u * L).toFixed(1) + ' ' + (y0 - sg * 24 * Math.sin(n * Math.PI * u)).toFixed(1); } s += `<path class="${k ? 'c2' : 'c1'} ln${k ? ' dash' : ''}" d="${d}"/>`; });
    for (let j = 1; j < n; j++) s += `<circle class="c3 fill" cx="${x0 + L * j / n}" cy="${y0}" r="4"/>`;
    s += `<text class="an" x="${x0 + L + 14}" y="${y0 + 4}">n = ${n}: L = ${n === 1 ? 'λ/2' : n === 2 ? 'λ' : '3λ/2'}</text>`; });
  return s + '</svg>'; };
FIG.molas_sp = () => { let s = `<svg viewBox="0 0 600 190" role="img" aria-label="Molas em paralelo e em série" class="diag">`;
  s += hatchV(40, 20, 170);
  s += spring(40, 50, 220, 50, 7, 8) + spring(40, 100, 220, 100, 7, 8) + `<rect class="blk" x="220" y="30" width="50" height="90" rx="3"/><text class="lb" x="245" y="80" text-anchor="middle">m</text>`;
  s += `<text class="an mut" x="130" y="35" text-anchor="middle">k₁</text><text class="an mut" x="130" y="135" text-anchor="middle">k₂</text><text class="an" x="155" y="165" text-anchor="middle">paralelo: k_eq = k₁ + k₂</text>`;
  s += hatchV(330, 60, 110) + spring(330, 85, 430, 85, 5, 8) + `<circle class="ink fill" cx="430" cy="85" r="3"/>` + spring(430, 85, 520, 85, 5, 8) + `<rect class="blk" x="520" y="62" width="46" height="46" rx="3"/><text class="lb" x="543" y="90" text-anchor="middle">m</text>`;
  s += `<text class="an mut" x="380" y="65" text-anchor="middle">k₁</text><text class="an mut" x="475" y="65" text-anchor="middle">k₂</text><text class="an" x="450" y="150" text-anchor="middle">série: 1/k_eq = 1/k₁ + 1/k₂</text>`;
  return s + '</svg>'; };
FIG.estruturas = () => { const id = 'm' + (++uid); let s = `<svg viewBox="0 0 600 230" role="img" aria-label="Viga em balanço, viga biapoiada e pórtico de um pavimento como molas" class="diag">${arrowDefs(id)}`;
  // balanço
  s += hatchV(30, 40, 110) + `<path class="c1 ln thick" d="M30 75 Q110 80 170 95"/><rect class="blk" x="160" y="80" width="26" height="26" rx="2"/><text class="an" x="100" y="150" text-anchor="middle">balanço: k = 3EI/L³</text>`;
  // biapoiada
  s += `<line class="c1 ln thick" x1="225" y1="75" x2="385" y2="75"/><path class="ink" d="M225 75 l-10 18 h20 z" fill="none" stroke-width="1.5"/><path class="ink" d="M385 75 l-10 18 h20 z" fill="none" stroke-width="1.5"/><rect class="blk" x="292" y="50" width="26" height="26" rx="2"/><text class="an" x="305" y="150" text-anchor="middle">biapoiada: k = 48EI/L³</text>`;
  // pórtico
  s += hatchH(190, 430, 580) + `<path class="c1 ln thick" d="M450 190 C450 150 462 110 470 70"/><path class="c1 ln thick" d="M560 190 C560 150 572 110 580 70"/><rect class="blk" x="462" y="56" width="126" height="18" rx="2"/><line class="c2 ln" x1="525" y1="40" x2="575" y2="40" marker-end="url(#${id})"/><text class="an c2" x="530" y="33">x</text><text class="an" x="512" y="215" text-anchor="middle">pórtico: k = 2·12EI/h³</text>`;
  return s + '</svg>'; };
FIG.predio = () => { const id = 'm' + (++uid); let s = `<svg viewBox="0 0 560 300" role="img" aria-label="Pórtico de dois pavimentos com amortecedor de massa sintonizado no topo, sobre mesa vibratória" class="diag">${arrowDefs(id)}`;
  s += `<rect class="blk" x="90" y="250" width="300" height="16" rx="3"/><text class="an mut" x="240" y="288" text-anchor="middle">mesa vibratória: x_b(t) = X_b sen(ωt)</text>`;
  s += `<line class="c2 ln" x1="400" y1="258" x2="450" y2="258" marker-start="url(#${id})" marker-end="url(#${id})"/>`;
  [[250, 170], [170, 90]].forEach(([yb, yt], i) => { s += `<line class="c1 ln thick" x1="${130 + i * 6}" y1="${yb}" x2="${136 + i * 6}" y2="${yt}"/><line class="c1 ln thick" x1="${350 + i * 6}" y1="${yb}" x2="${356 + i * 6}" y2="${yt}"/>`; s += `<rect class="blk" x="${120 + i * 12}" y="${yt - 12}" width="250" height="14" rx="2"/><text class="an mut" x="${400 + i * 10}" y="${yt}">pavimento ${i + 1}</text>`; });
  s += `<line class="c4 ln dash" x1="136" y1="170" x2="362" y2="90"/><text class="an c4" x="180" y="138">diagonal</text>`;
  s += `<line class="ink" x1="250" y1="78" x2="250" y2="40"/>` + spring(250, 40, 300, 40, 4, 6).replace('class="spring"', 'class="spring" style="stroke:var(--excite)"') + `<rect class="blk" x="300" y="30" width="26" height="20" rx="2"/><text class="an c2" x="335" y="44">AMS (massa sintonizada)</text>`;
  return s + '</svg>'; };
FIG.mesa = () => { const id = 'm' + (++uid); let s = `<svg viewBox="0 0 600 220" role="img" aria-label="Mesa vibratória: motor com manivela movendo um carrinho no trilho" class="diag">${arrowDefs(id)}`;
  s += hatchH(170, 20, 580) + `<rect class="blk" x="250" y="120" width="170" height="40" rx="4"/><circle class="ink fill" cx="280" cy="166" r="6"/><circle class="ink fill" cx="390" cy="166" r="6"/><text class="lb" x="335" y="145" text-anchor="middle">carrinho (base)</text>`;
  s += `<rect class="blk" x="300" y="40" width="70" height="80" rx="2" fill-opacity=".4"/><text class="an mut" x="335" y="32" text-anchor="middle">estrutura</text>`;
  s += `<rect class="blk" x="50" y="105" width="60" height="55" rx="4"/><text class="an mut" x="80" y="96" text-anchor="middle">motor</text><circle class="mut ln dash thin" cx="140" cy="132" r="22"/><circle class="ink fill" cx="140" cy="132" r="4"/><line class="ink" stroke-width="4" x1="140" y1="132" x2="156" y2="117"/><line class="c1 ln thick" x1="156" y1="117" x2="250" y2="140"/><text class="an c1" x="200" y="115" text-anchor="middle">biela</text>`;
  s += `<line class="c2 ln" x1="440" y1="140" x2="500" y2="140" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an c2" x="470" y="130" text-anchor="middle">x_b(t)</text><text class="an mut" x="300" y="205" text-anchor="middle">rotação do motor (fonte ajustável) define ω; o raio da manivela define X_b</text>`;
  return s + '</svg>'; };
FIG.maquina = () => { const id = 'm' + (++uid); let s = `<svg viewBox="0 0 560 230" role="img" aria-label="Máquina com rotor desbalanceado sobre apoios elásticos" class="diag">${arrowDefs(id)}`;
  s += hatchH(200, 80, 480) + spring(170, 200, 170, 140, 5, 10) + spring(390, 200, 390, 140, 5, 10) + `<line class="ink" x1="270" y1="198" x2="270" y2="160"/><rect class="blk" x="258" y="160" width="24" height="20"/><line class="ink" x1="290" y1="140" x2="290" y2="178"/>`;
  s += `<rect class="blk" x="130" y="60" width="300" height="80" rx="6"/><circle class="mut ln dash thin" cx="280" cy="100" r="28"/><circle class="ink fill" cx="280" cy="100" r="4"/><line class="ink" x1="280" y1="100" x2="300" y2="80"/><circle class="c3 fill" cx="300" cy="80" r="7"/><text class="an c3" x="310" y="76">m₀, excentricidade e</text>`;
  s += `<text class="an mut" x="150" y="170">k/2</text><text class="an mut" x="400" y="170">k/2</text><text class="an mut" x="296" y="194">c</text><text class="an" x="140" y="52">massa total M</text>`;
  s += `<line class="c2 ln" x1="460" y1="70" x2="460" y2="130" marker-start="url(#${id})" marker-end="url(#${id})"/><text class="an c2" x="468" y="104">x(t)</text>`;
  return s + '</svg>'; };
FIG.ex_mha_graf = () => { const g = 0.35, wd = TAU / 1.2; return plot({ w: 600, h: 240, x: [0, 6, 0.6], y: [-6, 6, 2], xl: 't (s)', yl: 'x (cm)', aria: 'Registro de decaimento livre para leitura de picos',
  curves: [{ f: t => 5 * Math.exp(-g * t) * Math.cos(wd * t), cls: 'c1', n: 1200 }], dots: [0, 1, 2, 3, 4].map(k => ({ x: 1.2 * k, y: 5 * Math.exp(-g * 1.2 * k), cls: 'c3' })) }); };
