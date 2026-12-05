// Motor experto: genera, calibra y analiza WODs con reglas de programación CrossFit
const LEVELS=['Escalado','Intermedio','Rx'],LF=[0.6,0.8,1],LFAC=[1.25,1,0.9],MUL=[0.7,1,1.2],HT=[[40,35],[50,40],[60,50]];
const KINDS={amrap:'AMRAP',emom:'EMOM',time:'Por tiempo',chipper:'Chipper',int:'Intervalos'};
const NAMES={bb:'Barra y discos',db:'Mancuernas',kb:'Kettlebells',wb:'Balón (wall ball)',sb:'Saco de arena',box:'Cajón',bar:'Barra de dominadas',rings:'Anillas',rope:'Comba',row:'Remo',bike:'Bici',ski:'SkiErg',ab:'Rueda abdominal'};
const INV0={bb:{on:false,max:60},db:{on:false,l:'10,15,20'},kb:{on:false,l:'12,16,24'},wb:{on:false,l:'6,9'},sb:{on:false,l:'20,30'},box:{on:false,l:'50,60'},bar:{on:false},rings:{on:false},rope:{on:false},row:{on:false},bike:{on:false},ski:{on:false},ab:{on:false}};
const MV=Object.fromEntries(MOVES.map(m=>[m.name,m]));
const GRIP=new Set(['Dominadas','Chest to bar','Muscle-ups','Toes to bar','Rodillas al pecho colgado','Peso muerto','KB swings','Farmer carry','Sandbag carry','Power clean','Hang power snatch','DB snatch','Remo australiano','Sumo deadlift high pull','Burpee pull-ups']);
const PACE={'Dominadas':3.5,'Chest to bar':4,'Muscle-ups':9,'Toes to bar':3.5,'Handstand push-ups':5,'Wall walks':14,'Pistols asistidas':4,'Burpees':4.5,'Burpee pull-ups':6,'Burpee box jump over':6,'Thrusters':3.5,'Devil press':6,'Power clean':4,'Hang power snatch':4.5,'Overhead squat':5,'Peso muerto':3.2,'Front squat':3.5,'Back squat':3.5,'Push press':3.2,'Sentadilla búlgara':3.5,'Box jumps':2.8,'Wall balls':3,'Comba (simples)':.6,'Dobles de comba':1.3,'Correr':.33,'Farmer carry':.9,'Sandbag carry':.9,'KB swings':2,'Sit-ups':2,'Russian twists':1.2,'Mountain climbers':1,'Jumping jacks':.9};
const REF={db:[22.5,15],kb:[24,16]};
const rnd=n=>Math.floor(Math.random()*n),shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const nf=n=>String(n).replace('.',','),rr=x=>x<20?Math.max(3,Math.round(x)):Math.round(x/5)*5;
const nums=l=>String(l||'').split(/[,;\s]+/).map(Number).filter(x=>x>0);
const near=(ls,t)=>ls.reduce((p,c)=>Math.abs(c-t)<Math.abs(p-t)?c:p,ls[0]);
const avail=(inv,e)=>{const v=inv[e];return !!v&&v.on&&(e==='bb'?v.max>0:('l' in v)?nums(v.l).length>0:true);};
const impl=(m,inv)=>m.eq.length?m.eq.find(e=>avail(inv,e)):'bw';
const ok=(m,inv,lv)=>m.lvl<=lv&&!!impl(m,inv);
const md=m=>m.group==='cardio'?'M':(LOAD[m.name]&&LOAD[m.name][0]!=='h')||m.group==='acarreo'?'W':'G';
const pace=m=>PACE[m.name]??(m.unit==='cal'?3.3:m.unit==='m'?.33:m.group==='cardio'?1:2.8);
function loadOf(m,inv,lv,sex){
  const L=LOAD[m.name]; if(!L)return{t:'',kg:0,h:0}; let [t,a,b,x='']=L;
  if(t==='h'){const hs=nums(inv.box.l),tg=HT[lv][sex];return{t:(hs.length?near(hs,tg):tg)+' cm',kg:0,h:0};}
  const im=impl(m,inv); let ref=sex?b:a,ty=t;
  if(im!==t&&REF[im]){ty=im;ref=REF[im][sex];}
  const tg=ref*LF[lv]; let kg;
  if(ty==='bb')kg=Math.min(Math.max(Math.round(tg/2.5)*2.5,15),inv.bb.max||tg);
  else{const ls=nums(inv[ty].l);kg=near(ls,tg);}
  return{t:nf(kg)+' kg'+x,kg,h:kg/ref};
}
const mkItem=(m,r,inv,lv,sex)=>{const L=loadOf(m,inv,lv,sex);return{n:m.name,r,u:m.unit,l:L.t,kg:L.kg,h:L.h,g:m.group,md:md(m)};};
const secs=(i,lv)=>i.r*pace(MV[i.n])*LFAC[lv],pass=(it,lv)=>it.reduce((a,i)=>a+secs(i,lv)+6,0);
const maxR=i=>{const p=pace(MV[i.n]);return i.u==='m'?800:i.u==='cal'?60:p>=8?15:p>=4?40:i.kg>0?75:120;};
function calib(it,tg,lv){for(let k=0;k<3;k++){const s=tg/pass(it,lv);it.forEach(i=>i.r=rr(Math.min(Math.max(i.r*s,3),i.r*4,maxR(i))));}}
function pick(n,pool,recent){
  const out=[],used=new Set();let left=shuffle(pool).sort((a,b)=>recent.includes(a.name)-recent.includes(b.name));
  while(out.length<n&&left.length){
    const last=out.length?out[out.length-1].group:null;
    const c=left.find(m=>m.group!==last&&!used.has(m.group))||left.find(m=>m.group!==last)||left[0];
    out.push(c);used.add(c.group);left=left.filter(m=>m!==c);
    if(!left.length&&out.length<n)left=shuffle(pool.filter(m=>m!==out[out.length-1]));
  }
  return out;
}
const warmup=gs=>['3 min de cardio suave (remo, comba o trote)',...[...new Set(gs)].filter(x=>WARM[x]).map(x=>WARM[x]),'1 ronda del WOD al 50 % de ritmo'];
const defReps=(w,m)=>rr(m.base*MUL[w.lv]*(w.kind==='chipper'?1.5:w.kind==='emom'?.5:.6));
const sumPace=(it,lv)=>it.reduce((a,i)=>a+pace(MV[i.n])*LFAC[lv],0);
function draft(kind,mn,lv,sex,inv,pool,recent){
  const mk=(mv,f)=>mv.map(m=>mkItem(m,rr(m.base*MUL[lv]*f),inv,lv,sex)),R=[4,5,6][lv];
  const w={id:Date.now().toString(36)+rnd(999),at:Date.now(),kind,lv,sex,title:KINDS[kind],minutes:mn,fav:false,done:false,res:{}};
  let v=kind==='time'?(rnd(2)?'rft':'ladder'):kind;
  if(v==='chipper'){const it=mk(pick(Math.min(Math.max(Math.round(mn/5),4),9),pool,recent),1.5);calib(it,.92*mn*60,lv);w.sub=`Time cap ${mn} min. Cada movimiento de una vez, en orden.`;w.blocks=[{h:'',items:it}];}
  else if(v==='amrap'){const nb=mn>=55?3:mn>=40?2:1,per=Math.round(mn/nb);let prev=[];w.blocks=[];w.per=per;
    w.sub=nb>1?`${nb} bloques de ${per} min con 2 min de descanso.`:`Tantas rondas como puedas en ${per} min.`;
    for(let b=0;b<nb;b++){const n=per<=15?4:5,r=pool.filter(m=>!prev.includes(m)),mv=pick(Math.min(n,pool.length),r.length>=n?r:pool,recent);prev=mv;const it=mk(mv,.6);calib(it,per*60/R,lv);w.blocks.push({h:nb>1?`Bloque ${b+1}: AMRAP ${per} min`:'',items:it});}}
  else if(v==='emom'){const st=[4,3,5,2].reduce((a,c)=>mn%c<mn%a?c:a,4),it=mk(pick(Math.min(st,pool.length),pool,recent),.5);
    it.forEach(i=>i.r=rr(Math.max(3,42/(pace(MV[i.n])*LFAC[lv]))));w.sub=`${mn} min. Haces la estación al empezar el minuto y descansas lo que sobre. ${Math.floor(mn/it.length)} rondas.`;w.blocks=[{h:'',items:it,lab:true}];}
  else if(v==='int'){const nb=Math.min(Math.max(Math.round(mn/8),3),6),rest=1,work=Math.floor(mn/nb)-rest,it=mk(pick(Math.min(3,pool.length),pool,recent),.6);
    calib(it,work*60/R,lv);w.iv={nb,work,rest};w.minutes=nb*(work+rest);w.sub=`${nb} bloques de ${work} min de trabajo (AMRAP) con ${rest} min de descanso. Apunta las rondas de cada bloque.`;w.blocks=[{h:'',items:it}];}
  else if(v==='rft'){const rd=Math.max(3,Math.round(mn/6)),it=mk(pick(Math.min(4,pool.length),pool,recent),.7);calib(it,.9*mn*60/rd,lv);w.rounds=rd;w.sub=`${rd} rondas por tiempo. Time cap ${mn} min.`;w.blocks=[{h:'',items:it}];}
  else{const p=pool.filter(m=>m.unit!=='m'),it=mk(pick(Math.min(mn<=20?2:3,p.length),p,recent),0),n=it.length,ru=mn<=20?3:mn<=35?4:5,sp=sumPace(it,lv),S=Math.max(ru*3,(.9*mn*60-ru*n*6)/sp),wt=[...Array(ru)].map((_,i)=>ru-i),sw=wt.reduce((a,b)=>a+b);
    it.forEach(i=>i.r=1);w.scheme=wt.map(x=>rr(S*x/sw));w.sub=`Por tiempo. Time cap ${mn} min.`;w.blocks=[{h:'',items:it}];}
  const all=w.blocks.flatMap(b=>b.items);w.names=all.map(i=>i.n);w.warm=warmup(all.map(i=>i.g));w.an=analyze(w);return w;
}
function estimate(w){
  const lv=w.lv,its=b=>b.items.filter(i=>!i.t),P=b=>pass(its(b),lv),tot=w.blocks.reduce((a,b)=>a+P(b),0),cap=w.minutes*60;
  if(w.kind==='chipper')return{txt:`≈ ${Math.round(tot/60)} min (cap ${w.minutes})`,ratio:tot/cap};
  if(w.kind==='amrap'){const rd=(w.per||w.minutes)*60/P(w.blocks[0]);return{txt:`≈ ${rd.toFixed(1)} rondas por bloque`,rounds:rd};}
  if(w.kind==='int'){const rd=w.iv.work*60/P(w.blocks[0]);return{txt:`≈ ${rd.toFixed(1)} rondas por bloque`,rounds:rd};}
  if(w.kind==='emom'){const s=its(w.blocks[0]).map(i=>secs(i,lv));return{txt:`estación más larga ≈ ${Math.round(Math.max(...s))} s de 60`,mx:Math.max(...s),mn:Math.min(...s)};}
  if(w.scheme){const s=w.scheme.reduce((a,b)=>a+b,0)*sumPace(its(w.blocks[0]),lv)+w.scheme.length*its(w.blocks[0]).length*6;return{txt:`≈ ${Math.round(s/60)} min (cap ${w.minutes})`,ratio:s/cap};}
  const s=tot*(w.rounds||1);return{txt:`≈ ${Math.round(s/60)} min (cap ${w.minutes})`,ratio:s/cap};
}
const STIM={chipper:'Ritmo constante y tandas cortas: no vayas a fallo en las primeras series.',amrap:'Ritmo sostenible: rondas parejas y pausas de 10-15 s como mucho.',emom:'Cada minuto debe dejarte 15-20 s de descanso.',time:'Rondas parejas y tiempo final por debajo del cap.',int:'Esfuerzo alto en cada bloque; el descanso sirve para recuperar.'};
function analyze(w){
  if(w.classic)return null;
  const it=w.blocks.flatMap(b=>b.items);if(!it.length)return{score:0,est:'Sin ejercicios',stim:'',msgs:['Añade ejercicios para analizar el WOD.']};
  let sc=100;const msgs=[],mods={M:0,G:0,W:0};it.forEach(i=>mods[i.md]++);
  if(it.length>=3&&Object.values(mods).filter(Boolean).length<2){sc-=20;msgs.push('Solo hay una modalidad: mezcla cardio, gimnásticos y levantamiento.');}
  for(let k=1;k<it.length;k++)if(it[k].g===it[k-1].g){sc-=12;msgs.push(`${it[k-1].n} y ${it[k].n} cargan el mismo patrón seguidos.`);}
  const cn={};it.forEach(i=>cn[i.g]=(cn[i.g]||0)+1);Object.entries(cn).forEach(([g,c])=>{if(c>=3&&it.length<=7){sc-=8;msgs.push(`Demasiados movimientos de ${g} (${c}).`);}});
  if(it.filter(i=>GRIP.has(i.n)).length>=3){sc-=10;msgs.push('Mucho trabajo de agarre acumulado: cuida las manos.');}
  it.forEach(i=>{if(i.h>=.9&&i.r>15){sc-=8;msgs.push(`${i.n}: carga alta para ${i.r} repeticiones.`);}});
  const e=estimate(w);
  if(e.ratio>1.05){sc-=15;msgs.push('Es probable que superes el time cap: baja repeticiones o carga.');}
  if(e.ratio<.6){sc-=10;msgs.push('Quedará corto para el tiempo elegido: sube repeticiones.');}
  if(e.rounds!==undefined&&e.rounds<2){sc-=12;msgs.push('Muy pocas rondas: reduce repeticiones.');}
  if(e.rounds>9){sc-=8;msgs.push('Demasiadas rondas: sube repeticiones o carga.');}
  if(e.mx>55){sc-=12;msgs.push('Alguna estación ocupa casi todo el minuto: no hay descanso.');}
  if(e.mn<15){sc-=8;msgs.push('Alguna estación es demasiado corta para el EMOM.');}
  return{score:Math.max(0,Math.min(100,sc)),est:e.txt,stim:STIM[w.kind]+(w.minutes>20?' Con tiempos largos prioriza ritmo y técnica.':''),msgs:[...new Set(msgs)].slice(0,4),mods};
}
function build({minutes,fmt,lv,sex,inv,recent=[]}){
  const pool=MOVES.filter(m=>ok(m,inv,lv));if(pool.length<4)return null;
  const kind=fmt==='random'?Object.keys(KINDS)[rnd(5)]:fmt;let best=null;
  for(let t=0;t<25;t++){const w=draft(kind,minutes,lv,sex,inv,pool,recent);if(!best||w.an.score>best.an.score)best=w;}
  return best;
}
if(typeof module!=='undefined')module.exports={build,analyze,MOVES,ok,mkItem,CLASSICS,INV0};
