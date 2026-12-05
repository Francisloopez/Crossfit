const $=s=>document.querySelector(s),KEY='wod.v5',iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const def={name:'',sex:0,level:1,minutes:30,rnd:false,fmt:'random',inv:INV0,items:[],sync:{url:'',key:'',room:''}};
let S;try{S={...def,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{S={...def};}
S.inv={...INV0,...S.inv};S.sync={...def.sync,...S.sync};
let view='home',step=1,cur=null,edit=false,back='home',hf='all',cal=new Date(),sel=iso(new Date()),plan=null,T=null,ac,wl,sT,sy=false,status='';
const live=()=>S.items.filter(i=>!i.dead),find=id=>S.items.find(i=>i.id===id&&!i.dead),me=()=>S.name||'Yo';
const touch=i=>{i.u=Date.now();},save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}clearTimeout(sT);sT=setTimeout(sync,1500);};
const kk=k=>k==='rft'||k==='ladder'?'time':k,fd=t=>t?new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'';
const lt=i=>i.t||`${i.r}${i.u?' '+i.u:''} ${i.n}${i.l?' ('+i.l+')':''}`;
const text=w=>`${w.title} · ${w.minutes} min\n${w.sub}\n${w.scheme?w.scheme.join('-')+'\n':''}`+w.blocks.map(b=>(b.h?b.h+'\n':'')+b.items.map(i=>'- '+(w.scheme?i.n+(i.l?' ('+i.l+')':''):lt(i))).join('\n')).join('\n');
const TILES=[['amrap','AMRAP','Rondas en tiempo fijo'],['emom','EMOM','Una estación por minuto'],['time','Por tiempo','Rondas o 21-15-9'],['chipper','Chipper','Lista larga, una vez'],['int','Intervalos','Bloques con descanso'],['random','Aleatorio','El motor elige']];
const STEPS=['¿Cuánto tiempo tienes?','¿Qué formato?','¿Qué nivel?','¿Qué material tienes?'];

function home(){
  let h=`<div class="prog">${[1,2,3,4].map(i=>`<span class="${i<=step?'on':''}"></span>`).join('')}</div><p class="stp">Paso ${step} de 4</p><h1>${STEPS[step-1]}</h1>`;
  if(step===1){h+=`<div class="wheelw ${S.rnd?'off':''}"><div class="wheel" id="wh"><div class="pad"></div>${Array.from({length:81},(_,i)=>`<div>${i+10}</div>`).join('')}<div class="pad"></div></div><div class="band"></div><span class="unit">min</span></div>
  <label class="chk"><input type="checkbox" data-rnd ${S.rnd?'checked':''}>Sorpréndeme con el tiempo</label>
  <div class="links"><button data-a="classics">Clásicos</button><button data-a="manual">Crear a mano</button><button data-a="settings">Ajustes</button></div>`;}
  if(step===2)h+=`<div class="tiles">${TILES.map(([k,n,d])=>`<button data-fmt="${k}" data-k="${k}" class="${S.fmt===k?'on':''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`;
  if(step===3)h+=`<h2>Nivel</h2><div class="seg">${LEVELS.map((l,i)=>`<button data-lv="${i}" class="${S.level===i?'on':''}">${l}</button>`).join('')}</div><h2>Cargas Rx de referencia</h2><div class="seg">${['Hombre','Mujer'].map((l,i)=>`<button data-sx="${i}" class="${S.sex===i?'on':''}">${l}</button>`).join('')}</div><p class="note">Escalado usa el 60 % de la carga Rx, Intermedio el 80 % y Rx el 100 %. El motor elige siempre pesos que tengas.</p>`;
  if(step===4)h+=`<p class="note">Marca lo que tienes y los pesos disponibles en kg, separados por comas (decimales con punto).</p>`+Object.entries(NAMES).map(([e,n])=>{const v=S.inv[e];return `<div class="inv"><label><input type="checkbox" data-ivon="${e}" ${v.on?'checked':''}>${n}</label>${v.on&&e==='bb'?`<input data-ivl="bb" inputmode="decimal" value="${v.max}" aria-label="Peso máximo en kg"><small>kg máx.</small>`:v.on&&'l' in v?`<input data-ivl="${e}" value="${v.l}" aria-label="Pesos de ${n}"><small>${e==='box'?'cm':'kg'}</small>`:''}</div>`;}).join('');
  return h+`<div class="nav2">${step>1?'<button data-a="prev">Atrás</button>':''}<button class="next" data-a="next">${step<4?'Siguiente':'Generar WOD'}</button></div>`;
}
const row=(i,k,bi,b,w)=>`<li class="${edit?'ed':''}"><b>${i.t?'•':w.scheme?'•':`${i.r}${i.u?`<small>${i.u}</small>`:''}`}</b><span>${b.lab?`<i>Min ${k+1}</i>`:''}${i.t||i.n+(i.l?` (${i.l})`:'')}</span>${edit&&!i.t?`<em>${w.scheme?'':`<button data-m="-" data-b="${bi}" data-i="${k}" aria-label="Menos">−</button><button data-m="+" data-b="${bi}" data-i="${k}" aria-label="Más">+</button>`}<button data-m="s" data-b="${bi}" data-i="${k}" aria-label="Cambiar ejercicio">⇄</button><button data-m="x" data-b="${bi}" data-i="${k}" aria-label="Quitar">✕</button></em>`:''}</li>`;
function wodView(){
  const w=cur,it=find(w.id)||w,an=w.an,mine=(it.res||{})[me()]||{};
  return `<div class="bar"><button data-a="back">← Atrás</button><span>${w.classic?'':`<button data-a="edit" class="${edit?'on':''}">${edit?'Listo':'Editar'}</button>`}<button data-a="share">Compartir</button>${find(w.id)?'<button data-a="del">Borrar</button>':''}</span></div>
<header class="wh" data-k="${kk(w.kind)}"><div class="pills"><span>${w.minutes} min</span><span>${LEVELS[w.lv]}</span>${w.classic?'<span>Clásico</span>':''}</div><h1>${w.title}</h1><p>${w.sub}</p></header>
${w.manual?`<div class="mc"><div class="seg">${['amrap','emom','time','chipper'].map(k=>`<button data-mk="${k}" class="${w.kind===k?'on':''}">${KINDS[k]}</button>`).join('')}</div><div class="stepper"><button data-mn="-1">−</button><b>${w.minutes} min</b><button data-mn="1">+</button><button data-mn="5">+5</button></div>${w.kind==='time'?`<div class="stepper"><button data-rd="-1">−</button><b>${w.rounds||3} rondas</b><button data-rd="1">+</button></div>`:''}</div>`:''}
${an?`<section class="an"><div class="sc ${an.score>=80?'g':an.score>=60?'y':'r'}"><b>${an.score}</b><span>/100</span></div><div><strong>${an.est}</strong><p>${an.stim}</p></div></section>${an.msgs.length?`<ul class="msgs">${an.msgs.map(m=>`<li>${m}</li>`).join('')}</ul>`:''}`:''}
<section class="wu"><h2>Calentamiento</h2><ul>${(w.warm||[]).map(x=>`<li>${x}</li>`).join('')}</ul></section>
<label class="dt">Fecha<input type="date" data-f="date" value="${it.date||''}"></label>
<h2>WOD</h2>${w.scheme?`<div class="scheme">${w.scheme.join('-')}</div>`:''}
${w.blocks.map((b,bi)=>(b.h?`<div class="blk">${b.h}</div>`:'')+`<ol>${b.items.map((i,k)=>row(i,k,bi,b,w)).join('')}</ol>`+(edit&&!w.classic?`<button class="add" data-add="${bi}">+ Añadir ejercicio</button>`:'')).join('')}
${it.done?`<div class="log"><input data-r="result" placeholder="Tu resultado (tiempo o rondas)" value="${mine.result||''}"><select data-r="rpe"><option value="">Esfuerzo</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${mine.rpe==n?'selected':''}>${n}</option>`).join('')}</select></div>${Object.entries(it.res||{}).filter(([k])=>k!==me()).map(([k,v])=>`<p class="note">${k}: ${v.result||'-'}${v.rpe?' · esfuerzo '+v.rpe:''}</p>`).join('')}`:''}
<div class="dock"><button class="sq" data-a="fav" aria-label="Favorito">${it.fav?'★':'☆'}</button><button class="go" data-a="timer">Empezar</button><button data-a="done" class="${it.done?'on':''}">${it.done?'Hecho ✓':'Hecho'}</button></div>`;
}
const rowBtn=i=>`<button class="row" data-open="${i.id}" data-k="${kk(i.kind)}"><b>${i.title}</b><span>${fd(i.doneAt||i.at)} · ${i.minutes} min · ${LEVELS[i.lv]}${((i.res||{})[me()]||{}).result?' · '+i.res[me()].result:''}</span><em>${i.fav?'★ ':''}${i.done?'✓':''}</em></button>`;
function calView(){
  const y=cal.getFullYear(),m=cal.getMonth(),off=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),td=iso(new Date()),its=live().filter(i=>i.date);
  const cells=[...Array(off).fill('<span></span>'),...Array.from({length:dim},(_,k)=>{const d=iso(new Date(y,m,k+1)),l=its.filter(i=>i.date===d);return `<button data-day="${d}" class="${d===sel?'on':''} ${d===td?'td':''}"><b>${k+1}</b><span>${l.slice(0,3).map(i=>`<i data-k="${kk(i.kind)}">${i.done?'✓':''}</i>`).join('')}</span></button>`;})];
  const dl=its.filter(i=>i.date===sel);
  return `<header><p class="kick">Planificación</p><h1>Calendario</h1></header><div class="cal"><div class="cmh"><button data-cm="-1" aria-label="Mes anterior">‹</button><b>${cal.toLocaleDateString('es-ES',{month:'long',year:'numeric'})}</b><button data-cm="1" aria-label="Mes siguiente">›</button></div><div class="cg wd">${['L','M','X','J','V','S','D'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cg">${cells.join('')}</div></div>
<h2>${new Date(sel+'T12:00').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})}</h2><div class="list">${dl.map(rowBtn).join('')||'<p class="note">Sin WODs este día.</p>'}</div><button class="plan" data-a="plan">Planificar un WOD este día</button>`;
}
function cls(){return `<div class="bar"><button data-a="back">← Atrás</button></div><header><p class="kick">Benchmarks</p><h1>Clásicos</h1></header><p class="lead">Versión ${S.level>=2?'Rx':'escalada'} según tu nivel (${LEVELS[S.level]}).</p><div class="list">`+CLASSICS.map(c=>{const l=live().find(i=>i.classic&&i.title===c.n&&i.done&&((i.res||{})[me()]||{}).result);return `<button class="row" data-cl="${c.n}" data-k="${kk(c.k)}"><b>${c.n}</b><span>${c.t}</span><em>${l?'Último: '+l.res[me()].result:''}</em></button>`;}).join('')+'</div>';}
function hist(){const d=live().filter(i=>i.done),wk=d.filter(i=>Date.now()-i.doneAt<6048e5).length,l=live().filter(i=>hf==='all'||(hf==='fav'?i.fav:i.done));
  return `<header><p class="kick">Tu memoria</p><h1>Historial</h1></header><div class="stats"><div><b>${d.length}</b><span>hechos</span></div><div><b>${d.reduce((x,i)=>x+i.minutes,0)}</b><span>minutos</span></div><div><b>${wk}</b><span>esta semana</span></div></div><div class="seg">${[['all','Todos'],['fav','Favoritos'],['done','Hechos']].map(([k,n])=>`<button data-hf="${k}" class="${hf===k?'on':''}">${n}</button>`).join('')}</div><div class="list">${l.map(rowBtn).join('')||'<p class="note">Aquí se guardan los WODs que empiezas, marcas, programas o das a favorito. El generador evita repetir los últimos.</p>'}</div>`;}
const settings=()=>`<div class="bar"><button data-a="back">← Atrás</button></div><header><h1>Ajustes</h1></header><h2>Tu nombre</h2><input class="tx" data-s="name" value="${S.name}" placeholder="Para saber quién hizo cada resultado">
<h2>Sincronizar con tu pareja (Supabase)</h2><input class="tx" data-sy="url" value="${S.sync.url}" placeholder="https://xxxx.supabase.co"><input class="tx" data-sy="key" value="${S.sync.key}" placeholder="Clave anon public"><input class="tx" data-sy="room" value="${S.sync.room}" placeholder="Código de pareja (el mismo en los dos)">
<div class="two"><button data-a="room">Generar código</button><button data-a="sync">Sincronizar ahora</button></div><p class="note" id="ss">${status}</p><button class="tiny" data-a="exp">Exportar datos (JSON)</button>`;
function render(){
  $('#tabs').hidden=['wod','set','cls'].includes(view);
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
  $('#app').className=view==='wod'?'wodp':view==='home'?'wiz':'';
  $('#app').innerHTML=view==='home'?home():view==='cal'?calView():view==='hist'?hist():view==='cls'?cls():view==='set'?settings():wodView();
  if(view==='home'&&step===1){const w=$('#wh'),it=[...w.children].slice(1,-1),pm=()=>{const m=Math.min(90,Math.max(10,10+Math.round(w.scrollTop/56)));it.forEach((e,k)=>e.classList.toggle('on',k+10===m));return m;};
    w.scrollTop=(S.minutes-10)*56;pm();w.addEventListener('scroll',()=>{const m=pm();if(m!==S.minutes){S.minutes=m;save();}});}
}
const go=v=>{view=v;window.scrollTo(0,0);render();};
const open=w=>{cur=w;edit=false;if(!['wod','cls'].includes(view)||view==='cls')back=view;view='wod';window.scrollTo(0,0);render();};
function ensure(){let it=find(cur.id);if(!it){it=cur;touch(it);S.items.unshift(it);}return it;}
function toggle(key){const it=ensure();it[key]=!it[key];if(key==='done'){it.doneAt=it.done?Date.now():null;if(it.done&&!it.date)it.date=iso(new Date());}if(!it.fav&&!it.done&&!it.started&&!it.date)it.dead=true;touch(it);save();render();}
function commit(){const w=cur,al=w.blocks.flatMap(b=>b.items);if(w.manual)w.per=w.minutes;w.names=al.map(i=>i.n);w.warm=warmup(al.map(i=>i.g));w.an=analyze(w);const s=find(w.id);if(s){touch(s);save();}render();}
function sheet(t,h){const s=$('#sheet');s.hidden=false;s.innerHTML=`<div class="sh"><h2>${t}</h2>${h}<button class="next st" data-a="shut">Cerrar</button></div>`;}
function addSheet(bi){const w=cur,own=new Set(w.blocks.flatMap(b=>b.items).map(i=>i.n)),g={M:'Cardio',G:'Gimnásticos y peso corporal',W:'Levantamiento y carga'};
  sheet('Añadir ejercicio',Object.entries(g).map(([k,n])=>`<h3>${n}</h3><div class="chips">${MOVES.filter(m=>ok(m,S.inv,w.lv)&&md(m)===k&&!own.has(m.name)).map(m=>`<button data-pick="${m.name}" data-b="${bi}">${m.name}</button>`).join('')||'<small>Nada disponible con tu material.</small>'}</div>`).join(''));}
function doGen(){const mn=S.rnd?[15,20,25,30,35,40,45,50,55,60][rnd(10)]:S.minutes,w=build({minutes:mn,fmt:S.fmt,lv:S.level,sex:S.sex,inv:S.inv,recent:live().slice(0,6).flatMap(i=>i.names||[])});
  if(!w)return sheet('Pocos ejercicios','<p class="note">Con ese material hay muy pocos ejercicios. Vuelve al paso 4 y añade material.</p>');
  w.date=plan||null;plan=null;back='home';open(w);}
const blank=()=>({id:Date.now().toString(36)+rnd(999),at:Date.now(),kind:'amrap',lv:S.level,sex:S.sex,title:'AMRAP',minutes:S.minutes,per:S.minutes,manual:true,sub:'WOD creado a mano',blocks:[{h:'',items:[]}],warm:warmup([]),names:[],fav:false,done:false,res:{}});
// Temporizador
const beep=(f=880,d=.15)=>{try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.value=.25;o.start();o.stop(ac.currentTime+d);}catch{}};
const fm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
function startTimer(w){const it=ensure();it.started=true;touch(it);save();
  T={w,down:['amrap','emom','int'].includes(w.kind),total:w.minutes*60,t0:Date.now()+10000,paused:null,min:-1,iv:setInterval(tick,200)};
  try{navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{});}catch{}
  const t=$('#timer');t.dataset.k=kk(w.kind);t.hidden=false;$('#tp').textContent='Pausa';beep(440,.05);tick();}
function tick(){if(!T||T.paused)return;const w=T.w,e=(Date.now()-T.t0)/1000,L=b=>b.items.map(lt).join(' · ');
  if(e<0){$('#tt').textContent=Math.ceil(-e);$('#tl').textContent='Prepárate';$('#ts').textContent=w.title;return;}
  if(e>=T.total){clearInterval(T.iv);$('#tt').textContent=fm(T.total);$('#tl').textContent='Tiempo';$('#ts').textContent='¡Fin! Apunta tu resultado.';beep(660,.6);T.end=true;$('#tp').textContent='Hecho ✓';return;}
  if(w.iv){const c=(w.iv.work+w.iv.rest)*60,b=Math.floor(e/c),p=e-b*c,wk=p<w.iv.work*60,r=wk?w.iv.work*60-p:c-p,ph=b*2+(wk?0:1);
    $('#tt').textContent=fm(Math.ceil(r));$('#tl').textContent=`Bloque ${b+1}/${w.iv.nb} · ${wk?'Trabajo':'Descanso'}`;$('#ts').textContent=wk?L(w.blocks[0]):'Respira';if(ph!==T.min){T.min=ph;beep(wk?1000:600);}return;}
  $('#tt').textContent=fm(T.down?Math.ceil(T.total-e):e);$('#tl').textContent=T.down?'Quedan':`Tiempo (cap ${w.minutes} min)`;const m=Math.floor(e/60);
  if(w.kind==='emom'){const it=w.blocks[0].items;$('#ts').textContent=`Min ${m+1}: ${lt(it[m%it.length])}`;if(m!==T.min){T.min=m;beep(m?880:1000);}}
  else $('#ts').textContent=(w.scheme?w.scheme.join('-')+' · ':'')+w.blocks.map(b=>b.items.map(i=>w.scheme?i.n:lt(i)).join(' · ')).join(' | ');}
function stopTimer(done){if(T){clearInterval(T.iv);T=null;}try{wl&&wl.release();}catch{}$('#timer').hidden=true;if(done&&!(find(cur.id)||{}).done)return toggle('done');render();}
// Sincronización con Supabase (tabla wods, ver README)
const cf=()=>S.sync.url&&S.sync.key&&S.sync.room,st=t=>{status=t;const e=$('#ss');if(e)e.textContent=t;};
const api=(p,o={})=>fetch(S.sync.url.replace(/\/$/,'')+'/rest/v1/'+p,{...o,headers:{apikey:S.sync.key,Authorization:'Bearer '+S.sync.key,'Content-Type':'application/json','x-room':S.sync.room,...(o.headers||{})}});
async function sync(){if(!cf()||sy)return;sy=true;st('Sincronizando…');let ch=false;
  try{const r=await api('wods?select=id,data,u&room=eq.'+encodeURIComponent(S.sync.room));if(!r.ok)throw r.status;const rem=await r.json(),ru=new Map(rem.map(x=>[x.id,x.u]));
    rem.forEach(x=>{const l=S.items.find(i=>i.id===x.id);if(!l||x.u>(l.u||0)){const d={...x.data,u:x.u};if(l)S.items[S.items.indexOf(l)]=d;else S.items.push(d);ch=true;}});
    const up=S.items.filter(i=>(i.u||0)>(ru.get(i.id)||0));
    if(up.length){const p=await api('wods?on_conflict=room,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(up.map(i=>({room:S.sync.room,id:i.id,data:i,u:i.u})))});if(!p.ok)throw p.status;}
    try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}st('Sincronizado '+new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}));}
  catch(e){st('Error al sincronizar ('+e+'). Revisa URL, clave y código.');}
  sy=false;if(ch&&view!=='wod')render();}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(t.id==='tp'){if(!T)return;if(T.end)return stopTimer(true);if(T.paused){T.t0+=Date.now()-T.paused;T.paused=null;t.textContent='Pausa';}else{T.paused=Date.now();t.textContent='Seguir';}return;}
  if(t.id==='tx')return stopTimer(false);
  if(d.view){plan=null;return go(d.view);}
  if(d.fmt){S.fmt=d.fmt;save();return render();}
  if(d.lv){S.level=+d.lv;save();return render();}
  if(d.sx){S.sex=+d.sx;save();return render();}
  if(d.hf){hf=d.hf;return render();}
  if(d.cm){cal=new Date(cal.getFullYear(),cal.getMonth()+ +d.cm,1);return render();}
  if(d.day){sel=d.day;return render();}
  if(d.cl){const c=CLASSICS.find(x=>x.n===d.cl),lv=S.level;return open({id:Date.now().toString(36)+rnd(999),at:Date.now(),kind:kk(c.k),classic:true,title:c.n,sub:c.t+'. '+(lv>=2?'Versión Rx.':'Versión escalada.'),minutes:c.m,lv,sex:S.sex,blocks:[{h:'',items:(lv>=2?c.rx:c.sc).map(x=>({t:x}))}],warm:warmup([]),fav:false,done:false,res:{}});}
  if(d.open){const it=find(d.open);if(it)open(it);return;}
  if(d.pick){const m=MV[d.pick],w=cur;w.blocks[+d.b].items.push(mkItem(m,defReps(w,m),S.inv,w.lv,w.sex));$('#sheet').hidden=true;return commit();}
  if(d.add!==undefined)return addSheet(+d.add);
  if(d.mk){cur.kind=d.mk;cur.title=KINDS[d.mk];cur.blocks[0].lab=d.mk==='emom';if(d.mk==='time')cur.rounds=cur.rounds||3;return commit();}
  if(d.mn){cur.minutes=Math.max(5,cur.minutes+ +d.mn);return commit();}
  if(d.rd){cur.rounds=Math.max(1,(cur.rounds||3)+ +d.rd);return commit();}
  if(d.m){const its=cur.blocks[+d.b].items,i=+d.i,x=its[i];
    if(d.m==='x'){if(cur.blocks.flatMap(b=>b.items).length>1)its.splice(i,1);}
    else if(d.m==='s'){const pl=MOVES.filter(m=>ok(m,S.inv,cur.lv)&&md(m)===md(MV[x.n])&&!cur.blocks.flatMap(b=>b.items).some(o=>o.n===m.name));if(pl.length){const m=pl[rnd(pl.length)];its[i]=mkItem(m,rr(x.r*pace(MV[x.n])/pace(m)),S.inv,cur.lv,cur.sex);}}
    else x.r=Math.max(1,x.r+(d.m==='+'?1:-1)*(x.r<20?1:5));
    return commit();}
  switch(d.a){
    case'next':if(step<4){step++;return go('home');}return doGen();
    case'prev':step--;return go('home');
    case'classics':return go('cls');
    case'settings':return go('set');
    case'manual':cur=blank();edit=true;back='home';view='wod';return render();
    case'plan':plan=sel;step=1;return go('home');
    case'shut':$('#sheet').hidden=true;return render();
    case'back':return go(back==='wod'?'home':back);
    case'edit':edit=!edit;return render();
    case'timer':return startTimer(cur);
    case'fav':case'done':return toggle(d.a);
    case'del':{const it=find(cur.id);if(it){it.dead=true;touch(it);save();}return go(back);}
    case'share':{const x=text(cur);return(navigator.share?navigator.share({text:x}):navigator.clipboard.writeText(x)).catch(()=>{});}
    case'room':S.sync.room=[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(36).padStart(2,'0')).join('').slice(0,16);save();return render();
    case'sync':return sync();
    case'exp':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(live(),null,2)],{type:'application/json'}));a.download='wods.json';a.click();}
  }});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
  if(d.rnd!==undefined){S.rnd=t.checked;save();return render();}
  if(d.ivon){S.inv[d.ivon].on=t.checked;save();return render();}
  if(d.ivl){if(d.ivl==='bb')S.inv.bb.max=+t.value||0;else S.inv[d.ivl].l=t.value;return save();}
  if(d.s){S[d.s]=t.value;return save();}
  if(d.sy){S.sync[d.sy]=t.value.trim();return save();}
  if(d.f==='date'){const it=ensure();it.date=t.value||null;touch(it);if(!it.date&&!it.fav&&!it.done&&!it.started)it.dead=true;save();return render();}
  if(d.r){const it=find(cur.id);if(it){it.res=it.res||{};it.res[me()]={...it.res[me()],[d.r]:t.value};touch(it);save();}}});
render();sync();document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});let r=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!r&&!T){r=true;location.reload();}});}
