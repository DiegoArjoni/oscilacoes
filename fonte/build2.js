// Gera o site completo do curso.
//   node build2.js            → site em ./site2 (versão privada, com enunciados do livro)
//   PUBLIC=1 node build2.js   → versão pública (enunciados do livro substituídos pela referência)
const fs = require('fs'), path = require('path');
let katex; try { katex = require('katex'); } catch (e) { katex = require('/opt/npm-tools/node_modules/katex'); }
const { FIG } = require('./lib/figs.js');
require('./lib/figs_lab.js');
const C = require('./lib/course.js');
const PUB = !!process.env.PUBLIC;
const A = require('./lib/ativ.js');
const VER = process.env.VER || '2.0';
const EVTXT = {
  'EV-001': ['Resolução de problemas complexos', 'Modelar sistemas e estruturas como osciladores de um grau de liberdade: frequência natural, período, amplitude, fase e energia.'],
  'EV-002': ['Pensamento crítico e analítico', 'Analisar oscilações amortecidas, classificar os regimes e quantificar a dissipação de energia.'],
  'EV-003': ['Resolução de problemas complexos', 'Avaliar a resposta a excitações harmônicas, rotativas e impulsivas e propor mudanças de massa, rigidez, amortecimento ou balanceamento.'],
  'EV-004': ['Pensamento crítico e analítico', 'Descrever a propagação de ondas e a formação de ondas estacionárias, relacionando-as às frequências naturais de sistemas contínuos.'],
  'EV-005': ['Análise de dados e tomada de decisão', 'Determinar parâmetros a partir de medições e de solução numérica, comparando com o modelo analítico.'],
  'EV-006': ['Colaboração multidisciplinar', 'Desenvolver em equipe a análise vibratória de um sistema, integrando abordagens analítica, numérica e experimental.'],
  'EV-007': ['Comunicação eficaz', 'Comunicar resultados de forma clara, oral e escrita, justificando decisões com base em dados.'] };
const EVAULA = n => n <= 3 ? ['EV-001'] : n <= 6 ? ['EV-002'] : n <= 11 ? ['EV-003'] : n === 12 ? ['EV-004'] : n === 13 ? ['EV-003', 'EV-006'] : ['EV-003', 'EV-004'];
const EVLAB = w => w.lab.projeto ? (w.n === 14 ? ['EV-006', 'EV-007'] : ['EV-006', 'EV-005']) : ['EV-005'];
const evBox = list => `<div class="v2box evs"><b class="t">Competências Mauá desta semana</b>${list.map(k => `<div class="ev"><code>${k}</code><span><b>${EVTXT[k][0]}.</b> ${EVTXT[k][1]}</span></div>`).join('')}</div>`;
const LET = 'ABCD';
function ctHtml(list, slide) {
  return list.map((c, i) => `<div class="ct"><p class="q">${slide ? '' : `<b>Teste ${i + 1}.</b> `}${c.q}</p><ol class="opts">${c.o.map((o, j) => `<li><button type="button" data-ok="${j === c.ok ? 1 : 0}"><b>${LET[j]}</b>${o}</button></li>`).join('')}</ol><div class="why" hidden><span class="verdict"></span>Resposta: <b>${LET[c.ok]}</b>. ${c.why}</div><button type="button" class="again">Tentar de novo</button>${slide ? '<p class="pi">Vote sozinho · discuta com o colega ao lado · vote de novo.</p>' : ''}</div>`).join('');
}
function ctPrint(list, n) {
  return `<section class="blk"><h2><small>Teste seu entendimento</small>Perguntas conceituais</h2>${list.map((c, i) => `<div class="ex"><div class="k"><b>T${n}.${i + 1}</b></div><p>${c.q}</p><p>${c.o.map((o, j) => `(${LET[j]}) ${o}`).join(' &nbsp; ')}</p></div>`).join('')}<p class="note">Respostas: ${list.map((c, i) => `T${n}.${i + 1}: ${LET[c.ok]} — ${c.why}`).join(' ')}</p></section>`;
}
const SIDX = [];
const GR = { omega: 'ω', Omega: 'Ω', zeta: 'ζ', pi: 'π', gamma: 'γ', delta: 'δ', lambda: 'λ', mu: 'μ', theta: 'θ', varphi: 'φ', phi: 'φ', rho: 'ρ', tau: 'τ', sqrt: '√', cdot: '·', times: '×', approx: '≈', le: '≤', ge: '≥', lt: '<', gt: '>', sum: 'Σ', int: '∫' };
const tex = t => t.replace(/\\([a-zA-Z]+)/g, (m, c) => GR[c] !== undefined ? GR[c] : ' ').replace(/[{}^_$]/g, '').replace(/\\[,;!]/g, ' ');
const txt = h => h.replace(/<math[\s\S]*?<\/math>/g, ' ').replace(/\\\[([\s\S]*?)\\\]/g, (m, t) => tex(t)).replace(/\\\(([\s\S]*?)\\\)/g, (m, t) => tex(t)).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const OUT = path.join(__dirname, process.env.OUT || (PUB ? 'site2' : 'site2-priv'));
const R = p => fs.readFileSync(path.join(__dirname, p), 'utf8');
const ex = p => fs.existsSync(path.join(__dirname, p));
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stripTags = s => s.replace(/<[^>]+>/g, '');

function figs(s) { return s.replace(/<!--fig:([a-zA-Z0-9_]+)-->/g, (m, n) => { if (!FIG[n]) throw new Error('figura inexistente: ' + n); return FIG[n](); }); }
function math(s) {
  const r = (t, d) => katex.renderToString(t, { output: 'mathml', displayMode: d, throwOnError: true, strict: 'ignore' });
  return s.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => r(t, true)).replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => r(t, false));
}

/* ---------- navegação ---------- */
const W = C.weeks;
function gotoOptions(cur) {
  const o = (v, t) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`;
  return `<option value="">Ir para…</option><option value="index.html">Página inicial</option>` +
    `<optgroup label="Teoria">${W.map(w => o(`aula${pad(w.n)}.html`, `Aula ${w.n} · ${w.titulo}`)).join('')}</optgroup>` +
    `<optgroup label="Laboratório">${W.map(w => o(`lab${pad(w.n)}.html`, `Lab ${w.n} · ${w.lab.titulo}`)).join('')}</optgroup>` +
    `<optgroup label="Outros">${o('projeto.html', 'Projeto semestral')}${o('exercicios.html', 'Todos os exercícios')}</optgroup>`;
}
function pager(prev, next) {
  return `<nav class="pager" aria-label="Página anterior e seguinte">${prev ? `<a href="${prev.href}"><small>← Anterior</small><b>${esc(prev.t)}</b></a>` : '<span></span>'}${next ? `<a class="nx" href="${next.href}"><small>Seguinte →</small><b>${esc(next.t)}</b></a>` : ''}</nav>`;
}
function page({ title, search, headTitle, sub, tabs, gotoCur, body, raw }) {
  let head = R('lib/head.html').replace('{{TITLE}}', esc(title)).replace('{{SEARCH}}', esc(search))
    .replace('{{HEAD}}', esc(headTitle)).replace('{{SUB}}', esc(sub)).replace('{{GOTO}}', gotoOptions(gotoCur))
    .replace('{{TABS}}', tabs || '');
  if (!tabs) head = head.replace('<div class="bar-in">', '<div class="bar-in notabs">');
  const tail = R('lib/tail.html').replace('/*HELPERS*/', R('lib/helpers.js')).replace('/*SIMS_OLD*/', R('lib/sims_old.js') + '\n' + R('lib/sims_new.js') + '\n' + R('lib/sims_lab.js'));
  const foot = `<footer class="sitefoot no-print"><div class="wrap"><span>${C.head} · Instituto Mauá de Tecnologia · 2027</span><span><a href="busca.html">Buscar no curso</a> · <a href="creditos.html">Créditos</a> · <a href="novidades.html">Versão ${VER}</a></span></div></footer>`;
  return head.replace('/*THEMES*/', R('lib/themes.css')) + math(figs(body.replace('<main>', '<main id="main">'))) + (raw || '') + foot + `<script>${R('lib/themes.js')}</script>` + tail.replace('</body>', `<script>${R('lib/visib.js')}</script>\n</body>`);
}
const TABS = `<nav class="tabs" aria-label="Partes do kit"><a href="#conteudo"><i>1</i>Conteúdo</a><a href="#apostila"><i>2</i>Apostila A4</a><a href="#slides"><i>3</i>Slides</a><a href="#exercicios"><i>4</i>Exercícios</a></nav>`;

/* ---------- exercícios ---------- */
const NIV = { 1: ['l1', 'básico'], 2: ['l2', 'intermediário'], 3: ['l3', 'desafio'] };
function parseEx(html) {
  const out = []; const re = /<article class="ex"([^>]*)>([\s\S]*?)<\/article>/g; let m;
  while ((m = re.exec(html))) {
    const at = k => (new RegExp(k + '="([^"]*)"').exec(m[1]) || [, ''])[1];
    const part = c => (new RegExp(`<div class="${c}">([\\s\\S]*?)<\\/div><!--\\/${c}-->`).exec(m[2]) || [, ''])[1].trim();
    out.push({ fonte: at('data-fonte') || 'novo', ref: at('data-ref'), nivel: at('data-nivel'), ctx: at('data-ctx'), enun: part('enun'), resp: part('resp'), sol: part('sol') });
  }
  return out;
}
function srcBadge(e) {
  if (e.fonte === 'novo') return '<span class="src novo">Novo</span>';
  if (e.fonte === 'lista') return `<span class="src lista">${esc(e.ref || 'Lista da Física II')}</span>`;
  return `<span class="src livro">${esc(e.ref)}</span>`;
}
function enunOf(e) {
  if (PUB && e.fonte === 'livro') return `<p>Enunciado e figuras no livro: <b>${esc(e.ref)}</b>.</p>`;
  return e.enun;
}
function renderEx(n, list) {
  return list.map((e, i) => {
    const lv = NIV[e.nivel];
    return `<article class="exq" id="ex-${pad(n)}-${i + 1}" data-aula="${n}" data-fonte="${e.fonte}">
<div class="k"><b>${n}.${i + 1}</b>${srcBadge(e)}${lv ? `<span class="lvl ${lv[0]}">${lv[1]}</span>` : ''}${e.ctx ? `<span>${esc(e.ctx)}</span>` : ''}</div>
<div class="enun">${enunOf(e)}</div>
<div class="btns no-print"><button type="button" data-show="resp" aria-pressed="false">Ver resposta</button>${e.sol ? '<button type="button" data-show="sol" aria-pressed="false">Ver resolução</button>' : ''}</div>
<div class="resp"><b class="t">Resposta</b>${e.resp}</div>
${e.sol ? `<div class="sol"><b class="t">Resolução</b>${e.sol}</div>` : ''}
</article>`;
  }).join('\n');
}

/* ---------- v2: exercícios em seções (propostos · livros · respostas) ---------- */
const NZPAGE = n => { const [c, k] = n.split('.').map(Number); if (c === 3) return k <= 6 ? 91 : k <= 13 ? 92 : k <= 19 ? 93 : 94; if (c === 4) return k <= 8 ? 121 : k <= 13 ? 122 : k <= 17 ? 123 : 124; if (c === 5) return k <= 2 ? 150 : k <= 8 ? 151 : 152; return null; };
function bookOf(ref) {
  const r = (ref || '').replace(/&amp;/g, '&'); const i = r.lastIndexOf(' · '); const b = i >= 0 ? r.slice(0, i) : r, num = i >= 0 ? r.slice(i + 3).trim() : '';
  if (/Nussenzveig/.test(b)) return { key: 'nz', ord: 1, name: 'Nussenzveig, Curso de Física Básica, v. 2', note: 'Disponível na Minha Biblioteca.', num, page: NZPAGE(num) };
  if (/Young/.test(b)) return { key: 'yf', ord: 2, name: 'Young & Freedman, Física II, 14ª ed.', note: '', num, page: null };
  if (/Halliday/.test(b)) return { key: 'hr', ord: 3, name: 'Halliday & Resnick, Física, 4ª ed.', note: '', num, page: null };
  return { key: 'outro', ord: 9, name: b, note: '', num, page: null };
}
const numKey = n => n.split(/[.\-]/).map(x => (+x || 0).toString().padStart(4, '0')).join('.');
function exSections(groups, global) {
  // groups: [{w, exs}] ; cada exercício guarda o índice original para manter os ids e os links da busca
  const prop = [], books = {};
  groups.forEach(({ w, exs }) => {
    let k = 0;
    exs.forEach((e, i) => {
      const id = `ex-${pad(w.n)}-${i + 1}`;
      if (e.fonte === 'livro') { const b = bookOf(e.ref); (books[b.key] = books[b.key] || { ...b, items: [] }).items.push({ w, e, id, b }); }
      else prop.push({ w, e, id, lab: `${w.n}.${++k}` });
    });
  });
  const lvl = e => { const lv = NIV[e.nivel]; return lv ? `<span class="lvl ${lv[0]}">${lv[1]}</span>` : ''; };
  const card = it => `<article class="exq" id="${it.id}" data-aula="${it.w.n}" data-fonte="${it.e.fonte}">
<div class="k"><b>${it.lab}</b>${it.e.fonte === 'lista' ? `<span class="src lista">${esc(it.e.ref || 'Lista da Física II')}</span>` : ''}${lvl(it.e)}${it.e.ctx ? `<span>${esc(it.e.ctx)}</span>` : ''}</div>
<div class="enun">${it.e.enun}</div>
<div class="btns no-print"><button type="button" data-show="resp" aria-pressed="false">Ver resposta</button>${it.e.sol ? '<button type="button" data-show="sol" aria-pressed="false">Ver resolução</button>' : ''}</div>
<div class="resp"><b class="t">Resposta</b>${it.e.resp}</div>
${it.e.sol ? `<div class="sol"><b class="t">Resolução</b>${it.e.sol}</div>` : ''}
</article>`;
  const row = it => `<article class="exq exl" id="${it.id}" data-aula="${it.w.n}" data-fonte="livro">
<div class="k"><b>${esc(it.b.num)}</b>${it.b.page ? `<span class="pg">p. ${it.b.page}</span>` : ''}${global ? `<span class="au">aula ${it.w.n}</span>` : ''}${lvl(it.e)}${it.e.ctx ? `<span>${esc(it.e.ctx)}</span>` : ''}${it.e.sol ? '<button type="button" class="no-print" data-show="sol" aria-pressed="false">Ver resolução</button>' : ''}</div>
${!PUB ? `<details class="enun-priv no-print"><summary>resumo do enunciado (só na sua versão)</summary>${it.e.enun}</details>` : ''}
${it.e.sol ? `<div class="sol"><b class="t">Resolução</b>${it.e.sol}</div>` : ''}
</article>`;
  const bookList = Object.values(books).sort((a, b) => a.ord - b.ord);
  bookList.forEach(b => b.items.sort((x, y) => numKey(x.b.num) < numKey(y.b.num) ? -1 : 1));
  let h = '';
  if (prop.length) {
    h += `<section class="exsec" id="sec-propostos"><h2 class="exsec-h">Problemas propostos</h2><p class="note no-print">Enunciados completos, com resposta e resolução.</p>`;
    if (global) { const byA = {}; prop.forEach(it => (byA[it.w.n] = byA[it.w.n] || []).push(it)); h += Object.keys(byA).map(n => `<div class="exgroup" data-aula="${n}"><h3>Aula ${n} · ${esc(byA[n][0].w.titulo)}</h3>${byA[n].map(card).join('\n')}</div>`).join('\n'); }
    else h += `<div class="exgroup">${prop.map(card).join('\n')}</div>`;
    h += `</section>`;
  }
  if (bookList.length) {
    h += `<section class="exsec" id="sec-livros"><h2 class="exsec-h">Exercícios dos livros</h2><p class="note">Os enunciados estão nos livros da bibliografia${PUB ? '' : ''}. Número do exercício e página, quando conhecida.</p>`;
    h += bookList.map(b => `<div class="exgroup exbook"><h3>${esc(b.name)}</h3>${b.note ? `<p class="note">${b.note}</p>` : ''}${b.items.map(row).join('\n')}</div>`).join('\n');
    h += `</section>`;
  }
  // respostas
  const ans = [];
  prop.forEach(it => ans.push(`<div class="ansrow" data-aula="${it.w.n}" data-fonte="${it.e.fonte}"><b>${it.lab}</b> ${it.e.resp}</div>`));
  const ansB = bookList.map(b => `<h4>${esc(b.name)}</h4>` + b.items.map(it => `<div class="ansrow" data-aula="${it.w.n}" data-fonte="livro"><b>${esc(it.b.num)}</b>${global ? ` <span class="au">aula ${it.w.n}</span>` : ''} ${it.e.resp}</div>`).join('')).join('');
  if (ans.length || ansB) h += `<section class="exsec exans" id="sec-respostas"><h2 class="exsec-h">Respostas</h2><div class="exgroup anslist">${ans.length ? `<h4>Problemas propostos</h4>${ans.join('')}` : ''}${ansB}</div></section>`;
  return h;
}
const PRINTBAR = `<div class="extools no-print"><div class="grp"><span class="lbl">Imprimir:</span><button type="button" data-print="enun">Só enunciados</button><button type="button" data-print="resp">Com respostas</button><button type="button" data-print="full" class="primary">Com respostas e resolução</button></div><span class="printmsg" hidden>Este visualizador não permite imprimir. Abra a página no navegador.</span></div>`;

/* ---------- apostila (a partir do conteúdo) ---------- */
function toPrint(html) {
  return html
    .replace(/<!--web-->[\s\S]*?<!--\/web-->/g, '')
    .replace(/<div class="sim"([^>]*)><\/div>/g, (m, attrs) => {
      const f = /data-fig="([^"]+)"/.exec(attrs), c = /data-cap="([^"]+)"/.exec(attrs);
      return f ? `<figure><!--fig:${f[1]}-->${c ? `<figcaption>${c[1]} (simulador interativo na versão online)</figcaption>` : ''}</figure>` : '';
    })
    .replace(/<details class="exsol">\s*<summary>[\s\S]*?<\/summary>\s*<div class="sol">([\s\S]*?)<\/div>\s*<\/details>/g, '<div class="sol-print"><b>Solução.</b>$1</div>')
    .replace(/<details[\s\S]*?<\/details>/g, '');
}

/* ---------- slides automáticos ---------- */
function autoSlides(cont, w) {
  const S = [];
  const goals = [...((/<ul class="goals">([\s\S]*?)<\/ul>/.exec(cont) || [, ''])[1]).matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => x[1]);
  const lead = (/<p class="lead">([\s\S]*?)<\/p>/.exec(cont) || [, ''])[1];
  S.push(`<section class="slide title"><span class="kick">${C.head} · Aula ${w.n}</span><h1>${w.titulo}</h1><p>${lead.split(/(?<=\.)\s/)[0]}</p></section>`);
  if (goals.length) S.push(`<section class="slide"><h2><small>Hoje</small>Objetivos da aula</h2><ul class="big">${goals.map(g => `<li>${g}</li>`).join('')}</ul></section>`);
  const secs = cont.split(/(?=<section class="blk">)/).slice(1);
  for (const sec of secs) {
    const h2 = (/<h2>([\s\S]*?)<\/h2>/.exec(sec) || [, ''])[1];
    if (/Para estudar|Bibliografia/.test(h2)) continue;
    if (/<article class="ex">/.test(sec)) {
      for (const a of sec.matchAll(/<article class="ex">([\s\S]*?)<\/article>/g)) {
        const k = (/<b>([^<]*)<\/b>/.exec(a[1]) || [, 'Exemplo'])[1];
        const body = a[1].replace(/<div class="k">[\s\S]*?<\/div>/, '');
        const [enun, sol] = body.split(/<details class="exsol">/);
        const solTxt = sol ? sol.replace(/<summary>[\s\S]*?<\/summary>/, '').replace(/<\/details>\s*$/, '').replace(/^\s*<div class="sol">/, '').replace(/<\/div>\s*$/, '') : '';
        S.push(`<section class="slide"><h2><small>Exemplo</small>${k}</h2>${enun}</section>`);
        if (solTxt) S.push(`<section class="slide"><h2><small>Exemplo · solução</small>${k}</h2>${solTxt}</section>`);
      }
      continue;
    }
    const forms = [...sec.matchAll(/<div class="formula[^"]*">[\s\S]*?<\/div>/g)].map(x => x[0]);
    const fig = (/<figure>[\s\S]*?<\/figure>/.exec(sec) || [''])[0].replace(/<figcaption>[\s\S]*?<\/figcaption>/, '');
    const sim = (/<div class="sim"[^>]*><\/div>/.exec(sec) || [''])[0].replace(/ data-fig="[^"]*"| data-cap="[^"]*"/g, '');
    const table = (/<div class="tablewrap">[\s\S]*?<\/div>/.exec(sec) || [''])[0];
    const p1 = (/<p>([\s\S]*?)<\/p>/.exec(sec) || [, ''])[1];
    const first = p1 ? `<p>${p1.split(/(?<=[.!?])\s(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ])/)[0]}</p>` : '';
    const f3 = forms.slice(0, 3).join('');
    if (fig) S.push(`<section class="slide"><h2>${h2}</h2><div class="two w"><figure>${fig.replace(/<\/?figure>/g, '')}</figure><div>${f3 || first}</div></div></section>`);
    else if (forms.length) S.push(`<section class="slide"><h2>${h2}</h2>${first}${f3}</section>`);
    else if (table) S.push(`<section class="slide"><h2>${h2}</h2>${table}</section>`);
    else S.push(`<section class="slide"><h2>${h2}</h2>${first}</section>`);
    if (forms.length > 3) S.push(`<section class="slide"><h2>${h2.replace(/<small>[\s\S]*?<\/small>/, '<small>continuação</small>')}</h2>${forms.slice(3, 6).join('')}</section>`);
    if (table && (fig || forms.length)) S.push(`<section class="slide"><h2>${h2.replace(/<small>[\s\S]*?<\/small>/, '<small>resumo</small>')}</h2>${table}</section>`);
    if (sim) S.push(`<section class="slide"><h2><small>Experimente</small>${stripTags(h2.replace(/<small>[\s\S]*?<\/small>/, ''))}</h2>${sim}</section>`);
  }
  return S.join('\n');
}

/* ---------- páginas ---------- */
fs.mkdirSync(path.join(OUT, 'pdf'), { recursive: true });
const ALLEX = [];
for (const w of W) {
  const d = `a${pad(w.n)}`;
  if (!ex(`${d}/conteudo.html`)) { console.log('sem conteúdo:', d); continue; }
  const cont0 = R(`${d}/conteudo.html`);
  const at = A[w.n] || {};
  let ks = 0; const contId = cont0.replace(/<section class="blk([^"]*)">/g, (m, c) => `<section class="blk${c}" id="s-${++ks}">`);
  const top = `<div class="v2grid">${evBox(EVAULA(w.n))}${at.apl ? `<div class="v2box apl"><b class="t">Onde isso aparece</b><dl><dt>Civil</dt><dd>${at.apl.civil}</dd><dt>Mecânica</dt><dd>${at.apl.mec}</dd></dl></div>` : ''}${at.pre ? `<div class="v2box pre"><b class="t">Antes da aula</b><ol>${at.pre.map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}</div>`;
  const ctSec = at.ct ? `<section class="blk" id="s-ct"><h2><small>Teste seu entendimento</small>Perguntas conceituais</h2><p>Escolha uma alternativa antes de ler a explicação. Em sala, estas perguntas são usadas para votar, discutir em pares e votar de novo.</p><div class="ctset">${ctHtml(at.ct)}</div></section>` : '';
  const insBefore = (html, sec) => { const m = /<section class="blk[^"]*"( id="[^"]*")?>\s*<h2><small>[^<]*(Para estudar|Bibliografia)/.exec(html); return m ? html.slice(0, m.index) + sec + html.slice(m.index) : html + sec; };
  const cont = insBefore(contId.replace('</header>', '</header>' + top), ctSec);
  const contPrint = cont0.replace('</header>', '</header>' + top);
  for (const m of contId.matchAll(/<section class="blk[^"]*" id="(s-\d+)">\s*<h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/section>/g))
    SIDX.push({ t: txt(m[2].replace(/<small>[\s\S]*?<\/small>/, '')), p: `Aula ${w.n} · ${w.titulo}`, u: `aula${pad(w.n)}.html?s=${m[1]}#conteudo`, x: txt(m[3]).slice(0, 1500) });
  const exs = ex(`${d}/exercicios.html`) ? parseEx(R(`${d}/exercicios.html`)) : [];
  ALLEX.push({ w, exs });
  exs.forEach((e, i) => SIDX.push({ t: `Exercício ${w.n}.${i + 1}${e.ctx ? ' · ' + e.ctx : ''}`, p: `Aula ${w.n} · ${w.titulo}`, u: `exercicios.html?aula=${w.n}&s=ex-${pad(w.n)}-${i + 1}`, x: txt(enunOf(e)).slice(0, 300) }));
  const slides = (ex(`${d}/slides.html`) ? R(`${d}/slides.html`) : autoSlides(cont0, w)) + (at.ct || []).map(c => `<section class="slide"><h2><small>Pergunta para a turma</small>Teste conceitual</h2>${ctHtml([c], true)}</section>`).join('');
  const exInt = exs.length ? `<div class="exintro"><p class="lead">Exercícios da aula ${w.n}: primeiro os problemas propostos, com enunciado; depois os exercícios dos livros da bibliografia, pelo número; no fim, as respostas de todos. Imprima do jeito que precisar.</p></div>${PRINTBAR}${exSections([{ w, exs }], false)}` : '<p>Sem exercícios nesta aula.</p>';
  const apEx = exs.length ? `<section class="blk"><h2><small>Exercícios</small>Lista da aula</h2><p>Respostas no fim da apostila; resoluções na versão online.</p>${exs.map((e, i) => `<div class="ex"><div class="k"><b>${w.n}.${i + 1}</b>${e.fonte === 'novo' ? '' : `<span>${esc(e.ref)}</span>`}</div>${enunOf(e)}</div>`).join('')}</section>
<section class="blk"><h2>Respostas</h2><div class="anslist">${exs.map((e, i) => `<p><b>${w.n}.${i + 1}</b> ${e.resp}</p>`).join('')}</div></section>` : '';
  const ap = `<div class="cover-meta"><span>${C.head}</span><span>Engenharia Civil · Engenharia Mecânica</span><span>1º semestre de 2027</span><span>Aula ${w.n}</span></div>${toPrint(contPrint)}`; // v2: apostila só com conteúdo e exemplos resolvidos; exercícios ficam na aba Exercícios
  const prev = w.n > 1 ? { href: `aula${pad(w.n - 1)}.html`, t: `Aula ${w.n - 1} · ${W[w.n - 2].titulo}` } : null;
  const next = w.n < W.length ? { href: `aula${pad(w.n + 1)}.html`, t: `Aula ${w.n + 1} · ${W[w.n].titulo}` } : null;
  const labLink = `<div class="callout no-print"><b class="t">Prática desta semana</b><p><a href="lab${pad(w.n)}.html">Lab ${w.n} · ${esc(w.lab.titulo)} →</a></p></div>`;
  const body = `<main>
<section class="tab" id="conteudo"><div class="wrap">${cont}<div class="donebar no-print"><button type="button" data-done="${w.n}">Marcar esta aula como estudada</button></div>${labLink}${pager(prev, next)}</div></section>
<section class="tab" id="apostila">
  <div class="ap-tools no-print"><p>Versão para impressão em folhas A4 (<span id="apCount">paginando…</span>). Baixe o PDF pronto ou gere um novo pelo navegador (em “Destino”, escolha “Salvar como PDF”; margens: nenhuma).</p>
  <div class="btnrow"><a class="btn primary" href="pdf/aula${pad(w.n)}-apostila.pdf" download>Baixar PDF</a><button type="button" id="apPrint">Imprimir / salvar como PDF</button></div>
  <p id="apMsg" class="note" hidden>O visualizador atual não permite imprimir. Abra a página diretamente no navegador.</p></div>
  <div class="flow" data-head="${C.head} · ${esc(w.titulo)}" data-foot="Aula ${w.n}">${ap}</div>
  <div class="sheets"></div>
</section>
<section class="tab" id="slides"><div class="wrap">
  <div class="deckbar no-print"><p>Setas do teclado, botões ou deslize. “Tela cheia” para projetar.</p><div class="btnrow"><button id="slPrev" aria-label="Slide anterior">← Anterior</button><span class="cnt" id="slCount">1</span><button id="slNext" aria-label="Próximo slide">Próximo →</button><button id="slFull" class="primary">Tela cheia</button></div></div>
  <div class="deckshell"><div class="deck" data-foot="${C.head} · Aula ${w.n}">${slides}</div></div>
</div></section>
<section class="tab" id="exercicios"><div class="wrap">${exInt}<p class="no-print"><a href="exercicios.html?aula=${w.n}">Ver todos os exercícios do curso →</a></p></div></section>
</main>`;
  fs.writeFileSync(path.join(OUT, `aula${pad(w.n)}.html`), page({
    title: `Aula ${w.n} · ${w.titulo}`, search: `Kit da aula ${w.n} de ${C.head}: ${w.resumo} Traz conteúdo com simuladores, apostila A4, slides e exercícios com resposta e resolução, como uma apostila interativa de engenharia.`,
    headTitle: `Aula ${w.n} · ${w.titulo}`, sub: `Semana ${w.n} · ${w.datas} · ${C.etapas[w.etapa]}`, tabs: TABS, gotoCur: `aula${pad(w.n)}.html`, body }));
  console.log('aula', w.n, exs.length, 'exercícios');
}

/* laboratório */
for (const w of W) {
  const f = `lab/${pad(w.n)}.html`;
  if (!ex(f)) { console.log('sem lab:', w.n); continue; }
  const prev = w.n > 1 ? { href: `lab${pad(w.n - 1)}.html`, t: `Lab ${w.n - 1} · ${W[w.n - 2].lab.titulo}` } : null;
  const next = w.n < W.length ? { href: `lab${pad(w.n + 1)}.html`, t: `Lab ${w.n + 1} · ${W[w.n].lab.titulo}` } : null;
  let kl = 0; const labHtml = R(f).replace(/<section class="blk([^"]*)">/g, (m, c) => `<section class="blk${c}" id="s-${++kl}">`).replace('</header>', '</header>' + evBox(EVLAB(w)) + `<section class="blk"><h2><small>Antes de ir ao laboratório</small>O que você vai montar e medir</h2><figure><!--fig:lab${pad(w.n)}--><figcaption>Esquema da montagem.</figcaption></figure><div class="sim no-print" data-sim="lab${pad(w.n)}"></div><p class="note no-print">O simulador gera dados parecidos com os do experimento, com ruído e parâmetros sorteados a cada visita. Use-o para planejar as medidas e treinar a análise; ele não substitui a medida real.</p></section>`);
  for (const m of labHtml.matchAll(/<section class="blk[^"]*" id="(s-\d+)">\s*<h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/section>/g))
    SIDX.push({ t: txt(m[2].replace(/<small>[\s\S]*?<\/small>/, '')), p: `Lab ${w.n} · ${w.lab.titulo}`, u: `lab${pad(w.n)}.html?s=${m[1]}`, x: txt(m[3]).slice(0, 1500) });
  const body = `<main><div class="wrap">
<div class="btnrow no-print" style="justify-content:space-between;align-items:center"><span class="meta"><span>Semana ${w.n} · ${w.datas}</span><span>2 h/aula · em equipe</span>${w.lab.projeto ? '<span>Projeto semestral (T3)</span>' : '<span>Relatório (T2)</span>'}</span><button type="button" data-print="page" class="primary">Imprimir roteiro</button></div>
${labHtml}
<div class="callout no-print"><b class="t">Teoria desta semana</b><p><a href="aula${pad(w.n)}.html">Aula ${w.n} · ${esc(w.titulo)} →</a>${w.lab.projeto ? ' · <a href="projeto.html">Página do projeto →</a>' : ''}</p></div>
${pager(prev, next)}</div></main>`;
  fs.writeFileSync(path.join(OUT, `lab${pad(w.n)}.html`), page({
    title: `Lab ${w.n} · ${w.lab.titulo}`, search: `Roteiro de laboratório da semana ${w.n} de ${C.head}: ${w.lab.resumo} Inclui objetivos, material, procedimento, tratamento de dados e questões para o relatório.`,
    headTitle: `Laboratório ${w.n} · ${w.lab.titulo}`, sub: `Semana ${w.n} · ${w.datas}`, gotoCur: `lab${pad(w.n)}.html`, body }));
}

/* projeto */
if (ex('projeto/conteudo.html')) {
  for (const m of R('projeto/conteudo.html').matchAll(/<section class="blk[^"]*"( id="([^"]*)")?>\s*<h2>([\s\S]*?)<\/h2>([\s\S]*?)<\/section>/g))
    SIDX.push({ t: txt(m[3].replace(/<small>[\s\S]*?<\/small>/, '')), p: 'Projeto semestral', u: 'projeto.html' + (m[2] ? '?s=' + m[2] : ''), x: txt(m[4]).slice(0, 1500) });
  fs.writeFileSync(path.join(OUT, 'projeto.html'), page({
    title: 'Projeto semestral · Estrutura sismorresistente', search: `Projeto semestral de ${C.head}: construir com o Kit Mola uma estrutura pré-definida, medir suas frequências naturais e estabilizá-la para que um sismo de projeto não a derrube. Etapas, entregas, ensaios e rubrica.`,
    headTitle: 'Projeto semestral · Estrutura sismorresistente', sub: 'T3 · 30 % da média dos trabalhos · em equipe', gotoCur: 'projeto.html',
    body: `<main><div class="wrap"><div class="btnrow no-print" style="justify-content:flex-end"><button type="button" data-print="page" class="primary">Imprimir</button></div>${R('projeto/conteudo.html')}</div></main>` }));
}

/* todos os exercícios */
{
  const total = ALLEX.reduce((s, a) => s + a.exs.length, 0);
  const body = `<main><div class="wrap">
<div class="exintro"><h1 style="font-size:clamp(28px,4vw,40px)">Exercícios do curso</h1><p class="lead">${total} exercícios em três partes: problemas propostos (com enunciado, por aula), exercícios dos livros da bibliografia (pelo número e página) e as respostas de todos. Filtre por aula e imprima só o que precisar.</p></div>
<div class="extools no-print"><div class="grp"><label class="lbl" for="fAula">Aula</label><select id="fAula"><option value="">Todas</option>${ALLEX.map(a => `<option value="${a.w.n}">Aula ${a.w.n} · ${esc(a.w.titulo)}</option>`).join('')}</select>
<label class="lbl" for="fFonte">Origem</label><select id="fFonte"><option value="">Todas</option><option value="novo">Inéditos</option><option value="lista">Listas da Física II</option><option value="livro">Livro-texto</option></select><span class="lbl" id="fCount"></span></div>
<div class="grp"><span class="lbl">Imprimir:</span><button type="button" data-print="enun">Só enunciados</button><button type="button" data-print="resp">Com respostas</button><button type="button" data-print="full" class="primary">Com respostas e resolução</button></div><span class="printmsg" hidden>Este visualizador não permite imprimir. Abra a página no navegador.</span></div>
${exSections(ALLEX.filter(a => a.exs.length), true)}
</div></main>`;
  fs.writeFileSync(path.join(OUT, 'exercicios.html'), page({
    title: 'Exercícios · Oscilações e Ondas Mecânicas', search: `Todos os exercícios de ${C.head}, por aula, com resposta e resolução, filtros por aula e origem e impressão com ou sem gabarito.`,
    headTitle: 'Exercícios do curso', sub: 'Enunciado, resposta e resolução · filtre e imprima', gotoCur: 'exercicios.html', body: body.replace(/id="exercicios"/, '') }).replace('body.print-ex .tab:not(#exercicios)', 'body.print-ex .tab:not(#exercicios)'));
}

/* busca */
fs.writeFileSync(path.join(OUT, 'busca.html'), page({ title: 'Buscar no curso', search: `Busca em todas as aulas, laboratórios, projeto e exercícios de ${C.head}.`, headTitle: 'Buscar no curso', sub: 'Aulas, laboratórios, projeto e exercícios', gotoCur: '',
  body: `<main><div class="wrap"><label class="sr" for="q">Buscar</label><input id="q" class="searchbox" type="search" placeholder="Ex.: transmissibilidade, decremento, corda, Nussenzveig 4.12…" autocomplete="off"><p class="note" id="rcount" aria-live="polite"></p><ul class="results" id="results"></ul></div></main>`, raw: `<script>window.SEARCH_INDEX=${JSON.stringify(SIDX).replace(/</g, '\\u003c')};</script>` }));
if (ex('lib/novidades.html')) fs.writeFileSync(path.join(OUT, 'novidades.html'), page({ title: 'Novidades e versões', search: `Histórico de versões do material de ${C.head}.`, headTitle: 'Novidades e versões', sub: `Versão atual: ${VER}`, gotoCur: '', body: `<main><div class="wrap">${R('lib/novidades.html')}</div></main>` }));

if (ex('lib/revisao.html')) fs.writeFileSync(path.join(OUT, 'revisao.html'), page({ title: 'Revisão v2 · página do professor', search: 'Página de trabalho do professor.', headTitle: 'Revisão para a versão 2.0', sub: 'Página do professor · não ligada ao site', gotoCur: '', body: `<main><div class="wrap">${R('lib/revisao.html')}</div></main>` }).replace('<head>', '<head><meta name="robots" content="noindex">'));

if (ex('lib/creditos.html')) fs.writeFileSync(path.join(OUT, 'creditos.html'), page({ title: 'Créditos · Oscilações e Ondas Mecânicas', search: `Créditos e agradecimentos do material de ${C.head}.`, headTitle: 'Créditos', sub: 'Agradecimentos e referências', gotoCur: '', body: `<main><div class="wrap">${R('lib/creditos.html')}</div></main>` }));

{ const PN = { weeks: W.map(w => ({ n: w.n, p: pad(w.n), t: w.titulo, l: w.lab.titulo })), other: [['projeto', 'Projeto semestral'], ['exercicios', 'Todos os exercícios']] };
  fs.writeFileSync(path.join(OUT, 'painel.html'), page({ title: 'Painel do professor', search: 'Painel do professor.', headTitle: 'Painel do professor', sub: 'Visibilidade das páginas · não ligado ao site', gotoCur: '', body: `<main><div class="wrap">${R('lib/painel.html')}</div></main>`, raw: `<script>window.PN_PAGES=${JSON.stringify(PN).replace(/</g, '\\u003c')};</script><script>${R('lib/painel.js')}</script>` }).replace('<head>', '<head><meta name="robots" content="noindex">'));
  if (!fs.existsSync(path.join(OUT, 'visibilidade.json'))) { const v = {}; W.forEach(w => { v['sem' + pad(w.n)] = true; v['aula' + pad(w.n)] = true; v['lab' + pad(w.n)] = true; }); v.projeto = true; v.exercicios = true; fs.writeFileSync(path.join(OUT, 'visibilidade.json'), JSON.stringify(v, null, 1) + '\n'); } }

/* página inicial */
{
  const ET = { 1: '--e1', 2: '--e2', 3: '--e3', 4: '--e4', 0: '--muted' };
  let rows = '';
  for (const w of W) {
    rows += `<div class="wk" data-n="${w.n}" style="--c:var(${ET[w.etapa]})"><div class="d"><b>Semana ${w.n}</b><span>${w.datas}</span></div>
<a class="it" href="aula${pad(w.n)}.html"><small>${w.tipo === 'E' ? 'Exercícios' : 'Teoria'}</small><b>${esc(w.titulo)}</b><span>${esc(w.resumo)}</span></a>
<a class="it lab" href="lab${pad(w.n)}.html"><small>${w.lab.projeto ? 'Laboratório · projeto' : 'Laboratório'}</small><b>${esc(w.lab.titulo)}</b><span>${esc(w.lab.resumo)}</span></a></div>`;
    for (const p of C.provas.filter(p => p.apos === w.n)) rows += `<div class="prova"><b>${p.nome}</b> · ${p.datas} · ${esc(p.txt)}</div>`;
  }
  const tpl = R('lib/index_tpl.html').replace('{{SEMANAS}}', rows).replace(/\{\{VER\}\}/g, VER).replace('/*THEMES*/', R('lib/themes.css')).replace('/*THEMESJS*/', R('lib/themes.js')).replace('/*VISJS*/', R('lib/visib.js'));
  fs.writeFileSync(path.join(OUT, 'index.html'), tpl);
}
console.log('ok →', OUT);
