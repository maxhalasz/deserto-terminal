/* Nivel baixo do weather deck (+46 m) e Heliporto A (+64 m): desenho de cada sala. Carrega DEPOIS de station-eq-rooms.js.
   O patio de carga (wd3) e desenhado como mapa de esconde-esconde: containers em blocos com becos de 1 m, corredores de 3 m que se cruzam,
   uma zona aberta no cruzamento (a de descarga do guindaste), um canto sem luz, containers de porta aberta e vigas de passarela por cima.
   Convencoes de leitura (nao ha legenda no terminal):
     moldura dupla = container empilhado em 2, com X = em 3; porta aberta = duas folhas em funil no fim do container; circulo tracejado = poste de luz.
   Coordenadas locais da sala (origem no canto NO, metros). Mesmas regras de station-eq-rooms.js (tools/_verify/validate_rooms.js). */
(function(){
const SYM=window.STATION_SYM,ROOMS=window.STATION_ROOMS,Q=window.STATION_EQ_ROOM;
const mn=Math.min,mx=Math.max,PI=Math.PI;

/* ---------------- simbolos novos ---------------- */
/* container ISO: o=door lado da porta (padrao: e na horizontal, s na vertical), h=altura da pilha (2 ou 3), open=porta aberta, reefer, cabin */
SYM.cont=(a,x,y,w,h,o)=>{const H=w>=h,L=H?w:h,n=mx(5,Math.round(L/.5)),de=o.door||(H?'e':'s');
  a.rc(x,y,w,h,0,1,o.dash);
  for(let i=1;i<n;i++){const p=i*L/n;if(o.cabin)break;H?a.ln(x+p,y+.16,x+p,y+h-.16):a.ln(x+.16,y+p,x+w-.16,y+p);}
  if(o.cabin){/* cabine portatil: janelas na face maior e degraus na porta */
    const nw=mx(2,Math.round(L/1.8)),ws=L/nw;for(let i=0;i<nw;i++){const c=(i+.5)*ws;H?a.rc(x+c-.45,y+.22,.9,.28,0,0):a.rc(x+.22,y+c-.45,.28,.9,0,0);}
    if(de==='e')a.rc(x+w,y+h*.3,.5,h*.4,0,1);else if(de==='w')a.rc(x-.5,y+h*.3,.5,h*.4,0,1);else if(de==='s')a.rc(x+w*.3,y+h,w*.4,.5,0,1);else a.rc(x+w*.3,y-.5,w*.4,.5,0,1);}
  if(!o.cabin){[[x,y],[x+w-.28,y],[x,y+h-.28],[x+w-.28,y+h-.28]].forEach(p=>a.rc(p[0],p[1],.28,.28,0,0));
    if(de==='e')a.ln(x+w-.45,y,x+w-.45,y+h);else if(de==='w')a.ln(x+.45,y,x+.45,y+h);else if(de==='s')a.ln(x,y+h-.45,x+w,y+h-.45);else a.ln(x,y+.45,x+w,y+.45);}
  if(o.h>=2)a.rc(x+.2,y+.2,w-.4,h-.4,0,0,1);
  if(o.h>=3){a.ln(x+.2,y+.2,x+w-.2,y+h-.2);a.ln(x+w-.2,y+.2,x+.2,y+h-.2);}
  if(o.reefer){/* unidade de refrigeracao no lado oposto a porta */
    const u=.9,ux=de==='e'?x+.15:de==='w'?x+w-u-.15:x+(w-u)/2,uy=de==='s'?y+.15:de==='n'?y+h-u-.15:y+(h-u)/2;
    a.rc(ux,uy,u,u,0,1);a.ci(ux+u/2,uy+u/2,u*.32,0);a.ci(ux+u/2,uy+u/2,u*.1,1);}
  if(o.open){/* porta aberta: duas folhas em funil e o interior tracejado */
    a.rc(x+.3,y+.3,w-.6,h-.6,0,0,1);const k=o.k||.85;
    if(de==='e'){a.ln(x+w,y,x+w+k,y-k);a.ln(x+w,y+h,x+w+k,y+h+k);}
    else if(de==='w'){a.ln(x,y,x-k,y-k);a.ln(x,y+h,x-k,y+h+k);}
    else if(de==='s'){a.ln(x,y+h,x-k,y+h+k);a.ln(x+w,y+h,x+w+k,y+h+k);}
    else{a.ln(x,y,x-k,y-k);a.ln(x+w,y,x+w+k,y-k);}}};
/* pilha de tubos em berco */
SYM.pipes=(a,x,y,w,h)=>{const H=w>=h,T=H?h:w,L=H?w:h,n=mx(3,Math.round(T/.32));a.rc(x,y,w,h,0,0);
  for(let i=1;i<n;i++){const p=i*T/n;H?a.ln(x,y+p,x+w,y+p):a.ln(x+p,y,x+p,y+h);}
  [.1,.5,.9].forEach(f=>{const q=L*f;H?a.rc(x+q-.12,y,.24,h,0,1):a.rc(x,y+q-.12,w,.24,0,1);});};
/* cesta de carga offshore */
SYM.basket=(a,x,y,w,h)=>{a.rc(x,y,w,h,.05);a.rc(x+.16,y+.16,w-.32,h-.32,0,0,1);a.ln(x+.16,y+.16,x+w-.16,y+h-.16);a.ln(x+w-.16,y+.16,x+.16,y+h-.16);
  [[x+.08,y+.08],[x+w-.08,y+.08],[x+.08,y+h-.08],[x+w-.08,y+h-.08]].forEach(p=>a.ci(p[0],p[1],.1,1));};
/* lona sobre um monte de material */
SYM.tarp=(a,x,y,w,h)=>{a.pl([x+.1,y+h*.3,x+w*.25,y+.05,x+w*.62,y+h*.12,x+w*.95,y+h*.3,x+w-.05,y+h*.7,x+w*.7,y+h-.05,x+w*.3,y+h*.92,x+.05,y+h*.7],1,0);
  a.ln(x+w*.25,y+.05,x+w*.45,y+h*.6);a.ln(x+w*.62,y+h*.12,x+w*.5,y+h*.55);a.ln(x+w*.45,y+h*.6,x+w*.3,y+h*.92);a.ln(x+w*.5,y+h*.55,x+w*.7,y+h-.05);};
/* chamine de escapamento (vista de cima) */
SYM.exh=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,0);a.ci(cx,cy,r*.74,1);a.ci(cx,cy,r*.3,0);
  for(let k=0;k<4;k++){const t=k*PI/2+PI/4;a.ln(cx+Math.cos(t)*r*.3,cy+Math.sin(t)*r*.3,cx+Math.cos(t)*r*.74,cy+Math.sin(t)*r*.74);}};
/* helideck: circulo de pouso, luzes de perimetro, H, circulo de toque e canhoes de espuma */
SYM.heliA=(a,x,y,w,h)=>{const R=mn(w,h)/2,cx=x+w/2,cy=y+h/2;
  a.ci(cx,cy,R*.97,0,1);a.ci(cx,cy,R*.64,0);
  for(let k=0;k<24;k++){const t=k*PI/12;a.ci(cx+Math.cos(t)*R*.9,cy+Math.sin(t)*R*.9,.13,1);}
  const hw=R*.5,hh=R*.62,t=hw*.2;a.rc(cx-hw/2,cy-hh/2,t,hh,0,1);a.rc(cx+hw/2-t,cy-hh/2,t,hh,0,1);a.rc(cx-hw/2+t,cy-t/2,hw-2*t,t,0,1);
  [PI*.25,PI*.75,PI*1.5].forEach(g=>{const px=cx+Math.cos(g)*R*.95,py=cy+Math.sin(g)*R*.95;a.rc(px-.35,py-.35,.7,.7,0,1);});
  /* marca de peso maximo e setor sem obstaculo */
  a.ci(cx+R*.45,cy-R*.62,.38,0);a.ci(cx-R*.45,cy-R*.62,.38,0);};

/* ---------------- ligacao com o renderer (igual a station-eq-rooms.js) ---------------- */
const draw=R=>function(room,a){if(R.fl&&a.floor)a.floor(R.fl);R.it.forEach(i=>{if(i[0]==='pipe'){a.pl(i[1],0,0,0,1);return;}const f=SYM[i[0]];if(f)f(a,i[1],i[2],i[3],i[4],i[5]||{});});};
const r=(id,it,o)=>{const def=Object.assign({it:it},o||{});ROOMS[id]=def;const f=draw(def);f.noclip=true;f.lp=def.lp;Q[id]=f;};
const rep=(s,n,x,y,w,h,dx,dy,o)=>Array.from({length:n},(_,i)=>[s,x+i*dx,y+i*dy,w,h,o?Object.assign({},o):undefined]);
const C20=(x,y,o)=>['cont',x,y,6.1,2.45,o||{}],C20V=(x,y,o)=>['cont',x,y,2.45,6.1,Object.assign({},o||{})],C40=(x,y,o)=>['cont',x,y,12.2,2.45,o||{}];

/* ================= PATIO DE CARGA (wd3, 54 x 30 m, +46 m) =================
   Corredores de 3 m (cruz central, sob a passarela norte-sul) dividem o patio em quatro quadrantes. Dentro de cada um os containers deixam becos de ~1 m.
   Faixas sob as passarelas (anel de 3 m em volta e cruzamento) levam so material baixo: paletes, tambores, tubos, carretéis. */
r('wd3',[
  /* ---- quadrante NO: becos apertados, fim cego a oeste, container de porta aberta ---- */
  C40(3.5,3.5,{h:2}),C20(16.7,3.5,{open:1}),
  C20V(3.5,7.0,{}),C20(7.0,7.0,{h:2}),C20(14.1,7.0,{open:1,door:'w'}),
  C40(7.0,10.4,{}),['ibc',20.4,10.4,1.25,1.25],['ibc',21.8,10.4,1.25,1.25],['pallet',20.4,11.9,2.7,1.0],['lamp',21.6,7.0,.7,.7],
  /* ---- quadrante NE: containers frigorificos e de ferramentas, bacia de tambores ---- */
  C20(28.0,3.5,{reefer:1}),C20(35.1,3.5,{h:2}),C20(42.2,3.5,{open:1}),
  C20V(28.0,7.0,{}),C40(31.5,7.0,{}),
  C20(31.5,10.4,{open:1,door:'w'}),C20(38.6,10.4,{h:3}),['bund',45.7,7.0,2.8,2.8],['lamp',44.9,11.4,.7,.7],
  /* ---- quadrante SO: container em L, pilha de lona, ibcs ---- */
  C40(3.5,17.0,{}),['cont',21.0,17.0,2.45,6.1,{open:1}],
  ['cont',3.5,20.4,2.45,6.1,{h:2}],C40(7.0,20.4,{}),C20(7.0,23.9,{open:1}),C20(14.1,23.9,{h:2}),
  ['ibc',16.8,17.2,1.25,1.25],['ibc',18.2,17.2,1.25,1.25],['tarp',20.6,23.8,2.8,2.6],
  /* ---- quadrante SE: canto sem luz, a escritorio portatil, becos que se fecham ---- */
  C20(28.0,17.0,{cabin:1}),C20(35.1,17.0,{open:1}),C20(42.2,17.0,{h:2}),
  C40(28.0,20.4,{h:2}),['cont',41.2,20.4,2.45,6.1,{open:1}],['cont',44.7,20.4,2.45,6.1,{}],
  C20(27.8,23.9,{open:1}),C20(34.9,23.9,{h:3}),
  /* ---- cruzamento central: zona de descarga do guindaste, aberta de proposito ---- */
  ['yellow',20.0,10.4,14.0,9.0,{fl:1}],['lamp',34.4,19.65,.7,.7],['lamp',20.3,19.9,.7,.7],
  /* ---- sob a passarela norte ---- */
  ['pipes',3.6,.45,10.5,1.9],['reel',14.8,.45,2.2,2.2],['reel',17.3,.45,2.2,2.2],['drums',20.1,.5,3.2,2.0,{s:.8}],
  ['pallet',28.2,.5,2.4,2.2],['pallet',31.0,.5,2.4,2.2],['crate',34.0,.5,2.2,2.2],['sacks',37.0,.5,3.4,2.0],['pipes',41.5,.45,9.0,1.9],
  /* ---- sob a passarela oeste ---- */
  ['pallet',.4,3.4,2.2,1.5],['pallet',.4,10.3,2.2,2.0],['sacks',.4,12.7,2.2,1.8],['crate',.4,17.7,2.2,2.2],['crate',.4,20.3,2.2,2.2],['pallet',.4,22.9,2.2,2.5],
  /* ---- sob a passarela leste ---- */
  ['drums',49.4,4.3,2.5,3.2,{s:.8}],['pallet',49.4,13.4,2.4,2.4],['crate',49.4,17.9,2.4,2.4],['pallet',49.4,20.9,2.4,2.5],
  /* ---- sob a passarela sul ---- */
  ['pallet',4.0,27.4,2.4,2.2],['pallet',6.9,27.4,2.4,2.2],['crate',10.0,27.4,2.2,2.2],['drums',12.8,27.4,3.2,2.2,{s:.8}],['pipes',17.0,27.5,6.0,2.0],
  ['pallet',29.0,27.4,2.4,2.2],['crate',32.0,27.4,2.2,2.2],['reel',35.0,27.2,2.4,2.4],['reel',38.0,27.2,2.4,2.4],['sacks',41.2,27.9,3.6,1.6],['pallet',45.5,27.4,2.4,2.2]
],{lp:[30.6,15.2,2]});

/* ================= area de cestas (wd_bsk, 10 x 9) ================= */
r('wd_bsk',[
  ['basket',.6,.6,2.6,2.6],['basket',3.7,.6,2.6,2.6],['basket',6.8,.6,2.6,2.6],
  ['pallet',.6,3.8,2.4,1.6],['crate',3.5,3.8,1.8,1.6],['sacks',6.4,3.8,3.0,1.5],
  ['drums',.6,7.0,3.0,1.6,{s:.8}],['yellow',3.9,6.7,5.5,2.0,{fl:1}]
],{lp:[6.6,7.3,2]});

/* ================= tubulares (wd_tub, 24 x 5) ================= */
r('wd_tub',[
  ['pipes',.6,.5,11.0,1.8],['pipes',12.4,.5,10.9,1.8],['pipes',.6,2.9,6.2,1.7],['pipes',7.2,2.9,5.6,1.7],
  ['pallet',24.2,.5,2.4,2.0],['pallet',24.2,2.9,2.4,1.5]
],{lp:[18.6,3.8,1]});

/* ================= fileira de containers norte (wd_nrow, 27 x 5) ================= */
r('wd_nrow',[
  C20(.6,.75,{reefer:1}),C20(7.7,.75,{open:1,k:.45}),C20(14.8,.75,{cabin:1}),['genset',21.9,.75,4.6,2.45,{}],
  ['pallet',.6,3.6,2.4,1.0],['pallet',3.4,3.6,2.4,1.0],['crate',6.5,3.6,1.0,1.0]
],{lp:[17,4.4,1]});

/* ================= pátio de quimicos (wd_chem, 27 x 9) ================= */
r('wd_chem',[
  ['yellow',.4,.4,12.8,4.2,{fl:1}],['bund',.7,.7,5.7,3.6],['bund',7.0,.7,5.7,3.6],
  ...rep('ibc',4,13.7,.7,1.3,1.3,1.5,0),...rep('ibc',4,13.7,2.4,1.3,1.3,1.5,0),
  C20(20.2,1.2,{open:1,door:'w'}),
  ['bund',.7,5.4,5.7,3.0],['tank',7.2,5.2,3.2,3.2],['pallet',11.5,5.6,3.0,2.4],['sacks',15.0,5.6,3.6,2.4],['eyewash',18.9,5.8,.8,.8]
],{lp:[23.2,7.0,2]});

/* ================= cilindros de gas (wd_gas, 10 x 5) ================= */
r('wd_gas',[
  ['cyls',.6,.5,4.2,2.0,{s:.7}],['cyls',5.2,.5,4.2,2.0,{s:.7}],['fence',.5,2.95,9.0,.3]
],{lp:[5,4.2,1]});

/* ================= escapamentos (wd_exh, 10 x 11) ================= */
r('wd_exh',[
  ['exh',1.0,1.0,2.4,2.4],['exh',3.9,1.0,2.4,2.4],['exh',6.8,1.0,2.4,2.4],
  ['pipe',[2.2,3.4,2.2,4.7]],['pipe',[5.1,3.4,5.1,4.7]],['pipe',[8.0,3.4,8.0,4.7]],
  ['vessel',.8,4.7,8.4,1.8],['beam',1.2,6.7,.4,1.6],['beam',7.8,6.7,.4,1.6],['fence',.6,10.3,8.8,.3]
],{lp:[5,8.6,2]});

/* ================= estruturas de apoio da torre (wd_sup1/2, 24 x 3) ================= */
const sup=()=>[['truss',.6,.5,7.4,2.0],['truss',16.0,.5,7.4,2.0],...rep('plate',2,.6,.6,.9,1.8,6.5,0,{over:1}),...rep('plate',2,16.0,.6,.9,1.8,6.5,0,{over:1})];
r('wd_sup1',sup(),{lp:[12,1.5,1]});
r('wd_sup2',sup(),{lp:[12,1.5,1]});

/* ================= HELIPORTO A (cobertura do bloco, +64 m) ================= */
r('lr_hd',[['heliA',.3,.3,19.4,19.4,{fl:1}],['windsock',.5,.3,1.8,1.2,{fl:1}]],{lp:[10,17.1,1]});
r('lr_ant',[['mast',.9,.9,2.4,2.4],['mast',4.2,.9,2.4,2.4],['dish',1.7,4.3,2.0,2.0],['radio',4.2,4.8,2.4,1.5]],{lp:[3.5,7.2,1]});
r('lr_wait',[['bench',1.7,.6,4.7,.8],['bench',1.7,2.2,4.7,.8],['bench',1.7,3.8,4.7,.8],['jackets',.6,5.6,5.8,1.2],['lockers',.6,10.6,5.8,.8,{d:'n'}],['extg',5.7,9.6,.7,.7]],{lp:[3.5,8.5,2]});
r('lr_foam',[['tank',1.6,.5,3.0,2.7],['pump',4.8,.8,1.9,1.4],['extg',5.9,3.1,.7,.7]],{lp:[3.5,5.8,2]});
})();
