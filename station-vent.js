/* ESTACAO · rede de dutos exploravel (publico). Desenhada a mao, deck por deck, em metros do deck (LQ: coordenadas locais do bloco).
   trunks: trechos em que uma pessoa passa rastejando (k 's' insuflamento, 'x' exaustao). Ramais finos (station-systems) saem deles.
   nodes:  [tipo,x,y,padrao,etiqueta] — H escotilha (hinged|screwed|sealed), D damper (open|closed), F ventilador (run|stop),
           S sensor de pressao diferencial, E ponta tampada, R prumada com escada (padrao = codigo da prumada).
   loud:   trechos de chapa fina / junta flexivel (barulho ao passar).
   Etiquetas: so manutencao, como um registro de plataforma. */
(function(){
const SHAFTS={AC:['module','lqA','lqB','lqC','lqD','lqE'],PX:['cellar','module','weather']};
const SHAFT_NAME={AC:'Accommodation air riser · fixed ladder',PX:'Process exhaust chase · fixed ladder'};
const DECK_NAME={cellar:'Cellar deck',module:'Module deck',weather:'Weather deck',lqA:'LQ Deck A',lqB:'LQ Deck B',lqC:'LQ Deck C',lqD:'LQ Deck D',lqE:'LQ Deck E'};

const D={
 module:{p:'M',trunks:[
   ['s',[[12,16],[24.5,16],[24.5,21.5]]],
   ['s',[[24.5,16],[24.5,5.5],[38.5,5.5],[38.5,16],[43,16]]],
   ['s',[[38.5,16],[38.5,36]]],
   ['s',[[24.5,21.5],[24.5,35],[31,35],[31,36],[38.5,36],[38.5,41.5],[44,41.5]]],
   ['s',[[12,16],[12,29],[24.5,29]]],
   ['s',[[24.5,35],[24.5,41.5],[8,41.5],[8,46]]],
   ['s',[[44,41.5],[50.5,41.5],[50.5,40.5]]],
   ['x',[[50.5,40.5],[56,40.5],[56,31],[65,31],[65,18],[72,18]]],
   ['x',[[72,18],[84,18],[84,32],[99,32]]],
   ['x',[[99,32],[106,32],[106,20],[122,20]]],
   ['x',[[56,40.5],[56,46],[68,46]]],
   ['x',[[72,18],[72,40.5],[84,40.5],[84,32]]],
   ['x',[[122,20],[122,32],[106,32]]],
   ['x',[[84,18],[84,6],[100,6]]]],
  loud:[[[38.5,28],[38.5,34]],[[88,6],[98,6]],[[72,32],[72,39]]],
  nodes:[
   ['H',18,16,'hinged','Air handler inspection door.'],
   ['H',24.5,9,'screwed',''],
   ['H',43,16,'screwed','Panel reseated after night shift. Edge of the ceiling tile chipped.'],
   ['H',38.5,26,'hinged',''],
   ['H',31,36,'screwed','3 of 8 screws missing. Replacements on order.'],
   ['H',44,41.5,'hinged',''],
   ['H',56,35,'screwed',''],
   ['H',72,40.5,'hinged',''],
   ['H',99,32,'hinged','Gasket replaced twice this season.'],
   ['H',122,28,'screwed',''],
   ['H',80,40.5,'screwed','Fresh sealant on the frame. Not on any work order.'],
   ['D',47.5,41.5,'closed','Firewall interlock. Manual release on the actuator.'],
   ['D',24.5,24,'open',''],['D',38.5,11,'open',''],['D',65,24,'open',''],
   ['D',84,25,'open','Linkage bent. Straightened on site.'],['D',106,26,'open',''],
   ['F',60,31,'run','Tripped on vibration 02:14. Reset, no fault found.'],
   ['F',122,25,'run',''],
   ['S',24.5,29,'','Recalibrated 3 times since October.'],['S',38.5,21,'',''],['S',72,25,'',''],['S',92,32,'',''],['S',56,46,'',''],
   ['E',8,46,'',''],['E',68,46,'','Blank flange found loose. Gasket re-seated.'],
   ['E',100,6,'','Capped 2013. Knocking reported 11/09, not reproduced.'],
   ['R',24.5,21.5,'AC',''],['R',50.5,40.5,'PX','Salt crust on rungs 4 to 9. Rinse scheduled.']]},

 cellar:{p:'K',trunks:[
   ['x',[[10,26],[28,26],[28,40.5],[50.5,40.5]]],
   ['x',[[10,26],[10,18],[34,18],[34,26]]],
   ['x',[[34,26],[34,40.5]]],
   ['x',[[50.5,40.5],[68,40.5],[68,44]]],
   ['x',[[68,40.5],[82,40.5],[82,20],[100,20]]],
   ['x',[[100,20],[100,8],[120,8]]],
   ['x',[[120,8],[120,30],[100,30],[100,20]]]],
  loud:[[[28,30],[28,36]],[[100,10],[100,18]]],
  nodes:[
   ['H',14,26,'screwed',''],['H',34,22,'hinged',''],['H',28,37,'screwed','Panel opened and refitted. Nobody signed it.'],
   ['H',44,40.5,'screwed',''],['H',82,30,'hinged','Filter changed 4 times in 30 days. Schedule: monthly.'],
   ['H',110,30,'hinged',''],['H',112,8,'screwed',''],
   ['D',28,32,'open',''],['D',82,36,'closed','Closed by hand. Tag says test, no test recorded.'],['D',100,12,'open',''],
   ['F',42,40.5,'run','Chase extract fan. Interlocked with the gas vent.'],['F',100,25,'run',''],
   ['S',28,26,'',''],['S',82,20,'','Reads flow with both fans stopped. Replaced once.'],['S',120,20,'',''],
   ['E',68,44,'','Condensate drain blocked. Salt in the tray.'],
   ['R',50.5,40.5,'PX','']]},

 weather:{p:'W',trunks:[['x',[[50.5,40.5],[50.5,45]]]],loud:[],
  nodes:[['H',50.5,45,'screwed','Stack access. Bolts corroded, one sheared.'],['R',50.5,40.5,'PX','']]},

 lqE:{p:'E',trunks:[
   ['s',[[8,4.5],[22.5,4.5],[22.5,9.5]]],
   ['s',[[8,4.5],[4,4.5],[4,15],[14,15],[14,10.5],[22.5,10.5],[22.5,9.5]]],
   ['s',[[4,4.5],[4,2]]]],
  loud:[[[4,8],[4,13]]],
  nodes:[
   ['H',12,4.5,'hinged','Unit inspection door.'],['H',4,15,'screwed',''],['H',14,15,'screwed',''],
   ['H',4,2,'screwed','Roof louvre. Opens to the open deck.'],
   ['D',22.5,6.5,'open',''],['S',18,4.5,'',''],
   ['R',22.5,9.5,'AC','']]},

 lqD:{p:'D',trunks:[
   ['s',[[22.5,9.5],[22.5,2.5],[4,2.5],[4,10]]],
   ['s',[[22.5,9.5],[22.5,25.5],[6,25.5]]],
   ['s',[[4,10],[4,18],[14,18],[14,25.5]]],
   ['s',[[22.5,2.5],[30,2.5]]]],
  loud:[[[8,25.5],[12,25.5]]],
  nodes:[
   ['H',4,2.5,'screwed',''],['H',14,18,'screwed','Keyed panel. Key not on the ring.'],['H',22.5,16,'hinged',''],['H',6,25.5,'screwed',''],
   ['D',22.5,22,'open',''],['S',14,2.5,'',''],['E',30,2.5,'',''],
   ['R',22.5,9.5,'AC','']]},

 lqC:{p:'C',trunks:[
   ['s',[[22.5,9.5],[14,9.5],[14,20],[3,20]]],
   ['s',[[3,3.5],[3,24]]],
   ['s',[[22.5,9.5],[22.5,3.5],[3,3.5]]],
   ['s',[[22.5,9.5],[31.5,9.5],[31.5,2]]],
   ['s',[[31.5,9.5],[31.5,26]]]],
  loud:[[[3,6],[3,12]],[[31.5,14],[31.5,18]]],
  nodes:[
   ['H',3,12,'screwed','Grille over cabin 4 refitted. Cause not recorded.'],['H',14,18,'hinged',''],['H',31.5,22,'screwed',''],['H',22.5,6,'hinged',''],
   ['D',14,3.5,'open',''],['S',3,20,'',''],['S',27,9.5,'',''],['E',31.5,26,'',''],['E',3,24,'',''],
   ['R',22.5,9.5,'AC','']]},

 lqB:{p:'B',trunks:[
   ['s',[[22.5,9.5],[22.5,13.5],[13,13.5],[13,17],[4,17],[4,7]]],
   ['s',[[13,13.5],[13,9.5]]],
   ['s',[[22.5,9.5],[22.5,22],[32,22]]],
   ['s',[[32,22],[32,4]]]],
  loud:[[[4,9],[4,14]]],
  nodes:[
   ['H',13,9.5,'screwed','Dust undisturbed except around this panel.'],['H',4,17,'sealed','Taped over when the deck was closed.'],
   ['H',32,14,'screwed',''],
   ['D',22.5,14,'closed','Closed by work order when the deck was sealed.'],
   ['S',32,22,'','Intermittent flow in an isolated branch.'],['E',32,4,'',''],['E',4,7,'',''],
   ['R',22.5,9.5,'AC','']]},

 lqA:{p:'A',trunks:[
   ['s',[[22.5,9.5],[22.5,2.5],[6,2.5],[6,10]]],
   ['s',[[22.5,9.5],[17,9.5],[17,18],[3,18]]],
   ['s',[[6,10],[6,18]]],
   ['s',[[22.5,9.5],[22.5,25.5],[28,25.5]]]],
  loud:[[[8,18],[12,18]]],
  nodes:[
   ['H',6,2.5,'hinged',''],['H',3,18,'screwed','Range hood. Grease on the inside of the panel.'],['H',17,16,'screwed',''],['H',28,25.5,'hinged',''],
   ['D',22.5,21,'open',''],['F',9,18,'run','Kitchen extract. Runs at night with the kitchen closed.'],
   ['S',17,9.5,'',''],
   ['R',22.5,9.5,'AC','']]}
};

/* ---------- indice ---------- */
const NODES={},TYPE={H:'H',D:'D',F:'F',S:'DP',E:'END',R:''};
Object.keys(D).forEach(deck=>{const d=D[deck],n={};
  d.list=d.nodes.map(q=>{const [t,x,y,def,tag]=q;let id;if(t==='R')id=def+'-'+d.p;else{n[t]=(n[t]||0)+1;id=TYPE[t]+'-'+d.p+n[t];}
    const o={id,t,x,y,def,tag:tag||'',deck,shaft:t==='R'?def:null};NODES[id]=o;return o;});});

const stateOf=(node,states)=>{const s=states&&states[node.id];
  if(node.t==='D')return s==='open'||s==='closed'?s:node.def;
  if(node.t==='F')return s==='run'||s==='stop'?s:node.def;
  if(node.t==='H')return s==='sealed'?'sealed':node.def;
  return node.def;};
const blocks=(node,states)=>(node.t==='D'&&stateOf(node,states)==='closed')||(node.t==='F'&&stateOf(node,states)==='run');
const OPEN_MIN={hinged:.5,screwed:2};
const SPEED=8; /* metros por minuto rastejando */
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const onSeg=(a,b,p,tol)=>{const L=dist(a,b);if(!L)return false;const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(L*L);if(t<-.001||t>1.001)return false;return dist(p,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])<(tol||.05);};
const loudAt=(deck,a,b)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return D[deck].loud.some(([p,q])=>onSeg(p,q,m));};

/* ---------- grafo: vertices dos troncos, nos e prumadas; cruzamento sem vertice nao conecta ---------- */
function graph(){
  const V={},E=[];const key=(deck,p)=>deck+'|'+p[0].toFixed(2)+','+p[1].toFixed(2);
  const vert=(deck,p)=>{const k=key(deck,p);if(!V[k])V[k]={k,deck,p,nodes:[],adj:[]};return V[k];};
  Object.keys(D).forEach(deck=>{const d=D[deck];
    const pts=[];d.trunks.forEach(([,pl])=>pl.forEach(p=>pts.push(p)));d.list.forEach(n=>pts.push([n.x,n.y]));
    d.trunks.forEach(([kind,pl],ti)=>{for(let i=0;i<pl.length-1;i++){const a=pl[i],b=pl[i+1];
      const on=pts.filter(p=>onSeg(a,b,p)).map(p=>({p,t:dist(a,p)})).sort((x,y)=>x.t-y.t).filter((q,j,arr)=>!j||q.t-arr[j-1].t>.05);
      for(let j=0;j<on.length-1;j++){const A=vert(deck,on[j].p),B=vert(deck,on[j+1].p),len=dist(A.p,B.p),e={a:A.k,b:B.k,deck,len,loud:loudAt(deck,A.p,B.p),kind,ti};
        E.push(e);A.adj.push([B.k,e]);B.adj.push([A.k,e]);}}});
    d.list.forEach(n=>vert(deck,[n.x,n.y]).nodes.push(n));});
  Object.keys(SHAFTS).forEach(code=>{const seq=SHAFTS[code];for(let i=0;i<seq.length-1;i++){const na=NODES[code+'-'+D[seq[i]].p],nb=NODES[code+'-'+D[seq[i+1]].p];if(!na||!nb)continue;
    const A=vert(na.deck,[na.x,na.y]),B=vert(nb.deck,[nb.x,nb.y]),e={a:A.k,b:B.k,deck:null,len:4,ladder:true};E.push(e);A.adj.push([B.k,e]);B.adj.push([A.k,e]);}});
  return {V,E,key};
}
let G=null;const getG=()=>G||(G=graph());

/* ---------- rota entre duas saidas (escotilha ou prumada) ---------- */
function search(from,to,states,ignore){
  const g=getG(),a=NODES[from],b=NODES[to];if(!a||!b)return null;
  const s=g.key(a.deck,[a.x,a.y]),t=g.key(b.deck,[b.x,b.y]);
  const dd={[s]:0},prev={},done={};
  for(;;){let u=null;for(const k in dd)if(!done[k]&&(u===null||dd[k]<dd[u]))u=k;if(u===null)break;done[u]=1;if(u===t)break;
    if(!ignore&&u!==s&&g.V[u].nodes.some(n=>blocks(n,states)))continue;
    g.V[u].adj.forEach(([v,e])=>{const w=dd[u]+(e.ladder?SPEED:e.len);if(dd[v]===undefined||w<dd[v]){dd[v]=w;prev[v]=[u,e];}});}
  if(dd[t]===undefined||(t!==s&&!prev[t]))return null;
  const path=[t],edges=[];let c=t;while(c!==s){const [p,e]=prev[c];edges.unshift(e);path.unshift(p);c=p;}
  return {path:path.map(k=>g.V[k]),edges};
}
function route(from,to,states){
  const a=NODES[from],b=NODES[to];if(!a||!b||from===to)return null;
  const bad=[a,b].filter(n=>n.t==='H'&&stateOf(n,states)==='sealed');
  const r=search(from,to,states,false),r2=r||search(from,to,states,true);
  if(!r2)return {ok:false,from,to,blockers:[],segs:{}};
  const len=r2.edges.filter(e=>!e.ladder).reduce((s,e)=>s+e.len,0),ladders=r2.edges.filter(e=>e.ladder).length,loud=r2.edges.filter(e=>e.loud).length;
  const open=[a,b].reduce((s,n)=>s+(n.t==='H'?OPEN_MIN[stateOf(n,states)]||0:0),0);
  const minutes=Math.max(1,Math.round(len/SPEED+ladders+open));
  /* pedacos do caminho por deck, pra desenhar */
  const segs={};r2.edges.forEach((e,i)=>{if(e.ladder)return;const A=r2.path[i].p,B=r2.path[i+1].p,list=segs[e.deck]=segs[e.deck]||[],last=list[list.length-1];
    if(last&&dist(last[last.length-1],A)<.05)last.push(B);else list.push([A,B]);});
  const blockers=[];if(!r)r2.path.forEach((v,i)=>{if(i&&i<r2.path.length-1)v.nodes.forEach(n=>{if(blocks(n,states))blockers.push(n);});});
  bad.forEach(n=>blockers.push(n));
  return {ok:!!r&&!bad.length,from,to,len:Math.round(len),ladders,loud,minutes,segs,blockers,decks:[...new Set(r2.path.map(v=>v.deck))]};
}

/* ---------- texto de cada elemento (o que o jogador le) ---------- */
function describe(id,states){
  const n=NODES[id];if(!n)return null;const s=stateOf(n,states);
  const o={id,kind:n.t,deck:n.deck,lines:[],tag:n.tag,state:s};
  if(n.t==='H'){o.title='ACCESS HATCH '+id;o.lines=['600 × 600 · '+(s==='hinged'?'HINGED. Opens by hand, about 30 s.':s==='screwed'?'SCREWED PANEL. Needs a tool, about 2 min.':'SEALED. Does not open from either side.')];}
  else if(n.t==='D'){o.title='FIRE DAMPER '+id;o.lines=[s==='closed'?'CLOSED. The blade fills the duct.':'OPEN.','Manual release on the actuator.'];}
  else if(n.t==='F'){o.title='INLINE FAN '+id;o.lines=[s==='run'?'RUNNING. Do not enter this section.':'STOPPED.','Isolator on the panel in the room below.'];}
  else if(n.t==='S'){o.title='PRESSURE SENSOR '+id;o.lines=['Records airflow disturbances inside the duct.'];}
  else if(n.t==='E'){o.title='CAPPED END '+id;o.lines=['Blank flange. No exit.'];}
  else{const seq=SHAFTS[n.shaft],i=seq.indexOf(n.deck);o.title='RISER '+n.shaft;o.lines=[SHAFT_NAME[n.shaft]];
    o.up=i<seq.length-1?{deck:seq[i+1],id:n.shaft+'-'+D[seq[i+1]].p,name:DECK_NAME[seq[i+1]]}:null;
    o.down=i>0?{deck:seq[i-1],id:n.shaft+'-'+D[seq[i-1]].p,name:DECK_NAME[seq[i-1]]}:null;}
  return o;
}
function section(deck,ti){
  const t=D[deck]&&D[deck].trunks[ti];if(!t)return null;const pl=t[1];let len=0,loud=false;
  for(let i=0;i<pl.length-1;i++){len+=dist(pl[i],pl[i+1]);if(D[deck].loud.some(([p,q])=>onSeg(pl[i],pl[i+1],p)&&onSeg(pl[i],pl[i+1],q)))loud=true;}
  return {title:'DUCT 800 × 600 · '+(t[0]==='x'?'EXHAUST':'SUPPLY'),lines:['Wide enough for one person, on all fours.',Math.round(len)+' m · about '+Math.max(1,Math.round(len/SPEED))+' min']
    .concat(loud?['Thin sheet and a flexible joint on this run: it carries sound.']:[]),pts:pl};
}

window.StationVent={DECKS:D,NODES,SHAFTS,DECK_NAME,deck:id=>D[id]||null,stateOf,route,describe,section,graph:getG,SPEED};
})();
