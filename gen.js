// Generador de WODs: lógica pura (funciona en el navegador y en Node para pruebas)
const EQUIP = {db:'Mancuernas',kb:'Kettlebell',bb:'Barra con discos',bar:'Barra de dominadas',box:'Cajón',wb:'Balón (wall ball)',rope:'Comba',row:'Remo',bike:'Bici'};
// [nombre, grupo, material (alguno de), nivel mínimo 0-2, unidad, base]
const M = (name,group,eq,lvl,unit,base)=>({name,group,eq,lvl,unit,base});
const MOVES = [
  M('Sentadillas','piernas',[],0,'',20), M('Zancadas','piernas',[],0,'',20),
  M('Goblet squat','piernas',['kb','db'],0,'',15), M('Front squat','piernas',['bb'],1,'',12),
  M('Box jumps','piernas',['box'],0,'',15),
  M('Flexiones','empuje',[],0,'',15), M('Pike push-ups','empuje',[],1,'',10),
  M('Press con mancuernas','empuje',['db'],0,'',12), M('Push press','empuje',['bb'],1,'',12),
  M('Remo con mancuerna','tracción',['db','kb'],0,'',12), M('Remo australiano','tracción',['bar'],0,'',12),
  M('Dominadas','tracción',['bar'],1,'',8),
  M('Peso muerto','bisagra',['bb','db','kb'],0,'',12), M('KB swings','bisagra',['kb'],0,'',20),
  M('Puentes de glúteo','bisagra',[],0,'',20),
  M('Sit-ups','core',[],0,'',20), M('V-ups','core',[],1,'',15), M('Toes to bar','core',['bar'],2,'',10),
  M('Burpees','total',[],0,'',12), M('Thrusters','total',['bb','db'],1,'',12), M('Wall balls','total',['wb'],0,'',20),
  M('Remo','cardio',['row'],0,'cal',15), M('Bici','cardio',['bike'],0,'cal',15),
  M('Comba (simples)','cardio',['rope'],0,'',50), M('Correr','cardio',[],0,'m',200)
];
const LEVELS = ['Principiante','Intermedio','Avanzado'];
const MULT = [0.7,1,1.3];
const rnd = n => Math.floor(Math.random()*n);
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];} return a; };
const round = x => x<20 ? Math.max(3,Math.round(x)) : Math.round(x/5)*5;
const fmtLine = (m,reps) => `${reps}${m.unit?' '+m.unit:''} ${m.name}`;

// Elige n movimientos: nunca el mismo grupo seguido y, mientras se pueda, grupos distintos
function pick(n, pool){
  const out=[], used=new Set();
  let left = shuffle(pool);
  while (out.length<n && left.length){
    const last = out.length ? out[out.length-1].group : null;
    let c = left.find(m=>m.group!==last && !used.has(m.group))
         || left.find(m=>m.group!==last)
         || left[0];
    out.push(c); used.add(c.group); left = left.filter(m=>m!==c);
    if (!left.length && out.length<n) left = shuffle(pool.filter(m=>m!==out[out.length-1]));
  }
  return out;
}

function generate({equip=[], level=1, minutes=30, fmt='random'}){
  const pool = MOVES.filter(m => m.lvl<=level && (!m.eq.length || m.eq.some(e=>equip.includes(e))));
  const kind = fmt==='random' ? ['chipper','amrap','emom'][rnd(3)] : fmt;
  const k = MULT[level];
  let title, sub, blocks=[];
  if (kind==='chipper'){
    const n = Math.min(minutes===20?5:minutes===30?6:8, pool.length);
    const mv = pick(n,pool);
    title='Chipper'; sub=`Time cap ${minutes} min. Haz cada movimiento de una vez, en orden.`;
    blocks=[{h:'',lines:mv.map(m=>fmtLine(m, round(m.base*k*(minutes/30)*2.5)))}];
  } else if (kind==='amrap'){
    const nb = minutes>=40?2:1, per = minutes/nb, n = Math.min(minutes===20?4:5, pool.length);
    title='AMRAP'; sub = nb===2 ? `2 bloques de ${per} min con 2 min de descanso entre ellos.` : `Tantas rondas como puedas en ${per} min.`;
    let prev=[];
    for (let b=0;b<nb;b++){
      const rest = pool.filter(m=>!prev.includes(m)), mv = pick(n, rest.length>=n ? rest : pool);
      prev = mv;
      blocks.push({h: nb===2?`Bloque ${b+1}: AMRAP ${per} min`:'', lines: mv.map(m=>fmtLine(m, round(m.base*k*0.6)))});
    }
  } else {
    const st = Math.min(minutes===30?5:4, pool.length), mv = pick(st,pool), rounds = minutes/st;
    title='EMOM'; sub=`${minutes} min. Al empezar cada minuto haces tu estación y descansas lo que sobre. ${rounds} rondas.`;
    blocks=[{h:'',lines:mv.map((m,i)=>`Min ${i+1}: ${fmtLine(m, round(m.base*k*0.5))}`)}];
  }
  return {id:Date.now().toString(36)+rnd(999), kind, title, sub, minutes, level:LEVELS[level], blocks, fav:false, done:false, date:null};
}
if (typeof module!=='undefined') module.exports={generate,MOVES,EQUIP};
