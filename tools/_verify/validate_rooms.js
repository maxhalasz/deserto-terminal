/* Confere os interiores de station-eq-rooms.js: item dentro da sala, fora do giro das portas, sem sobrepor outro
   item nem pilar, e fora da faixa do nome (na escala do terminal, ~7 px/m).  node tools/_verify/validate_rooms.js [id ...] */
const fs=require('fs'),path=require('path');
global.window=global;
const root=path.join(__dirname,'..','..');
['station-data.js','station-eq.js','station-eq-rooms.js','station-eq-yard.js'].forEach(f=>(0,eval)(fs.readFileSync(path.join(root,f),'utf8')));
const S=window.STATION,R=window.STATION_ROOMS,SYM=window.STATION_SYM,Q=window.STATION_EQ_ROOM;
const only=process.argv.slice(2);
const PXM=7.1,DW={door:1.3,cdoor:1.0,double:2.4,open:2.6,wide:5,gate:1.8,weld:1.4,hatch:1.0};
const ov=(a,b)=>Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
/* mesma conta do label() do renderer */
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
function doorBoxes(r){
  const [,,w,h]=r.r;return (r.d||[]).filter(d=>d[2]!=='weld').map(([sd,t,k])=>{const dw=(DW[k]||1.3)+.1,dep=k==='open'||k==='wide'?1.2:k==='double'?(DW[k]/2)+.2:(DW[k]||1.3)+.15,hz=sd==='n'||sd==='s',c=hz?w*t:h*t;
    const b=hz?[c-dw/2,sd==='n'?0:h-dep,dw,dep]:[sd==='w'?0:w-dep,c-dw/2,dep,dw];b.side=sd;return b;});}
function columns(r){const [,,w,h]=r.r;const NOCOL={moonpool:1,xmas:1,wellheads:1,tower:1,shaft:1,heli:1,heliB:1,hatch:1,jetty:1};
  if(r.t==='ext'||r.shape==='round'||NOCOL[r.eq]||r.t==='stair'||w<14||h<10)return [];const nx=Math.max(1,Math.round(w/9)),ny=Math.max(1,Math.round(h/9)),o=[];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)o.push([(i+.5)*w/nx-.35,(j+.5)*h/ny-.35,.7,.7]);return o;}
let errs=0,rooms=0,missing=[];
const SUGS={};const SUG=only.includes('--suggest');if(SUG)only.splice(only.indexOf('--suggest'),1);
/* procura o ponto mais perto do centro em que o nome nao cobre nada */
function suggest(r,items,cols,doors){const [,,w,h]=r.r,b0=labelBox(r);const Qf=Q[r.id],old=Qf.lp;let best=null;
  for(const nn of [0,1,2])for(let cy=.8;cy<=h-.5;cy+=.1)for(let cx=.5;cx<=w-.5;cx+=.25){Qf.lp=[cx,cy,nn];const b=labelBox(r);
    if(b[2]>w+1.6)continue;
    if(b[1]<.3||b[1]+b[3]>h-.25||b[0]<Math.min(.2,(w-b[2])/2-.01)||b[0]+b[2]>Math.max(w-.2,(w+b[2])/2+.01))continue;
    let o=0;items.forEach(i=>{if(!i.o.under&&!i.o.fl)o+=ov(i.b,b);});cols.forEach(c=>o+=ov(c,b)*3);doors.forEach(d=>o+=ov(d,b)*.15);
    const sc=o*100+Math.hypot(cx-w/2,(cy-h/2)*1.6)+(nn?.2:0);if(!best||sc<best.sc)best={sc:sc,o:o,lp:nn?[+cx.toFixed(2),+cy.toFixed(2),nn]:[+cx.toFixed(2),+cy.toFixed(2)]};}
  Qf.lp=old;return best;}
const out=[];
for(const deck of Object.values(S.DECKS))for(const r of deck.rooms){
  if(r.eq==='stair'||r.t==='stair'||r.eq==='lift'||r.cab)continue;
  const def=R[r.id];if(!def){missing.push(r.id);continue;}
  if(only.length&&!only.includes(r.id))continue;
  rooms++;
  const [,,w,h]=r.r,E=[],lb=labelBox(r),doors=doorBoxes(r),cols=columns(r);
  const items=def.it.map((i,k)=>i[0]==='pipe'?null:{k:k,s:i[0],b:[i[1],i[2],i[3],i[4]],o:i[5]||{}}).filter(Boolean);
  def.it.forEach(i=>{if(i[0]!=='pipe'&&!SYM[i[0]])E.push('simbolo desconhecido '+i[0]);
    if(i[0]==='pipe')for(let q=0;q<i[1].length;q+=2){const x=i[1][q],y=i[1][q+1];if(x<.2||y<.2||x>w-.2||y>h-.2)E.push(`tubo fora (${x},${y})`);}});
  const round=r.shape==='round';
  const tag=i=>`${i.s}@${i.b[0]},${i.b[1]}`;
  items.forEach(i=>{const b=i.b;
    if(round){const c=w/2;[[b[0],b[1]],[b[0]+b[2],b[1]],[b[0],b[1]+b[3]],[b[0]+b[2],b[1]+b[3]]].forEach(p=>{if(Math.hypot(p[0]-c,p[1]-c)>c-.15)E.push(tag(i)+' fora do circulo');});}
    else if(b[0]<.25||b[1]<.25||b[0]+b[2]>w-.25||b[1]+b[3]>h-.25)E.push(tag(i)+' encosta/sai da parede');
    if(i.o.fl)return;
    doors.forEach(d=>{if(ov(b,d)>.06)E.push(`${tag(i)} na porta ${d.side}`);});
    if(!i.o.under&&ov(b,lb)>.12)E.push(`${tag(i)} sob o nome [${lb.map(v=>v.toFixed(1))}]`);
    cols.forEach(c=>{if(!i.o.over&&!i.o.under&&ov(b,c)>.08)E.push(`${tag(i)} no pilar ${(c[0]+.35).toFixed(1)},${(c[1]+.35).toFixed(1)}`);});});
  for(let a=0;a<items.length;a++)for(let b=a+1;b<items.length;b++){const p=items[a],q=items[b];if(p.o.over||q.o.over||p.o.fl||q.o.fl)continue;if(p.s==='crane'||q.s==='crane')continue;
    if(ov(p.b,q.b)>.08)E.push(`${tag(p)} sobre ${tag(q)}`);}
  if(!round&&(lb[0]<-.8||lb[1]<0||lb[0]+lb[2]>w+.8||lb[1]+lb[3]>h+.05))E.push('nome sai da sala ['+lb.map(v=>v.toFixed(1))+']');
  if(SUG&&E.some(e=>/nome/.test(e))){const g=suggest(r,items,cols,doors);if(g&&g.o<=.3)SUGS[r.id]=g.lp;if(g)E.push('SUGESTAO lp:['+g.lp+'] (cobre '+g.o.toFixed(2)+' m2)');}
  if(E.length){errs+=E.length;out.push(`${r.id} (${w}x${h}) ${r.n}\n   `+E.join('\n   '));}
}
console.log(out.join('\n'));
console.log(`\n${rooms} salas conferidas · ${errs} problema(s) · sem desenho proprio: ${missing.join(' ')||'nenhuma'}`);
if(SUG)console.log('LPJSON '+JSON.stringify(SUGS));
process.exit(errs?1:0);
