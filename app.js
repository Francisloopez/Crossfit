const $ = s => document.querySelector(s);
const KEY = 'wods.v1';
const def = {equip:[], level:1, minutes:30, fmt:'random', items:[]};
let S; try { S = {...def, ...JSON.parse(localStorage.getItem(KEY)||'{}')}; } catch { S = {...def}; }
let view = 'gen', current = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const fmtNames = {random:'Aleatorio',chipper:'Chipper',amrap:'AMRAP',emom:'EMOM'};

const seg = (name, opts, sel) => `<div class="seg" data-name="${name}">` + opts.map(([v,l]) =>
  `<button data-v="${v}" class="${String(v)===String(sel)?'on':''}">${l}</button>`).join('') + '</div>';

function wodCard(w){
  const inList = S.items.find(i=>i.id===w.id) || w;
  return `<article class="card" data-id="${w.id}">
    <h3>${w.title} · ${w.minutes} min</h3><div class="sub">${w.level}. ${w.sub}</div>
    ${w.blocks.map(b=>(b.h?`<div class="blk">${b.h}</div>`:'')+`<ul>${b.lines.map(l=>`<li>${l}</li>`).join('')}</ul>`).join('')}
    ${inList.date?`<div class="sub">Hecho el ${inList.date}</div>`:''}
    <div class="act"><button data-a="fav" class="${inList.fav?'on':''}">${inList.fav?'Favorito ✓':'Favorito'}</button>
    <button data-a="done" class="${inList.done?'on':''}">${inList.done?'Hecho ✓':'Marcar hecho'}</button></div>
  </article>`;
}

function render(){
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on', b.dataset.view===view));
  let h = '<h1>WOD largo</h1>';
  if (view==='gen'){
    h += `<h2>Material</h2><div class="row">` + Object.entries(EQUIP).map(([k,l])=>
      `<button class="chip ${S.equip.includes(k)?'on':''}" data-eq="${k}">${l}</button>`).join('') + '</div>'
      + `<h2>Nivel</h2>` + seg('level', LEVELS.map((l,i)=>[i,l]), S.level)
      + `<h2>Tiempo</h2>` + seg('minutes', [20,30,40].map(m=>[m,m+' min']), S.minutes)
      + `<h2>Formato</h2>` + seg('fmt', Object.entries(fmtNames), S.fmt)
      + `<button class="primary" id="go">${current?'Generar otro':'Generar WOD'}</button>`
      + (current ? wodCard(current) : '');
  } else {
    const list = S.items.filter(i => view==='fav' ? i.fav : i.done);
    h += list.length ? list.map(wodCard).join('') : `<p class="empty">${view==='fav'?'Aún no tienes favoritos. Genera un WOD y márcalo.':'Aún no has marcado ningún WOD como hecho.'}</p>`;
    h += `<button class="tiny" id="exp">Exportar datos (JSON)</button>`;
  }
  $('#app').innerHTML = h;
}

function toggle(id, key){
  let it = S.items.find(i=>i.id===id);
  if (!it){ it = {...current}; S.items.unshift(it); }
  it[key] = !it[key];
  if (key==='done') it.date = it.done ? new Date().toLocaleDateString('es-ES') : null;
  if (current && current.id===id) Object.assign(current, {fav:it.fav, done:it.done, date:it.date});
  if (!it.fav && !it.done) S.items = S.items.filter(i=>i!==it);
  save(); render();
}

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.view){ view = t.dataset.view; return render(); }
  if (t.dataset.eq){ const k=t.dataset.eq; S.equip = S.equip.includes(k)?S.equip.filter(x=>x!==k):[...S.equip,k]; save(); return render(); }
  const g = t.closest('.seg');
  if (g){ const n=g.dataset.name, v=t.dataset.v; S[n] = (n==='fmt')?v:Number(v); save(); return render(); }
  if (t.id==='go'){ current = generate(S); return render(); }
  if (t.dataset.a){ return toggle(t.closest('.card').dataset.id, t.dataset.a); }
  if (t.id==='exp'){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S.items,null,2)],{type:'application/json'}));
    a.download = 'wods.json'; a.click();
  }
});
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
