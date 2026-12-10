// v2 · esquemas de montagem dos laboratórios (SVG estático)
const { FIG, spring, hatchH, hatchV, arrowDefs } = require('./figs.js');
let n = 0;
const svg = (w, h, aria, body) => { const id = 'L' + (++n); return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${aria}" class="diag">${arrowDefs(id)}${body(id)}</svg>`; };
const T = (x, y, t, c = 'an', a = 'start') => `<text class="${c}" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const box = (x, y, w, h, t, sub) => `<rect class="blk" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>${T(x + w / 2, y + h / 2 + (sub ? -2 : 4), t, 'an', 'middle')}${sub ? T(x + w / 2, y + h / 2 + 13, sub, 'an mut', 'middle') : ''}`;
const cable = (pts) => `<polyline class="mut ln dash thin" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
const arr = (id, x0, y0, x1, y1, c = 'c2', both = true) => `<line class="${c} ln" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" ${both ? `marker-start="url(#${id})"` : ''} marker-end="url(#${id})"/>`;
// sensor de movimento (ultrassom) apontado para cima ou para o lado
const sensor = (x, y, dir = 'up', label = 'sensor de movimento') => {
  const r = `<rect class="blk" x="${x - 22}" y="${y - 12}" width="44" height="24" rx="4"/><circle class="mut ln thin" cx="${x}" cy="${y}" r="7"/>`;
  const waves = dir === 'up' ? [12, 20, 28].map(d => `<path class="c2 ln thin" d="M${x - d * .7} ${y - 14 - d * .5} Q${x} ${y - 14 - d} ${x + d * .7} ${y - 14 - d * .5}"/>`).join('')
    : dir === 'left' ? [12, 20, 28].map(d => `<path class="c2 ln thin" d="M${x - 24 - d * .5} ${y - d * .7} Q${x - 24 - d} ${y} ${x - 24 - d * .5} ${y + d * .7}"/>`).join('')
    : [12, 20, 28].map(d => `<path class="c2 ln thin" d="M${x + 24 + d * .5} ${y - d * .7} Q${x + 24 + d} ${y} ${x + 24 + d * .5} ${y + d * .7}"/>`).join('');
  return r + waves + T(x, y + 28, label, 'an mut', 'middle');
};
const stand = (x, y0, y1, arm) => `<rect class="blk" x="${x - 40}" y="${y1}" width="80" height="10" rx="2"/><line class="ink thick" x1="${x}" y1="${y1}" x2="${x}" y2="${y0}"/><line class="ink thick" x1="${x}" y1="${y0}" x2="${x + arm}" y2="${y0}"/>`;
const mass = (x, y, w, h, t = '') => `<rect class="blk" x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="3"/>${t ? T(x, y + h / 2 + 4, t, 'an', 'middle') : ''}`;
const pulley = (x, y, r = 14) => `<circle class="blk" cx="${x}" cy="${y}" r="${r}"/><circle class="ink fill" cx="${x}" cy="${y}" r="2.5"/>`;
const speaker = (x, y) => `<path class="blk" d="M${x - 30} ${y} L${x + 30} ${y} L${x + 18} ${y + 26} L${x - 18} ${y + 26} Z"/><rect class="blk" x="${x - 14}" y="${y + 26}" width="28" height="14"/>`;
const pc = (x, y) => `<rect class="blk" x="${x}" y="${y}" width="70" height="46" rx="4"/><rect class="mut ln thin" x="${x + 8}" y="${y + 7}" width="54" height="26" rx="2" fill="none"/><path class="c1 ln thin" d="M${x + 10} ${y + 22} q6 -10 12 0 t12 0 t12 0 t12 0"/>${T(x + 35, y + 60, 'computador', 'an mut', 'middle')}`;
const frame2 = (x, y, w, h) => { // pórtico de 2 pavimentos
  let s = '';
  [[y + h, y + h / 2], [y + h / 2, y]].forEach(([a, b]) => { s += `<line class="ink thick" x1="${x}" y1="${a}" x2="${x}" y2="${b}"/><line class="ink thick" x1="${x + w}" y1="${a}" x2="${x + w}" y2="${b}"/>`; });
  s += `<rect class="blk" x="${x - 8}" y="${y + h / 2 - 6}" width="${w + 16}" height="12"/><rect class="blk" x="${x - 8}" y="${y - 6}" width="${w + 16}" height="12"/>`;
  return s;
};

FIG.lab01 = () => svg(600, 290, 'Pêndulo simples num suporte, com sensor de movimento ao lado ligado ao computador e cronômetro', id =>
  stand(120, 30, 250, 170) + `<line class="ink" x1="270" y1="30" x2="330" y2="200"/><circle class="bob" cx="333" cy="208" r="13"/><line class="mut ln dash thin" x1="270" y1="30" x2="270" y2="230"/>`
  + `<path class="mut ln thin" d="M270 80 A50 50 0 0 0 287 77"/>` + T(292, 72, 'θ ≲ 10°', 'an mut') + arr(id, 248, 34, 248, 206, 'c1') + T(240, 125, 'L', 'an c1', 'end')
  + sensor(470, 208, 'left') + cable([[492, 208], [520, 208], [520, 150]]) + pc(490, 100)
  + `<circle class="blk" cx="80" cy="150" r="18"/><line class="ink" x1="80" y1="150" x2="80" y2="138"/>` + T(80, 186, 'cronômetro', 'an mut', 'middle')
  + T(300, 280, 'meça 1 ciclo × 10 ciclos × sensor; compare as incertezas', 'an mut', 'middle'));

FIG.lab02 = () => svg(600, 300, 'Mola vertical presa a uma haste, com porta-massa e massores; régua ao lado e sensor de movimento embaixo; gráfico T² × m', id =>
  stand(140, 30, 270, 110) + spring(250, 30, 250, 140, 9, 10) + mass(250, 140, 46, 34, 'm') + `<rect class="mut ln thin" x="300" y="30" width="14" height="210" fill="none"/>`
  + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => `<line class="mut ln thin" x1="300" y1="${40 + i * 19}" x2="${i % 5 ? 306 : 310}" y2="${40 + i * 19}"/>`).join('') + T(318, 36, 'régua', 'an mut')
  + arr(id, 330, 140, 330, 174, 'c1') + T(338, 162, 'Δy = mg/k', 'an c1') + sensor(250, 250, 'up')
  + `<g transform="translate(400,40)"><line class="ax" x1="0" y1="160" x2="180" y2="160"/><line class="ax" x1="0" y1="160" x2="0" y2="0"/>${[20, 50, 80, 110, 140].map((x, i) => `<circle class="c1 fill" cx="${x}" cy="${140 - i * 27}" r="4"/>`).join('')}<line class="c3 ln thin" x1="-10" y1="150" x2="170" y2="10"/>${T(90, 180, 'm (kg)', 'lb', 'middle')}${T(6, -6, 'T² (s²)', 'lb')}${T(-4, 150, 'b', 'an c3', 'end')}${T(150, 40, 'inclinação 4π²/k', 'an c3', 'end')}</g>`);

FIG.lab03 = () => svg(600, 270, 'Régua flexível presa à bancada por um grampo, com massor na ponta; deflexão estática δ e celular como acelerômetro', id =>
  `<rect class="blk" x="30" y="120" width="150" height="120"/>` + T(105, 190, 'bancada', 'an mut', 'middle') + `<rect class="blk" x="120" y="96" width="40" height="22" rx="2"/>` + T(140, 90, 'grampo', 'an mut', 'middle')
  + `<path class="ink ln thick" d="M160 118 L500 118"/><path class="c1 ln thick" d="M160 118 Q350 122 500 150"/>` + mass(500, 150, 26, 22) + T(530, 166, 'massor', 'an mut')
  + `<rect class="c4 ln" x="470" y="124" width="24" height="12" rx="2" fill="none"/>` + T(482, 116, 'celular', 'an c4', 'middle')
  + arr(id, 555, 118, 555, 150, 'c3') + T(562, 140, 'δ', 'an c3') + arr(id, 160, 70, 500, 70, 'c1') + T(330, 62, 'L (25 a 40 cm)', 'an c1', 'middle')
  + T(300, 230, 'f prevista ≈ 15,8/√δ[mm] · f medida: toque e registre', 'an mut', 'middle'));

FIG.lab04 = () => svg(600, 290, 'Estrutura de referência de dois pavimentos no carrinho; topo deslocado e solto para medir o período; empurrão lateral com sensor de força', id =>
  hatchH(250, 60, 540) + `<rect class="blk" x="150" y="226" width="220" height="22" rx="3"/>` + T(260, 242, 'placa no carrinho', 'an mut', 'middle') + frame2(190, 60, 140, 166)
  + T(340, 146, '1º pavimento', 'an mut') + T(220, 34, '2º pavimento (topo)', 'an mut', 'middle') + arr(id, 330, 40, 370, 40, 'c3', false) + T(375, 44, 'desloque ~1 cm e solte', 'an c3')
  + `<rect class="blk" x="410" y="48" width="40" height="22" rx="3"/>` + T(430, 86, 'sensor de força', 'an mut', 'middle') + `<line class="ink" x1="410" y1="60" x2="342" y2="60"/>`
  + sensor(80, 60, 'right') + T(300, 282, 'ficha: massas, medidas, fotos · período de 10 ciclos, 3 vezes', 'an mut', 'middle'));

FIG.lab05 = () => svg(600, 290, 'Massa-mola vertical com disco de cartolina para amortecimento pelo ar; sensor de movimento embaixo; registro de decaimento com picos', id =>
  stand(110, 30, 260, 100) + spring(210, 30, 210, 120, 8, 10) + mass(210, 120, 40, 30) + `<rect class="c4 ln" x="150" y="152" width="120" height="5" rx="2" fill="none"/>` + T(280, 160, 'disco de cartolina', 'an c4')
  + sensor(210, 245, 'up') + `<g transform="translate(330,40)"><line class="ax" x1="0" y1="90" x2="250" y2="90"/><line class="ax" x1="0" y1="180" x2="0" y2="0"/><path class="c1 ln" d="${Array.from({ length: 251 }, (_, i) => `${i ? 'L' : 'M'}${i} ${(90 - 80 * Math.exp(-i / 110) * Math.cos(i / 9)).toFixed(1)}`).join('')}"/><path class="c3 ln dash thin" d="${Array.from({ length: 251 }, (_, i) => `${i ? 'L' : 'M'}${i} ${(90 - 80 * Math.exp(-i / 110)).toFixed(1)}`).join('')}"/>${T(250, 106, 't', 'lb', 'end')}${T(6, 6, 'x', 'lb')}${T(120, 30, 'envoltória exponencial', 'an c3')}</g>`);

FIG.lab06 = () => svg(600, 230, 'Fluxo do modelo numérico: dados medidos, modelo com Euler semi-implícito, comparação e ajuste de b ou c', id =>
  box(8, 80, 118, 56, 'dados medidos', 'x(t) do Lab 5') + box(150, 80, 160, 56, 'modelo numérico', 'Euler semi-implícito') + box(334, 80, 150, 56, 'comparação', 'soma dos erros²')
  + arr(id, 126, 108, 148, 108, 'ink', false) + arr(id, 310, 108, 332, 108, 'ink', false) + `<path class="c3 ln" d="M409 136 L409 180 L230 180 L230 138" marker-end="url(#${id})"/>` + T(320, 196, 'ajuste b (ou c) até o erro mínimo', 'an c3', 'middle')
  + T(230, 50, 'v ← v + a·Δt ;  x ← x + v·Δt', 'an c1', 'middle') + T(230, 30, 'a = −(kx + bv)/m   ou   −(kx + c·v|v|)/m', 'an c1', 'middle') + arr(id, 484, 108, 506, 108, 'ink', false) + box(508, 80, 86, 56, 'b ou c', 'resultado'));

FIG.lab07 = () => svg(600, 290, 'Ensaio de rigidez lateral: linha horizontal presa ao topo passando por roldana com massores; sensor de movimento mede o deslocamento; massa adicional no topo', id =>
  hatchH(250, 40, 560) + `<rect class="blk" x="110" y="226" width="200" height="22" rx="3"/>` + frame2(140, 60, 140, 166)
  + `<line class="ink" x1="288" y1="60" x2="440" y2="60"/>` + pulley(452, 72) + `<line class="ink" x1="466" y1="72" x2="466" y2="150"/>` + mass(466, 150, 30, 26, '') + T(466, 196, 'F = mg', 'an mut', 'middle')
  + `<rect class="blk" x="416" y="86" width="24" height="164"/>` + sensor(80, 60, 'right') + `<rect class="c4 ln" x="195" y="38" width="30" height="16" rx="2" fill="none"/>` + T(210, 32, 'massa adicional Δm', 'an c4', 'middle')
  + arr(id, 300, 40, 330, 40, 'c3', false) + T(335, 44, 'x', 'an c3') + T(300, 282, 'k pela reta F × x;  m_ef e k pelos períodos sem e com Δm;  ζ pelo decaimento', 'an mut', 'middle'));

FIG.lab08 = () => svg(600, 340, 'Gerador de áudio, amplificador e alto-falante com haste; a mola presa à haste sustenta a massa; sensor de movimento mede a massa', id =>
  box(20, 40, 110, 50, 'gerador', 'f ajustável') + box(20, 120, 110, 50, 'amplificador', 'volume baixo!') + cable([[75, 90], [75, 120]]) + cable([[130, 145], [230, 145], [230, 220]])
  + speaker(300, 220) + `<line class="ink thick" x1="300" y1="220" x2="300" y2="200"/>` + T(262, 256, 'alto-falante (excita a base)', 'an mut', 'end')
  + `<path class="ink ln thick" d="M300 200 L300 20 L420 20"/>` + spring(420, 20, 420, 110, 8, 10) + mass(420, 110, 44, 30, 'm') + sensor(420, 270, 'up')
  + arr(id, 478, 110, 478, 150, 'c1') + T(486, 134, 'X', 'an c1') + arr(id, 262, 196, 262, 216, 'c2') + T(254, 210, 'X_b', 'an c2', 'end') + T(300, 330, 'para cada f: espere o regime, meça X e X_b', 'an mut', 'middle'));

FIG.lab09 = () => svg(660, 260, 'Dois sinais registrados simultaneamente, base e massa, com atraso Δt entre picos correspondentes; φ = 2πfΔt', id => {
  const sig = (ph, a, cls) => `<path class="${cls} ln" d="${Array.from({ length: 401 }, (_, i) => `${i ? 'L' : 'M'}${60 + i} ${(120 - a * Math.sin(i / 32 - ph)).toFixed(1)}`).join('')}"/>`;
  return `<line class="ax" x1="60" y1="120" x2="470" y2="120"/><line class="ax" x1="60" y1="220" x2="60" y2="20"/>` + sig(0, 40, 'c2') + sig(1.3, 80, 'c1')
    + `<line class="mut ln dash thin" x1="${60 + 32 * Math.PI / 2}" y1="30" x2="${60 + 32 * Math.PI / 2}" y2="210"/><line class="mut ln dash thin" x1="${60 + 32 * (Math.PI / 2 + 1.3)}" y1="30" x2="${60 + 32 * (Math.PI / 2 + 1.3)}" y2="210"/>`
    + arr(id, 60 + 32 * Math.PI / 2, 26, 60 + 32 * (Math.PI / 2 + 1.3), 26, 'c3') + T(60 + 32 * (Math.PI / 2 + .65), 18, 'Δt', 'an c3', 'middle')
    + T(480, 90, 'base (alto-falante)', 'an c2') + T(480, 50, 'massa', 'an c1') + T(480, 160, 'φ = 2π f Δt', 'lb') + T(480, 182, 'φ = π/2 na ressonância', 'an mut') + T(470, 136, 't', 'lb', 'end');
});

FIG.lab10 = () => svg(600, 280, 'Mesa vibratória com a estrutura sobre o carrinho; sensor de rotação no motor; sensores de movimento na base e no topo', id =>
  hatchH(240, 20, 580) + `<rect class="blk" x="240" y="196" width="180" height="40" rx="4"/><circle class="ink fill" cx="270" cy="242" r="6"/><circle class="ink fill" cx="390" cy="242" r="6"/>` + frame2(280, 46, 100, 150)
  + `<rect class="blk" x="40" y="180" width="60" height="55" rx="4"/>` + T(70, 172, 'motor + fonte', 'an mut', 'middle') + `<circle class="mut ln dash thin" cx="130" cy="207" r="22"/><circle class="ink fill" cx="130" cy="207" r="4"/><line class="ink" stroke-width="4" x1="130" y1="207" x2="146" y2="192"/><line class="c1 ln thick" x1="146" y1="192" x2="240" y2="214"/>`
  + T(130, 262, 'sensor de rotação → f', 'an mut', 'middle') + sensor(520, 216, 'left', 'sensor: base') + sensor(520, 46, 'left', 'sensor: topo')
  + arr(id, 430, 170, 470, 170, 'c2') + T(450, 162, 'X_b', 'an c2', 'middle') + arr(id, 395, 24, 435, 24, 'c1') + T(415, 16, 'X', 'an c1', 'middle'));

FIG.lab11 = () => svg(600, 270, 'Ensaio de impacto: martelo com ponta dura ou de borracha golpeia a régua em balanço; sensor registra a vibração; espectro mostra picos nas frequências naturais', id =>
  `<rect class="blk" x="20" y="110" width="90" height="100"/><rect class="blk" x="70" y="88" width="34" height="20" rx="2"/><path class="ink ln thick" d="M104 108 L330 108"/>` + mass(330, 100, 20, 16)
  + `<g transform="rotate(-30 260 40)"><rect class="blk" x="250" y="10" width="14" height="70" rx="3"/><rect class="c3 ln" x="242" y="76" width="30" height="16" rx="3" fill="none"/></g>` + T(300, 30, 'martelo', 'an mut')
  + `<rect class="c4 ln" x="300" y="112" width="22" height="10" rx="2" fill="none"/>` + T(311, 140, 'sensor', 'an c4', 'middle')
  + `<g transform="translate(380,40)"><line class="ax" x1="0" y1="160" x2="200" y2="160"/><line class="ax" x1="0" y1="160" x2="0" y2="0"/><path class="c1 ln" d="M0 158 Q30 150 40 20 Q50 150 80 155 Q110 140 120 90 Q130 150 200 158"/>${T(200, 176, 'f (Hz)', 'lb', 'end')}${T(6, -4, '|espectro|', 'lb')}${T(40, 14, 'f₁', 'an c1', 'middle')}${T(120, 84, 'f₂', 'an c1', 'middle')}</g>`
  + T(190, 250, 'golpe seco, sem repique · repita 3 a 5 vezes', 'an mut', 'middle'));

FIG.lab12 = () => svg(600, 260, 'Linha presa ao alto-falante passando por uma roldana com porta-massa; onda estacionária com nós e ventres', id => {
  let s = speaker(60, 120).replace(/<path/, '<path transform="rotate(90 60 133)"').replace(/<rect class="blk" x="46"/, '<rect transform="rotate(90 60 133)" class="blk" x="46"');
  s += box(10, 30, 90, 40, 'gerador') + cable([[55, 70], [55, 100]]);
  const x0 = 90, x1 = 480;
  s += `<path class="c1 ln" d="${Array.from({ length: 201 }, (_, i) => { const x = x0 + (x1 - x0) * i / 200; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(130 - 30 * Math.sin(3 * Math.PI * i / 200)).toFixed(1)}`; }).join('')}"/><path class="c1 ln dash thin" d="${Array.from({ length: 201 }, (_, i) => { const x = x0 + (x1 - x0) * i / 200; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(130 + 30 * Math.sin(3 * Math.PI * i / 200)).toFixed(1)}`; }).join('')}"/>`;
  s += pulley(492, 142) + `<line class="ink" x1="506" y1="142" x2="506" y2="200"/>` + mass(506, 200, 30, 26) + T(530, 220, 'T = mg', 'an mut') + `<rect class="blk" x="520" y="120" width="60" height="10"/>`;
  s += [0, 1, 2, 3].map(k => `<circle class="c3 fill" cx="${x0 + (x1 - x0) * k / 3}" cy="130" r="3.5"/>`).join('') + T(220, 182, 'nós', 'an c3', 'middle') + arr(id, x0, 214, x1, 214, 'ink') + T((x0 + x1) / 2, 236, 'L (1,0 a 1,5 m)', 'an', 'middle');
  return s;
});

FIG.lab13 = () => svg(600, 290, 'Opções de estabilização na estrutura de dois pavimentos: diagonais, amortecedor de massa sintonizado no topo, amortecimento e isolamento de base', id =>
  hatchH(250, 30, 570) + `<rect class="blk" x="60" y="226" width="200" height="22" rx="3"/>` + frame2(90, 60, 140, 166)
  + `<line class="c3 ln" x1="90" y1="226" x2="230" y2="143"/><line class="c3 ln" x1="230" y1="226" x2="90" y2="143"/>` + T(160, 274, 'diagonais + AMS', 'an c3', 'middle')
  + `<line class="ink" x1="160" y1="54" x2="160" y2="30"/>` + spring(160, 30, 196, 30, 4, 6) + mass(212, 20, 30, 20) + T(250, 30, 'AMS sintonizado', 'an c4')
  + `<rect class="blk" x="330" y="226" width="200" height="22" rx="3"/>` + frame2(360, 60, 140, 166).replace(/x2="\d+(\.\d+)?" y2="143"/g, m => m)
  + `<circle class="c2 fill" cx="390" cy="252" r="5"/><circle class="c2 fill" cx="470" cy="252" r="5"/>` + T(430, 274, 'isolamento de base (rolamentos + molas)', 'an c2', 'middle')
  + `<rect class="c1 ln" x="420" y="146" width="20" height="40" rx="2" fill="none"/><line class="c1 ln thin" x1="430" y1="138" x2="430" y2="146"/><line class="c1 ln thin" x1="430" y1="186" x2="430" y2="220"/>` + T(512, 170, 'amortecedor', 'an c1'));

FIG.lab14 = () => svg(600, 200, 'Roteiro da apresentação: 8 minutos de apresentação, 2 de demonstração na mesa, 5 de arguição em grupo e perguntas individuais', id => {
  const seg = [['apresentação', 8, 'c1'], ['demo', 2, 'c2'], ['arguição em grupo', 5, 'c4'], ['individual', 3, 'c3']]; let x = 30; let s = '';
  seg.forEach(([t, m, c]) => { const w = m * 29; s += `<rect class="${c} ln" x="${x}" y="70" width="${w}" height="44" rx="5" fill="none"/>${T(x + w / 2, 97, t, 'an ' + c, 'middle')}${T(x + w / 2, 134, m + ' min', 'an mut', 'middle')}`; x += w + 6; });
  return s + T(30, 40, 'problema → modelo → estratégia → verificação → lições', 'lb') + T(30, 180, 'avaliação por pares ao final, dentro de cada equipe', 'an mut');
});

FIG.lab15 = () => svg(600, 260, 'Dois pêndulos iguais no mesmo suporte ligados por uma mola fraca; modos em fase e em oposição de fase', id =>
  `<line class="ink thick" x1="40" y1="30" x2="560" y2="30"/>` + [[100, 160, 'c1'], [220, 160, 'c1']].map(([x]) => '').join('')
  + `<line class="ink" x1="110" y1="30" x2="130" y2="190"/><line class="ink" x1="230" y1="30" x2="250" y2="190"/><circle class="bob" cx="131" cy="198" r="11"/><circle class="bob" cx="251" cy="198" r="11"/>` + spring(122, 130, 242, 130, 6, 6) + T(180, 240, 'em fase: ω₁ = √(g/L)', 'an c1', 'middle')
  + `<line class="ink" x1="370" y1="30" x2="350" y2="190"/><line class="ink" x1="490" y1="30" x2="510" y2="190"/><circle class="bob" cx="349" cy="198" r="11"/><circle class="bob" cx="511" cy="198" r="11"/>` + spring(357, 130, 503, 130, 7, 6) + T(430, 240, 'oposição: ω₂ = √(g/L + 2k/m)', 'an c3', 'middle')
  + T(300, 20, 'solte só um: a energia passa de um para o outro (batimento)', 'an mut', 'middle'));

module.exports = FIG;
