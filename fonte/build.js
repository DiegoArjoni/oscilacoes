// node build.js a01 a02  → out/aulaNN.html
const fs = require('fs'), path = require('path');
let katex; try { katex = require('katex'); } catch (e) { katex = require('/opt/npm-tools/node_modules/katex'); }
const { FIG } = require('./lib/figs.js');
const R = p => fs.readFileSync(path.join(__dirname, p), 'utf8');

function figs(s) { return s.replace(/<!--fig:([a-zA-Z0-9_]+)-->/g, (m, n) => { if (!FIG[n]) throw new Error('figura inexistente: ' + n); return FIG[n](); }); }
let nmath = 0;
function math(s) {
  const r = (t, d) => { nmath++; return katex.renderToString(t, { output: 'mathml', displayMode: d, throwOnError: true, strict: 'ignore' }); };
  return s.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => r(t, true)).replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => r(t, false));
}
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
function extractEx(html, withAns) {
  const out = [], ans = [];
  const re = /<article class="ex"([^>]*)>([\s\S]*?)<\/article>/g; let m;
  while ((m = re.exec(html))) {
    const body = m[2];
    const k = /<div class="k">([\s\S]*?)<\/div>/.exec(body);
    const en = /<!--enun-->([\s\S]*?)<!--\/enun-->/.exec(body);
    const a = /<p class="ans-short">([\s\S]*?)<\/p>/.exec(body);
    const label = (/<b>([\s\S]*?)<\/b>/.exec(k ? k[1] : '') || [, ''])[1];
    if (en) out.push(`<div class="ex"><div class="k">${k ? k[1] : ''}</div>${en[1]}</div>`);
    if (a) ans.push(`<p><b>${label}</b> ${a[1]}</p>`);
  }
  return { list: out.join('\n'), answers: `<div class="anslist">${ans.join('')}</div>` };
}

function build(dir) {
  const meta = JSON.parse(R(dir + '/meta.json'));
  const part = n => R(`${dir}/${n}.html`);
  const cont = part('conteudo'), novos = part('novos'), slides = part('slides');
  let livro = part('livro');
  if (process.env.PUBLIC) livro = livro.replace(/<!--enun--><p><b>([\d.]+)<\/b>[\s\S]*?<!--\/enun-->/g, (m, n) => `<!--enun--><p><b>${n}</b> Enunciado e figuras no livro: Young &amp; Freedman, <i>Física II</i>, 14ª ed., exercício ${n}.</p><!--/enun-->`);
  const nv = extractEx(novos), lv = extractEx(livro);
  let ap = part('apostila')
    .replace('<!--CONTEUDO-->', toPrint(cont))
    .replace('<!--NOVOS-->', nv.list).replace('<!--NOVOS_RESP-->', nv.answers)
    .replace('<!--LIVRO_RESP-->', lv.answers);
  let body = `<main>
<section class="tab" id="conteudo"><div class="wrap">${cont}</div></section>
<section class="tab" id="apostila">
  <div class="ap-tools"><p>Versão para impressão em folhas A4 (<span id="apCount">paginando…</span>). Baixe o PDF pronto ou gere um novo pelo navegador (em “Destino”, escolha “Salvar como PDF”; margens: nenhuma).</p>
    <div class="btnrow">${process.env.PUBLIC ? `<a class="btn primary" href="pdf/aula${String(meta.n).padStart(2, '0')}-apostila.pdf" download>Baixar PDF</a>` : ''}<button type="button" id="apPrint"${process.env.PUBLIC ? '' : ' class="primary"'}>Imprimir / salvar como PDF</button></div>
    <p id="apMsg" class="note" hidden>O visualizador atual não permite imprimir. Abra a página diretamente no navegador e tente de novo.</p></div>
  <div class="flow" data-head="${meta.head} · ${meta.short}" data-foot="Aula ${meta.n}">${ap}</div>
  <div class="sheets"></div>
</section>
<section class="tab" id="slides"><div class="wrap">
  <div class="deckbar"><p>Use as setas do teclado, os botões ou deslize. “Tela cheia” para projetar.</p><div class="btnrow"><button id="slPrev" aria-label="Slide anterior">← Anterior</button><span class="cnt" id="slCount">1</span><button id="slNext" aria-label="Próximo slide">Próximo →</button><button id="slFull" class="primary">Tela cheia</button></div></div>
  <div class="deckshell"><div class="deck" data-foot="${meta.head} · Aula ${meta.n}">${slides}</div></div>
</div></section>
<section class="tab" id="livro"><div class="wrap">${livro}</div></section>
<section class="tab" id="novos"><div class="wrap">${novos}</div></section>
</main>`;
  body = math(figs(body));
  let head = R('lib/head.html').replace('{{TITLE}}', meta.title).replace('{{SEARCH}}', meta.search).replace('{{HEAD}}', meta.head + ' · Aula ' + meta.n).replace('{{SUB}}', meta.short);
  const tail = R('lib/tail.html').replace('/*HELPERS*/', R('lib/helpers.js'));
  const out = head + body + tail;
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const od = path.join(__dirname, process.env.PUBLIC ? 'site' : 'out'); fs.mkdirSync(od, { recursive: true });
  const fn = path.join(od, `aula${String(meta.n).padStart(2, '0')}.html`);
  fs.writeFileSync(fn, out);
  console.log(fn, (out.length / 1024).toFixed(0) + ' KB', 'fórmulas:', nmath);
}
process.argv.slice(2).forEach(build);
