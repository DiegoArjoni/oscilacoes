(function(){
  const KEY='oo-gh-token', OWNER='DiegoArjoni', REPO='oscilacoes';
  const m=/\/oscilacoes\/(.*)painel\.html/.exec(location.pathname); const FILE=(m?m[1]:'v2/')+'visibilidade.json';
  const P=window.PN_PAGES; let V={};
  const $=id=>document.getElementById(id), msg=(t,ok)=>{ const e=$('msg'); e.textContent=t; e.style.color=ok===false?'var(--crit)':ok?'var(--good)':''; };
  const tok=()=>{ try{ return localStorage.getItem(KEY)||''; }catch(e){ return ''; } };
  const tokMsg=()=>{ $('tokMsg').textContent=tok()?'Chave guardada neste navegador.':'Nenhuma chave guardada: dá para marcar, mas não para salvar.'; };
  $('tokSave').onclick=()=>{ const v=$('tok').value.trim(); if(!v) return; try{ localStorage.setItem(KEY,v); }catch(e){} $('tok').value=''; tokMsg(); };
  $('tokClear').onclick=()=>{ try{ localStorage.removeItem(KEY); }catch(e){} tokMsg(); };
  tokMsg();
  const isOn=k=>V[k]!==false;
  function render(){
    const g=$('grid'); g.innerHTML='';
    P.weeks.forEach(w=>{ const row=document.createElement('div'); row.className='pn-wk';
      const sk='sem'+w.p; if(!isOn(sk)) row.classList.add('pn-semoff');
      row.innerHTML='<label class="pn-sem"><input type="checkbox" data-k="'+sk+'"'+(isOn(sk)?' checked':'')+'> <b>Semana '+w.n+'</b></label>'+[['aula'+w.p,'Aula '+w.n+' · '+w.t],['lab'+w.p,'Lab '+w.n+' · '+w.l]].map(([k,t])=>'<label><input type="checkbox" data-k="'+k+'"'+(isOn(k)?' checked':'')+'> '+t+'</label>').join('');
      g.appendChild(row); });
    const o=document.createElement('div'); o.className='pn-wk'; o.innerHTML='<b>Outros</b>'+P.other.map(([k,t])=>'<label><input type="checkbox" data-k="'+k+'"'+(isOn(k)?' checked':'')+'> '+t+'</label>').join(''); g.appendChild(o);
    g.querySelectorAll('input').forEach(i=>i.onchange=()=>{ V[i.dataset.k]=i.checked; if(/^sem/.test(i.dataset.k)) i.closest('.pn-wk').classList.toggle('pn-semoff',!i.checked); msg('Alterações não salvas.'); });
  }
  const setAll=(on,filter)=>{ P.weeks.forEach(w=>['aula','lab'].forEach(x=>{ if(!filter||filter(w)) V[x+w.p]=on; })); render(); msg('Alterações não salvas.'); };
  $('allOn').onclick=()=>{ P.weeks.forEach(w=>V['sem'+w.p]=true); setAll(true); P.other.forEach(([k])=>V[k]=true); render(); };
  $('allOff').onclick=()=>setAll(false);
  $('upToBtn').onclick=()=>{ const n=+$('upTo').value||0; P.weeks.forEach(w=>['sem','aula','lab'].forEach(x=>V[x+w.p]=w.n<=n)); render(); msg('Alterações não salvas.'); };
  fetch('visibilidade.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>{ V=j||{}; render(); });
  $('save').onclick=async()=>{
    const t=tok(); if(!t){ msg('Guarde a chave do GitHub antes de salvar.',false); return; }
    msg('Salvando…'); const api='https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/'+FILE; const H={Authorization:'Bearer '+t,Accept:'application/vnd.github+json'};
    try{
      let sha; const g=await fetch(api+'?ref=main',{headers:H,cache:'no-store'}); if(g.ok) sha=(await g.json()).sha; else if(g.status!==404) throw new Error('leitura '+g.status);
      const out={}; P.weeks.forEach(w=>['sem','aula','lab'].forEach(x=>out[x+w.p]=isOn(x+w.p))); P.other.forEach(([k])=>out[k]=isOn(k));
      const body={message:'Painel: visibilidade das páginas',content:btoa(unescape(encodeURIComponent(JSON.stringify(out,null,1)+'\n'))),branch:'main'}; if(sha) body.sha=sha;
      const r=await fetch(api,{method:'PUT',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(!r.ok){ const e=await r.json().catch(()=>({})); throw new Error(r.status+' '+(e.message||'')); }
      V=out; msg('Publicado. Em 1 a 2 minutos os alunos veem a mudança.',true);
    }catch(e){ msg('Não foi possível salvar ('+e.message+'). Confira se a chave tem permissão “Contents: Read and write” neste repositório.',false); }
  };
})();
