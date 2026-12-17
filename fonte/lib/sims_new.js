/* ===== v2: simuladores de dois graus de liberdade ===== */
/* complexos mínimos */
const Cx=(re,im)=>({re,im:im||0});
const cadd=(a,b)=>Cx(a.re+b.re,a.im+b.im), csub=(a,b)=>Cx(a.re-b.re,a.im-b.im);
const cmul=(a,b)=>Cx(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
const cdiv=(a,b)=>{const d=b.re*b.re+b.im*b.im; return Cx((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d);};
const cabs=a=>Math.hypot(a.re,a.im);
/* resolve [[a,b],[c,d]]·[x,y] = [e,f] */
function solve2(a,b,c,d,e,f){ const det=csub(cmul(a,d),cmul(b,c)); return [cdiv(csub(cmul(e,d),cmul(b,f)),det), cdiv(csub(cmul(a,f),cmul(e,c)),det)]; }

/* prédio de dois pavimentos (shear building) com excitação pela base */
function shear2(m1,m2,k1,k2,c1,c2,w){
  // [k1+k2-w²m1+iw(c1+c2), -(k2+iwc2); -(k2+iwc2), k2-w²m2+iwc2] X = [k1+iwc1; 0] Xb
  const A=Cx(k1+k2-w*w*m1,w*(c1+c2)), B=Cx(-k2,-w*c2), D=Cx(k2-w*w*m2,w*c2), E=Cx(k1,w*c1);
  return solve2(A,B,B,D,E,Cx(0));
}
function modes2(m1,m2,k1,k2){ // autovalores de M⁻¹K
  const a=(k1+k2)/m1, b=k2/m1, c=k2/m2, d=k2/m2; const tr=a+d, det=a*d-b*c; const s=Math.sqrt(Math.max(0,tr*tr/4-det));
  const l1=tr/2-s, l2=tr/2+s; return [Math.sqrt(l1),Math.sqrt(l2),(a-l1)/b,(a-l2)/b]; // ω1, ω2, forma (x2/x1) de cada modo
}
SIMS.predio2=function(el){
  const {controls,views}=scaffold(el,'Prédio de dois pavimentos sobre a mesa vibratória','2 GL');
  const S={t:0};
  const m=slider(controls,{label:'Massa de cada pavimento',min:0.3,max:3,step:0.05,value:1,fmt:v=>fmt(v,2)+' kg'});
  const k1=slider(controls,{label:'Rigidez do 1º andar k₁',min:100,max:3000,step:10,value:400,fmt:v=>fmt(v,0)+' N/m'});
  const k2=slider(controls,{label:'Rigidez do 2º andar k₂',min:100,max:3000,step:10,value:400,fmt:v=>fmt(v,0)+' N/m'});
  const z=slider(controls,{label:'Amortecimento (cada andar)',min:0.5,max:15,step:0.5,value:2,fmt:v=>fmt(v,1)+' %'});
  const f=slider(controls,{label:'Frequência da mesa',min:0.2,max:10,step:0.02,value:2,fmt:v=>fmt(v,2)+' Hz'});
  const ro=readouts(views,[['f1','1º modo'],['f2','2º modo'],['a1','|X₁/X_b|'],['a2','|X₂/X_b| (topo)']]);
  const ch=chip(views);
  const c0=canvas(views,'','Animação do prédio'); const c1=canvas(views,'','Amplificação dos dois pavimentos em função da frequência');
  legend(views,[['--signal','topo (2º pavimento)'],['--violet','1º pavimento'],['--crit','frequência atual']]);
  return {canvases:[c0,c1],frame(dt,C){
    const M=m.v,K1=k1.v,K2=k2.v,Z=z.v/100; const [w1,w2,s1,s2]=modes2(M,M,K1,K2);
    const c1v=2*Z*Math.sqrt(K1*M), c2v=2*Z*Math.sqrt(K2*M); const w=TAU*f.v;
    const [X1,X2]=shear2(M,M,K1,K2,c1v,c2v,w); const A1=cabs(X1),A2=cabs(X2);
    ro.f1.textContent=fmt(w1/TAU,2)+' Hz'; ro.f2.textContent=fmt(w2/TAU,2)+' Hz'; ro.a1.textContent=fmt(A1,2); ro.a2.textContent=fmt(A2,2);
    const near=Math.min(Math.abs(w/w1-1),Math.abs(w/w2-1)); if(near<0.06) ch.set('crit','Ressonância: '+(Math.abs(w/w1-1)<Math.abs(w/w2-1)?'1º':'2º')+' modo'); else if(A2>2) ch.set('warn','Topo amplifica mais de 2×'); else ch.set('good','Topo dentro do critério (≤ 2×)');
    S.t+=dt;
    /* animação */
    let {ctx,w:W,h:H}=fit(c0); const base=H-28, hf=(H-60)/2, cx=W/2, half=Math.min(90,W*0.18);
    const Xb=1, sc=Math.min(14,W*0.03)/Math.max(1,A2,A1)*1.0;
    const ph=w*S.t, xb=Xb*Math.sin(ph)*sc, x1=(X1.re*Math.sin(ph)+X1.im*Math.cos(ph))*sc, x2=(X2.re*Math.sin(ph)+X2.im*Math.cos(ph))*sc;
    ground(ctx,cx-half-50,cx+half+50,base+10,C,false);
    ctx.fillStyle=C.exciteSoft; ctx.fillRect(cx-half-30+xb,base,2*half+60,10);
    const lv=[[xb,base],[x1,base-hf],[x2,base-2*hf]];
    ctx.strokeStyle=C.ink; ctx.lineWidth=3;
    for(let i=0;i<2;i++){ const [xa,ya]=lv[i],[xc,yc]=lv[i+1]; [-half,half].forEach(s=>{ ctx.beginPath(); ctx.moveTo(cx+s+xa,ya); ctx.bezierCurveTo(cx+s+xa,ya-hf*0.45,cx+s+xc,yc+hf*0.45,cx+s+xc,yc); ctx.stroke(); }); }
    [[x1,base-hf,C.violet],[x2,base-2*hf,C.signal]].forEach(([x,y,col])=>{ ctx.fillStyle=col; ctx.fillRect(cx-half-8+x,y-7,2*half+16,14); });
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText('mesa: amplitude X_b',8,H-6);
    /* FRF */
    ({ctx,w:W,h:H}=fit(c1)); const fmax=10; const pk=Math.min(60,Math.max(4,1/(2*Z)*1.6));
    const ax=axes(ctx,W,H,{x0:0,x1:fmax,y0:0,y1:pk,xstep:1,yl:'|X/X_b|',xl:'frequência (Hz)'},C);
    ax.clip();
    plotFn(ctx,ax,ff=>cabs(shear2(M,M,K1,K2,c1v,c2v,TAU*ff)[0]),0.01,fmax,C.violet,2,null,700);
    plotFn(ctx,ax,ff=>cabs(shear2(M,M,K1,K2,c1v,c2v,TAU*ff)[1]),0.01,fmax,C.signal,2.6,null,700);
    ctx.strokeStyle=C.muted; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(2)); ctx.lineTo(ax.X(fmax),ax.Y(2)); ctx.stroke(); ctx.setLineDash([]);
    ax.unclip(); vline(ctx,ax,f.v,C.crit,[3,3]); vline(ctx,ax,w1/TAU,C.muted,[2,5],'f₁'); vline(ctx,ax,w2/TAU,C.muted,[2,5],'f₂');
  }};
};

/* amortecedor de massa sintonizado sobre estrutura com excitação pela base */
SIMS.ams=function(el){
  const {controls,views}=scaffold(el,'Amortecedor de massa sintonizado (AMS)','2 GL');
  const fn=slider(controls,{label:'Frequência natural da estrutura',min:1,max:5,step:0.05,value:2.5,fmt:v=>fmt(v,2)+' Hz'});
  const zs=slider(controls,{label:'ζ da estrutura',min:0.5,max:10,step:0.5,value:2,fmt:v=>fmt(v,1)+' %'});
  const mu=slider(controls,{label:'Razão de massas μ = m_a/m',min:0,max:0.2,step:0.005,value:0.05,fmt:v=>fmt(v*100,1)+' %'});
  const tun=slider(controls,{label:'Sintonia f_a/f_n',min:0.6,max:1.4,step:0.005,value:1,fmt:v=>fmt(v,3)});
  const za=slider(controls,{label:'ζ do amortecedor',min:0,max:30,step:0.5,value:2,fmt:v=>fmt(v,1)+' %'});
  buttons(controls,[{label:'Sintonia ótima (Den Hartog)',primary:true,on:()=>{ const u=mu.v||0.05; mu.v=u; tun.v=1/(1+u); za.v=Math.round(Math.sqrt(3*u/(8*Math.pow(1+u,3)))*200)/2; }}]);
  const ro=readouts(views,[['sem','pico sem AMS'],['com','pico com AMS'],['red','redução']]);
  const c1=canvas(views,'','Amplificação do topo com e sem o amortecedor');
  legend(views,[['--line','sem AMS'],['--signal','com AMS'],['--violet','deslocamento relativo do AMS']]);
  return {canvases:[c1],frame(dt,C){
    const m=1, wn=TAU*fn.v, k=m*wn*wn, c=2*zs.v/100*Math.sqrt(k*m), u=mu.v, ma=u*m, wa=wn*tun.v, ka=ma*wa*wa, ca=2*za.v/100*Math.sqrt(Math.max(ka*ma,0));
    const resp=w=>{ if(u<=0){ const x=cdiv(Cx(k,w*c),Cx(k-w*w*m,w*c)); return [x,Cx(0)]; }
      // estrutura (1) ligada à base por k,c; AMS (2) ligado à estrutura por ka,ca
      const A=Cx(k+ka-w*w*m,w*(c+ca)), B=Cx(-ka,-w*ca), D=Cx(ka-w*w*ma,w*ca); const [x1,x2]=solve2(A,B,B,D,Cx(k,w*c),Cx(0)); return [x1,csub(x2,x1)]; };
    const sem=w=>cabs(cdiv(Cx(k,w*c),Cx(k-w*w*m,w*c)));
    const fmax=fn.v*2; let pS=0,pC=0; for(let i=1;i<=600;i++){ const w=TAU*fmax*i/600; pS=Math.max(pS,sem(w)); pC=Math.max(pC,cabs(resp(w)[0])); }
    ro.sem.textContent=fmt(pS,1)+'×'; ro.com.textContent=fmt(pC,1)+'×'; ro.red.textContent=fmt((1-pC/pS)*100,0)+' %';
    let {ctx,w:W,h:H}=fit(c1); const ym=Math.min(60,pS*1.1);
    const ax=axes(ctx,W,H,{x0:0,x1:fmax,y0:0,y1:ym,yl:'|X/X_b|',xl:'frequência da base (Hz)'},C);
    ax.clip(); plotFn(ctx,ax,ff=>sem(TAU*ff),0.01,fmax,C.line,2,null,700);
    if(u>0) plotFn(ctx,ax,ff=>cabs(resp(TAU*ff)[1]),0.01,fmax,C.violet,1.4,[5,4],700);
    plotFn(ctx,ax,ff=>cabs(resp(TAU*ff)[0]),0.01,fmax,C.signal,2.6,null,700); ax.unclip();
    vline(ctx,ax,fn.v,C.muted,[2,5],'f_n');
  }};
};

/* scotch yoke: manivela + corrediça desenhando a senoide */
SIMS.scotch=function(el){
  const {controls,views}=scaffold(el,'Scotch yoke: da rotação ao MHS','animação');
  const S={t:0,run:true,hist:[]};
  const w=slider(controls,{label:'Velocidade angular ω',min:0.3,max:4,step:0.05,value:1.2,fmt:v=>fmt(v,2)+' rad/s'});
  const th=slider(controls,{label:'Fase inicial θ₀',min:0,max:6.28,step:0.01,value:0.6,fmt:v=>fmt(v,2)+' rad ('+fmt(v*180/Math.PI,0)+'°)',on:()=>{ S.t=0; S.hist=[]; }});
  pauseBtns(controls,S,()=>{ S.t=0; S.hist=[]; });
  const ro=readouts(views,[['ang','ângulo ωt + θ₀'],['y','y / r'],['T','período T = 2π/ω']]);
  const c0=canvas(views,'','Manivela, corrediça e o gráfico de y(t)');
  legend(views,[['--ink','manivela'],['--excite','corrediça'],['--signal','y(t) = r sen(ωt + θ₀)']]);
  return {canvases:[c0],frame(dt,C){
    if(S.run) S.t+=dt; const ang=w.v*S.t+th.v, y=Math.sin(ang);
    if(S.run){ S.hist.push([S.t,y]); const span=12; while(S.hist.length&&S.hist[0][0]<S.t-span) S.hist.shift(); }
    ro.ang.textContent=fmt(((ang%TAU)+TAU)%TAU,2)+' rad'; ro.y.textContent=fmt(y,2); ro.T.textContent=fmt(TAU/w.v,2)+' s';
    const {ctx,w:W,h:H}=fit(c0); const r=Math.min(H*0.3,W*0.14), cx=r+40, cy=H/2+10;
    const px=cx+r*Math.cos(ang), py=cy-r*Math.sin(ang);
    // trilho guia vertical e haste
    ctx.strokeStyle=C.line; ctx.lineWidth=1; ctx.setLineDash([4,5]); ctx.beginPath(); ctx.arc(cx,cy,r,0,TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx-r-30,cy); ctx.lineTo(W-14,cy); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=C.panel; ctx.strokeStyle=C.muted; ctx.lineWidth=1.5; ctx.fillRect(cx-8,14,16,cy-r-40>20?cy-r-46:20); ctx.strokeRect(cx-8,14,16,cy-r-40>20?cy-r-46:20);
    // corrediça (moldura com rasgo horizontal) presa a uma haste vertical
    const yw=2*r+44, yh=22; ctx.strokeStyle=C.excite; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(cx,py-yh/2); ctx.lineTo(cx,20); ctx.stroke();
    ctx.fillStyle=C.exciteSoft; ctx.fillRect(cx-yw/2,py-yh/2,yw,yh); ctx.lineWidth=2.5; ctx.strokeRect(cx-yw/2,py-yh/2,yw,yh);
    ctx.strokeStyle=C.excite; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(cx-yw/2+8,py); ctx.lineTo(cx+yw/2-8,py); ctx.stroke();
    // manivela e pino
    ctx.strokeStyle=C.ink; ctx.lineWidth=6; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke(); ctx.lineCap='butt';
    dot(ctx,cx,cy,6,C.ink); dot(ctx,px,py,8,C.crit);
    // arco do ângulo
    ctx.strokeStyle=C.violet; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,22,0,-(((ang%TAU)+TAU)%TAU),true); ctx.stroke();
    // gráfico à direita
    const gx=cx+r+60, gw=W-gx-20, span=12; if(gw>80){
      ctx.strokeStyle=C.muted; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(gx,cy-r-14); ctx.lineTo(gx,cy+r+14); ctx.stroke();
      ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText('y',gx+6,cy-r-4); ctx.textAlign='right'; ctx.fillText('t',gx+gw,cy+16);
      [1,-1].forEach(s=>{ ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(gx,cy-s*r); ctx.lineTo(gx+gw,cy-s*r); ctx.stroke(); ctx.setLineDash([]); ctx.textAlign='left'; ctx.fillText(s>0?'+r':'−r',gx+gw-20,cy-s*r-5); });
      const X=t=>gx+gw*(1-(S.t-t)/span); ctx.strokeStyle=C.signal; ctx.lineWidth=2.6; ctx.beginPath(); S.hist.forEach(([t,v],i)=>{ const xx=X(t), yy=cy-r*v; i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy); }); ctx.stroke();
      ctx.strokeStyle=C.crit; ctx.lineWidth=1; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(gx+gw,py); ctx.stroke(); ctx.setLineDash([]); dot(ctx,gx+gw,py,5,C.signal);
    }
  }};
};
