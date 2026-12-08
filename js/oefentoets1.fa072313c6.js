'use strict';
/* Deel "oefentoets1" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/oefentoets-klas1.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- Oefentoets 1e klas ----------
   13 vragen, elke keer andere: 2 faseovergangen, 3 elementen (de 39 van klas 1), 2 begrippen (NOVA H2 en WBDDU H1),
   4 reactievergelijkingen kloppend maken (2 instap, 2 gemiddeld) en 2 keer dichtheid berekenen.
   Alles open vragen. Pas aan het eind zie je wat goed en fout was. Werkt zoals de zelftest TP2 (zelftest.js),
   maar met een eigen opslag (S.ot1), zodat de twee toetsen elkaar niet in de weg zitten. Een voltooide toets
   wordt gemeld met {s:'t',g:goed,f:fout}; de docentenpagina toont alleen die aparte teller (niet in de gewone
   goed/fout-tellers of de Wall of Fame). Gebruikt functies uit de delen quiz, rekenen en begrippen. */
const OT1_INFO='Deze oefentoets heeft 13 vragen over de stof van de 1e klas. Elke keer krijg je andere vragen. Pak je rekenmachine erbij.';
const OT1_SOORTEN='2 vragen over faseovergangen, 3 over elementen, 2 begrippen, 4 reactievergelijkingen kloppend maken en 2 keer dichtheid berekenen.';
// De zes faseovergangen, met goedgekeurde schrijfwijzen (zoals in de leskaarten) en een situatie waarin het woord zelf niet staat.
const OT1_FASEN = [
  {n:'smelten',from:'vast',to:'vloeibaar',acc:['smelten'],sit:'Een chocoladereep in je broekzak wordt zacht en vloeibaar.'},
  {n:'stollen',from:'vloeibaar',to:'vast',acc:['stollen','stolling'],sit:'Vloeibaar kaarsvet druipt langs een kaars naar beneden en wordt hard.'},
  {n:'verdampen',from:'vloeibaar',to:'gas',acc:['verdampen','verdamping'],sit:'Natte was aan de waslijn wordt droog.'},
  {n:'condenseren',from:'gas',to:'vloeibaar',acc:['condenseren','condensatie'],sit:'Na het douchen zitten er kleine waterdruppeltjes op de koude spiegel.'},
  {n:'sublimeren',from:'vast',to:'gas',acc:['sublimeren','sublimatie'],sit:'Droogijs (vaste koolstofdioxide) wordt meteen een gas, zonder eerst vloeibaar te worden.'},
  {n:'rijpen',from:'gas',to:'vast',acc:['rijpen','rijping','desublimeren','desublimatie'],sit:'Op een koude ochtend zit er een laagje ijs op de autoruit. Het ijs is direct uit de waterdamp in de lucht ontstaan.'}
];
// Begrippen die niet in de toets komen: dubbel (moleculen = molecuul) of als open vraag niet eenduidig genoeg.
const OT1_BEG_NIET = ['k1_moleculen','k1_molform','k1_conc'];
const ot1Norm = s => String(s).trim().toLowerCase().replace(/\s+/g,' ');
/* Elke categorie loopt door de hele lijst heen voordat een vraag terugkomt (bewaard in S.ot1Pot, per browser).
   Zo krijgt een leerling die de toets vaker maakt steeds andere vragen. Is een lijst op, dan wordt hij opnieuw
   geschud; de vragen van de vorige toets komen dan achteraan. Verdwijnt er een vraag uit de lijst, dan valt hij weg. */
function ot1Trek(soort,alle,n){
  const pot=S.ot1Pot||(S.ot1Pot={}), P=pot[soort]||(pot[soort]={rest:[],vorige:[]});
  P.rest=P.rest.filter(k=>alle.includes(k));
  const uit=[];
  while(uit.length<n){
    if(!P.rest.length){ const nieuw=shuffle(alle.filter(k=>!uit.includes(k))); P.rest=[...nieuw.filter(k=>!P.vorige.includes(k)),...nieuw.filter(k=>P.vorige.includes(k))]; if(!P.rest.length) break; }
    const k=P.rest.shift(); if(!uit.includes(k)) uit.push(k);
  }
  P.vorige=uit.slice();
  return uit;
}
function ot1Make(){
  const qs=[];
  // 2 faseovergangen: twee verschillende, één met de pijl (vast → vloeibaar) en één met een situatie
  const [f1,f2]=ot1Trek('fase',OT1_FASEN.map(f=>f.n),2).map(n=>OT1_FASEN.find(f=>f.n===n));
  shuffle(['pijl','sit']).forEach((mode,k)=>{ const f=k?f2:f1; qs.push({t:'fase',mode,n:f.n,from:f.from,to:f.to,sit:f.sit,acc:f.acc,given:''}); });
  // 3 elementen: naam → symbool of symbool → naam
  const el=items('elem');
  ot1Trek('elem',el.map(it=>it.key),3).map(k=>el.find(it=>it.key===k)).forEach(it=>{ const dir=pick(['n2s','s2n']); qs.push({t:'list',topic:'elem',q:buildQ('elem',it,dir,'type'),given:''}); });
  // 2 begrippen: omschrijving → begrip
  const kaarten=[...BEG_CARDS.nova2,...BEG_CARDS.wbddu1].filter(c=>!OT1_BEG_NIET.includes(c[0]));
  ot1Trek('beg',kaarten.map(c=>c[0]),2).map(id=>kaarten.find(c=>c[0]===id)).forEach(c=>qs.push({t:'beg',id:c[0],term:c[1],acc:c[2],def:c[3],given:''}));
  // 4 reactievergelijkingen: 2 instap en 2 gemiddeld, alle vier verschillend
  [['A','Instap'],['B','Gemiddeld']].forEach(([lv,name])=>ot1Trek('eq'+lv,EQS[lv],2).forEach(str=>{ const e=eqParse(str); qs.push({t:'eq',lv:name,str,given:Array(e.L.length+e.R.length).fill('')}); }));
  // 2 keer dichtheid: elke keer een nieuw voorwerp met nieuwe getallen. Eén keer massa en volume gegeven, één keer eerst het volume uitrekenen
  [d1GenRho(pick([1,2])), d1GenCom(1,false,false)].forEach(M=>qs.push({t:'d1',story:M.story,ask:M.ask,ans:M.ans,uitleg:M.guide.map(g=>`<b>${g.n}:</b> ${g.ok}`),given:''}));
  return qs;
}
function ot1Ok(x){
  if(x.t==='fase') return x.acc.includes(ot1Norm(x.given));
  if(x.t==='list') return !!x.given.trim() && checkAns(x.q,x.given);
  if(x.t==='beg') return begOk({term:x.term,acc:x.acc},x.given);
  if(x.t==='eq'){ const sol=eqSolve(x.str); return !!sol && x.given.every((v,i)=>(v===''?1:+v)===sol[i] && (v===''||/^\d+$/.test(v))); }
  if(x.t==='d1'){ const n=calcParse(x.given); return !!n && mvJudge(n,{ans:x.ans,wrongs:[]}).type==='ok'; }
  return false;
}
function ot1Save(){
  const T=S.ot1; if(!T || T.phase!=='ask') return;
  const x=T.qs[T.i];
  if(x.t==='eq') x.given=x.given.map((_,i)=>{ const el=document.querySelector(`.coef[data-i="${i}"]`); return el? el.value.replace(/\D/g,'').replace(/^0+/,'') : x.given[i]; });
  else { const el=document.getElementById('tans'); if(el) x.given=el.value; }
}
function ot1Info(){
  modalOpener=document.activeElement;
  const go2=S.ot1&&S.ot1.phase==='ask';
  document.getElementById('layer').insertAdjacentHTML('beforeend',`<div class="overlay" data-act="closeModal"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="mt">
    <h2 id="mt" class="section-h">Oefentoets 1e klas</h2><p>${OT1_INFO}</p>
    <p class="muted">${cap(OT1_SOORTEN)} Pas aan het eind zie je wat goed is.</p>
    <div class="btns row"><button class="btn ghost" data-act="closeModal">Terug</button>${go2?`<button class="btn ghost" data-act="ot1Resume">Verder waar je was</button>`:''}<button class="btn" data-act="ot1Start">${go2?'Nieuwe oefentoets':'Start de oefentoets'}</button></div></div></div>`);
  document.querySelector('.overlay:not(.closing) .btn:last-child').focus();
}
function ot1Start(){ closeModal(); S.ot1={qs:ot1Make(),i:0,phase:'ask'}; save(); go({name:'toets1'}); }
function ot1Nav(d){
  const T=S.ot1; if(!T || T.phase!=='ask') return; ot1Save();
  if(d>0 && T.i===T.qs.length-1){ T.phase='done'; T.score=T.qs.filter(ot1Ok).length; meld({soort:'toets1',goed:T.score,fout:T.qs.length-T.score}); S.counter.goed+=T.score; S.counter.fout+=T.qs.length-T.score; save(); go({name:'toets1'},'next'); return; }
  T.nsel=null; T.i=Math.max(0,Math.min(T.qs.length-1,T.i+d)); save(); go({name:'toets1'},d>0?'next':'back');
}
Object.assign(ACT,{
  ot1EqLeeg:()=>{ const T=S.ot1, x=T&&T.phase==='ask'&&T.qs[T.i]; if(!x||x.t!=='eq') return; x.given=x.given.map(()=>''); T.nsel=null; save(); render({still:true}); }
});
const ot1Input=(x,ph)=>`<label class="vh" for="tans">Jouw antwoord</label><input id="tans" class="tin" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" autocomplete="off" placeholder="${ph}" value="${h(x.given)}" data-autofocus>`;
function vOt1Q(x){ const T=S.ot1;
  if(x.t==='fase') return x.mode==='pijl'
    ? `<p class="muted tk">Faseovergangen</p><p class="ask">Hoe heet deze faseovergang?</p><div class="big name">${h(x.from)} → ${h(x.to)}</div>${ot1Input(x,'Faseovergang')}`
    : `<p class="muted tk">Faseovergangen</p><p class="mvstory">${h(x.sit)}</p><p class="ask">Welke faseovergang is dit?</p>${ot1Input(x,'Faseovergang')}`;
  if(x.t==='list'){ const q=x.q;
    return `<p class="muted tk">Elementen</p><p class="ask">${h(q.ask)}</p><div class="big${q.promptFormula?'':' name'}">${q.promptFormula?fmt(q.prompt):h(q.prompt)}</div>${ot1Input(x,q.ansFormula?'Symbool':'Naam')}
    ${q.ansFormula?'<p class="help">Let op hoofdletters en kleine letters, bijvoorbeeld Fe.</p>':''}`; }
  if(x.t==='beg') return `<p class="muted tk">Begrippen</p><p class="ask">Welk begrip hoort bij deze omschrijving?</p><p class="mvstory">${h(x.def)}</p>${ot1Input(x,'Begrip')}`;
  if(x.t==='eq'){ const e=eqParse(x.str), sp=[...e.L,...e.R], nL=e.L.length;
    const terms=sp.map((f,i)=>`${i===nL?'<span class="op">→</span>':i>0?'<span class="op">+</span>':''}<span class="term"><input class="coef${x.given[i]!==''?' filled':''}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="Coëfficiënt voor ${h(f)}" placeholder="·" value="${h(x.given[i])}"><span>${fmt(f)}</span></span>`).join('');
    return `<p class="muted tk">Reactievergelijking, niveau ${x.lv.toLowerCase()}</p><p class="ask">Maak de vergelijking kloppend</p><div class="eq">${terms}</div>
    <div class="tiles" aria-label="Coëfficiënten">${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" class="ntile" data-tile="${n}" aria-pressed="${T.nsel===n}" aria-label="Coëfficiënt ${n}">${n}</button>`).join('')}</div>
    <p class="help">Sleep een getal naar een vakje, of tik een getal en dan een vakje. Typen kan ook. Een leeg vakje telt als 1.</p>
    <div class="btns row"><button type="button" class="btn ghost" data-act="ot1EqLeeg">Maak alles leeg</button></div>`; }
  return `<p class="muted tk">Dichtheid berekenen</p><p class="mvstory">${x.story}</p><p class="ask">${x.ask}</p>
    <div class="tinrow"><label class="vh" for="tans">Jouw antwoord in g/cm³</label><input id="tans" class="tin" inputmode="decimal" autocomplete="off" placeholder="Antwoord" value="${h(x.given)}" data-autofocus><span class="unit">g/cm³</span></div>
    ${vRekenmachine()}`;
}
function ot1Answer(x){
  if(x.t==='fase') return h(x.n);
  if(x.t==='list') return x.q.ansFormula? fmt(x.q.answer) : h(x.q.answer);
  if(x.t==='beg') return h(x.term);
  if(x.t==='eq'){ const e=eqParse(x.str), sp=[...e.L,...e.R], sol=eqSolve(x.str)||[]; return sp.map((f,i)=>`${i===e.L.length?' → ':i?' + ':''}${sol[i]>1?sol[i]+' ':''}${fmt(f)}`).join(''); }
  return `${nlAns(x.ans)}&nbsp;g/cm³`;
}
function ot1Given(x){
  if(x.t==='eq'){ if(x.given.every(v=>v==='')) return '<i>niets ingevuld</i>'; const e=eqParse(x.str), sp=[...e.L,...e.R]; return sp.map((f,i)=>`${i===e.L.length?' → ':i?' + ':''}${x.given[i]&&x.given[i]!=='1'?x.given[i]+' ':''}${fmt(f)}`).join(''); }
  if(!String(x.given).trim()) return '<i>niets ingevuld</i>';
  return x.t==='list'&&x.q.ansFormula? fmt(norm(x.given)) : h(x.given)+(x.t==='d1'?'&nbsp;g/cm³':'');
}
function ot1Vraag(x){
  if(x.t==='fase') return x.mode==='pijl' ? `Hoe heet de faseovergang ${h(x.from)} → ${h(x.to)}?` : `${h(x.sit)} Welke faseovergang is dit?`;
  if(x.t==='list') return `${h(x.q.ask)} ${x.q.promptFormula?fmt(x.q.prompt):h(x.q.prompt)}`;
  if(x.t==='beg') return `Begrip: ${h(x.def)}`;
  if(x.t==='eq') return `Maak kloppend (${x.lv.toLowerCase()})`;
  return 'Dichtheid berekenen: '+x.ask;
}
// Uitleg bij een fout antwoord
function ot1Uitleg(x){
  if(x.t==='fase'){ const v=ot1Norm(x.given);
    const extra = NEAR_OT1[v]&&NEAR_OT1[v][0]===x.n ? ' '+NEAR_OT1[v][1] : '';
    return `<p>${cap(x.n)}: ${h(x.from)} → ${h(x.to)}.${extra}</p>`; }
  if(x.t==='list') return `<p>${explainQ(x.q)}</p>`;
  if(x.t==='beg'){ const g=begNorm(x.given), d=g?Math.min(...[x.term,...x.acc].map(a=>lev(g,begNorm(a)))):99; return d>0&&d<=2?'<p>Bijna goed: let op de spelling.</p>':''; }
  if(x.t==='d1') return `<details class="tuit"><summary>Bekijk de uitwerking</summary>${x.uitleg.map(u=>`<p>${u}</p>`).join('')}</details>`;
  return '';
}
const NEAR_OT1 = {koken:['verdampen','Koken is verdampen bij het kookpunt.'], bevriezen:['stollen','Bevriezen is het stollen van water.'], vriezen:['stollen','Bij vriezen stolt water.'], ontdooien:['smelten','Ontdooien is smelten.'], 'beslaan':['condenseren','Beslaan is condenseren.'], drogen:['verdampen','Bij drogen verdampt het water.']};
function vOt1(){
  const T=S.ot1; if(!T || !T.qs) return vHome();
  if(T.phase==='done'){
    const n=T.qs.length, sc=T.score;
    const rows=T.qs.map((x,k)=>{ const ok=ot1Ok(x);
      return `<li class="trow ${ok?'good':'bad'}"><span class="tnum">${k+1}</span><div class="tbody"><p class="tq">${ot1Vraag(x)}</p><p>Jouw antwoord: <b>${ot1Given(x)}</b></p>${ok?'':`<p>Goed antwoord: <b>${ot1Answer(x)}</b></p>${ot1Uitleg(x)}`}</div><span class="pill ${ok?'good':'bad'}">${ok?TICK+'Goed':'Fout'}</span></li>`; }).join('');
    return `${backBtn('Beginpagina','home')}<h1 class="title-l">Uitslag oefentoets 1e klas</h1>
    <section class="panel tscore"><span class="tbig">${sc}<small>/${n}</small></span><p>${sc===n?'Alles goed. Knap gedaan!':sc>=Math.ceil(n*.7)?'Goed bezig! Kijk hieronder wat er nog fout ging.':'Kijk hieronder wat er fout ging en oefen die onderdelen nog eens.'}</p></section>
    <ol class="tlist">${rows}</ol>
    <div class="btns row"><button class="btn ghost" data-act="home">Naar de beginpagina</button><button class="btn" data-act="ot1Start">Nieuwe oefentoets</button></div>`;
  }
  const x=T.qs[T.i], last=T.i===T.qs.length-1;
  return `<div class="qhead">${backBtn('Beginpagina','home')}<span class="prog">Vraag ${T.i+1} van ${T.qs.length}</span></div>
  <div class="tbar" aria-hidden="true">${T.qs.map((_,k)=>`<i class="${k<T.i?'on':k===T.i?'cur':''}"></i>`).join('')}</div>
  <form class="qcard tcard" data-form="toets1" autocomplete="off">${vOt1Q(x)}
    <div class="btns row">${T.i>0?'<button type="button" class="btn ghost" data-act="ot1Prev">Vorige</button>':''}<button type="submit" class="btn">${last?'Klaar, bekijk de uitslag':'Volgende'}</button></div>
  </form>
  <p class="help">Je ziet pas aan het eind wat goed is. Je antwoorden blijven bewaard als je tussendoor stopt.</p>`;
}
