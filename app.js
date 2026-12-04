const $=s=>document.querySelector(s), KEY='wods.v1';
const def={equip:[],level:1,minutes:30,fmt:'random',items:[]};
let S; try{S={...def,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch{S={...def};}
let view='gen',current=null,T=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch{}};
const FM={random:'Aleatorio',...KINDS};
const seg=(n,o,sel)=>`<div class="seg" data-name="${n}">`+o.map(([v,l])=>`<button data-v="${v}" class="${String(v)===String(sel)?'on':''}">${l}</button>`).join('')+'</div>';
const li=l=>`<li>${l.replace(/^((?:Min \d+: )?)(\d+(?: cal| m| km)?)/,'$1<b>$2</b>')}</li>`;
const find=id=>S.items.find(i=>i.id===id);

function card(w){
  const it=find(w.id)||w, tag=KINDS[w.kind]||w.kind.toUpperCase();
  return `<article class="card" data-id="${w.id}" data-k="${w.kind}">
  <div class="badge">${w.classic?'Clásico · ':''}${w.minutes} min · ${w.level}</div>
  <h3>${w.title}</h3><div class="sub">${w.sub}</div>
  ${w.blocks.map(b=>(b.h?`<div class="blk">${b.h}</div>`:'')+`<ul>${b.lines.map(li).join('')}</ul>`).join('')}
  <details><summary>Calentamiento (6-8 min)</summary><ul>${w.warm.map(x=>`<li>${x}</li>`).join('')}</ul></details>
  <div class="act"><button class="go" data-a="timer">Empezar</button>
  <button data-a="fav" class="${it.fav?'on':''}">${it.fav?'★ Favorito':'☆ Favorito'}</button>
  <button data-a="done" class="${it.done?'on':''}">${it.done?'Hecho ✓':'Hecho'}</button></div>
  ${it.done?`<div class="log"><input data-f="result" placeholder="Resultado (tiempo / rondas)" value="${it.result||''}">
  <select data-f="rpe"><option value="">Esfuerzo</option>${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option ${it.rpe==n?'selected':''}>${n}</option>`).join('')}</select></div><div class="sub">Hecho el ${it.date}</div>`:''}
  <button class="tiny" data-a="share">Compartir o copiar</button></article>`;
}
function stats(){
  const d=S.items.filter(i=>i.done), wk=d.filter(i=>Date.now()-i.doneAt<6048e5).length;
  return `<div class="stats"><div class="stat"><b>${d.length}</b><span>hechos</span></div><div class="stat"><b>${d.reduce((a,i)=>a+i.minutes,0)}</b><span>minutos</span></div><div class="stat"><b>${wk}</b><span>esta semana</span></div></div>`;
}
function render(){
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
  let h='';
  if(view==='gen'){
    h=`<h1>WOD largo</h1><p class="lead">Elige tu material y genera la sesión.</p><h2>Material</h2><div class="row">`+Object.entries(EQUIP).map(([k,l])=>`<button class="chip ${S.equip.includes(k)?'on':''}" data-eq="${k}">${l}</button>`).join('')+'</div>'
    +'<h2>Nivel</h2>'+seg('level',LEVELS.map((l,i)=>[i,l]),S.level)+'<h2>Tiempo</h2>'+seg('minutes',[20,30,40].map(m=>[m,m+' min']),S.minutes)
    +'<h2>Formato</h2>'+seg('fmt',Object.entries(FM),S.fmt)+`<button class="primary" data-a="gen">${current?'Generar otro':'Generar WOD'}</button>`+(current?card(current):'');
  } else if(view==='cl'){
    h=`<h1>Clásicos</h1><p class="lead">Benchmarks de CrossFit para medir tu progreso. Se adaptan a tu nivel (${LEVELS[S.level]}).</p>`
    +CLASSICS.map(c=>`<article class="card" data-k="${c.k}"><h3>${c.n}</h3><div class="sub">${c.t}</div><ul>${(S.level>=2?c.rx:c.sc).map(li).join('')}</ul><div class="act"><button class="go" data-cl="${c.n}">Usar este WOD</button></div></article>`).join('');
  } else {
    const l=S.items.filter(i=>view==='fav'?i.fav:i.done);
    h=`<h1>${view==='fav'?'Favoritos':'Hechos'}</h1>`+(view==='done'?stats():'')+(l.length?l.map(card).join(''):`<p class="empty">${view==='fav'?'Aún no tienes favoritos.':'Aún no has marcado ningún WOD como hecho.'}</p>`)+'<button class="tiny" data-a="exp">Exportar datos (JSON)</button>';
  }
  $('#app').innerHTML=h;
}
function toggle(id,key){
  let it=find(id); if(!it){it={...current};S.items.unshift(it);}
  it[key]=!it[key];
  if(key==='done'){it.date=it.done?new Date().toLocaleDateString('es-ES'):null;it.doneAt=it.done?Date.now():null;}
  if(current&&current.id===id)Object.assign(current,{fav:it.fav,done:it.done,date:it.date,doneAt:it.doneAt});
  if(!it.fav&&!it.done)S.items=S.items.filter(i=>i!==it);
  save();render();
}
const text=w=>`${w.title} · ${w.minutes} min (${w.level})\n${w.sub}\n`+w.blocks.map(b=>(b.h?b.h+'\n':'')+b.lines.map(l=>'- '+l).join('\n')).join('\n');
// Temporizador
let ac,wl; const beep=(f=880,d=.15)=>{try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.value=.25;o.start();o.stop(ac.currentTime+d);}catch{}};
function startTimer(w){
  const down=w.kind==='amrap'||w.kind==='emom'; if(ac&&ac.state==='suspended')ac.resume();
  T={w,down,total:w.minutes*60,t0:Date.now()+10000,paused:null,min:-1,iv:setInterval(tick,200)};
  try{navigator.wakeLock.request('screen').then(x=>wl=x);}catch{}
  $('#timer').hidden=false; beep(440,.05); tick();
}
function tick(){
  if(!T)return; if(T.paused)return;
  const e=(Date.now()-T.t0)/1000, f=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  if(e<0){$('#tt').textContent=Math.ceil(-e);$('#tl').textContent='Prepárate';$('#ts').textContent=T.w.title;return;}
  if(e>=T.total){clearInterval(T.iv);$('#tt').textContent=f(T.total);$('#tl').textContent='Tiempo';$('#ts').textContent='¡Fin! Apunta tu resultado.';beep(660,.6);T.end=true;return;}
  $('#tt').textContent=f(T.down?T.total-e:e); $('#tl').textContent=T.down?'Quedan':`Tiempo (cap ${T.w.minutes} min)`;
  const m=Math.floor(e/60);
  if(T.w.kind==='emom'&&T.w.stations){const st=T.w.stations; $('#ts').textContent=`Min ${m+1}: ${st[m%st.length]}`; if(m!==T.min){T.min=m;beep(m?880:1000);}}
  else{$('#ts').textContent=T.w.blocks[0].lines.join(' · ');}
}
function stopTimer(){if(T){clearInterval(T.iv);T=null;}try{wl&&wl.release();}catch{}$('#timer').hidden=true;}

document.addEventListener('click',e=>{
  const t=e.target.closest('button'); if(!t)return; const d=t.dataset;
  if(d.view){view=d.view;return render();}
  if(d.eq){S.equip=S.equip.includes(d.eq)?S.equip.filter(x=>x!==d.eq):[...S.equip,d.eq];save();return render();}
  const g=t.closest('.seg'); if(g){const n=g.dataset.name;S[n]=n==='fmt'?d.v:Number(d.v);save();return render();}
  if(d.cl){current=fromClassic(CLASSICS.find(c=>c.n===d.cl),S.level);view='gen';return render();}
  if(t.id==='tp'){if(!T)return; if(T.paused){T.t0+=Date.now()-T.paused;T.paused=null;t.textContent='Pausa';}else{T.paused=Date.now();t.textContent='Seguir';}return;}
  if(t.id==='tx'){return stopTimer();}
  const a=d.a; if(!a)return; const id=(t.closest('.card')||{dataset:{}}).dataset.id;
  if(a==='gen'){current=generate(S);return render();}
  if(a==='timer'){return startTimer(find(id)||current);}
  if(a==='fav'||a==='done')return toggle(id,a);
  if(a==='share'){const w=find(id)||current;const x=text(w);return navigator.share?navigator.share({text:x}).catch(()=>{}):navigator.clipboard.writeText(x);}
  if(a==='exp'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S.items,null,2)],{type:'application/json'}));l.download='wods.json';l.click();}
});
document.addEventListener('change',e=>{const f=e.target.dataset.f; if(!f)return; const it=find(e.target.closest('.card').dataset.id); if(it){it[f]=e.target.value;save();}});
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
