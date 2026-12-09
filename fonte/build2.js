// Gera o site completo do curso.
//   node build2.js            → site em ./site2 (versão privada, com enunciados do livro)
//   PUBLIC=1 node build2.js   → versão pública (enunciados do livro substituídos pela referência)
const fs = require('fs'), path = require('path');
let katex; try { katex = require('katex'); } catch (e) { katex = require('/opt/npm-tools/node_modules/katex'); }
const { FIG } = require('./lib/figs.js');
const C = require('./lib/course.js');
const PUB = !!process.env.PUBLIC;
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
function page({ title, search, headTitle, sub, tabs, gotoCur, body }) {
  let head = R('lib/head.html').replace('{{TITLE}}', esc(title)).replace('{{SEARCH}}', esc(search))
    .replace('{{HEAD}}', esc(headTitle)).replace('{{SUB}}', esc(sub)).replace('{{GOTO}}', gotoOptions(gotoCur))
    .replace('{{TABS}}', tabs || '');
  if (!tabs) head = head.replace('<div class="bar-in">', '<div class="bar-in notabs">');
  const tail = R('lib/tail.html').replace('/*HELPERS*/', R('lib/helpers.js')).replace('/*SIMS_OLD*/', R('lib/sims_old.js'));
  return head + math(figs(body)) + tail;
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
  const cont = R(`${d}/conteudo.html`);
  const exs = ex(`${d}/exercicios.html`) ? parseEx(R(`${d}/exercicios.html`)) : [];
  ALLEX.push({ w, exs });
  const slides = ex(`${d}/slides.html`) ? R(`${d}/slides.html`) : autoSlides(cont, w);
  const exInt = exs.length ? `<div class="exintro"><p class="lead">Exercícios da aula ${w.n}: ${exs.length} questões, do livro-texto, das listas da Física II e inéditas. Clique em “Ver resposta” ou “Ver resolução” em cada uma, ou imprima a lista do jeito que precisar.</p></div>${PRINTBAR}<div class="exgroup">${renderEx(w.n, exs)}</div>` : '<p>Sem exercícios nesta aula.</p>';
  const apEx = exs.length ? `<section class="blk"><h2><small>Exercícios</small>Lista da aula</h2><p>Respostas no fim da apostila; resoluções na versão online.</p>${exs.map((e, i) => `<div class="ex"><div class="k"><b>${w.n}.${i + 1}</b>${e.fonte === 'novo' ? '' : `<span>${esc(e.ref)}</span>`}</div>${enunOf(e)}</div>`).join('')}</section>
<section class="blk"><h2>Respostas</h2><div class="anslist">${exs.map((e, i) => `<p><b>${w.n}.${i + 1}</b> ${e.resp}</p>`).join('')}</div></section>` : '';
  const ap = `<div class="cover-meta"><span>${C.head}</span><span>Engenharia Civil · Engenharia Mecânica</span><span>1º semestre de 2027</span><span>Aula ${w.n}</span></div>${toPrint(cont)}${apEx}`;
  const prev = w.n > 1 ? { href: `aula${pad(w.n - 1)}.html`, t: `Aula ${w.n - 1} · ${W[w.n - 2].titulo}` } : null;
  const next = w.n < W.length ? { href: `aula${pad(w.n + 1)}.html`, t: `Aula ${w.n + 1} · ${W[w.n].titulo}` } : null;
  const labLink = `<div class="callout no-print"><b class="t">Prática desta semana</b><p><a href="lab${pad(w.n)}.html">Lab ${w.n} · ${esc(w.lab.titulo)} →</a></p></div>`;
  const body = `<main>
<section class="tab" id="conteudo"><div class="wrap">${cont}${labLink}${pager(prev, next)}</div></section>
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
  const body = `<main><div class="wrap">
<div class="btnrow no-print" style="justify-content:space-between;align-items:center"><span class="meta"><span>Semana ${w.n} · ${w.datas}</span><span>2 h/aula · em equipe</span>${w.lab.projeto ? '<span>Projeto semestral (T3)</span>' : '<span>Relatório (T2)</span>'}</span><button type="button" data-print="page" class="primary">Imprimir roteiro</button></div>
${R(f)}
<div class="callout no-print"><b class="t">Teoria desta semana</b><p><a href="aula${pad(w.n)}.html">Aula ${w.n} · ${esc(w.titulo)} →</a>${w.lab.projeto ? ' · <a href="projeto.html">Página do projeto →</a>' : ''}</p></div>
${pager(prev, next)}</div></main>`;
  fs.writeFileSync(path.join(OUT, `lab${pad(w.n)}.html`), page({
    title: `Lab ${w.n} · ${w.lab.titulo}`, search: `Roteiro de laboratório da semana ${w.n} de ${C.head}: ${w.lab.resumo} Inclui objetivos, material, procedimento, tratamento de dados e questões para o relatório.`,
    headTitle: `Laboratório ${w.n} · ${w.lab.titulo}`, sub: `Semana ${w.n} · ${w.datas}`, gotoCur: `lab${pad(w.n)}.html`, body }));
}

/* projeto */
if (ex('projeto/conteudo.html')) {
  fs.writeFileSync(path.join(OUT, 'projeto.html'), page({
    title: 'Projeto semestral · Estrutura sismorresistente', search: `Projeto semestral de ${C.head}: construir com o Kit Mola uma estrutura pré-definida, medir suas frequências naturais e estabilizá-la para que um sismo de projeto não a derrube. Etapas, entregas, ensaios e rubrica.`,
    headTitle: 'Projeto semestral · Estrutura sismorresistente', sub: 'T3 · 30 % da média dos trabalhos · em equipe', gotoCur: 'projeto.html',
    body: `<main><div class="wrap"><div class="btnrow no-print" style="justify-content:flex-end"><button type="button" data-print="page" class="primary">Imprimir</button></div>${R('projeto/conteudo.html')}</div></main>` }));
}

/* todos os exercícios */
{
  const total = ALLEX.reduce((s, a) => s + a.exs.length, 0);
  const body = `<main><div class="wrap">
<div class="exintro"><h1 style="font-size:clamp(28px,4vw,40px)">Exercícios do curso</h1><p class="lead">${total} exercícios, organizados por aula. Cada um traz o enunciado, a resposta e a resolução. Filtre e imprima só o que precisar.</p></div>
<div class="extools no-print"><div class="grp"><label class="lbl" for="fAula">Aula</label><select id="fAula"><option value="">Todas</option>${ALLEX.map(a => `<option value="${a.w.n}">Aula ${a.w.n} · ${esc(a.w.titulo)}</option>`).join('')}</select>
<label class="lbl" for="fFonte">Origem</label><select id="fFonte"><option value="">Todas</option><option value="novo">Inéditos</option><option value="lista">Listas da Física II</option><option value="livro">Livro-texto</option></select><span class="lbl" id="fCount"></span></div>
<div class="grp"><span class="lbl">Imprimir:</span><button type="button" data-print="enun">Só enunciados</button><button type="button" data-print="resp">Com respostas</button><button type="button" data-print="full" class="primary">Com respostas e resolução</button></div><span class="printmsg" hidden>Este visualizador não permite imprimir. Abra a página no navegador.</span></div>
${ALLEX.filter(a => a.exs.length).map(a => `<section class="exgroup" data-aula="${a.w.n}"><h2>Aula ${a.w.n} · ${esc(a.w.titulo)}</h2>${renderEx(a.w.n, a.exs)}</section>`).join('\n')}
</div></main>`;
  fs.writeFileSync(path.join(OUT, 'exercicios.html'), page({
    title: 'Exercícios · Oscilações e Ondas Mecânicas', search: `Todos os exercícios de ${C.head}, por aula, com resposta e resolução, filtros por aula e origem e impressão com ou sem gabarito.`,
    headTitle: 'Exercícios do curso', sub: 'Enunciado, resposta e resolução · filtre e imprima', gotoCur: 'exercicios.html', body: body.replace(/id="exercicios"/, '') }).replace('body.print-ex .tab:not(#exercicios)', 'body.print-ex .tab:not(#exercicios)'));
}

/* página inicial */
{
  const ET = { 1: '--e1', 2: '--e2', 3: '--e3', 4: '--e4', 0: '--muted' };
  let rows = '';
  for (const w of W) {
    rows += `<div class="wk" style="--c:var(${ET[w.etapa]})"><div class="d"><b>Semana ${w.n}</b><span>${w.datas}</span></div>
<a class="it" href="aula${pad(w.n)}.html"><small>${w.tipo === 'E' ? 'Exercícios' : 'Teoria'}</small><b>${esc(w.titulo)}</b><span>${esc(w.resumo)}</span></a>
<a class="it lab" href="lab${pad(w.n)}.html"><small>${w.lab.projeto ? 'Laboratório · projeto' : 'Laboratório'}</small><b>${esc(w.lab.titulo)}</b><span>${esc(w.lab.resumo)}</span></a></div>`;
    for (const p of C.provas.filter(p => p.apos === w.n)) rows += `<div class="prova"><b>${p.nome}</b> · ${p.datas} · ${esc(p.txt)}</div>`;
  }
  const tpl = R('lib/index_tpl.html').replace('{{SEMANAS}}', rows);
  fs.writeFileSync(path.join(OUT, 'index.html'), tpl);
}
console.log('ok →', OUT);
