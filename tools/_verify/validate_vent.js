/* Valida a rede de dutos exploravel (station-vent.js) contra a planta: node tools/_verify/validate_vent.js */
global.window=global;
require('../../station-data.js');require('../../station-vent.js');
const S=window.STATION,V=window.StationVent;
let err=0,warn=0;const E=m=>{err++;console.log('ERRO  '+m);},W=m=>{warn++;console.log('aviso '+m);};
const inR=(r,x,y,t)=>x>=r[0]-t&&x<=r[0]+r[2]+t&&y>=r[1]-t&&y<=r[1]+r[3]+t;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const onSeg=(a,b,p)=>{const L=dist(a,b);const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(L*L);return t>=-.001&&t<=1.001&&dist(p,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])<.05;};
Object.keys(V.DECKS).forEach(id=>{
  const D=S.DECKS[id],d=V.DECKS[id];if(!D){E('deck inexistente '+id);return;}
  const inside=(x,y)=>D.rooms.some(r=>inR(r.r,x,y,.05))||D.corr.some(c=>inR(c.r,x,y,.05))||(D.blocks||[]).some(b=>inR(b.r,x,y,.05));
  d.trunks.forEach(([k,pl],i)=>{if(k!=='s'&&k!=='x')E(id+' tronco '+i+' tipo '+k);
    for(let j=0;j<pl.length-1;j++){const a=pl[j],b=pl[j+1];if(Math.abs(a[0]-b[0])>.01&&Math.abs(a[1]-b[1])>.01)E(id+' tronco '+i+' trecho torto '+a+' > '+b);
      const n=Math.ceil(dist(a,b)/.5);for(let t=0;t<=n;t++){const x=a[0]+(b[0]-a[0])*t/n,y=a[1]+(b[1]-a[1])*t/n;if(!inside(x,y)){E(id+' tronco '+i+' passa fora de sala/corredor em '+x.toFixed(1)+','+y.toFixed(1));t=n+1;}}}});
  d.list.forEach(nd=>{if(!d.trunks.some(([,pl])=>pl.some((p,j)=>j<pl.length-1&&onSeg(p,pl[j+1],[nd.x,nd.y]))))E(id+' '+nd.id+' fora dos troncos ('+nd.x+','+nd.y+')');});
  d.loud.forEach(([p,q])=>{if(!d.trunks.some(([,pl])=>pl.some((a,j)=>j<pl.length-1&&onSeg(a,pl[j+1],p)&&onSeg(a,pl[j+1],q))))E(id+' trecho barulhento fora de um tronco '+p+' '+q);});
  /* nao passar por cima do moonpool nem do poco dos risers */
  D.rooms.filter(r=>r.eq==='moonpool'||r.eq==='shaft').forEach(r=>d.trunks.forEach(([,pl])=>pl.forEach((p,j)=>{if(j>=pl.length-1)return;const a=p,b=pl[j+1],n=Math.ceil(dist(a,b)/.5);for(let t=0;t<=n;t++){const x=a[0]+(b[0]-a[0])*t/n,y=a[1]+(b[1]-a[1])*t/n;if(inR(r.r,x,y,-.2)){E(id+' duto por cima de '+r.n);t=n+1;}}})));
});
/* conectividade: com tudo aberto, toda escotilha de um deck alcanca alguma outra saida */
const all={};Object.values(V.NODES).forEach(n=>{if(n.t==='D')all[n.id]='open';if(n.t==='F')all[n.id]='stop';});
const exits=Object.values(V.NODES).filter(n=>n.t==='H');
exits.forEach(a=>{const n=exits.filter(b=>b.id!==a.id&&(V.route(a.id,b.id,all)||{}).ok||(b.id!==a.id&&V.route(a.id,b.id,all)&&V.route(a.id,b.id,all).blockers.every(x=>x.t==='H'))).length;
  if(!n)E('escotilha isolada '+a.id);});
console.log('escotilhas',exits.length,'· nos',Object.keys(V.NODES).length);
/* quantas saidas cada escotilha alcanca no estado padrao (mostra os trancos da ficção) */
const reach=a=>exits.filter(b=>b.id!==a.id&&(V.route(a.id,b.id,{})||{}).ok).length;
console.log(exits.map(a=>a.id+':'+reach(a)).join('  '));
/* exemplos de rota */
const ex=[['H-M1','H-M10'],['H-M1','H-E4'],['H-K1','H-W1'],['H-M4','H-A1']];
ex.forEach(([a,b])=>{const r=V.route(a,b,{});console.log(a,'>',b,r?(r.ok?r.len+' m, '+r.ladders+' escada(s), '+r.minutes+' min, '+r.loud+' barulhento(s)':'sem rota: '+r.blockers.map(n=>n.id).join(',')):'null');
  const o=V.route(a,b,all);console.log('   tudo aberto:',o?(o.ok?o.len+' m, '+o.minutes+' min':'sem rota: '+o.blockers.map(n=>n.id).join(',')):'null');});
console.log('\n'+err+' erros, '+warn+' avisos');process.exit(err?1:0);
