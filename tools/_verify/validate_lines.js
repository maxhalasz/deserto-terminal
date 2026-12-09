/* Confere SOBREPOSICAO DE TRACOS nos interiores (nao so caixas): usa o que cada simbolo realmente desenha.
   Compara os tracos de itens diferentes entre si, com as portas (folha, arco, batentes), com a face interna da parede,
   com os pilares e com o nome da sala. Um traco coberto por uma forma cheia desenhada depois nao conta (oclusao).
   node tools/_verify/validate_lines.js [id ...] [--all] [--cabins]
   Categorias: CRUZA (duas linhas se cortam) · DUPLA (linhas quase paralelas coladas, viram um borrao a 7 px/m)
   PORTA (traco no giro da porta) · NOME (traco atravessa o nome) · PAREDE (traco cruza ou quase cola na parede). */
const fs=require('fs'),path=require('path');
global.window=global;
const root=path.join(__dirname,'..','..');
['station-data.js','station-eq.js','station-eq-rooms.js','station-eq-yard.js'].forEach(f=>(0,eval)(fs.readFileSync(path.join(root,f),'utf8')));
const S=window.STATION,R=window.STATION_ROOMS,SYM=window.STATION_SYM,Q=window.STATION_EQ_ROOM,EQ=window.STATION_EQ;
const args=process.argv.slice(2),ALL=args.includes('--all'),CAB=args.includes('--cabins'),NOM=args.includes('--nome'),SOFT=args.includes('--soft'),only=args.filter(a=>!a.startsWith('--'));
const PXM=7.1,WE=.25,DW={door:1.3,cdoor:1.0,double:2.4,open:2.6,wide:5,gate:1.8,weld:1.4,hatch:1.0};
const NEAR=+(process.env.NEAR||.09);           /* distancia (m) abaixo da qual duas linhas paralelas viram uma so, borrada */
const MINLEN=.25;                               /* trecho paralelo minimo (m) */

/* ---------- geometria ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],crs=(a,b)=>a[0]*b[1]-a[1]*b[0],len=a=>Math.hypot(a[0],a[1]);
function inter(s,t){const r=sub(s.b,s.a),q=sub(t.b,t.a),d=crs(r,q);if(Math.abs(d)<1e-9)return null;
  const w=sub(t.a,s.a),u=crs(w,q)/d,v=crs(w,r)/d,es=.03/Math.max(len(r),1e-6),et=.03/Math.max(len(q),1e-6);
  if(u<es||u>1-es||v<et||v>1-et)return null;return [s.a[0]+r[0]*u,s.a[1]+r[1]*u];}
function parallelNear(s,t){const r=sub(s.b,s.a),q=sub(t.b,t.a),ls=len(r),lt=len(q);if(ls<.05||lt<.05)return null;
  const sn=Math.abs(crs(r,q))/(ls*lt);if(sn>.07)return null;
  const n=[-r[1]/ls,r[0]/ls],d=Math.abs(dot(sub(t.a,s.a),n)),d2=Math.abs(dot(sub(t.b,s.a),n));const dd=(d+d2)/2;
  if(dd<.012||dd>NEAR)return null;
  const u=[r[0]/ls,r[1]/ls],a0=0,a1=ls,b0=dot(sub(t.a,s.a),u),b1=dot(sub(t.b,s.a),u);
  const lo=Math.max(a0,Math.min(b0,b1)),hi=Math.min(a1,Math.max(b0,b1));if(hi-lo<MINLEN)return null;
  const m=lo+(hi-lo)/2;return {d:dd,at:[s.a[0]+u[0]*m,s.a[1]+u[1]*m],ov:hi-lo};}
const inRect=(p,b,m)=>p[0]>b[0]+m&&p[0]<b[0]+b[2]-m&&p[1]>b[1]+m&&p[1]<b[1]+b[3]-m;
const inCirc=(p,c,m)=>Math.hypot(p[0]-c[0],p[1]-c[1])<c[2]-m;
function poly(pts,closed,out,o){const n=pts.length;for(let i=0;i<n-1;i++)out.push(Object.assign({a:pts[i],b:pts[i+1]},o));if(closed&&n>2)out.push(Object.assign({a:pts[n-1],b:pts[0]},o));}
function circPts(cx,cy,r,n){const p=[];for(let i=0;i<n;i++){const t=i*2*Math.PI/n;p.push([cx+Math.cos(t)*r,cy+Math.sin(t)*r]);}return p;}

/* ---------- API gravadora (mesma assinatura do renderer) ---------- */
function recorder(){
  const segs=[],fills=[];let own=0,ord=0;
  const api={
    rc:(x,y,w,h,rx,f,dsh)=>{const rr=Math.min(rx||0,w/2,h/2);let q;if(rr>.02){q=[];[[x+w-rr,y+rr,-90],[x+w-rr,y+h-rr,0],[x+rr,y+h-rr,90],[x+rr,y+rr,180]].forEach(c=>{for(let i=0;i<=5;i++){const t=(c[2]+i*18)*Math.PI/180;q.push([c[0]+Math.cos(t)*rr,c[1]+Math.sin(t)*rr]);}});}else q=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];poly(q,1,segs,{own,ord,dash:!!dsh});if(f)fills.push({own,ord,rect:[x,y,w,h]});},
    ci:(x,y,r,f,dsh)=>{poly(circPts(x,y,r,Math.max(16,Math.min(40,Math.round(r*28)))),1,segs,{own,ord,dash:!!dsh});if(f)fills.push({own,ord,circ:[x,y,r]});},
    ln:(x1,y1,x2,y2)=>{segs.push({a:[x1,y1],b:[x2,y2],own,ord});},
    pl:(p,closed,f,dsh,pipe)=>{const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);poly(q,closed,segs,{own,ord,dash:!!dsh,pipe:!!pipe});
      if(f&&closed){const xs=q.map(v=>v[0]),ys=q.map(v=>v[1]);fills.push({own,ord,rect:[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]});}},
    wall:(x1,y1,x2,y2)=>{segs.push({a:[x1,y1],b:[x2,y2],own,ord});},
    line2:(x1,y1,x2,y2)=>{segs.push({a:[x1,y1],b:[x2,y2],own,ord});},
    arrow:(x1,y1,x2,y2)=>{segs.push({a:[x1,y1],b:[x2,y2],own,ord});},
    hatch:(x,y,w,h)=>{poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],1,segs,{own,ord});fills.push({own,ord,rect:[x,y,w,h]});},
    floor:()=>{},tx:()=>{}};
  return {api,segs,fills,set:(o,i)=>{own=o;ord=i;}};}

/* ---------- portas (copia da conta do renderer, em metros locais) ---------- */
function doorPrims(r){
  const [,,w,h]=r.r,out=[],zone=[];
  (r.d||[]).forEach((d,di)=>{const [s,t,k]=d;if(k==='weld')return;
    const dw=DW[k]||1.3,horiz=(s==='n'||s==='s');
    const cx=horiz?w*t:(s==='w'?0:w),cy=horiz?(s==='n'?0:h):h*t;
    const nx=s==='w'?-1:(s==='e'?1:0),ny=s==='n'?-1:(s==='s'?1:0),tx=horiz?1:0,ty=horiz?0:1;
    const own='door'+di+s;
    const jamb=sx=>out.push({a:[cx+tx*sx*dw/2-nx*.31,cy+ty*sx*dw/2-ny*.31],b:[cx+tx*sx*dw/2+nx*.31,cy+ty*sx*dw/2+ny*.31],own,ord:0,door:1,kind:'batente'});
    jamb(-1);jamb(1);
    /* vao da porta na face interna da parede */
    zone.push({s,c:horiz?cx:cy,half:dw/2});
    if(k==='open'||k==='wide'||k==='gate'||r.eq==='lift')return;
    const leaf=(hx,hy,ex,ey,l)=>{const lx=hx-nx*l,ly=hy-ny*l;out.push({a:[hx,hy],b:[lx,ly],own,ord:0,door:1,kind:'folha'});
      /* arco de raio l com centro na dobradica, da ponta da folha ate o fecho */
      const a0=Math.atan2(ly-hy,lx-hx),a1=Math.atan2(ey-hy,ex-hx);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
      const pts=[];for(let i=0;i<=14;i++){const a=a0+da*i/14;pts.push([hx+Math.cos(a)*l,hy+Math.sin(a)*l]);}poly(pts,0,out,{own,ord:0,door:1,kind:'arco'});};
    if(k==='double'){leaf(cx-tx*dw/2,cy-ty*dw/2,cx,cy,dw/2);leaf(cx+tx*dw/2,cy+ty*dw/2,cx,cy,dw/2);}
    else if(k==='hatch'){poly(circPts(cx,cy,.5,16),1,out,{own,ord:0,door:1,kind:'escotilha'});}
    else leaf(cx-tx*dw/2,cy-ty*dw/2,cx+tx*dw/2,cy+ty*dw/2,dw);});
  return {prims:out,zone};}

/* face interna da parede (retangulo a WE da borda), interrompida onde ha porta */
function wallPrims(r,zone){
  const [,,w,h]=r.r,out=[],push=(a,b)=>out.push({a,b,own:'parede',ord:-1,wall:1});
  const cut=(side,len,fix)=>{const gaps=zone.filter(z=>z.s===side).map(z=>[z.c-z.half-.05,z.c+z.half+.05]).sort((a,b)=>a[0]-b[0]);let p=0;
    gaps.concat([[len,len]]).forEach(g=>{if(g[0]>p+.1)push(fix(p),fix(g[0]));p=Math.max(p,g[1]);});};
  const hx=v=>side=>0;
  cut('n',w,v=>[v,WE]);cut('s',w,v=>[v,h-WE]);cut('w',h,v=>[WE,v]);cut('e',h,v=>[w-WE,v]);
  return out;}

function labelBox(r){
  const [,,w,h]=r.r,parts=r.n.split(' · '),code=/^M\d+$/.test(parts[0])?parts[0]:'',name=code?parts.slice(1).join(' · '):r.n;
  const wpx=w*PXM;let fz=Math.max(7,Math.min(10.5,wpx/(name.length*.6))),lines=[name];
  const lpm=Q[r.id]&&Q[r.id].lp,nl=lpm&&lpm[2];
  if(nl===2||(nl!==1&&name.length*.54*fz>wpx*.95)){const alt=name.split(' · ').length>1?name.split(' · '):name.split(' ');if(alt.length>1){const m=lpm&&lpm[3]?lpm[3]:Math.ceil(alt.length/2);lines=[alt.slice(0,m).join(' '),alt.slice(m).join(' ')];}
    fz=Math.max(6.6,Math.min(fz*1.2,10.5,wpx/(Math.max(...lines.map(l=>l.length))*.6)));}
  if(nl===1)fz=Math.max(6.6,Math.min(fz,wpx*.95/(name.length*.54)));
  {const mxl=Math.max(...lines.map(l=>l.length)),lim=wpx-4;if(mxl*.52*fz>lim)fz=Math.max(5.4,lim/(mxl*.52));}
  const n=lines.length,tw=Math.max(...lines.map(l=>l.length))*.52*fz/PXM,th=(n*(fz+1.6)+(code?7:0))/PXM-.15;
  const lp=Q[r.id]&&Q[r.id].lp,pos=lp?'m':r.lp||(r.eq==='cabins'||w*h<260?'c':'br');
  if(pos==='br')return [w-6/PXM-tw,h-(12+(n-1)*(fz+1.6))/PXM-.72*fz/PXM,tw,th];
  if(pos==='t')return [w/2-tw/2,2.9-.72*fz/PXM,tw,th];
  const cx=lp?lp[0]:w/2,cy=lp?lp[1]:h/2;
  return [cx-tw/2,cy-((n-1)*(fz+1)/2)/PXM-.72*fz/PXM,tw,th];}
function columns(r){const [,,w,h]=r.r;const NOCOL={moonpool:1,xmas:1,wellheads:1,tower:1,shaft:1,heli:1,heliB:1,hatch:1,jetty:1};
  if(r.t==='ext'||r.shape==='round'||NOCOL[r.eq]||r.t==='stair'||w<14||h<10)return [];const nx=Math.max(1,Math.round(w/9)),ny=Math.max(1,Math.round(h/9)),o=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)o.push([(i+.5)*w/nx-.35,(j+.5)*h/ny-.35,.7,.7]);return o;}

/* ---------- o que o renderer desenha POR CIMA das salas: escadas, elevadores, portas corta-fogo, extintores, botoeiras, rotas ---------- */
function overlays(r,deck){
  const [x0,y0,w,h]=r.r,segs=[],boxes=[],L=p=>[p[0]-x0,p[1]-y0];
  const hit=(bx,by,bw,bh)=>bx<x0+w+1&&bx+bw>x0-1&&by<y0+h+1&&by+bh>y0-1;
  (deck.stairs||[]).forEach(sx=>{const bx=sx.x-sx.w/2,by=sx.y-sx.h/2;if(!hit(bx,by,sx.w,sx.h))return;boxes.push({b:[bx-x0,by-y0,sx.w,sx.h],own:'escada '+(sx.lbl||'')});
    const P=(a,b2,c,d)=>segs.push({a:L([a,b2]),b:L([c,d]),own:'escada '+(sx.lbl||''),ord:100,ov:1});
    P(bx,by,bx+sx.w,by);P(bx+sx.w,by,bx+sx.w,by+sx.h);P(bx+sx.w,by+sx.h,bx,by+sx.h);P(bx,by+sx.h,bx,by);
    if(sx.k==='lift'){P(bx,by,bx+sx.w,by+sx.h);P(bx+sx.w,by,bx,by+sx.h);}else for(let i=1;i<9;i++)P(bx,by+i*sx.h/9,bx+sx.w,by+i*sx.h/9);});
  /* sala do nivel baixo (lv:'lo'): extintor, botoeira e rota pertencem as passarelas de cima, que o botao WALKWAYS esconde e cujo piso cobre o que ha por baixo */
  if(r.lv==='lo')return {segs,boxes};
  (deck.fireDoors||[]).forEach(f=>{if(!hit(f.x-.2,f.y-1.2,.4,2.4))return;boxes.push({b:[f.x-.2-x0,f.y-1.2-y0,.4,2.4],own:'FD '+f.id});segs.push({a:L([f.x,f.y-1.2]),b:L([f.x,f.y+1.2]),own:'FD '+f.id,ord:100,ov:1});});
  (deck.fire||[]).forEach(([x,y])=>{if(!hit(x-.45,y-.45,.9,.9))return;boxes.push({b:[x-.45-x0,y-.45-y0,.9,.9],own:'extintor'});});
  (deck.mcp||[]).forEach(([x,y])=>{if(!hit(x-.5,y-.5,1,1))return;boxes.push({b:[x-.5-x0,y-.5-y0,1,1],own:'botoeira'});});
  (deck.esc||[]).forEach((e,k)=>{for(let i=0;i<e.pts.length-1;i++){const a=e.pts[i],b=e.pts[i+1];
    if(Math.max(a[0],b[0])<x0||Math.min(a[0],b[0])>x0+w||Math.max(a[1],b[1])<y0||Math.min(a[1],b[1])>y0+h)continue;
    segs.push({a:L(a),b:L(b),own:'rota'+k,ord:100,ov:1,route:1});}});
  return {segs,boxes};}

/* ---------- conferencia de uma sala ---------- */
function check(r,deck){
  const [,,w,h]=r.r,rec=recorder(),def=R[r.id],items=[];
  if(def){def.it.forEach((it,k)=>{rec.set(k+1,k+1);const o=it[5]||{};items.push({k:k+1,s:it[0],o:o,b:it[0]==='pipe'?null:[it[1],it[2],it[3],it[4]]});
    if(it[0]==='pipe'){rec.api.pl(it[1],0,0,0,1);return;}const f=SYM[it[0]];if(f)f(rec.api,it[1],it[2],it[3],it[4],o);});}
  else if(r.cab&&CAB){const f=EQ.cabinrow;rec.set(1,1);items.push({k:1,s:'cabinrow',o:{},b:null});f(r,rec.api,w,h);}
  else return null;
  const dp=doorPrims(r),wl=wallPrims(r,dp.zone),cols=columns(r);
  cols.forEach((c,i)=>{const o='pilar'+i;poly([[c[0],c[1]],[c[0]+c[2],c[1]],[c[0]+c[2],c[1]+c[3]],[c[0],c[1]+c[3]]],1,wl,{own:o,ord:9999,pillar:1});});
  const fills=rec.fills.concat(cols.map((c,i)=>({own:'pilar'+i,ord:9999,rect:c})));
  const ovl=overlays(r,deck),lb=labelBox(r),E=[];
  const itemOf=k=>items.find(i=>i.k===k);
  const tag=o=>typeof o==='number'?(itemOf(o)?itemOf(o).s+'#'+o:'#'+o):o;
  const hidden=(p,ord,own)=>fills.some(f=>f.ord>ord&&f.own!==own&&(f.rect?inRect(p,f.rect,.02):inCirc(p,f.circ,.02)));
  const A=rec.segs,seen=new Set();
  const add=(cat,a,b,at,extra)=>{const key=cat+'|'+tag(a)+'|'+tag(b)+'|'+at[0].toFixed(1)+','+at[1].toFixed(1);if(seen.has(key))return;seen.add(key);E.push({cat,a:tag(a),b:tag(b),at:at.map(v=>+v.toFixed(2)),x:extra||''});};
  const OKPAIR=(a,b)=>{const x=itemOf(a),y=itemOf(b);if(!x||!y)return false;const k=[x.s,y.s].sort().join('+');return k==='pipe+valve'||k==='pipe+truss'||k==='beam+beam';};
  const flagged=o=>{const it=typeof o==='number'?itemOf(o):null;return it&&(it.o.over||it.o.under);};
  /* item x item */
  const isFl=o=>{const it=typeof o==='number'?itemOf(o):null;return !!(it&&it.o.fl);};
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const s=A[i],t=A[j];if(s.own===t.own)continue;if(isFl(s.own)||isFl(t.own))continue;
    const p=inter(s,t);if(p){if(OKPAIR(s.own,t.own))continue;if(!hidden(p,Math.min(s.ord,t.ord),-1)&&!(hidden(p,s.ord,s.own)||hidden(p,t.ord,t.own)))add('CRUZA',s.own,t.own,p,(flagged(s.own)||flagged(t.own))?'over/under':'');continue;}
    const q=parallelNear(s,t);if(q&&!hidden(q.at,s.ord,s.own)&&!hidden(q.at,t.ord,t.own))add('DUPLA',s.own,t.own,q.at,'d='+q.d.toFixed(2)+' m, '+q.ov.toFixed(1)+' m');}
  /* item x porta / parede / pilar */
  A.forEach(s=>{
    dp.prims.concat(wl).forEach(t=>{
      if(t.pillar&&isFl(s.own))return;if(r.cab&&t.wall)return;const p=inter(s,t),cat=t.door?'PORTA':t.pillar?'PILAR':'PAREDE';
      if(p){if(!hidden(p,s.ord,s.own))add(cat,s.own,t.own,p,t.door?t.kind:'cruza');return;}
      const q=parallelNear(s,t);if(q&&(t.wall||t.door)){if(!hidden(q.at,s.ord,s.own))add(cat,s.own,t.own,q.at,(t.door?t.kind+' ':'')+'quase colado d='+q.d.toFixed(2));}});
    /* ponto final do traco dentro do giro da porta (tracos que nao cortam o arco mas moram dentro dele) */
    });
  /* item dentro do quarto de circulo da porta */
  (r.d||[]).forEach((d,di)=>{const [sd,t,k]=d;if(k==='weld'||k==='open'||k==='wide'||k==='gate'||r.eq==='lift'||k==='hatch')return;
    const dw=DW[k]||1.3,horiz=(sd==='n'||sd==='s'),cx=horiz?w*t:(sd==='w'?0:w),cy=horiz?(sd==='n'?0:h):h*t;
    const nx=sd==='w'?-1:(sd==='e'?1:0),ny=sd==='n'?-1:(sd==='s'?1:0),tx=horiz?1:0,ty=horiz?0:1,
      hx=cx-tx*dw/2,hy=cy-ty*dw/2,L=k==='double'?dw/2:dw;
    A.forEach(s=>{[s.a,s.b,[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2]].forEach(p=>{
      const rel=sub(p,[hx,hy]),inw=-(rel[0]*nx+rel[1]*ny),along=rel[0]*tx+rel[1]*ty;
      if(inw>.1&&along>.1&&Math.hypot(inw,along)<L-.05&&!hidden(p,s.ord,s.own))add('PORTA',s.own,'giro'+di+sd,p,'dentro do giro');});});});
  /* escadas, rotas, extintores etc. por cima do conteudo */
  ovl.segs.forEach(s=>{A.forEach(t=>{const p=inter(s,t);if(p&&!hidden(p,t.ord,t.own))add('SOBRE',t.own,s.own,p,s.route?'rota':'');});});
  ovl.boxes.forEach(q=>{items.forEach(i=>{if(!i.b||i.o.fl)return;const o=Math.max(0,Math.min(q.b[0]+q.b[2],i.b[0]+i.b[2])-Math.max(q.b[0],i.b[0]))*Math.max(0,Math.min(q.b[1]+q.b[3],i.b[1]+i.b[3])-Math.max(q.b[1],i.b[1]));if(o>.05)add('SOBRE',i.k,q.own,[i.b[0],i.b[1]],'caixa '+o.toFixed(2)+' m2');});});
  dp.prims.forEach(d=>{ovl.boxes.forEach(q=>{if(/^(escada|FD)/.test(q.own)){const m=[(d.a[0]+d.b[0])/2,(d.a[1]+d.b[1])/2];if(inRect(m,q.b,0))add('PORTA',d.own,q.own,m,d.kind+' sobre '+q.own);}});});
  if(r.shape!=='round'&&lb[2]>w-.25)add('LARGURA','nome','sala',[lb[0],lb[1]],'nome '+lb[2].toFixed(1)+' m numa sala de '+w+' m');
  /* vao da porta: dentro da parede da sala e sem encostar em outra porta da mesma parede */
  {const spans=(r.d||[]).map((d,di)=>{const [sd,t,k]=d;if(k==='weld')return null;const dw=DW[k]||1.3,len=(sd==='n'||sd==='s')?w:h,c=len*t;return {sd,di,k,lo:c-dw/2,hi:c+dw/2,len};}).filter(Boolean);
    spans.forEach(q=>{if(q.lo<WE-.01||q.hi>q.len-WE+.01)add('PORTA','door'+q.di+q.sd,'parede',[q.lo,q.hi],'vao fora da parede da sala ('+q.lo.toFixed(2)+'..'+q.hi.toFixed(2)+' de '+q.len+')');});
    for(let i=0;i<spans.length;i++)for(let j=i+1;j<spans.length;j++){const a=spans[i],b=spans[j];if(a.sd!==b.sd)continue;if(Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>-.15)add('PORTA','door'+a.di+a.sd,'door'+b.di+b.sd,[a.lo,b.lo],'duas portas coladas ou sobrepostas na mesma parede');}}
  /* nome da sala */
  A.forEach(s=>{const m=[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2];
    if(inRect(s.a,lb,.05)||inRect(s.b,lb,.05)||inRect(m,lb,.05))add('NOME',s.own,'nome',m,flagged(s.own)?'under':'');});
  dp.prims.forEach(s=>{const m=[(s.a[0]+s.b[0])/2,(s.a[1]+s.b[1])/2];if(inRect(m,lb,.05)||inRect(s.a,lb,.05))add('NOME',s.own,'nome',m,'porta');});
  /* porta x porta */
  const D=dp.prims.filter(p=>p.kind==='folha'||p.kind==='arco');
  for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){if(D[i].own===D[j].own)continue;const p=inter(D[i],D[j]);if(p)add('PORTA',D[i].own,D[j].own,p,'duas portas se cruzam');}
  E.ctx={segs:A.concat(dp.prims,ovl.segs),fills:fills,cols:cols,boxes:items.filter(i=>i.b&&!i.o.under&&!i.o.fl).map(i=>i.b).concat(ovl.boxes.map(q=>q.b))};
  return E;}

/* ---------- nome: melhor posicao ---------- */
function clipLen(s,b){let t0=0,t1=1;const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1];
  const pq=[[-dx,s.a[0]-b[0]],[dx,b[0]+b[2]-s.a[0]],[-dy,s.a[1]-b[1]],[dy,b[1]+b[3]-s.a[1]]];
  for(const [p,q] of pq){if(Math.abs(p)<1e-12){if(q<0)return 0;}else{const t=q/p;if(p<0){if(t>t1)return 0;if(t>t0)t0=t;}else{if(t<t0)return 0;if(t<t1)t1=t;}}}
  return Math.max(0,t1-t0)*Math.hypot(dx,dy);}
function labelScore(ctx,b){let sc=0;ctx.segs.forEach(s=>{sc+=clipLen(s,b);});ctx.fills.forEach(f=>{if(f.rect){const o=Math.max(0,Math.min(f.rect[0]+f.rect[2],b[0]+b[2])-Math.max(f.rect[0],b[0]))*Math.max(0,Math.min(f.rect[1]+f.rect[3],b[1]+b[3])-Math.max(f.rect[1],b[1]));sc+=o*2;}});(ctx.boxes||[]).forEach(q=>{sc+=Math.max(0,Math.min(q[0]+q[2],b[0]+b[2])-Math.max(q[0],b[0]))*Math.max(0,Math.min(q[1]+q[3],b[1]+b[3])-Math.max(q[1],b[1]))*4;});return sc;}
function suggestLabel(r,ctx){const [,,w,h]=r.r,Qf=Q[r.id];if(!Qf)return null;const old=Qf.lp,cb=labelBox(r),cur=labelScore(ctx,cb)+(cb[2]>w-.5?50:0);let best={sc:cur,lp:old,cur:cur};
  for(const nn of [0,1,2])for(const sp of (nn===2?[0,1,2]:[0]))for(let cy=.8;cy<=h-.5;cy+=.1)for(let cx=.5;cx<=w-.5;cx+=.25){const cand=nn?(sp?[cx,cy,nn,sp]:[cx,cy,nn]):[cx,cy];Qf.lp=cand;const b=labelBox(r);
    if(b[2]>w-.5)continue;if(b[1]<.3||b[1]+b[3]>h-.25||b[0]<Math.min(.2,(w-b[2])/2-.01)||b[0]+b[2]>Math.max(w-.2,(w+b[2])/2+.01))continue;
    const sc=labelScore(ctx,b)+Math.hypot(cx-w/2,(cy-h/2)*1.6)*.02+(nn?.05:0);
    if(sc<best.sc-1e-6)best={sc:sc,lp:cand.map(v=>+(+v).toFixed(2)),cur:cur};}
  Qf.lp=old;return best;}

/* ---------- varredura ---------- */
const CATS=['CRUZA','DUPLA','PORTA','PAREDE','PILAR','SOBRE','LARGURA','ABERTURA','NOME'];
const tot={};let rooms=0,flagged=0;const out=[];const SUGG=args.includes('--suggest'),SUGS={};
for(const deck of Object.values(S.DECKS))for(const r of deck.rooms){
  if(r.eq==='stair'||r.t==='stair'||r.eq==='lift')continue;if(r.cab&&!CAB)continue;
  if(only.length&&!only.includes(r.id))continue;
  const E=check(r,deck);if(!E)continue;rooms++;
  if(SUGG){const g=suggestLabel(r,E.ctx);if(g&&g.lp!==Q[r.id].lp&&g.cur>.15){SUGS[r.id]={lp:g.lp,from:+g.cur.toFixed(2),to:+g.sc.toFixed(2)};}if(process.env.NOMELIST&&g&&g.cur>+process.env.NOMELIST)console.log('  residual',r.id.padEnd(9),g.cur.toFixed(2),'m de traco sob o nome ('+r.n+')');continue;}
  const soft=e=>e.cat==='DUPLA'||(e.cat==='PAREDE'&&/quase colado/.test(e.x));
  const keep=E.filter(e=>(NOM||e.cat!=='NOME')&&(ALL||e.x!=='over/under')&&(SOFT||!soft(e)));
  keep.forEach(e=>tot[e.cat]=(tot[e.cat]||0)+1);
  if(process.env.G&&keep.length){flagged++;const g={};keep.forEach(e=>{const k=e.cat+' '+e.a.replace(/#\d+/,m=>m)+' × '+e.b;g[k]=(g[k]||0)+1;});out.push(r.id+' ('+r.r[2]+'x'+r.r[3]+') '+Object.keys(g).map(k=>k+(g[k]>1?'x'+g[k]:'')).join(' | '));}
  else if(keep.length){flagged++;
    out.push(`${r.id} (${r.r[2]}x${r.r[3]}) ${r.n}  [${CATS.map(c=>keep.filter(e=>e.cat===c).length?c+' '+keep.filter(e=>e.cat===c).length:'').filter(Boolean).join(' · ')}]`+
      (only.length||process.env.V?'\n   '+keep.map(e=>`${e.cat} ${e.a} × ${e.b} em (${e.at}) ${e.x}`).join('\n   '):''));}}

/* ---------- portas entre duas salas: o que a sala do outro lado tem na frente da abertura ---------- */
{const ovr=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
  for(const deck of Object.values(S.DECKS))deck.rooms.forEach(r=>(r.d||[]).forEach(x=>{if(x[3]!=='r')return;if(only.length&&!only.includes(r.id))return;
    const [sd,t,k]=x,[rx,ry,w,h]=r.r,dw=DW[k]||1.3,hz=sd==='n'||sd==='s',cx=hz?rx+w*t:(sd==='w'?rx:rx+w),cy=hz?(sd==='n'?ry:ry+h):ry+h*t;
    const nx=sd==='w'?-1:sd==='e'?1:0,ny=sd==='n'?-1:sd==='s'?1:0,px=cx+nx*.6,py=cy+ny*.6;
    const o=deck.rooms.find(q=>q!==r&&px>q.r[0]&&px<q.r[0]+q.r[2]&&py>q.r[1]&&py<q.r[1]+q.r[3]);if(!o||!R[o.id]||o.t==='stair')return;
    let b2;if(sd==='n')b2=[cx-dw/2-o.r[0],o.r[3]-1.4,dw,1.4];else if(sd==='s')b2=[cx-dw/2-o.r[0],0,dw,1.4];else if(sd==='w')b2=[o.r[2]-1.4,cy-dw/2-o.r[1],1.4,dw];else b2=[0,cy-dw/2-o.r[1],1.4,dw];
    const hit=R[o.id].it.filter(i=>i[0]!=='pipe'&&!(i[5]&&i[5].fl)&&!(i[5]&&i[5].under)&&ovr(b2,[i[1],i[2],i[3],i[4]])>.03).map(i=>i[0]+'@'+i[1]+','+i[2]);
    if(hit.length){tot.ABERTURA=(tot.ABERTURA||0)+hit.length;out.push(`${r.id} -> ${o.id}  [ABERTURA ${hit.length}]  porta ${sd} de ${r.id} da pra ${o.id} com item na frente: ${hit.join(' ')}`);flagged++;}}));}
if(SUGG){const k=Object.keys(SUGS);k.forEach(id=>console.log(id.padEnd(9),'nome sobre '+SUGS[id].from+' m de traco -> '+SUGS[id].to+'  lp:'+JSON.stringify(SUGS[id].lp)));console.log('LPJSON '+JSON.stringify(Object.fromEntries(k.map(id=>[id,SUGS[id].lp]))));console.log(k.length+' de '+rooms+' salas com nome sobre traco');process.exit(0);}
console.log(out.join('\n'));
console.log(`\n${rooms} salas · ${flagged} com sobreposicao · ${CATS.map(c=>c+' '+(tot[c]||0)).join(' · ')}`);
process.exit(Object.keys(tot).length?1:0);
