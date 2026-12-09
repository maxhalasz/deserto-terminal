/* Interior de cada sala (metros locais, origem no canto NO da sala, x pra leste, y pro sul).
   Duas partes: SYM = simbolos em vista de planta (desenham dentro da caixa x,y,w,h) e ROOMS = o que cada sala tem.
   Regras (conferidas por tools/_verify/validate_rooms.js): item dentro da sala, fora do giro das portas, sem
   sobrepor outro item, e fora da faixa onde o nome da sala e escrito.
   Opcoes por item: d = lado (encosto/cabeceira/frente), over = pode ficar sobre outro item, under = pode ficar sob o nome,
   fl = marca no piso (ignora portas e sobreposicao).
   API do renderer: rc(x,y,w,h,rx,fill,dash) ci(x,y,r,fill,dash) ln(x1,y1,x2,y2) pl(pontos,fechado,fill,dash)
   tx(x,y,txt,tam,negrito,centro) hatch(x,y,w,h) line2(x1,y1,x2,y2) wall(x1,y1,x2,y2) floor(tipo) */
(function(){
const SYM={},ROOMS={};
const hz=(w,h)=>w>=h;
const mn=Math.min,mx=Math.max,PI=Math.PI;
/* faixa de espessura t encostada no lado d da caixa */
const edge=(x,y,w,h,d,t)=>d==='n'?[x,y,w,t]:d==='s'?[x,y+h-t,w,t]:d==='w'?[x,y,t,h]:[x+w-t,y,t,h];
const ER=(a,x,y,w,h,d,t,f)=>{const q=edge(x,y,w,h,d,t);a.rc(q[0],q[1],q[2],q[3],0,f);};

/* ---------------- basicos ---------------- */
SYM.box=(a,x,y,w,h,o)=>a.rc(x,y,w,h,o.r||0,o.f,o.dash);
SYM.slab=(a,x,y,w,h,o)=>a.rc(x,y,w,h,o.r||0,1,o.dash);
SYM.hatch=(a,x,y,w,h)=>a.hatch(x,y,w,h);
SYM.dashed=(a,x,y,w,h,o)=>a.rc(x,y,w,h,o.r||0,0,1);
SYM.disc=(a,x,y,w,h,o)=>a.ci(x+w/2,y+h/2,mn(w,h)/2,o.f,o.dash);

/* ---------------- mobilia ---------------- */
SYM.bed=(a,x,y,w,h,o)=>{const d=o.d||(hz(w,h)?'w':'n');a.rc(x,y,w,h,.12,0,o.dash);
  const q=edge(x+.12,y+.12,w-.24,h-.24,d,mn(.5,(d==='n'||d==='s'?h:w)*.24));a.rc(q[0],q[1],q[2],q[3],.14,1,o.dash);
  if(d==='n')a.ln(x,y+h*.42,x+w,y+h*.42);else if(d==='s')a.ln(x,y+h*.58,x+w,y+h*.58);else if(d==='w')a.ln(x+w*.42,y,x+w*.42,y+h);else a.ln(x+w*.58,y,x+w*.58,y+h);};
SYM.chair=(a,x,y,w,h,o)=>{const d=o.d||'n',s=mn(w,h),cx=x+(w-s)/2,cy=y+(h-s)/2;a.rc(cx+s*.1,cy+s*.1,s*.8,s*.8,s*.22,0,o.dash);ER(a,cx,cy,s,s,d,s*.2,1);};
SYM.stool=(a,x,y,w,h)=>a.ci(x+w/2,y+h/2,mn(w,h)/2,1);
SYM.desk=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.06,0,o.dash);const d=o.d||'n',v=(d==='w'||d==='e'),L=v?h:w;
  if(o.pc!==0){const sl=mn(.75,L*.4);if(v){const sx=d==='w'?x+.12:x+w-.24;a.rc(sx,y+h/2-sl/2,.12,sl,0,1);a.rc(d==='w'?x+.4:x+w-.62,y+h/2-.28,.22,.56);}
    else{const sy=d==='n'?y+.12:y+h-.24;a.rc(x+w/2-sl/2,sy,sl,.12,0,1);a.rc(x+w/2-.28,d==='n'?y+.4:y+h-.62,.56,.22);}}};
SYM.table=(a,x,y,w,h,o)=>a.rc(x,y,w,h,o.r==null?.15:o.r,o.f);
SYM.rtable=(a,x,y,w,h)=>{const r=mn(w,h)/2;a.ci(x+w/2,y+h/2,r);a.ci(x+w/2,y+h/2,r*.18,1);};
SYM.sofa=(a,x,y,w,h,o)=>{const d=o.d||'n';a.rc(x,y,w,h,.2,0,o.dash);const t=.28;ER(a,x,y,w,h,d,t,1);
  if(d==='n'||d==='s'){const y0=d==='n'?y+t:y,y1=d==='n'?y+h:y+h-t;a.rc(x,y0,t*.9,y1-y0,.08,1);a.rc(x+w-t*.9,y0,t*.9,y1-y0,.08,1);const n=mx(1,Math.round((w-2*t)/.85));for(let i=1;i<n;i++){const px=x+t+i*(w-2*t)/n;a.ln(px,y0,px,y1);}}
  else{const x0=d==='w'?x+t:x,x1=d==='w'?x+w:x+w-t;a.rc(x0,y,x1-x0,t*.9,.08,1);a.rc(x0,y+h-t*.9,x1-x0,t*.9,.08,1);const n=mx(1,Math.round((h-2*t)/.85));for(let i=1;i<n;i++){const py=y+t+i*(h-2*t)/n;a.ln(x0,py,x1,py);}}};
SYM.bench=(a,x,y,w,h)=>{a.rc(x,y,w,h,.08,1);if(hz(w,h))a.ln(x+.1,y+h/2,x+w-.1,y+h/2);else a.ln(x+w/2,y+.1,x+w/2,y+h-.1);};
SYM.lockers=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=o.n||mx(1,Math.round(L/.62)),s=L/n,d=o.d||(H?'s':'e');
  for(let i=0;i<n;i++){const lx=H?x+i*s:x,ly=H?y:y+i*s,lw=H?s:w,lh=H?h:s;a.rc(lx,ly,lw,lh,0,o.f,o.dash);
    const hl=(H?lw:lh)*.36;if(d==='s')a.ln(lx+lw/2-hl/2,ly+lh-.14,lx+lw/2+hl/2,ly+lh-.14);else if(d==='n')a.ln(lx+lw/2-hl/2,ly+.14,lx+lw/2+hl/2,ly+.14);else if(d==='e')a.ln(lx+lw-.14,ly+lh/2-hl/2,lx+lw-.14,ly+lh/2+hl/2);else a.ln(lx+.14,ly+lh/2-hl/2,lx+.14,ly+lh/2+hl/2);}};
SYM.shelf=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,st=o.step||.95,n=mx(1,Math.round(L/st));a.rc(x,y,w,h,0,1,o.dash);
  for(let i=1;i<n;i++)H?a.ln(x+i*w/n,y,x+i*w/n,y+h):a.ln(x,y+i*h/n,x+w,y+i*h/n);
  H?a.ln(x,y+h*.5,x+w,y+h*.5):a.ln(x+w*.5,y,x+w*.5,y+h);};
SYM.rack=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=mx(1,Math.round(L/1.35));a.rc(x,y,w,h,0,0,o.dash);
  for(let i=0;i<n;i++){const rx=H?x+i*w/n:x,ry=H?y:y+i*h/n,rw=H?w/n:w,rh=H?h:h/n;a.rc(rx+.08,ry+.08,rw-.16,rh-.16,0,1,o.dash);a.ln(rx+.08,ry+.08,rx+rw-.08,ry+rh-.08);a.ln(rx+rw-.08,ry+.08,rx+.08,ry+rh-.08);}};
SYM.cab=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,0,1,o.dash);if(hz(w,h)){a.ln(x+w/2,y,x+w/2,y+h);a.ci(x+w/2-.14,y+h/2,.06);a.ci(x+w/2+.14,y+h/2,.06);}else{a.ln(x,y+h/2,x+w,y+h/2);a.ci(x+w/2,y+h/2-.14,.06);a.ci(x+w/2,y+h/2+.14,.06);}};
SYM.sink=(a,x,y,w,h,o)=>{const d=o.d||'n';a.rc(x,y,w,h,.06,0,o.dash);a.rc(x+w*.18,y+h*.18,w*.64,h*.64,mn(w,h)*.18,1);
  const q=edge(x,y,w,h,d,mn(w,h)*.16);a.ci(q[0]+q[2]/2,q[1]+q[3]/2,.07,1);};
SYM.wc=(a,x,y,w,h,o)=>{const d=o.d||'n';const t=(d==='n'||d==='s'?h:w)*.28;const q=edge(x,y,w,h,d,t);a.rc(q[0]+(d==='n'||d==='s'?w*.14:0),q[1]+(d==='w'||d==='e'?h*.14:0),(d==='n'||d==='s'?w*.72:t),(d==='w'||d==='e'?h*.72:t),.06,1,o.dash);
  const r=mn((d==='n'||d==='s'?w*.3:h*.3),(d==='n'||d==='s'?h-t:w-t)/2-.03);const cx=d==='w'?x+t+r+.02:d==='e'?x+w-t-r-.02:x+w/2,cy=d==='n'?y+t+r+.02:d==='s'?y+h-t-r-.02:y+h/2;a.ci(cx,cy,r,0,o.dash);a.ci(cx,cy,r*.55);};
SYM.stalls=(a,x,y,w,h,o)=>{const n=o.n||mx(1,Math.round(w/1.4)),s=w/n,d=o.d||'n';for(let i=0;i<=n;i++)a.wall(x+i*s,y,x+i*s,y+h);
  for(let i=0;i<n;i++){SYM.wc(a,x+i*s+s*.16,d==='n'?y+.05:y+h*.3,s*.68,h*.68,{d:d,dash:o.dash});const fy=d==='n'?y+h:y;a.ln(x+i*s+.1,fy,x+i*s+s*.55,fy);}};
SYM.shower=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.05,0,o.dash);a.ln(x,y,x+w,y+h);a.ln(x+w,y,x,y+h);a.ci(x+w/2,y+h/2,mn(w,h)*.13,1);};
SYM.washer=(a,x,y,w,h)=>{const r=mn(w,h);a.rc(x,y,w,h,.08);a.ci(x+w/2,y+h*.55,r*.3,1);a.ci(x+w/2,y+h*.55,r*.12);a.ln(x+w*.15,y+h*.14,x+w*.85,y+h*.14);};
SYM.dryer=(a,x,y,w,h)=>{const r=mn(w,h);a.rc(x,y,w,h,.08,1);a.ci(x+w/2,y+h*.55,r*.3);a.ln(x+w*.15,y+h*.14,x+w*.85,y+h*.14);};
SYM.stove=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.05,1);const H=hz(w,h),n=o.n||8,per=Math.ceil(n/2);const r=mn((H?w/per:h/per),(H?h:w)/2)*.34;
  for(let i=0;i<per;i++)for(let j=0;j<2;j++){const cx=H?x+(i+.5)*w/per:x+(j+.5)*w/2,cy=H?y+(j+.5)*h/2:y+(i+.5)*h/per;a.ci(cx,cy,r);a.ci(cx,cy,r*.35,1);}};
SYM.fryer=(a,x,y,w,h)=>{a.rc(x,y,w,h,.05,1);a.rc(x+w*.1,y+h*.12,w*.8,h*.33);a.rc(x+w*.1,y+h*.55,w*.8,h*.33);};
SYM.hood=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,0,1);a.ln(x,y,x+w*.18,y+h*.1);a.ln(x+w,y+h,x+w*.82,y+h*.9);};
SYM.counter=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,1);if(hz(w,h))a.ln(x,y+h*.82,x+w,y+h*.82);else a.ln(x+w*.82,y,x+w*.82,y+h);};
SYM.fridge=(a,x,y,w,h,o)=>{const d=o.d||'s';a.rc(x,y,w,h,.08,1);ER(a,x,y,w,h,d,.14);const q=edge(x,y,w,h,d,.14);a.ln(q[0]+q[2]*.7,q[1]+q[3]*.5,q[0]+q[2]*.9,q[1]+q[3]*.5);};
SYM.tv=(a,x,y,w,h)=>{a.rc(x,y,w,h,.04,1);hz(w,h)?a.ln(x+w*.08,y+h/2,x+w*.92,y+h/2):a.ln(x+w/2,y+h*.08,x+w/2,y+h*.92);};
SYM.crt=(a,x,y,w,h,o)=>{const d=o.d||'n';a.rc(x,y,w,h,.14,1,o.dash);const t=mn(w,h)*.3;const q=edge(x+.08,y+.08,w-.16,h-.16,d==='n'?'s':d==='s'?'n':d==='w'?'e':'w',t);a.rc(q[0],q[1],q[2],q[3],t*.4,0,o.dash);a.ci(x+w/2,y+h/2,.07);};
SYM.screens=(a,x,y,w,h,o)=>{const H=hz(w,h),n=o.n||4,L=H?w:h,s=L/n,dead=o.dead||[];
  for(let i=0;i<n;i++){const rx=H?x+i*s+.06:x,ry=H?y:y+i*s+.06,rw=H?s-.12:w,rh=H?h:s-.12;
    if(dead.indexOf(i)>=0){a.rc(rx,ry,rw,rh,.05,0,1);a.ln(rx,ry+rh,rx+rw,ry);}else{a.rc(rx,ry,rw,rh,.05,1);a.rc(rx+.08,ry+.08,rw-.16,rh-.16);}}};
SYM.radio=(a,x,y,w,h)=>{a.rc(x,y,w,h,.08,1);const r=mn(h*.28,w*.14);a.ci(x+w*.22,y+h/2,r);a.ci(x+w*.22,y+h/2,r*.35,1);for(let i=0;i<3;i++)a.ln(x+w*.5,y+h*(.3+i*.2),x+w*.9,y+h*(.3+i*.2));};
SYM.board=(a,x,y,w,h)=>{const H=hz(w,h),L=H?w:h,n=mx(2,Math.round(L/.45));a.rc(x,y,w,h);for(let i=0;i<n;i++){const t=(i+.18)*L/n,l=L/n*.62,hh=(H?h:w)*(.35+((i*7)%3)*.14);H?a.rc(x+t,y+(h-hh)/2,l,hh,0,1):a.rc(x+(w-hh)/2,y+t,hh,l,0,1);}};
SYM.shadow=(a,x,y,w,h,o)=>{a.rc(x,y,w,h);const n=o.n||8,s=w/n,miss=o.miss||[];
  for(let i=0;i<n;i++){const cx=x+(i+.5)*s,dh=miss.indexOf(i)>=0?1:0,k=i%4,t=y+h*.14,b=y+h*.86;
    if(k===0){a.pl([cx-.07,b,cx-.07,t+.22,cx-.17,t+.14,cx-.17,t,cx-.07,t+.1,cx+.07,t+.1,cx+.17,t,cx+.17,t+.14,cx+.07,t+.22,cx+.07,b],1,dh?0:1,dh);}
    else if(k===1){a.rc(cx-.2,t,.4,h*.2,0,dh?0:1,dh);a.rc(cx-.05,t+h*.2,.1,b-t-h*.2,0,dh?0:1,dh);}
    else if(k===2){a.pl([cx-.15,b,cx,y+h*.45,cx-.1,t,cx,y+h*.4,cx+.1,t,cx,y+h*.45,cx+.15,b],0,0,dh);}
    else{a.ci(cx,t+.14,.14,dh?0:1,dh);a.rc(cx-.05,t+.28,.1,b-t-.28,0,dh?0:1,dh);}}};
SYM.medcab=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,1);const s=mn(w,h)*.3,cx=x+w/2,cy=y+h/2;a.pl([cx-s/3,cy-s,cx+s/3,cy-s,cx+s/3,cy-s/3,cx+s,cy-s/3,cx+s,cy+s/3,cx+s/3,cy+s/3,cx+s/3,cy+s,cx-s/3,cy+s,cx-s/3,cy+s/3,cx-s,cy+s/3,cx-s,cy-s/3,cx-s/3,cy-s/3],1,0);};
SYM.stretcher=(a,x,y,w,h,o)=>{const d=o.d||(hz(w,h)?'w':'n');a.rc(x,y+(hz(w,h)?.08:0),w,h-(hz(w,h)?.16:0),.2);const q=edge(x+.14,y+.18,w-.28,h-.36,d,.4);a.rc(q[0],q[1],q[2],q[3],.14,1);
  if(hz(w,h)){a.ln(x+w*.2,y,x+w*.85,y);a.ln(x+w*.2,y+h,x+w*.85,y+h);}else{a.ln(x,y+h*.2,x,y+h*.85);a.ln(x+w,y+h*.2,x+w,y+h*.85);}};
SYM.lamp=(a,x,y,w,h)=>{const r=mn(w,h)/2;a.ci(x+w/2,y+h/2,r,0,1);a.ci(x+w/2,y+h/2,r*.4,1);};
SYM.treadmill=(a,x,y,w,h)=>{a.rc(x,y,w,h,.18);a.rc(x+w*.08,y+h*.18,w*.68,h*.64,.06,1);for(let i=1;i<5;i++)a.ln(x+w*.08+i*w*.136,y+h*.18,x+w*.08+i*w*.136,y+h*.82);a.rc(x+w*.84,y+h*.12,w*.1,h*.76,.05,1);};
SYM.benchpress=(a,x,y,w,h)=>{a.rc(x+w*.28,y+h*.34,w*.68,h*.32,.1,1);const bx=x+w*.18;a.ln(bx,y+h*.06,bx,y+h*.94);a.rc(bx-.14,y,.28,h*.18,.05,1);a.rc(bx-.14,y+h*.82,.28,h*.18,.05,1);a.rc(x,y+h*.2,w*.1,h*.12,0,1);a.rc(x,y+h*.68,w*.1,h*.12,0,1);};
SYM.weights=(a,x,y,w,h)=>{a.rc(x,y,w,h);const n=mx(2,Math.floor(w/.55));for(let i=0;i<n;i++){const cx=x+(i+.5)*w/n;a.ci(cx,y+h*.25,mn(.16,h*.22),1);a.ci(cx,y+h*.75,mn(.16,h*.22),1);a.ln(cx,y+h*.25,cx,y+h*.75);}};
SYM.rower=(a,x,y,w,h)=>{a.ln(x+w*.06,y+h/2,x+w*.8,y+h/2);a.ln(x+w*.06,y+h/2-.12,x+w*.8,y+h/2-.12);a.rc(x+w*.3,y+h*.2,w*.16,h*.6,.14,1);a.ci(x+w-h*.45,y+h/2,h*.45);a.ci(x+w-h*.45,y+h/2,h*.2,1);a.ln(x+w*.68,y+h*.06,x+w*.68,y+h*.94);};
SYM.chairs=(a,x,y,w,h)=>{const s=mn(w,h)*.74;[2,1,0].forEach(k=>{const o=k*(mn(w,h)-s)/2;a.rc(x+o,y+o,s,s,s*.22,k?0:1);});a.rc(x,y,s,s*.2,0,1);};
SYM.fallen=(a,x,y,w,h)=>{a.ci(x+h*.28,y+h*.5,h*.26,1);a.ci(x+h*.28,y+h*.5,h*.12);a.rc(x+h*.55,y+h*.26,w*.4,h*.48,h*.2,1);a.pl([x+h*.7,y+h*.26,x+w*.36,y,x+w*.48,y+h*.08]);a.pl([x+h*.7,y+h*.74,x+w*.4,y+h,x+w*.52,y+h*.9]);const e=x+h*.55+w*.4;a.pl([e,y+h*.36,x+w,y+h*.14]);a.pl([e,y+h*.64,x+w,y+h*.86]);};
SYM.windsock=(a,x,y,w,h)=>{a.ci(x+.2,y+h/2,.2,1);a.pl([x+.4,y+h*.1,x+w*.55,y+h*.28,x+w*.5,y+h*.45,x+w,y+h*.38,x+w*.7,y+h*.58,x+w*.85,y+h*.7,x+.4,y+h*.9],1,1);};
SYM.bike=(a,x,y,w,h)=>{const r=h*.42;a.ci(x+r,y+h/2,r);a.ci(x+w-r*.7,y+h/2,r*.6,1);a.ln(x+r,y+h/2,x+w-r*.7,y+h/2);a.ln(x+w*.55,y+h*.18,x+w*.55,y+h*.82);};
SYM.dummy=(a,x,y,w,h,o)=>{SYM.chair(a,x,y,w,h,{d:o.d||'s'});const cx=x+w/2,cy=y+h/2;a.rc(cx-w*.3,cy-h*.12,w*.6,h*.32,.1,1);a.ci(cx,cy-h*.1,mn(w,h)*.18,1);};
SYM.record=(a,x,y,w,h)=>{a.rc(x,y,w,h,.06);const r=mn(w,h)*.38,cx=x+w*.42,cy=y+h/2;a.ci(cx,cy,r,1);a.ci(cx,cy,r*.62);a.ci(cx,cy,.06,1);a.pl([x+w*.88,y+h*.2,x+w*.82,y+h*.55,cx+r*.55,cy+r*.2]);};

/* ---------------- processo e maquinas ---------------- */
SYM.vessel=(a,x,y,w,h,o)=>{if(hz(w,h)){const t=.14,hh=h-2*t,r=hh/2;a.rc(x,y+t,w,hh,r,0,o.dash);a.ln(x+r,y+t,x+r,y+t+hh);a.ln(x+w-r,y+t,x+w-r,y+t+hh);
    [.24,.72].forEach(f=>a.rc(x+w*f,y,.34,h,0,1,o.dash));a.ci(x+w*.48,y+h/2,mn(.45,hh*.22),1,o.dash);a.ci(x+w*.86,y+h/2,mn(.2,hh*.12),0,o.dash);}
  else{const t=.14,ww=w-2*t,r=ww/2;a.rc(x+t,y,ww,h,r,0,o.dash);a.ln(x+t,y+r,x+t+ww,y+r);a.ln(x+t,y+h-r,x+t+ww,y+h-r);[.28,.68].forEach(f=>a.rc(x,y+h*f,w,.3,0,1,o.dash));a.ci(x+w/2,y+h*.5,mn(.45,ww*.22),1,o.dash);}};
SYM.tank=(a,x,y,w,h,o)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,0,o.dash);a.ci(cx,cy,r*.82,1,o.dash);a.ci(cx+r*.34,cy-r*.34,r*.22,0,o.dash);a.ln(cx-r*.82,cy,cx+r*.12,cy-r*.34);};
SYM.drum=(a,x,y,w,h,o)=>{const r=mn(w,h)/2;a.ci(x+w/2,y+h/2,r,o.f);a.ci(x+w/2,y+h/2,r*.66);a.ci(x+w/2+r*.3,y+h/2-r*.3,r*.14,1);};
SYM.drums=(a,x,y,w,h,o)=>{const s=o.s||.8,nx=mx(1,Math.floor(w/s)),ny=mx(1,Math.floor(h/s));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)SYM.drum(a,x+(i+.5)*w/nx-s*.43,y+(j+.5)*h/ny-s*.43,s*.86,s*.86,{f:(i*3+j*5)%4===0?1:0});};
SYM.bund=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.1,0,1);SYM.drums(a,x+.15,y+.15,w-.3,h-.3,o);};
SYM.ibc=(a,x,y,w,h)=>{a.rc(x,y,w,h,.12);for(let i=1;i<3;i++){a.ln(x+i*w/3,y,x+i*w/3,y+h);a.ln(x,y+i*h/3,x+w,y+i*h/3);}a.ci(x+w/2,y+h/2,mn(w,h)*.14,1);};
SYM.pallet=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,0,0,o.dash);const n=mx(3,Math.round(h/.45));for(let i=0;i<n;i++)a.rc(x+.08,y+i*h/n+h/n*.18,w-.16,h/n*.64,0,1,o.dash);};
SYM.sacks=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,0,1);const nx=mx(1,Math.round(w/.9)),ny=mx(1,Math.round(h/.65));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)a.rc(x+i*w/nx+.05,y+j*h/ny+.05,w/nx-.1,h/ny-.1,.22,1);};
SYM.crate=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,0,0,o.dash);a.rc(x+.12,y+.12,w-.24,h-.24,0,1,o.dash);a.ln(x+.12,y+.12,x+w-.12,y+h-.12);};
SYM.container=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=mx(4,Math.round(L/.55));a.rc(x,y,w,h,0,1,o.dash);
  for(let i=1;i<n-1;i++)H?a.ln(x+i*L/n,y+.18,x+i*L/n,y+h-.18):a.ln(x+.18,y+i*L/n,x+w-.18,y+i*L/n);
  [[x,y],[x+w-.28,y],[x,y+h-.28],[x+w-.28,y+h-.28]].forEach(p=>a.rc(p[0],p[1],.28,.28,0,0));H?a.ln(x+w-.45,y,x+w-.45,y+h):a.ln(x,y+h-.45,x+w,y+h-.45);};
SYM.pump=(a,x,y,w,h,o)=>{if(hz(w,h)){const m=w*.44;a.rc(x,y+h*.14,m,h*.72,h*.2,1);for(let i=1;i<5;i++)a.ln(x+i*m/5,y+h*.14,x+i*m/5,y+h*.86);a.rc(x+m,y+h*.4,w*.14,h*.2,0,1);
    const r=mn(h/2,w*.21);a.ci(x+w-r,y+h/2,r);a.ci(x+w-r,y+h/2,r*.38,1);a.ln(x+m+w*.14,y+h/2,x+w-2*r,y+h/2);}
  else{const m=h*.44;a.rc(x+w*.14,y,w*.72,m,w*.2,1);for(let i=1;i<5;i++)a.ln(x+w*.14,y+i*m/5,x+w*.86,y+i*m/5);a.rc(x+w*.4,y+m,w*.2,h*.14,0,1);const r=mn(w/2,h*.21);a.ci(x+w/2,y+h-r,r);a.ci(x+w/2,y+h-r,r*.38,1);a.ln(x+w/2,y+m+h*.14,x+w/2,y+h-2*r);}};
SYM.comp=(a,x,y,w,h)=>{a.rc(x,y,w,h,.2);const mw=w*.34;a.rc(x+.2,y+h*.18,mw,h*.64,h*.14,1);for(let i=1;i<6;i++)a.ln(x+.2+i*mw/6,y+h*.18,x+.2+i*mw/6,y+h*.82);
  const r=mn(h*.36,w*.12),fx=x+.2+mw+r+.25;a.ci(fx,y+h/2,r);a.ci(fx,y+h/2,r*.28,1);a.ln(fx-r,y+h/2,fx+r,y+h/2);a.ln(fx,y+h/2-r,fx,y+h/2+r);
  const cx=fx+r+.25,cw=x+w-.2-cx;a.rc(cx,y+h*.22,cw,h*.56,.1,1);const n=mx(2,Math.floor(cw/.8));for(let i=0;i<n;i++){const px=cx+(i+.5)*cw/n;a.ci(px,y+h*.37,mn(.26,cw/n*.36));a.ci(px,y+h*.63,mn(.26,cw/n*.36));}};
SYM.genset=(a,x,y,w,h)=>{if(hz(w,h)){a.rc(x,y,w,h,.15);a.hatch(x+.15,y+.15,w*.1,h-.3);const ex=x+w*.14,ew=w*.5;a.rc(ex,y+h*.2,ew,h*.6,.08,1);const n=mx(4,Math.floor(ew/.55));for(let i=0;i<n;i++){const px=ex+(i+.5)*ew/n;a.ci(px,y+h*.36,mn(.2,ew/n*.38));a.ci(px,y+h*.64,mn(.2,ew/n*.38));}
    a.rc(x+w*.68,y+h*.24,w*.27,h*.52,h*.2,1);a.ln(x+w*.64,y+h/2,x+w*.68,y+h/2);}
  else{a.rc(x,y,w,h,.15);a.hatch(x+.15,y+h*.88,w-.3,h*.1);const ey=y+h*.34,eh=h*.5;a.rc(x+w*.2,ey,w*.6,eh,.08,1);const n=mx(4,Math.floor(eh/.65));for(let i=0;i<n;i++){const py=ey+(i+.5)*eh/n;a.ci(x+w*.36,py,mn(.24,eh/n*.38));a.ci(x+w*.64,py,mn(.24,eh/n*.38));}
    a.rc(x+w*.24,y+h*.05,w*.52,h*.25,w*.2,1);a.ln(x+w/2,y+h*.3,x+w/2,ey);}};
SYM.boiler=(a,x,y,w,h)=>{const bw=w*.16;a.rc(x,y+h*.3,bw,h*.4,0,1);a.rc(x+bw,y,w-bw,h,h*.5);a.rc(x+bw+h*.4,y,w-bw-h*.8,h,0);a.ci(x+bw+h*.45,y+h/2,h*.2);a.ci(x+w*.72,y+h/2,h*.18,1);a.ci(x+w*.72,y+h/2,h*.07);};
SYM.xfmr=(a,x,y,w,h)=>{const f=.42,H=hz(w,h);if(H){a.rc(x,y+f,w,h-2*f,.1,1);const n=mx(4,Math.floor(w/.4));for(let i=0;i<n;i++){const px=x+(i+.5)*w/n;a.ln(px,y,px,y+f);a.ln(px,y+h-f,px,y+h);}for(let i=0;i<3;i++){a.ci(x+w*(.25+i*.25),y+h/2,mn(.26,h*.14));a.ci(x+w*(.25+i*.25),y+h/2,.09,1);}}
  else{a.rc(x+f,y,w-2*f,h,.1,1);const n=mx(4,Math.floor(h/.4));for(let i=0;i<n;i++){const py=y+(i+.5)*h/n;a.ln(x,py,x+f,py);a.ln(x+w-f,py,x+w,py);}for(let i=0;i<3;i++){a.ci(x+w/2,y+h*(.25+i*.25),mn(.26,w*.14));a.ci(x+w/2,y+h*(.25+i*.25),.09,1);}}};
SYM.swgr=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=o.n||mx(1,Math.round(L/1.05)),s=L/n,d=o.d||(H?'s':'e');
  for(let i=0;i<n;i++){const lx=H?x+i*s:x,ly=H?y:y+i*s,lw=H?s:w,lh=H?h:s;a.rc(lx,ly,lw,lh,0,1,o.dash);const q=edge(lx+.1,ly+.1,lw-.2,lh-.2,d,mn(lw,lh)*.26);a.rc(q[0],q[1],q[2],q[3],0);a.ci(q[0]+q[2]/2,q[1]+q[3]/2,.07,i%3===1?0:1);}};
SYM.batt=(a,x,y,w,h,o)=>{const rows=o.rows||(h>1.5?2:1),n=mx(2,Math.floor(w/.7));for(let j=0;j<rows;j++){const yy=y+j*h/rows,hh=h/rows-(rows>1?.1:0);for(let i=0;i<n;i++){const xx=x+i*w/n+.05,ww=w/n-.1;a.rc(xx,yy,ww,hh,.04,(i+j)%3===0?1:0,o.dash);a.ci(xx+ww*.3,yy+hh*.2,.06,1);a.ci(xx+ww*.7,yy+hh*.2,.06);}}};
SYM.panel=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.05,1,o.dash);const nx=mx(2,Math.floor((w-.2)/.42)),ny=mx(1,Math.floor((h-.1)/.42));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const px=x+(i+.5)*w/nx,py=y+(j+.5)*h/ny;a.ci(px,py,.11,(i*5+j*3)%4===0?1:0);}
  if(o.flag!=null){const px=x+(o.flag+.5)*w/nx,py=y+h/(2*ny);a.line2(px-.2,py,px+.2,py);}};
SYM.fan=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r);for(let k=0;k<3;k++){const t=k*2*PI/3;a.pl([cx,cy,cx+Math.cos(t)*r*.85,cy+Math.sin(t)*r*.85,cx+Math.cos(t+.75)*r*.7,cy+Math.sin(t+.75)*r*.7],1,1);}a.ci(cx,cy,r*.16,1);};
SYM.ahu=(a,x,y,w,h)=>{a.rc(x,y,w,h,.08);const s=w/4;for(let i=1;i<4;i++)a.ln(x+i*s,y,x+i*s,y+h);const z=[];for(let i=0;i<=6;i++)z.push(x+(i%2?s*.7:s*.3),y+.15+i*(h-.3)/6);a.pl(z);
  for(let i=1;i<6;i++)a.ln(x+s+i*s/6,y+.18,x+s+i*s/6,y+h-.18);SYM.fan(a,x+2*s+.12,y+.12,s-.24,h-.24);a.rc(x+3*s+s*.18,y+h*.2,s*.64,h*.6,0,1);a.ln(x+3*s+s*.18,y+h*.2,x+3*s+s*.82,y+h*.8);};
SYM.winch=(a,x,y,w,h)=>{const f=w*.09;a.rc(x,y,f,h,.1,1);a.rc(x+w-f-w*.18,y,f,h,.1,1);const dx=x+f,dw=w-2*f-w*.18;a.rc(dx,y+h*.14,dw,h*.72);const n=mx(6,Math.floor(dw/.32));for(let i=0;i<n;i++)a.ln(dx+i*dw/n,y+h*.14,dx+(i+1)*dw/n,y+h*.86);
  a.rc(x+w-w*.16,y+h*.22,w*.16,h*.56,.14,1);};
SYM.reel=(a,x,y,w,h,o)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,0,o.dash);a.ci(cx,cy,r*.74,1,o.dash);a.ci(cx,cy,r*.5);a.ci(cx,cy,r*.2,1);};
SYM.rov=(a,x,y,w,h)=>{const bx=x,bw=w*.8;a.rc(bx,y,bw,h,.25);a.rc(bx+bw*.14,y+h*.22,bw*.72,h*.56,.2,1);const r=mn(h*.13,bw*.1);[[bx+r+.12,y+r+.12],[bx+bw-r-.12,y+r+.12],[bx+r+.12,y+h-r-.12],[bx+bw-r-.12,y+h-r-.12]].forEach(p=>{a.ci(p[0],p[1],r);a.ln(p[0]-r*.7,p[1]-r*.7,p[0]+r*.7,p[1]+r*.7);});
  a.ci(bx+bw-.5,y+h/2,mn(.28,h*.1),1);a.pl([bx+bw,y+h*.3,x+w-.2,y+h*.2,x+w,y+h*.34]);a.pl([bx+bw,y+h*.7,x+w-.2,y+h*.8,x+w,y+h*.66]);};
SYM.sub=(a,x,y,w,h)=>{if(hz(w,h)){a.rc(x+w*.12,y+h*.14,w*.78,h*.72,h*.36,1);a.ci(x+w*.82,y+h/2,h*.18);a.ci(x+w*.82,y+h/2,h*.09);a.ci(x+w*.48,y+h/2,h*.2);a.ci(x+w*.48,y+h/2,h*.08,1);a.rc(x,y+h*.06,w*.14,h*.24,.1,1);a.rc(x,y+h*.7,w*.14,h*.24,.1,1);a.ln(x+w*.2,y,x+w*.8,y);a.ln(x+w*.2,y+h,x+w*.8,y+h);}
  else{a.rc(x+w*.14,y+h*.1,w*.72,h*.78,w*.36,1);a.ci(x+w/2,y+h*.22,w*.18);a.ci(x+w/2,y+h*.22,w*.09);a.ci(x+w/2,y+h*.52,w*.2);a.ci(x+w/2,y+h*.52,w*.08,1);a.rc(x+w*.06,y+h*.86,w*.24,h*.14,.1,1);a.rc(x+w*.7,y+h*.86,w*.24,h*.14,.1,1);a.ln(x,y+h*.2,x,y+h*.8);a.ln(x+w,y+h*.2,x+w,y+h*.8);}};
SYM.wellhead=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r);a.ci(cx,cy,r*.6,1);a.ln(cx-r,cy,cx+r,cy);a.ln(cx,cy-r,cx,cy+r);a.ci(cx,cy,r*.18);};
SYM.xmas=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.rc(cx-r*.45,cy-r*.45,r*.9,r*.9,r*.12,1);a.ci(cx,cy,r*.2);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{a.ln(cx+dx*r*.45,cy+dy*r*.45,cx+dx*r*.72,cy+dy*r*.72);a.ci(cx+dx*r*.82,cy+dy*r*.82,r*.18,dy?1:0);});};
SYM.shaker=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,.1);const sx=x+w*.1,sy=y+h*.14,sw=w*.62,sh=h*.72;a.rc(sx,sy,sw,sh,0,1,o.dash);const n=mx(4,Math.floor(sw/.4));for(let i=1;i<n;i++)a.ln(sx+i*sw/n,sy,sx+i*sw/n-.25,sy+sh);
  a.ci(x+w*.85,y+h*.32,mn(.28,h*.16),1);a.ci(x+w*.85,y+h*.68,mn(.28,h*.16),1);};
SYM.valve=(a,x,y,w,h)=>{const cx=x+w/2,cy=y+h/2,rw=w/2,rh=h*.26;a.pl([cx-rw,cy-rh,cx+rw,cy+rh,cx+rw,cy-rh,cx-rw,cy+rh],1,1);a.ln(cx,cy,cx,y+h*.1);a.ci(cx,y+h*.1,mn(w,h)*.1);};
SYM.bench2=(a,x,y,w,h,o)=>{a.rc(x,y,w,h,0,0);a.rc(x+.12,y+.12,.55,h-.24,.06,1);a.ln(x+.4,y+.12,x+.4,y+h-.12);const n=mx(2,Math.floor((w-1)/.9));for(let i=0;i<n;i++){const px=x+1+i*(w-1.2)/n;if(i%3===0)a.ci(px+.25,y+h/2,mn(.2,h*.2));else if(i%3===1)a.rc(px,y+h*.28,.55,h*.44,.05,1);else a.pl([px,y+h*.7,px+.45,y+h*.3,px+.55,y+h*.42]);}};
SYM.lathe=(a,x,y,w,h)=>{a.rc(x,y+h*.22,w,h*.56,0,0);a.ln(x,y+h*.4,x+w,y+h*.4);a.ln(x,y+h*.6,x+w,y+h*.6);a.rc(x,y,w*.22,h,.08,1);a.ci(x+w*.28,y+h/2,mn(h*.3,w*.07),1);a.ci(x+w*.28,y+h/2,mn(h*.1,w*.02));a.rc(x+w*.82,y+h*.12,w*.12,h*.76,.08,1);a.rc(x+w*.5,y+h*.08,w*.1,h*.84,0,0);a.ln(x+w*.3,y+h/2,x+w*.82,y+h/2);};
SYM.drill=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r);a.ci(cx,cy,r*.45,1);a.rc(cx-r*.2,cy-r,r*.4,r*.8,0,1);a.ln(cx-r*.7,cy,cx+r*.7,cy);};
SYM.weld=(a,x,y,w,h)=>{a.rc(x+w*.06,y+h*.45,w*.54,h*.5,0,1);a.ln(x+w*.06,y+h*.7,x+w*.6,y+h*.7);a.ci(x+w*.78,y+h*.62,mn(w,h)*.11);a.ci(x+w*.78,y+h*.62,mn(w,h)*.05,1);a.ci(x+w*.9,y+h*.82,mn(w,h)*.09);a.pl([x+w*.7,y+h*.55,x+w*.5,y+h*.3,x+w*.35,y+h*.4]);
  a.pl([x,y+h*.1,x+w,y+h*.1],0,0,1);a.pl([x+w,y+h*.1,x+w,y+h*.9],0,0,1);};
SYM.cyls=(a,x,y,w,h,o)=>{const s=o.s||.55,nx=mx(1,Math.floor(w/s)),ny=mx(1,Math.floor(h/s));a.rc(x,y,w,h,0,0,1);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const cx=x+(i+.5)*w/nx,cy=y+(j+.5)*h/ny;a.ci(cx,cy,s*.4,1);a.ci(cx,cy,s*.13);}};
SYM.scba=(a,x,y,w,h,o)=>{const n=o.n||mx(1,Math.floor(w/.9));for(let i=0;i<n;i++){const cx=x+(i+.5)*w/n;a.rc(cx-.2,y,.4,h*.66,.2,1);a.rc(cx-.07,y+h*.66,.14,h*.07);a.ci(cx,y+h*.86,mn(.17,h*.13));a.ln(cx-.2,y+h*.3,cx+.2,y+h*.3);}};

/* ---------------- roupa, EPI, salvamento ---------------- */
SYM.suits=(a,x,y,w,h,o)=>{const n=o.n||mx(2,Math.floor(w/1.05));a.ln(x,y+h*.2,x+w,y+h*.2);for(let i=0;i<n;i++){const cx=x+(i+.5)*w/n,s=mn(.8,w/n*.8);a.ci(cx,y+h*.2,s*.2,1);a.rc(cx-s*.36,y+h*.34,s*.72,h*.44,s*.18,1);a.ln(cx-s*.36,y+h*.4,cx-s*.5,y+h*.66);a.ln(cx+s*.36,y+h*.4,cx+s*.5,y+h*.66);a.ln(cx,y+h*.55,cx,y+h*.78);a.ln(cx-s*.2,y+h*.78,cx-s*.22,y+h);a.ln(cx+s*.2,y+h*.78,cx+s*.22,y+h);}};
SYM.coats=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=o.n||mx(2,Math.floor(L/.55));H?a.ln(x,y+h/2,x+w,y+h/2):a.ln(x+w/2,y,x+w/2,y+h);for(let i=0;i<n;i++){const t=(i+.5)*L/n,s=L/n*.62,k=((i*5)%3)*.06;H?a.rc(x+t-s/2,y+k,s,h-2*k,s*.4,1):a.rc(x+k,y+t-s/2,w-2*k,s,s*.4,1);}};
SYM.boots=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,0,1);const nx=mx(1,Math.floor(w/.8)),ny=mx(1,Math.floor(h/.75));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const cx=x+(i+.5)*w/nx,cy=y+(j+.5)*h/ny;a.rc(cx-.27,cy-.24,.22,.48,.11,1);a.rc(cx+.05,cy-.24,.22,.48,.11,1);}};
SYM.hooks=(a,x,y,w,h,o)=>{const H=hz(w,h),L=H?w:h,n=o.n||mx(2,Math.floor(L/.6));H?a.ln(x,y+.1,x+w,y+.1):a.ln(x+.1,y,x+.1,y+h);for(let i=0;i<n;i++){const t=(i+.5)*L/n;if(H){a.ln(x+t,y+.1,x+t,y+h*.45);a.ci(x+t,y+h*.68,mn(h*.26,L/n*.36),i%2);}else{a.ln(x+.1,y+t,x+w*.45,y+t);a.ci(x+w*.68,y+t,mn(w*.26,L/n*.36),i%2);}}};
SYM.helmets=(a,x,y,w,h)=>{const H=hz(w,h),L=H?w:h,n=mx(2,Math.floor(L/.6)),r=mn((H?h:w)/2,L/n*.42);a.rc(x,y,w,h,0,0);for(let i=0;i<n;i++){const t=(i+.5)*L/n,cx=H?x+t:x+w/2,cy=H?y+h/2:y+t;a.ci(cx,cy,r,1);a.ci(cx,cy,r*.55);}};
SYM.jackets=(a,x,y,w,h)=>{const nx=mx(1,Math.floor(w/.85)),ny=mx(1,Math.floor(h/.75));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const xx=x+i*w/nx+.06,yy=y+j*h/ny+.05,ww=w/nx-.12,hh=h/ny-.1;a.rc(xx,yy,ww,hh,.14,1);a.rc(xx+ww*.34,yy,ww*.32,hh*.5,.08,0);a.ln(xx,yy+hh*.68,xx+ww,yy+hh*.68);}};
SYM.lifeboat=(a,x,y,w,h)=>{const cx=x+w/2,i=w*.12;a.pl([cx,y,x+w-i,y+h*.2,x+w-i,y+h*.8,cx,y+h,x+i,y+h*.8,x+i,y+h*.2],1,1);a.rc(x+i+.35,y+h*.22,w-2*i-.7,h*.5,.5);a.ci(cx,y+h*.34,mn(.45,w*.16));a.ci(cx,y+h*.62,mn(.3,w*.1),1);
  [.24,.76].forEach(f=>{a.ln(x,y+h*f,x+w,y+h*f);a.rc(x,y+h*f-.18,.24,.36,0,1);a.rc(x+w-.24,y+h*f-.18,.24,.36,0,1);});};
SYM.raft=(a,x,y,w,h)=>{a.rc(x,y,w,h,mn(w,h)*.42,1);a.ln(x+w*.3,y,x+w*.3,y+h);a.ln(x+w*.7,y,x+w*.7,y+h);a.ln(x+w*.3,y+h/2,x+w*.7,y+h/2);};
SYM.davit=(a,x,y,w,h)=>{const r=mn(w,h)*.22;a.ci(x+r,y+h-r,r,1);a.ci(x+r,y+h-r,r*.4);a.ln(x+r,y+h-r,x+w-.2,y+.2);a.ln(x+r+.3,y+h-r,x+w-.2,y+.2);a.ci(x+w-.2,y+.2,.2);};
SYM.buoy=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,1);a.ci(cx,cy,r*.52);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>a.ln(cx+dx*r*.52,cy+dy*r*.52,cx+dx*r,cy+dy*r));};
SYM.ladder=(a,x,y,w,h)=>{const H=hz(w,h);if(H){a.ln(x,y,x+w,y);a.ln(x,y+h,x+w,y+h);for(let i=0;i<=Math.floor(w/.4);i++)a.ln(x+i*.4,y,x+i*.4,y+h);}else{a.ln(x,y,x,y+h);a.ln(x+w,y,x+w,y+h);for(let i=0;i<=Math.floor(h/.4);i++)a.ln(x,y+i*.4,x+w,y+i*.4);}};
SYM.extg=(a,x,y,w,h)=>{const r=mn(w,h)/2;a.ci(x+w/2,y+h/2,r,1);a.ci(x+w/2,y+h/2,r*.45);a.ln(x+w/2,y+h/2,x+w/2+r*.8,y+h/2-r*.8);};
SYM.eyewash=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,0,1);a.ci(cx-r*.28,cy,r*.2,1);a.ci(cx+r*.28,cy,r*.2,1);a.ln(cx-r*.6,cy+r*.45,cx+r*.6,cy+r*.45);};

/* ---------------- estrutura e conves ---------------- */
SYM.truss=(a,x,y,w,h)=>{if(hz(w,h)){a.ln(x,y,x+w,y);a.ln(x,y+h,x+w,y+h);const n=mx(2,Math.round(w/(h*1.1)));for(let i=0;i<n;i++){const x0=x+i*w/n,x1=x+(i+1)*w/n;a.ln(x0,y,x0,y+h);a.ln(x0,i%2?y:y+h,x1,i%2?y+h:y);}a.ln(x+w,y,x+w,y+h);}
  else{a.ln(x,y,x,y+h);a.ln(x+w,y,x+w,y+h);const n=mx(2,Math.round(h/(w*1.1)));for(let i=0;i<n;i++){const y0=y+i*h/n,y1=y+(i+1)*h/n;a.ln(x,y0,x+w,y0);a.ln(i%2?x:x+w,y0,i%2?x+w:x,y1);}a.ln(x,y+h,x+w,y+h);}};
SYM.flame=(a,x,y,w,h)=>{a.ci(x+w*.2,y+h/2,mn(w*.2,h*.3),1);for(let k=-1;k<=1;k++){const cy=y+h/2+k*h*.28;a.pl([x+w*.4,y+h/2+k*h*.08,x+w*.6,cy-h*.1,x+w*.75,cy+h*.06,x+w,cy-h*.04]);}};
SYM.dish=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,1);a.ci(cx,cy-r*.12,r*.72);a.ln(cx,cy,cx,cy+r);a.ci(cx,cy+r*.62,r*.12,1);};
SYM.mast=(a,x,y,w,h)=>{const cx=x+w/2,cy=y+h/2;a.ln(x,y,x+w,y+h);a.ln(x+w,y,x,y+h);[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(p=>a.ci(p[0]+(p[0]<cx?.14:-.14),p[1]+(p[1]<cy?.14:-.14),.14,1));a.rc(cx-.45,cy-.45,.9,.9,0,1);a.ci(cx,cy,.22);a.ln(cx-1.1,cy,cx+1.1,cy);a.ln(cx,cy-1.1,cx,cy+1.1);};
SYM.muster=(a,x,y,w,h)=>{a.rc(x,y,w,h,.1);const cx=x+w/2,cy=y+h/2,s=mn(w,h)*.16;[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([dx,dy])=>{const ox=cx+dx*w*.42,oy=cy+dy*h*.42,ix=cx+dx*w*.16,iy=cy+dy*h*.16;a.ln(ox,oy,ix,iy);a.pl([ix,iy,ix+dx*s,iy,ix,iy+dy*s],1,1);});a.ci(cx,cy-.18,.2,1);a.ci(cx-.3,cy+.2,.18,1);a.ci(cx+.3,cy+.2,.18,1);};
SYM.tcards=(a,x,y,w,h)=>{a.rc(x,y,w,h);const H=hz(w,h),nx=mx(2,Math.floor(w/(H?.45:.55))),ny=mx(2,Math.floor(h/(H?.55:.45)));for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const xx=x+i*w/nx+.06,yy=y+j*h/ny+.06,ww=w/nx-.12,hh=h/ny-.12;if((i*7+j*3)%5===0)a.rc(xx,yy,ww,hh,0,0,1);else a.rc(xx,yy,ww,hh,0,1);}};
/* painel mimico: esquema dos tanques ligados num coletor, uma lampada por tanque */
SYM.mimic=(a,x,y,w,h)=>{a.rc(x,y,w,h,.08);const m=.3,tw=(w-2*m)*.22,th=(h-2*m)*.28,mid=y+h/2;
  a.ln(x+m+tw/2,mid,x+w-m-tw/2,mid);
  [0,1,2].forEach(i=>[0,1].forEach(j=>{const px=x+m+i*(w-2*m-tw)/2,py=j?y+h-m-th:y+m,cx=px+tw/2;a.rc(px,py,tw,th,.05,(i+j)%2);a.ln(cx,j?py:py+th,cx,mid);a.ci(cx,j?py-.26:py+th+.26,.15,(i*2+j)%3===0?1:0);}));};
SYM.rail=(a,x,y,w,h)=>{const H=hz(w,h),L=H?w:h,n=mx(1,Math.round(L/1.4));H?a.ln(x,y+h/2,x+w,y+h/2):a.ln(x+w/2,y,x+w/2,y+h);for(let i=0;i<=n;i++)a.ci(H?x+i*w/n:x+w/2,H?y+h/2:y+i*h/n,.12,1);};
SYM.water=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,1);a.rc(x+.25,y+.25,w-.5,h-.5);const n=mx(3,Math.floor(h/.9));for(let j=0;j<n;j++){const yy=y+(j+.6)*h/n,p=[];for(let i=0;i<=10;i++)p.push(x+.5+i*(w-1)/10,yy+(i%2?-.12:.12));a.pl(p);}};
SYM.beam=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,1);hz(w,h)?a.ln(x,y+h/2,x+w,y+h/2):a.ln(x+w/2,y,x+w/2,y+h);};
SYM.fence=(a,x,y,w,h)=>{const H=hz(w,h),L=H?w:h,n=mx(2,Math.round(L/1.1));H?a.ln(x,y+h/2,x+w,y+h/2):a.ln(x+w/2,y,x+w/2,y+h);for(let i=0;i<=n;i++)a.rc((H?x+i*w/n:x+w/2)-.1,(H?y+h/2:y+i*h/n)-.1,.2,.2,0,1);};
SYM.yellow=(a,x,y,w,h)=>{if(w>0&&h>0)a.rc(x,y,w,h,0,0,1);};
SYM.yline=(a,x,y,w,h)=>a.line2(x,y,x+w,y+h);
SYM.stain=(a,x,y,w,h)=>{const cx=x+w/2,cy=y+h/2,p=[];for(let i=0;i<11;i++){const t=i*2*PI/11,k=.72+((i*7)%5)*.07;p.push(cx+Math.cos(t)*w/2*k,cy+Math.sin(t)*h/2*k);}a.pl(p,1,0,1);};
SYM.plate=(a,x,y,w,h)=>{a.rc(x,y,w,h,0,0,1);[[x+.18,y+.18],[x+w-.18,y+.18],[x+.18,y+h-.18],[x+w-.18,y+h-.18]].forEach(p=>a.ci(p[0],p[1],.08,1));};
SYM.blind=(a,x,y,w,h)=>{const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r,1,1);a.ln(cx-r*.7,cy-r*.7,cx+r*.7,cy+r*.7);a.ln(cx+r*.7,cy-r*.7,cx-r*.7,cy+r*.7);};
SYM.bigH=(a,x,y,w,h)=>{const t=w*.2;a.rc(x,y,t,h,0,1);a.rc(x+w-t,y,t,h,0,1);a.rc(x+t,y+h/2-t/2,w-2*t,t,0,1);};
SYM.sheave=(a,x,y,w,h)=>{const r=mn(w,h)/2;a.ci(x+w/2,y+h/2,r);a.ci(x+w/2,y+h/2,r*.72);a.ci(x+w/2,y+h/2,r*.16,1);a.ln(x,y+h/2,x+w,y+h/2);};
SYM.chain=(a,x,y,w,h,o)=>{const n=mx(3,Math.floor(Math.hypot(w,h)/.35));for(let i=0;i<n;i++)a.ci(x+(i+.5)*w/n,y+(i+.5)*h/n,.12);};
SYM.arc=(a,x,y,w,h,o)=>{/* poco redondo: anel duplo */const r=mn(w,h)/2,cx=x+w/2,cy=y+h/2;a.ci(cx,cy,r);a.ci(cx,cy,r*.9);for(let k=0;k<12;k++){const t=k*PI/6;a.ln(cx+Math.cos(t)*r*.9,cy+Math.sin(t)*r*.9,cx+Math.cos(t)*r,cy+Math.sin(t)*r);}};
SYM.txt=(a,x,y,w,h,o)=>a.tx(x+w/2,y+h*.8,o.t,o.sz||4.4,1,1);
/* guindaste: pedestal em p, lanca trelicada ate "to" (coordenadas da sala) */
SYM.crane=(a,x,y,w,h,o)=>{const [px,py]=o.p,[tx,ty]=o.to,dx=tx-px,dy=ty-py,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
  const w0=.55,w1=.2,pt=(s,wd,k)=>[px+ux*s+nx*wd*k,py+uy*s+ny*wd*k];
  a.ci(px,py,1.15,1);a.ci(px,py,.45);const s0=pt(.6,w0,1),s1=pt(.6,w0,-1),e0=pt(L,w1,1),e1=pt(L,w1,-1);a.ln(s0[0],s0[1],e0[0],e0[1]);a.ln(s1[0],s1[1],e1[0],e1[1]);
  const n=mx(4,Math.round(L/1.1));for(let i=0;i<n;i++){const t0=.6+(L-.6)*i/n,t1=.6+(L-.6)*(i+1)/n,wa=w0+(w1-w0)*i/n,wb=w0+(w1-w0)*(i+1)/n,A=pt(t0,wa,i%2?1:-1),B=pt(t1,wb,i%2?-1:1);a.ln(A[0],A[1],B[0],B[1]);}
  a.ci(tx,ty,.3);a.ci(tx,ty,.1,1);
  const cx=px+(o.cab?o.cab[0]:1.2),cy=py+(o.cab?o.cab[1]:.4);a.rc(cx,cy,1.7,1.5,.2,1);a.rc(cx+.2,cy+.2,1.3,.35,.08);a.rc(cx+.55,cy+.75,.55,.5,.12);
  if(o.crack)a.pl([cx+.2,cy+.55,cx+.6,cy+.3,cx+.8,cy+.5,cx+1.1,cy+.22]);if(o.rope){a.pl([cx+.45,cy+.8,cx+1.2,cy+1.2,cx+.5,cy+1.2,cx+1.2,cy+.8]);}};

/* ============================================================
   SALAS.  r(id, itens, {lp:[x,y] centro do nome, fl:'tile'|'grate'})
   item: [simbolo, x, y, largura, profundidade, opcoes]   |   ['pipe',[x,y,x,y,...]]
   ============================================================ */
const r=(id,it,o)=>{ROOMS[id]=Object.assign({it:it},o||{});};
const rep=(s,n,x,y,w,h,dx,dy,o)=>Array.from({length:n},(_,i)=>[s,x+i*dx,y+i*dy,w,h,o?Object.assign({},o):undefined]);

/* ================= MODULE DECK ================= */
r('ms_cal',[['board',.4,.3,2.8,.5],['desk',3.6,.35,2.2,.95,{d:'n'}],['chair',5.95,.55,.65,.65,{d:'e'}],['lockers',6.9,.35,.75,1.3,{n:2,d:'w'}],
  ['shelf',.3,.9,.5,1.2],['cab',7.05,2.2,.6,1.8],['bed',.35,4.45,2.65,1.2,{d:'w'}],['sofa',5.2,4.55,2.45,1.1,{d:'s'}]]);
r('ms_les',[['bench2',.35,.35,3.0,.95],['shelf',5.7,.35,2.95,.6],['coats',5.9,1.15,2.2,.7],['cab',8.2,2.2,.5,2.0],['boots',.35,2.3,.9,1.5],
  ['desk',.35,5.55,2.3,1.05,{d:'s'}],['chair',1.2,4.85,.65,.65,{d:'n'}],['bed',5.6,5.35,3.05,1.3,{d:'e'}]]);
r('ms_chl',[['bed',.35,.35,2.5,1.5,{d:'w'}],['board',3.2,.3,2.4,.45],['desk',3.2,.85,2.4,.9,{d:'n',pc:0}],['disc',3.5,1.05,.5,.5,{over:1}],['chair',4.2,1.85,.65,.65,{d:'s'}],
  ['suits',6.1,.35,4.3,1.9,{n:4}],['cyls',13.0,.35,1.65,1.1],['helmets',12.9,1.7,1.75,.65],['board',.35,6.35,3.4,.35],['sofa',.7,4.8,2.8,1.25,{d:'s'}],['rtable',4.2,5.2,1.3,1.3],
  ['cab',9.0,5.9,2.2,.75],['lockers',11.6,5.9,3.05,.75,{n:4,d:'n'}]]);
r('mb_ent',[['bench',1.7,.4,2.0,.7],['coats',3.9,.35,2.7,.7],['board',.3,3.5,.35,2.4],['extg',5.95,2.1,.65,.65],['boots',.35,10.3,3.9,1.35],['cab',5.2,10.4,1.45,1.25]]);
r('md3',[['shadow',.35,.3,4.2,.8,{n:9,miss:[2,5,6]}],['bench2',.35,1.12,4.2,.8],['reel',6.8,.4,1.3,1.3],['pump',8.35,.45,1.35,1.0],['cab',9.9,.35,.75,1.7],
  ['reel',.4,3.1,1.35,1.35],['bench2',.35,5.35,3.9,1.2],['shelf',6.8,5.9,2.8,.75],['swgr',9.9,3.2,.75,3.45,{d:'w'}]]);
r('md12',[['rack',.35,.35,4.1,.95],['rack',6.5,.35,4.15,.95],['shelf',.35,3.75,5.1,.9],['rack',5.8,3.7,3.9,.95],['valve',8.8,1.5,.8,.8],['valve',8.8,2.55,.8,.8],['pallet',9.9,1.5,.75,2.1]]);
r('md2',[['panel',.35,.3,2.7,.75,{flag:4}],['panel',4.95,.3,2.7,.75],['screens',.9,5.25,6.2,.4,{n:6}],['counter',.9,4.65,6.2,.55],['chair',.95,3.95,.65,.65,{d:'n'}],['chair',6.3,3.95,.65,.65,{d:'n'}],
  ['swgr',7.05,1.5,.6,2.5,{d:'w'}],['table',.35,4.0,.5,.55]]);
r('md1',[['lockers',.35,.35,.85,1.2,{n:2,d:'e'}],['lockers',.35,2.5,.85,6.15,{n:9,d:'e'}],['lockers',4.8,.35,.85,2.7,{n:4,d:'w'}],['bench',4.55,5.0,.55,1.6],['boots',4.2,6.75,1.45,1.9],['yline',1.35,3.3,1.2,0,{fl:1}]]);
r('mc_chg',[['lockers',.35,.35,4.7,.65],['lockers',6.95,.35,4.7,.65],['bench',.8,1.25,3.8,.5],['bench',7.4,1.25,3.8,.5],['lockers',.35,6.0,4.7,.65,{d:'n'}],['lockers',6.95,6.0,4.7,.65,{d:'n'}],
  ['crate',.4,2.3,1.35,1.2],['sink',.35,3.75,.7,.75,{d:'w'}],['sink',.35,4.6,.7,.75,{d:'w'}],['shower',10.25,2.2,1.4,1.4],['shower',10.25,3.75,1.4,1.4]],{fl:'tile'});
r('md_ppe',[['lockers',.35,.35,8.0,.75],['helmets',.35,1.3,8.0,.6],['shelf',10.75,.35,.9,3.9],['coats',.35,4.7,4.6,1.1],['bench',.6,6.0,4.1,.6],['boots',7.3,4.65,2.9,1.1],['hooks',7.1,6.0,4.55,.65]]);
r('md_ins',[['bench2',.35,.35,3.6,1.0],['shelf',.35,1.45,3.6,.65,{step:.6}],['panel',6.1,.3,3.55,.75],['pump',6.4,1.25,1.9,1.0],['drum',8.65,1.2,1.0,1.0],
  ['bench2',.35,6.5,3.6,1.15],['stool',1.9,5.7,.6,.6],['shelf',6.05,6.9,3.6,.75],['cab',8.5,5.7,1.15,1.0]]);
r('mx_gas1',[['panel',.35,.35,3.2,1.3,{flag:5}],['panel',5.45,.35,3.2,1.3],['swgr',.35,2.4,.85,3.2,{d:'e'}],['cyls',.4,6.55,3.0,1.1],['table',5.55,6.55,3.1,1.1],['radio',5.8,6.8,.9,.55,{over:1}],['radio',7.0,6.8,.9,.55,{over:1}]]);
r('md5',[['shaker',.5,.5,3.2,2.5],['shaker',4.2,.5,3.2,2.5],['shaker',11.0,.5,3.2,2.5],['pump',14.9,.8,3.7,1.4],['pump',14.9,2.7,3.7,1.4],
  ['slab',.5,6.7,5.8,2.8,{r:.2}],['hatch',.8,7.0,5.2,2.2,{over:1}],['slab',12.7,6.7,5.8,2.8,{r:.2}],['hatch',13.0,7.0,5.2,2.2,{over:1}],['reel',7.2,7.6,1.7,1.7],['reel',9.5,7.6,1.7,1.7],
  ['pipe',[2.1,3.0,2.1,6.7]],['pipe',[5.8,3.0,5.8,6.7]],['pipe',[12.6,3.0,13.6,4.8,13.6,6.7]]]);
r('md_lab',[['hood',.35,.35,2.6,1.5],['slab',.6,.6,2.1,1.0,{over:1}],['counter',3.5,.35,4.15,1.0],['drums',3.8,.5,3.5,.6,{s:.55,over:1}],
  ['counter',6.5,1.6,1.15,5.2],['drums',6.7,1.9,.7,2.2,{s:.55,over:1}],['crt',6.65,4.6,.85,.85,{over:1,d:'e'}],['drum',6.7,5.8,.75,.75,{over:1}],
  ['counter',.35,2.2,1.2,4.5],['disc',.6,2.6,.7,.7,{over:1}],['box',.55,3.9,.8,.8,{over:1,f:1}],['reel',.55,5.3,.8,.8,{over:1}],
  ['table',2.8,3.0,2.5,2.6],['drum',3.1,3.4,.8,.8,{over:1}],['box',4.2,4.2,.8,.9,{over:1,f:1}],
  ['counter',6.5,9.2,1.15,4.8],['drums',6.7,9.5,.7,4.2,{s:.55,over:1}],['sink',.35,9.5,1.1,1.4,{d:'w'}],['eyewash',.45,11.3,.9,.9],['table',2.8,10.4,2.5,2.6],['shelf',3.1,10.7,1.9,2.0,{over:1,step:.5}],
  ['shelf',.35,14.6,2.5,1.05],['shelf',5.2,14.6,2.45,1.05]]);
r('md_chem',[['bund',.35,.35,4.8,2.9],['bund',5.85,.35,4.8,2.9],['chain',.4,3.5,10.2,0,{fl:1}],['ibc',.6,3.8,2.0,2.0],['ibc',3.1,3.8,2.0,2.0],['ibc',5.9,3.8,2.0,2.0],['ibc',8.4,3.8,2.0,2.0],
  ['sacks',.5,9.4,2.8,2.4],['sacks',4.1,9.4,2.8,2.4],['pallet',7.7,9.4,2.6,2.4],['bund',.35,12.7,3.9,2.9],['eyewash',9.3,12.6,1.1,1.1],['shower',9.2,14.0,1.4,1.4],['crate',7.1,14.3,1.5,1.3]]);
r('md6',[['vessel',2.0,2.0,15.8,2.6],['vessel',2.0,7.5,15.8,2.6],['pipe',[1.3,11.1,18.8,11.1]],['pipe',[4.0,10.1,4.0,11.1]],['pipe',[15.0,10.1,15.0,11.1]],['pipe',[3.4,4.6,3.4,7.5]],
  ['valve',3.0,5.6,.8,.8],['valve',8.6,10.7,.8,.8],['valve',12.0,10.7,.8,.8],['tank',15.7,4.9,2.4,2.4],['pipe',[16.9,4.6,16.9,4.9]],['swgr',.4,.5,3.2,.85],['panel',16.0,.45,3.2,.85]],{fl:'grate'});
r('md7',[['comp',.5,.5,9.0,2.3],['comp',.5,3.2,9.0,2.3],['comp',.5,8.6,9.0,2.6],['pipe',[9.6,1.6,9.6,12.0]],['panel',.35,12.6,3.4,1.05],['vessel',6.4,12.3,3.2,1.35]],{fl:'grate'});
r('md10',[['lathe',.5,.6,5.6,1.5],['bench2',7.0,.35,2.65,1.0],['drill',8.2,1.8,1.3,1.3],['bench2',2.4,3.5,5.6,1.25],['stain',3.9,3.65,.8,.8,{over:1}],['stain',5.4,3.9,.7,.7,{over:1}],['stain',6.6,3.6,.8,.8,{over:1}],
  ['radio',8.5,3.6,1.1,.75],['rack',.35,2.5,.95,7.4],['counter',8.55,5.0,1.1,4.4],['weld',.35,10.4,3.4,3.25],['cab',6.5,12.4,3.15,1.25],['drill',8.0,10.2,1.4,1.4]]);
r('md9',[['tank',.6,.6,3.4,3.4],['tank',9.0,.6,3.4,3.4],['vessel',.8,4.8,11.4,1.8],['vessel',.8,7.2,11.4,1.8],['pump',.8,9.9,3.8,1.4],['pump',7.6,9.9,3.8,1.4],
  ['cyls',.6,12.4,4.6,3.0,{s:.75}],['ahu',7.0,12.4,5.4,3.0],['comp',.6,16.4,6.4,2.4],['pump',8.0,16.8,3.8,1.4],['tank',.6,19.5,3.2,3.2],['tank',4.4,19.5,3.2,3.2],
  ['swgr',.35,23.9,5.0,1.75,{d:'n'}],['pipe',[12.4,4.0,12.4,19.0]],['pipe',[2.2,22.7,2.2,23.9]]],{fl:'grate'});
r('md8',[['vessel',.8,.5,8.0,2.0],['vessel',11.2,.5,8.0,2.0],['blind',9.2,1.0,1.0,1.0],['blind',10.0,5.5,1.1,1.1],['pallet',.6,5.6,4.6,1.8],['blind',11.6,5.5,1.1,1.1],['crate',17.4,5.4,2.0,2.0],['pipe',[1.0,3.6,5.0,3.6]],['blind',.5,3.2,.8,.8]]);
r('mx_sto1',[['shelf',.35,.35,1.25,7.3],['shelf',6.4,.35,1.25,7.3],['drums',1.75,.4,1.35,2.0,{s:.65}],['crate',4.9,.45,1.35,1.35],['pallet',1.75,5.6,1.35,2.0],['pallet',4.9,5.6,1.35,2.0]]);
r('md_scba',[['scba',2.7,.35,6.95,1.35,{n:8}],['scba',2.7,1.85,6.95,1.35,{n:8}],['comp',.4,5.9,3.4,1.75],['cyls',6.2,5.6,3.45,2.05,{s:.68}],['bench',3.4,5.1,2.8,.6]]);
r('md_trf',[['xfmr',.4,.35,3.7,2.05],['xfmr',4.5,.35,3.7,2.05],['xfmr',6.9,5.6,3.75,2.05],['swgr',.35,6.35,4.1,1.3,{d:'n'}],['beam',10.12,2.4,.6,3.0],['stain',8.4,3.0,1.5,1.2,{fl:1}],['fence',.4,2.45,7.8,.2,{fl:1}],['fence',6.8,5.35,3.15,.2,{fl:1}]]);
r('mx_sto2',[...rep('beam',4,.4,.45,5.6,.28,0,.55),...rep('beam',4,8.0,.45,5.6,.28,0,.55),['shelf',.35,6.4,5.7,1.25],['reel',8.0,5.7,1.8,1.8],['reel',10.0,5.7,1.8,1.8],['reel',12.0,5.7,1.6,1.6],['crate',.5,2.9,1.6,1.4,{}]],{lp:[7.6,4.6]});
r('md_inj',[['tank',.4,.4,2.2,2.2],['tank',.4,2.9,2.2,2.2],['tank',.4,5.4,2.2,2.2],['pump',9.3,.6,2.35,.9],['pump',9.3,2.7,2.35,.9],['pump',9.3,4.9,2.35,.9],['pipe',[2.6,1.5,3.4,1.5,3.4,.9,5.0,.9]],['pipe',[2.6,6.5,3.4,6.5,3.4,7.2,5.0,7.2]],['pipe',[9.3,1.05,8.8,1.05,8.8,5.35,9.3,5.35]],['panel',9.3,6.5,2.35,1.15]]);
r('md_wc',[['stalls',.35,.35,3.0,2.0,{n:2}],['lockers',3.9,.35,2.2,.7,{n:3}],['sink',.35,2.9,.75,.9,{d:'w'}],['sink',.35,4.0,.75,.9,{d:'w'}],['sink',.35,5.1,.75,.9,{d:'w'}],['box',8.4,2.4,1.25,.9,{r:.2,f:1}],['drum',8.75,3.5,.7,.7],
  ['sink',8.5,6.2,1.15,1.45,{d:'e'}],['crate',6.4,6.4,1.4,1.25],['bench',.5,6.9,3.0,.65]],{fl:'tile'});
r('mx_foam',[['tank',.7,.55,3.9,3.9],['tank',7.4,.55,3.9,3.9],['pump',.9,6.2,3.9,1.5],['pump',7.2,6.2,3.9,1.5],['pipe',[2.6,4.45,2.6,6.2]],['pipe',[9.35,4.45,9.35,6.2]],['pipe',[1.0,8.9,4.8,8.9,4.8,8.2]],['pipe',[11.0,8.9,7.2,8.9]],['valve',2.0,8.5,.8,.8],['valve',9.0,8.5,.8,.8]]);
r('mx_gas2',[['swgr',.35,.35,4.4,1.3],['swgr',7.25,.35,4.4,1.3],['panel',.35,2.1,3.2,1.2],['pipe',[11.65,2.4,9.8,2.4,9.8,1.65]],['pipe',[11.65,3.1,8.4,3.1,8.4,1.65]],['cyls',.4,8.1,3.8,1.55,{s:.7}],['desk',7.6,8.5,3.0,1.1,{d:'s'}],['chair',8.75,7.65,.65,.65,{d:'n'}],['extg',10.8,8.8,.7,.7]]);
r('mx_sto3',[['hooks',.35,.35,4.6,1.3,{n:6}],['hooks',7.05,.35,4.6,1.3,{n:6}],['reel',.6,2.2,1.6,1.6],['reel',9.8,2.2,1.6,1.6],['pallet',.35,7.0,2.3,2.4],['pallet',2.9,7.0,2.0,2.4],['winch',7.0,6.8,4.65,1.4],['winch',7.0,8.45,4.65,1.2]]);
r('mx_sto4',[['crate',.35,.35,2.5,2.5],['crate',5.15,.35,2.5,2.5],['crate',.35,7.15,2.5,2.5],['pallet',5.15,7.15,2.5,2.5],['hatch',5.35,7.35,2.1,2.1,{over:1}],['shelf',.35,3.1,1.1,3.9],['shelf',6.55,3.1,1.1,3.9]]);
{const X=[3.2,6.6,10.0,14.0,17.4,20.8],Y=[3.6,7.6,11.6,15.6],W=[],P=[];
 Y.forEach(y=>X.forEach(x=>W.push(['wellhead',x-.75,y-.75,1.5,1.5])));
 X.forEach(x=>P.push(['pipe',[x+1.0,3.6,x+1.0,18.3]]));
 Y.forEach(y=>X.forEach(x=>P.push(['pipe',[x+.75,y,x+1.0,y]])));
 r('md4',[...P,...W,['pipe',[2.0,18.3,22.4,18.3]],['pipe',[2.0,19.1,22.4,19.1]],...X.map(x=>['valve',x+.6,18.3,.8,.8]),['panel',.5,20.3,4.5,1.2]],{fl:'grate'});
 const T=[];Y.forEach(y=>X.forEach(x=>T.push(['xmas',x-.9,y-.9,1.8,1.8])));
 const Q=[];Y.forEach(y=>Q.push(['pipe',[2.3,y+1.55,21.7,y+1.55]]));
 r('cd7',[...Q,...T,['pipe',[2.3,5.15,2.3,19.4,12.0,19.4]],['panel',.4,.4,2.0,1.4],['extg',22.6,.6,.8,.8]],{fl:'grate'});}
r('mb_hvac',[['ahu',.35,.35,8.4,1.85],['ahu',11.25,.35,8.4,1.85],['slab',2.4,6.0,6.2,1.65,{r:.2}],['fan',2.8,6.1,1.45,1.45,{over:1}],['fan',6.2,6.1,1.45,1.45,{over:1}],['slab',11.4,6.0,6.2,1.65,{r:.2}],['fan',11.8,6.1,1.45,1.45,{over:1}],['fan',15.2,6.1,1.45,1.45,{over:1}],['shelf',18.5,5.2,1.15,2.45,{step:.5}],['pipe',[8.75,1.2,9.1,1.2,9.1,1.9,11.0,1.9,11.0,1.2,11.25,1.2]]]);
r('mb_wtr',[['tank',2.1,.35,2.25,2.25],['tank',6.2,.35,2.25,2.25],['tank',11.5,.35,2.25,2.25],['tank',15.6,.35,2.25,2.25],['pipe',[4.35,1.45,6.2,1.45]],['pipe',[8.45,1.45,11.5,1.45]],['pipe',[13.75,1.45,15.6,1.45]],
  ['vessel',2.2,4.7,4.8,1.1],['tank',8.0,4.8,1.5,1.5],['tank',9.8,4.8,1.5,1.5],['pump',12.4,5.0,2.9,1.3],['pump',15.9,5.0,2.1,1.3],['pipe',[7.0,5.25,8.0,5.4]],['pipe',[11.3,5.55,12.4,5.65]]]);
r('mb_ups',[['swgr',.35,.35,19.3,1.15,{n:18}],['dashed',1.9,1.6,16.2,.5,{fl:1}],['batt',2.4,4.2,9.6,1.45,{rows:2}],['swgr',13.0,4.4,4.6,1.25,{d:'n'}]]);
r('mb_prov',[['rack',.35,.35,5.6,1.4],['rack',6.3,.35,8.4,1.4],['shelf',2.2,5.4,6.4,1.25],['sacks',11.4,5.1,1.5,1.55],['pallet',13.2,5.1,1.7,1.55],
  ['box',15.6,.35,4.05,6.3,{}],['shelf',17.4,.55,2.05,.9,{over:1}],['shelf',18.5,1.7,.95,4.75,{over:1}],['shelf',15.8,5.5,2.4,.95,{over:1}],['txt',15.9,2.8,2.4,1.0,{t:'COLD',sz:5,over:1,under:1}]],{lp:[10.2,3.5]});
r('mb_stp',[['slab',.35,.35,4.4,1.95,{r:.15}],['slab',5.25,.35,4.4,1.95,{r:.15}],...rep('disc',5,.7,.6,.45,.45,.78,0,{over:1}),...rep('disc',5,5.6,1.6,.45,.45,.78,0,{over:1}),['tank',.5,5.55,2.1,2.1],['pump',3.3,6.1,3.6,1.2],['swgr',7.7,6.2,1.95,1.45,{d:'n'}],['pipe',[1.55,2.3,1.55,5.55]]]);
r('mb_inc',[['slab',.35,.35,3.9,2.25,{r:.2,dash:1}],['box',1.5,2.0,1.5,.6,{over:1,dash:1}],['tank',4.7,.5,1.8,1.8,{dash:1}],['pipe',[4.25,1.4,4.7,1.4]],['crate',8.2,.35,1.45,1.4],['crate',8.2,1.9,1.45,1.4],['drum',.45,5.6,1.2,1.2],['swgr',6.4,6.4,3.25,1.25,{d:'n',dash:1}],['chain',.5,2.62,3.6,0,{fl:1}]]);

/* ================= WEATHER DECK ================= */
r('wd8',[['crane',.7,.3,11.0,3.5,{p:[1.85,1.45],to:[11.2,.8],cab:[1.1,.55]}]],{lp:[7.4,3.7]});
r('wd9',[['crane',.3,.3,11.0,3.5,{p:[10.15,1.45],to:[.8,.8],cab:[-2.8,.55],rope:1}]],{lp:[4.4,3.7]});
r('wd10',[['crane',.7,2.2,11.0,3.5,{p:[1.85,4.45],to:[11.2,5.2],cab:[1.1,-2.1],crack:1}]],{lp:[7.4,2.4]});
r('wd14',[['yellow',.7,.6,6.6,3.8,{fl:1}],['muster',2.4,.9,3.2,3.2],['lockers',.35,10.3,2.6,1.35,{n:3,d:'n'}],['jackets',5.1,10.2,2.55,1.45]]);
r('wd_tc',[['tcards',.35,.35,1.35,4.3],['shelf',2.4,4.1,3.5,.6],['radio',6.4,3.9,1.25,.75]]);
r('wd6',[['lifeboat',2.0,.45,3.4,6.1],['lifeboat',7.6,.45,3.4,6.1],['lifeboat',19.0,.45,3.4,6.1],['lifeboat',24.6,.45,3.4,6.1],['jackets',12.4,.4,5.2,1.6]],{lp:[15.0,3.6]});
r('wd3',[['container',1.4,1.4,6.1,2.45],['container',8.2,1.4,6.1,2.45],['container',15.0,1.4,6.1,2.45],['container',24.4,1.4,6.1,2.45],['container',31.2,1.4,6.1,2.45],['container',38.0,1.4,6.1,2.45],
  ['container',1.4,4.35,6.1,2.45],['container',8.2,4.35,6.1,2.45],['container',31.2,4.35,6.1,2.45],['container',38.0,4.35,6.1,2.45],
  ['yellow',10.0,8.4,26.0,6.6,{fl:1}],['hatch',20.0,9.6,6.0,4.2,{fl:1}],['pallet',3.0,9.0,3.0,2.4],['pallet',3.0,12.0,3.0,2.4],['drums',38.4,9.0,3.6,3.2],['cyls',42.4,9.0,2.2,3.2,{s:.7}],
  ['beam',28.0,10.0,6.5,.4],['beam',28.0,10.7,6.5,.4],['beam',28.0,11.4,6.5,.4],['beam',28.0,12.1,6.5,.4],['crate',12.5,10.2,2.8,2.6],
  ['container',1.4,17.0,6.1,2.45],['container',8.2,17.0,6.1,2.45],['container',15.0,17.0,6.1,2.45],['container',1.4,20.0,6.1,2.45],['container',26.0,17.0,6.1,2.45],['slab',33.0,17.0,4.6,2.6,{r:.5}],['slab',38.6,17.0,4.6,2.6,{r:.5}]],{fl:'grate'});
r('wd5',[['yellow',2.9,.4,5.4,3.1,{fl:1}],['tank',4.1,.45,3.0,3.0],['disc',5.2,1.55,.8,.8,{over:1}],['vessel',.5,5.6,3.4,2.2],['pipe',[2.2,5.6,2.2,3.0,4.1,2.0]],['valve',6.4,5.9,.8,.8],['pipe',[3.9,6.7,8.6,6.7,8.6,2.4,7.1,2.1]]]);
r('wd7',[['hooks',.35,.35,.9,8.3,{n:12}],['helmets',4.9,.35,.75,3.0],['shelf',4.9,3.4,.75,3.1],['box',4.0,6.9,1.65,1.75,{r:.7}],['stain',4.35,7.3,1.0,.9,{over:1}]]);
r('wd16',[['rail',.5,.45,9.0,.2],['beam',.5,.8,9.0,.3],['beam',.5,1.55,9.0,.45],['beam',.5,2.45,9.0,.3],['ladder',.5,3.2,9.0,.6],['beam',.5,6.4,9.0,.3],['beam',.5,7.15,9.0,.45],
  ['beam',1.2,.5,.3,3.4,{over:1}],['beam',4.85,.5,.3,3.4,{over:1}],['beam',8.5,.5,.3,3.4,{over:1}],['beam',1.2,6.1,.3,1.9,{over:1}],['beam',8.5,6.1,.3,1.9,{over:1}]]);
r('wd17',[['container',.6,.6,6.1,2.45],['weld',7.5,.5,2.9,2.8],['cyls',11.0,.6,1.8,1.6,{s:.6}],...rep('beam',4,20.4,.7,10.8,.26,0,.5),['pallet',.8,5.0,2.6,2.4],['pallet',3.7,5.0,2.6,2.4],['crate',6.6,5.2,2.2,2.2],['slab',21.8,5.0,5.0,2.4,{r:.5}],['drums',28.0,4.9,3.4,2.5]]);
r('wd18',[['reel',.8,.7,2.8,2.8],['reel',4.0,.7,2.8,2.8],['container',8.4,.7,6.1,2.45],['container',24.0,.7,6.1,2.45],['pallet',31.0,.7,2.4,2.2],['crate',1.0,4.9,2.4,2.3],['crate',3.7,4.9,2.4,2.3],['winch',8.4,5.0,5.0,2.2],['cyls',15.0,5.2,2.2,1.8,{s:.65}],...rep('beam',3,18.4,5.4,6.4,.28,0,.6)]);
r('wd15',[['shelf',.35,.35,3.4,.9],['shelf',6.25,.35,3.4,.9],['bench2',6.4,1.7,3.25,1.1],['reel',.6,7.1,2.2,2.2],['reel',3.2,7.1,2.2,2.2],['cyls',6.4,7.9,3.25,1.4,{s:.65}],['drum',8.6,6.4,1.0,1.0],['crate',.45,2.0,1.8,1.7]]);
r('wd_raft',[...rep('raft',5,.9,.8,2.5,1.9,3.45,0),['ladder',.6,3.6,.9,3.9],['davit',2.4,4.9,3.4,2.6],['buoy',11.4,6.2,1.2,1.2],['buoy',13.2,6.2,1.2,1.2],['rail',1.8,7.5,6.2,.15,{fl:1}]]);
r('wd4',[['rail',2.0,1.6,18.0,.2,{fl:1}],['box',3.0,2.4,17.0,16.2,{under:1}],['slab',3.0,2.4,1.5,1.5,{over:1}],['slab',18.5,2.4,1.5,1.5,{over:1}],['slab',3.0,17.1,1.5,1.5,{over:1}],['slab',18.5,17.1,1.5,1.5,{over:1}],
  ['pipe',[4.5,3.9,9.0,8.0]],['pipe',[18.5,3.9,14.0,8.0]],['pipe',[4.5,17.1,9.0,13.0]],['pipe',[18.5,17.1,14.0,13.0]],['pipe',[4.5,3.2,18.5,3.2]],['pipe',[4.5,17.8,18.5,17.8]],
  ['box',9.0,8.0,5.0,5.0,{over:1}],['sheave',9.4,8.6,1.7,1.7,{over:1}],['sheave',11.9,8.6,1.7,1.7,{over:1}],['sheave',10.65,10.9,1.7,1.7,{over:1}],['ladder',20.6,4.0,.8,12.5]]);
r('wd11',[['truss',.4,1.3,12.2,1.6],['flame',12.7,.8,2.0,2.6],['pipe',[.4,2.1,12.6,2.1]],['pipe',[7.9,2.9,12.0,4.0,12.0,7.4]],['panel',.5,7.8,3.4,1.5],['vessel',10.4,7.4,4.1,1.9]]);
r('wd13',[['dashed',3.2,1.0,12.0,12.0,{fl:1,r:6}],['dashed',5.4,3.2,7.6,7.6,{fl:1,r:4}],['bigH',7.9,5.2,2.6,3.6,{fl:1}],['container',15.5,1.0,6.0,2.45,{dash:1}],['tank',16.6,4.4,3.4,3.4,{dash:1}],['tank',16.6,8.4,3.4,3.4,{dash:1}],['hatch',2.4,12.4,3.4,2.6],['plate',6.8,13.0,2.8,2.2],['plate',.8,8.0,2.0,3.0],['blind',.9,1.2,1.2,1.2]]);
r('wd_hb',[['dashed',3.4,.9,14.2,14.2,{fl:1,r:7.1}],['dashed',5.4,2.9,10.2,10.2,{fl:1,r:5.1}],['bigH',8.6,5.2,3.8,5.6],['windsock',1.3,1.2,2.4,1.1],['rail',.6,.5,20.8,.2,{fl:1}],['rail',.6,.6,.2,14.4,{fl:1}],['rail',21.2,.6,.2,12.4,{fl:1}]]);

/* ================= CELLAR DECK ================= */
r('cd4',[['container',.5,.5,6.1,2.45],['container',7.2,.5,6.1,2.45],['container',13.9,.5,6.1,2.45],['container',25.2,.5,6.1,2.45],['container',31.9,.5,6.1,2.45],
  ['container',6.8,4.3,6.1,2.45],['container',16.2,4.3,6.1,2.45],['container',24.0,4.3,6.1,2.45],['container',.5,8.1,6.1,2.45],['container',17.0,8.1,6.1,2.45],['container',23.8,8.1,6.1,2.45],
  ['yellow',38.8,.4,6.4,4.6,{fl:1}],['hatch',39.4,.6,5.2,4.2],['sheave',41.2,1.9,1.6,1.6,{over:1}],['pallet',33.2,4.4,2.6,2.3],['drums',36.0,4.4,1.9,2.4]],{fl:'grate'});
r('cd1',[['genset',.6,2.3,3.1,9.4],['genset',7.0,2.3,3.2,9.4],['genset',13.3,2.3,3.1,9.4],['pipe',[2.15,2.3,2.15,.9,6.0,.9]],['pipe',[14.85,2.3,14.85,.9,11.0,.9]],['pipe',[8.6,2.3,8.6,1.6]],
  ['boiler',5.0,13.4,6.4,3.2],['txt',6.7,12.0,3.0,1.0,{t:'BOILER',sz:4}],['tank',.6,12.6,3.0,3.0],['fan',13.4,13.2,1.5,1.5],['fan',15.1,13.2,1.5,1.5],['pipe',[5.0,13.9,3.6,13.9]],['pipe',[1.0,17.6,10.0,17.6]],['swgr',.35,18.2,6.6,1.45,{d:'n'}]]);
r('cd10',[['swgr',.35,.35,1.55,4.25,{d:'e'}],['swgr',6.1,.35,1.55,4.25,{d:'w'}],['swgr',.35,7.4,1.55,4.25,{d:'e'}],['swgr',6.1,7.4,1.55,4.25,{d:'w'}],['batt',2.4,9.6,3.2,2.0,{rows:2}],['lamp',3.6,3.0,.8,.8]]);
r('cd_stk',[['batt',.35,.35,7.3,1.95,{rows:2}],['batt',.35,5.7,7.3,1.95,{rows:2}],['eyewash',.4,2.7,1.0,1.0],['lamp',6.9,2.6,.6,.6],['fan',.35,4.1,1.15,1.15]]);
r('cd2',[['suits',.5,1.6,3.5,2.5,{n:3}],['suits',6.0,1.6,3.5,2.5,{n:3}],['suits',.5,8.2,9.0,2.1,{n:8}],['shelf',.35,10.5,6.0,1.15,{step:.35}],['fan',7.0,10.4,1.25,1.25],['fan',8.4,10.4,1.25,1.25],['boots',6.2,.35,3.45,1.2]],{lp:[5,6.1]});
r('cd6',[['cyls',.35,.35,3.2,1.9,{s:.6}],['cyls',5.5,.35,3.15,1.9,{s:.6}],['suits',.6,2.5,7.8,2.5,{n:6}],['bench',1.0,8.0,5.4,.65],['pump',.35,9.4,2.7,1.3],['table',5.0,9.4,3.0,1.4],['box',5.5,9.75,.7,.85,{over:1,f:1}],['board',.35,11.1,3.9,.55],['helmets',4.7,11.0,3.6,.65]],{fl:'grate'});
r('cd12',[['shelf',.35,.35,5.6,.95,{step:.55}],['shelf',.35,1.7,5.6,.95,{step:.55}],['shelf',6.4,.35,5.6,.95,{step:.55}],['shelf',6.4,1.7,5.6,.95,{step:.55}],['drums',12.6,.35,6.05,2.9,{s:.85}],
  ['bund',.35,5.7,6.6,2.95,{s:.9}],['crate',10.6,6.9,1.4,1.2],['crate',12.2,6.9,1.4,1.2],['extg',14.0,7.8,.8,.8],['cab',15.2,6.7,3.45,1.95]]);
r('cd14',[['shelf',.35,.35,12.3,1.15],['shelf',1.7,2.6,9.6,1.2],['shelf',1.7,7.6,9.6,1.2],['shelf',.35,10.35,10.3,1.3],['lamp',.55,2.9,.7,.7],['lamp',11.8,2.9,.7,.7],['lamp',.55,7.9,.7,.7],['lamp',11.8,7.9,.7,.7],['crate',.35,4.4,1.5,1.5],['crate',11.15,4.4,1.5,1.5]]);
r('cd15',[['plate',.8,.6,2.8,1.8],['plate',4.2,.8,2.4,1.3],['plate',8.0,5.6,2.9,1.8],['plate',1.4,5.8,2.0,1.4],['blind',10.4,.8,1.0,1.0]]);
r('cd5',[['yellow',6.4,4.4,9.2,9.2,{fl:1}],['water',7.5,5.5,7.0,7.0,{fl:1}],['rail',6.8,4.8,8.4,.2,{fl:1}],['rail',6.8,13.2,8.4,.2,{fl:1}],['rail',6.8,5.0,.2,8.0,{fl:1}],['rail',15.2,5.0,.2,3.0,{fl:1}],['rail',15.2,10.2,.2,2.8,{fl:1}],
  ['beam',2.4,6.2,17.2,.45],['beam',2.4,11.35,17.2,.45],['beam',2.0,5.6,.45,6.8],['beam',19.6,5.6,.45,6.8],['sub',8.6,7.0,4.8,4.0],['box',10.1,6.0,1.8,1.0,{f:1,over:1}],
  ['pipe',[11.0,6.0,11.0,3.4,17.6,3.4,18.3,2.9]],['reel',18.3,1.0,2.9,2.9],['panel',.5,.7,4.2,1.5],['chair',2.2,2.4,.7,.7,{d:'s'}],['ladder',15.3,8.3,1.4,1.6],['buoy',.8,13.8,1.2,1.2],['buoy',.8,15.4,1.2,1.2],['crate',3.0,14.8,2.4,2.2],['davit',17.8,12.8,3.2,2.4]],{fl:'grate'});
r('cd8',[['winch',2.9,.35,5.75,2.05],['counter',.35,6.1,3.8,1.55],['disc',.8,6.45,.7,.7,{over:1,f:1}],['disc',1.8,6.45,.7,.7,{over:1,f:1}],['box',2.8,6.45,1.05,.6,{over:1}],['sheave',6.3,5.8,1.85,1.85],['pipe',[7.3,2.4,7.3,5.8]]]);
r('cd9',[['rov',.6,.7,4.2,3.0],['rov',7.2,.7,4.2,3.0],['bench2',.6,7.0,6.0,1.4],['pipe',[1.5,9.2,2.6,9.0,3.6,9.4,4.6,9.0,5.6,9.2]],['screens',7.2,9.0,4.4,.65,{n:3}],['chair',8.9,8.0,.7,.7,{d:'n'}],['reel',.5,8.7,1.0,1.0],['crate',10.4,6.6,1.25,1.2]],{fl:'grate'});
r('cd11',[['genset',3.0,.6,4.0,3.2],['genset',7.5,.6,4.0,3.2],['pump',4.4,6.4,3.2,1.2],['pump',8.2,6.4,3.2,1.2],['pipe',[.8,8.0,11.6,8.0]],['pipe',[.8,8.5,11.6,8.5]],['tank',.5,8.6,1.1,1.1],['tank',9.6,8.7,1.0,1.0],['pipe',[5.9,3.8,5.9,6.4]],['pipe',[9.9,3.8,9.9,6.4]]],{fl:'grate'});
r('cd_emb',[['rail',.6,.5,5.55,.25,{fl:1}],['rail',7.85,.5,1.15,.25,{fl:1}],['rail',11.4,.5,2.0,.25,{fl:1}],['ladder',9.6,.35,1.3,2.8],['disc',1.6,1.6,.8,.8,{f:1}],['disc',3.8,1.6,.8,.8,{f:1}],['disc',12.3,.9,.8,.8,{f:1}],['davit',11.2,1.9,2.2,1.5],['yellow',4.8,1.5,4.2,1.8,{fl:1}],
  ['jackets',.35,7.1,5.4,1.5],['bench',.5,8.8,5.0,.7],['suits',8.4,7.1,5.25,2.4,{n:5}],['buoy',.5,3.0,1.0,1.0]]);
r('cd_bal',[['mimic',.35,.35,5.8,3.5],['panel',8.2,.35,5.45,1.3],['cab',11.9,2.0,1.75,1.3],['counter',.8,7.9,5.0,.9],['screens',.9,9.0,4.8,.55,{n:3}],['chair',1.9,7.0,.7,.7,{d:'n'}],['chair',4.0,7.0,.7,.7,{d:'n'}],['desk',8.4,7.8,3.8,1.2,{d:'s',pc:0}],['box',9.0,8.1,.9,.65,{over:1,f:1}],['chair',10.0,6.9,.7,.7,{d:'n'}],['swgr',12.8,6.0,.85,3.4,{d:'w'}]]);
r('cd3',[...rep('vessel',3,.5,.5,6.2,.85,0,1.05),['pump',9.2,.8,3.9,1.7],['pipe',[6.7,3.0,9.8,3.0,9.8,2.5]],['tank',.6,6.6,2.9,2.9],['tank',4.0,6.6,2.9,2.9],['tank',9.0,6.7,2.9,2.9],['stain',12.6,7.4,2.6,1.9,{fl:1}],['pipe',[3.5,8.1,4.0,8.1]],['pipe',[6.9,8.1,9.0,8.1]],['panel',13.4,.4,2.25,1.2]]);
r('cd_pwt',[...rep('vessel',5,3.2,.4,.75,2.6,1.0,0),['vessel',9.4,.6,6.2,2.2],['pipe',[8.2,1.7,9.4,1.7]],['tank',.5,6.8,2.9,2.9],['pump',3.9,7.2,3.0,1.1],['pump',9.4,7.2,3.4,1.1],['pipe',[3.4,8.4,9.4,8.4]],['swgr',14.3,6.8,1.35,2.85,{d:'w'}],['pipe',[12.8,7.75,14.3,7.75]]],{fl:'grate'});
r('cd_swp',[['pump',2.4,1.6,8.8,2.7],['pump',2.4,7.0,8.8,2.7],['pump',2.4,11.0,8.8,2.7],['pipe',[11.2,2.95,12.4,2.95]],['pipe',[11.2,8.35,12.4,8.35]],['pipe',[11.2,12.35,12.4,12.35]],['pipe',[12.4,1.0,12.4,16.4]],['pipe',[13.0,1.0,13.0,16.4]],['tank',5.0,15.0,2.0,2.0],['tank',7.4,15.0,2.0,2.0],['valve',1.0,2.5,.9,.9],['valve',1.0,11.9,.9,.9],['swgr',.35,.35,4.6,1.1]],{fl:'grate'});
r('cd_egen',[['genset',2.2,2.1,8.8,3.9],['vessel',.5,.5,1.4,5.8],['pipe',[1.2,6.3,1.2,7.0,2.2,7.0]],['tank',14.2,.5,2.8,2.8],['txt',14.2,3.4,2.8,1.0,{t:'DIESEL',sz:4}],['swgr',18.0,.4,3.2,1.5],['batt',2.2,7.8,3.6,1.5,{rows:2}],['swgr',13.6,7.8,7.6,1.45,{d:'n'}],['txt',16.0,6.6,3.0,1.0,{t:'ESD',sz:4.4}],['pipe',[11.0,4.2,12.4,4.2,12.4,8.5,13.6,8.5]],['extg',.6,8.4,.9,.9]]);
r('cd_rsk',[['arc',2.1,1.6,5.8,5.8,{fl:1}],['disc',3.45,2.35,.8,.8,{f:1}],['disc',3.45,3.5,.8,.8,{f:1}],['disc',3.45,4.65,.8,.8,{f:1}],['disc',3.45,5.8,.8,.8,{f:1}],['disc',5.75,2.35,.8,.8,{f:1}],['disc',5.75,3.5,.8,.8,{f:1}],['disc',5.75,4.65,.8,.8,{f:1}],['disc',5.75,5.8,.8,.8,{f:1}],['beam',4.25,2.65,1.5,.2],['beam',4.25,3.8,1.5,.2],['beam',4.25,4.95,1.5,.2],['beam',4.25,6.1,1.5,.2],['ladder',.4,1.6,.65,4.2],['rail',.6,9.6,7.4,.1,{fl:1}]],{lp:[4.8,8.4]});
r('cd_hpu',[...rep('tank',7,.45,.35,1.1,1.1,1.25,0),['slab',3.3,4.55,1.9,1.1,{r:.2}],['disc',3.6,4.75,.7,.7,{over:1}],['pump',7.2,4.55,2.7,1.1],['swgr',10.35,4.45,1.3,1.2,{d:'n'}],['pipe',[4.3,4.55,4.3,4.0,7.0,4.0,7.2,4.55]]],{lp:[6.0,3.0]});
r('cd13',[['slab',.5,.5,3.8,1.9,{r:.4}],['hatch',.8,.75,3.2,1.4,{over:1}],['slab',5.0,.5,3.8,1.9,{r:.4}],['crate',9.8,.4,1.85,1.7],['crate',9.8,2.35,1.85,1.7],['drum',.5,5.1,1.3,1.3,{f:1}],['drum',1.95,5.1,1.3,1.3,{f:1}],['box',3.6,5.1,1.4,1.4],['disc',3.95,5.45,.7,.7,{over:1}],['fan',7.6,5.0,1.6,1.6],['pallet',9.8,4.8,1.85,1.8]]);
r('cd_wks',[['bench2',2.4,.35,4.6,1.0],['bench2',7.4,.35,4.6,1.0],['drill',13.0,.35,1.15,1.15],['cab',15.0,.35,2.65,1.15],['lathe',.5,5.45,5.6,1.2],['stool',2.9,4.75,.55,.55],['drill',10.8,5.5,1.15,1.15],['weld',14.3,4.9,3.35,1.75]]);
r('cd_lube',[['drums',2.4,.35,11.25,2.5,{s:1.1}],['ibc',2.5,5.2,2.3,2.3],['dashed',.4,4.9,1.9,1.9],['stain',.7,5.25,1.3,1.2,{over:1}],['bund',8.6,5.2,5.05,2.45,{s:1.1}],['pump',.4,6.9,1.7,.8],['crate',12.4,3.2,1.2,1.4]]);
r('cd_air',[['comp',.4,.5,4.2,2.9],['comp',6.4,.5,4.2,2.9],['pipe',[2.5,3.4,2.5,3.8,10.2,3.8,10.2,3.4]],['ahu',.4,7.9,4.4,2.5],['tank',6.2,8.4,2.1,2.1],['tank',8.5,8.4,2.1,2.1],['pipe',[4.8,9.2,6.2,9.4]],['pipe',[10.4,3.8,10.4,8.4]],['drum',4.9,10.0,.6,.6]],{fl:'grate'});
r('cd_spr',[['rack',.35,2.2,1.35,4.7],['rack',6.3,.35,1.35,6.55],['rack',2.9,1.9,2.2,4.5],['rack',.35,10.1,1.35,6.55],['rack',6.3,10.1,1.35,6.55],['rack',2.9,10.4,2.2,3.9],['reel',2.4,14.9,1.6,1.6],['reel',4.2,14.9,1.6,1.6]]);
r('cd_scs',[['suits',.35,.35,7.5,1.8,{n:8}],['jackets',.35,5.0,4.8,1.65],['crate',5.4,5.2,1.6,1.45],['buoy',7.3,5.3,1.1,1.1],['buoy',8.55,5.3,1.1,1.1],['lamp',9.0,.5,.6,.6],['fallen',3.2,2.55,2.6,1.1]]);

/* ================= LIVING QUARTERS · DECK E ================= */
r('lqE1',[['sheave',2.3,.8,2.5,2.5],['ladder',5.5,.5,.9,3.7],['fence',5.1,4.35,1.4,.2,{fl:1}],['crate',.35,8.6,2.2,1.1],['box',4.2,8.4,1.4,1.4],['disc',4.55,8.75,.7,.7,{over:1}],['suits',.5,10.0,6.0,1.65,{n:5}]]);
r('lqE2',[['fence',.4,3.2,4.4,.2,{fl:1}],['sheave',.7,.7,1.8,1.8],['pump',2.7,1.0,2.0,1.1],['pipe',[1.6,.7,1.6,.35,4.6,.35]],['swgr',5.4,.35,3.4,1.0],['tank',.7,5.6,3.0,3.0],['tank',4.2,5.6,3.0,3.0],['pump',8.2,6.2,3.2,1.2],['pump',8.2,7.6,3.2,1.0],['pipe',[3.7,7.1,4.2,7.1]],['pipe',[7.2,7.1,8.2,6.8]]]);
r('lqE4',[['ahu',.5,.4,9.8,2.0],['ahu',.5,6.5,9.8,2.0],['hatch',11.2,.4,2.4,2.0],['box',11.2,.4,2.4,2.0,{over:1}],['pipe',[10.3,1.4,11.2,1.4]],['pipe',[10.3,7.5,10.7,7.5,10.7,2.1,11.2,2.1]],...rep('pallet',3,14.3,.5,1.35,.9,0,1.05)],{lp:[8,4.6]});
r('lqE6',[['mast',7.4,.35,3.2,2.7],['disc',.8,.8,.5,.5,{f:1}],['disc',2.2,1.5,.5,.5,{f:1}],['disc',3.6,.8,.5,.5,{f:1}],['dish',13.8,4.8,2.8,2.8],['dish',.8,4.4,1.7,1.7],['dish',15.4,.6,1.8,1.8],['pipe',[9.0,3.0,9.0,5.6,5.8,5.6,5.8,7.4,4.9,7.4]],['rail',6.0,5.35,3.0,.1,{fl:1}],['pipe',[13.8,6.2,9.0,5.6]]]);
r('lqE7',[['sacks',.5,.5,3.8,2.5],['crate',.5,3.3,1.2,.9],['crate',1.9,3.3,1.2,.9],['lockers',.35,7.8,.85,3.85,{n:4,d:'e'}],['extg',1.7,9.8,1.4,1.4],['extg',3.4,9.8,1.4,1.4],['reel',2.4,8.0,1.4,1.4],['crate',5.4,8.4,2.25,3.25]]);

/* ================= DECK D ================= */
r('lqD1',[['counter',.35,.35,7.9,1.05],['radio',.7,.5,1.2,.7,{over:1}],['radio',2.2,.5,1.2,.7,{over:1}],['screens',4.1,.5,1.6,.45,{n:2,over:1}],['box',6.3,.55,.9,.7,{over:1,f:1}],['counter',.35,3.4,.9,1.25],['chair',2.9,3.5,.7,.7,{d:'s'}],['dashed',8.4,.35,.25,4.3,{fl:1}]],{lp:[4.7,2.45]});
r('lqD2',[['screens',.45,.35,8.1,.9,{n:9,dead:[2,5,6,8]}],['desk',.6,3.75,2.7,.9,{d:'s'}],['chair',1.6,2.95,.65,.65,{d:'n',under:1}],['desk',5.8,3.75,2.6,.9,{d:'s',pc:0}],['box',6.4,3.95,.8,.55,{over:1,f:1}],['pipe',[7.3,4.1,8.0,4.4]]],{lp:[4.5,2.15]});
r('lqD4',[['table',1.3,1.3,4.4,2.1,{under:1,r:.5}],...rep('chair',4,1.55,.5,.65,.65,1.05,0,{d:'n'}),['chair',1.4,3.55,.65,.65,{d:'s'}],['chair',4.8,3.55,.65,.65,{d:'s'}],['chair',.3,1.65,.55,.55,{d:'w',under:1}],['chair',.3,2.6,.55,.55,{d:'w',under:1}],['chair',6.15,1.65,.55,.55,{d:'e',under:1}],['chair',6.15,2.6,.55,.55,{d:'e',under:1}],['board',5.85,.35,.8,.6],['box',3.2,3.0,.6,.5,{over:1,f:1,under:1}]]);
r('lqD5',[['desk',.5,.45,2.4,1.05,{d:'n'}],['chair',1.35,1.6,.65,.65,{d:'s'}],['desk',8.0,.45,2.4,1.05,{d:'n'}],['chair',8.85,1.6,.65,.65,{d:'s'}],['desk',2.4,4.5,2.4,1.05,{d:'s'}],['chair',3.25,3.75,.65,.65,{d:'n'}],['desk',8.0,4.5,2.4,1.05,{d:'s'}],['chair',8.85,3.75,.65,.65,{d:'n'}],
  ['rail',3.55,.35,.15,1.9,{fl:1}],['rail',7.3,.35,.15,1.9,{fl:1}],['rail',5.9,3.9,.15,1.75,{fl:1}],['box',11.1,.45,1.45,1.15,{f:1}],['cab',11.7,2.4,.95,3.25]]);
r('lqD6',[['shelf',.5,.4,4.0,.85],['shelf',.5,1.55,4.0,.85],['shelf',.5,2.7,4.0,.85],['shelf',.5,6.35,4.0,.85],['shelf',.5,7.5,4.0,.85,{dash:1}],['shelf',.5,8.65,4.0,.85,{dash:1}],['rail',.35,.35,.1,3.3,{fl:1}],['rail',.35,6.3,.1,3.3,{fl:1}]]);
r('lqD8',[['counter',.35,.35,2.6,.95],['sink',.55,.45,.8,.75,{over:1}],['box',1.75,.5,.9,.65,{over:1,f:1}],['disc',2.3,1.5,.5,.5,{f:1}],['fridge',.35,6.5,1.0,1.15,{d:'e'}],['rtable',2.0,5.8,1.5,1.5],['stool',1.45,6.3,.5,.5],['stool',3.6,6.3,.5,.5]],{fl:'tile'});
r('ld_sto',[['shelf',.35,2.0,.7,3.2],['shelf',2.95,2.0,.7,3.2],['shelf',.35,6.8,.7,3.2],['shelf',2.95,6.8,.7,3.2]]);
r('ls_gun',[['cab',.35,.35,1.45,.95],['disc',1.6,1.35,.25,.25,{f:1}],['desk',2.9,.35,2.9,.65,{d:'n'}],['chair',6.0,.35,.65,.65,{d:'e'}],['radio',7.45,.35,1.2,.65],['bed',7.35,1.5,1.3,3.15,{d:'n'}],['record',.35,3.6,1.5,1.05],['shelf',2.0,4.1,1.5,.55,{step:.18}],['armchair',5.8,4.0,.9,.65,{d:'s'}]]);
SYM.armchair=(a,x,y,w,h,o)=>SYM.sofa(a,x,y,w,h,o);
r('ls_aru',[['bed',.35,.35,2.4,1.55,{d:'w'}],['table',4.2,.95,4.0,.95,{r:.4}],...rep('chair',4,4.45,.3,.6,.6,.95,0,{d:'n'}),['cab',11.4,.35,1.25,1.7],['sofa',.6,4.45,2.9,1.2,{d:'s'}],['desk',8.3,4.5,2.4,1.15,{d:'s'}],['chair',9.15,3.8,.6,.6,{d:'n',under:1}],['cab',11.4,4.0,1.25,1.65]],{lp:[6.5,3.0]});
r('lqD10',[['crt',.4,.45,1.2,1.0,{d:'w'}],['board',.5,4.35,3.6,.35],...rep('chair',4,1.9,3.45,.65,.65,.95,0,{d:'s'}),['dummy',6.15,3.45,.65,.65,{d:'s'}],...rep('chair',4,7.3,3.45,.65,.65,.95,0,{d:'s'}),['extg',11.0,.5,.65,.65],['table',9.0,.5,1.7,.8]]);
r('lqD11',[['board',.5,.35,3.6,.55],['board',4.5,.35,3.6,.55],['desk',.6,3.7,2.4,.95,{d:'s'}],['chair',1.45,2.95,.65,.65,{d:'n',under:1}],['table',4.2,3.7,2.8,.95],['cab',8.2,3.55,1.2,1.1],['cab',9.45,3.55,1.2,1.1]],{lp:[5.5,2.2]});
r('lqD12',[['desk',.6,.4,2.3,.95,{d:'n'}],['chair',1.4,1.4,.6,.6,{d:'s',under:1}],['desk',3.6,.4,2.3,.95,{d:'n'}],['chair',4.4,1.4,.6,.6,{d:'s',under:1}],['shelf',.35,3.95,8.2,.7,{step:.45}],['cab',9.35,3.45,1.3,1.2],['box',6.8,.4,1.1,.9,{f:1}]],{lp:[5.5,2.75]});

/* ================= DECK C ================= */
r('lqC8',[['coats',.5,.3,4.0,.55],['bench',.8,3.3,3.4,.45]]);
{const c=[];[205,219,233,247].forEach(g=>{const t=g*PI/180;c.push(['cab',6+Math.cos(t)*4.95-.4,6+Math.sin(t)*4.95-.4,.8,.8]);});
 r('lc_com',[...c,['fridge',7.9,2.2,1.25,1.05,{d:'s'}],['fridge',9.25,3.55,1.25,1.05,{d:'s'}],['sofa',4.1,9.55,3.8,1.2,{d:'s'}],['sofa',2.0,7.8,1.2,2.2,{d:'w'}],['sofa',8.8,7.8,1.2,2.2,{d:'e'}],['rtable',5.1,7.35,1.8,1.8],['board',4.7,11.15,2.6,.3]]);}
r('lc_bath',[...rep('shower',5,.35,.35,1.55,1.6,1.69,0),['stalls',.35,4.2,3.2,1.45,{n:2,d:'s'}],['sink',5.7,4.9,.85,.75,{d:'s'}],['sink',6.7,4.9,.85,.75,{d:'s'}],['sink',7.7,4.9,.85,.75,{d:'s'}],['bench',8.1,2.3,.55,1.6]],{fl:'tile'});
r('lc_lau',[...rep('washer',4,.35,.35,.85,.95,.93,0),['dryer',4.4,.35,1.05,.95],['dryer',5.55,.35,1.05,.95],['coats',1.0,1.55,5.0,.55],['table',.35,4.4,2.1,1.25],['crate',4.7,4.5,1.2,1.15],['box',5.95,4.5,.7,1.15]],{fl:'tile'});
r('lqC4',[['shelf',.35,.35,.7,1.25],['shelf',2.95,.35,.7,1.25],['shelf',.35,4.4,3.3,.55,{step:.5}],['shelf',.35,5.1,3.3,.55,{step:.5}]]);
r('lqC7',[['box',.5,.4,1.9,1.2,{r:.15,f:1}],['disc',1.9,.55,.4,.4,{over:1}],['disc',2.8,.45,.8,.8,{f:1}],['shelf',.35,4.4,3.3,1.25,{step:.55}]]);

/* ================= DECK B (lacrado) ================= */
r('lqB2',[['chairs',.5,.5,1.0,1.0],['chairs',1.7,.5,1.0,1.0],['chairs',2.9,.5,1.0,1.0],['chairs',.5,1.7,1.0,1.0],['chairs',1.7,1.7,1.0,1.0],['chairs',6.3,.5,1.0,1.0],['chairs',7.5,.5,1.0,1.0],['chairs',8.7,.5,1.0,1.0],['sofa',.5,6.7,3.2,1.35,{d:'s',dash:1}],['table',1.2,5.95,1.8,.55],['crt',7.9,6.9,1.45,1.35,{d:'s'}],['pipe',[8.6,8.25,9.65,8.7]]]);
r('lqB5',[['raft',.35,.4,1.7,.55],['raft',.35,1.05,1.7,.55],['raft',4.0,.4,1.65,.55],['raft',4.0,1.05,1.65,.55],['crate',.35,3.5,1.0,1.15],['crate',1.45,3.5,1.0,1.15],['crate',2.55,3.5,1.0,1.15]]);
r('lqB6',[['sink',.4,.4,1.0,.95,{d:'n',dash:1}],['sink',1.7,.4,1.0,.95,{d:'n',dash:1}],['sink',3.0,.4,1.0,.95,{d:'n',dash:1}],['shower',.4,6.6,1.9,2.0,{dash:1}],['shower',2.5,6.6,1.9,2.0,{dash:1}],['shower',4.6,6.6,1.9,2.0,{dash:1}],['rail',.35,6.2,6.3,.1,{fl:1}]]);
r('lb_sto',[['crate',.5,.5,1.9,1.8],['crate',.5,2.65,1.9,1.8],['raft',2.55,.55,.4,1.7],['shelf',9.4,.35,2.25,1.1],['shelf',9.4,3.55,2.25,1.1],['crate',2.6,3.1,.35,1.3]]);

/* ================= DECK A ================= */
{const t=[];[1.25,3.55,8.45,10.65].forEach((y,j)=>{t.push(['table',1.3,y,7.4,.95,{r:.1}]);
   for(let i=0;i<6;i++){const x=1.55+i*1.2;if(j===0){t.push(['chair',x,y+.17,.6,.6,{d:'s',over:1,dash:1}]);}else{t.push(['chair',x,y-.66,.6,.6,{d:'n'}]);if(j<3||i<2||i>4)t.push(['chair',x,y+1.01,.6,.6,{d:'s'}]);}}});
 r('la_rest',[...t,['tv',4.0,.3,2.2,.35],['counter',10.1,.5,1.1,3.0],['screens',10.25,.75,.8,2.4,{n:4,over:1}],['fridge',11.5,.5,1.15,1.15,{d:'w'}],['fridge',11.5,1.8,1.15,1.15,{d:'w'}],['counter',11.55,9.6,1.1,1.5],['disc',11.75,9.9,.7,.7,{over:1,f:1}],['board',.3,5.0,.3,3.0]],{lp:[5.0,6.4]});}
r('la_lng',[['tv',2.0,.3,4.0,.45],['box',3.4,.85,1.2,.5,{f:1}],['table',2.9,1.85,2.2,.95],['sofa',.45,1.4,1.2,2.4,{d:'w'}],['armchair',6.3,1.6,1.25,1.3,{d:'e'}],['sofa',1.8,3.5,4.4,1.35,{d:'s'}],
  ['benchpress',5.1,8.4,2.5,1.3],['coats',5.3,9.85,2.3,.6],['rtable',1.7,9.0,1.5,1.5],['chair',2.15,8.2,.6,.6,{d:'n'}],['chair',.95,9.45,.6,.6,{d:'w'}],['chair',3.35,9.45,.6,.6,{d:'e'}],['shelf',.35,10.9,.65,1.75],['extg',6.9,11.8,.7,.7]]);
r('la_kit',[['hood',.3,.45,1.3,3.9],['stove',.45,.6,1.0,3.6,{n:8,over:1}],['fryer',.35,4.55,1.05,1.0],['crt',.35,6.4,1.2,1.2,{d:'w'}],['counter',1.9,.35,1.55,.85],['sink',2.1,.4,.9,.75,{over:1}],['counter',6.6,.35,1.4,.85],['counter',8.8,2.55,.85,3.3],['sink',8.85,2.8,.75,.9,{over:1}],['counter',3.0,5.0,4.2,1.0],['disc',3.4,5.2,.6,.6,{over:1}],['box',5.8,5.15,.9,.7,{over:1,f:1}],['pallet',4.3,6.8,1.9,.85]],{fl:'tile'});
r('la_pan',[['shelf',.35,.35,1.2,2.2],['shelf',3.45,.35,1.2,2.2],['drums',.45,.45,1.0,2.0,{s:.4,over:1}],['drums',3.55,.45,1.0,2.0,{s:.4,over:1}],['shelf',.35,4.5,4.3,.9,{step:.5}],['shelf',.35,5.75,4.3,.9,{step:.5}]],{fl:'tile'});
r('la_cold',[['shelf',.35,.35,.8,6.3],['rail',4.15,.8,.15,5.3,{fl:1}],['disc',3.95,1.5,.55,.55,{f:1}],['disc',3.95,2.25,.55,.55,{f:1}],['disc',3.95,4.4,.55,.55,{dash:1}],['disc',3.95,5.3,.55,.55,{f:1}],['slab',1.45,5.85,2.2,.8],['fan',1.6,5.9,.7,.7,{over:1}],['fan',2.8,5.9,.7,.7,{over:1}]],{fl:'tile'});
r('la_frz',[['shelf',.35,.35,4.3,.85,{step:.55}],['shelf',.35,1.55,4.3,.85,{step:.55}],['shelf',.35,4.55,4.3,.85,{step:.55}],['slab',.35,5.75,2.05,.9,{r:.15}],['slab',2.6,5.75,2.05,.9,{r:.15}]],{fl:'tile'});
r('la_fos',[['cab',.3,3.65,.55,1.0],['desk',.35,5.7,2.3,.95,{d:'s'}],['chair',1.15,4.9,.65,.65,{d:'n'}],['bed',3.2,5.2,2.45,1.45,{d:'e'}],['shelf',.3,2.2,.4,1.4,{step:.35}],['stretcher',2.75,.35,1.75,.9,{d:'w'}],['medcab',.55,5.9,.6,.5,{over:1}]]);
r('la_inf',[['stretcher',.35,.35,2.1,1.1,{d:'w'}],['stretcher',.35,1.9,2.1,1.1,{d:'w'}],['lamp',2.6,1.3,.7,.7],['medcab',6.7,.35,1.9,1.0],['board',2.4,4.35,1.4,.3],['desk',3.9,3.65,2.2,1.0,{d:'s'}],['chair',4.65,2.95,.65,.65,{d:'n',under:1}],['sink',9.6,3.75,1.05,.9,{d:'s'}],['medcab',.35,3.65,2.0,1.0],['box',9.2,.35,1.45,1.2,{f:1}]],{fl:'tile',lp:[5.5,2.3]});
r('la_gym',[['rower',.5,.5,3.6,1.0],['rower',.5,2.05,3.6,1.0],['benchpress',8.1,.5,2.8,1.8],['disc',11.5,.7,1.0,1.0,{f:1}],['dashed',8.4,2.6,3.9,1.35,{fl:1,r:.2}],['weights',8.0,4.1,4.6,.55],['bench',.6,3.9,4.2,.7],['board',5.0,.3,2.6,.3]]);
r('la_cln',[['shelf',3.0,.35,9.6,.85,{step:.7}],['sink',11.55,1.55,1.1,1.3,{d:'e'}],['box',.6,3.4,2.1,1.2,{r:.2,f:1}],['disc',2.2,3.55,.45,.45,{over:1}],['drum',3.4,3.6,.9,.9],['drum',4.5,3.6,.9,.9],['fan',6.2,3.5,1.15,1.15],['shelf',8.4,3.8,4.25,.85,{step:.5}]]);
r('la_vst',[['hooks',.3,.35,.75,1.5],['slab',3.0,.35,.65,1.25,{r:.1}],['boots',.35,4.7,3.3,.95]]);

/* onde o nome cabe em cada sala (centro, metros locais); sem entrada = posicao padrao do mapa */
const LP={"ms_les":[4.75,3.5],"md3":[5.75,3.8,2],"md12":[5.25,2.6],"md2":[4,3,2],"md1":[2.85,6.7,2],"mc_chg":[6,3.7,2],"mx_gas1":[4.5,4,2],"md9":[9,23.8],"mx_sto1":[4,4,2],"md_scba":[5,4.3],"md_trf":[5.35,4,1],"md_inj":[5.75,4.2,2],"md_wc":[5,4.2,2],"mx_foam":[5.75,5.6],"mx_sto4":[4,5,2],"mb_wtr":[10,3.7],"mb_prov":[10,3.7,2],"mb_inc":[5.25,4.9],"wd8":[9,4.9],"wd9":[9,4.9],"wd10":[9,1.7],"wd_tc":[4,2.8,2],"wd7":[3,4.5,2],"wd18":[17,4.3],"cd_stk":[4,4,2],"cd6":[4,6.1],"cd_scs":[5,4.4,1],"lqE6":[9,4.2],"lqD2":[4.5,2.4],"ls_gun":[4.5,2.7,2],"lqC8":[2.5,2.1,2,1],"lc_lau":[3.5,3.2],"lqB5":[3,2.7],"lb_sto":[6.25,2.5,2],"la_fos":[3.25,3.1],"la_inf":[6,3.1],"la_cln":[6,2.6],"cd_lube":[5.75,4.0],"lqD4":[3.5,2.3],"ms_cal":[3.75,3.2],"ms_chl":[7.5,3.6],"mb_ent":[3.5,9.7,1],"md_chem":[5,8.7],"md7":[5.25,7],"md8":[10.5,4],"mb_ups":[10,3.2],"mb_stp":[5,4,2],"wd14":[4,6.1,2],"wd5":[5.5,4.6],"wd_hb":[17.75,15.2],"cd1":[11.75,18.7],"cd10":[3.75,6],"cd2":[5.5,6.7],"cd12":[9.75,4.5],"cd8":[4.25,4,2],"cd11":[2.25,5.7,2],"cd_emb":[7,5.1],"cd_bal":[7,6.4],"cd3":[7,6.1],"cd_pwt":[8,4.2],"cd_hpu":[5.5,3],"cd_air":[5.5,6.7],"lqE1":[4,6.1],"lqE4":[6,4.5,2],"lqD1":[4.25,2.5],"lqD5":[4.5,3.2],"lqD6":[2.5,5.7],"ls_aru":[6.75,3.2],"lqD10":[6,2.6],"lqD11":[5.5,2.4],"lqD12":[5,3.1],"lc_bath":[4.5,3.7],"lqC4":[2,3.2],"lqC7":[2,3.9],"lqB6":[3.5,3,2,2],"la_pan":[2.5,3.6],"la_frz":[2.5,4.1],"la_vst":[2,3.8],"wd6":[15,3.5],"wd_raft":[13,3.9]};

/* ---------------- ligacao com o renderer ---------------- */
function draw(R){return function(room,a){
  if(R.fl&&a.floor)a.floor(R.fl);
  R.it.forEach(i=>{if(i[0]==='pipe'){a.pl(i[1],0,0,0,1);return;}const f=SYM[i[0]];if(f)f(a,i[1],i[2],i[3],i[4],i[5]||{});});};}
const Q={};for(const id in ROOMS){const f=draw(ROOMS[id]);f.noclip=true;f.lp=LP[id]||ROOMS[id].lp;Q[id]=f;}
window.STATION_EQ_ROOM=Q;window.STATION_ROOMS=ROOMS;window.STATION_SYM=SYM;
})();
