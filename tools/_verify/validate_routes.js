/* Rotas de fuga nao podem atravessar parede: cada passagem entre salas (ou sala e corredor) tem que cair numa porta, porta corta-fogo ou escada.
   node tools/_verify/validate_routes.js */
global.window=global;const fs=require('fs'),path=require('path');(0,eval)(fs.readFileSync(path.join(__dirname,'..','..','station-data.js'),'utf8'));
const DW={door:1.3,cdoor:1.0,double:2.4,open:2.6,wide:5,gate:1.8,weld:1.4,hatch:1.0};
let bad=0,n=0;
for(const d of Object.values(STATION.DECKS)){
  const inside=(r,x,y)=>x>r.r[0]+.05&&x<r.r[0]+r.r[2]-.05&&y>r.r[1]+.05&&y<r.r[1]+r.r[3]-.05;
  const doorAt=(x,y)=>d.rooms.some(r=>(r.d||[]).some(([sd,t,k])=>{const [rx,ry,w,h]=r.r,dw=(DW[k]||1.3)/2+.35,hz=sd==='n'||sd==='s',cx=hz?rx+w*t:(sd==='w'?rx:rx+w),cy=hz?(sd==='n'?ry:ry+h):ry+h*t;return Math.abs(x-cx)<=(hz?dw:.6)&&Math.abs(y-cy)<=(hz?.6:dw);}))
    ||(d.fireDoors||[]).some(f=>Math.abs(x-f.x)<.8&&Math.abs(y-f.y)<1.3)||(d.stairs||[]).some(s=>Math.abs(x-s.x)<s.w/2+.6&&Math.abs(y-s.y)<s.h/2+.6);
  d.esc.forEach((e,ei)=>{let prev=null;for(let i=1;i<e.pts.length;i++){const a=e.pts[i-1],b=e.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),N=Math.max(1,Math.ceil(L/.2));
    for(let k=0;k<=N;k++){const x=a[0]+(b[0]-a[0])*k/N,y=a[1]+(b[1]-a[1])*k/N;const rm=d.rooms.find(r=>r.lv!=='lo'&&inside(r,x,y)); /* o nivel baixo (+46) fica por baixo das passarelas */const id=rm?rm.id:'-';n++;
      if(prev&&prev.id!==id&&!doorAt(x,y)&&!doorAt(prev.x,prev.y)){bad++;console.log(d.id,'rota',e.k+ei,'cruza parede entre',prev.id,'e',id,'em',x.toFixed(1),y.toFixed(1));}
      prev={id,x,y};}}});}
console.log('amostras',n,'travessias de parede sem porta',bad);process.exit(bad?1:0);
