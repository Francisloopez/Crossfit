// Generador de WODs: lógica pura (navegador y Node)
const EQUIP = {db:'Mancuernas',kb:'Kettlebell',bb:'Barra con discos',bar:'Barra de dominadas',rings:'Anillas',box:'Cajón',wb:'Balón (wall ball)',rope:'Comba',row:'Remo',bike:'Bici',sb:'Saco de arena',ski:'SkiErg',ab:'Rueda abdominal'};
const M = (name,group,eq,lvl,unit,base)=>({name,group,eq,lvl,unit,base});
const MOVES = [
 M('Sentadillas','piernas',[],0,'',20), M('Zancadas','piernas',[],0,'',20), M('Sentadilla búlgara','piernas',[],1,'',12),
 M('Pistols asistidas','piernas',[],2,'',8), M('Goblet squat','piernas',['kb','db'],0,'',15), M('Front squat','piernas',['bb'],1,'',12),
 M('Back squat','piernas',['bb'],1,'',12), M('Step-ups al cajón','piernas',['box'],0,'',20), M('Box jumps','piernas',['box'],0,'',15),
 M('Flexiones','empuje',[],0,'',15), M('Pike push-ups','empuje',[],1,'',10), M('Handstand push-ups','empuje',[],2,'',8),
 M('Fondos en cajón','empuje',['box'],0,'',15), M('Press con mancuernas','empuje',['db'],0,'',12), M('Push press','empuje',['bb'],1,'',12),
 M('Remo con mancuerna','tracción',['db','kb'],0,'',12), M('Remo australiano','tracción',['bar','rings'],0,'',12),
 M('Dominadas','tracción',['bar','rings'],1,'',8), M('Chest to bar','tracción',['bar'],2,'',8), M('Muscle-ups','tracción',['rings'],2,'',5),
 M('Peso muerto','bisagra',['bb','db','kb'],0,'',12), M('KB swings','bisagra',['kb'],0,'',20), M('Puentes de glúteo','bisagra',[],0,'',20),
 M('Power clean','bisagra',['bb'],1,'',10), M('DB snatch','bisagra',['db'],1,'',10), M('Sumo deadlift high pull','bisagra',['kb','bb'],1,'',15),
 M('Sit-ups','core',[],0,'',20), M('V-ups','core',[],1,'',15), M('Russian twists','core',[],0,'',30),
 M('Rodillas al pecho colgado','core',['bar','rings'],0,'',12), M('Toes to bar','core',['bar'],2,'',10),
 M('Burpees','total',[],0,'',12), M('Thrusters','total',['bb','db'],1,'',12), M('Wall balls','total',['wb'],0,'',20),
 M('Devil press','total',['db'],1,'',8), M('Burpee box jump over','total',['box'],1,'',10),
 M('Farmer carry','acarreo',['db','kb'],0,'m',40),
 M('Remo','cardio',['row'],0,'cal',15), M('Bici','cardio',['bike'],0,'cal',15), M('Comba (simples)','cardio',['rope'],0,'',50),
 M('Dobles de comba','cardio',['rope'],1,'',30), M('Mountain climbers','cardio',[],0,'',40), M('Jumping jacks','cardio',[],0,'',50), M('Correr','cardio',[],0,'m',200),
 M('Sandbag clean','bisagra',['sb'],1,'',10), M('Sandbag carry','acarreo',['sb'],0,'m',40), M('Sandbag over shoulder','total',['sb'],0,'',12),
 M('SkiErg','cardio',['ski'],0,'cal',15), M('Rueda abdominal','core',['ab'],1,'',12), M('Overhead squat','piernas',['bb'],2,'',10),
 M('Hang power snatch','bisagra',['bb'],2,'',10), M('Wall walks','empuje',[],1,'',5), M('Hollow rocks','core',[],1,'',20), M('Burpee pull-ups','total',['bar'],1,'',10)
];
const LEVELS = ['Escalado','Intermedio','Rx'], MULT = [0.7,1,1.2], LF = [0.6,0.8,1], HT = [[40,35],[50,40],[60,50]];
let CTX = {level:1,sex:0,equip:[]}, AVOID = new Set();
// Cargas Rx en kg [tipo, hombre, mujer, sufijo]; Escalado 60 %, Intermedio 80 %, Rx 100 %
const LOAD = {'Thrusters':['bb',43,29],'Front squat':['bb',61,43],'Back squat':['bb',61,43],'Push press':['bb',43,29],'Power clean':['bb',61,43],'Peso muerto':['bb',102,70],
 'Sumo deadlift high pull':['bb',43,29],'Goblet squat':['kb',24,16],'KB swings':['kb',24,16],'Remo con mancuerna':['db',22.5,15],'Press con mancuernas':['db',22.5,15,' c/u'],
 'DB snatch':['db',22.5,15],'Devil press':['db',22.5,15,' c/u'],'Farmer carry':['kb',24,16,' c/mano'],'Wall balls':['wb',9,6],'Sandbag clean':['sb',40,25],'Sandbag over shoulder':['sb',40,25],'Overhead squat':['bb',43,29],'Hang power snatch':['bb',43,29],'Box jumps':['h'],'Burpee box jump over':['h'],'Step-ups al cajón':['h']};
const nf = n => String(n).replace('.',',');
function load(m){const L=LOAD[m.name]; if(!L)return ''; let [t,a,b,x='']=L; const i=CTX.sex;
 if(t==='h')return HT[CTX.level][i]+' cm';
 if(t==='bb'&&!CTX.equip.includes('bb')){ if(CTX.equip.includes('db')){t='db';a=22.5;b=15;}else{t='kb';a=24;b=16;} }
 const st={bb:2.5,db:2.5,kb:4,wb:1,sb:5}[t]; return nf(Math.max(st,Math.round((i?b:a)*LF[CTX.level]/st)*st))+' kg'+x;}
const nameLoad = m => m.name+(load(m)?` (${load(m)})`:'');
const KINDS = {amrap:'AMRAP',emom:'EMOM',time:'Por tiempo',chipper:'Chipper',int:'Intervalos'};
const WARM = {piernas:'10 sentadillas lentas + 10 zancadas',empuje:'Círculos de hombro + 10 flexiones lentas',tracción:'Colgarse 20 s + 10 remos escapulares',bisagra:'10 buenos días sin peso + 10 puentes',core:'30 s plancha + 10 dead bugs',total:'5 burpees lentos',cardio:'2 min de ritmo suave',acarreo:'Paseo ligero de 30 m'};
// Clásicos: rx = avanzado, sc = escalado (principiante/intermedio)
const CLASSICS = [
 {n:'Cindy',k:'amrap',m:20,t:'AMRAP 20 min',rx:['5 Dominadas','10 Flexiones','15 Sentadillas'],sc:['5 Remo australiano','10 Flexiones (rodillas si hace falta)','15 Sentadillas']},
 {n:'Mary',k:'amrap',m:20,t:'AMRAP 20 min',rx:['5 Handstand push-ups','10 Pistols','15 Dominadas'],sc:['5 Pike push-ups','10 Zancadas','15 Remo australiano']},
 {n:'Chelsea',k:'emom',m:30,t:'EMOM 30 min: cada minuto, sin parar',rx:['5 Dominadas','10 Flexiones','15 Sentadillas'],sc:['5 Remo australiano','10 Flexiones','15 Sentadillas']},
 {n:'Fran',k:'ladder',m:12,t:'21-15-9 por tiempo (cap 12 min)',rx:['Thrusters (43/29 kg)','Dominadas'],sc:['Thrusters ligeros','Remo australiano']},
 {n:'Karen',k:'chipper',m:15,t:'Por tiempo (cap 15 min)',rx:['150 Wall balls'],sc:['75 Wall balls']},
 {n:'Angie',k:'chipper',m:25,t:'Por tiempo (cap 25 min)',rx:['100 Dominadas','100 Flexiones','100 Sit-ups','100 Sentadillas'],sc:['50 Remo australiano','50 Flexiones','50 Sit-ups','50 Sentadillas']},
 {n:'Barbara',k:'rft',m:35,t:'5 rondas, 3 min de descanso entre rondas',rx:['20 Dominadas','30 Flexiones','40 Sit-ups','50 Sentadillas'],sc:['10 Remo australiano','15 Flexiones','20 Sit-ups','25 Sentadillas']},
 {n:'Helen',k:'rft',m:15,t:'3 rondas por tiempo (cap 15 min)',rx:['400 m Correr','21 KB swings','12 Dominadas'],sc:['400 m Correr','15 KB swings','12 Remo australiano']},
 {n:'Nancy',k:'rft',m:20,t:'5 rondas por tiempo (cap 20 min)',rx:['400 m Correr','15 Overhead squats'],sc:['400 m Correr','15 Sentadillas con mancuerna sobre cabeza']},
 {n:'Annie',k:'ladder',m:15,t:'50-40-30-20-10 por tiempo (cap 15 min)',rx:['Dobles de comba','Sit-ups'],sc:['Comba simples (x2)','Sit-ups']},
 {n:'DT',k:'rft',m:20,t:'5 rondas por tiempo (cap 20 min)',rx:['12 Peso muerto (70 kg)','9 Hang power clean','6 Push jerk'],sc:['12 Peso muerto ligero','9 Hang power clean ligero','6 Push press ligero']},
 {n:'Murph',k:'chipper',m:60,t:'Por tiempo (cap 60 min), con chaleco si puedes',rx:['1,6 km Correr','100 Dominadas','200 Flexiones','300 Sentadillas','1,6 km Correr'],sc:['1,6 km Correr','50 Remo australiano','100 Flexiones','150 Sentadillas','1,6 km Correr']}
];
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; };
const round = x => x<20 ? Math.max(3,Math.round(x)) : Math.round(x/5)*5;
const fmtLine = (m,r) => `${r}${m.unit?' '+m.unit:''} ${nameLoad(m)}`;
function pick(n,pool){
  const out=[], used=new Set(); let left=shuffle(pool).sort((a,b)=>AVOID.has(a.name)-AVOID.has(b.name));
  while(out.length<n && left.length){
    const last=out.length?out[out.length-1].group:null;
    const c=left.find(m=>m.group!==last&&!used.has(m.group))||left.find(m=>m.group!==last)||left[0];
    out.push(c); used.add(c.group); left=left.filter(m=>m!==c);
    if(!left.length&&out.length<n) left=shuffle(pool.filter(m=>m!==out[out.length-1]));
  }
  return out;
}
const mk = o => ({id:Date.now().toString(36)+rnd(999),fav:false,done:false,date:null,doneAt:null,result:'',rpe:'',...o});
function warmup(groups){
  const g=[...new Set(groups)].filter(x=>WARM[x]);
  return ['3 min de cardio suave (remo, comba o trote)',...g.map(x=>WARM[x]),'1 ronda del WOD al 50 % de ritmo'];
}
function fromClassic(c,level){
  const lines = level>=2?c.rx:c.sc;
  return mk({kind:(c.k==='rft'||c.k==='ladder')?'time':c.k,title:c.n,sub:`${c.t}. ${level>=2?'Versión Rx.':'Versión escalada.'}`,minutes:c.m,level:LEVELS[level],blocks:[{h:'',lines}],warm:warmup([]),classic:true});
}
function generate({equip=[],level=1,minutes=30,fmt='random',sex=0,recent=[]}){
  CTX={level,sex,equip}; AVOID=new Set(recent);
  const pool=MOVES.filter(m=>m.lvl<=level&&(!m.eq.length||m.eq.some(e=>equip.includes(e))));
  const kind=fmt==='random'?Object.keys(KINDS)[rnd(5)]:fmt, k=MULT[level], v=kind==='time'?(rnd(2)?'rft':'ladder'):kind;
  let sub,blocks=[],mvAll=[],stations,iv,scheme,mins=minutes;
  if(v==='chipper'){
    const mv=pick(Math.min(Math.max(Math.round(minutes/5),4),9,pool.length),pool); mvAll=mv;
    sub=`Time cap ${minutes} min. Cada movimiento de una vez, en orden.`;
    blocks=[{h:'',lines:mv.map(m=>fmtLine(m,round(m.base*k*(minutes/30)*2.5)))}];
  } else if(v==='amrap'){
    const nb=minutes>=55?3:minutes>=40?2:1, per=Math.round(minutes/nb), n=Math.min(per<=15?4:5,pool.length); let prev=[];
    sub=nb>1?`${nb} bloques de ${per} min con 2 min de descanso.`:`Tantas rondas como puedas en ${per} min.`;
    for(let b=0;b<nb;b++){const r=pool.filter(m=>!prev.includes(m)),mv=pick(n,r.length>=n?r:pool);prev=mv;mvAll.push(...mv);
      blocks.push({h:nb>1?`Bloque ${b+1}: AMRAP ${per} min`:'',lines:mv.map(m=>fmtLine(m,round(m.base*k*0.6)))});}
  } else if(v==='emom'){
    const st=Math.min(minutes%4===0?4:minutes%5===0?5:3,pool.length),mv=pick(st,pool); mvAll=mv;
    sub=`${minutes} min. Haces la estación al empezar el minuto y descansas lo que sobre. ${Math.round(minutes/st)} rondas.`;
    stations=mv.map(m=>fmtLine(m,round(m.base*k*0.5)));
    blocks=[{h:'',lines:stations.map((l,i)=>`Min ${i+1}: ${l}`)}];
  } else if(v==='int'){
    const nb=Math.min(Math.max(Math.round(minutes/8),3),6), rest=1, work=Math.floor(minutes/nb)-rest, mv=pick(Math.min(3,pool.length),pool); mvAll=mv; mins=nb*(work+rest); iv={nb,work,rest};
    sub=`${nb} bloques de ${work} min de trabajo (AMRAP) con ${rest} min de descanso. Apunta las rondas de cada bloque.`;
    blocks=[{h:'',lines:mv.map(m=>fmtLine(m,round(m.base*k*0.6)))}];
  } else if(v==='rft'){
    const r=Math.max(3,Math.round(minutes/6)),mv=pick(Math.min(4,pool.length),pool); mvAll=mv;
    sub=`${r} rondas por tiempo. Time cap ${minutes} min.`;
    blocks=[{h:'',lines:mv.map(m=>fmtLine(m,round(m.base*k*0.7)))}];
  } else {
    const p=pool.filter(m=>m.unit!=='m'),mv=pick(minutes<=20?2:3,p); mvAll=mv;
    scheme=(minutes<=20?[21,15,9]:minutes<=30?[27,21,15,9]:minutes<=45?[40,30,20,10]:[50,40,30,20,10]).map(x=>round(x*k)).join('-');
    sub=`Por tiempo. Time cap ${minutes} min.`;
    blocks=[{h:'',lines:mv.map(m=>nameLoad(m)+(m.unit?' ('+m.unit+')':''))}];
  }
  return mk({kind,title:KINDS[kind],sub,minutes:mins,level:LEVELS[level],blocks,stations,iv,scheme,names:mvAll.map(m=>m.name),warm:warmup(mvAll.map(m=>m.group)),at:Date.now()});
}
if(typeof module!=='undefined') module.exports={generate,fromClassic,CLASSICS,MOVES,EQUIP};
