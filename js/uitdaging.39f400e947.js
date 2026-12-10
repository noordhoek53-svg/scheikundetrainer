'use strict';
/* Deel "uitdaging" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/uitdaging-118.js, src/js/onderdelen/natuurkundigen.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- 118-elementenuitdaging ---------- */
function startChallenge(limit){
  const zs=shuffle(PT_SYM.map((_,i)=>i+1));
  S.ch={limit,queue:zs.slice(1),cur:zs[0],asked:0,correct:0,errors:0,seen:[],phase:'ask',given:null,status:'playing',opts:chOptions(zs[0],'n2s')};
  go({name:'ch'});
}
function chOptions(z,dir){
  const ans = dir==='n2s'? PT_SYM[z-1] : PT_NAME[z-1];
  const pool = (dir==='n2s'? PT_SYM : PT_NAME).filter(v=>v!==ans);
  const ranked = pool.map(v=>({v,s:sim(ans,v,dir==='n2s'?'sym':'name')+Math.random()*1.6})).sort((a,b)=>b.s-a.s).map(o=>o.v);
  return shuffle([ans,...shuffle(ranked.slice(0,6)).slice(0,3)]);
}
function chDir(){ return S.ch.asked%2===0 ? 'n2s' : 's2n'; }
function answerChallenge(given){
  const C=S.ch, z=C.cur, dir=chDir(), sym=PT_SYM[z-1], name=PT_NAME[z-1];
  const ok = given===(dir==='n2s'? sym : name);
  if(!C.seen.includes(z)){ C.seen.push(z); count(ok,'e118'); }
  C.given=given;
  if(ok){ C.correct++; C.phase='right'; }
  else { C.errors++; C.queue.splice(Math.min(3,C.queue.length),0,z); C.phase='wrong'; }
  if(C.correct>S.best118) S.best118=C.correct;
  if(C.errors>C.limit){ C.status='lost'; progCh(false); if(C.limit===0) chHardcoreEinde(C); }
  else if(ok && !C.queue.length){ C.status='won'; progCh(true); }
  save(); render();
  // Alle 118 goed: vuurwerk met zacht geluid en confetti. Het geluid moet starten tijdens de tik, dus fxAudio() staat hier.
  if(C.status==='won'){
    if(!reducedMotion()) fxAudio();
    const seq=navSeq;
    setTimeout(()=>{ if(navSeq===seq && S.screen.name==='ch' && S.ch===C){ fireworks(); confetti(); } else fxStopSound(); },450);
  }
  if(ok && C.status==='playing') setTimeout(()=>{ if(S.ch===C && C.phase==='right') nextChallenge(); },800);
  if(!ok && !(C.limit===0 && C.status==='lost')) shakeCard();
}
// Hardcore (0 fouten over): bij de eerste fout wordt het scherm rood en na 5 seconden gaat de app terug naar het
// startscherm. Beste score en voortgang blijven gewoon staan.
let hcLoopt=null;
function chHardcoreEinde(C){
  if(hcLoopt===C) return; hcLoopt=C;
  const seq=navSeq; C.terugOver=5;
  const tik=()=>{
    if(navSeq!==seq || S.ch!==C || S.screen.name!=='ch'){ hcLoopt=null; return; }   // leerling klikte zelf al weg
    if(C.terugOver<=0) hcLoopt=null;
    if(C.terugOver<=0){ go({name:'home'},'fade'); return; }
    const el=document.querySelector('.hc-tel'); if(el) el.textContent=C.terugOver;
    C.terugOver--; setTimeout(tik,1000);
  };
  setTimeout(tik,0);
}
function nextChallenge(){
  const C=S.ch; if(!C || C.status!=='playing' || C.phase==='ask') return;
  C.cur=C.queue.shift(); C.asked++; C.phase='ask'; C.given=null; C.opts=chOptions(C.cur,chDir());
  transition('next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}

/* ---------- 118-uitdaging ---------- */
function vChallengeSetup(){
  const C=S.ch, resumable=C && C.status==='playing';
  return `${vTopicHead('e118')}
  <button class="btn ghost wide" data-act="overview" data-arg="e118">Overzicht oefenstof</button>
  <div class="panel">
    <p>Alle 118 elementen komen in willekeurige volgorde. Je krijgt om en om de naam of het symbool en kiest het juiste antwoord uit vier. Een fout element komt terug na drie andere vragen.</p>
    <p class="help">Op een laptop kun je ook de cijfertoetsen 1 tot en met 4 gebruiken.</p>
    <p class="help"><b>Let op:</b> ga je tijdens een poging naar een ander scherm, dan is je poging voorbij. Je krijgt eerst een waarschuwing.</p>
    <div class="field"><span>Hoeveel fouten mag je maken?</span>
    <div class="seg">${[5,3,0].map(n=>`<button data-act="${resumable?'askRestart':'chStart'}" data-arg="${n}">${n?n+' fouten':'Hardcore'}</button>`).join('')}</div></div>
    <p class="help"><b>Hardcore:</b> één fout en je poging is meteen voorbij.</p>
    <p class="pill good" style="align-self:flex-start">Beste score: ${S.best118} / 118</p>
  </div>
  ${C && C.status==='verlopen'?`<p class="note-box" role="status">Je vorige poging is voorbij, omdat je de uitdaging verliet. Je stond op ${C.correct} goed. Start een nieuwe poging.</p>`:''}
  ${resumable?`<button class="btn lime wide" data-act="chResume">Hervat poging · ${C.correct} goed, ${C.limit===0?'hardcore':`nog ${C.limit-C.errors} ${C.limit-C.errors===1?'fout':'fouten'} over`}</button>`:''}
  ${vRoem()}`;
}
function vChallenge(){
  const C=S.ch;
  const head=`<div class="qhead">${backBtn(C.status==='playing'?'Stop poging':'Uitdaging','topic','e118')}<span class="prog">${C.correct}/118</span></div>
    <div class="stats two"><div class="stat good"><b>${C.correct}</b><span>elementen goed</span></div>${C.limit===0?`<div class="stat bad"><b>Hardcore</b><span>één fout en je bent af</span></div>`:`<div class="stat ${C.limit-C.errors<=1?'bad':''}"><b>${Math.max(0,C.limit-C.errors)}</b><span>fouten over (max ${C.limit})</span></div>`}</div>`;
  if(C.status==='lost' && C.limit===0){
    if(hcLoopt!==C) setTimeout(()=>chHardcoreEinde(C),0);   // ook na herladen van de pagina
    return `${head}<div class="hc-rood" role="alert"><div class="hc-in"><h2 class="title-l">Fout! Poging voorbij</h2>
      ${C.given!=null?`<p>${cap(chPromptText())} is <b>${chAnswerText()}</b>.<br>Jij koos ${h(C.given)}.</p>`:''}
      <p class="hc-score">${C.correct} goed · beste score ${S.best118}</p>
      <p>Terug naar het startscherm over <b class="hc-tel">${Math.max(1,C.terugOver??5)}</b> s</p>
      <button class="btn wide" data-act="home">Nu terug</button></div></div>`;
  }
  if(C.status!=='playing'){
    const won=C.status==='won';
    return `${head}<div class="qcard"><h2 class="title-l">${won?'Alle 118 goed!':'Poging voorbij'}</h2>
      <p>${won?(C.limit===0?'Je hebt het hele periodiek systeem uitgespeeld, zonder één fout!':'Je hebt het hele periodiek systeem uitgespeeld.'):`Je maakte ${C.errors} ${C.errors===1?'fout':'fouten'}. Bij deze limiet stopt de poging bij fout ${C.limit+1}.`}</p>
      <div class="score"><span class="n" data-count="${C.correct}">${C.correct}</span><span class="muted">elementen goed · beste score ${S.best118}</span></div>
      ${won?roemForm(C):''}
      ${!won&&C.given!=null?`<p class="note-box">Laatste vraag: ${chPromptText()} is <b>${chAnswerText()}</b>.</p>`:''}
      <button class="btn wide" data-act="topic" data-arg="e118">Nieuwe poging</button></div>`;
  }
  const z=C.cur, dir=chDir(), sym=PT_SYM[z-1], name=PT_NAME[z-1];
  let fb='';
  if(!C.opts){ C.opts=chOptions(z,dir); save(); }
  if(C.phase==='right') fb=`<div class="fb good" role="status"><strong>${TICK}Goed!</strong></div>`;
  if(C.phase==='wrong') fb=`<div class="fb bad" role="status"><strong>Helaas</strong><p>${dir==='n2s'?`Het symbool van ${h(name)} is <b>${h(sym)}</b>.`:`${h(sym)} is <b>${h(name)}</b>.`}</p><p class="yours">Jij koos ${h(C.given)}. Dit element komt straks terug.</p></div>
    <button class="btn wide" data-act="chNext" data-autofocus>Verder</button>`;
  return `${head}
  <div class="qcard" id="qcard">
    <p class="ask">${dir==='n2s'?'Wat is het symbool van':'Welk element is dit?'}</p>
    ${dir==='n2s'?`<div class="big name">${h(name)}</div>`:`<div class="ptile">${h(sym)}</div>`}
    ${optsBlock(C.opts,{formula:dir==='n2s',disabled:C.phase!=='ask',wrong:C.phase==='wrong'?[C.given]:[],right:C.phase!=='ask'?(dir==='n2s'?sym:name):null,act:'chPick'})}
    ${fb}
  </div>`;
}
function chPromptText(){ const C=S.ch, z=C.cur; return chDir()==='n2s'? `het symbool van ${h(PT_NAME[z-1])}` : h(PT_SYM[z-1]); }
function chAnswerText(){ const C=S.ch, z=C.cur; return chDir()==='n2s'? h(PT_SYM[z-1]) : h(PT_NAME[z-1]); }


/* ---------- Wall of Fame ----------
   Wie alle 118 elementen uitspeelt, mag een voornaam of bijnaam invullen. Die komt op de Wall of Fame
   bij het openen van de 118-uitdaging. De naam gaat naar /api/activiteit (soort "roem"). De server
   controleert of deze browser echt 118 antwoorden gaf, filtert scheldwoorden en bewaart alleen de
   naam en de datum. De docent kan namen verwijderen op de docentenpagina.
   Zonder telsysteem (bijvoorbeeld als los bestand) is de Wall of Fame er niet. */
const ROEM={list:null,t:0,busy:false,err:false,mine:[]};
const ROEM_ICON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/></svg>';
function roemOnline(){ return /^https?:$/.test(location.protocol); }
function roemLaad(force){
  if(!roemOnline() || ROEM.busy || (!force && ROEM.t && Date.now()-ROEM.t<60000)) return;
  ROEM.busy=true;
  fetch(API+'?roem=1',{cache:'no-store'})
    .then(r=>r.ok && (r.headers.get('content-type')||'').includes('json') ? r.json() : Promise.reject())
    .then(d=>{ ROEM.list=Array.isArray(d.roem)?d.roem.filter(x=>x&&typeof x.naam==='string'):[]; ROEM.err=false; })
    .catch(()=>{ ROEM.err=true; })
    .finally(()=>{ ROEM.busy=false; ROEM.t=Date.now(); const el=document.querySelector('.wof-namen'); if(el) el.innerHTML=roemInner(); });
}
function roemNamen(){
  const l=(ROEM.list||[]).slice().sort((a,b)=>(b.t||0)-(a.t||0));
  ROEM.mine.forEach(m=>{ if(!l.some(x=>x.naam===m.naam && Math.abs((x.t||0)-m.t)<120000)) l.unshift(m); });
  return l;
}
function roemInner(){
  const head=`<h3 class="wof-sub">Leerlingen</h3>`;
  if(!ROEM.list && !ROEM.mine.length) return head+`<p class="help">${ROEM.err?'De Wall of Fame kan nu niet geladen worden.':'Even laden…'}</p>`;
  const l=roemNamen();
  if(!l.length) return head+'<p class="help">Nog niemand heeft alle 118 elementen uitgespeeld. Word jij de eerste?</p>';
  const dag=t=>t?new Date(t).toLocaleDateString('nl-NL',{day:'numeric',month:'short'}):'';
  return head+`<ol class="wof-list">${l.slice(0,40).map(x=>`<li><span class="wof-n">${h(x.naam)}</span><span class="wof-d">${dag(x.t)}</span></li>`).join('')}</ol>`;
}
function vRoem(){
  if(!roemOnline()) return '';
  setTimeout(()=>roemLaad(),0);
  return `<section class="panel wof" aria-labelledby="wof-h"><h2 class="section-h wof-h" id="wof-h"><span class="wof-ic">${ROEM_ICON}</span>De Physics Wall of Fame</h2>
    <p class="help">Speel alle 118 elementen uit en zet je naam tussen deze beroemde natuurkundigen.</p>
    ${vNatuurkundigen()}<div class="wof-namen">${roemInner()}</div></section>`;
}
function roemForm(C){
  if(!roemOnline()) return '';
  if(C.roem==='saved') return `<div class="fb good" role="status"><strong>${TICK}Je staat op de Physics Wall of Fame</strong><p><b>${h(C.roemNaam)}</b> staat nu bij de 118-uitdaging.</p></div>`;
  return `<div class="wof-box">
    <p class="wof-q"><span class="wof-ic">${ROEM_ICON}</span><b>Zet je naam op de Physics Wall of Fame</b></p>
    <p class="help">Alleen je voornaam of een bijnaam. Geen achternaam.</p>
    <form class="typein" data-form="roem" autocomplete="off"><label class="vh" for="wofnaam">Voornaam of bijnaam</label><input id="wofnaam" maxlength="20" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Bijv. Sanne" value="${h(C.roemDraft||'')}"${C.roemErr?' data-autofocus':''}><button class="btn" type="submit"${C.roem==='busy'?' disabled':''}>${C.roem==='busy'?'Even geduld…':'Opslaan'}</button></form>
    ${C.roemErr?`<p class="wof-err" role="alert">${h(C.roemErr)}</p>`:''}
  </div>`;
}
function roemOpslaan(v){
  const C=S.ch; if(!C || C.status!=='won' || C.roem==='saved' || C.roem==='busy') return;
  const naam=String(v).normalize('NFC').replace(/\s+/g,' ').trim();
  C.roemDraft=naam;
  const err = naam.length<2||naam.length>20 ? 'Gebruik 2 tot 20 letters.'
    : !/^\p{L}[\p{L} '\-.]*$/u.test(naam) ? 'Gebruik alleen letters, zonder cijfers of andere tekens.' : null;
  const redraw=()=>{ save(); if(S.screen.name==='ch' && S.ch===C) render({still:true}); };
  if(err){ C.roemErr=err; redraw(); return; }
  C.roem='busy'; C.roemErr=null; redraw();
  // Eerst de verzamelde antwoorden versturen, zodat de server alle 118 antwoorden kent
  wachtrijNu().then(()=>fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({soort:'roem',naam,browser:BID})}))
    .then(r=>r.json().catch(()=>({})).then(d=>({ok:r.ok,d})))
    .then(({ok,d})=>{
      if(ok && d.opgeslagen){ C.roem='saved'; C.roemNaam=d.naam||naam; ROEM.mine.push({naam:C.roemNaam,t:d.t||Date.now()}); }
      else { C.roem=null; C.roemErr=(d&&d.fout)||'Opslaan lukte niet. Probeer het zo nog eens.';
        // De server kreeg nog niet alle antwoorden binnen: laat zien hoeveel, zodat leerling en docent weten wat er speelt
        if(d && Number.isInteger(d.geteld) && d.geteld<118) C.roemErr=`Nog niet al je antwoorden zijn aangekomen (${d.geteld} van 118). Wacht even en tik nog een keer op Opslaan. Lukt het niet, laat dit scherm dan aan je docent zien.`; }
    })
    .catch(()=>{ C.roem=null; C.roemErr='Opslaan lukte niet. Controleer je internet en probeer het nog eens.'; })
    .finally(redraw);
}
/* ---------- Bekende natuurkundigen bij de Physics Wall of Fame ----------
   Eigen, gestileerde poppetjes (geen foto's of bestaande afbeeldingen), getekend met SVG.
   Elk poppetje: huidskleur, kleding, haar of hoofddeksel en een paar kenmerken. */
const NK = [
  {naam:'Isaac Newton', wat:'zwaartekracht', skin:'#F1C9A5', coat:'#6B4A2F', bg:'#E7DCCB', stijl:'newton',
   geb:1643, gebPl:'Woolsthorpe, Engeland', leeftijd:84, overl:1727, overlPl:'Londen, Engeland',
   bekend:['De drie wetten van Newton over beweging en kracht','De gravitatiewet: waarom een appel valt en de maan om de aarde draait','Wit licht bestaat uit alle kleuren (proef met een prisma)','De spiegeltelescoop'],
   weet:'De eenheid van kracht, de newton (N), is naar hem genoemd.'},
  {naam:'Marie Curie', wat:'radioactiviteit', skin:'#F3D2B8', coat:'#2E2E33', bg:'#DCE6EC', stijl:'curie',
   geb:1867, gebPl:'Warschau, Polen', leeftijd:66, overl:1934, overlPl:'Passy, Frankrijk',
   bekend:['Bedacht het woord radioactiviteit','Ontdekte de elementen polonium en radium (met Pierre Curie)','Nobelprijs natuurkunde (1903) en scheikunde (1911)','Mobiele röntgenwagens in de Eerste Wereldoorlog'],
   weet:'Ze was de eerste vrouw met een Nobelprijs. Het element curium is naar haar en Pierre genoemd.'},
  {naam:'Albert Einstein', wat:'E = mc²', skin:'#EFC8A6', coat:'#7D8591', bg:'#E3E0F0', stijl:'einstein',
   geb:1879, gebPl:'Ulm, Duitsland', leeftijd:76, overl:1955, overlPl:'Princeton, Verenigde Staten',
   bekend:['De relativiteitstheorie: tijd en ruimte zijn niet voor iedereen gelijk','E = mc²: massa en energie zijn om te rekenen in elkaar','Het foto-elektrisch effect: licht bestaat uit pakketjes energie','Nobelprijs natuurkunde (1921)'],
   weet:'Het element einsteinium is naar hem genoemd.'},
  {naam:'Werner Heisenberg', wat:'onzekerheids­relatie', skin:'#F1CDB0', coat:'#2C3E63', bg:'#DDE8DA', stijl:'heisenberg',
   geb:1901, gebPl:'Würzburg, Duitsland', leeftijd:74, overl:1976, overlPl:'München, Duitsland',
   bekend:['Een van de grondleggers van de kwantummechanica','De onzekerheidsrelatie: je kunt plaats en snelheid van een deeltje nooit allebei precies weten','Nobelprijs natuurkunde (1932)'],
   weet:'Hij kreeg de Nobelprijs toen hij pas 31 jaar was.'},
  {naam:'Chien-Shiung Wu', wat:'bètaverval', skin:'#EBC49B', coat:'#2A7F8F', bg:'#F4DFD6', stijl:'wu',
   geb:1912, gebPl:'Liuhe, China', leeftijd:84, overl:1997, overlPl:'New York, Verenigde Staten',
   bekend:['Het Wu-experiment (1956) met bètaverval','Liet zien dat de natuur bij de zwakke kernkracht links en rechts niet gelijk behandelt','Eerste winnaar van de Wolfprijs voor natuurkunde (1978)'],
   weet:'Ze werd de "First Lady of Physics" genoemd. De Nobelprijs voor dit onderzoek ging in 1957 naar twee collega’s, niet naar haar.'},
  {naam:'C.V. Raman', wat:'verstrooiing van licht', skin:'#8D5A3B', coat:'#3B3B4A', bg:'#F3E7C4', stijl:'raman',
   geb:1888, gebPl:'Tiruchirappalli, India', leeftijd:82, overl:1970, overlPl:'Bangalore, India',
   bekend:['Het Raman-effect (1928): licht dat door moleculen wordt verstrooid, verandert een beetje van kleur','Nobelprijs natuurkunde (1930)','Onderzoek naar het geluid van muziekinstrumenten'],
   weet:'Hij was de eerste Aziaat met een Nobelprijs in de natuurwetenschappen. In India is 28 februari naar zijn ontdekking de Nationale Dag van de Wetenschap.'},
  {naam:'Abdus Salam', wat:'elektrozwakke kracht', skin:'#A8734F', coat:'#34405A', bg:'#D9EEE6', stijl:'salam',
   geb:1926, gebPl:'Jhang, nu Pakistan', leeftijd:70, overl:1996, overlPl:'Oxford, Engeland',
   bekend:['De elektrozwakke theorie: de elektromagnetische kracht en de zwakke kernkracht zijn twee kanten van één kracht','Nobelprijs natuurkunde (1979)','Richtte in Italië een instituut op voor natuurkundigen uit arme landen (ICTP, 1964)'],
   weet:'Hij was de eerste Pakistaan die een Nobelprijs won.'},
  {naam:'Katherine Johnson', wat:'banen van ruimtevaart', skin:'#6B4430', coat:'#B9506F', bg:'#E5E2F5', stijl:'johnson',
   geb:1918, gebPl:'White Sulphur Springs, Verenigde Staten', leeftijd:101, overl:2020, overlPl:'Newport News, Verenigde Staten',
   bekend:['Berekende met de hand de banen van de eerste Amerikaanse ruimtevluchten','Controleerde de baan van John Glenn rond de aarde (1962)','Rekende mee aan de vlucht van Apollo 11 naar de maan (1969)'],
   weet:'Als zwarte vrouw werkte ze bij NASA in een tijd van rassenscheiding. De film Hidden Figures (2016) gaat over haar en haar collega’s.'}
];
function nkSVG(p){
  const S=p.skin, eye='#2A1E18';
  const voor=[], na=[];   // voor: achter het hoofd, na: over het hoofd heen
  let kraag='', extra='';
  switch(p.stijl){
    case 'newton':   // lange witte krullenpruik, das (jabot)
      voor.push(`<path d="M23 31c-3-19 37-19 34 0 6 9 5 24-1 28l-3-19c-1-4-25-4-26 0l-3 19c-6-4-7-19-1-28z" fill="#ECE7DE"/>`,
        `<g fill="#DAD3C7"><circle cx="24" cy="44" r="4"/><circle cx="56" cy="44" r="4"/><circle cx="25" cy="52" r="4"/><circle cx="55" cy="52" r="4"/></g>`);
      na.push(`<path d="M27 29c1-13 25-13 26 0-5-6-21-6-26 0z" fill="#ECE7DE"/>`);
      kraag=`<path d="M36 55l4 9 4-9z" fill="#FFFFFF"/>`; break;
    case 'curie':    // haar opgestoken in een knot
      voor.push(`<circle cx="40" cy="15" r="6.5" fill="#4A3B33"/>`);
      na.push(`<path d="M27 31c-2-15 28-15 26 0-3-7-23-7-26 0z" fill="#4A3B33"/>`);
      kraag=`<path d="M34 56c2 3 10 3 12 0" stroke="#FFFFFF" stroke-width="2" fill="none"/>`; break;
    case 'einstein': // wild wit haar en een snor
      voor.push(`<path d="M22 34c-6-6-2-14 3-14-2-6 6-10 10-7 2-4 9-4 11 0 5-3 12 1 10 7 6 0 8 9 2 14 4 4 0 10-4 8l-30 0c-4 2-7-4-2-8z" fill="#F1F1EE"/>`);
      na.push(`<path d="M28 27c3-6 21-6 24 0-4-2-8-2-12-1-4-1-8-1-12 1z" fill="#F1F1EE"/>`);
      extra=`<path d="M34 38.5c2-2 4-1.5 6-.5 2-1 4-1.5 6 .5-1 2-4 2.5-6 1.5-2 1-5 .5-6-1.5z" fill="#E4E4E0"/>`;
      kraag=`<path d="M33 56l7 6 7-6" stroke="#5E6570" stroke-width="2" fill="none"/>`; break;
    case 'heisenberg': // net haar met een scheiding, pak met stropdas
      na.push(`<path d="M27 30c-1-13 26-15 26 0-2-4-8-7-15-7l-2 3c-3 0-6 1-9 4z" fill="#B88A5A"/>`);
      kraag=`<path d="M34 56l6 10 6-10z" fill="#FFFFFF"/><path d="M39 58h2l1 8-2 3-2-3z" fill="#8E2F3A"/>`; break;
    case 'wu':       // kort zwart haar, hoge kraag (qipao)
      voor.push(`<path d="M25 33c-2-18 32-18 30 0l1 13h-7V34H31v12h-7z" fill="#1F1A1A"/>`);
      na.push(`<path d="M26 32c-2-17 30-17 28 0-4-6-10-8-16-6-4 1-8 3-12 6z" fill="#1F1A1A"/>`);
      kraag=`<rect x="33" y="53" width="14" height="6" rx="3" fill="#226B79"/><circle cx="44" cy="62" r="1.3" fill="#F2D27A"/>`; break;
    case 'raman':    // tulband
      na.push(`<path d="M25 29c-1-13 30-13 30 0 0 2-1 4-3 4-4-3-20-3-24 0-2 0-3-2-3-4z" fill="#F1E3C3"/>`,
        `<path d="M29 23c6 3 16 3 22-1M27 28c8-3 18-3 26 0" stroke="#D8C49A" stroke-width="1.6" fill="none"/>`);
      kraag=`<path d="M34 56l6 7 6-7" stroke="#FFFFFF" stroke-width="2" fill="none"/>`; break;
    case 'salam':    // grijze baard en een muts (karakul)
      na.push(`<path d="M28 36c0 12 6 16 12 16s12-4 12-16c-2 4-4 6-6 6-2-2-10-2-12 0-2 0-4-2-6-6z" fill="#D9D9D6"/>`,
        `<path d="M28 24c0-6 24-6 24 0v4H28z" fill="#3A3A3A"/>`);
      extra=`<path d="M36 41.5c2 1.5 6 1.5 8 0" stroke="#7A4A35" stroke-width="1.4" fill="none"/>`;
      kraag=`<path d="M34 56l6 8 6-8z" fill="#FFFFFF"/>`; break;
    case 'johnson':  // kort krullend haar, bril en een parelketting
      na.push(`<g fill="#4B4B4B"><circle cx="30" cy="24" r="5"/><circle cx="37" cy="20" r="5.5"/><circle cx="44" cy="20" r="5.5"/><circle cx="51" cy="24" r="5"/><circle cx="27" cy="30" r="3.6"/><circle cx="53" cy="30" r="3.6"/></g>`);
      extra=`<g stroke="#2A1E18" stroke-width="1.3" fill="none"><circle cx="35" cy="33" r="3.6"/><circle cx="45" cy="33" r="3.6"/><path d="M38.6 33h2.8"/></g>`;
      kraag=`<g fill="#F7F3EA">${[30,33.5,37,40,43,46.5,50].map((x,i)=>`<circle cx="${x}" cy="${58+Math.abs(i-3)*-0.9+2.7}" r="1.5"/>`).join('')}</g>`; break;
  }
  const ogen = p.stijl==='johnson' ? `<circle cx="35" cy="33" r="1.4" fill="${eye}"/><circle cx="45" cy="33" r="1.4" fill="${eye}"/>`
    : `<circle cx="35" cy="33" r="1.6" fill="${eye}"/><circle cx="45" cy="33" r="1.6" fill="${eye}"/>`;
  return `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false"><rect width="80" height="80" rx="18" fill="${p.bg}"/>
    ${voor.join('')}
    <rect x="35" y="42" width="10" height="14" rx="4" fill="${S}"/>
    <path d="M13 80c0-17 11-24 27-24s27 7 27 24z" fill="${p.coat}"/>${kraag}
    <circle cx="27" cy="34" r="3" fill="${S}"/><circle cx="53" cy="34" r="3" fill="${S}"/>
    <ellipse cx="40" cy="33" rx="13" ry="15" fill="${S}"/>
    ${na.join('')}${ogen}
    <path d="M36 42c2 2 6 2 8 0" stroke="${eye}" stroke-width="1.4" fill="none" stroke-linecap="round"/>${extra}
  </svg>`;
}
function vNatuurkundigen(){
  return `<div class="nk-wrap"><ul class="nk-grid" aria-label="Bekende natuurkundigen">${NK.map((p,i)=>`<li><button class="nk" type="button" data-act="nkOpen" data-arg="${i}" aria-haspopup="dialog"><span class="nk-pic">${nkSVG(p)}</span><b>${h(p.naam)}</b><span class="nk-wat">${h(p.wat)}</span></button></li>`).join('')}</ul>
    <div class="nkcard" hidden role="dialog" aria-modal="false" aria-labelledby="nkc-name"></div></div>`;
}
function nkCardHTML(p){
  return `<div class="nkc-in"><div class="nkc-head"><span class="nkc-pic">${nkSVG(p)}</span><div class="nkc-t"><h3 id="nkc-name">${h(p.naam)}</h3><p>${p.geb} – ${p.overl}</p></div>
    <button class="nkc-x" type="button" data-act="nkClose" aria-label="Sluiten"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <dl class="nkc-data"><div><dt>Geboren</dt><dd><b>${p.geb}</b> · ${h(p.gebPl)}</dd></div><div><dt>Overleden</dt><dd><b>${p.overl}</b> · ${h(p.overlPl)}</dd></div><div><dt>Werd</dt><dd><b>${p.leeftijd}</b> jaar</dd></div></dl>
    <h4>Bekend van</h4><ul class="nkc-list">${p.bekend.map(b=>`<li>${h(b)}</li>`).join('')}</ul>
    <p class="nkc-weet"><b>Wist je dat?</b> ${h(p.weet)}</p></div>`;
}
let nkCur=null;
function nkOpen(i){
  const wrap=document.querySelector('.nk-wrap'); if(!wrap) return;
  const card=wrap.querySelector('.nkcard'), btn=wrap.querySelectorAll('.nk')[i], p=NK[i]; if(!card||!btn||!p) return;
  const was=!card.hidden && nkCur!=null;
  card.getAnimations().forEach(a=>a.cancel());
  card.innerHTML=nkCardHTML(p); card.hidden=false; card.style.setProperty('--nk-bg',p.bg); nkCur=i;
  if(!reducedMotion()){
    const from=btn.querySelector('.nk-pic').getBoundingClientRect(), to=card.getBoundingClientRect();
    if(was) card.firstElementChild.animate([{opacity:0},{opacity:1}],{duration:160});
    else {
      card.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`,opacity:.6},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
      card.firstElementChild.animate([{opacity:0},{opacity:1}],{duration:180,delay:120,fill:'backwards'});
    }
  }
  card.querySelector('.nkc-x').focus({preventScroll:true});
  const r=card.getBoundingClientRect(); if(r.bottom>innerHeight || r.top<0) card.scrollIntoView({block:'nearest',behavior:reducedMotion()?'auto':'smooth'});
}
function nkClose(){
  const wrap=document.querySelector('.nk-wrap'), card=wrap&&wrap.querySelector('.nkcard'); if(!card||card.hidden) return;
  const i=nkCur, btn=i!=null && wrap.querySelectorAll('.nk')[i]; nkCur=null;
  const done=()=>{ card.hidden=true; card.innerHTML=''; };
  if(btn) btn.focus({preventScroll:true});
  if(reducedMotion()||!btn){ done(); return; }
  const from=card.getBoundingClientRect(), to=btn.querySelector('.nk-pic').getBoundingClientRect();
  const a=card.animate([{transform:'none',opacity:1},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width})`,opacity:0}],{duration:220,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});
  a.onfinish=()=>{ done(); card.getAnimations().forEach(x=>x.cancel()); };
}
// Sluiten met Escape of door ernaast te klikken
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && nkCur!=null) nkClose(); });
document.addEventListener('click',e=>{ if(nkCur!=null && e.target.closest && !e.target.closest('.nkcard,.nk')) nkClose(); });
