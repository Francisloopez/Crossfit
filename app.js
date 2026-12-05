const $=s=>document.querySelector(s), KEY='wods.v1', TIMES=[15,20,25,30,35,40,45,50,55,60];
const def={equip:[],level:1,minutes:30,rnd:false,fmt:'random',sex:0,items:[]};
let S; try{S={...def,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{S={...def};}
let view='home',back='home',cur=null,T=null,hf='all',ac,wl;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}};
const find=id=>S.items.find(i=>i.id===id), kk=k=>k==='rft'||k==='ladder'?'time':k;
const TILES=[['amrap','AMRAP','Rondas en tiempo fijo'],['emom','EMOM','Una estación por minuto'],['time','Por tiempo','Rondas o 21-15-9'],['chipper','Chipper','Lista larga, una vez'],['int','Intervalos','Bloques con descanso'],['random','Aleatorio','Sorpréndeme']];
const fd=t=>t?new Date(t).toLocaleDateString('es-ES',{day:'numeric',month:'short'}):'';
const li=l=>{const m=l.match(/^(Min \d+: )?(\d+(?: cal| m| km)?) (.*)$/);return m?`<li><b>${m[2]}</b><span>${m[1]?`<i>${m[1].replace(': ','')}</i>`:''}${m[3]}</span></li>`:`<li><b>•</b><span>${l}</span></li>`;};
const text=w=>`${w.title} · ${w.minutes} min (${w.level})\n${w.sub}\n${w.scheme?w.scheme+'\n':''}`+w.blocks.map(b=>(b.h?b.h+'\n':'')+b.lines.map(l=>'- '+l).join('\n')).join('\n');

const home=()=>`<header><p class="kick">CrossFit</p><h1>Entrena largo</h1></header>
<div class="hd"><h2>Tiempo</h2><label class="chk"><input type="checkbox" data-rnd ${S.rnd?'checked':''}>Aleatorio</label></div>
<div class="hs ${S.rnd?'off':''}">${TIMES.map(m=>`<button data-min="${m}" class="${m===S.minutes?'on':''}">${m}<small>min</small></button>`).join('')}</div>
<h2>Formato</h2><div class="tiles">${TILES.map(([k,n,d])=>`<button data-fmt="${k}" data-k="${k}" class="${S.fmt===k?'on':''}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
<h2>Nivel</h2><div class="seg">${LEVELS.map((l,i)=>`<button data-lv="${i}" class="${S.level===i?'on':''}">${l}</button>`).join('')}</div>
<div class="two"><button data-a="sex">Cargas Rx <b>${S.sex?'Mujer':'Hombre'}</b></button><button data-a="mat">Material <b>${S.equip.length||'ninguno'}</b></button></div>
<button class="gen" data-a="gen">GENERAR WOD</button>`;

function wodView(){
  const w=cur, it=find(w.id)||w, saved=!!find(w.id);
  return `<div class="bar"><button data-a="back">← Atrás</button><span>${saved?'<button data-a="del">Borrar</button>':''}<button data-a="share">Compartir</button></span></div>
<header class="wh" data-k="${kk(w.kind)}"><div class="pills"><span>${w.minutes} min</span><span>${w.level}</span>${w.classic?'<span>Clásico</span>':''}</div><h1>${w.title}</h1><p>${w.sub}</p></header>
<section class="wu"><h2>Calentamiento</h2><ul>${(w.warm||[]).map(x=>`<li>${x}</li>`).join('')}</ul></section>
<h2>WOD</h2>${w.scheme?`<div class="scheme">${w.scheme}</div>`:''}
${w.blocks.map(b=>(b.h?`<div class="blk">${b.h}</div>`:'')+`<ol>${b.lines.map(li).join('')}</ol>`).join('')}
${it.done?`<div class="log"><input data-f="result" placeholder="Resultado (tiempo o rondas)" value="${it.result||''}"><select data-f="rpe"><option value="">Esfuerzo</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${it.rpe==n?'selected':''}>${n}</option>`).join('')}</select></div>`:''}
<div class="dock"><button class="sq" data-a="fav">${it.fav?'★':'☆'}</button><button class="go" data-a="timer" data-k="${kk(w.kind)}">Empezar</button><button data-a="done" class="${it.done?'on':''}">${it.done?'Hecho ✓':'Hecho'}</button></div>`;
}
function cls(){
  return `<header><p class="kick">Benchmarks</p><h1>Clásicos</h1></header><p class="lead">Versión ${S.level>=2?'Rx':'escalada'} según tu nivel (${LEVELS[S.level]}).</p><div class="list">`
  +CLASSICS.map(c=>{const l=S.items.find(i=>i.classic&&i.title===c.n&&i.done&&i.result);
    return `<button class="row" data-cl="${c.n}" data-k="${kk(c.k)}"><b>${c.n}</b><span>${c.t}</span><em>${l?'Último: '+l.result:''}</em></button>`;}).join('')+'</div>';
}
function hist(){
  const d=S.items.filter(i=>i.done), wk=d.filter(i=>Date.now()-i.doneAt<6048e5).length;
  const l=S.items.filter(i=>hf==='all'||(hf==='fav'?i.fav:i.done));
  return `<header><p class="kick">Tu memoria</p><h1>Historial</h1></header>
<div class="stats"><div><b>${d.length}</b><span>hechos</span></div><div><b>${d.reduce((x,i)=>x+i.minutes,0)}</b><span>minutos</span></div><div><b>${wk}</b><span>esta semana</span></div></div>
<div class="seg">${[['all','Todos'],['fav','Favoritos'],['done','Hechos']].map(([k,n])=>`<button data-hf="${k}" class="${hf===k?'on':''}">${n}</button>`).join('')}</div>
<div class="list">${l.length?l.map(i=>`<button class="row" data-open="${i.id}" data-k="${kk(i.kind)}"><b>${i.title}</b><span>${fd(i.doneAt||i.at)} · ${i.minutes} min · ${i.level}${i.result?' · '+i.result:''}</span><em>${i.fav?'★ ':''}${i.done?'✓':''}</em></button>`).join(''):'<p class="empty">Aquí se guardan los WODs que empiezas, marcas o das a favorito. El generador evita repetir los últimos.</p>'}</div>
<button class="tiny" data-a="exp">Exportar datos (JSON)</button>`;
}
function render(){
  $('#tabs').hidden=view==='wod';
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
  $('#app').className=view==='wod'?'wodp':'';
  $('#app').innerHTML=view==='home'?home():view==='cl'?cls():view==='hist'?hist():wodView();
  if(view==='home'){const o=$('.hs .on');if(o)o.parentNode.scrollLeft=o.offsetLeft-90;}
}
const go=v=>{view=v;window.scrollTo(0,0);render();};
const open=w=>{cur=w;if(view!=='wod')back=view;view='wod';window.scrollTo(0,0);render();};
function ensure(){let it=find(cur.id);if(!it){it=cur;S.items.unshift(it);}return it;}
function toggle(key){const it=ensure();it[key]=!it[key];if(key==='done')it.doneAt=it.done?Date.now():null;
  if(!it.fav&&!it.done&&!it.started)S.items=S.items.filter(i=>i!==it);save();render();}
function sheet(){const s=$('#sheet');s.hidden=false;
  s.innerHTML=`<div class="sh"><h2>Material disponible</h2><div class="chips">${Object.entries(EQUIP).map(([k,l])=>`<button data-eq="${k}" class="${S.equip.includes(k)?'on':''}">${l}</button>`).join('')}</div><p class="note">Sin material solo salen ejercicios con peso corporal.</p><button class="gen st" data-a="shut">Listo</button></div>`;}
// Temporizador
const beep=(f=880,d=.15)=>{try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.value=.25;o.start();o.stop(ac.currentTime+d);}catch{}};
const fm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
function startTimer(w){
  const it=ensure();it.started=true;save();
  T={w,down:['amrap','emom','int'].includes(w.kind),total:w.minutes*60,t0:Date.now()+10000,paused:null,min:-1,iv:setInterval(tick,200)};
  try{navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{});}catch{}
  const t=$('#timer');t.dataset.k=kk(w.kind);t.hidden=false;$('#tp').textContent='Pausa';beep(440,.05);tick();
}
function tick(){
  if(!T||T.paused)return; const w=T.w,e=(Date.now()-T.t0)/1000;
  if(e<0){$('#tt').textContent=Math.ceil(-e);$('#tl').textContent='Prepárate';$('#ts').textContent=w.title;return;}
  if(e>=T.total){clearInterval(T.iv);$('#tt').textContent=fm(T.total);$('#tl').textContent='Tiempo';$('#ts').textContent='¡Fin! Apunta tu resultado.';beep(660,.6);T.end=true;$('#tp').textContent='Hecho ✓';return;}
  if(w.iv){const c=(w.iv.work+w.iv.rest)*60,b=Math.floor(e/c),p=e-b*c,wk=p<w.iv.work*60,r=wk?w.iv.work*60-p:c-p,ph=b*2+(wk?0:1);
    $('#tt').textContent=fm(Math.ceil(r));$('#tl').textContent=`Bloque ${b+1}/${w.iv.nb} · ${wk?'Trabajo':'Descanso'}`;$('#ts').textContent=wk?w.blocks[0].lines.join(' · '):'Respira';
    if(ph!==T.min){T.min=ph;beep(wk?1000:600);}return;}
  $('#tt').textContent=fm(T.down?Math.ceil(T.total-e):e);$('#tl').textContent=T.down?'Quedan':`Tiempo (cap ${w.minutes} min)`;
  const m=Math.floor(e/60);
  if(w.kind==='emom'&&w.stations){$('#ts').textContent=`Min ${m+1}: ${w.stations[m%w.stations.length]}`;if(m!==T.min){T.min=m;beep(m?880:1000);}}
  else $('#ts').textContent=w.blocks.map(b=>b.lines.join(' · ')).join(' | ');
}
function stopTimer(done){if(T){clearInterval(T.iv);T=null;}try{wl&&wl.release();}catch{}$('#timer').hidden=true;
  if(done&&!(find(cur.id)||{}).done)return toggle('done');render();}

document.addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(t.id==='tp'){if(!T)return;if(T.end)return stopTimer(true);if(T.paused){T.t0+=Date.now()-T.paused;T.paused=null;t.textContent='Pausa';}else{T.paused=Date.now();t.textContent='Seguir';}return;}
  if(t.id==='tx')return stopTimer(false);
  if(d.view)return go(d.view);
  if(d.min){S.minutes=+d.min;save();return render();}
  if(d.fmt){S.fmt=d.fmt;save();return render();}
  if(d.lv){S.level=+d.lv;save();return render();}
  if(d.hf){hf=d.hf;return render();}
  if(d.eq){S.equip=S.equip.includes(d.eq)?S.equip.filter(x=>x!==d.eq):[...S.equip,d.eq];save();return sheet();}
  if(d.cl)return open(fromClassic(CLASSICS.find(c=>c.n===d.cl),S.level));
  if(d.open){const it=find(d.open);if(it)open(it);return;}
  switch(d.a){
    case'sex':S.sex=S.sex?0:1;save();return render();
    case'mat':return sheet();
    case'shut':$('#sheet').hidden=true;return render();
    case'gen':{const recent=S.items.slice(0,6).flatMap(i=>i.names||[]),m=S.rnd?TIMES[Math.floor(Math.random()*TIMES.length)]:S.minutes;back='home';return open(generate({...S,minutes:m,recent}));}
    case'back':return go(back);
    case'timer':return startTimer(cur);
    case'fav':case'done':return toggle(d.a);
    case'del':S.items=S.items.filter(i=>i.id!==cur.id);save();return go(back);
    case'share':{const x=text(cur);return(navigator.share?navigator.share({text:x}):navigator.clipboard.writeText(x)).catch(()=>{});}
    case'exp':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S.items,null,2)],{type:'application/json'}));a.download='wods.json';a.click();}
  }
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.rnd!==undefined){S.rnd=t.checked;save();return render();}
  if(t.dataset.f){const it=cur&&find(cur.id);if(it){it[t.dataset.f]=t.value;save();}}});
render();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});let r=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!r&&!T){r=true;location.reload();}});}
