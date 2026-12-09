function freeResp(wn,z,x0,v0){
  if(z<1-1e-6){ const wd=wn*Math.sqrt(1-z*z), B=(v0+z*wn*x0)/wd; return t=>Math.exp(-z*wn*t)*(x0*Math.cos(wd*t)+B*Math.sin(wd*t)); }
  if(z<=1+1e-6){ return t=>(x0+(v0+wn*x0)*t)*Math.exp(-wn*t); }
  const q=wn*Math.sqrt(z*z-1), s1=-z*wn+q, s2=-z*wn-q, C1=(v0-s2*x0)/(s1-s2), C2=x0-C1; return t=>C1*Math.exp(s1*t)+C2*Math.exp(s2*t);
}
const ampFactor=(r,z)=>1/Math.sqrt((1-r*r)**2+(2*z*r)**2);
const phaseLag=(r,z)=>Math.atan2(2*z*r,1-r*r);
const TRf=(r,z)=>Math.sqrt(1+(2*z*r)**2)*ampFactor(r,z);

/* ================= montagem de controles ================= */
SIMS.molas=function(el){
  const {controls,views}=scaffold(el,'Associação de molas','MHS');
  const S={t:0};
  const cfg=selectCtl(controls,{label:'Associação',value:'p',options:[['p','Paralelo'],['s','Série']]});
  const k1=slider(controls,{label:'k₁',min:50,max:1000,step:10,value:300,fmt:v=>fmt(v,0)+' N/m'});
  const k2=slider(controls,{label:'k₂',min:50,max:1000,step:10,value:600,fmt:v=>fmt(v,0)+' N/m'});
  const m=slider(controls,{label:'Massa m',min:0.5,max:10,step:0.5,value:2,fmt:v=>fmt(v,1)+' kg'});
  const ro=readouts(controls,[['k','k equivalente'],['f','fn'],['T','Tn']]);
  const c1=canvas(views,'','Molas e massa oscilando');
  return {canvases:[c1],frame(dt,C){
    const par=cfg.v==='p', keq=par?k1.v+k2.v:1/(1/k1.v+1/k2.v), w=Math.sqrt(keq/m.v), f=w/TAU;
    ro.k.textContent=fmt(keq,0)+' N/m'; ro.f.textContent=fmt(f,2)+' Hz'; ro.T.textContent=fmt(1/f,3)+' s';
    if(!reduce) S.t+=dt; const x=Math.cos(w*S.t);
    const {ctx,w:W,h:H}=fit(c1); const cx=W/2, top=24, eq=H*0.66, size=30+10*Math.cbrt(m.v), my=eq+x*H*0.07;
    ground(ctx,cx-90,cx+90,top,C,true);
    const lab=(t,x,y)=>{ ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText(t,x,y); };
    if(par){ drawSpring(ctx,cx-30,top,cx-30,my-size/2,8,10,C.signal); drawSpring(ctx,cx+30,top,cx+30,my-size/2,8,10,C.excite); lab('k₁',cx-62,(top+my)/2); lab('k₂',cx+44,(top+my)/2); block(ctx,cx,my,110,size,C,'m'); }
    else { const mid=top+(my-size/2-top)*k2.v/(k1.v+k2.v); drawSpring(ctx,cx,top,cx,mid,5,10,C.signal); ctx.fillStyle=C.ink; ctx.fillRect(cx-12,mid-2,24,4); drawSpring(ctx,cx,mid,cx,my-size/2,5,10,C.excite); lab('k₁',cx+18,(top+mid)/2); lab('k₂',cx+18,(mid+my)/2-size/4); block(ctx,cx,my,70,size,C,'m'); }
    ctx.fillStyle=C.muted; ctx.textAlign='center'; ctx.fillText('oscilando em fn (tempo real)',cx,H-10);
  }};
};

/* 5 · pêndulo linear x não linear */
SIMS.portico=function(el){
  const {controls,views}=scaffold(el,'Pórtico de um pavimento','MHS');
  const S={t:0};
  const I=slider(controls,{label:'I de cada coluna',min:1,max:30,step:0.5,value:8,fmt:v=>fmt(v,1)+'·10⁻⁶ m⁴'});
  const h=slider(controls,{label:'Altura h',min:2.5,max:6,step:0.1,value:3,fmt:v=>fmt(v,1)+' m'});
  const m=slider(controls,{label:'Massa da laje',min:1000,max:20000,step:500,value:6000,fmt:v=>fmt(v,0)+' kg'});
  const dm=slider(controls,{label:'Massa adicional',min:0,max:10000,step:500,value:0,fmt:v=>fmt(v,0)+' kg'});
  const br=checkbox(controls,{label:'Contraventamento',value:false});
  const kb=slider(controls,{label:'Rigidez do contraventamento',min:0.5,max:10,step:0.5,value:2,fmt:v=>fmt(v,1)+' MN/m'});
  const ro=readouts(controls,[['kc','k colunas'],['k','k total'],['f','fn'],['T','Tn']]);
  const c1=canvas(views,'','Pórtico oscilando');
  return {canvases:[c1],frame(dt,C){
    const E=200e9, kc=2*12*E*I.v*1e-6/h.v**3, k=kc+(br.v?kb.v*1e6:0), M=m.v+dm.v, w=Math.sqrt(k/M), f=w/TAU;
    ro.kc.textContent=fmt(kc/1e6,2)+' MN/m'; ro.k.textContent=fmt(k/1e6,2)+' MN/m'; ro.f.textContent=fmt(f,2)+' Hz'; ro.T.textContent=fmt(1/f,3)+' s';
    if(!reduce) S.t+=dt; const u=Math.sin(w*S.t);
    const {ctx,w:W,h:H}=fit(c1); const base=H-30, span=Math.min(W*0.5,320), hp=Math.min(H-80,(h.v/6)*(H-80)+40), x0=W/2-span/2, x1=W/2+span/2, top=base-hp, d=u*span*0.08;
    ground(ctx,x0-40,x1+40,base,C,false);
    const col=(xb)=>{ ctx.strokeStyle=C.signal; ctx.lineWidth=4; ctx.beginPath(); for(let i=0;i<=20;i++){ const s=i/20, y=base-s*hp, x=xb+d*(3*s*s-2*s*s*s); i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); };
    col(x0); col(x1);
    if(br.v){ ctx.strokeStyle=C.excite; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x0,base); ctx.lineTo(x1+d,top); ctx.moveTo(x1,base); ctx.lineTo(x0+d,top); ctx.stroke(); }
    const th=12+Math.min(20,M/1500); ctx.fillStyle=C.panel; ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.fillRect(x0+d-14,top-th,span+28,th); ctx.strokeRect(x0+d-14,top-th,span+28,th);
    if(dm.v>0){ const bw=20+dm.v/400; block(ctx,W/2+d,top-th-14,bw,24,C,''); }
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='center'; ctx.fillText('deslocamento exagerado · tempo real',W/2,H-8);
  }};
};

/* 7 · amortecido (regimes) */
SIMS.amortecido=function(el){
  const {controls,views}=scaffold(el,'Regimes de amortecimento','MHA');
  const S={t:0};
  const fn=slider(controls,{label:'fn',min:0.3,max:2,step:0.05,value:1,fmt:v=>fmt(v,2)+' Hz'});
  const z=slider(controls,{label:'ζ',min:0,max:3,step:0.01,value:0.15,fmt:v=>fmt(v,2)});
  const ro=readouts(controls,[['wd','ωd'],['s','raízes (1/s)']]);
  const ch=chip(controls);
  const v2=row(views,'views two'); const c2=canvas(v2,'','Raízes no plano complexo'); const c1=canvas(v2,'','Resposta x(t)');
  legend(views,[['--signal','ζ escolhido'],['--muted','ζ = 1 (referência)']]);
  return {canvases:[c1,c2],frame(dt,C){
    const wn=TAU*fn.v, Z=z.v; if(!reduce) S.t+=dt; const Tw=8; if(S.t>Tw) S.t=0;
    let s1,s2,lab;
    if(Z<1){ const wd=wn*Math.sqrt(1-Z*Z); ro.wd.textContent=fmt(wd,2)+' rad/s'; s1=[-Z*wn,wd]; s2=[-Z*wn,-wd]; ro.s.textContent=fmt(-Z*wn,2)+' ± '+fmt(wd,2)+'i'; lab=Z===0?['warn','sem amortecimento']:['info','subamortecido']; }
    else { const q=wn*Math.sqrt(Z*Z-1); s1=[-Z*wn+q,0]; s2=[-Z*wn-q,0]; ro.wd.textContent='não oscila'; ro.s.textContent=fmt(s1[0],2)+' e '+fmt(s2[0],2); lab=Math.abs(Z-1)<0.01?['good','crítico']:['warn','superamortecido']; }
    ch.set(lab[0],lab[1]);
    let {ctx,w:W,h:H}=fit(c1); const ax=axes(ctx,W,H,{x0:0,x1:Tw,y0:-1.1,y1:1.1,xstep:1,ystep:0.5,yl:'x/x₀',xl:'t (s)'},C);
    plotFn(ctx,ax,freeResp(wn,1,1,0),0,Tw,C.muted,1.5,[5,4]);
    if(Z<1&&Z>0){ plotFn(ctx,ax,t=>Math.exp(-Z*wn*t),0,Tw,C.excite,1,[2,3]); plotFn(ctx,ax,t=>-Math.exp(-Z*wn*t),0,Tw,C.excite,1,[2,3]); }
    const f=freeResp(wn,Z,1,0); plotFn(ctx,ax,f,0,Tw,C.signal,2.5,null,800); dot(ctx,ax.X(S.t),ax.Y(f(S.t)),5,C.signal);
    ({ctx,w:W,h:H}=fit(c2)); const R=Math.max(wn*1.3, Z*wn*2.2+1);
    const bx=axes(ctx,W,H,{x0:-R,x1:R*0.3,y0:-wn*1.3,y1:wn*1.3,yl:'Im',xl:'Re',l:40},C);
    ctx.strokeStyle=C.line; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.arc(bx.X(0),bx.Y(0),Math.abs(bx.X(wn)-bx.X(0)),Math.PI/2,1.5*Math.PI); ctx.stroke(); ctx.setLineDash([]);
    [s1,s2].forEach(s=>{ const px=bx.X(s[0]),py=bx.Y(s[1]); ctx.strokeStyle=C.crit; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(px-6,py-6); ctx.lineTo(px+6,py+6); ctx.moveTo(px+6,py-6); ctx.lineTo(px-6,py+6); ctx.stroke(); });
  }};
};

/* 8 · retroanálise */
SIMS.retroanalise=function(el){
  const {controls,views}=scaffold(el,'Retroanálise de um registro','MHA');
  const S={}; let reveal=false;
  function novo(){ S.fn=0.8+Math.random()*1.7; S.z=0.01+Math.random()*0.07; S.A=30+Math.random()*30; S.pts=[]; const wn=TAU*S.fn, f=freeResp(wn,S.z,S.A,0); for(let t=0;t<=8;t+=1/30){ S.pts.push([t,f(t)+(Math.random()-0.5)*1.2]); } reveal=false; ro.real.textContent='?'; }
  const gf=slider(controls,{label:'Seu palpite fn',min:0.5,max:3,step:0.01,value:1.5,fmt:v=>fmt(v,2)+' Hz'});
  const gz=slider(controls,{label:'Seu palpite ζ',min:0,max:0.1,step:0.001,value:0.03,fmt:v=>fmt(v*100,1)+' %'});
  const ro=readouts(controls,[['err','erro RMS'],['real','valores reais']]);
  buttons(controls,[{label:'Revelar',primary:true,on:()=>{reveal=true;}},{label:'Novo registro',on:()=>novo()}]);
  const c1=canvas(views,'','Registro medido e modelo'); legend(views,[['--ink','medição (30 quadros/s)'],['--excite','modelo com seu palpite']]);
  novo();
  return {canvases:[c1],frame(dt,C){
    const f=freeResp(TAU*gf.v,gz.v,S.A,0); let e=0; S.pts.forEach(p=>{ e+=(p[1]-f(p[0]))**2; }); e=Math.sqrt(e/S.pts.length);
    ro.err.textContent=fmt(e,1)+' mm'; if(reveal) ro.real.textContent=fmt(S.fn,2)+' Hz · '+fmt(S.z*100,1)+' %';
    const {ctx,w:W,h:H}=fit(c1); const ym=Math.ceil(S.A/10)*10+10;
    const ax=axes(ctx,W,H,{x0:0,x1:8,y0:-ym,y1:ym,xstep:0.5,ystep:10,yl:'x (mm)',xl:'t (s)'},C);
    ctx.fillStyle=C.ink; S.pts.forEach(p=>{ ctx.fillRect(ax.X(p[0])-1.5,ax.Y(p[1])-1.5,3,3); });
    plotFn(ctx,ax,f,0,8,C.excite,1.8,null,800);
  }};
};

/* 9 · acomodação */
const tsCache={};
function settleNorm(z){ // tempo de acomodação 2% normalizado (ts·ωn), resposta livre a partir do repouso
  const key=z.toFixed(3); if(tsCache[key]!==undefined) return tsCache[key];
  const f=freeResp(1,z,1,0); let last=0; const tmax=Math.max(60,12/Math.max(z,0.02)*(z>1?2*z*z:1)); const dtt=tmax/20000;
  for(let t=0;t<=tmax;t+=dtt){ if(Math.abs(f(t))>0.02) last=t; }
  return tsCache[key]=last;
}
SIMS.acomodacao=function(el){
  const {controls,views}=scaffold(el,'Ultrapassagem e tempo de acomodação','MHA');
  const fn=slider(controls,{label:'fn',min:0.2,max:2,step:0.05,value:0.5,fmt:v=>fmt(v,2)+' Hz'});
  const z=slider(controls,{label:'ζ',min:0.05,max:3,step:0.01,value:0.3,fmt:v=>fmt(v,2)});
  const ro=readouts(controls,[['mp','ultrapassagem'],['ts','ts medido (2%)'],['ta','4/ζωn']]);
  const c1=canvas(views,'','Retorno ao equilíbrio'); const c2=canvas(views,'short','Tempo de acomodação em função de ζ');
  let curve=null;
  return {canvases:[c1,c2],frame(dt,C){
    const wn=TAU*fn.v, Z=z.v, f=freeResp(wn,Z,1,0), tsN=settleNorm(Z), ts=tsN/wn;
    const mp=Z<1?Math.exp(-Math.PI*Z/Math.sqrt(1-Z*Z)):0;
    ro.mp.textContent=fmt(mp*100,1)+' %'; ro.ts.textContent=fmt(ts,2)+' s'; ro.ta.textContent=Z<1?fmt(4/(Z*wn),2)+' s':'não se aplica';
    const Tw=Math.max(ts*1.3,4/wn*2);
    let {ctx,w:W,h:H}=fit(c1); const ax=axes(ctx,W,H,{x0:0,x1:Tw,y0:-1,y1:1.1,ystep:0.25,yl:'x/x₀',xl:'t (s)'},C);
    ctx.fillStyle=C.signalSoft; ctx.fillRect(ax.L,ax.Y(0.02),ax.W,ax.Y(-0.02)-ax.Y(0.02));
    plotFn(ctx,ax,f,0,Tw,C.signal,2.5,null,800); vline(ctx,ax,ts,C.crit,[5,4],'ts');
    if(!curve){ curve=[]; for(let zz=0.05;zz<=3.0001;zz+=0.01) curve.push([zz,settleNorm(+zz.toFixed(2))]); }
    ({ctx,w:W,h:H}=fit(c2)); const ax2=axes(ctx,W,H,{x0:0,x1:3,y0:0,y1:20,xstep:0.5,ystep:5,yl:'ts·ωn',xl:'ζ'},C);
    ax2.clip(); plotPts(ctx,ax2,curve,C.excite,2); ax2.unclip(); dot(ctx,ax2.X(Z),ax2.Y(Math.min(tsN,20)),5,C.crit);
  }};
};

/* 10 · batimento */
SIMS.batimento=function(el){
  const {controls,views}=scaffold(el,'Batimento e ressonância sem amortecimento','MHF');
  const S={t:0};
  const fn=slider(controls,{label:'fn',min:0.5,max:2,step:0.05,value:1,fmt:v=>fmt(v,2)+' Hz',on:()=>S.t=0});
  const r=slider(controls,{label:'r = f / fn',min:0.5,max:1.5,step:0.01,value:0.9,fmt:v=>fmt(v,2),on:()=>S.t=0});
  const ro=readouts(controls,[['fb','batimento'],['Tb','período do envelope'],['mx','pico x/Xst']]);
  const c1=canvas(views,'','Resposta a partir do repouso'); legend(views,[['--signal','x(t)/Xst'],['--excite','envelope']]);
  return {canvases:[c1],frame(dt,C){
    const wn=TAU*fn.v, w=r.v*wn, R=r.v; if(!reduce) S.t+=dt; const Tw=20; if(S.t>Tw) S.t=0;
    let f,env,peak;
    if(Math.abs(1-R)<1e-3){ f=t=>0.5*wn*t*Math.sin(wn*t); env=t=>0.5*wn*t; peak=0.5*wn*Tw; ro.fb.textContent='—'; ro.Tb.textContent='cresce sem limite'; }
    else { const a=1/(1-R*R); f=t=>a*(Math.cos(w*t)-Math.cos(wn*t)); env=t=>Math.abs(2*a*Math.sin((wn-w)*t/2)); peak=Math.abs(2*a); ro.fb.textContent=fmt(Math.abs(wn-w)/TAU,3)+' Hz'; ro.Tb.textContent=fmt(TAU/Math.abs(wn-w),2)+' s'; }
    ro.mx.textContent=fmt(peak,1);
    const {ctx,w:W,h:H}=fit(c1); const ym=Math.min(Math.max(peak*1.15,2),80);
    const ax=axes(ctx,W,H,{x0:0,x1:Tw,y0:-ym,y1:ym,xstep:2,yl:'x/Xst',xl:'t (s)'},C);
    ax.clip(); plotFn(ctx,ax,env,0,Tw,C.excite,1.2,[4,3]); plotFn(ctx,ax,t=>-env(t),0,Tw,C.excite,1.2,[4,3]); plotFn(ctx,ax,f,0,Tw,C.signal,1.6,null,1500); ax.unclip();
    vline(ctx,ax,S.t,C.muted,[2,3]);
  }};
};

/* 11 · resposta em frequência */
SIMS.respfreq=function(el){
  const {controls,views}=scaffold(el,'Resposta em frequência','MHF');
  const z=slider(controls,{label:'ζ',min:0.01,max:1,step:0.01,value:0.1,fmt:v=>fmt(v,2)});
  const r=slider(controls,{label:'r = ω / ωn',min:0,max:3,step:0.01,value:1,fmt:v=>fmt(v,2)});
  const ro=readouts(controls,[['a','X/Xst'],['p','fase φ'],['pk','pico'],['q','Q ≈ 1/2ζ']]);
  const c1=canvas(views,'','Amplitude em função de r'); const c2=canvas(views,'short','Fase em função de r');
  legend(views,[['--signal','ζ escolhido'],['--line','ζ = 0,05 · 0,1 · 0,2 · 0,5 · 1']]);
  return {canvases:[c1,c2],frame(dt,C){
    const Z=z.v, R=r.v, a=ampFactor(R,Z), p=phaseLag(R,Z)*180/Math.PI;
    ro.a.textContent=fmt(a,2); ro.p.textContent=fmt(p,1)+'°'; ro.pk.textContent=Z<0.707?fmt(1/(2*Z*Math.sqrt(1-Z*Z)),2)+' em r = '+fmt(Math.sqrt(1-2*Z*Z),3):'sem pico'; ro.q.textContent=fmt(1/(2*Z),1);
    let {ctx,w:W,h:H}=fit(c1); const ym=Math.min(Math.max(1/(2*Z)*1.15,3),30);
    const ax=axes(ctx,W,H,{x0:0,x1:3,y0:0,y1:ym,xstep:0.5,yl:'X/Xst',xl:'r'},C);
    ax.clip(); [0.05,0.1,0.2,0.5,1].forEach(zz=>plotFn(ctx,ax,x=>ampFactor(x,zz),0,3,C.line,1.2)); plotFn(ctx,ax,x=>ampFactor(x,Z),0,3,C.signal,2.6,null,600); ax.unclip();
    dot(ctx,ax.X(R),ax.Y(Math.min(a,ym)),6,C.crit);
    ({ctx,w:W,h:H}=fit(c2)); const ax2=axes(ctx,W,H,{x0:0,x1:3,y0:0,y1:180,xstep:0.5,ystep:45,yl:'φ (°)',xl:'r'},C);
    plotFn(ctx,ax2,x=>phaseLag(x,Z)*180/Math.PI,0,3,C.signal,2.2,null,600); vline(ctx,ax2,1,C.muted,[3,3]); dot(ctx,ax2.X(R),ax2.Y(p),5,C.crit);
  }};
};

/* 12 · máquina sobre apoio elástico (partida, faixa, transmissibilidade) */
SIMS.maquina=function(el){
  const {controls,views}=scaffold(el,'Máquina sobre apoio elástico','MHF');
  const S={t:0,x:0,v:0,ph:0,hist:[],ymax:1.5,sweep:false};
  const reset=()=>{S.t=0;S.x=0;S.v=0;S.ph=0;S.hist=[];S.ymax=1.5;};
  const m=slider(controls,{label:'Massa',min:200,max:3000,step:50,value:1000,fmt:v=>fmt(v,0)+' kg',on:reset});
  const k=slider(controls,{label:'Rigidez k',min:50,max:1500,step:10,value:300,fmt:v=>fmt(v,0)+' kN/m',on:reset});
  const z=slider(controls,{label:'ζ',min:1,max:30,step:0.5,value:5,fmt:v=>fmt(v,1)+' %',on:reset});
  const f=slider(controls,{label:'Frequência da excitação',min:0.5,max:12,step:0.05,value:1.5,fmt:v=>fmt(v,2)+' Hz',on:()=>{stop();}});
  const band=selectCtl(controls,{label:'Faixa a evitar (ilustrativa)',value:'1.5',options:[['1.2','fn/1,2 a 1,2·fn'],['1.5','fn/1,5 a 1,5·fn'],['2','fn/2 a 2·fn']]});
  const btn=buttons(controls,[{label:'Simular partida (0,5 → 8 Hz)',primary:true,on:()=>{ if(S.sweep){stop();return;} f.v=0.5; reset(); S.sweep=true; btn[0].el.textContent='Parar partida'; }},{label:'Reiniciar',on:()=>{stop();reset();}}]);
  function stop(){ S.sweep=false; btn[0].el.textContent='Simular partida (0,5 → 8 Hz)'; }
  const ro=readouts(views,[['fn','fn'],['rpm','rotação'],['r','r = f/fn'],['a','amplificação'],['tr','TR']]);
  const ch=chip(views);
  const c1=canvas(views,'','Amplificação e transmissibilidade'); legend(views,[['--signal','X/Xst'],['--violet','TR'],['--excite-soft','faixa a evitar']]);
  const c2=canvas(views,'short','Resposta no tempo');
  return {canvases:[c1,c2],frame(dt,C){
    const M=m.v, K=k.v*1000, Z=z.v/100, wn=Math.sqrt(K/M), fn=wn/TAU;
    if(S.sweep){ let ff=f.v+dt*0.5; if(ff>=8){ff=8; stop();} f.v=ff; }
    const R=f.v/fn, a=ampFactor(R,Z), b=+band.v;
    ro.fn.textContent=fmt(fn,2)+' Hz'; ro.rpm.textContent=fmt(f.v*60,0)+' rpm'; ro.r.textContent=fmt(R,2); ro.a.textContent=fmt(a,2)+'×'; ro.tr.textContent=fmt(TRf(R,Z),2);
    if(Math.abs(R-1)<0.06) ch.set('crit','Ressonância'); else if(f.v>fn/b&&f.v<fn*b) ch.set('warn','Dentro da faixa a evitar'); else ch.set('good','Fora da faixa');
    if(!reduce){ const c=2*Z*Math.sqrt(K*M), Om=TAU*f.v, n=Math.max(1,Math.ceil(dt/0.0007)), h=dt/n; const st=[S.x,S.v,S.ph];
      for(let i=0;i<n;i++) rk4(st,(t,s)=>[s[1],(K*Math.sin(s[2])-c*s[1]-K*s[0])/M,Om],0,h);
      S.x=st[0]; S.v=st[1]; S.ph=st[2]; S.t+=dt; S.hist.push([S.t,S.x]); while(S.hist.length&&S.hist[0][0]<S.t-6) S.hist.shift(); }
    let {ctx,w:W,h:H}=fit(c1); const fmax=12, ym=Math.max(3,Math.min(1/(2*Z),40)*1.12);
    const ax=axes(ctx,W,H,{x0:0,x1:fmax,y0:0,y1:ym,xstep:2,yl:'fator',xl:'frequência (Hz)'},C);
    ctx.fillStyle=C.exciteSoft; const b0=fn/b, b1=Math.min(fmax,fn*b); if(b1>b0) ctx.fillRect(ax.X(b0),ax.T,ax.X(b1)-ax.X(b0),ax.H);
    ax.clip(); plotFn(ctx,ax,x=>ampFactor(x/fn,Z),0,fmax,C.signal,2.5,null,500); plotFn(ctx,ax,x=>TRf(x/fn,Z),0,fmax,C.violet,1.8,[6,4],500); ax.unclip();
    vline(ctx,ax,fn,C.ink,[5,4],'fn'); dot(ctx,ax.X(f.v),ax.Y(Math.min(a,ym)),6,C.crit);
    ({ctx,w:W,h:H}=fit(c2)); let mx=0; S.hist.forEach(p=>mx=Math.max(mx,Math.abs(p[1]))); const tgt=Math.max(1.5,mx*1.15); S.ymax+=(tgt-S.ymax)*0.05; if(tgt>S.ymax) S.ymax=tgt;
    const t0=Math.max(0,S.t-6); const ax2=axes(ctx,W,H,{x0:t0,x1:t0+6,y0:-S.ymax,y1:S.ymax,xstep:1,yl:'x/Xst',xl:'t (s)'},C);
    ax2.clip(); plotPts(ctx,ax2,S.hist,C.signal,1.8); ax2.unclip();
  }};
};

/* 13 · desbalanceamento */
SIMS.desbalanceamento=function(el){
  const {controls,views}=scaffold(el,'Rotor desbalanceado e balanceamento','MHF');
  const S={ang:0};
  const rpm=slider(controls,{label:'Rotação',min:0,max:3000,step:10,value:1500,fmt:v=>fmt(v,0)+' rpm'});
  const M=slider(controls,{label:'Massa da máquina M',min:50,max:1000,step:10,value:250,fmt:v=>fmt(v,0)+' kg'});
  const k=slider(controls,{label:'Rigidez do apoio',min:0.1,max:5,step:0.05,value:1,fmt:v=>fmt(v,2)+' MN/m'});
  const z=slider(controls,{label:'ζ',min:1,max:30,step:0.5,value:5,fmt:v=>fmt(v,1)+' %'});
  const u=slider(controls,{label:'Desbalanceamento m₀e',min:1,max:50,step:1,value:20,fmt:v=>fmt(v,0)+' g·m'});
  const pc=slider(controls,{label:'Correção: m_c·e_c',min:0,max:150,step:1,value:0,fmt:v=>v+' % de m₀e'});
  const ac=slider(controls,{label:'Correção: ângulo',min:0,max:355,step:5,value:180,fmt:v=>v+'°'});
  const v2=row(views,'views two'); const c1=canvas(v2,'','Rotor visto de frente'); const c2=canvas(v2,'','MX/m₀e em função da rotação');
  legend(views,[['--crit','massa original'],['--good','correção'],['--violet','resultante']]);
  const ro=readouts(views,[['fn','fn'],['r','r'],['res','desbal. residual'],['F','força'],['X','amplitude X']]);
  return {canvases:[c1,c2],frame(dt,C){
    const wn=Math.sqrt(k.v*1e6/M.v), fn=wn/TAU, w=rpm.v*TAU/60, R=w/wn, Z=z.v/100;
    const th=ac.v*Math.PI/180, p=pc.v/100, rx=1+p*Math.cos(th), ry=p*Math.sin(th), res=Math.hypot(rx,ry), ue=u.v/1000*res;
    const X=ue/M.v*R*R*ampFactor(R,Z);
    ro.fn.textContent=fmt(fn*60,0)+' rpm'; ro.r.textContent=fmt(R,2); ro.res.textContent=fmt(res*100,0)+' %'; ro.F.textContent=fmt(ue*w*w,0)+' N'; ro.X.textContent=fmt(X*1000,3)+' mm';
    if(!reduce) S.ang+=dt*Math.min(w,TAU*1.2)*0.5;
    let {ctx,w:W,h:H}=fit(c1); const cx=W/2, cy=H/2, Rr=Math.min(W,H)*0.34;
    const off=Math.max(-12,Math.min(12,X*1000*6))*Math.sin(S.ang);
    ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.fillStyle=C.panel; ctx.beginPath(); ctx.arc(cx,cy+off,Rr,0,TAU); ctx.fill(); ctx.stroke(); dot(ctx,cx,cy+off,4,C.ink);
    const put=(ang,rad,col,sz)=>{ dot(ctx,cx+rad*Math.cos(ang),cy+off-rad*Math.sin(ang),sz,col); };
    put(S.ang,Rr*0.8,C.crit,7+u.v/10); if(p>0) put(S.ang+th,Rr*0.8,C.good,5+p*6);
    const ra=Math.atan2(ry,rx)+S.ang; ctx.strokeStyle=C.violet; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx,cy+off); ctx.lineTo(cx+Rr*0.8*res*Math.cos(ra)/Math.max(1,res),cy+off-Rr*0.8*res*Math.sin(ra)/Math.max(1,res)); ctx.stroke();
    ({ctx,w:W,h:H}=fit(c2)); const rpmMax=3000, ym=Math.max(2,Math.min(1/(2*Z),20)*1.1);
    const ax=axes(ctx,W,H,{x0:0,x1:rpmMax,y0:0,y1:ym,xstep:500,yl:'MX/m₀e',xl:'rpm'},C);
    ax.clip(); plotFn(ctx,ax,n=>{const rr=(n*TAU/60)/wn; return rr*rr*ampFactor(rr,Z);},0,rpmMax,C.signal,2.4,null,500); ax.unclip();
    vline(ctx,ax,fn*60,C.ink,[5,4],'fn'); dot(ctx,ax.X(rpm.v),ax.Y(Math.min(R*R*ampFactor(R,Z),ym)),6,C.crit);
  }};
};

/* 14 · impulso */
SIMS.impulso=function(el){
  const {controls,views}=scaffold(el,'Pulso curto x impulso ideal','MHF');
  const m=slider(controls,{label:'Massa m',min:1,max:50,step:1,value:10,fmt:v=>fmt(v,0)+' kg'});
  const k=slider(controls,{label:'Rigidez k',min:500,max:20000,step:100,value:4000,fmt:v=>fmt(v,0)+' N/m'});
  const z=slider(controls,{label:'ζ',min:0,max:20,step:0.5,value:5,fmt:v=>fmt(v,1)+' %'});
  const I=slider(controls,{label:'Impulso I',min:0.5,max:20,step:0.5,value:5,fmt:v=>fmt(v,1)+' N·s'});
  const td=slider(controls,{label:'Duração do pulso',min:0.002,max:0.6,step:0.002,value:0.02,fmt:v=>fmt(v*1000,0)+' ms'});
  const ro=readouts(controls,[['Tn','Tn'],['rt','td / Tn'],['pk','pico (pulso)'],['pi','pico (ideal)']]);
  const c1=canvas(views,'','Resposta ao pulso e ao impulso ideal'); legend(views,[['--signal','pulso retangular de mesma área'],['--excite','impulso ideal'],['--crit','força aplicada (escala livre)']]);
  let key='', cache=null;
  return {canvases:[c1],frame(dt,C){
    const wn=Math.sqrt(k.v/m.v), Tn=TAU/wn, Z=z.v/100, wd=wn*Math.sqrt(1-Z*Z), F=I.v/td.v, Tw=Math.max(3*Tn,td.v*1.5);
    const kk=[m.v,k.v,z.v,I.v,td.v].join();
    if(kk!==key){ key=kk; const pts=[]; const st=[0,0]; const n=3000, h=Tw/n, h1=Math.min(h,td.v/60); let pk=0, t=0; const c=2*Z*Math.sqrt(k.v*m.v);
      const der=(tt,s)=>[s[1],((tt<td.v?F:0)-c*s[1]-k.v*s[0])/m.v];
      while(t<td.v-1e-12){ const hh=Math.min(h1,td.v-t); pts.push([t,st[0]]); rk4(st,der,t,hh); t+=hh; pk=Math.max(pk,Math.abs(st[0])); }
      while(t<=Tw){ pts.push([t,st[0]]); pk=Math.max(pk,Math.abs(st[0])); rk4(st,der,t,h); t+=h; }
      const ideal=t=>I.v/(m.v*wd)*Math.exp(-Z*wn*t)*Math.sin(wd*t); let pi=0; for(let i=0;i<=n;i++) pi=Math.max(pi,Math.abs(ideal(i*h)));
      cache={pts,pk,pi,ideal}; }
    ro.Tn.textContent=fmt(Tn,3)+' s'; ro.rt.textContent=fmt(td.v/Tn,3); ro.pk.textContent=fmt(cache.pk*1000,1)+' mm'; ro.pi.textContent=fmt(cache.pi*1000,1)+' mm';
    const {ctx,w:W,h:H}=fit(c1); const ym=Math.max(cache.pk,cache.pi)*1000*1.2;
    const ax=axes(ctx,W,H,{x0:0,x1:Tw,y0:-ym,y1:ym,yl:'x (mm)',xl:'t (s)'},C);
    ctx.fillStyle=C.crit; ctx.globalAlpha=0.18; ctx.fillRect(ax.X(0),ax.Y(ym*0.9),ax.X(td.v)-ax.X(0),ax.Y(0)-ax.Y(ym*0.9)); ctx.globalAlpha=1;
    plotFn(ctx,ax,t=>cache.ideal(t)*1000,0,Tw,C.excite,1.8,[5,3],800); plotPts(ctx,ax,cache.pts.map(p=>[p[0],p[1]*1000]),C.signal,2.4);
  }};
};

/* 15 · corda */
SIMS.corda=function(el){
  const {controls,views}=scaffold(el,'Ondas estacionárias numa corda','Ondas');
  const S={t:0};
  const L=slider(controls,{label:'Comprimento L',min:0.3,max:2,step:0.05,value:1.2,fmt:v=>fmt(v,2)+' m'});
  const T=slider(controls,{label:'Tração T',min:0.2,max:100,step:0.1,value:0.98,fmt:v=>fmt(v,2)+' N'});
  const mu=slider(controls,{label:'Densidade linear μ',min:0.2,max:10,step:0.1,value:1.5,fmt:v=>fmt(v,1)+' g/m'});
  const n=slider(controls,{label:'Modo n',min:1,max:8,step:1,value:1,fmt:v=>String(v)});
  const comp=checkbox(controls,{label:'Mostrar as duas ondas viajantes',value:false});
  const ro=readouts(controls,[['v','velocidade v'],['lam','λn'],['f','fn']]);
  const c1=canvas(views,'','Corda vibrando'); legend(views,[['--signal','corda (soma)'],['--excite','onda para a direita'],['--violet','onda para a esquerda']]);
  return {canvases:[c1],frame(dt,C){
    const v=Math.sqrt(T.v/(mu.v/1000)), lam=2*L.v/n.v, f=n.v*v/(2*L.v);
    ro.v.textContent=fmt(v,1)+' m/s'; ro.lam.textContent=fmt(lam,3)+' m'; ro.f.textContent=fmt(f,1)+' Hz';
    if(!reduce) S.t+=dt; const wv=TAU*0.5; // animação em câmera lenta
    const {ctx,w:W,h:H}=fit(c1); const x0=30,x1=W-30, yc=H/2-8, A=H*0.18, kx=n.v*Math.PI;
    ctx.fillStyle=C.ink; ctx.fillRect(x0-6,yc-30,6,60); ctx.fillRect(x1,yc-30,6,60);
    const draw=(fy,col,wid,dash)=>{ ctx.strokeStyle=col; ctx.lineWidth=wid; ctx.setLineDash(dash||[]); ctx.beginPath(); for(let i=0;i<=300;i++){ const s=i/300, x=x0+s*(x1-x0), y=yc-fy(s); i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); ctx.setLineDash([]); };
    const ph=wv*S.t;
    if(comp.v){ draw(s=>A/2*Math.sin(kx*s-ph),C.excite,1.5,[5,3]); draw(s=>A/2*Math.sin(kx*s+ph),C.violet,1.5,[5,3]); }
    draw(s=>A*Math.sin(kx*s)*Math.cos(ph),C.signal,3);
    for(let i=0;i<=n.v;i++){ dot(ctx,x0+i/n.v*(x1-x0),yc,4,C.crit); }
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='center'; ctx.fillText('nós em vermelho · animação em câmera lenta',W/2,H-10);
  }};
};

/* ================= figuras estáticas ================= */
