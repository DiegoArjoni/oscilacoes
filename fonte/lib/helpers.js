const $=id=>document.getElementById(id);
const _probe=document.createElement('i'); _probe.style.display='none'; document.body.appendChild(_probe);
const css=(n,el)=>{ if(_probe.parentNode!==(el||document.body)) (el||document.body).appendChild(_probe); _probe.style.color='var('+n+')'; return getComputedStyle(_probe).color; };
const fmt=(v,d)=>Number.isFinite(v)?v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}):'—';
const TAU=2*Math.PI;
const reduce=false; // simuladores sempre animam (têm botão Pausar), mesmo com 'reduzir animações' ligado no sistema
const MONO='12px "IBM Plex Mono", monospace';
function fit(c){ const r=c.getBoundingClientRect(); const d=window.devicePixelRatio||1; const w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d)); if(c.width!==w||c.height!==h){c.width=w;c.height=h;} const ctx=c.getContext('2d'); ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,r.width,r.height); return {ctx,w:r.width,h:r.height}; }
function palette(el){ return {ink:css('--ink',el),muted:css('--muted',el),line:css('--line',el),grid:css('--grid',el),signal:css('--signal',el),excite:css('--excite',el),crit:css('--crit',el),exciteSoft:css('--excite-soft',el),signalSoft:css('--signal-soft',el),panel:css('--panel',el),paper:css('--paper',el),good:css('--good',el),violet:css('--violet',el)}; }
function visible(c){ const r=c.getBoundingClientRect(); return r.width>0 && r.bottom>0 && r.top<window.innerHeight; }
function niceStep(span,n){ const raw=span/(n||5); const p=Math.pow(10,Math.floor(Math.log10(raw))); const m=raw/p; return (m<1.5?1:m<3?2:m<7?5:10)*p; }
function tickLabel(v,step){ if(Math.abs(v)<step*1e-6) v=0; const d=step>=1?0:Math.min(3,Math.ceil(-Math.log10(step)+0.001)); return fmt(v,d); }
/* eixos: o = {x0,x1,y0,y1,xl,yl,l,r,t,b} */
function axes(ctx,w,h,o,C){
  const L=o.l??48,R=o.r??20,T=o.t??14,B=o.b??30; const W=w-L-R,H=h-T-B;
  const X=x=>L+(x-o.x0)/(o.x1-o.x0)*W, Y=y=>T+H-(y-o.y0)/(o.y1-o.y0)*H;
  ctx.font=MONO; ctx.lineWidth=1; ctx.strokeStyle=C.line; ctx.fillStyle=C.muted;
  const xs=o.xstep||niceStep(o.x1-o.x0,6), ys=o.ystep||niceStep(o.y1-o.y0,5);
  ctx.textAlign='center';
  for(let x=Math.ceil(o.x0/xs-1e-9)*xs; x<=o.x1+1e-9; x+=xs){ ctx.beginPath(); ctx.moveTo(X(x),T); ctx.lineTo(X(x),T+H); ctx.stroke(); ctx.fillText(tickLabel(x,xs),X(x),T+H+14); }
  ctx.textAlign='right';
  for(let y=Math.ceil(o.y0/ys-1e-9)*ys; y<=o.y1+1e-9; y+=ys){ ctx.beginPath(); ctx.moveTo(L,Y(y)); ctx.lineTo(L+W,Y(y)); ctx.stroke(); ctx.fillText(tickLabel(y,ys),L-6,Y(y)+4); }
  if(o.y0<0&&o.y1>0){ ctx.strokeStyle=C.muted; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(L+W,Y(0)); ctx.stroke(); }
  if(o.xl){ ctx.textAlign='right'; ctx.fillStyle=C.muted; ctx.fillText(o.xl,L+W,h-2); }
  if(o.yl){ ctx.textAlign='left'; ctx.fillStyle=C.muted; ctx.fillText(o.yl,L+4,T+11); }
  return {X,Y,L,T,W,H,clip(){ctx.save(); ctx.beginPath(); ctx.rect(L,T,W,H); ctx.clip();},unclip(){ctx.restore();}};
}
function plotFn(ctx,ax,f,x0,x1,color,width,dash,n){ n=n||400; ctx.strokeStyle=color; ctx.lineWidth=width||2; ctx.setLineDash(dash||[]); ctx.beginPath(); let st=false; for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, y=f(x); if(!Number.isFinite(y)){st=false;continue;} const px=ax.X(x),py=ax.Y(y); st?ctx.lineTo(px,py):(ctx.moveTo(px,py),st=true);} ctx.stroke(); ctx.setLineDash([]); }
function plotPts(ctx,ax,pts,color,width){ ctx.strokeStyle=color; ctx.lineWidth=width||2; ctx.beginPath(); pts.forEach((p,i)=>{ i?ctx.lineTo(ax.X(p[0]),ax.Y(p[1])):ctx.moveTo(ax.X(p[0]),ax.Y(p[1])); }); ctx.stroke(); }
function dot(ctx,x,y,r,color){ ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill(); }
function vline(ctx,ax,x,color,dash,label){ ctx.strokeStyle=color; ctx.setLineDash(dash||[5,4]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(ax.X(x),ax.T); ctx.lineTo(ax.X(x),ax.T+ax.H); ctx.stroke(); ctx.setLineDash([]); if(label){ ctx.fillStyle=color; ctx.textAlign='center'; ctx.font=MONO; ctx.fillText(label,ax.X(x),ax.T+11);} }
function drawSpring(ctx,x0,y0,x1,y1,coils,width,color){ const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy); if(L<1) return; const ux=dx/L,uy=dy/L,nx=-uy,ny=ux; const lead=Math.min(10,L*0.15); ctx.strokeStyle=color; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+ux*lead,y0+uy*lead); const n=coils*2; for(let i=1;i<=n;i++){ const s=lead+(L-2*lead)*(i-0.5)/n, side=(i%2?1:-1)*width; ctx.lineTo(x0+ux*s+nx*side,y0+uy*s+ny*side);} ctx.lineTo(x1-ux*lead,y1-uy*lead); ctx.lineTo(x1,y1); ctx.stroke(); }
function drawDamper(ctx,x,y0,y1,color){ const m=(y0+y1)/2; ctx.strokeStyle=color; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,m-6); ctx.moveTo(x-10,m-6); ctx.lineTo(x+10,m-6); ctx.moveTo(x-13,m-14); ctx.lineTo(x-13,m+8); ctx.lineTo(x+13,m+8); ctx.lineTo(x+13,m-14); ctx.moveTo(x,m+8); ctx.lineTo(x,y1); ctx.stroke(); }
function ground(ctx,x0,x1,y,C,up){ ctx.strokeStyle=C.ink; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x1,y); ctx.stroke(); ctx.strokeStyle=C.muted; ctx.lineWidth=1; for(let x=x0+4;x<x1;x+=10){ ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-7,y+(up?-7:7)); ctx.stroke(); } }
function block(ctx,cx,cy,w,h,C,label){ ctx.fillStyle=C.panel; ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.fillRect(cx-w/2,cy-h/2,w,h); ctx.strokeRect(cx-w/2,cy-h/2,w,h); if(label){ ctx.fillStyle=C.ink; ctx.font=MONO; ctx.textAlign='center'; ctx.fillText(label,cx,cy+4);} }
function rk4(state,deriv,t,dt){ const n=state.length,k1=deriv(t,state),s2=new Array(n),s3=new Array(n),s4=new Array(n); for(let i=0;i<n;i++) s2[i]=state[i]+k1[i]*dt/2; const k2=deriv(t+dt/2,s2); for(let i=0;i<n;i++) s3[i]=state[i]+k2[i]*dt/2; const k3=deriv(t+dt/2,s3); for(let i=0;i<n;i++) s4[i]=state[i]+k3[i]*dt; const k4=deriv(t+dt,s4); for(let i=0;i<n;i++) state[i]+=dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]); return state; }
// resposta livre com x0, v0 para qualquer ζ
function scaffold(el,title,tag){
  el.innerHTML='';
  const head=document.createElement('div'); head.className='simtitle'; head.innerHTML='<b>'+title+'</b><span>Simulador'+(tag?' · '+tag:'')+'</span>'; el.appendChild(head);
  const controls=document.createElement('div'); controls.className='controls'; el.appendChild(controls);
  const views=document.createElement('div'); views.className='views'; el.appendChild(views);
  return {controls,views};
}
let uid=0;
function slider(parent,o){ const id='c'+(++uid); const d=document.createElement('div'); d.className='ctl'; d.innerHTML='<label for="'+id+'">'+o.label+' <output></output></label><input type="range" id="'+id+'" min="'+o.min+'" max="'+o.max+'" step="'+o.step+'" value="'+o.value+'">'; parent.appendChild(d); const inp=d.querySelector('input'), out=d.querySelector('output'); const upd=()=>{ out.textContent=o.fmt?o.fmt(+inp.value):inp.value; }; inp.addEventListener('input',()=>{upd(); o.on&&o.on();}); upd(); return {get v(){return +inp.value;}, set v(x){inp.value=x; upd();}, inp, upd}; }
function checkbox(parent,o){ const id='c'+(++uid); const d=document.createElement('div'); d.className='ctl check'; d.innerHTML='<label for="'+id+'"><input type="checkbox" id="'+id+'"'+(o.value?' checked':'')+'> '+o.label+'</label>'; parent.appendChild(d); const inp=d.querySelector('input'); inp.addEventListener('change',()=>o.on&&o.on()); return {get v(){return inp.checked;}, inp}; }
function selectCtl(parent,o){ const id='c'+(++uid); const d=document.createElement('div'); d.className='ctl'; d.innerHTML='<label for="'+id+'">'+o.label+'</label><select id="'+id+'">'+o.options.map(([v,t])=>'<option value="'+v+'"'+(v==o.value?' selected':'')+'>'+t+'</option>').join('')+'</select>'; parent.appendChild(d); const s=d.querySelector('select'); s.addEventListener('change',()=>o.on&&o.on()); return {get v(){return s.value;}, s}; }
function buttons(parent,list){ const d=document.createElement('div'); d.className='btnrow'; list.forEach(b=>{ const e=document.createElement('button'); e.textContent=b.label; if(b.primary) e.className='primary'; e.addEventListener('click',()=>b.on(e)); d.appendChild(e); b.el=e; }); parent.appendChild(d); return list; }
function readouts(parent,keys){ const d=document.createElement('div'); d.className='readouts'; const map={}; keys.forEach(([k,label])=>{ const r=document.createElement('div'); r.className='ro'; r.innerHTML='<small>'+label+'</small><b>—</b>'; d.appendChild(r); map[k]=r.querySelector('b'); }); parent.appendChild(d); return map; }
function canvas(parent,cls,aria){ const c=document.createElement('canvas'); if(cls) c.className=cls; if(aria) c.setAttribute('aria-label',aria); parent.appendChild(c); return c; }
function row(parent,cls){ const d=document.createElement('div'); d.className=cls; parent.appendChild(d); return d; }
function legend(parent,items){ const d=document.createElement('div'); d.className='legend'; d.innerHTML=items.map(([c,t])=>'<span><i style="background:var('+c+')"></i>'+t+'</span>').join(''); parent.appendChild(d); return d; }
function chip(parent){ const s=document.createElement('span'); s.className='chip info'; parent.appendChild(s); return {set(cls,txt){ s.className='chip '+cls; s.textContent=txt; }}; }
