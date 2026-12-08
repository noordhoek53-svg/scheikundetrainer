'use strict';
/* Deel "zelftest" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/zelftest.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- Zelftest TP2 (3e klas) ----------
   11 vragen: 3 ontleedbare stoffen, 3 niet-ontleedbare stoffen, 2 reactievergelijkingen (instap en gemiddeld),
   2 systematische namen en 1 som over overmaat en ondermaat. Alles open vragen, geen meerkeuze.
   Pas aan het eind zie je wat goed en fout was. Bewaard in S.toets, zodat een halve toets blijft staan. */
const TOETS_INFO='Deze zelftest test een deel van wat je moet weten voor de toets in TP2. Gebruik hem niet als oefentoets: in de echte toets kunnen onderdelen zitten die in deze zelftest niet voorkomen.';
function toetsMake(){
  const qs=[];
  const list=(topic,n)=>{ const all=shuffle(items(topic).slice()).slice(0,n), T=TOPICS[topic];
    all.forEach((it,k)=>{ const dir=T.dirs[(k+Math.floor(Math.random()*2))%2][0]; const q=buildQ(topic,it,dir,'type'); qs.push({t:'list',topic,q,given:''}); }); };
  list('ontl',3); list('niet',3);
  [['A','Instap'],['B','Gemiddeld']].forEach(([lv,name])=>{ const str=pick(EQS[lv]); const e=eqParse(str); qs.push({t:'eq',lv:name,str,given:Array(e.L.length+e.R.length).fill('')}); });
  list('sys',2);
  const M=mvGen2(pick(MV_R.filter(R=>R.nr===2)));
  qs.push({t:'mv',story:M.story,ask:M.ask,ans:M.ans,uitleg:M.guide.slice(1,-1).map(g=>g.ok),given:''});
  return qs;
}
function toetsOk(x){
  if(x.t==='list') return !!x.given.trim() && checkAns(x.q,x.given);
  if(x.t==='eq'){ const sol=eqSolve(x.str); return !!sol && x.given.every((v,i)=>(v===''?1:+v)===sol[i] && (v===''||/^\d+$/.test(v))); }
  if(x.t==='mv'){ const n=calcParse(x.given); return !!n && mvJudge(n,{ans:x.ans,wrongs:[]}).type==='ok'; }
  return false;
}
function toetsSave(){
  const T=S.toets; if(!T || T.phase!=='ask') return;
  const x=T.qs[T.i];
  if(x.t==='eq') x.given=x.given.map((_,i)=>{ const el=document.querySelector(`.coef[data-i="${i}"]`); return el? el.value.replace(/\D/g,'').replace(/^0+/,'') : x.given[i]; });
  else { const el=document.getElementById('tans'); if(el) x.given=el.value; }
}
function toetsInfo(){
  modalOpener=document.activeElement;
  const go2=S.toets&&S.toets.phase==='ask';
  document.getElementById('layer').insertAdjacentHTML('beforeend',`<div class="overlay" data-act="closeModal"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt" class="section-h">Zelftest TP2</h2><p>${TOETS_INFO}</p>
    <p class="muted">11 vragen: 3 ontleedbare stoffen, 3 niet-ontleedbare stoffen, 2 reactievergelijkingen, 2 systematische namen en 1 som over overmaat en ondermaat. Pas aan het eind zie je wat goed is.</p>
    <div class="btns row"><button class="btn ghost" data-act="closeModal">Terug</button>${go2?`<button class="btn ghost" data-act="toetsResume">Verder waar je was</button>`:''}<button class="btn" data-act="toetsStart">${go2?'Nieuwe zelftest':'Start de zelftest'}</button></div></div></div>`);
  document.querySelector('.overlay:not(.closing) .btn:last-child').focus();
}
function toetsStart(){ closeModal(); S.toets={qs:toetsMake(),i:0,phase:'ask'}; go({name:'toets'}); }
function toetsNav(d){
  const T=S.toets; toetsSave();
  if(d>0 && T.i===T.qs.length-1){ T.phase='done'; T.score=T.qs.filter(toetsOk).length; meld({soort:'toets3',goed:T.score,fout:T.qs.length-T.score}); toetsTeller(T.score,T.qs.length-T.score); save(); go({name:'toets'},'next'); return; }
  T.nsel=null; T.i=Math.max(0,Math.min(T.qs.length-1,T.i+d)); save(); go({name:'toets'},d>0?'next':'back');
}
/* Een voltooide toets telt mee in de teller bovenaan (Goed/Fout/Totaal) van de leerling zelf. Alleen lokaal:
   de server krijgt alleen de aparte toetsmelding, niet de gewone antwoordtellers of de Wall of Fame. */
function toetsTeller(goed,fout){ S.counter.goed+=goed; S.counter.fout+=fout; }
Object.assign(ACT,{
  toetsEqLeeg:()=>{ const T=S.toets, x=T&&T.phase==='ask'&&T.qs[T.i]; if(!x||x.t!=='eq') return; x.given=x.given.map(()=>''); T.nsel=null; save(); render({still:true}); }
});
function vToetsQ(x){ const T=S.toets;
  if(x.t==='list'){ const q=x.q, ph=q.ansFormula?'Formule':'Naam';
    const kind={ontl:'Ontleedbare stof',niet:'Niet-ontleedbare stof',sys:'Systematische naamgeving'}[x.topic];
    return `<p class="muted tk">${kind}</p><p class="ask">${h(q.ask)}</p><div class="big${q.promptFormula?'':' name'}">${q.promptFormula?fmt(q.prompt):h(q.prompt)}</div>
    <label class="vh" for="tans">Jouw antwoord</label><input id="tans" class="tin" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" autocomplete="off" placeholder="${ph}" value="${h(x.given)}" data-autofocus>
    ${q.ansFormula?'<p class="help">Typ cijfers gewoon achter de letters, bijvoorbeeld H2O.</p>':''}`; }
  if(x.t==='eq'){ const e=eqParse(x.str), sp=[...e.L,...e.R], nL=e.L.length;
    const terms=sp.map((f,i)=>`${i===nL?'<span class="op">→</span>':i>0?'<span class="op">+</span>':''}<span class="term"><input class="coef${x.given[i]!==''?' filled':''}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="Coëfficiënt voor ${h(f)}" placeholder="·" value="${h(x.given[i])}"><span>${fmt(f)}${e.P[i]?`<span class="ph">(${e.P[i]})</span>`:''}</span></span>`).join('');
    return `<p class="muted tk">Reactievergelijking, niveau ${x.lv.toLowerCase()}</p><p class="ask">Maak de vergelijking kloppend</p><div class="eq">${terms}</div>
    <div class="tiles" aria-label="Coëfficiënten">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" class="ntile" data-tile="${n}" aria-pressed="${T.nsel===n}" aria-label="Coëfficiënt ${n}">${n}</button>`).join('')}</div>
    <p class="help">Sleep een getal naar een vakje, of tik een getal en dan een vakje. Typen kan ook. Een leeg vakje telt als 1.</p>
    <div class="btns row"><button type="button" class="btn ghost" data-act="toetsEqLeeg">Maak alles leeg</button></div>`; }
  return `<p class="muted tk">Massaverhouding: overmaat en ondermaat</p><p class="mvstory">${x.story}</p><p class="ask">${x.ask}</p>
    <div class="tinrow"><label class="vh" for="tans">Jouw antwoord in gram</label><input id="tans" class="tin" inputmode="decimal" autocomplete="off" placeholder="Antwoord" value="${h(x.given)}" data-autofocus><span class="unit">g</span></div>
    ${vRekenmachine()}`;
}
function toetsAnswer(x){
  if(x.t==='list') return x.q.ansFormula? fmt(x.q.answer) : h(x.q.answer);
  if(x.t==='eq'){ const e=eqParse(x.str), sp=[...e.L,...e.R], sol=eqSolve(x.str)||[]; return sp.map((f,i)=>`${i===e.L.length?' → ':i?' + ':''}${sol[i]>1?sol[i]+' ':''}${fmt(f)}`).join(''); }
  return `${nlAns(x.ans)}&nbsp;g`;
}
function toetsGiven(x){
  if(x.t==='eq'){ if(x.given.every(v=>v==='')) return '<i>niets ingevuld</i>'; const e=eqParse(x.str), sp=[...e.L,...e.R]; return sp.map((f,i)=>`${i===e.L.length?' → ':i?' + ':''}${x.given[i]&&x.given[i]!=='1'?x.given[i]+' ':''}${fmt(f)}`).join(''); }
  if(!String(x.given).trim()) return '<i>niets ingevuld</i>';
  return x.t==='list'&&x.q.ansFormula? fmt(norm(x.given)) : h(x.given)+(x.t==='mv'?'&nbsp;g':'');
}
function vToets(){
  const T=S.toets; if(!T) return vHome();
  if(T.phase==='done'){
    const n=T.qs.length, sc=T.score;
    const rows=T.qs.map((x,k)=>{ const ok=toetsOk(x), q=x.t==='list'?`${h(x.q.ask)} ${x.q.promptFormula?fmt(x.q.prompt):h(x.q.prompt)}`:x.t==='eq'?`Maak kloppend (${x.lv.toLowerCase()})`:x.ask;
      return `<li class="trow ${ok?'good':'bad'}"><span class="tnum">${k+1}</span><div class="tbody"><p class="tq">${q}</p><p>Jouw antwoord: <b>${toetsGiven(x)}</b></p>${ok?'':`<p>Goed antwoord: <b>${toetsAnswer(x)}</b></p>`}${!ok&&x.t==='mv'?`<details class="tuit"><summary>Bekijk de uitwerking</summary>${x.uitleg.map(u=>`<p>${u}</p>`).join('')}</details>`:''}</div><span class="pill ${ok?'good':'bad'}">${ok?TICK+'Goed':'Fout'}</span></li>`; }).join('');
    return `${backBtn('Beginpagina','home')}<h1 class="title-l">Uitslag zelftest TP2</h1>
    <section class="panel tscore"><span class="tbig">${sc}<small>/${n}</small></span><p>${sc===n?'Alles goed. Knap gedaan!':sc>=Math.ceil(n*.7)?'Goed bezig! Kijk hieronder wat er nog fout ging.':'Kijk hieronder wat er fout ging en oefen die onderdelen nog eens.'}</p></section>
    <ol class="tlist">${rows}</ol>
    <p class="help">${TOETS_INFO}</p>
    <div class="btns row"><button class="btn ghost" data-act="home">Naar de beginpagina</button><button class="btn" data-act="toetsStart">Nieuwe zelftest</button></div>`;
  }
  const x=T.qs[T.i], last=T.i===T.qs.length-1;
  return `<div class="qhead">${backBtn('Beginpagina','home')}<span class="prog">Vraag ${T.i+1} van ${T.qs.length}</span></div>
  <div class="tbar" aria-hidden="true">${T.qs.map((_,k)=>`<i class="${k<T.i?'on':k===T.i?'cur':''}"></i>`).join('')}</div>
  <form class="qcard tcard" data-form="toets" autocomplete="off">${vToetsQ(x)}
    <div class="btns row">${T.i>0?'<button type="button" class="btn ghost" data-act="toetsPrev">Vorige</button>':''}<button type="submit" class="btn">${last?'Klaar, bekijk de uitslag':'Volgende'}</button></div>
  </form>
  <p class="help">Je ziet pas aan het eind wat goed is. Je antwoorden blijven bewaard als je tussendoor stopt.</p>`;
}

