/* ===== seletor de temas (v2.2) ===== */
(function(){
  const KEY='oo-tema';
  const T=[
    ['Padrão',[['auto','Padrão automático','segue o claro/escuro do sistema',['#F3F5F6','#1D5BD6','#0E151B']],['light','Padrão claro','papel milimetrado',['#F3F5F6','#1D5BD6','#B86A00']],['dark','Padrão escuro','papel milimetrado à noite',['#0E151B','#72A6FF','#F0A43A']]]],
    ['Claros',[['minimal','Minimalista claro','branco, sem grade, fonte do sistema',['#FFFFFF','#141414','#2F55D4']],['papel','Papel','tons de livro, fonte serifada para leitura longa',['#F4EEDF','#1F5C99','#A9561B']],['floral','Floral','rosa, sálvia e flores no fundo',['#FBF2F1','#C2477A','#4F8A5B']],['oceano','Oceano','azul-petróleo e coral',['#EEF6F7','#0E7C86','#D0692E']]]],
    ['Escuros',[['minimal-escuro','Minimalista escuro','preto, sem grade',['#0B0B0B','#EDEDED','#8FB0FF']],['meia-noite','Meia-noite','azul profundo',['#0B1026','#8AA8FF','#FFB86B']],['grafite','Grafite','cinza neutro',['#1C1C1E','#7FB2FF','#FFB55A']],['jardim','Jardim noturno','floral escuro',['#1A1218','#F08DB4','#8CCB98']],['terminal','Terminal','verde sobre preto, tudo monoespaçado',['#0A0F0A','#39FF88','#FFD84A']]]],
    ['Especiais',[['planta','Planta técnica','azul de desenho técnico',['#0F3D6E','#FFFFFF','#9FE1FF']],['contraste','Alto contraste','máxima legibilidade',['#000000','#FFFFFF','#FFE600']]]]
  ];
  const get=()=>{ try{ return localStorage.getItem(KEY)||'auto'; }catch(e){ return 'auto'; } };
  const apply=t=>{ const r=document.documentElement; if(!t||t==='auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme',t); try{ localStorage.setItem(KEY,t||'auto'); }catch(e){} };
  const nameOf=t=>{ for(const g of T) for(const x of g[1]) if(x[0]===t) return x[1]; return 'Padrão automático'; };
  const pop=document.createElement('div'); pop.className='themepop'; pop.hidden=true; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label','Escolher tema');
  pop.innerHTML=T.map(([g,list])=>'<h4>'+g+'</h4><div role="radiogroup" aria-label="'+g+'">'+list.map(([id,n,d,c])=>'<button type="button" role="radio" data-t="'+id+'"><span class="dots">'+c.map(x=>'<i style="background:'+x+'"></i>').join('')+'</span><span><b>'+n+'</b><small>'+d+'</small></span></button>').join('')+'</div>').join('');
  document.body.appendChild(pop);
  const btns=[];
  const sync=()=>{ const t=get(); pop.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-checked',b.dataset.t===t)); btns.forEach(b=>{ b.querySelector('.nm').textContent='Tema: '+nameOf(t); }); };
  let opener=null;
  const close=()=>{ pop.hidden=true; if(opener){ opener.setAttribute('aria-expanded','false'); opener.focus(); opener=null; } };
  const open=b=>{ opener=b; pop.hidden=false; b.setAttribute('aria-expanded','true'); const r=b.getBoundingClientRect(); const w=pop.offsetWidth, h=pop.offsetHeight;
    let left=Math.min(Math.max(12,r.right-w),innerWidth-w-12), top=r.bottom+8; if(top+h>innerHeight-12) top=Math.max(12,r.top-h-8); pop.style.left=left+'px'; pop.style.top=top+'px';
    (pop.querySelector('[aria-checked=true]')||pop.querySelector('button')).focus(); };
  pop.addEventListener('click',e=>{ const b=e.target.closest('[data-t]'); if(!b) return; apply(b.dataset.t); sync(); close(); });
  pop.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.preventDefault(); close(); return; } if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); const all=[...pop.querySelectorAll('[data-t]')]; const i=all.indexOf(document.activeElement); all[(i+(e.key==='ArrowDown'?1:-1)+all.length)%all.length].focus(); } });
  document.addEventListener('click',e=>{ if(!pop.hidden&&!pop.contains(e.target)&&!btns.some(b=>b.contains(e.target))) close(); });
  window.addEventListener('resize',()=>{ if(!pop.hidden) close(); });
  const make=(slot,cls)=>{ const b=document.createElement('button'); b.type='button'; b.className='themebtn'+(cls?' '+cls:''); b.setAttribute('aria-haspopup','dialog'); b.setAttribute('aria-expanded','false'); b.innerHTML='<span class="sw" aria-hidden="true"></span><span class="nm"></span>'; b.addEventListener('click',()=>pop.hidden?open(b):close()); slot.appendChild(b); btns.push(b); };
  const slots=document.querySelectorAll('.theme-slot'); if(slots.length) slots.forEach(s=>make(s)); else { const d=document.createElement('div'); d.className='themefloat'; document.body.appendChild(d); make(d); }
  window.addEventListener('storage',e=>{ if(e.key===KEY){ apply(e.newValue); sync(); } });
  sync();
})();
