/* ===== visibilidade das páginas (lida de visibilidade.json, editada no painel do professor) ===== */
(function(){
  const root=document.documentElement;
  const pageOf=h=>{ const m=/([a-z]+\d*)\.html(?:[?#].*)?$/.exec(h||''); return m?m[1]:(h===''||/\/$/.test(h)?'index':null); };
  const me=pageOf(location.pathname)||'index';
  const ALWAYS={index:1,creditos:1,novidades:1,busca:1,painel:1,revisao:1};
  const done=()=>root.classList.remove('vis-wait');
  if(me==='painel'){ done(); return; }
  const t=setTimeout(done,2500);
  fetch('visibilidade.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(V=>{
    clearTimeout(t); window.OO_VIS=V;
    const semOff=n=>V['sem'+String(n).padStart(2,'0')]===false;
    const off=p=>{ if(!p||ALWAYS[p]) return false; if(V[p]===false) return true; const m=/^(aula|lab)(\d+)$/.exec(p); return !!(m&&semOff(+m[2])); };
    document.querySelectorAll('.wk[data-n]').forEach(e=>{ if(semOff(e.dataset.n)) e.remove(); });
    if(off(me)){
      const main=document.querySelector('main'); document.querySelectorAll('.tabs,.tab-bar,nav.tabs').forEach(e=>e.remove());
      if(main) main.innerHTML='<div class="wrap"><div class="vis-msg"><h1>Ainda não disponível</h1><p>Esta página será liberada pelo professor ao longo do semestre.</p><p><a href="index.html">← Voltar à página inicial</a></p></div></div>';
      document.querySelectorAll('section.tab').forEach(s=>s.remove());
    }
    // links para páginas ocultas
    document.querySelectorAll('a[href]').forEach(a=>{ const p=pageOf(a.getAttribute('href')); if(off(p)){ a.classList.add('vis-off'); a.setAttribute('aria-disabled','true'); a.setAttribute('title','Ainda não disponível'); a.addEventListener('click',e=>e.preventDefault()); } });
    document.querySelectorAll('select option[value]').forEach(o=>{ if(off(pageOf(o.value))){ o.disabled=true; o.textContent+=' (em breve)'; } });
    // exercícios e busca: tirar o que pertence a aulas ocultas
    const aulaOff=n=>off('aula'+String(n).padStart(2,'0'));
    document.querySelectorAll('[data-aula]').forEach(e=>{ if(me!=='index'&&aulaOff(e.dataset.aula)) e.remove(); });
    const fA=document.getElementById('fAula'); if(fA) [...fA.options].forEach(o=>{ if(o.value&&aulaOff(o.value)) o.remove(); });
    if(typeof applyFilter==='function') try{ applyFilter(); }catch(e){}
    if(Array.isArray(window.SEARCH_INDEX)){ for(let i=window.SEARCH_INDEX.length-1;i>=0;i--){ const u=window.SEARCH_INDEX[i].u||''; const p=pageOf(u.split('?')[0]); const am=/aula=(\d+)/.exec(u); if(off(p)||(am&&aulaOff(am[1]))) window.SEARCH_INDEX.splice(i,1); } const q=document.getElementById('q'); if(q&&q.value) q.dispatchEvent(new Event('input')); }
    done();
  });
})();
