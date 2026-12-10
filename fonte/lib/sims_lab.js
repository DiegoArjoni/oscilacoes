/* ===== v2: simuladores dos laboratórios (experimentos virtuais) ===== */
const gauss=()=>{ let u=0,v=0; while(!u) u=Math.random(); while(!v) v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v); };
const rnd=(a,b)=>a+(b-a)*Math.random();
function datalog(parent,cols,title){
  const d=document.createElement('div'); d.className='datalog'; d.innerHTML='<div class="dl-h"><b>'+(title||'Dados registrados')+'</b><button type="button">Limpar</button></div><div class="tablewrap"><table class="t"><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>';
  parent.appendChild(d); const tb=d.querySelector('tbody'); const L={rows:[],add(r,show){ L.rows.push(r); const tr=document.createElement('tr'); tr.innerHTML=(show||r).map(v=>'<td>'+v+'</td>').join(''); tb.appendChild(tr); },clear(){ L.rows=[]; tb.innerHTML=''; if(L.on) L.on(); }};
  d.querySelector('button').addEventListener('click',()=>L.clear()); return L;
}
function linfit(pts){ const n=pts.length; if(n<2) return null; let sx=0,sy=0,sxx=0,sxy=0; pts.forEach(([x,y])=>{sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}); const d=n*sxx-sx*sx; if(Math.abs(d)<1e-12) return null; const a=(n*sxy-sx*sy)/d, b=(sy-a*sx)/n; let s2=0; pts.forEach(([x,y])=>{ s2+=(y-a*x-b)**2; }); const sa=n>2?Math.sqrt(s2/(n-2)*n/d):NaN; return {a,b,sa}; }
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length, sdev=a=>a.length>1?Math.sqrt(a.reduce((s,v)=>s+(v-mean(a))**2,0)/(a.length-1)):NaN;
function trace(ctx,ax,arr,t0,dtS,color,w){ ctx.strokeStyle=color; ctx.lineWidth=w||2; ctx.beginPath(); arr.forEach((v,i)=>{ const x=ax.X(t0+i*dtS), y=ax.Y(v); i?ctx.lineTo(x,y):ctx.moveTo(x,y); }); ctx.stroke(); }
/* oscilador com base móvel integrado em tempo real (RK4), guarda histórico */
function liveOsc(p){ const S={x:0,v:0,t:0,hist:[],histB:[],dtS:0.004,acc:0,since:0};
  S.step=(dt,wF,Xb,k,m,b)=>{ const n=Math.max(1,Math.ceil(dt/0.0015)), h=dt/n; for(let i=0;i<n;i++){ const der=(t,s)=>{ const xb=Xb*Math.sin(wF*t), vb=Xb*wF*Math.cos(wF*t); return [s[1],(-k*(s[0]-xb)-b*(s[1]-vb))/m]; }; const st=[S.x,S.v]; rk4(st,der,S.t,h); S.x=st[0]; S.v=st[1]; S.t+=h; S.acc+=h; if(S.acc>=S.dtS){ S.acc-=S.dtS; S.hist.push(S.x); S.histB.push(Xb*Math.sin(wF*S.t)); if(S.hist.length>p.keep){ S.hist.shift(); S.histB.shift(); } } } S.since+=dt; };
  S.amp=(per)=>{ const n=Math.min(S.hist.length,Math.round(per/S.dtS)); if(n<10) return [0,0]; const a=S.hist.slice(-n), b=S.histB.slice(-n); return [(Math.max(...a)-Math.min(...a))/2,(Math.max(...b)-Math.min(...b))/2]; };
  return S; }

/* ---------- Lab 1: pêndulo e incertezas ---------- */
SIMS.lab01=function(el){
  const {controls,views}=scaffold(el,'Pêndulo virtual: cronômetro × sensor','Lab 1'); const S={t:0,th:0,meas:{a:[],b:[],c:[]}};
  const L=slider(controls,{label:'Comprimento L',min:0.3,max:1.5,step:0.01,value:1,fmt:v=>fmt(v,2)+' m'});
  const A=slider(controls,{label:'Amplitude',min:5,max:50,step:1,value:8,fmt:v=>fmt(v,0)+'°'});
  const Treal=()=>TAU*Math.sqrt(L.v/9.81)*(1+(A.v*Math.PI/180)**2/16+11*(A.v*Math.PI/180)**4/3072);
  const add=(k,v)=>{ S.meas[k].push(v); log.add([{a:'1 ciclo',b:'10 ciclos ÷ 10',c:'sensor'}[k],fmt(v,3)+' s']); };
  buttons(controls,[{label:'Cronometrar 1 ciclo',primary:true,on:()=>add('a',Treal()+0.09*gauss())},{label:'Cronometrar 10 ciclos',on:()=>add('b',(10*Treal()+0.09*gauss())/10)},{label:'Sensor (20 ciclos)',on:()=>add('c',Treal()+0.0015*gauss())}]);
  const ro=readouts(views,[['tp','T teórico (pequenas osc.)'],['a','1 ciclo: média ± σ'],['b','10 ciclos: média ± σ'],['c','sensor: média ± σ']]);
  const c0=canvas(views,'','Pêndulo'); const c1=canvas(views,'','Medidas de cada método');
  legend(views,[['--crit','1 ciclo'],['--excite','10 ciclos'],['--signal','sensor']]);
  const log=datalog(views,['Método','T medido']); log.on=()=>{ S.meas={a:[],b:[],c:[]}; };
  return {canvases:[c0,c1],frame(dt,C){
    S.t+=dt; const T=Treal(); S.th=A.v*Math.PI/180*Math.cos(TAU*S.t/T);
    ro.tp.textContent=fmt(TAU*Math.sqrt(L.v/9.81),3)+' s';
    ['a','b','c'].forEach(k=>{ const m=S.meas[k]; ro[k].textContent=m.length?fmt(mean(m),3)+(m.length>1?' ± '+fmt(sdev(m),3):'')+' s':'—'; });
    let {ctx,w,h}=fit(c0); const px=w/2, py=16, Lp=(h-50)*L.v/1.5;
    ctx.strokeStyle=C.ink; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(px-60,py); ctx.lineTo(px+60,py); ctx.stroke();
    const bx=px+Lp*Math.sin(S.th), by=py+Lp*Math.cos(S.th); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(bx,by); ctx.stroke(); dot(ctx,bx,by,11,C.signal);
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText('t = '+fmt(S.t%100,1)+' s',8,h-8);
    ({ctx,w,h}=fit(c1)); const all=[...S.meas.a,...S.meas.b,...S.meas.c,T]; const lo=Math.min(...all)-0.05, hi=Math.max(...all)+0.05;
    const ax=axes(ctx,w,h,{x0:0,x1:4,y0:lo,y1:hi,xstep:1,yl:'T (s)'},C);
    ctx.strokeStyle=C.muted; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(T)); ctx.lineTo(ax.X(4),ax.Y(T)); ctx.stroke(); ctx.setLineDash([]);
    [['a',1,C.crit],['b',2,C.excite],['c',3,C.signal]].forEach(([k,x,col])=>{ S.meas[k].forEach((v,i)=>dot(ctx,ax.X(x+0.25*((i%7)/6-0.5)),ax.Y(v),3.5,col)); });
    ctx.fillStyle=C.muted; ctx.textAlign='center'; ['1 ciclo','10 ciclos','sensor'].forEach((t,i)=>ctx.fillText(t,ax.X(i+1),h-16));
  }};
};

/* ---------- Lab 2: constante elástica ---------- */
SIMS.lab02=function(el){
  const {controls,views}=scaffold(el,'Mola virtual: método estático e dinâmico','Lab 2');
  const K=rnd(18,32), MS=0.06; const S={t:0,rev:false};
  const m=slider(controls,{label:'Massa pendurada (com porta-massa)',min:0.05,max:0.5,step:0.01,value:0.1,fmt:v=>fmt(v*1000,0)+' g'});
  const Tdin=()=>TAU*Math.sqrt((m.v+MS/3)/K);
  let log;
  buttons(controls,[{label:'Registrar ponto',primary:true,on:()=>{ const y=0.12+m.v*9.81/K+0.0008*gauss(), T=Tdin()+0.002*gauss(); log.add([m.v,y,T],[fmt(m.v,3),fmt(y,4),fmt(T,3),fmt(T*T,4)]); }},{label:'Revelar k e m da mola',on:b=>{ S.rev=!S.rev; }}]);
  const ro=readouts(views,[['ke','k estático (ajuste)'],['kd','k dinâmico (ajuste)'],['me','m_ef / m_mola'],['real','valores reais']]);
  const c0=canvas(views,'','Mola com massa'); const c1=canvas(views,'','Gráficos de ajuste');
  log=datalog(views,['m (kg)','y (m)','T (s)','T² (s²)']);
  return {canvases:[c0,c1],frame(dt,C){
    S.t+=dt; const T=Tdin(), y0=0.12+m.v*9.81/K, xo=0.015*Math.cos(TAU*S.t/T);
    let {ctx,w,h}=fit(c0); const sc=(h-60)/0.45, cx=w*0.35, top=12; const yb=top+(y0+xo)*sc;
    ctx.strokeStyle=C.ink; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx-50,top); ctx.lineTo(cx+50,top); ctx.stroke();
    drawSpring(ctx,cx,top,cx,yb,14,10,C.signal); block(ctx,cx,yb+14,26+m.v*40,28,C,fmt(m.v*1000,0)+' g');
    const rx=cx+70; ctx.strokeStyle=C.muted; ctx.lineWidth=1; for(let i=0;i<=45;i++){ const yy=top+i*0.01*sc; ctx.beginPath(); ctx.moveTo(rx,yy); ctx.lineTo(rx+(i%5?5:10),yy); ctx.stroke(); if(i%10===0){ ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText(i+' cm',rx+13,yy+4);} }
    ctx.fillStyle=C.excite; ctx.fillRect(cx-30,h-22,60,12); ctx.fillStyle=C.muted; ctx.textAlign='center'; ctx.fillText('sensor',cx,h-26);
    const pts=log.rows; const f1=linfit(pts.map(r=>[r[1],r[0]*9.81])), f2=linfit(pts.map(r=>[r[0],r[2]*r[2]]));
    ro.ke.textContent=f1?fmt(f1.a,1)+' N/m':'registre ≥ 2 pontos';
    if(f2){ const kd=4*Math.PI**2/f2.a, me=f2.b*kd/(4*Math.PI**2); ro.kd.textContent=fmt(kd,1)+' N/m'; ro.me.textContent=fmt(me*1000,0)+' g / '+fmt(MS*1000,0)+' g'; } else { ro.kd.textContent='—'; ro.me.textContent='—'; }
    ro.real.textContent=S.rev?'k = '+fmt(K,1)+' N/m · m_mola = '+fmt(MS*1000,0)+' g':'(oculto)';
    ({ctx,w,h}=fit(c1)); const ax=axes(ctx,w,h,{x0:0,x1:0.55,y0:0,y1:Math.max(0.5,...pts.map(r=>r[2]*r[2]))*1.1,xl:'m (kg)',yl:'T² (s²)'},C);
    pts.forEach(r=>dot(ctx,ax.X(r[0]),ax.Y(r[2]*r[2]),4,C.signal)); if(f2) plotFn(ctx,ax,x=>f2.a*x+f2.b,0,0.55,C.crit,1.5,[5,4]);
  }};
};

/* ---------- Lab 3: régua em balanço ---------- */
SIMS.lab03=function(el){
  const {controls,views}=scaffold(el,'Régua em balanço: deflexão estática × frequência','Lab 3');
  const EI=0.45*rnd(0.9,1.1), mu=0.235; const S={t:0};
  const L=slider(controls,{label:'Comprimento livre L',min:0.2,max:0.45,step:0.005,value:0.3,fmt:v=>fmt(v*100,1)+' cm'});
  const m=slider(controls,{label:'Massor na ponta',min:0.05,max:0.2,step:0.01,value:0.1,fmt:v=>fmt(v*1000,0)+' g'});
  const calc=()=>{ const k=3*EI/L.v**3, d=m.v*9.81/k, fp=15.76/Math.sqrt(d*1000), fr=Math.sqrt(k/(m.v+0.236*mu*L.v))/TAU; return {k,d,fp,fr}; };
  const log=datalog(views,['L (m)','δ (mm)','f prevista (Hz)','f medida (Hz)','k (N/m)']);
  buttons(controls,[{label:'Medir δ e f',primary:true,on:()=>{ const c=calc(), d=c.d*1000+0.3*gauss(), f=c.fr*(1+0.004*gauss()); log.add([L.v,d,15.76/Math.sqrt(d),f,m.v*9.81/(d/1000)],[fmt(L.v,3),fmt(d,1),fmt(15.76/Math.sqrt(d),2),fmt(f,2),fmt(m.v*9.81/(d/1000),1)]); }}]);
  const ro=readouts(views,[['d','δ'],['fp','f prevista (15,8/√δ)'],['fr','f medida'],['dif','diferença']]);
  const c0=canvas(views,'','Régua vibrando'); const c1=canvas(views,'','log k × log L');
  return {canvases:[c0,c1],frame(dt,C){
    S.t+=dt; const c=calc(); ro.d.textContent=fmt(c.d*1000,1)+' mm'; ro.fp.textContent=fmt(c.fp,2)+' Hz'; ro.fr.textContent=fmt(c.fr,2)+' Hz'; ro.dif.textContent=fmt((c.fr/c.fp-1)*100,1)+' %';
    let {ctx,w,h}=fit(c0); const x0=70, y0=h*0.4, Lp=(w-140)*L.v/0.45, amp=Math.min(30,c.d*1000*1.2)*Math.cos(TAU*c.fr*S.t*0.25);
    ctx.fillStyle=C.panel; ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.fillRect(10,y0,60,h-y0-10); ctx.strokeRect(10,y0,60,h-y0-10);
    ctx.strokeStyle=C.muted; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+Lp,y0); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle=C.signal; ctx.lineWidth=4; ctx.beginPath(); for(let i=0;i<=40;i++){ const s=i/40, yy=y0+(c.d*1000*1.2+amp)*(1.5*s*s-0.5*s*s*s); i?ctx.lineTo(x0+Lp*s,yy):ctx.moveTo(x0,yy);} ctx.stroke();
    const ty=y0+(c.d*1000*1.2+amp); block(ctx,x0+Lp,ty+10,22,18,C);
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText('animação 4× mais lenta',8,14);
    ({ctx,w,h}=fit(c1)); const pts=log.rows.map(r=>[Math.log10(r[0]),Math.log10(r[4])]); const ax=axes(ctx,w,h,{x0:-0.75,x1:-0.3,y0:0.5,y1:2.5,xl:'log L',yl:'log k'},C);
    pts.forEach(p=>dot(ctx,ax.X(p[0]),ax.Y(p[1]),4,C.signal)); const f=linfit(pts); if(f){ plotFn(ctx,ax,x=>f.a*x+f.b,-0.75,-0.3,C.crit,1.5,[5,4]); ctx.fillStyle=C.crit; ctx.textAlign='right'; ctx.fillText('inclinação '+fmt(f.a,2)+' (esperado −3)',w-24,30); }
  }};
};

/* ---------- Lab 4 e 7: estrutura de referência (1 GL equivalente) ---------- */
function structure(){ return {k:rnd(300,520), m:rnd(0.9,1.3), z:rnd(0.015,0.03)}; }
const STR=structure();
function drawFrame(ctx,cx,base,hh,half,xb,x1,x2,C,extra){
  ctx.strokeStyle=C.ink; ctx.lineWidth=3; const lv=[[xb,base],[x1,base-hh],[x2,base-2*hh]];
  for(let i=0;i<2;i++){ const [xa,ya]=lv[i],[xc,yc]=lv[i+1]; [-half,half].forEach(s=>{ ctx.beginPath(); ctx.moveTo(cx+s+xa,ya); ctx.bezierCurveTo(cx+s+xa,ya-hh*0.45,cx+s+xc,yc+hh*0.45,cx+s+xc,yc); ctx.stroke(); }); }
  if(extra&&extra.diag){ ctx.strokeStyle=C.crit; ctx.lineWidth=2; for(let i=0;i<2;i++){ const [xa,ya]=lv[i],[xc,yc]=lv[i+1]; ctx.beginPath(); ctx.moveTo(cx-half+xa,ya); ctx.lineTo(cx+half+xc,yc); ctx.moveTo(cx+half+xa,ya); ctx.lineTo(cx-half+xc,yc); ctx.stroke(); } }
  [[x1,base-hh,C.violet],[x2,base-2*hh,C.signal]].forEach(([x,y,col])=>{ ctx.fillStyle=col; ctx.fillRect(cx-half-8+x,y-6,2*half+16,12); });
}
SIMS.lab04=function(el){
  const {controls,views}=scaffold(el,'Estrutura de referência: primeiras medidas','Lab 4');
  const S={rec:[],t:0,run:false,x:0,v:0,F:0};
  const wn=Math.sqrt(STR.k/STR.m);
  const F=slider(controls,{label:'Força lateral no topo (sensor de força)',min:0,max:3,step:0.05,value:0,fmt:v=>fmt(v,2)+' N'});
  buttons(controls,[{label:'Deslocar 1 cm e soltar',primary:true,on:()=>{ S.x=0.01; S.v=0; S.t=0; S.rec=[]; S.run=true; F.v=0; }},{label:'Registrar F e x',on:()=>{ log.add([F.v,F.v/STR.k+0.0002*gauss()],[fmt(F.v,2),fmt((F.v/STR.k)*1000+0.2*gauss(),2)]); }}]);
  const ro=readouts(views,[['T','período (10 ciclos)'],['f','f_n medida'],['k','k lateral (ajuste F × x)'],['fp','f_n prevista √(k/m)/2π']]);
  const c0=canvas(views,'','Estrutura'); const c1=canvas(views,'','Registro do sensor no topo');
  const log=datalog(views,['F (N)','x (mm)']);
  return {canvases:[c0,c1],frame(dt,C){
    const n=Math.ceil(dt/0.002), h=dt/n; for(let i=0;i<n;i++){ if(S.run){ const a=-(wn*wn)*S.x-2*STR.z*wn*S.v; S.v+=a*h; S.x+=S.v*h; S.t+=h; if(S.rec.length<3000&&((S.t/0.005)|0)>S.rec.length) S.rec.push(S.x+0.00005*gauss()); } }
    const xs=S.run?S.x:F.v/STR.k;
    let peaks=[]; for(let i=1;i<S.rec.length-1;i++) if(S.rec[i]>S.rec[i-1]&&S.rec[i]>=S.rec[i+1]&&S.rec[i]>0.0008) peaks.push(i*0.005);
    if(peaks.length>=11){ const T=(peaks[10]-peaks[0])/10; ro.T.textContent=fmt(T,3)+' s'; ro.f.textContent=fmt(1/T,2)+' Hz'; } else { ro.T.textContent=S.run?'medindo…':'—'; ro.f.textContent='—'; }
    const fk=linfit(log.rows.map(r=>[r[1],r[0]])); ro.k.textContent=fk?fmt(fk.a,0)+' N/m':'registre ≥ 2 pontos'; ro.fp.textContent=fk?fmt(Math.sqrt(fk.a/STR.m)/TAU,2)+' Hz (m = '+fmt(STR.m,2)+' kg)':'—';
    let {ctx,w,h:H}=fit(c0); const base=H-24; ground(ctx,w/2-140,w/2+140,base+8,C,false); drawFrame(ctx,w/2,base,(H-50)/2,70,0,xs*1200*0.38,xs*1200,C);
    if(F.v>0&&!S.run){ ctx.strokeStyle=C.excite; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(w/2+85+xs*1200,base-(H-50)); ctx.lineTo(w/2+140+xs*1200,base-(H-50)); ctx.stroke(); ctx.fillStyle=C.excite; ctx.font=MONO; ctx.fillText('F',w/2+148+xs*1200,base-(H-50)+4); }
    ({ctx,w,h:H}=fit(c1)); const ax=axes(ctx,w,H,{x0:0,x1:15,y0:-12,y1:12,xl:'t (s)',yl:'x (mm)'},C); ax.clip(); trace(ctx,ax,S.rec.map(v=>v*1000),0,0.005,C.signal,1.6); ax.unclip();
  }};
};

/* ---------- Lab 5: amortecimento ---------- */
const DISC={sem:{b:0.012,c:0.0},peq:{b:0.035,c:0.15},gra:{b:0.07,c:0.6}};
function decay(m,k,b,c,x0,T,dts){ let x=x0,v=0; const out=[]; const n=Math.round(T/dts), sub=8, h=dts/sub; for(let i=0;i<n;i++){ out.push(x); for(let j=0;j<sub;j++){ const a=(-k*x-b*v-c*v*Math.abs(v))/m; v+=a*h; x+=v*h; } } return out; }
SIMS.lab05=function(el){
  const {controls,views}=scaffold(el,'Decaimento livre com disco de cartolina','Lab 5');
  const m=0.3,k=20; const S={rec:null,shown:0,dts:0.01};
  const d=selectCtl(controls,{label:'Disco',options:[['sem','sem disco'],['peq','disco pequeno'],['gra','disco grande']],value:'peq'});
  buttons(controls,[{label:'Soltar de 3 cm e registrar',primary:true,on:()=>{ const q=DISC[d.v]; S.rec=decay(m,k,q.b,q.c,0.03,20,S.dts).map(v=>v+0.0002*gauss()); S.shown=0; }}]);
  const ro=readouts(views,[['Td','T_d'],['dl','δ (ajuste de ln pico)'],['z','ζ'],['env','envoltória']]);
  const c0=canvas(views,'','Registro x(t)'); const c1=canvas(views,'','ln(pico) × tempo');
  return {canvases:[c0,c1],frame(dt,C){
    if(S.rec) S.shown=Math.min(S.rec.length,S.shown+dt/S.dts*2);
    const r=S.rec?S.rec.slice(0,S.shown|0):[]; const pk=[]; for(let i=1;i<r.length-1;i++) if(r[i]>r[i-1]&&r[i]>=r[i+1]&&r[i]>0.0015) pk.push([i*S.dts,r[i]]);
    let {ctx,w,h}=fit(c0); let ax=axes(ctx,w,h,{x0:0,x1:20,y0:-32,y1:32,xl:'t (s)',yl:'x (mm)'},C); ax.clip(); trace(ctx,ax,r.map(v=>v*1000),0,S.dts,C.signal,1.4); pk.forEach(p=>dot(ctx,ax.X(p[0]),ax.Y(p[1]*1000),3,C.crit)); ax.unclip();
    ({ctx,w,h}=fit(c1)); ax=axes(ctx,w,h,{x0:0,x1:20,y0:Math.log(1),y1:Math.log(40),xl:'t (s)',yl:'ln(pico em mm)'},C);
    pk.forEach(p=>dot(ctx,ax.X(p[0]),ax.Y(Math.log(p[1]*1000)),3.5,C.crit));
    if(pk.length>=4){ const f=linfit(pk.map(p=>[p[0],Math.log(p[1])])); const Td=(pk[pk.length-1][0]-pk[0][0])/(pk.length-1); const dl=-f.a*Td, z=dl/Math.sqrt(4*Math.PI**2+dl*dl);
      plotFn(ctx,ax,t=>f.a*t+f.b+Math.log(1000),0,20,C.muted,1.3,[5,4]); ro.Td.textContent=fmt(Td,3)+' s'; ro.dl.textContent=fmt(dl,3); ro.z.textContent=fmt(z,3);
      const mid=pk.slice(1,-1); let res=0; mid.forEach(p=>{ res+=Math.log(p[1])-(f.a*p[0]+f.b); }); ro.env.textContent=res/(mid.length||1)>0.03?'curvada (não viscosa?)':'≈ exponencial';
    } else { ['Td','dl','z','env'].forEach(k=>ro[k].textContent='—'); }
  }};
};

/* ---------- Lab 6: modelo numérico ---------- */
SIMS.lab06=function(el){
  const {controls,views}=scaffold(el,'Ajuste do modelo numérico aos dados','Lab 6');
  const m=0.3,k=20,dts=0.01; const data=decay(m,k,0.03,0.6,0.03,12,dts).map(v=>v+0.0002*gauss());
  const mod=selectCtl(controls,{label:'Modelo de atrito',options:[['lin','viscoso: b·v'],['quad','quadrático: c·v|v|']],value:'lin'});
  const met=selectCtl(controls,{label:'Método',options:[['semi','Euler semi-implícito'],['exp','Euler explícito']],value:'semi'});
  const P=slider(controls,{label:'Parâmetro (b em kg/s ou c em kg/m)',min:0,max:1,step:0.002,value:0.05,fmt:v=>fmt(v,3)});
  const D=slider(controls,{label:'Passo Δt',min:0.001,max:0.05,step:0.001,value:0.005,fmt:v=>fmt(v*1000,0)+' ms'});
  const sim=()=>{ const out=[]; let x=0.03,v=0,t=0; const quad=mod.v==='quad', semi=met.v==='semi', h=D.v; let next=0;
    for(let i=0;i<data.length;i++){ while(t<i*dts-1e-9){ const a=(-k*x-(quad?P.v*v*Math.abs(v):P.v*v))/m; if(semi){ v+=a*h; x+=v*h; } else { const xn=x+v*h; v+=a*h; x=xn; } t+=h; } out.push(x); } return out; };
  const err=s=>Math.sqrt(s.reduce((a,v,i)=>a+(v-data[i])**2,0)/s.length);
  buttons(controls,[{label:'Ajustar automaticamente',primary:true,on:()=>{ let a=0,b=1; for(let i=0;i<40;i++){ const m1=a+(b-a)*0.382,m2=a+(b-a)*0.618; P.v=m1; const e1=err(sim()); P.v=m2; const e2=err(sim()); if(e1<e2) b=m2; else a=m1; } P.v=(a+b)/2; }}]);
  const ro=readouts(views,[['e','erro RMS'],['p','parâmetro'],['dica','leitura']]);
  const c0=canvas(views,'','Dados × simulação');
  legend(views,[['--muted','dados medidos'],['--signal','simulação']]);
  return {canvases:[c0],frame(dt,C){
    const s=sim(), e=err(s); ro.e.textContent=fmt(e*1000,2)+' mm'; ro.p.textContent=mod.v==='lin'?'b = '+fmt(P.v,3)+' kg/s':'c = '+fmt(P.v,3)+' kg/m';
    ro.dica.textContent=e<0.0005?'ótimo ajuste':e<0.0015?'razoável: o modelo descreve bem?':'ajuste ruim';
    const {ctx,w,h}=fit(c0); const ax=axes(ctx,w,h,{x0:0,x1:12,y0:-32,y1:32,xl:'t (s)',yl:'x (mm)'},C); ax.clip();
    data.forEach((v,i)=>{ if(i%3===0) dot(ctx,ax.X(i*dts),ax.Y(v*1000),1.8,C.muted); }); trace(ctx,ax,s.map(v=>Math.max(-40,Math.min(40,v*1000))),0,dts,C.signal,2); ax.unclip();
  }};
};

/* ---------- Lab 7: modelo de 1 GL ---------- */
SIMS.lab07=function(el){
  const {controls,views}=scaffold(el,'Identificação do modelo de um grau de liberdade','Lab 7');
  const S={T0:null,T1:null};
  const mass=slider(controls,{label:'Massores na roldana',min:0,max:300,step:10,value:0,fmt:v=>fmt(v,0)+' g'});
  const dm=slider(controls,{label:'Massa adicional no topo Δm',min:0.1,max:0.4,step:0.05,value:0.2,fmt:v=>fmt(v*1000,0)+' g'});
  let log;
  buttons(controls,[{label:'Registrar F e x',primary:true,on:()=>{ const F=mass.v/1000*9.81; log.add([F,(F/STR.k)*1000+0.15*gauss()],[fmt(F,3),fmt((F/STR.k)*1000+0.15*gauss(),2)]); }},
    {label:'Período sem Δm',on:()=>{ S.T0=TAU*Math.sqrt(STR.m/STR.k)*(1+0.003*gauss()); }},{label:'Período com Δm',on:()=>{ S.T1=TAU*Math.sqrt((STR.m+dm.v)/STR.k)*(1+0.003*gauss()); }}]);
  const ro=readouts(views,[['k','k (F × x)'],['T','T sem / com Δm'],['me','m_ef e k (períodos)'],['fn','f_n do modelo']]);
  const c0=canvas(views,'','F × x'); const c1=canvas(views,'','Curva prevista X/X_b do modelo');
  log=datalog(views,['F (N)','x (mm)']);
  return {canvases:[c0,c1],frame(dt,C){
    const pts=log.rows.map(r=>[r[1],r[0]]); const f=linfit(pts); ro.k.textContent=f?fmt(f.a*1000,0)+' N/m':'registre ≥ 2 pontos';
    ro.T.textContent=(S.T0?fmt(S.T0,3):'—')+' / '+(S.T1?fmt(S.T1,3):'—')+' s';
    let me=null,kd=null; if(S.T0&&S.T1){ kd=4*Math.PI**2*dm.v/(S.T1**2-S.T0**2); me=kd*S.T0**2/(4*Math.PI**2); ro.me.textContent=fmt(me,2)+' kg · '+fmt(kd,0)+' N/m'; } else ro.me.textContent='meça os dois períodos';
    const kk=kd||(f?f.a*1000:null), mm=me; ro.fn.textContent=(kk&&mm)?fmt(Math.sqrt(kk/mm)/TAU,2)+' Hz':'—';
    let {ctx,w,h}=fit(c0); let ax=axes(ctx,w,h,{x0:0,x1:Math.max(4,...pts.map(p=>p[0]))*1.1,y0:0,y1:3.2,xl:'x (mm)',yl:'F (N)'},C); pts.forEach(p=>dot(ctx,ax.X(p[0]),ax.Y(p[1]),4,C.signal)); if(f) plotFn(ctx,ax,x=>f.a*x+f.b,0,Math.max(4,...pts.map(p=>p[0]))*1.1,C.crit,1.5,[5,4]);
    ({ctx,w,h}=fit(c1)); ax=axes(ctx,w,h,{x0:0,x1:6,y0:0,y1:30,xl:'f (Hz)',yl:'X/X_b'},C);
    ctx.fillStyle=C.exciteSoft; ctx.fillRect(ax.X(1.5),ax.T,ax.X(4)-ax.X(1.5),ax.H); ctx.fillStyle=C.muted; ctx.textAlign='center'; ctx.fillText('faixa do sismo',ax.X(2.75),ax.T+12);
    if(kk&&mm){ const fn=Math.sqrt(kk/mm)/TAU, z=STR.z; ax.clip(); plotFn(ctx,ax,ff=>{ const r=ff/fn; return Math.sqrt(1+(2*z*r)**2)/Math.sqrt((1-r*r)**2+(2*z*r)**2); },0.01,6,C.signal,2.4,null,600); ax.unclip(); }
    ctx.strokeStyle=C.crit; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(2)); ctx.lineTo(ax.X(6),ax.Y(2)); ctx.stroke(); ctx.setLineDash([]);
  }};
};

/* ---------- Labs 8 e 9: alto-falante ---------- */
function speakerSim(el,phaseMode){
  const {controls,views}=scaffold(el,phaseMode?'Fase entre a base e a massa':'Curva de ressonância no alto-falante',phaseMode?'Lab 9':'Lab 8');
  const m=0.2,k=20*rnd(0.95,1.05),Xb=0.002; const w0=Math.sqrt(k/m); const O=liveOsc({keep:2500});
  const f=slider(controls,{label:'Frequência do gerador',min:0.5,max:3.5,step:0.01,value:1.0,fmt:v=>fmt(v,2)+' Hz',on:()=>{ O.since=0; }});
  const disc=selectCtl(controls,{label:'Amortecimento',options:[['0.02','sem disco (ζ ≈ 0,02)'],['0.08','com disco (ζ ≈ 0,08)']],value:'0.02',on:()=>{ O.since=0; }});
  const theo=checkbox(controls,{label:'Mostrar curva teórica',value:false});
  const log=datalog(views,phaseMode?['f (Hz)','Δt (ms)','φ (rad)','disco']:['f (Hz)','X_b (mm)','X (mm)','X/X_b','disco']);
  const meas=()=>{ const per=1/f.v; const [A,B]=O.amp(2*per); if(!phaseMode) return {A,B};
    const n=Math.min(O.hist.length,Math.round(2*per/O.dtS)); const w=TAU*f.v, t0=O.t-(n-1)*O.dtS; const pr=arr=>{ let sa=0,ca=0; arr.slice(-n).forEach((v,i)=>{ const t=t0+i*O.dtS; sa+=v*Math.sin(w*t); ca+=v*Math.cos(w*t); }); return Math.atan2(ca,sa); };
    let phi=pr(O.histB)-pr(O.hist); phi=((phi%TAU)+TAU)%TAU; return {A,B,dtm:phi/w,phi}; };
  buttons(controls,[{label:'Registrar ponto',primary:true,on:()=>{ const r=meas(); const z=disc.v==='0.08'?'sim':'não'; if(phaseMode) log.add([f.v,r.dtm,r.phi,z],[fmt(f.v,2),fmt(r.dtm*1000,0),fmt(r.phi,2),z]); else log.add([f.v,r.B,r.A,r.A/r.B,z],[fmt(f.v,2),fmt(r.B*1000,2),fmt(r.A*1000,2),fmt(r.A/r.B,2),z]); }}]);
  const ro=readouts(views,phaseMode?[['st','regime'],['dt','Δt'],['ph','φ']]:[['st','regime'],['X','X'],['r','X/X_b']]);
  const ch=chip(views); const c0=canvas(views,'','Alto-falante, mola e massa'); const c1=canvas(views,'',phaseMode?'Sinais e fase':'Pontos registrados');
  if(phaseMode) legend(views,[['--excite','base (alto-falante)'],['--signal','massa']]);
  return {canvases:[c0,c1],frame(dt,C){
    const z=+disc.v, b=2*z*Math.sqrt(k*m), wF=TAU*f.v; O.step(Math.min(dt,0.05),wF,Xb,k,m,b);
    const ready=O.since>Math.min(40,4/(z*w0)); ch.set(ready?'good':'warn',ready?'Regime permanente: pode medir':'Transitório: aguarde…');
    const r=meas(); ro.st.textContent=ready?'ok':'aguarde';
    if(phaseMode){ ro.dt.textContent=fmt(r.dtm*1000,0)+' ms'; ro.ph.textContent=fmt(r.phi,2)+' rad'; } else { ro.X.textContent=fmt(r.A*1000,1)+' mm'; ro.r.textContent=fmt(r.A/Math.max(r.B,1e-6),2); }
    let {ctx,w,h}=fit(c0); const cx=w/2, top=14, sc=Math.min(1500,(h*0.25)/Math.max(0.004,Math.abs(O.x)+0.004));
    const xb=Xb*Math.sin(wF*O.t);
    ctx.fillStyle=C.panel; ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-40,top+28-xb*sc*0); ctx.lineTo(cx+40,top+28); ctx.lineTo(cx+26,top); ctx.lineTo(cx-26,top); ctx.closePath(); ctx.fill(); ctx.stroke();
    const yh=top+30+xb*sc*0.0+(-xb)*800; ctx.fillStyle=C.excite; ctx.fillRect(cx-6,top+28,12,8+(-xb*800));
    const ys=top+36-xb*800; const ym=h*0.62-O.x*sc; drawSpring(ctx,cx,ys,cx,ym,12,10,C.signal); block(ctx,cx,ym+14,40,26,C,'m');
    ctx.fillStyle=C.muted; ctx.font=MONO; ctx.textAlign='left'; ctx.fillText('deslocamentos ampliados',8,h-8);
    ({ctx,w,h}=fit(c1));
    if(phaseMode){ const per=1/f.v, n=Math.min(O.hist.length,Math.round(2*per/O.dtS)); const a=O.hist.slice(-n).map(v=>v*1000), bb=O.histB.slice(-n).map(v=>v*1000); const yM=Math.max(2.5,...a.map(Math.abs))*1.1;
      const ax=axes(ctx,w,h,{x0:0,x1:2*per,y0:-yM,y1:yM,xl:'t (s) · últimos 2 ciclos',yl:'mm'},C); trace(ctx,ax,bb,0,O.dtS,C.excite,2); trace(ctx,ax,a,0,O.dtS,C.signal,2);
      const pts=log.rows; ctx.fillStyle=C.muted; ctx.textAlign='right'; ctx.fillText(pts.length+' pontos registrados',w-24,28);
    } else { const pts=log.rows; const yM=Math.max(5,...pts.map(p=>p[3]))*1.1; const ax=axes(ctx,w,h,{x0:0.5,x1:3.5,y0:0,y1:yM,xl:'f (Hz)',yl:'X/X_b'},C);
      if(theo.v){ [[0.02,C.muted],[0.08,C.violet]].forEach(([zz,col])=>plotFn(ctx,ax,ff=>{ const r=TAU*ff/w0; return Math.sqrt(1+(2*zz*r)**2)/Math.sqrt((1-r*r)**2+(2*zz*r)**2); },0.5,3.5,col,1.3,[5,4],500)); }
      pts.forEach(p=>dot(ctx,ax.X(p[0]),ax.Y(p[3]),4,p[4]==='sim'?C.violet:C.signal)); vline(ctx,ax,f.v,C.crit,[3,3]); }
  }};
}
SIMS.lab08=el=>speakerSim(el,false);
SIMS.lab09=function(el){ const s=speakerSim(el,true); return s; };

/* ---------- Lab 10: mesa vibratória ---------- */
SIMS.lab10=function(el){
  const {controls,views}=scaffold(el,'Mesa vibratória com a estrutura de referência','Lab 10');
  const wn=Math.sqrt(STR.k/STR.m), R=0.005; const O=liveOsc({keep:3000});
  const V=slider(controls,{label:'Tensão da fonte do motor',min:0,max:12,step:0.1,value:3,fmt:v=>fmt(v,1)+' V',on:()=>{ O.since=0; }});
  const fr=()=>0.5*V.v;
  const log=datalog(views,['f (Hz)','X_b (mm)','X (mm)','X/X_b']);
  buttons(controls,[{label:'Registrar ponto',primary:true,on:()=>{ const [A,B]=O.amp(2/Math.max(fr(),0.2)); log.add([fr(),B,A,A/B],[fmt(fr(),2),fmt(B*1000,2),fmt(A*1000,1),fmt(A/Math.max(B,1e-6),2)]); }}]);
  const ro=readouts(views,[['f','frequência (sensor de rotação)'],['X','amplitude do topo'],['r','X/X_b']]);
  const ch=chip(views); const c0=canvas(views,'','Mesa e estrutura'); const c1=canvas(views,'','Transmissibilidade medida');
  legend(views,[['--signal','pontos medidos'],['--crit','limite X/X_b = 2']]);
  return {canvases:[c0,c1],frame(dt,C){
    const wF=TAU*fr(); O.step(Math.min(dt,0.05),wF,fr()>0?R:0,STR.k,STR.m,2*STR.z*Math.sqrt(STR.k*STR.m));
    const [A,B]=O.amp(2/Math.max(fr(),0.2)); ro.f.textContent=fmt(fr(),2)+' Hz'; ro.X.textContent=fmt(A*1000,1)+' mm'; ro.r.textContent=B>0?fmt(A/B,2):'—';
    if(A>0.04) ch.set('crit','Amplitude acima do limite da ficha: DESLIGUE'); else if(O.since<3/(STR.z*wn)) ch.set('warn','Transitório: aguarde o regime'); else ch.set('good','Regime: pode registrar');
    let {ctx,w,h}=fit(c0); const base=h-34, sc=900, xb=(fr()>0?R*Math.sin(wF*O.t):0)*sc, x=O.x*sc;
    ground(ctx,40,w-20,base+18,C,false); ctx.fillStyle=C.panel; ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.fillRect(w/2-110+xb,base,220,16); ctx.strokeRect(w/2-110+xb,base,220,16);
    drawFrame(ctx,w/2,base,(h-60)/2,60,xb,x*0.4+xb*0.6,x,C);
    const mx=70,my=base-6; ctx.beginPath(); ctx.arc(mx,my,16,0,TAU); ctx.stroke(); const ang=wF*O.t; ctx.strokeStyle=C.signal; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(mx+16*Math.cos(ang),my+16*Math.sin(ang)); ctx.lineTo(w/2-110+xb,base+8); ctx.stroke();
    ({ctx,w,h}=fit(c1)); const ax=axes(ctx,w,h,{x0:0,x1:6,y0:0,y1:Math.max(8,...log.rows.map(r=>r[3]))*1.1,xl:'f (Hz)',yl:'X/X_b'},C);
    ctx.fillStyle=C.exciteSoft; ctx.fillRect(ax.X(1.5),ax.T,ax.X(4)-ax.X(1.5),ax.H);
    ctx.strokeStyle=C.crit; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(2)); ctx.lineTo(ax.X(6),ax.Y(2)); ctx.stroke(); ctx.setLineDash([]);
    log.rows.forEach(r=>dot(ctx,ax.X(r[0]),ax.Y(r[3]),4,C.signal)); vline(ctx,ax,fr(),C.muted,[3,3]);
  }};
};

/* ---------- Lab 11: impacto e espectro ---------- */
SIMS.lab11=function(el){
  const {controls,views}=scaffold(el,'Ensaio de impacto e espectro','Lab 11');
  const modes=[{f:rnd(3.6,4.4),z:0.012,a:1},{f:rnd(23,27),z:0.015,a:0.6},{f:rnd(64,72),z:0.02,a:0.4}]; const fs=200, N=1024; const S={x:null};
  const tip=selectCtl(controls,{label:'Ponta do martelo',options:[['aco','dura (≈ 1 ms)'],['bor','borracha (≈ 30 ms)']],value:'aco'});
  const dbl=checkbox(controls,{label:'Golpe com repique (erro comum)',value:false});
  buttons(controls,[{label:'Golpear',primary:true,on:()=>{
    const td=tip.v==='aco'?0.001:0.03; const F=t=>{ let s=0; [[0,1]].concat(dbl.v?[[0.03,0.6]]:[]).forEach(([t0,a])=>{ const u=t-t0; if(u>=0&&u<=td) s+=a*Math.sin(Math.PI*u/td); }); return s; };
    const x=new Array(N).fill(0); modes.forEach(md=>{ const w=TAU*md.f, wd=w*Math.sqrt(1-md.z*md.z); let q=0,v=0; const h=1/fs/20;
      for(let i=0;i<N;i++){ x[i]+=md.a*(-2*md.z*w*v-w*w*q)/40; for(let j=0;j<20;j++){ const t=i/fs+j*h; const a=F(t)*300-2*md.z*w*v-w*w*q; v+=a*h; q+=v*h; } } });
    S.x=x.map(v=>v+0.002*gauss()); }}]);
  const ro=readouts(views,[['f1','pico 1'],['f2','pico 2'],['f3','pico 3']]);
  const c0=canvas(views,'','Registro do sensor'); const c1=canvas(views,'','Espectro (DFT)');
  return {canvases:[c0,c1],frame(dt,C){
    let {ctx,w,h}=fit(c0); const x=S.x||[]; const M=Math.max(0.01,...x.map(Math.abs)); let ax=axes(ctx,w,h,{x0:0,x1:N/fs,y0:-M*1.1,y1:M*1.1,xl:'t (s)',yl:'aceleração (u.a.)'},C); if(x.length){ ax.clip(); trace(ctx,ax,x,0,1/fs,C.signal,1.2); ax.unclip(); }
    ({ctx,w,h}=fit(c1)); if(!x.length){ axes(ctx,w,h,{x0:0,x1:100,y0:0,y1:1,xl:'f (Hz)'},C); ['f1','f2','f3'].forEach(k=>ro[k].textContent='—'); return; }
    if(!S.spec||S.specOf!==S.x){ const sp=[]; for(let kk=0;kk<=N/2;kk++){ let re=0,im=0; for(let i=0;i<N;i++){ const a=TAU*kk*i/N; re+=x[i]*Math.cos(a); im-=x[i]*Math.sin(a); } sp.push(Math.hypot(re,im)); } S.spec=sp; S.specOf=S.x; }
    const sp=S.spec, mx=Math.max(...sp); ax=axes(ctx,w,h,{x0:0,x1:100,y0:0,y1:1.05,xl:'f (Hz) · resolução '+fmt(fs/N,2)+' Hz',yl:'|X(f)| normalizado'},C);
    ctx.strokeStyle=C.signal; ctx.lineWidth=1.6; ctx.beginPath(); sp.forEach((v,i)=>{ const X=ax.X(i*fs/N),Y=ax.Y(v/mx); i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }); ctx.stroke();
    const pk=[]; for(let i=8;i<sp.length-2;i++) if(sp[i]>sp[i-1]&&sp[i]>=sp[i+1]&&sp[i]>0.04*mx) pk.push(i); pk.sort((a,b)=>sp[b]-sp[a]); const top=pk.slice(0,3).sort((a,b)=>a-b);
    ['f1','f2','f3'].forEach((kk,i)=>{ ro[kk].textContent=top[i]!=null?fmt(top[i]*fs/N,1)+' Hz':'não excitado'; if(top[i]!=null) dot(ctx,ax.X(top[i]*fs/N),ax.Y(sp[top[i]]/mx),4,C.crit); });
  }};
};

/* ---------- Lab 12: corda ---------- */
SIMS.lab12=function(el){
  const {controls,views}=scaffold(el,'Ondas estacionárias na linha de náilon','Lab 12');
  const Lc=1.2; const S={t:0};
  const lin=selectCtl(controls,{label:'Linha',options:[['0.30','náilon 0,30 mm'],['0.50','náilon 0,50 mm'],['0.90','náilon 0,90 mm']],value:'0.50'});
  const M=slider(controls,{label:'Massa pendurada',min:0.05,max:0.5,step:0.01,value:0.2,fmt:v=>fmt(v*1000,0)+' g'});
  const f=slider(controls,{label:'Frequência do gerador',min:5,max:250,step:0.1,value:30,fmt:v=>fmt(v,1)+' Hz'});
  const mu=()=>1150*Math.PI*(+lin.v/2000)**2*1.05, v=()=>Math.sqrt(M.v*9.81/mu());
  const log=datalog(views,['n (ventres)','f (Hz)','T (N)','linha']);
  buttons(controls,[{label:'Registrar ressonância',primary:true,on:()=>{ const n=Math.max(1,Math.round(2*Lc*f.v/v())); log.add([n,f.v,M.v*9.81,lin.v],[n,fmt(f.v,1),fmt(M.v*9.81,2),lin.v+' mm']); }}]);
  const ro=readouts(views,[['amp','amplitude no ventre'],['n','ventres visíveis'],['vv','v (do ajuste f × n)']]);
  const c0=canvas(views,'','Linha vibrando'); const c1=canvas(views,'','f_n × n');
  return {canvases:[c0,c1],frame(dt,C){
    S.t+=dt; const vv=v(), z=0.008; let shape=x=>0, amax=0; const terms=[]; for(let n=1;n<=12;n++){ const fn=n*vv/(2*Lc), r=f.v/fn; const A=1/(n*Math.sqrt((1-r*r)**2+(2*z*r)**2)); terms.push([n,A]); }
    shape=x=>terms.reduce((s,[n,A])=>s+A*Math.sin(n*Math.PI*x/Lc),0); for(let i=0;i<=60;i++) amax=Math.max(amax,Math.abs(shape(Lc*i/60)));
    const dom=terms.reduce((a,b)=>b[1]>a[1]?b:a); ro.amp.textContent=fmt(Math.min(amax,99)*0.5,1)+' mm (rel.)'; ro.n.textContent=amax>8?dom[0]:'—';
    let {ctx,w,h}=fit(c0); const x0=40,x1=w-60,yc=h/2, sc=Math.min(h*0.4,amax*4)/Math.max(amax,1e-6), ph=Math.cos(TAU*Math.min(f.v,6)*S.t);
    ctx.fillStyle=C.excite; ctx.fillRect(x0-14,yc-16,14,32); ctx.beginPath(); ctx.arc(x1+10,yc+10,10,0,TAU); ctx.strokeStyle=C.ink; ctx.lineWidth=2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x1+20,yc+10); ctx.lineTo(x1+20,h-20); ctx.stroke(); block(ctx,x1+20,h-30,22,18,C);
    ctx.strokeStyle=C.signal; ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<=200;i++){ const x=Lc*i/200, y=yc-shape(x)*sc*ph; i?ctx.lineTo(x0+(x1-x0)*i/200,y):ctx.moveTo(x0,y);} ctx.stroke();
    ctx.globalAlpha=0.25; ctx.beginPath(); for(let i=0;i<=200;i++){ const x=Lc*i/200, y=yc+shape(x)*sc; i?ctx.lineTo(x0+(x1-x0)*i/200,y):ctx.moveTo(x0,y);} ctx.stroke(); ctx.globalAlpha=1;
    ({ctx,w,h}=fit(c1)); const pts=log.rows.filter(r=>r[3]===lin.v&&Math.abs(r[2]-M.v*9.81)<1e-6); const ax=axes(ctx,w,h,{x0:0,x1:8,y0:0,y1:260,xstep:1,xl:'n',yl:'f (Hz)'},C);
    pts.forEach(r=>dot(ctx,ax.X(r[0]),ax.Y(r[1]),4,C.signal)); const fl=linfit(pts.map(r=>[r[0],r[1]])); if(fl&&pts.length>=2){ plotFn(ctx,ax,x=>fl.a*x+fl.b,0,8,C.crit,1.5,[5,4]); ro.vv.textContent=fmt(fl.a*2*Lc,1)+' m/s'; } else ro.vv.textContent='registre ≥ 2 modos (mesma linha e massa)';
  }};
};

/* ---------- Lab 13: estabilização (n GL) ---------- */
function solveN(A,bv){ const n=bv.length; const M=A.map((r,i)=>[...r,bv[i]]); for(let c=0;c<n;c++){ let p=c; for(let r=c+1;r<n;r++) if(cabs(M[r][c])>cabs(M[p][c])) p=r; [M[c],M[p]]=[M[p],M[c]]; for(let r=c+1;r<n;r++){ const f=cdiv(M[r][c],M[c][c]); for(let k=c;k<=n;k++) M[r][k]=csub(M[r][k],cmul(f,M[c][k])); } } const x=new Array(n); for(let r=n-1;r>=0;r--){ let s=M[r][n]; for(let k=r+1;k<n;k++) s=csub(s,cmul(M[r][k],x[k])); x[r]=cdiv(s,M[r][r]); } return x; }
/* sistema em cadeia: elementos [k,c] ligando nó i-1 a i (nó 0 = base); extras: [i,j,k,c] */
function chainFRF(ms,links,w){ const n=ms.length; const A=[...Array(n)].map(()=>[...Array(n)].map(()=>Cx(0))); const b=[...Array(n)].map(()=>Cx(0));
  links.forEach(([i,j,k,c])=>{ const z=Cx(k,w*c); if(i>=1) A[i-1][i-1]=cadd(A[i-1][i-1],z); A[j-1][j-1]=cadd(A[j-1][j-1],z); if(i>=1){ A[i-1][j-1]=csub(A[i-1][j-1],z); A[j-1][i-1]=csub(A[j-1][i-1],z); } else b[j-1]=cadd(b[j-1],z); });
  ms.forEach((m,i)=>{ A[i][i]=cadd(A[i][i],Cx(-w*w*m)); }); return solveN(A,b); }
SIMS.lab13=function(el){
  const {controls,views}=scaffold(el,'Estratégias de estabilização','Lab 13');
  const m=0.5,k=400,z0=0.02;
  const dg=checkbox(controls,{label:'Diagonais nos dois andares (rigidez × 6)',value:false});
  const ds=checkbox(controls,{label:'Amortecedores entre andares (ζ → 10 %)',value:false});
  const am=checkbox(controls,{label:'AMS no topo (μ = 5 %, sintonia ótima)',value:false});
  const iso=checkbox(controls,{label:'Isolamento de base (f ≈ 0,7 Hz, ζ = 10 %)',value:false});
  const fb=slider(controls,{label:'Frequência da mesa',min:0.2,max:8,step:0.02,value:2,fmt:v=>fmt(v,2)+' Hz'});
  const ro=readouts(views,[['mx','maior X/X_b na faixa'],['add','massa adicionada'],['f1','1º modo']]);
  const ch=chip(views); const c0=canvas(views,'','X/X_b do topo × frequência');
  legend(views,[['--line','estrutura de referência'],['--signal','configuração atual'],['--crit','critério X/X_b = 2']]);
  const build=(ref)=>{ const kk=k*(!ref&&dg.v?6:1), zz=!ref&&ds.v?0.1:z0; const cc=2*zz*Math.sqrt(kk*m); const ms=[], L=[]; let top, added=0;
    if(!ref&&iso.v){ const mb=0.5; ms.push(mb); added+=mb; const Mt=mb+2*m+(am.v?0.05:0); const kb=Mt*(TAU*0.7)**2; L.push([0,1,kb,2*0.1*Math.sqrt(kb*Mt)]); L.push([1,2,kk,cc]); L.push([2,3,kk,cc]); ms.push(m,m); top=3; }
    else { ms.push(m,m); L.push([0,1,kk,cc]); L.push([1,2,kk,cc]); top=2; }
    if(!ref&&am.v){ const mu=0.05, Meff=m*1.4; const ma=mu*Meff; const [w1]=modes2(m,m,kk,kk); const fa=w1/(1+mu); const ka=ma*fa*fa, ca=2*Math.sqrt(3*mu/(8*(1+mu)**3))*Math.sqrt(ka*ma); ms.push(ma); L.push([top,ms.length,ka,ca]); added+=ma; }
    return {ms,L,top,added}; };
  return {canvases:[c0],frame(dt,C){
    const R=build(true), S=build(false); const resp=(Q,ff)=>cabs(chainFRF(Q.ms,Q.L,TAU*ff)[Q.top-1]);
    let mx=0; for(let i=0;i<=200;i++){ const ff=1.5+2.5*i/200; mx=Math.max(mx,resp(S,ff)); }
    ro.mx.textContent=fmt(mx,2); ro.add.textContent=fmt(S.added*1000,0)+' g ('+fmt(S.added/(2*m)*100,1)+' %)'; const kk=k*(dg.v?6:1); ro.f1.textContent=iso.v?'≈ 0,7 Hz (isolador)':fmt(modes2(m,m,kk,kk)[0]/TAU,2)+' Hz';
    ch.set(mx<=2?'good':'crit',mx<=2?'Passa no critério':'Não passa: X/X_b > 2 na faixa');
    const {ctx,w,h}=fit(c0); const ax=axes(ctx,w,h,{x0:0,x1:8,y0:0,y1:30,xl:'f (Hz)',yl:'X/X_b (topo)'},C);
    ctx.fillStyle=C.exciteSoft; ctx.fillRect(ax.X(1.5),ax.T,ax.X(4)-ax.X(1.5),ax.H); ctx.fillStyle=C.muted; ctx.textAlign='center'; ctx.fillText('faixa do sismo',ax.X(2.75),ax.T+12);
    ax.clip(); plotFn(ctx,ax,ff=>resp(R,ff),0.02,8,C.line,2,null,500); plotFn(ctx,ax,ff=>resp(S,ff),0.02,8,C.signal,2.6,null,500); ax.unclip();
    ctx.strokeStyle=C.crit; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(ax.X(0),ax.Y(2)); ctx.lineTo(ax.X(8),ax.Y(2)); ctx.stroke(); ctx.setLineDash([]); vline(ctx,ax,fb.v,C.muted,[3,3]);
    ctx.fillStyle=C.ink; ctx.textAlign='right'; ctx.fillText('na frequência da mesa: '+fmt(resp(S,fb.v),2)+'×',w-24,ax.T+28);
  }};
};

/* ---------- Lab 14: cronômetro da apresentação e checagem do critério ---------- */
SIMS.lab14=function(el){
  const {controls,views}=scaffold(el,'Ensaio da apresentação e do critério','Lab 14');
  const SEG=[['Apresentação',480],['Demo',120],['Arguição',300],['Individual',180]]; const S={t:0,run:false};
  buttons(controls,[{label:'Iniciar / pausar',primary:true,on:()=>{ S.run=!S.run; }},{label:'Zerar',on:()=>{ S.t=0; S.run=false; }}]);
  const fn=slider(controls,{label:'f_n da sua estrutura final',min:0.5,max:10,step:0.05,value:6,fmt:v=>fmt(v,2)+' Hz'});
  const zz=slider(controls,{label:'ζ da sua estrutura final',min:0.5,max:20,step:0.5,value:2,fmt:v=>fmt(v,1)+' %'});
  const ro=readouts(views,[['seg','etapa atual'],['rest','tempo restante'],['crit','pior X/X_b na faixa 1,5–4 Hz']]);
  const ch=chip(views); const c0=canvas(views,'','Linha do tempo');
  return {canvases:[c0],frame(dt,C){
    if(S.run) S.t+=dt; let acc=0,cur=SEG.length-1; for(let i=0;i<SEG.length;i++){ if(S.t<acc+SEG[i][1]){ cur=i; break; } acc+=SEG[i][1]; }
    const rest=Math.max(0,acc+SEG[cur][1]-S.t); ro.seg.textContent=SEG[cur][0]; ro.rest.textContent=Math.floor(rest/60)+':'+String(Math.floor(rest%60)).padStart(2,'0');
    let mx=0; const z=zz.v/100; for(let i=0;i<=200;i++){ const r=(1.5+2.5*i/200)/fn.v; mx=Math.max(mx,Math.sqrt(1+(2*z*r)**2)/Math.sqrt((1-r*r)**2+(2*z*r)**2)); } ro.crit.textContent=fmt(mx,2);
    ch.set(mx<=2?'good':'crit',mx<=2?'Critério atendido (modelo de 1 GL)':'Critério não atendido');
    const {ctx,w,h}=fit(c0); const tot=SEG.reduce((s,x)=>s+x[1],0), x0=20, W=w-40; let x=x0; const cols=[C.signal,C.excite,C.violet,C.crit];
    SEG.forEach(([t,d],i)=>{ const ww=W*d/tot; ctx.fillStyle=cols[i]; ctx.globalAlpha=i===cur?0.9:0.3; ctx.fillRect(x,h/2-20,ww-4,40); ctx.globalAlpha=1; ctx.fillStyle=C.ink; ctx.font=MONO; ctx.textAlign='center'; ctx.fillText(t,x+ww/2,h/2+38); ctx.fillText(d/60+' min',x+ww/2,h/2-28); x+=ww; });
    const px=x0+W*Math.min(1,S.t/tot); ctx.strokeStyle=C.ink; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(px,h/2-26); ctx.lineTo(px,h/2+26); ctx.stroke();
  }};
};

/* ---------- Lab 15: pêndulos acoplados ---------- */
SIMS.lab15=function(el){
  const {controls,views}=scaffold(el,'Pêndulos acoplados: modos e batimento','Lab 15');
  const S={s:[0,0,0,0],t:0,h1:[],h2:[]}; const m=0.1;
  const L=slider(controls,{label:'Comprimento dos pêndulos',min:0.3,max:1.2,step:0.01,value:0.6,fmt:v=>fmt(v,2)+' m'});
  const k=slider(controls,{label:'Rigidez do acoplamento',min:0.05,max:3,step:0.05,value:0.4,fmt:v=>fmt(v,2)+' N/m'});
  const start=a=>{ S.s=a; S.t=0; S.next=0; S.h1=[]; S.h2=[]; };
  buttons(controls,[{label:'Em fase',on:()=>start([0.15,0,0.15,0])},{label:'Em oposição',on:()=>start([0.15,0,-0.15,0])},{label:'Soltar só o 1',primary:true,on:()=>start([0.15,0,0,0])}]);
  const ro=readouts(views,[['T1','T em fase'],['T2','T em oposição'],['Tb','troca completa de energia']]);
  const c0=canvas(views,'','Pêndulos'); const c1=canvas(views,'','x₁ e x₂ × tempo'); legend(views,[['--signal','pêndulo 1'],['--excite','pêndulo 2']]);
  start([0.15,0,0,0]);
  return {canvases:[c0,c1],frame(dt,C){
    const g=9.81, w1=Math.sqrt(g/L.v), w2=Math.sqrt(g/L.v+2*k.v/m); ro.T1.textContent=fmt(TAU/w1,3)+' s'; ro.T2.textContent=fmt(TAU/w2,3)+' s'; ro.Tb.textContent=fmt(Math.PI/(w2-w1),1)+' s';
    const der=(t,s)=>[s[1],-(g/L.v)*s[0]-(k.v/m)*(s[0]-s[2]),s[3],-(g/L.v)*s[2]-(k.v/m)*(s[2]-s[0])]; const n=Math.ceil(dt/0.002); for(let i=0;i<n;i++){ rk4(S.s,der,S.t,dt/n); S.t+=dt/n; }
    while((S.next||0)<=S.t){ S.next=(S.next||0)+1/30; S.h1.push(S.s[0]); S.h2.push(S.s[2]); } if(S.h1.length>900){ S.h1.splice(0,S.h1.length-900); S.h2.splice(0,S.h2.length-900); }
    let {ctx,w,h}=fit(c0); const top=14, Lp=h-50, sc=Lp/L.v; const xa=w/2-70, xb=w/2+70; ctx.strokeStyle=C.ink; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(xa-50,top); ctx.lineTo(xb+50,top); ctx.stroke();
    const p1=[xa+S.s[0]*sc*0.9,top+Lp], p2=[xb+S.s[2]*sc*0.9,top+Lp]; ctx.lineWidth=1.5; [[xa,p1],[xb,p2]].forEach(([x,p])=>{ ctx.beginPath(); ctx.moveTo(x,top); ctx.lineTo(p[0],p[1]); ctx.stroke(); });
    const q=0.55; drawSpring(ctx,xa+(p1[0]-xa)*q,top+Lp*q,xb+(p2[0]-xb)*q,top+Lp*q,8,6,C.muted); dot(ctx,p1[0],p1[1],12,C.signal); dot(ctx,p2[0],p2[1],12,C.excite);
    ({ctx,w,h}=fit(c1)); const ax=axes(ctx,w,h,{x0:0,x1:30,y0:-0.2,y1:0.2,xl:'t (s) · últimos 30 s',yl:'x (m)'},C); trace(ctx,ax,S.h1,0,1/30,C.signal,1.4); trace(ctx,ax,S.h2,0,1/30,C.excite,1.4);
  }};
};
