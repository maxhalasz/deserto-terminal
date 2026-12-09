/* ============================================================
   Renderer da planta (SVG). Usa STATION (dados) e STATION_EQ (equipamento).
   Leitura de escape plan: poche de parede, portas com arco, vaos, equipamento por sala,
   corredores com grade, cotas, bolhas de grade estrutural, escala, figura humana, legenda.
   ============================================================ */
(function(){
const T={paper:'#e4e1d6',wall:'#1b1d1f',corr:'#c1c2b8',room:'#efede5',deck:'#dedbcf',grate:'rgba(0,0,0,.11)',grid:'#bdb9aa',sub:'#6b6d68',ink:'#1b1d1f',label:'#1b1d1f',
  equip:'#6a6c67',eqFill:'#dbd9ce',stub:'#8d8d82',cable:'#a6a79d',door:'#3a3c3d',route:'#d9531e',you:'#1b1d1f',youText:'#eceae2',sel:'#d9531e',amber:'#b8480f',
  sealBg:'#d2cebd',hazard:'#d9531e',fire:'#9c2f1b',pink:'#26282a',stain:'rgba(92,34,28,.72)'};
const THEME={dark:{paper:'#e4e1d6',room:'#efede5',corr:'#c1c2b8',deck:'#dedbcf',grid:'#bdb9aa'},light:{paper:'#eceae2',room:'#fbfaf6',corr:'#d6d3c8',deck:'#f4f3ee',grid:'#cfccbe'}};
function setTheme(m){Object.assign(T,THEME[m]||THEME.dark);}
const DW={door:1.3,cdoor:1.0,double:2.4,open:2.6,wide:5,gate:1.8,weld:1.4,hatch:1.0};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f1=v=>(Math.round(v*10)/10).toString();
const inR=(r,x,y,e)=>x>r[0]-(e||0)&&x<r[0]+r[2]+(e||0)&&y>r[1]-(e||0)&&y<r[1]+r[3]+(e||0);
const touchR=(a,b,e)=>{e=e||.3;return Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>=-e&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>=-e;};

/* ---------- props do customizador (ops em metros; ver station-props.js) ---------- */
const parr=a=>Array.isArray(a)?a:(a&&typeof a==='object'?Object.keys(a).sort((x,y)=>x-y).map(k=>a[k]):[]);
const NS='vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"';
const pf=(f,closed)=>f==1?`fill="${T.eqFill}" stroke="${T.pink}" stroke-width="1.05"`:f==2?`fill="rgba(138,106,42,.2)" stroke="${T.amber}" stroke-width="1.15"`:f==3?`fill="${T.pink}" stroke="${T.pink}" stroke-width="1"`:f==4?(closed?`fill="${T.stain}" stroke="none"`:`fill="none" stroke="${T.stain}" stroke-width="2.4"`):`fill="none" stroke="${T.pink}" stroke-width="1.05"`;
const pn=v=>Math.round(v*1000)/1000;
function propOps(ops,pid){
  let s='';
  parr(ops).forEach(o=>{o=parr(o);const t=o[0];
    if(t==='rc')s+=`<rect x="${pn(o[1])}" y="${pn(o[2])}" width="${pn(o[3])}" height="${pn(o[4])}"${o[5]?` rx="${pn(o[5])}"`:''} ${pf(o[6])} ${NS}/>`;
    else if(t==='ci')s+=`<circle cx="${pn(o[1])}" cy="${pn(o[2])}" r="${pn(o[3])}" ${pf(o[4],1)} ${NS}/>`;
    else if(t==='ln')s+=`<path d="M${pn(o[1])} ${pn(o[2])}L${pn(o[3])} ${pn(o[4])}" ${o[5]==4?pf(4,0):pf(o[5]==2?2:0).replace(/fill="[^"]*"/,'fill="none"')} ${NS}/>`;
    else if(t==='pl'){const p=parr(o[1]);let d='';for(let i=0;i+1<p.length;i+=2)d+=(i?'L':'M')+pn(p[i])+' '+pn(p[i+1]);if(+o[2])d+='Z';
      s+=`<path d="${d}" ${(+o[2])?pf(o[3],1):pf(o[3],0).replace(/fill="[^"]*"/,'fill="none"')} ${NS}/>`;}
    else if(t==='ha')s+=`<rect x="${pn(o[1])}" y="${pn(o[2])}" width="${pn(o[3])}" height="${pn(o[4])}" fill="url(#${pid||'pl'}q)" stroke="${T.amber}" stroke-width=".8" ${NS}/>`;
    else if(t==='tx')s+=`<text x="${pn(o[1])}" y="${pn(o[2])}" text-anchor="middle" font-family="Barlow Condensed" font-weight="${+o[5]?700:500}" font-size="${pn(o[4])}" fill="${T.pink}">${esc(o[3])}</text>`;
  });
  return s;
}
/* um prop dentro de <g> no espaco da planta. p={id,x,y,rot,sc,w,h,ops,lbl,inl,txt,hidden,sel,unk} */
function propG(p,o){
  const w=p.w||1,h=p.h||1,sc=p.sc||1,sx=p.sx||1,sy=p.sy||1,rot=p.rot||0,pid=o.pid||'pl';
  const cx=o.X(p.x),cy=o.Y(p.y),k=o.px*sc;
  let inner=propOps(p.ops,pid);
  if(p.unk)inner+=`<rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="none" stroke="${T.pink}" stroke-width="1" stroke-dasharray="3 2" ${NS}/><text y=".14" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size=".5" fill="${T.pink}">?</text>`;
  if(p.inl&&p.lbl){const L=String(p.lbl),sz=p.txt?Math.min(.5,(w*1.1)/Math.max(1,L.length*.5)):Math.min(.46,.8/Math.max(1,L.length*.55));
    inner+=`<text transform="rotate(${-rot})" y="${pn(sz*.33)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${pn(sz)}" fill="${p.txt?T.pink:T.pink}">${esc(L)}</text>`;}
  if(o.hit)inner=`<rect x="${-Math.max(w,.9)/2}" y="${-Math.max(h,.9)/2}" width="${Math.max(w,.9)}" height="${Math.max(h,.9)}" fill="transparent" stroke="none" pointer-events="all"/>`+inner;
  if(p.sel)inner+=`<rect x="${-w/2-.12}" y="${-h/2-.12}" width="${w+.24}" height="${h+.24}" fill="none" stroke="${T.sel}" stroke-width="1.6" stroke-dasharray="5 3" ${NS}/>`;
  let s=`<g class="prop${p.hidden?' ph':''}" data-prop="${esc(p.id)}" transform="translate(${pn(cx)} ${pn(cy)}) rotate(${rot}) scale(${pn(k*sx)} ${pn(k*sy)})"${p.hidden?' opacity=".5" stroke-dasharray="3 2"':''}>${inner}</g>`;
  if(!p.inl&&p.lbl)s+=`<text x="${pn(cx)}" y="${pn(cy+o.P(Math.hypot(w*sx,h*sy)/2*sc)+8)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="6.8" fill="${T.sub}" paint-order="stroke" stroke="${T.room}" stroke-width="2.6" pointer-events="none">${esc(p.lbl)}</text>`;
  return s;
}
function propThumb(it,size){
  const m=Math.max(it.w,it.h)/2+.18,S=size||44;
  return `<svg width="${S}" height="${S}" viewBox="${-m} ${-m} ${m*2} ${m*2}" style="display:block">${propOps(it.ops,'pt')}${it.unk?'':''}${it.inl&&!it.txt?`<text y="${pn(.14)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size=".42" fill="${T.pink}">1</text>`:''}${it.txt?`<text y=".12" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size=".4" fill="${T.pink}">Aa</text>`:''}</svg>`;
}

function plan(deck,st,o){
  const id=o.id||'sp',PW=o.W,bb=deck.bbox;
  const padL=36,padR=30,keyH=o.key===false?0:50;
  /* VENT/POWER: a legenda da camada fica em cima; em planta estreita ela quebra em varias linhas e a planta desce junto */
  let padT=36;
  if(st.layer&&st.sys){let x=padL+st.sys.title.length*9+16,rows=0;
    (st.layer==='power'?[60,84,40,52]:[68,46,52,40,46,26,44,60]).forEach(w=>{if(x+w+30>PW-6){x=padL;rows++;}x+=w+34;});
    if(x+80>PW-6)rows++;padT=44+rows*14;}
  /* titulo do desenho: numa linha so quando cabe ao lado da escala; em planta estreita (alojamento) desce pra linha propria */
  const mkTtl=elev=>`${deck.dwg} · ${String(deck.name).toUpperCase()} ${elev} · SCALE 1:500 @A1`;
  let ttl=mkTtl(deck.elev);if(ttl.length*5.4>PW-padL-4)ttl=mkTtl(String(deck.elev).split(' · ')[0]); /* nao cabe nem em linha propria: sai o complemento da cota */
  const stackT=(PW-padL-padR)<ttl.length*5.4+260,botH=50+keyH+(stackT?16:0);
  let px=Math.min((PW-padL-padR)/bb[2],((o.maxH||9999)-padT-botH)/bb[3],o.maxPx||14);px=Math.floor(px*100)/100;
  const ox=padL-bb[0]*px,oy=padT-bb[1]*px,H=Math.ceil(padT+bb[3]*px+botH);
  const X=v=>ox+v*px,Y=v=>oy+v*px,P=m=>m*px;
  const out=deck.outdoor,WE=out?.12:.25;
  const veiled=r=>!!st.veilAll;
  const STRUCT={stair:1,lift:1,moonpool:1,shaft:1,jetty:1,tower:1,hatch:1,vest:1};
  const showR=r=>st.rooms&&st.rooms[r.id]?'f':(st.ghost?'g':null);
  const showC=c=>st.corr&&st.corr[c.id]?'f':(st.ghost?'g':null);
  /* passarelas (+52) que passam POR CIMA do nivel baixo (+46): o botao WALKWAYS esconde so estas (ficam so o contorno) */
  const hidW=c=>!!st.noWalk&&!!c.ovr;
  const ptHid=(x,y)=>deck.corr.some(c=>hidW(c)&&inR(c.r,x,y,.2));
  const fullRects=[];deck.rooms.forEach(r=>{if(showR(r)==='f')fullRects.push(r.r);});deck.corr.forEach(c=>{if(showC(c)==='f')fullRects.push(c.r);});
  const anyRects=fullRects.slice();deck.rooms.forEach(r=>{if(showR(r)==='g')anyRects.push(r.r);});deck.corr.forEach(c=>{if(showC(c)==='g')anyRects.push(c.r);});
  const nearFull=r=>fullRects.some(q=>touchR(q,r));
  const nearAny=r=>anyRects.some(q=>touchR(q,r));
  const ptFull=(x,y)=>deck.corr.some(c=>showC(c)==='f'&&inR(c.r,x,y,.2));
  const ptAny=(x,y)=>deck.corr.some(c=>showC(c)&&inR(c.r,x,y,.2));
  const rect=(r,e,fill,extra)=>`<rect x="${f1(X(r[0]-e))}" y="${f1(Y(r[1]-e))}" width="${f1(P(r[2]+2*e))}" height="${f1(P(r[3]+2*e))}" fill="${fill}" ${extra||''}/>`;
  /* estrutura: vao com pilares em malha (~6 m) e contraventamento em X; nunca uma massa chapada */
  const frame=(r,cell)=>{const [x,y,w,hh]=r;const nx=Math.max(1,Math.round(w/(cell||6))),ny=Math.max(1,Math.round(hh/(cell||6)));const cw=w/nx,ch=hh/ny;let g='';
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=x+i*cw,b=y+j*ch;g+=`<path d="M${f1(X(a))} ${f1(Y(b))}L${f1(X(a+cw))} ${f1(Y(b+ch))}M${f1(X(a+cw))} ${f1(Y(b))}L${f1(X(a))} ${f1(Y(b+ch))}" stroke="${T.wall}" stroke-width=".7" opacity=".55" fill="none"/>`;}
    const cs=Math.max(.7,Math.min(1,cw*.2));
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const a=x+i*cw,b=y+j*ch;g+=`<rect x="${f1(X(a-cs/2))}" y="${f1(Y(b-cs/2))}" width="${f1(P(cs))}" height="${f1(P(cs))}" fill="${T.wall}"/>`;}
    return g;};
  /* pilares dentro de salas grandes (vao livre acima de ~12 m): malha de ~9 m, longe das paredes e portas */
  const NOCOL={moonpool:1,xmas:1,wellheads:1,tower:1,shaft:1,heli:1,heliB:1,hatch:1,jetty:1};
  const columns=r=>{if(r.t==='ext'||r.shape==='round'||NOCOL[r.eq]||r.t==='stair')return '';const [x,y,w,hh]=r.r;if(w<14||hh<10)return '';
    const nx=Math.max(1,Math.round(w/9)),ny=Math.max(1,Math.round(hh/9));let g='';
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=x+(i+.5)*w/nx,b=y+(j+.5)*hh/ny;g+=`<rect x="${f1(X(a-.35))}" y="${f1(Y(b-.35))}" width="${f1(P(.7))}" height="${f1(P(.7))}" fill="${T.wall}" stroke="${T.room}" stroke-width=".6" pointer-events="none"/>`;}
    return g;};
  let propIds=[];const LAB={g:'',f:''};
  let h=`<defs>
   <filter id="${id}inv"><feColorMatrix type="matrix" values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0"/></filter>
   <pattern id="${id}g" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4" stroke="${T.grate}" stroke-width=".5"/></pattern>
   <pattern id="${id}z" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${T.sealBg}"/><rect width="3.2" height="9" fill="${T.amber}" opacity=".5"/></pattern>
   <pattern id="${id}h" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${T.wall}"/><rect width="5" height="10" fill="${T.hazard}"/></pattern>
   <pattern id="${id}q" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="6" stroke="${T.equip}" stroke-width=".9"/></pattern>
   <pattern id="${id}c" width="7" height="7" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${T.corr}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${T.wall}" stroke-width=".6" opacity=".45"/></pattern>
   <pattern id="${id}b" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${T.sealBg}"/><line x1="0" y1="0" x2="0" y2="9" stroke="${T.wall}" stroke-width="1" opacity=".5"/></pattern>
   <pattern id="${id}d" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="${T.grate}" stroke-width=".8"/></pattern>
   <pattern id="${id}ft" x="${f1(ox)}" y="${f1(oy)}" width="${f1(P(1))}" height="${f1(P(1))}" patternUnits="userSpaceOnUse"><path d="M0 0H${f1(P(1))}M0 0V${f1(P(1))}" stroke="${T.equip}" stroke-width=".5" opacity=".22" fill="none"/></pattern>
   <pattern id="${id}fg" x="${f1(ox)}" y="${f1(oy)}" width="${f1(P(.6))}" height="${f1(P(.6))}" patternUnits="userSpaceOnUse"><path d="M0 0H${f1(P(.6))}" stroke="${T.equip}" stroke-width=".7" opacity=".2" fill="none"/></pattern>
   <marker id="${id}m" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${T.route}"/></marker></defs>`;
  /* grade estrutural + bolhas */
  const gx0=Math.floor(bb[0]/10)*10,gy0=Math.floor(bb[1]/10)*10;
  let gi=0;
  for(let gx=gx0;gx<=bb[0]+bb[2]+.01;gx+=10){const x=X(gx);if(x<padL-6||x>PW-padR+6)continue;h+=`<line x1="${x}" y1="${padT-8}" x2="${x}" y2="${Y(bb[1]+bb[3])+8}" stroke="${T.grid}" stroke-width=".7" stroke-dasharray="14 4 2 4"/><circle cx="${x}" cy="${padT-16}" r="8" fill="${T.paper}" stroke="${T.sub}"/><text x="${x}" y="${padT-12.6}" text-anchor="middle" font-family="IBM Plex Mono" font-size="9" fill="${T.sub}">${String.fromCharCode(65+gi)}</text>`;gi++;}
  gi=1;
  for(let gy=gy0;gy<=bb[1]+bb[3]+.01;gy+=10){const y=Y(gy);if(y<padT-6||y>Y(bb[1]+bb[3])+6)continue;h+=`<line x1="${padL-8}" y1="${y}" x2="${X(bb[0]+bb[2])+8}" y2="${y}" stroke="${T.grid}" stroke-width=".7" stroke-dasharray="14 4 2 4"/><circle cx="${padL-18}" cy="${y}" r="8" fill="${T.paper}" stroke="${T.sub}"/><text x="${padL-18}" y="${y+3.4}" text-anchor="middle" font-family="IBM Plex Mono" font-size="9" fill="${T.sub}">${gi}</text>`;gi++;}

  /* continuacoes pontilhadas (fronteira do que foi explorado) */
  if(!st.ghost){
    deck.corr.forEach(c=>{if(showC(c))return;
      const [x,y,w,hh]=c.r,horiz=w>=hh,len=horiz?w:hh,cx=x+w/2,cy=y+hh/2;
      const pts=[];for(let t=0;t<=len;t+=.5){const px_=horiz?x+t:cx,py_=horiz?cy:y+t;pts.push([px_,py_]);}
      const nearTo=p=>fullRects.some(q=>inR(q,p[0],p[1],.9));
      const sel=pts.filter(p=>fullRects.some(q=>Math.hypot(Math.max(q[0]-p[0],0,p[0]-q[0]-q[2]),Math.max(q[1]-p[1],0,p[1]-q[1]-q[3]))<5.2)&&!fullRects.some(q=>inR(q,p[0],p[1],-.1)));
      if(sel.length>1){let d='';let prev=null;sel.forEach(p=>{if(!prev||Math.hypot(p[0]-prev[0],p[1]-prev[1])>.8)d+=`M${f1(X(p[0]))} ${f1(Y(p[1]))}`;else d+=`L${f1(X(p[0]))} ${f1(Y(p[1]))}`;prev=p;});
        h+=`<path d="${d}" fill="none" stroke="${T.stub}" stroke-width="1.5" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;}});
  }


  /* ---------- camadas de sistemas (VENT / POWER): tudo escurece, inclusive os nomes ----------
     VENT  = dutos pelo forro: curvas suaves, espessura que afina, pontinhos de ar correndo, saidas na parede e no teto; nao segue corredor.
     POWER = bandejas de cabo e unifilar: angular, ambar, escada de cabos pela parede do corredor, quadros com raio. */
  function sysLayer(sy){
    const CR='#ece6d3',OR='#e8602a',AM='#f2c14e',DK='#141311',f=f1,power=sy.kind==='power';
    const inR_=(r,x,y,t)=>x>=r[0]-t&&x<=r[0]+r[2]+t&&y>=r[1]-t&&y<=r[1]+r[3]+t;
    const roomAt=(x,y)=>deck.rooms.find(r=>inR_(r.r,x,y,.05));
    const corrVis=(x,y)=>deck.corr.some(c=>(st.ghost?showC(c):showC(c)==='f')&&inR_(c.r,x,y,2.1));
    const roomVis=id=>{const r=deck.rooms.find(q=>q.id===id);return !!r&&(st.ghost?showR(r):showR(r)==='f');};
    const ptVis=(x,y)=>{const r=roomAt(x,y);return r?(st.ghost?!!showR(r):showR(r)==='f'):corrVis(x,y);};
    let g=`<rect x="0" y="0" width="${PW}" height="${H}" fill="rgba(10,10,9,.92)" pointer-events="none"/>`;
    deck.corr.forEach(c=>{if(showC(c)==='f')g+=rect(c.r,0,'none','stroke="rgba(236,230,211,.10)" stroke-width="1" pointer-events="none"');});
    deck.rooms.forEach(r=>{if(showR(r)==='f'&&!(out&&r.t==='ext'))g+=rect(r.r,0,'none','stroke="rgba(236,230,211,.14)" stroke-width="1" pointer-events="none"');});
    g+=`<g filter="url(#${id}inv)" opacity=".16" pointer-events="none">${LAB.f}</g>`;
    const d2=(a_,b_)=>Math.hypot(a_[0]-b_[0],a_[1]-b_[1]);
    /* caminho com curvas suaves (px) */
    const soft=(pts,r)=>{const p=pts.map(q=>[X(q[0]),Y(q[1])]);let s_=`M${f(p[0][0])} ${f(p[0][1])}`;
      for(let i=1;i<p.length-1;i++){const a_=p[i-1],b_=p[i],c_=p[i+1],l1=d2(a_,b_),l2=d2(b_,c_),t=Math.min(r,l1/2,l2/2);
        s_+=`L${f(b_[0]+(a_[0]-b_[0])/l1*t)} ${f(b_[1]+(a_[1]-b_[1])/l1*t)}Q${f(b_[0])} ${f(b_[1])} ${f(b_[0]+(c_[0]-b_[0])/l2*t)} ${f(b_[1]+(c_[1]-b_[1])/l2*t)}`;}
      return s_+`L${f(p[p.length-1][0])} ${f(p[p.length-1][1])}`;};
    if(!power){
      /* ---------- VENT ----------
         troncos rastejaveis (grossos, com flanges) + ramais finos que nao dao passagem + componentes clicaveis */
      const cw=sy.crawl,V=window.StationVent,states=st.vstate||{};
      /* ramais finos */
      sy.vent.forEach(v=>{const col=v.k==='x'?OR:CR;
        const ok=p=>p.room?roomVis(p.room):ptVis(p.pts[p.pts.length-1][0],p.pts[p.pts.length-1][1]);
        const ps=v.pieces.filter(p=>ok(p)&&ptVis(p.from[0],p.from[1])).sort((a_,b_)=>b_.load-a_.load);
        let body='',flow='',spur='',mk='';
        ps.forEach(p=>{const w=Math.max(1.5,Math.min(3,1+.55*Math.sqrt(p.load)));
          body+=`<path d="${soft(p.pts,8)}" stroke="${col}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
          const fp=v.rev?p.pts.slice().reverse():p.pts;
          if(w>2)flow+=`<path class="vflow" d="${soft(fp,8)}" stroke="${DK}" stroke-width=".8" fill="none" opacity=".7"/>`;});
        v.terms.forEach(t=>{if(t.room?!roomVis(t.room):!ptVis(t.x,t.y))return;const x=X(t.x),y=Y(t.y);
          if(t.t==='wall'){spur+=`<path d="${soft(t.spur,5)}" stroke="${col}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
            const vert=t.nx!==0,dx=t.nx*1.8,dy=t.ny*1.8;mk+=`<rect x="${f(vert?x-1.5+dx:x-6)}" y="${f(vert?y-6:y-1.5+dy)}" width="${vert?3:12}" height="${vert?12:3}" fill="${col}"/>`;}
          else mk+=v.k==='x'?`<g stroke="${col}" stroke-width="1.2" fill="${DK}"><circle cx="${f(x)}" cy="${f(y)}" r="3.4"/><path d="M${f(x-2)} ${f(y)}h4M${f(x)} ${f(y-2)}v4"/></g>`:`<circle cx="${f(x)}" cy="${f(y)}" r="3.3" stroke="${col}" stroke-width="1.4" fill="${DK}"/>`;});
        g+=`<g pointer-events="none">${spur}${body}${flow}${mk}</g>`;});
      if(cw){
        /* troncos */
        let body='',tick='',flow='',noisy='',hit='';
        cw.trunks.forEach(([k,pl],ti)=>{const col=k==='x'?OR:CR;
          for(let i=0;i<pl.length-1;i++){const a_=pl[i],b_=pl[i+1],m=[(a_[0]+b_[0])/2,(a_[1]+b_[1])/2];if(!(ptVis(m[0],m[1])||ptVis(a_[0],a_[1])&&ptVis(b_[0],b_[1])))continue;
            const x1=X(a_[0]),y1=Y(a_[1]),x2=X(b_[0]),y2=Y(b_[1]),hz=Math.abs(y1-y2)<.5,L=d2([x1,y1],[x2,y2]);
            const sel=st.vsel===sy.deck+':'+ti;
            body+=`<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${sel?'#fff6c8':col}" stroke-width="8" fill="none" stroke-linecap="square"/>`;
            const step=P(2.6);for(let s_=step/2+4;s_<L-5;s_+=step){const px_=x1+(x2-x1)*s_/L,py_=y1+(y2-y1)*s_/L;tick+=hz?`M${f(px_)} ${f(py_-4)}v8`:`M${f(px_-4)} ${f(py_)}h8`;}
            flow+=`<path class="vflow" d="M${f(k==='x'?x2:x1)} ${f(k==='x'?y2:y1)}L${f(k==='x'?x1:x2)} ${f(k==='x'?y1:y2)}" stroke="${DK}" stroke-width="1.6" fill="none" opacity=".55"/>`;
            hit+=`<path data-vs="${sy.deck}:${ti}" d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="transparent" stroke-width="14" fill="none" pointer-events="stroke" style="cursor:pointer"/>`;}});
        cw.loud.forEach(([p,q])=>{if(!(ptVis(p[0],p[1])&&ptVis(q[0],q[1])))return;const x1=X(p[0]),y1=Y(p[1]),x2=X(q[0]),y2=Y(q[1]),L=d2([x1,y1],[x2,y2]),hz=Math.abs(y1-y2)<.5,n=Math.max(4,Math.round(L/4));
          let z='';for(let i=0;i<=n;i++){const px_=x1+(x2-x1)*i/n,py_=y1+(y2-y1)*i/n,o=(i%2?-3:3)*(i===0||i===n?0:1);z+=(i?'L':'M')+f(px_+(hz?0:o))+' '+f(py_+(hz?o:0));}
          noisy+=`<path d="${z}" stroke="${DK}" stroke-width="1.8" fill="none"/>`;});
        g+=`<g pointer-events="none">${body}<path d="${tick}" stroke="${DK}" stroke-width="1.3" fill="none"/>${flow}${noisy}</g>${hit}`;
        /* rota tracada pelo jogador */
        if(st.vroute&&st.vroute.segs&&st.vroute.segs[sy.deck]){const col=st.vroute.ok?'#5fe07e':'#ff5a4a';
          st.vroute.segs[sy.deck].forEach(pts=>{g+=`<path class="vroute" d="${soft(pts,8)}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round" pointer-events="none"/>`;});}
        /* componentes */
        const dirAt=(x,y)=>{for(const [,pl] of cw.trunks)for(let i=0;i<pl.length-1;i++){const a_=pl[i],b_=pl[i+1],L=d2(a_,b_),t=((x-a_[0])*(b_[0]-a_[0])+(y-a_[1])*(b_[1]-a_[1]))/(L*L);if(t>=-.01&&t<=1.01&&d2([x,y],[a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t])<.1)return Math.abs(a_[1]-b_[1])<.05?'h':'v';}return 'h';};
        let nodes='';
        cw.list.forEach(n=>{if(!ptVis(n.x,n.y))return;const x=X(n.x),y=Y(n.y),state=V.stateOf(n,states),sel=st.vsel===n.id||st.vA===n.id;let s_='';
          if(n.t==='H'){const col=state==='sealed'?'#e0483a':CR;s_=`<rect x="${f(x-7)}" y="${f(y-7)}" width="14" height="14" fill="${DK}" stroke="${col}" stroke-width="1.8"/>`;
            if(state==='hinged')s_+=`<path d="M${f(x-7)} ${f(y+7)}L${f(x+7)} ${f(y-7)}" stroke="${col}" stroke-width="1.4"/>`;
            else if(state==='screwed')s_+=`<g fill="${col}"><circle cx="${f(x-3.8)}" cy="${f(y-3.8)}" r="1.4"/><circle cx="${f(x+3.8)}" cy="${f(y-3.8)}" r="1.4"/><circle cx="${f(x-3.8)}" cy="${f(y+3.8)}" r="1.4"/><circle cx="${f(x+3.8)}" cy="${f(y+3.8)}" r="1.4"/></g>`;
            else s_+=`<path d="M${f(x-7)} ${f(y-7)}L${f(x+7)} ${f(y+7)}M${f(x+7)} ${f(y-7)}L${f(x-7)} ${f(y+7)}" stroke="${col}" stroke-width="1.6"/>`;}
          else if(n.t==='D'){const hz=dirAt(n.x,n.y)==='h',cl=state==='closed';s_=`<circle cx="${f(x)}" cy="${f(y)}" r="7.6" fill="${DK}" stroke="${cl?'#e0483a':CR}" stroke-width="1.6"/>`;
            s_+=cl?`<path d="${hz?`M${f(x)} ${f(y-9)}v18`:`M${f(x-9)} ${f(y)}h18`}" stroke="#e0483a" stroke-width="3.4"/>`:`<path d="M${f(x-4.6)} ${f(y+(hz?2.4:-4.6))}L${f(x+4.6)} ${f(y+(hz?-2.4:4.6))}" stroke="${CR}" stroke-width="1.6"/>`;}
          else if(n.t==='F'){const run=state==='run',col=run?'#e0483a':'#8d897d';s_=`<circle cx="${f(x)}" cy="${f(y)}" r="8.6" fill="${DK}" stroke="${col}" stroke-width="1.8"/><g>`;
            [0,120,240].forEach(a_=>{const r=a_*Math.PI/180;s_+=`<path d="M${f(x)} ${f(y)}q${f(7*Math.cos(r+.9))} ${f(7*Math.sin(r+.9))} ${f(7*Math.cos(r))} ${f(7*Math.sin(r))}" fill="${col}"/>`;});
            s_+=(run&&!st.reduced?`<animateTransform attributeName="transform" type="rotate" from="0 ${f(x)} ${f(y)}" to="360 ${f(x)} ${f(y)}" dur="0.8s" repeatCount="indefinite"/>`:'')+`</g>`;}
          else if(n.t==='S')s_=`<path d="M${f(x)} ${f(y-7)}L${f(x+7)} ${f(y)}L${f(x)} ${f(y+7)}L${f(x-7)} ${f(y)}Z" fill="${DK}" stroke="${AM}" stroke-width="1.6"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="${AM}"/>`;
          else if(n.t==='E'){const hz=dirAt(n.x,n.y)==='h';s_=`<rect x="${f(hz?x-2.4:x-8)}" y="${f(hz?y-8:y-2.4)}" width="${hz?4.8:16}" height="${hz?16:4.8}" fill="${CR}" stroke="${DK}" stroke-width="1"/>`;}
          else return;
          if(sel)s_+=`<circle cx="${f(x)}" cy="${f(y)}" r="13" fill="none" stroke="#fff6c8" stroke-width="1.8" stroke-dasharray="4 3"/>`;
          nodes+=`<g data-vn="${n.id}" pointer-events="all" style="cursor:pointer"><circle cx="${f(x)}" cy="${f(y)}" r="12" fill="transparent"/>${s_}</g>`;});
        g+=nodes;
        if(st.vroute){[['A',st.vroute.from],['B',st.vroute.to]].forEach(([lb,id_])=>{const n=V.NODES[id_];if(!n||n.deck!==sy.deck||!ptVis(n.x,n.y))return;const x=X(n.x),y=Y(n.y);
            g+=`<g pointer-events="none"><rect x="${f(x+8)}" y="${f(y-20)}" width="13" height="13" fill="#fff6c8"/><text x="${f(x+14.5)}" y="${f(y-10)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="11" fill="${DK}">${lb}</text></g>`;});}
      }
      /* eventos dos sensores de pressao */
      (st.pulses||[]).forEach(p=>{if(!ptVis(p.x,p.y))return;const x=X(p.x),y=Y(p.y);
        g+=`<g pointer-events="none"><circle cx="${f(x)}" cy="${f(y)}" r="11" fill="none" stroke="#ff7a3c" stroke-width="2.4">${st.reduced||!p.fresh?'':`<animate attributeName="r" values="7;30" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.4s" repeatCount="indefinite"/>`}</circle><circle cx="${f(x)}" cy="${f(y)}" r="4.2" fill="#ff7a3c" opacity="${p.fresh?1:.55}"/></g>`;});
      /* marcador oculto: so o painel do Guardiao passa */
      if(st.marker&&st.marker.deck===sy.deck){const x=X(st.marker.x),y=Y(st.marker.y);g+=`<g pointer-events="none"><circle cx="${f(x)}" cy="${f(y)}" r="9" fill="#c51d2b" stroke="#fff" stroke-width="2"/><path d="M${f(x-3.5)} ${f(y-3.5)}l7 7M${f(x+3.5)} ${f(y-3.5)}l-7 7" stroke="#fff" stroke-width="1.8"/></g>`;}
    }else{
      /* ---------- POWER ----------
         A rede inteira e deslocada por um vetor fixo (BT pra um lado do corredor, AT pro outro): assim os cantos e derivacoes continuam ligados. */
      const OFF=.8;
      const shift=k=>k==='hv'?[-OFF,-OFF]:k==='em'?[OFF,-OFF]:[OFF,OFF];
      const path=pts=>pts.map((p,i)=>(i?'L':'M')+f(X(p[0]))+' '+f(Y(p[1]))).join('');
      sy.paths.slice().sort((a_,b_)=>(a_.k==='hv'?1:0)-(b_.k==='hv'?1:0)).forEach(n=>{const hv=n.k==='hv',em=n.k==='em',s_=shift(n.k),mv=p=>[p[0]+s_[0],p[1]+s_[1]];
        const E=n.edges.filter(e=>corrVis(e.a[0],e.a[1])&&corrVis(e.b[0],e.b[1]));
        let d='',stub='',jn='',rung='',bd='',thin='',deadp='',lamps='';
        const deg={},key=p=>p[0].toFixed(2)+','+p[1].toFixed(2);
        E.forEach(e=>{d+=path([mv(e.a),mv(e.b)]);[e.a,e.b].forEach(p=>{const k=key(p);(deg[k]=deg[k]||{n:0,p}).n++;});});
        if(!hv)E.forEach(e=>{const a_=mv(e.a),b_=mv(e.b),hz=Math.abs(a_[1]-b_[1])<.01,i=hz?0:1,lo=Math.min(a_[i],b_[i]),hi=Math.max(a_[i],b_[i]);
          for(let v=Math.ceil((lo+.5)/1.5)*1.5;v<hi-.4;v+=1.5){const x=X(hz?v:a_[0]),y=Y(hz?a_[1]:v);rung+=hz?`M${f(x)} ${f(y-2.4)}v4.8`:`M${f(x-2.4)} ${f(y)}h4.8`;}});
        Object.values(deg).forEach(q=>{if(q.n>2){const p=mv(q.p);jn+=`<rect x="${f(X(p[0])-3.4)}" y="${f(Y(p[1])-3.4)}" width="6.8" height="6.8" fill="${DK}" stroke="${AM}" stroke-width="1.2"/>`;}});
        /* liga a origem (prumada, transformador, quadro) na bandeja */
        if(E.length&&n.srcNode&&ptVis(n.src[0],n.src[1])){const a_=n.src,b_=mv(n.srcNode),pts=[a_,[b_[0],a_[1]]];if(Math.abs(b_[1]-a_[1])>OFF+.2)pts.push(b_);stub+=path(pts);}
        n.branches.forEach(b=>{if(!roomVis(b.room))return;
          /* da bandeja ao quadro num L so: corre na bandeja ate a altura do quadro e entra reto (sem idas e voltas na porta) */
          const P0=mv(b.pts[0]),D=b.pts[1],t0=(b.terms||[])[0];if(!D||!t0)return;const Q=[t0.x,t0.y],vert=Math.abs(D[1]-b.pts[0][1])>Math.abs(D[0]-b.pts[0][0]);
          const sp=path([P0,vert?[Q[0],P0[1]]:[P0[0],Q[1]],Q]);if(b.dead)deadp+=sp;else stub+=sp;
          if(b.drop){const dp=path(b.drop),end=b.drop[b.drop.length-1],lx=X(end[0]),ly=Y(end[1]);if(b.dead){deadp+=dp;lamps+=`<circle cx="${f(lx)}" cy="${f(ly)}" r="2.2" fill="${DK}" stroke="${AM}" stroke-width=".8" opacity=".45"/>`;}else{thin+=dp;lamps+=`<circle cx="${f(lx)}" cy="${f(ly)}" r="2.4" fill="${AM}"/>`;}}
          (b.terms||[]).forEach(t=>{const x=X(t.x),y=Y(t.y);
            bd+=`<rect opacity="${b.dead?.45:1}" x="${f(x-4.6)}" y="${f(y-4.6)}" width="9.2" height="9.2" fill="${DK}" stroke="${AM}" stroke-width="1.4"/><path d="M${f(x+1)} ${f(y-3.2)}l-2.8 3.7h2.2l-1.1 3l3.3 -4.1h-2.2z" fill="${AM}"/>`;
            /* equipamento no meio da sala (transformador, UPS): cabo do quadro ate ele */
            sy.units.forEach(u=>{if(u.room===b.room)stub+=path([[t.x,t.y],[u.x,t.y],[u.x,u.y]]);});});});
        const tray=!d?'':hv?`<path d="${d}" stroke="${AM}" stroke-width="3.2" fill="none" stroke-linecap="square"/>`
          :`<path d="${d}" stroke="${AM}" stroke-width="6" fill="none" stroke-linecap="square" ${em?'stroke-dasharray="7 4"':''}/><path d="${d}" stroke="${DK}" stroke-width="4" fill="none" stroke-linecap="square"/><path d="${rung}" stroke="${AM}" stroke-width=".8" fill="none"/>`;
        g+=`<g pointer-events="none"><path d="${stub}" stroke="${AM}" stroke-width="${hv?2.6:1.3}" fill="none" stroke-linejoin="miter" ${em?'stroke-dasharray="4 3"':''}/><path d="${thin}" stroke="${AM}" stroke-width=".7" fill="none"/><path d="${deadp}" stroke="${AM}" stroke-width=".7" fill="none" stroke-dasharray="3 3" opacity=".45"/>${tray}${jn}${lamps}${bd}</g>`;});
    }
    (sy.lines||[]).forEach(l=>{if(!ptVis(l.pts[0][0],l.pts[0][1]))return;g+=`<path d="${l.pts.map((p,i)=>(i?'L':'M')+f(X(p[0]))+' '+f(Y(p[1]))).join('')}" stroke="${power?AM:OR}" stroke-width="3.2" fill="none" stroke-linecap="square" stroke-linejoin="miter" pointer-events="none"/>`;});
    /* equipamentos */
    const UC=power?AM:CR;
    sy.units.forEach(u=>{if(!(u.room?roomVis(u.room):ptVis(u.x,u.y)))return;const x=X(u.x),y=Y(u.y),S1=`stroke="${UC}" stroke-width="1.3" fill="${DK}"`;let s_='';
      if(u.t==='ahu'){const w=P(3),h=P(1.7);s_=`<rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${f(h)}" ${S1}/><circle cx="${f(x-w/4)}" cy="${f(y)}" r="${f(h*.3)}" ${S1}/><circle cx="${f(x+w/4)}" cy="${f(y)}" r="${f(h*.3)}" ${S1}/>`;}
      else if(u.t==='fan'){const r=P(.9);s_=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" stroke="${OR}" stroke-width="1.4" fill="${DK}"/><path d="M${f(x)} ${f(y)}q${f(r*.7)} ${f(-r*.2)} ${f(r*.6)} ${f(-r*.6)}M${f(x)} ${f(y)}q${f(r*.2)} ${f(r*.7)} ${f(r*.6)} ${f(r*.6)}M${f(x)} ${f(y)}q${f(-r*.7)} ${f(r*.2)} ${f(-r*.6)} ${f(r*.6)}M${f(x)} ${f(y)}q${f(-r*.2)} ${f(-r*.7)} ${f(-r*.6)} ${f(-r*.6)}" stroke="${OR}" stroke-width="1.2" fill="none"/>`;}
      else if(u.t==='stack'){const r=P(1.6);s_=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" stroke="${OR}" stroke-width="1.8" fill="${DK}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.45)}" stroke="${OR}" stroke-width="1.2" fill="none"/>`;}
      else if(u.t==='gen'){const r=P(1.1);s_=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" stroke="${AM}" stroke-width="1.6" fill="${DK}"/><path d="M${f(x-r*.6)} ${f(y)}q${f(r*.3)} ${f(-r*.7)} ${f(r*.6)} 0t${f(r*.6)} 0" stroke="${AM}" stroke-width="1.2" fill="none"/>`;}
      else if(u.t==='sw'){const w=P(2.6),h=P(1.3);s_=`<rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${f(h)}" stroke="${AM}" stroke-width="1.6" fill="${DK}"/><path d="M${f(x-w/6)} ${f(y-h/2)}v${f(h)}M${f(x+w/6)} ${f(y-h/2)}v${f(h)}" stroke="${AM}" stroke-width="1"/>`;}
      else if(u.t==='xfmr'){const r=P(.9);s_=`<circle cx="${f(x-r*.55)}" cy="${f(y)}" r="${f(r)}" stroke="${AM}" stroke-width="1.6" fill="${DK}"/><circle cx="${f(x+r*.55)}" cy="${f(y)}" r="${f(r)}" stroke="${AM}" stroke-width="1.6" fill="none"/>`;}
      else if(u.t==='ups'||u.t==='bat'){const w=P(2.4),h=P(1.3);s_=`<rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${f(h)}" ${S1}/><path d="M${f(x-w/4)} ${f(y)}h${f(w*.2)}M${f(x+w/6)} ${f(y)}h${f(w*.2)}M${f(x+w/4)} ${f(y-h*.25)}v${f(h*.5)}" stroke="${UC}" stroke-width="1"/>`;}
      else{const w=P(1.2);s_=`<rect x="${f(x-w/2)}" y="${f(y-w/2)}" width="${f(w)}" height="${f(w)}" ${S1}/><path d="M${f(x+.9)} ${f(y-w/2+1)}l-2.6 3.4h2l-1 2.8l3 -3.8h-2z" fill="${UC}"/>`;}
      if(u.lbl)s_+=`<text x="${f(x)}" y="${f(y+P(1.6)+8)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="7" letter-spacing=".1em" fill="${UC}" opacity=".8">${esc(u.lbl)}</text>`;
      g+=`<g pointer-events="none">${s_}</g>`;});
    /* prumadas: onde a rede sobe e onde desce */
    sy.risers.forEach(r=>{if(!ptVis(r.x,r.y))return;const x=X(r.x),y=Y(r.y),col=power?AM:(r.k==='x'?OR:CR),left=x>PW*.55;
      let s_=power?`<rect x="${f(x-9)}" y="${f(y-9)}" width="18" height="18" fill="${DK}" stroke="${col}" stroke-width="2"/>`:`<circle cx="${f(x)}" cy="${f(y)}" r="9.5" fill="${DK}" stroke="${col}" stroke-width="2"/>`;
      if(r.dir==='up')s_+=`<path d="M${f(x)} ${f(y-5.6)}l4.4 5.6h-8.8z" fill="${col}"/>`;
      else if(r.dir==='dn')s_+=`<path d="M${f(x)} ${f(y+5.6)}l4.4 -5.6h-8.8z" fill="${col}"/>`;
      else s_+=`<path d="M${f(x)} ${f(y-7)}l3.8 4.4h-7.6zM${f(x)} ${f(y+7)}l3.8 -4.4h-7.6z" fill="${col}"/>`;
      const tw=r.to.length*5.2+10,tx=left?x-14-tw:x+14;
      s_+=`<rect x="${f(tx)}" y="${f(y-25)}" width="${f(tw)}" height="14" fill="${DK}" stroke="${col}" stroke-width="1"/><text x="${f(tx+5)}" y="${f(y-14.8)}" font-family="IBM Plex Mono" font-size="7.4" letter-spacing=".08em" fill="${col}">${esc(r.to)}</text>`;
      const vnode=!power&&sy.crawl&&sy.crawl.list.find(n=>n.t==='R'&&Math.abs(n.x-r.x)<.6&&Math.abs(n.y-r.y)<.6);
      g+=vnode?`<g data-vn="${vnode.id}" pointer-events="all" style="cursor:pointer">${st.vsel===vnode.id||st.vA===vnode.id?`<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="none" stroke="#fff6c8" stroke-width="1.8" stroke-dasharray="4 3"/>`:''}${s_}</g>`:`<g pointer-events="none">${s_}</g>`;});
    /* titulo e legenda da camada */
    let lx=padL;g+=`<text x="${lx}" y="16" font-family="Barlow Condensed" font-weight="700" font-size="13" letter-spacing=".24em" fill="${power?AM:CR}">${esc(sy.title)}</text>`;lx+=sy.title.length*9+16;
    const leg=power?[[x=>`<path d="M${x} 12H${x+22}" stroke="${AM}" stroke-width="3"/>`,'HV FEEDER',60],[x=>`<path d="M${x} 10H${x+22}M${x} 14H${x+22}" stroke="${AM}" stroke-width="1"/>`,'LV CABLE TRAY',84],[x=>`<rect x="${x}" y="7" width="9" height="9" fill="${DK}" stroke="${AM}" stroke-width="1.4"/>`,'BOARD',40],[x=>`<path d="M${x} 12H${x+22}" stroke="${AM}" stroke-width=".7" stroke-dasharray="3 3" opacity=".6"/>`,'ISOLATED',52]]
      :[[x=>`<path d="M${x} 12H${x+22}" stroke="${CR}" stroke-width="7"/><path d="M${x+6} 8.5v7M${x+14} 8.5v7" stroke="${DK}" stroke-width="1.2"/>`,'CRAWL DUCT',68],[x=>`<path d="M${x} 12H${x+22}" stroke="${CR}" stroke-width="1.6"/>`,'BRANCH',46],[x=>`<path d="M${x} 12H${x+22}" stroke="${OR}" stroke-width="5"/>`,'EXHAUST',52],[x=>`<rect x="${x+4}" y="6" width="11" height="11" fill="${DK}" stroke="${CR}" stroke-width="1.4"/><path d="M${x+4} 17L${x+15} 6" stroke="${CR}"/>`,'HATCH',40],[x=>`<circle cx="${x+10}" cy="12" r="6" fill="${DK}" stroke="#e0483a" stroke-width="1.3"/><path d="M${x+10} 5v14" stroke="#e0483a" stroke-width="2.4"/>`,'DAMPER',46],[x=>`<circle cx="${x+10}" cy="12" r="6" fill="${DK}" stroke="#e0483a" stroke-width="1.4"/><path d="M${x+10} 12l4 -3M${x+10} 12l-4 -3M${x+10} 12v5" stroke="#e0483a" stroke-width="1.6"/>`,'FAN',26],[x=>`<path d="M${x+10} 6l6 6l-6 6l-6 -6z" fill="${DK}" stroke="${AM}" stroke-width="1.3"/>`,'SENSOR',44],[x=>`<path d="M${x} 12H${x+22}" stroke="${DK}" stroke-width="7"/><path d="M${x} 14l4 -4l4 4l4 -4l4 4l4 -4" stroke="${CR}" stroke-width="1.3" fill="none"/>`,'NOISY RUN',60]];
    let ly=0;leg.forEach(([fn,t,w])=>{if(lx+w+30>PW-6){lx=padL;ly+=14;}g+=`<g transform="translate(0 ${ly})">`+fn(lx)+`<text x="${lx+28}" y="15" font-family="IBM Plex Mono" font-size="8" letter-spacing=".1em" fill="${power?AM:CR}">${t}</text></g>`;lx+=w+34;});
    if(lx+80>PW-6){lx=padL;ly+=14;}g+=`<g transform="translate(0 ${ly})">`;
    g+=`<path d="M${lx} 11l4.4 6h-8.8z" fill="${power?AM:CR}"/><text x="${lx+9}" y="15" font-family="IBM Plex Mono" font-size="8" letter-spacing=".1em" fill="${power?AM:CR}">UP</text>`;lx+=34;
    g+=`<path d="M${lx} 17l4.4 -6h-8.8z" fill="${power?AM:CR}"/><text x="${lx+9}" y="15" font-family="IBM Plex Mono" font-size="8" letter-spacing=".1em" fill="${power?AM:CR}">DOWN</text></g>`;
    return g;}

  /* camadas: ghost (so GM) e full */
  const layer=mode=>{
    const rooms0=deck.rooms.filter(r=>showR(r)===mode),corrs0=deck.corr.filter(c=>showC(c)===mode&&!hidW(c));
    let lab='';
    /* duas passadas: o nivel baixo (lv:'lo', patio de carga a +46) vai primeiro e as passarelas e salas do nivel alto ficam por cima */
    const pass=(rooms,corrs,first)=>{
    let s='';
    // paredes dos corredores
    corrs.forEach(c=>s+=rect(c.r,c.open?.14:WE,T.wall));
    // vazios estruturais (poche solido)
    if(first)(deck.voids||[]).forEach((v,i)=>{const vis=mode==='f'?nearFull(v):(st.ghost&&nearAny(v)&&!nearFull(v));if(vis){s+=rect(v,WE,T.wall)+rect(v,-WE,T.deck)+frame(v,6);}});
    // contorno do bloco de alojamento (estrutura do bloco que atravessa/pousa neste deck)
    if(first)(deck.blocks||[]).forEach(b=>{const vis=mode==='f'?nearFull(b.r):(st.ghost&&nearAny(b.r)&&!nearFull(b.r));if(vis){if(b.open){s+=rect(b.r,0,'none',`stroke="${T.wall}" stroke-width="1.8" stroke-dasharray="10 5" pointer-events="none"`);}else{/* predio fechado: parede grossa, cobertura com platibanda e juntas de telhado, no traco das salas */
      const bw=.34,[bx,by,bW,bH]=b.r;s+=rect(b.r,bw,T.wall)+rect(b.r,-bw,T.room)+rect([bx+1.1,by+1.1,bW-2.2,bH-2.2],0,'none',`stroke="${T.sub}" stroke-width=".8" pointer-events="none"`);
      for(let yy=by+2.5;yy<by+bH-1.2;yy+=2.4)s+=`<path d="M${f1(X(bx+1.1))} ${f1(Y(yy))}H${f1(X(bx+bW-1.1))}" stroke="${T.grid}" stroke-width=".6" pointer-events="none"/>`;
      (b.d||[]).forEach(d=>{s+=door(b,d);});}}});
    // firewall
    if(first)(deck.firewall||[]).forEach(f=>{const vis=mode==='f'?nearFull(f):(st.ghost&&nearAny(f)&&!nearFull(f));if(vis)s+=rect(f,0,`url(#${id}h)`,`stroke="${T.wall}" stroke-width="1"`);});
    // pisos dos corredores
    corrs.forEach(c=>{s+=rect(c.r,0,T.corr,`data-corr="${c.id}"${c.g?` data-grp="${c.g}"`:''}`)+rect(c.r,0,`url(#${id}g)`,'pointer-events="none"');});
    // calha de cabos
    corrs.filter(c=>c.r[2]>=20||c.r[3]>=20).forEach(c=>{const [x,y,w,hh]=c.r,hz=w>=hh;s+=`<path d="${hz?`M${f1(X(x+.6))} ${f1(Y(y+hh/2))}H${f1(X(x+w-.6))}`:`M${f1(X(x+w/2))} ${f1(Y(y+.6))}V${f1(Y(y+hh-.6))}`}" stroke="${T.cable}" stroke-width=".8" stroke-dasharray="6 3" fill="none"/>`;});
    // paredes das salas
    rooms.forEach(r=>{if(out&&r.t==='ext')return;if(r.shape==='round'){const [x,y,w,hh]=r.r;s+=`<circle cx="${f1(X(x+w/2))}" cy="${f1(Y(y+hh/2))}" r="${f1(P(w/2+WE))}" fill="${T.wall}"/>`;}else s+=rect(r.r,WE,T.wall);});
    // pisos das salas
    rooms.forEach(r=>{
      if(out&&r.t==='ext'){s+=rect(r.r,0,T.deck,`data-room="${r.id}" stroke="${T.sub}" stroke-width="1" stroke-dasharray="6 4"`)+rect(r.r,0,`url(#${id}d)`,'pointer-events="none"');return;}
      const fill=r.st==='sealed'||r.t==='off'&&r.st?`url(#${id}z)`:T.room;
      if(r.shape==='round'){const [x,y,w,hh]=r.r;s+=`<circle cx="${f1(X(x+w/2))}" cy="${f1(Y(y+hh/2))}" r="${f1(P(w/2-WE))}" fill="${fill}" data-room="${r.id}"/>`;}
      else s+=rect(r.r,-WE,fill,`data-room="${r.id}"`);});
    // vestibulo de escada: degraus
    // portas
    rooms.forEach(r=>{if(out&&r.t==='ext')return;(r.d||[]).forEach(d=>{s+=door(r,d);});});
    rooms.forEach(r=>{if(r.cab)s+=windows(r);});
    // equipamento
    /* sala com desenho proprio (noclip) ja foi desenhada em volta das portas; o desenho generico continua recortado nelas */
    if(mode==='f')rooms.forEach(r=>{const eq=(window.STATION_EQ_ROOM&&window.STATION_EQ_ROOM[r.id])||window.STATION_EQ[r.eq];if(!eq||(st.showEq===false&&!STRUCT[r.eq])||(st.noeq&&st.noeq[r.id])||veiled(r))return;const a=api(r);try{eq(r,a.api,r.r[2],r.r[3]);}catch(e){console.warn('equipamento',r.id,e);}if(eq.noclip){s+=`<g data-eq="${r.id}" pointer-events="none">${a.get()}</g>`;return;}const kid=`${id}k${r.id}`;s+=`<clipPath id="${kid}"><path clip-rule="evenodd" d="${clipPath(r)}"/></clipPath><g data-eq="${r.id}" pointer-events="none" clip-path="url(#${kid})">${a.get()}</g>`;});
    rooms.forEach(r=>{s+=columns(r);});
    // etiquetas (desenhadas depois de tudo, ver LAB)
    rooms.forEach(r=>{lab+=label(r,mode);});
    if(first)(deck.blocks||[]).forEach(b=>{if(!b.n)return;const vis=mode==='f'?nearFull(b.r):(st.ghost&&nearAny(b.r)&&!nearFull(b.r));if(!vis)return;if(b.open){lab+=`<g pointer-events="none"><rect x="${f1(X(b.r[0])+6)}" y="${f1(Y(b.r[1])-6)}" width="${f1(b.n.length*5.6+8)}" height="11" fill="${T.paper}"/><text x="${f1(X(b.r[0])+10)}" y="${f1(Y(b.r[1])+2.6)}" font-family="Barlow Condensed" font-weight="700" font-size="9" fill="${T.label}" letter-spacing=".1em" style="text-transform:uppercase">${esc(b.n)}</text></g>`;return;}
      const cx=X(b.r[0]+b.r[2]/2),cy=Y(b.r[1]+b.r[3]/2),wpx=P(b.r[2]),fs=Math.max(8,Math.min(15,wpx/(b.n.length*.62)));
      lab+=`<g pointer-events="none"><text x="${f1(cx)}" y="${f1(cy)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${f1(fs)}" fill="${T.label}" letter-spacing=".1em" style="text-transform:uppercase" paint-order="stroke" stroke="${T.room}" stroke-width="4" stroke-linejoin="round">${esc(b.n)}</text>${b.sub?`<text x="${f1(cx)}" y="${f1(cy+fs*.95)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="6.6" fill="${T.sub}" letter-spacing=".1em" paint-order="stroke" stroke="${T.room}" stroke-width="3">${esc(b.sub)}</text>`:''}</g>`;});
    // codigos de corredor
    if(mode==='f')corrs.forEach(c=>{if(!c.n||c.r[2]*c.r[3]<30)return;const [x,y,w,hh]=c.r,hz=w>=hh;if((hz?w:hh)<14)return;
      /* nome do corredor: no meio; se uma rota de fuga passa por ali, desliza ao longo do corredor ou pro lado */
      let cx=X(x+w/2),cy=Y(y+hh/2);
      {const tw=c.n.length*5.7+4,bx=(px,py)=>hz?[px-tw/2-1,py-6,tw+2,11]:[px-6,py-tw/2-1,11,tw+2],L=P(hz?w:hh),Wd=P(hz?hh:w),ctr=[X(x+w/2),Y(y+hh/2)],q=Math.max(0,Wd/2-6);
        const pos=[];[0,-.22,.22,-.36,.36].forEach(f=>[0,q,-q].forEach(o=>{if(f&&Math.abs(f)*L+tw/2>L/2-4)return;pos.push(hz?[ctr[0]+f*L,ctr[1]+o]:[ctr[0]+o,ctr[1]+f*L]);}));
        const ok=pos.find(p=>{const b=bx(p[0],p[1]);return !routeHit(b[0],b[1],b[2],b[3]);});if(ok)[cx,cy]=ok;
        if(!ok){lateLab[c.id||c.n]=`<text x="${f1(cx)}" y="${f1(cy+2.6)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="7" fill="${T.sub}" letter-spacing=".22em" ${hz?'':`transform="rotate(-90 ${f1(cx)} ${f1(cy)})"`} paint-order="stroke" stroke="${T.corr}" stroke-width="5" stroke-linejoin="round" pointer-events="none">${esc(c.n)}</text>`;return;}}
      lab+=`<text x="${f1(cx)}" y="${f1(cy+2.6)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="7" fill="${T.sub}" letter-spacing=".22em" ${hz?'':`transform="rotate(-90 ${f1(cx)} ${f1(cy)})"`} pointer-events="none">${esc(c.n)}</text>`;});
    return s;};
    const lo=rooms0.filter(r=>r.lv==='lo'),up=rooms0.filter(r=>r.lv!=='lo');
    let s=lo.length?pass(lo,[],false):'';
    s+=pass(up,corrs0,true);
    /* passarela escondida: fica so o contorno tracejado, pra nao perder a orientacao */
    if(mode==='f')deck.corr.forEach(c=>{if(showC(c)==='f'&&hidW(c))s+=rect(c.r,0,'none',`stroke="${T.sub}" stroke-width=".9" stroke-dasharray="3 5" opacity=".55" pointer-events="none"`);});
    LAB[mode]=lab;return s;
  };
  function api(r){const [rx,ry,rw,rh]=r.r,sealed=r.st==='sealed';let o_='';
    const dash=sealed?' stroke-dasharray="3 2"':'';
    const S=`fill="none" stroke="${T.equip}" stroke-width="${sealed?.7:.95}"${dash}`,F=`fill="${T.eqFill}" stroke="${T.equip}" stroke-width="${sealed?.7:.95}"${dash}`;
    const ax=v=>f1(X(rx+v)),ay=v=>f1(Y(ry+v));
    const a={
      rc:(x,y,w,hh,rx_,f,dsh)=>{o_+=`<rect x="${ax(x)}" y="${ay(y)}" width="${f1(P(w))}" height="${f1(P(hh))}" ${rx_?`rx="${f1(P(rx_))}"`:''} ${f?F:S}${dsh?' stroke-dasharray="4 3"':''}/>`;},
      /* polilinha/poligono em pares x,y; pipe = tubo (linha dupla) */
      pl:(pts,closed,f,dsh,pipe)=>{let d='';for(let i=0;i<pts.length;i+=2)d+=(i?'L':'M')+ax(pts[i])+' '+ay(pts[i+1]);if(closed)d+='Z';
        if(pipe){o_+=`<path d="${d}" fill="none" stroke="${T.equip}" stroke-width="${f1(Math.max(2.2,P(.34)))}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${T.eqFill}" stroke-width="${f1(Math.max(.8,P(.34)-1.6))}" stroke-linejoin="round"/>`;return;}
        o_+=`<path d="${d}" ${f?F:S}${dsh?' stroke-dasharray="4 3"':''} stroke-linejoin="round"/>`;},
      /* textura de piso (area molhada = ladrilho; conves de processo = grade) */
      floor:k=>{const m=WE+.05;o_+=`<rect x="${ax(m)}" y="${ay(m)}" width="${f1(P(rw-2*m))}" height="${f1(P(rh-2*m))}" fill="url(#${id}${k==='tile'?'ft':'fg'})"/>`;},
      ci:(x,y,rr,f,dsh)=>{o_+=`<circle cx="${ax(x)}" cy="${ay(y)}" r="${f1(P(rr))}" ${f?F:S}${dsh?' stroke-dasharray="4 3"':''}/>`;},
      ln:(x1,y1,x2,y2)=>{o_+=`<path d="M${ax(x1)} ${ay(y1)}L${ax(x2)} ${ay(y2)}" ${S}/>`;},
      wall:(x1,y1,x2,y2)=>{o_+=`<path d="M${ax(x1)} ${ay(y1)}L${ax(x2)} ${ay(y2)}" stroke="${T.wall}" stroke-width="1.7" fill="none"/>`;},
      line2:(x1,y1,x2,y2)=>{o_+=`<path d="M${ax(x1)} ${ay(y1)}L${ax(x2)} ${ay(y2)}" stroke="${T.amber}" stroke-width="1.6" stroke-dasharray="6 4" fill="none"/>`;},
      tx:(x,y,t,sz,b,mid)=>{o_+=`<text x="${ax(x)}" y="${ay(y)}" text-anchor="${mid?'middle':'start'}" font-family="Barlow Condensed" font-weight="${b?700:500}" font-size="${sz*px/6.6}" fill="${T.equip}">${esc(t)}</text>`;},
      hatch:(x,y,w,hh)=>{o_+=`<rect x="${ax(x)}" y="${ay(y)}" width="${f1(P(w))}" height="${f1(P(hh))}" fill="url(#${id}q)" stroke="${T.equip}" stroke-width=".7"/>`;},
      arrow:(x1,y1,x2,y2,dn)=>{o_+=`<path d="M${ax(x1)} ${ay(y1)}L${ax(x2)} ${ay(y2)}" stroke="${T.route}" stroke-width="1.3" fill="none" marker-end="url(#${id}m)"/>`;}
    };
    return {api:a,get:()=>o_};}
  function clipPath(r){
    const [x,y,w,hh]=r.r,m=WE;
    let d=`M${f1(X(x+m))} ${f1(Y(y+m))}H${f1(X(x+w-m))}V${f1(Y(y+hh-m))}H${f1(X(x+m))}Z`;
    (r.d||[]).forEach(([sd,t,k])=>{if(k==='weld')return;const dw=(DW[k]||1.3)+.3,dep=(r.t==='stair'&&k==='open')?.7:(DW[k]||1.3)+.5,horiz=(sd==='n'||sd==='s');
      const cx=horiz?x+w*t:(sd==='w'?x:x+w),cy=horiz?(sd==='n'?y:y+hh):y+hh*t;
      let rx,ry,rw,rh;if(horiz){rx=cx-dw/2;rw=dw;rh=dep;ry=sd==='n'?y:y+hh-dep;}else{ry=cy-dw/2;rh=dw;rw=dep;rx=sd==='w'?x:x+w-dep;}
      d+=`M${f1(X(rx))} ${f1(Y(ry))}h${f1(P(rw))}v${f1(P(rh))}h${f1(-P(rw))}Z`;});
    return d;}
  function windows(r){
    const [x,y,w,hh]=r.r,c=r.cab,n=c.n;let o_='';
    const opp={n:'s',s:'n',e:'w',w:'e'}[c.side],horiz=(opp==='n'||opp==='s');
    for(let i=0;i<n;i++){const t=(i+.5)/n;const cx=horiz?x+w*t:(opp==='w'?x:x+w),cy=horiz?(opp==='n'?y:y+hh):y+hh*t,ww=1.3;
      if(horiz){const x0=X(cx-ww/2),x1=X(cx+ww/2),yy=Y(cy);o_+=`<rect x="${f1(x0)}" y="${f1(yy-P(.32))}" width="${f1(x1-x0)}" height="${f1(P(.64))}" fill="${T.room}"/><path d="M${f1(x0)} ${f1(yy-P(.14))}H${f1(x1)}M${f1(x0)} ${f1(yy+P(.14))}H${f1(x1)}" stroke="${T.wall}" stroke-width=".8"/><path d="M${f1(x0)} ${f1(yy-P(.32))}V${f1(yy+P(.32))}M${f1(x1)} ${f1(yy-P(.32))}V${f1(yy+P(.32))}" stroke="${T.wall}" stroke-width="1.2"/>`;}
      else{const y0=Y(cy-ww/2),y1=Y(cy+ww/2),xx=X(cx);o_+=`<rect x="${f1(xx-P(.32))}" y="${f1(y0)}" width="${f1(P(.64))}" height="${f1(y1-y0)}" fill="${T.room}"/><path d="M${f1(xx-P(.14))} ${f1(y0)}V${f1(y1)}M${f1(xx+P(.14))} ${f1(y0)}V${f1(y1)}" stroke="${T.wall}" stroke-width=".8"/><path d="M${f1(xx-P(.32))} ${f1(y0)}H${f1(xx+P(.32))}M${f1(xx-P(.32))} ${f1(y1)}H${f1(xx+P(.32))}" stroke="${T.wall}" stroke-width="1.2"/>`;}}
    return o_;}
  function door(r,d){
    const [s,t,k,to]=d,[x,y,w,hh]=r.r;
    const dw=DW[k]||1.3;
    const horiz=(s==='n'||s==='s');
    const cx=horiz?x+w*t:(s==='w'?x:x+w),cy=horiz?(s==='n'?y:y+hh):y+hh*t;
    const nx=s==='w'?-1:(s==='e'?1:0),ny=s==='n'?-1:(s==='s'?1:0); // normal para fora
    const tx=horiz?1:0,ty=horiz?0:1;
    // gap = wall region
    const gap=(c0,c1)=>{ // c0..c1 em coordenadas ao longo da normal, relativo ao bordo
      const a0=[cx-tx*dw/2+nx*c0,cy-ty*dw/2+ny*c0],a1=[cx+tx*dw/2+nx*c1,cy+ty*dw/2+ny*c1];
      return [Math.min(a0[0],a1[0]),Math.min(a0[1],a1[1]),Math.abs(a1[0]-a0[0]),Math.abs(a1[1]-a0[1])];};
    const outC=to==='c'?T.corr:(out?T.deck:T.room);
    let o_='';
    if(k==='weld'){const g=gap(-.31,.31);o_+=rect(g,0,`url(#${id}z)`,`stroke="${T.wall}" stroke-width=".8"`);return o_;}
    const gOut=gap(0,.31),gIn=gap(-.31,0);
    o_+=rect(gOut,0,outC)+rect(gIn,0,T.room);
    // batentes
    const j=(sx)=>`M${f1(X(cx+tx*sx*dw/2-nx*.31))} ${f1(Y(cy+ty*sx*dw/2-ny*.31))}L${f1(X(cx+tx*sx*dw/2+nx*.31))} ${f1(Y(cy+ty*sx*dw/2+ny*.31))}`;
    o_+=`<path d="${j(-1)}${j(1)}" stroke="${T.wall}" stroke-width="1.2" fill="none"/>`;
    if(k==='open'||k==='wide')return o_;
    /* elevador: porta de correr (duas folhas dentro da parede), nunca folha girando dentro do carro */
    if(r.eq==='lift'){const a0=gap(-.2,-.06),b0=gap(.06,.2),half=g_=>horiz?[g_[0],g_[1],g_[2]/2,g_[3]]:[g_[0],g_[1],g_[2],g_[3]/2],other=g_=>horiz?[g_[0]+g_[2]/2,g_[1],g_[2]/2,g_[3]]:[g_[0],g_[1]+g_[3]/2,g_[2],g_[3]/2];
      return o_+rect(half(a0),0,T.room,`stroke="${T.door}" stroke-width=".9"`)+rect(other(b0),0,T.room,`stroke="${T.door}" stroke-width=".9"`);}
    if(k==='gate'){const g=gap(-.1,.1);o_+=rect(g,0,'none',`stroke="${T.amber}" stroke-width="2" stroke-dasharray="4 3"`)+`<circle cx="${f1(X(cx))}" cy="${f1(Y(cy))}" r="${f1(P(.45))}" fill="${T.room}" stroke="${T.amber}" stroke-width="1.4"/>`;return o_;}
    const leaf=(hx,hy,ex,ey,len)=>{ // dobradica H, ponta da porta E, abre para dentro (-normal)
      const lx=hx-nx*len,ly=hy-ny*len;const cr=(lx-hx)*(ey-hy)-(ly-hy)*(ex-hx);
      return `<path d="M${f1(X(hx))} ${f1(Y(hy))}L${f1(X(lx))} ${f1(Y(ly))}M${f1(X(lx))} ${f1(Y(ly))}A${f1(P(len))} ${f1(P(len))} 0 0 ${cr>0?1:0} ${f1(X(ex))} ${f1(Y(ey))}" fill="none" stroke="${T.door}" stroke-width=".9"/>`;};
    if(k==='double'){const hx1=cx-tx*dw/2,hy1=cy-ty*dw/2,hx2=cx+tx*dw/2,hy2=cy+ty*dw/2;o_+=leaf(hx1,hy1,cx,cy,dw/2)+leaf(hx2,hy2,cx,cy,dw/2);}
    else if(k==='hatch'){o_+=`<circle cx="${f1(X(cx))}" cy="${f1(Y(cy))}" r="${f1(P(.5))}" fill="none" stroke="${T.door}" stroke-width="1"/>`;}
    else o_+=leaf(cx-tx*dw/2,cy-ty*dw/2,cx+tx*dw/2,cy+ty*dw/2,dw);
    return o_;
  }
  /* caixas (px) dos itens publicados que estao dentro da sala: o nome da sala foge delas */
  function propBoxes(r){
    if(!st.props||!st.props.length)return [];
    const out=[];
    st.props.forEach(p=>{if(p.deck!==deck.id||(p.hidden&&!st.ghost)||!inR(r.r,p.x,p.y,.2))return;
      const a=(p.rot||0)*Math.PI/180,pw=(p.w||1)*(p.sx||1)*(p.sc||1),ph=(p.h||1)*(p.sy||1)*(p.sc||1);
      const ex=(Math.abs(pw*Math.cos(a))+Math.abs(ph*Math.sin(a)))/2,ey=(Math.abs(pw*Math.sin(a))+Math.abs(ph*Math.cos(a)))/2;
      out.push([X(p.x-ex),Y(p.y-ey),P(ex*2),P(ey*2)]);});
    return out;}
  const ovA=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
  /* alguma rota de fuga passa por dentro deste retangulo (em px)? usado pra tirar rotulos de cima das rotas */
  const routeHit=(rx,ry,rw,rh)=>(deck.esc||[]).some(e=>e.pts.some((p,i)=>{if(!i)return false;const q=e.pts[i-1],x1=X(q[0]),y1=Y(q[1]),x2=X(p[0]),y2=Y(p[1]);
    return Math.max(x1,x2)>=rx&&Math.min(x1,x2)<=rx+rw&&Math.max(y1,y2)>=ry&&Math.min(y1,y2)<=ry+rh;}));
  const lateLab={}; /* nomes de corredor que nao acharam vao livre de rota: vao por cima das rotas, com halo */
  function label(r,mode){
    if(out&&r.t==='ext'&&mode!=='f')return '';
    if(st.noLabel&&st.noLabel[r.id])return '';
    const [x,y,w,hh]=r.r;
    if(veiled(r)&&mode==='f'&&r.t!=='stair'){const nm=r.n.split(' · ').filter((q,i)=>!(i===0&&/^Md+$/.test(q))).join(' · '),wpx=P(w),hpx=P(hh);let fs=Math.max(7.5,Math.min(15,wpx/(nm.length*.58)));let lines=[nm];
      if(nm.length*.58*fs>wpx*.9){const wd=nm.split(' ');const mid=Math.ceil(wd.length/2);lines=wd.length>1?[wd.slice(0,mid).join(' '),wd.slice(mid).join(' ')]:[nm];fs=Math.max(7,Math.min(14,wpx*.9/(Math.max(...lines.map(l=>l.length))*.6)));}
      const cx=X(x+w/2),cy=Y(y+hh/2)-(lines.length-1)*(fs+1)/2+fs*.34;
      return `<g pointer-events="none">${lines.map((l,i)=>`<text x="${f1(cx)}" y="${f1(cy+i*(fs+1.6))}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${f1(fs)}" fill="${T.label}" letter-spacing=".08em" style="text-transform:uppercase" paint-order="stroke" stroke="${T.room}" stroke-width="3.2" stroke-linejoin="round">${esc(l)}</text>`).join('')}</g>`;}
    if(r.t==='stair'){const txt=r.dir==='ud'?(r.to?r.to.replace(/ · /g,'·'):'UP/DN'):(r.dir==='dn'?'DN ':'UP ')+(r.to||'');const cx=X(x+w/2)+(r.dir==='ud'?0:P(w)*.25),n=txt.length,H=P(hh),fs=Math.max(5.6,Math.min(6.8,(H-10)/(n*.74))),len=n*.74*fs;let cy=Y(y+hh/2);
      /* rotulo no eixo da escada; se uma rota passa por ali, desliza ao longo da escada sem sair da sala */
      if(routeHit(cx-6,cy-len/2,12,len)){const mx=Math.max(0,(H-len)/2-3),c=[.5,1,-.5,-1].map(f=>cy+mx*f).find(v=>!routeHit(cx-6,v-len/2,12,len));if(c!=null)cy=c;}
      return `<text x="${f1(cx)}" y="${f1(cy+fs*.34)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="${f1(fs)}" fill="${T.label}" letter-spacing=".14em" transform="rotate(-90 ${f1(cx)} ${f1(cy)})" paint-order="stroke" stroke="${T.room}" stroke-width="2.6" pointer-events="none">${txt}</text>`;}
    const parts=r.n.split(' · ');const code=/^M\d+$/.test(parts[0])?parts[0]:'';const name=(code?parts.slice(1).join(' · '):r.n);
    const area=Math.round(w*hh);
    const wpx=P(w);let fs=Math.max(7,Math.min(10.5,wpx/(name.length*.6)));
    const eqf=window.STATION_EQ_ROOM&&window.STATION_EQ_ROOM[r.id],lpm=eqf&&eqf.lp,nl=lpm&&lpm[2];
    let lines=[name];if(nl===2||(nl!==1&&name.length*.54*fs>wpx*.95)){const alt=name.split(' · ').length>1?name.split(' · '):name.split(' ');if(alt.length>1){const mid=lpm&&lpm[3]?lpm[3]:Math.ceil(alt.length/2);lines=[alt.slice(0,mid).join(' '),alt.slice(mid).join(' ')];}
      fs=Math.max(6.6,Math.min(fs*1.2,10.5,wpx/(Math.max(...lines.map(l=>l.length))*.6)));}
    /* sala com desenho proprio pode dizer onde o nome cabe (metros locais) e em quantas linhas */
    if(nl===1)fs=Math.max(6.6,Math.min(fs,wpx*.95/(name.length*.54)));
    {const mxl=Math.max(...lines.map(l=>l.length)),lim=wpx-4;if(mxl*.53*fs>lim)fs=Math.max(5.4,lim/(mxl*.53));} /* o nome nunca passa da largura da sala */
    const pos=lpm?'m':r.lp||(r.eq==='cabins'||w*hh<260?'c':'br');
    const n1=lines.length,tw=Math.max(...lines.map(l=>l.length),String(area).length+6)*.6*fs,th=n1*(fs+1.6)+8;
    const cand=[];
    const at=(p,fx,fy)=>{ // candidatos: p = 'br' | 't' | 'c' | ponto relativo (fx,fy) da sala
      if(p==='br')return {ax:X(x+w)-6,ay:Y(y+hh)-12-(n1-1)*(fs+1.6),an:'end'};
      if(p==='t')return {ax:X(x+w/2),ay:Y(y)+P(2.9),an:'middle'};
      const cx=fx==null?X(x+w/2):X(x+w*fx),cy=fy==null?Y(y+hh/2):Y(y+hh*fy);
      return {ax:cx,ay:cy-(n1-1)*(fs+1)/2,an:'middle'};};
    cand.push(lpm?at('g',lpm[0]/w,lpm[1]/hh):at(pos));
    const boxes=propBoxes(r);
    let best=cand[0];
    if(boxes.length){
      const rb=[X(x)+2,Y(y)+2,P(w)-4,P(hh)-4];
      const boxOf=c=>[c.an==='end'?c.ax-tw:c.ax-tw/2,c.ay-fs,tw,th];
      const score=c=>{const b=boxOf(c);let s=boxes.reduce((a,q)=>a+ovA(b,q),0);if(b[0]<rb[0]||b[1]<rb[1]||b[0]+b[2]>rb[0]+rb[2]||b[1]+b[3]>rb[1]+rb[3])s+=1e6;return s;};
      let bs=score(best);
      if(bs>0){[at('c'),at('t'),at('br')].concat([[.2,.2],[.5,.2],[.8,.2],[.2,.5],[.8,.5],[.2,.8],[.5,.8],[.8,.8]].map(q=>at('g',q[0],q[1]))).forEach(c=>{const s=score(c);if(s<bs){bs=s;best=c;}});}
    }
    const {ax,ay,an}=best;
    const halo=out&&r.t==='ext'?T.deck:T.room;
    let s=`<g pointer-events="none">`;
    lines.forEach((l,i)=>{s+=`<text x="${f1(ax)}" y="${f1(ay+i*(fs+1.6))}" text-anchor="${an}" font-family="Barlow Condensed" font-weight="700" font-size="${f1(fs)}" fill="${T.label}" letter-spacing=".06em" style="text-transform:uppercase" paint-order="stroke" stroke="${halo}" stroke-width="3.2" stroke-linejoin="round">${esc(l)}</text>`;});
    /* a area so aparece pro Guardiao (st.showArea); o jogador pergunta e o mestre responde */
    const sub=(code||'')+(st.showArea?(code?' · ':'')+area+' m²':'');
    if(sub)s+=`<text x="${f1(ax)}" y="${f1(ay+lines.length*(fs+1.6)-1.2)}" text-anchor="${an}" font-family="IBM Plex Mono" font-size="6.6" fill="${T.sub}" letter-spacing=".08em" paint-order="stroke" stroke="${halo}" stroke-width="2.6">${sub}</text>`;
    s+='</g>';
    return s;
  }

  if(st.ghost)h+=`<g opacity=".32">${layer('g')}</g>`;
  h+=layer('f');
  /* props do customizador */
  if(st.props&&st.props.length){const inRev=p=>deck.rooms.some(r=>showR(r)==='f'&&!veiled(r)&&inR(r.r,p.x,p.y,.3))||(ptFull(p.x,p.y)&&!deck.rooms.some(r=>veiled(r)&&inR(r.r,p.x,p.y,.3)));
    const list=st.props.filter(p=>p.deck===deck.id&&(st.ghost||inRev(p)));propIds=list.map(p=>p.id);
    if(list.length)h+=`<g class="props"${st.ghost?'':' pointer-events="none"'}>${list.map(p=>propG(p,{px,X,Y,P,pid:id,hit:!!st.ghost})).join('')}</g>`;}

  /* fire doors do firewall */
  (deck.fireDoors||[]).forEach(f=>{if(!(st.ghost?ptAny(f.x,f.y):ptFull(f.x,f.y)))return;
    const x=X(f.x),y=Y(f.y);h+=`<g pointer-events="none"><rect x="${f1(x-P(.2))}" y="${f1(y-P(1.2))}" width="${f1(P(.4))}" height="${f1(P(2.4))}" fill="url(#${id}h)" stroke="${T.wall}" stroke-width="1"/><text x="${f1(x+P(1.2))}" y="${f1(y-P(1.5))}" font-family="IBM Plex Mono" font-size="6.6" fill="${T.label}" paint-order="stroke" stroke="${T.corr}" stroke-width="2.4">${f.id}</text></g>`;});
  /* escadas soltas (simbolo em cima do corredor) */
  let slab=''; /* rotulos das escadas: desenhados depois das rotas, com halo, pra rota nao passar por cima do texto */
  (deck.stairs||[]).forEach(sx=>{if(!(st.ghost?(ptAny(sx.x,sx.y)||deck.rooms.some(q=>showR(q)&&inR(q.r,sx.x,sx.y,.2))):(ptFull(sx.x,sx.y)||deck.rooms.some(q=>showR(q)==='f'&&inR(q.r,sx.x,sx.y,.2)))))return;
    const x0=X(sx.x-sx.w/2),y0=Y(sx.y-sx.h/2),w=P(sx.w),hh=P(sx.h);
    if(sx.k==='lift'){h+=`<g pointer-events="none"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(hh)}" fill="${T.room}" stroke="${T.wall}" stroke-width="1.3"/><path d="M${f1(x0)} ${f1(y0)}L${f1(x0+w)} ${f1(y0+hh)}M${f1(x0+w)} ${f1(y0)}L${f1(x0)} ${f1(y0+hh)}" stroke="${T.wall}" stroke-width=".8"/><text x="${f1(x0+w+4)}" y="${f1(y0+hh/2+2.4)}" font-family="IBM Plex Mono" font-size="6.6" fill="${T.label}" paint-order="stroke" stroke="${T.corr}" stroke-width="2.4">LIFT ${sx.lbl||''}</text></g>`;return;}
    let ly=y0+hh/2+2.4,lx=x0+w+4,anc='start';const full=(sx.dir==='ud'?'UP/DN':sx.dir==='dn'?'DN':'UP')+' '+(sx.lbl||'');let ltxt=full;
    {/* rotulo da escada: nunca em cima de rota de fuga; entre as posicoes livres, a que encosta em menos sala, marcador ou outra escada.
        Se nao ha vao pro texto inteiro (corredor estreito), usa so o codigo do nivel (a seta ja diz a direcao). */
      const others=(deck.rooms||[]).filter(q=>!inR(q.r,sx.x,sx.y,.2)).map(q=>[X(q.r[0]),Y(q.r[1]),P(q.r[2]),P(q.r[3]),q.t==='ext']),
        mk=[...(deck.fire||[]),...(deck.mcp||[])].map(([a,b])=>[X(a)-4,Y(b)-4,8,8]),
        oth=(deck.stairs||[]).filter(q=>q!==sx).map(q=>[X(q.x-q.w/2),Y(q.y-q.h/2),P(q.w),P(q.h)]);
      const ov=(a,b)=>a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
      const cr=(deck.corr||[]).map(c=>[X(c.r[0])-1,Y(c.r[1])-1,P(c.r[2])+2,P(c.r[3])+2]),inCr=(px,py)=>cr.some(o=>px>=o[0]&&px<=o[0]+o[2]&&py>=o[1]&&py<=o[1]+o[3]);
      /* o texto nao pode atravessar o contorno do corredor (parte dentro, parte fora) */
      const crosses=b=>{let n=0;const xs=[b[0],b[0]+b[2]/2,b[0]+b[2]],ys=[b[1],b[1]+b[3]/2,b[1]+b[3]];xs.forEach(x=>ys.forEach(y=>{if(inCr(x,y))n++;}));return n>0&&n<9;};
      const pick=txt=>{const tw=txt.length*3.96,xr=x0+w+3.4,xl=x0-3,ym=y0+hh/2+2.4,ya=y0+hh*.2+2.4,yb=y0+hh*.8+2.4,
        cand=[[xr,ym,'start'],[xl,ym,'end'],[xr,ya,'start'],[xr,yb,'start'],[xl,ya,'end'],[xl,yb,'end'],[x0+w,y0-3,'end'],[x0,y0-3,'start'],[x0+w,y0+hh+9,'end'],[x0,y0+hh+9,'start']];
        let best=null;cand.forEach((c,ci)=>{const b=[c[2]==='start'?c[0]-.5:c[0]-tw-.5,c[1]-7,tw+1,9];if(routeHit(b[0],b[1],b[2],b[3]))return;
          const ins=o=>b[0]>=o[0]&&b[1]>=o[1]&&b[0]+b[2]<=o[0]+o[2]&&b[1]+b[3]<=o[1]+o[3];
          const pen=others.filter(o=>ov(b,o)&&(!ins(o)||o[4])).length*5+others.filter(o=>ins(o)&&!o[4]).length*.6+mk.filter(o=>ov(b,o)).length*3+oth.filter(o=>ov(b,o)).length*6+(crosses(b)?5:0)+ci*.1;
          if(!best||pen<best.pen)best={pen,c};});return best;};
      let b1=pick(full);if(!b1||b1.pen>=3){const b2=pick(sx.lbl||'');if(b2&&(!b1||b2.pen<b1.pen-1)){b1=b2;ltxt=sx.lbl||'';}}
      if(b1)[lx,ly,anc]=b1.c;}
    h+=`<g pointer-events="none"><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(w)}" height="${f1(hh)}" fill="${T.room}" stroke="${T.wall}" stroke-width="1.3"/>${Array.from({length:8},(_,i)=>`<line x1="${f1(x0)}" y1="${f1(y0+(i+1)*hh/9)}" x2="${f1(x0+w)}" y2="${f1(y0+(i+1)*hh/9)}" stroke="${T.wall}" stroke-width=".7"/>`).join('')}<path d="M${f1(x0+w/2)} ${f1(y0+hh-3)}V${f1(y0+4)}M${f1(x0+w/2-2.6)} ${f1(y0+7.4)}L${f1(x0+w/2)} ${f1(y0+3.6)}L${f1(x0+w/2+2.6)} ${f1(y0+7.4)}" stroke="${T.route}" stroke-width="1.3" fill="none"/></g>`;slab+=`<text x="${f1(lx)}" y="${f1(ly)}" text-anchor="${anc}" font-family="IBM Plex Mono" font-size="6.6" fill="${T.label}" paint-order="stroke" stroke="${T.corr}" stroke-width="2.4" pointer-events="none">${ltxt}</text>`;});
  /* extintores e botoeiras */
  (deck.fire||[]).forEach(([x,y])=>{if(ptHid(x,y)||(st.ghost?!ptAny(x,y):!ptFull(x,y)))return;h+=`<rect x="${f1(X(x)-3.2)}" y="${f1(Y(y)-3.2)}" width="6.4" height="6.4" fill="${T.fire}" stroke="${T.wall}" stroke-width=".6" pointer-events="none"/>`;});
  (deck.mcp||[]).forEach(([x,y])=>{if(ptHid(x,y)||(st.ghost?!ptAny(x,y):!ptFull(x,y)))return;h+=`<g pointer-events="none"><circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="3.3" fill="${T.fire}" stroke="${T.wall}" stroke-width=".6"/><circle cx="${f1(X(x))}" cy="${f1(Y(y))}" r="1.1" fill="${T.room}"/></g>`;});
  /* rotas de fuga */
  (deck.esc||[]).forEach(e=>{if(!e.need.every(n=>st.corr&&st.corr[n]||st.ghost))return;if(e.need.some(n=>deck.corr.some(c=>c.id===n&&hidW(c))))return;
    const d=e.pts.map((p,i)=>(i?'L':'M')+f1(X(p[0]))+' '+f1(Y(p[1]))).join('');
    h+=`<path d="${d}" fill="none" stroke="${T.route}" stroke-width="${e.k==='p'?2.6:2}" ${e.k==='s'?'stroke-dasharray="7 5"':''} stroke-linejoin="round" marker-end="url(#${id}m)" opacity="${e.k==='p'?1:.85}" pointer-events="none"/>`;});
  h+=slab+Object.values(lateLab).join('');
  /* cameras */
  if(st.showCams)(deck.cams||[]).forEach(c=>{if(!(st.camsOn&&st.camsOn[c.id]))return;const vis=c.room?(st.rooms&&st.rooms[c.room]):(st.corr&&st.corr[c.corr]);if(!vis&&!st.ghost)return;
    const x=X(c.x),y=Y(c.y);h+=`<g pointer-events="none"><rect x="${f1(x-9)}" y="${f1(y-7)}" width="18" height="14" fill="${T.room}" stroke="${T.amber}" stroke-width="1.3"/><path d="M${f1(x-5)} ${f1(y-3)}h7v6h-7zM${f1(x+2)} ${f1(y-1)}l4 -2v6l-4 -2z" fill="none" stroke="${T.amber}"/><text x="${f1(x)}" y="${f1(y+18)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="6.8" fill="${T.amber}" paint-order="stroke" stroke="${T.corr}" stroke-width="2.4">${c.id.toUpperCase().replace('CAM','CAM-')}</text></g>`;});
  /* nomes das salas: sempre por cima do conteudo */
  if(st.ghost&&LAB.g)h+=`<g opacity=".32">${LAB.g}</g>`;
  h+=LAB.f;
  if(st.layer&&st.sys)h+=sysLayer(st.sys);
  /* selecao */
  if(st.sel){const r=deck.rooms.find(q=>q.id===st.sel);if(r&&(showR(r))){const x=X(r.r[0]),y=Y(r.r[1]),w=P(r.r[2]),hh=P(r.r[3]),k=Math.min(13,w/3,hh/3);
    h+=`<g stroke="${T.sel}" fill="none" stroke-width="2.4" pointer-events="none"><path d="M${f1(x-6)} ${f1(y+k)}V${f1(y-6)}H${f1(x+k)}M${f1(x+w+6)} ${f1(y+k)}V${f1(y-6)}H${f1(x+w-k)}M${f1(x-6)} ${f1(y+hh-k)}V${f1(y+hh+6)}H${f1(x+k)}M${f1(x+w+6)} ${f1(y+hh-k)}V${f1(y+hh+6)}H${f1(x+w-k)}"/></g>`;}}
  /* voce esta aqui */
  if(st.pin&&st.pin.deck===deck.id){const x=X(st.pin.x),y=Y(st.pin.y),left=x>PW*.38;
    const tx=left?x-106:x+30,ty=y-46;
    h+=`<g pointer-events="none"><circle class="ping" cx="${f1(x)}" cy="${f1(y)}" r="9" fill="none" stroke="${T.you}" stroke-width="1.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="none" stroke="${T.you}" stroke-width="1.6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="3.8" fill="${T.you}"/><path d="M${f1(x+(left?-6:6))} ${f1(y-6)}L${f1(left?x-30:x+30)} ${f1(y-32)}" stroke="${T.you}" stroke-width="1"/><rect x="${f1(tx)}" y="${f1(ty)}" width="76" height="14" fill="${T.you}"/><text x="${f1(tx+38)}" y="${f1(ty+10.5)}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="10.5" letter-spacing=".1em" fill="${T.youText}">YOU ARE HERE</text></g>`;}
  if(st.layer&&st.sys)h+=`<g filter="url(#${id}inv)" pointer-events="none">`;
  /* cotas, escala, figura, norte */
  const bx=X(bb[0]),by=Y(bb[1]+bb[3])+16;
  const dim=(x1,x2,t)=>`<g stroke="${T.sub}" stroke-width=".8" fill="none"><path d="M${f1(X(x1))} ${f1(by)}H${f1(X(x2))}M${f1(X(x1))} ${f1(by-4)}V${f1(by+4)}M${f1(X(x2))} ${f1(by-4)}V${f1(by+4)}M${f1(X(x1)-3)} ${f1(by+3)}l6 -6M${f1(X(x2)-3)} ${f1(by+3)}l6 -6"/></g><rect x="${f1((X(x1)+X(x2))/2-18)}" y="${f1(by-5)}" width="36" height="10" fill="${T.paper}"/><text x="${f1((X(x1)+X(x2))/2)}" y="${f1(by+3)}" text-anchor="middle" font-family="IBM Plex Mono" font-size="7.6" fill="${T.sub}">${t}</text>`;
  h+=dim(bb[0],bb[0]+bb[2],f1(bb[2])+' m');
  h+=`<g transform="translate(${f1(X(bb[0])-26)} ${f1(Y(bb[1]+bb[3]/2))}) rotate(-90)"><path d="M${f1(-P(bb[3])/2)} 0H${f1(P(bb[3])/2)}M${f1(-P(bb[3])/2)} -4V4M${f1(P(bb[3])/2)} -4V4" stroke="${T.sub}" stroke-width=".8"/><rect x="-18" y="-5" width="36" height="10" fill="${T.paper}"/><text y="3" text-anchor="middle" font-family="IBM Plex Mono" font-size="7.6" fill="${T.sub}">${f1(bb[3])} m</text></g>`;
  const sy=by+26,sl=(PW-padL-padR)>=420?20:10; /* barra de escala: 10 m em planta estreita pra nao encostar na figura e na bussola */
  h+=`<g stroke="${T.ink}" stroke-width="1.2"><path d="M${f1(bx)} ${sy}H${f1(bx+P(sl))}M${f1(bx)} ${sy-4}V${sy+4}M${f1(bx+P(sl/2))} ${sy-3}V${sy+3}M${f1(bx+P(sl))} ${sy-4}V${sy+4}"/></g><rect x="${f1(bx)}" y="${sy-2}" width="${f1(P(sl/2))}" height="4" fill="${T.ink}"/><text x="${f1(bx+P(sl)+8)}" y="${sy+3}" font-family="IBM Plex Mono" font-size="8" fill="${T.sub}">${sl} m</text>`;
  h+=`<g transform="translate(${f1(bx+P(sl)+(sl===20?66:48))} ${sy})"><ellipse rx="${f1(.3*px+1.2)}" ry="${f1(.2*px+.8)}" fill="${T.ink}"/><circle r="${f1(.12*px+.8)}" fill="${T.paper}"/><text x="14" y="3" font-family="IBM Plex Mono" font-size="8" fill="${T.sub}">1.8 m</text></g>`;
  h+=`<g transform="translate(${f1(PW-padR-8)} ${sy-4})"><circle r="9" fill="none" stroke="${T.sub}"/><path d="M0 -8L3 3L0 1L-3 3Z" fill="${T.ink}"/><text y="-12" text-anchor="middle" font-family="IBM Plex Mono" font-size="7.5" fill="${T.sub}">N</text></g>`;
  /* legenda */
  if(o.key!==false){const ky=H-34;
    const it=[[`<path d="M0 0H30" stroke="${T.route}" stroke-width="2.6" marker-end="url(#${id}m)"/>`,'Escape route',38],[`<path d="M0 0H30" stroke="${T.route}" stroke-width="2" stroke-dasharray="7 5"/>`,'Secondary',38],
      [`<rect x="2" y="-6" width="12" height="12" fill="${T.room}" stroke="${T.wall}"/><path d="M4 4H7V1H10V-2H12" fill="none" stroke="${T.route}"/>`,'Stairs',20],[`<rect x="0" y="-5" width="14" height="10" fill="url(#${id}h)" stroke="${T.wall}"/>`,'Fire door',20],
      [`<rect x="2" y="-3.5" width="7" height="7" fill="${T.fire}" stroke="${T.wall}" stroke-width=".6"/>`,'Extinguisher',20],[`<circle cx="5" cy="0" r="3.6" fill="${T.fire}" stroke="${T.wall}" stroke-width=".6"/>`,'Call point',20],
      [`<rect x="0" y="-5" width="14" height="10" fill="url(#${id}z)" stroke="${T.wall}"/>`,'Sealed',20],[`<path d="M0 0H30" stroke="${T.stub}" stroke-width="1.5" stroke-dasharray="1.5 6" stroke-linecap="round"/>`,'Not surveyed',38]];
    const widths=[100,86,60,70,92,80,62,90],tot=widths.reduce((a,b)=>a+b,0),sc=Math.min(1,(PW-60-42)/tot);let cx=66;
    h+=`<line x1="${padL-2}" y1="${ky-18}" x2="${PW-padR+2}" y2="${ky-18}" stroke="${T.grid}"/><text x="${padL}" y="${ky+3}" font-family="Barlow Condensed" font-weight="700" font-size="10" letter-spacing=".22em" fill="${T.sub}">KEY</text>`;
    it.forEach((q,i)=>{h+=`<g transform="translate(${f1(cx)} ${ky})">${q[0]}<text x="${q[2]}" y="3" font-family="Barlow Condensed" font-weight="600" font-size="11" fill="${T.label}" letter-spacing=".05em">${q[1]}</text></g>`;cx+=widths[i]*sc;});
  }
  const tfit=stackT&&ttl.length*5.3>PW-padL-3?` textLength="${PW-padL-3}" lengthAdjust="spacingAndGlyphs"`:''; /* folha estreita: aperta o titulo pra nao sair dela */
  h+=`<text x="${stackT?padL:PW-padR-26}" y="${H-6}"${tfit} text-anchor="${stackT?'start':'end'}" font-family="IBM Plex Mono" font-size="7.5" fill="${T.sub}" letter-spacing=".1em">${esc(ttl)}</text>`;
  if(st.layer&&st.sys)h+='</g>';
  return {svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${H}" viewBox="0 0 ${PW} ${H}" style="display:block;background:${st.layer&&st.sys?'#0c0c0b':T.paper}">${h}</svg>`,w:PW,h:H,stackT,px,ox,oy,toDeck:(sx,sy)=>[(sx-ox)/px,(sy-oy)/px],props:propIds};
}
window.StationRender={plan,T,propThumb,propG,setTheme};
})();
