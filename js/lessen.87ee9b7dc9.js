'use strict';
/* Deel "lessen" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/data/leskaarten-fasen-atoom.js, src/js/onderdelen/leskaarten.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- Oefenrondes fasen en atoombouw ---------- */
const FT = [
  {n:'smelten',from:'vast',to:'vloeibaar',acc:['smelten'],ex:'IJs dat smelt tot water.'},
  {n:'stollen',from:'vloeibaar',to:'vast',acc:['stollen','stolling'],ex:'Vloeibaar kaarsvet dat hard wordt.'},
  {n:'verdampen',from:'vloeibaar',to:'gas',acc:['verdampen','verdamping'],ex:'Een plas die opdroogt.'},
  {n:'condenseren',from:'gas',to:'vloeibaar',acc:['condenseren','condensatie'],ex:'Een spiegel die beslaat na het douchen.'},
  {n:'sublimeren',from:'vast',to:'gas',acc:['sublimeren','sublimatie'],ex:'Droogijs (vaste koolstofdioxide) dat direct gas wordt.'},
  {n:'rijpen',from:'gas',to:'vast',acc:['rijpen','rijping','desublimeren','desublimatie'],ex:'Rijp op een autoruit op een koude ochtend.'}
];
const NEAR = {koken:['verdampen','Koken is verdampen bij het kookpunt. De faseovergang heet verdampen.'], bevriezen:['stollen','Bevriezen is het stollen van water. De faseovergang heet stollen.'], vriezen:['stollen','Bij vriezen stolt water. De faseovergang heet stollen.'], ontdooien:['smelten','Ontdooien is smelten. De faseovergang heet smelten.']};
const VARIANT = {smelting:'smelten',stolling:'stollen',verdamping:'verdampen',condensatie:'condenseren',condensering:'condenseren',sublimatie:'sublimeren',rijping:'rijpen',desublimeren:'rijpen',desublimatie:'rijpen'};

const MOLS = {
  H2O:{name:'water',atoms:[['H',95,150],['H',205,150],['O',150,112]]},
  CO2:{name:'koolstofdioxide',atoms:[['O',82,118],['O',218,118],['C',150,118]]},
  NH3:{name:'ammoniak',atoms:[['H',92,140],['H',208,140],['H',150,170],['N',150,104]]},
  CH4:{name:'methaan',atoms:[['H',150,50],['H',86,118],['H',214,118],['H',150,184],['C',150,118]]},
  HCl:{name:'waterstofchloride',atoms:[['H',110,118],['Cl',176,118]]},
  SO2:{name:'zwaveldioxide',atoms:[['O',88,146],['O',212,146],['S',150,104]]}
};
const ATOM_NAME = {H:'waterstof',O:'zuurstof',C:'koolstof',N:'stikstof',Cl:'chloor',S:'zwavel'};

function mc(prompt, correct, wrong, explain, extra={}){ return Object.assign({t:'mc',prompt,correct,opts:shuffle([correct,...wrong]),explain},extra); }

const LESSONS = {
  fasen:[
    {id:'benoem',title:'Benoem de overgang',desc:'Typ de bijbehorende faseovergang.',make:()=>shuffle(FT).map(f=>({t:'type',ask:'Hoe heet deze faseovergang?',prompt:`${f.from} → ${f.to}`,acc:f.acc,answer:f.n,explain:`${cap(f.n)}: ${f.from} → ${f.to}. Bijvoorbeeld: ${f.ex.charAt(0).toLowerCase()+f.ex.slice(1)}`}))},
    {id:'paar',title:'Kies de twee fasen',desc:'Kies de beginfase en eindfase.',make:()=>shuffle(FT).map(f=>({t:'pair',ask:'Van welke fase naar welke fase?',prompt:cap(f.n),from:f.from,to:f.to,explain:`${cap(f.n)}: ${f.from} → ${f.to}. ${f.ex}`}))},
    {id:'water',title:'Water, smeltpunt en kookpunt',desc:'IJs, water, waterdamp en overgangstemperaturen.',make:()=>shuffle([
      mc('Bij welke temperatuur smelt ijs?','0 °C',['100 °C','−10 °C','4 °C'],'Het smeltpunt van water is 0 °C. Bij die temperatuur smelt ijs en stolt water.'),
      mc('Wat is het kookpunt van water?','100 °C',['0 °C','50 °C','80 °C'],'Bij normale luchtdruk kookt water bij 100 °C. Dat is het kookpunt.'),
      mc('In welke fase is water bij −15 °C?','vast',['vloeibaar','gas'],'−15 °C is lager dan het smeltpunt van 0 °C. Het water is dan vast: ijs.'),
      mc('In welke fase is water bij 60 °C?','vloeibaar',['vast','gas'],'60 °C ligt tussen het smeltpunt (0 °C) en het kookpunt (100 °C). Het water is dan vloeibaar.'),
      mc('Wat is waterdamp?','water in de gasfase',['kleine waterdruppeltjes','water in de vaste fase','lucht met veel zuurstof'],'Waterdamp is water als gas en is onzichtbaar. De wolkjes boven een pan zijn kleine druppeltjes: daar is de waterdamp al gecondenseerd.'),
      mc('Een plas bevriest. Welke faseovergang is dat?','stollen',['smelten','rijpen','condenseren'],'Vloeibaar water wordt vast ijs. Dat heet stollen. Het stolpunt van water is gelijk aan het smeltpunt: 0 °C.')
    ])}
  ],
  atoom:[
    {id:'molecuul',title:'Van molecuul naar atoom',desc:'Atoomsoorten, moleculen en atomen aanwijzen.',make:makeMolRound},
    {id:'kern',title:'Kern en elektronen',desc:'Atoommodel, element herkennen en fotonen.',make:()=>[
      {t:'tap',ask:'Aanwijzen',prompt:'Tik de kern aan.',model:{k:'he'},target:'kern',explain:'De kern is het kleine deel in het midden van het atoom. Daar zitten de protonen en de neutronen.'},
      {t:'tap',ask:'Aanwijzen',prompt:'Tik een elektron aan.',model:{k:'he'},target:'electron',explain:'Elektronen zijn de kleine blauwe deeltjes. Ze bewegen om de kern heen.'},
      mc('Welk element is dit? Tel de protonen in de kern.','helium (He)',['waterstof (H)','lithium (Li)','beryllium (Be)'],'In de kern zitten 2 protonen. Het atoomnummer is dus 2, en dat is helium (He).',{model:{k:'he'}}),
      mc('Wat bepaalt om welk element het gaat?','het aantal protonen',['het aantal neutronen','het aantal elektronen','de grootte van het atoom'],'Het aantal protonen is het atoomnummer. Elk element heeft een eigen atoomnummer.'),
      mc('Welke lading heeft een elektron?','negatief',['positief','geen lading'],'Een elektron is negatief geladen. In een neutraal atoom zijn er evenveel elektronen als protonen.'),
      mc('Wat is een foton?','een lichtdeeltje',['een deeltje in de kern','een positief elektron','een klein molecuul'],'Licht bestaat uit fotonen: kleine pakketjes energie.'),
      mc('Een elektron springt naar een baan dichter bij de kern. Wat zendt het atoom dan uit?','een foton (licht)',['een proton','een neutron','een molecuul'],'Dichter bij de kern heeft het elektron minder energie. De energie die overblijft, gaat weg als een foton.')
    ]},
    {id:'pn',title:'Protonen en neutronen',desc:'Kern aanwijzen op deeltjesniveau en ladingen.',make:()=>[
      {t:'tap',ask:'Aanwijzen',prompt:'Tik een proton aan.',model:{k:'he'},target:'proton',explain:'Protonen zijn de oranje deeltjes met een plus. Ze zitten in de kern.'},
      {t:'tap',ask:'Aanwijzen',prompt:'Tik een neutron aan.',model:{k:'he'},target:'neutron',explain:'Neutronen zijn de grijze deeltjes met een leeg midden. Ze zitten in de kern en hebben geen lading.'},
      mc('Welke lading heeft een proton?','positief',['negatief','geen lading'],'Een proton is positief geladen. Daarom staat er een plus in het model.'),
      mc('Welke lading heeft een neutron?','geen lading',['positief','negatief'],'Een neutron is neutraal: het heeft geen lading.'),
      mc('Een heliumatoom heeft 2 protonen en 2 elektronen. Wat is de totale lading?','0, het atoom is neutraal',['+2','−2','+4'],'2 positieve protonen en 2 negatieve elektronen heffen elkaar op. Het atoom is neutraal.'),
      mc('Waar zit bijna alle massa van een atoom?','in de kern',['in de elektronen','gelijk verdeeld over het atoom','tussen kern en elektronen'],'Een proton of neutron is bijna 2000 keer zo zwaar als een elektron. Bijna alle massa zit dus in de kern.')
    ]},
    {id:'quark',title:'Verder inzoomen op quarks',desc:'Up- en downquarks en elementaire deeltjes.',make:()=>[
      mc('Uit welke quarks bestaat een proton?','2 up en 1 down',['1 up en 2 down','3 up','3 down'],'Een proton is uud. De lading is +⅔ + ⅔ − ⅓ = +1.',{model:{k:'quark',p:'proton'}}),
      mc('Uit welke quarks bestaat een neutron?','1 up en 2 down',['2 up en 1 down','3 up','3 down'],'Een neutron is udd. De lading is +⅔ − ⅓ − ⅓ = 0.',{model:{k:'quark',p:'neutron'}}),
      {t:'tap',ask:'Aanwijzen',prompt:'Tik een downquark aan.',model:{k:'quark',p:'proton'},target:'down',explain:'De downquark heeft de letter d. Een proton heeft er één.'},
      mc('Welke lading heeft een upquark?','+⅔',['−⅓','+1','0'],'Een upquark heeft lading +⅔. Twee upquarks en één downquark geven samen +1: een proton.'),
      mc('Welke lading heeft een downquark?','−⅓',['+⅔','−1','0'],'Een downquark heeft lading −⅓. Eén upquark en twee downquarks geven samen 0: een neutron.'),
      mc('Welke deeltjes zijn elementair?','quarks en elektronen',['protonen en neutronen','atomen en moleculen','protonen en elektronen'],'Quarks en elektronen zijn, voor zover we weten, niet uit kleinere deeltjes opgebouwd. Protonen en neutronen bestaan uit quarks.',{note:'Elementair betekent: niet opgebouwd uit kleinere deeltjes.'})
    ]}
  ]
};
function makeMolRound(){
  const keys = Object.keys(MOLS);
  const m1 = pick(keys); const t1 = pick(types(m1));
  const m2 = pick(keys.filter(k=>k!==m1)); const t2 = pick(types(m2).filter(t=>t!==t1));
  const tap = (m,t)=>({t:'tap',ask:`Model van ${MOLS[m].name}, ${fmtTxt(m)}`,prompt:`Tik een ${ATOM_NAME[t]}atoom aan.`,model:{k:'mol',m},target:t,explain:`${cap(MOLS[m].name)} (${fmtTxt(m)}) bestaat uit ${atomList(m)}. Elk ${ATOM_NAME[t]}atoom (${t}) telt als goed.`});
  const pool = shuffle([
    mc('Wat is een molecuul?','een groepje atomen dat vast aan elkaar zit',['het kleinste deeltje in de kern','een ander woord voor element','een atoom zonder elektronen'],'Een molecuul is een groepje atomen dat aan elkaar vastzit. Water bestaat uit allemaal dezelfde watermoleculen.'),
    mc('Hoeveel atomen zitten er in één molecuul ammoniak, NH₃?','4',['3','2','1'],'Eén stikstofatoom en drie waterstofatomen: samen 4 atomen.'),
    mc('Hoeveel atoomsoorten zitten er in koolstofdioxide, CO₂?','2',['3','1','4'],'Koolstof en zuurstof: 2 atoomsoorten. In één molecuul zitten wel 3 atomen.'),
    mc('Wat is een atoomsoort?','alle atomen van één element, zoals alle zuurstofatomen',['een groepje atomen dat aan elkaar vastzit','een stof die je kunt ontleden','het aantal atomen in een molecuul'],'Alle atomen van hetzelfde element horen bij één atoomsoort. Zuurstofatomen zijn één atoomsoort.'),
    mc('Hoeveel atomen zitten er in één molecuul methaan, CH₄?','5',['4','2','1'],'Eén koolstofatoom en vier waterstofatomen: samen 5 atomen.')
  ]).slice(0,3);
  return [tap(m1,t1), pool[0], tap(m2,t2), pool[1], pool[2]];
  function types(m){ return [...new Set(MOLS[m].atoms.map(a=>a[0]))]; }
}
function atomList(m){ const c={}; MOLS[m].atoms.forEach(a=>c[a[0]]=(c[a[0]]||0)+1); return Object.entries(c).map(([e,n])=>`${n} ${ATOM_NAME[e]}atoom${n>1?'en':''}`).join(' en '); }

/* ---------- Leskaarten (fasen, atoom) ---------- */
function startLesson(topic, ids){
  const defs=LESSONS[topic].filter(r=>ids.includes(r.id));
  const qs=[]; defs.forEach(r=>r.make().forEach(q=>{ q.round=r.title; q.rid=r.id; qs.push(q); }));
  qs.forEach(q=>{ q.seen=false; q.firstOk=false; });
  lastBar=0;
  S.lesson={topic,ids,title: ids.length>1? 'Alle onderdelen' : defs[0].title,qs,queue:qs.map((_,i)=>i).slice(1),cur:0,phase:'ask',ok:null,done:0,sel:{},tap:null,given:null};
  go({name:'lesson',topic});
}
function answerLesson(ok, given){
  const L=S.lesson, q=L.qs[L.cur];
  if(!q.seen){ q.seen=true; count(ok,L.topic); q.firstOk=ok; }
  L.ok=ok; L.given=given??null; L.phase='feedback';
  if(ok) L.done++; else L.queue.splice(Math.min(3,L.queue.length),0,L.cur);
  save(); render();
  if(ok===false) shakeCard();
}
function nextLesson(){
  const L=S.lesson; if(!L || L.phase!=='feedback') return;
  L.phase='ask'; L.ok=null; L.sel={}; L.tap=null; L.given=null; L.near=null;
  if(!L.queue.length){ L.phase='end'; progLesson(L); } else L.cur=L.queue.shift();
  transition(L.phase==='end'?'fwd':'next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
function lessonTypeCheck(q,val){
  const v=val.trim().toLowerCase().replace(/\s+/g,' ');
  const ok = v===q.answer;
  let near=null;
  if(!ok && NEAR[v] && NEAR[v][0]===q.answer) near=NEAR[v][1];
  if(!ok && VARIANT[v]===q.answer) near=`Je bedoelt het goed, maar de faseovergang heet precies "${q.answer}".`;
  return {ok,near};
}

/* ---------- Modellen (SVG) ---------- */
function svgModel(m,L){
  const mark = part => { if(!L.tap) return ''; return L.tap.id===part ? (L.ok?' tapped-good':' tapped-bad') : ''; };
  if(m.k==='mol'){
    const M=MOLS[m.m]; const rad={H:24,O:34,C:34,N:34,Cl:40,S:38};
    const gr=Object.keys(ATOM_NAME).map(e=>`<radialGradient id="g${e}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="var(--atom-${e})" stop-opacity="1"/><stop offset="1" stop-color="var(--atom-${e})"/></radialGradient>`).join('');
    const atoms=M.atoms.map(([e,x,y],i)=>{ const r=rad[e], id='a'+i; const dark=['C','N','O','Cl'].includes(e);
      return `<g data-part="${e}" data-id="${id}" class="${mark(id)}" role="button" aria-label="atoom ${e}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${e})" stroke="var(--atom-stroke)" stroke-width="1.5"/><text class="atom-label" x="${x}" y="${y+7}" text-anchor="middle" font-size="${r>30?22:17}" fill="${dark?'#fff':'#1d2a24'}">${e}</text></g>`; }).join('');
    return `<svg viewBox="0 0 300 236" aria-label="Molecuulmodel van ${M.name}"><defs>${gr}</defs>${atoms}</svg>`;
  }
  if(m.k==='he'){
    const cx=150, cy=150, R=108;
    const el=[200,20].map((a,i)=>{ const x=cx+R*Math.cos(a*Math.PI/180), y=cy+R*Math.sin(a*Math.PI/180), id='e'+i;
      return `<g data-part="electron" data-id="${id}" class="${mark(id)}" role="button" aria-label="deeltje"><circle class="hit" cx="${x}" cy="${y}" r="24"/><circle cx="${x}" cy="${y}" r="9" fill="var(--electron)"/><text class="atom-label" x="${x}" y="${y+4}" text-anchor="middle" font-size="12" fill="#fff">−</text></g>`; }).join('');
    const nuc=[['proton',137,138],['neutron',163,138],['neutron',137,164],['proton',163,164]].map(([p,x,y],i)=>{ const id='n'+i;
      return p==='proton'
        ? `<g data-part="proton" data-id="${id}" class="${mark(id)}" role="button" aria-label="deeltje"><circle cx="${x}" cy="${y}" r="15" fill="var(--proton)"/><text class="atom-label" x="${x}" y="${y+6}" text-anchor="middle" font-size="18" fill="#3a1d00">+</text></g>`
        : `<g data-part="neutron" data-id="${id}" class="${mark(id)}" role="button" aria-label="deeltje"><circle cx="${x}" cy="${y}" r="11.5" fill="var(--surface)" stroke="var(--neutron)" stroke-width="7"/></g>`; }).join('');
    return `<svg viewBox="0 0 300 300" aria-label="Model van een heliumatoom"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 6"/>
      <g data-group="kern" data-id="kern" class="${mark('kern')}"><circle class="hit" cx="${cx}" cy="${cy}" r="44" data-part="kern"/>${nuc}</g>${el}</svg>`;
  }
  if(m.k==='quark'){
    const isP=m.p==='proton', qs=isP?['up','up','down']:['up','down','down'];
    const pos=[[150,108],[112,172],[188,172]];
    const qq=qs.map((t,i)=>{ const [x,y]=pos[i], id='q'+i;
      return `<g data-part="${t}" data-id="${id}" class="${mark(id)}" role="button" aria-label="quark"><circle cx="${x}" cy="${y}" r="30" fill="var(--${t})"/><text class="atom-label" x="${x}" y="${y+9}" text-anchor="middle" font-size="28" fill="#fff">${t[0]}</text></g>`; }).join('');
    return `<svg viewBox="0 0 300 290" aria-label="Model van een ${m.p}"><circle cx="150" cy="148" r="104" fill="var(--${isP?'proton':'neutron'}-soft)" stroke="var(--${isP?'proton':'neutron'})" stroke-width="3"/>${qq}<text x="150" y="282" text-anchor="middle" font-size="18" font-weight="700" fill="var(--muted)" font-family="var(--font-body)">${m.p}</text></svg>`;
  }
  return '';
}
const PART_NAME={electron:'een elektron',proton:'een proton',neutron:'een neutron',kern:'de kern',up:'een upquark',down:'een downquark',H:'een waterstofatoom (H)',O:'een zuurstofatoom (O)',C:'een koolstofatoom (C)',N:'een stikstofatoom (N)',Cl:'een chlooratoom (Cl)',S:'een zwavelatoom (S)'};

/* ---------- Leskaart-weergave ---------- */
function vLesson(){
  const L=S.lesson, T=TOPICS[L.topic];
  if(L.phase==='end'){
    const first=L.qs.filter(q=>q.firstOk).length;
    const idx=LESSONS[L.topic].findIndex(r=>r.id===L.ids[0]);
    const next=L.ids.length===1 ? LESSONS[L.topic][idx+1] : null;
    return `${backBtn('Oefenkeuzes','topic',L.topic)}
      <h1 class="title-l">${h(L.title)}: klaar</h1>
      <div class="score"><span class="n"><span data-count="${first}">${first}</span>/${L.qs.length}</span><span class="muted">in één keer goed</span></div>
      <div class="btns">
        ${next?`<button class="btn wide" data-act="lesson" data-arg="${L.topic}|${next.id}">Volgende: ${h(next.title)}</button>`:''}
        <div class="btns row"><button class="btn ${next?'ghost':''} wide" data-act="lesson" data-arg="${L.topic}|${L.ids.length>1?'all':L.ids[0]}">Opnieuw oefenen</button><button class="btn ghost wide" data-act="topic" data-arg="${L.topic}">Oefenkeuzes</button></div>
      </div>`;
  }
  const q=L.qs[L.cur], fbp=L.phase==='feedback';
  let body='';
  if(q.model) body+=`<div class="model">${svgModel(q.model,L)}</div>`;
  if(q.note) body+=`<p class="note-box">${h(q.note)}</p>`;
  if(q.t==='mc') body+=optsBlock(q.opts,{formula:false,disabled:fbp,wrong:fbp&&!L.ok&&L.given?[L.given]:[],right:fbp?q.correct:null,act:'lpick'});
  if(q.t==='type' && !fbp) body+=`<form class="typein" data-form="ltype" autocomplete="off"><label class="vh" for="lans">Jouw antwoord</label><input id="lans" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Faseovergang" data-autofocus><button class="btn" type="submit">Controleer</button></form>`;
  if(q.t==='pair'){
    const row=(k,label)=>`<div class="row"><span>${label}</span><div class="seg">${['vast','vloeibaar','gas'].map(f=>`<button data-act="psel" data-arg="${k}|${f}" aria-pressed="${L.sel[k]===f}" ${fbp?'disabled':''}>${f}</button>`).join('')}</div></div>`;
    body+=`<div class="pair">${row('from','Beginfase')}${row('to','Eindfase')}</div>`;
    if(!fbp) body+=`<button class="btn wide" data-act="pcheck" ${L.sel.from&&L.sel.to?'':'disabled'}>Controleer</button>`;
  }
  let fb='';
  if(fbp){
    let lead='';
    if(L.ok) lead='Goed!';
    else if(L.given==='__idk') lead='Geen probleem';
    else lead='Nog niet goed';
    let extra='';
    if(!L.ok && q.t==='tap' && L.given && L.given!=='__idk') extra=`<p>Je tikte ${PART_NAME[L.given]||'iets anders'} aan.</p>`;
    if(!L.ok && q.t==='type'){ extra=L.near?`<p>${h(L.near)}</p>`:`<p>Het antwoord is <b>${h(q.answer)}</b>.</p>`; }
    if(!L.ok && q.t==='mc') extra=`<p>Het antwoord is <b>${h(q.correct)}</b>.</p>`;
    if(!L.ok && q.t==='pair') extra=`<p>Het antwoord is <b>${q.from} → ${q.to}</b>.</p>`;
    fb=`<div class="fb ${L.ok?'good':'bad'}" role="status"><strong>${L.ok?TICK:''}${lead}</strong>${extra}<p>${h(q.explain)}</p>${L.ok?'':'<p class="yours">Deze vraag komt straks terug.</p>'}</div>
      <button class="btn wide" data-act="nextLesson" data-autofocus>Volgende</button>`;
  }
  const total=L.qs.length, pct=L.done/total*100, fromPct=lastBar; lastBar=pct;
  return `<div class="qhead">${backBtn('Oefenkeuzes','topic',L.topic)}<span class="prog" aria-label="${L.done} van ${total} goed">${L.done}/${total}</span></div>
  <div class="bar" aria-hidden="true"><i style="width:${pct}%;--from:${fromPct}%"></i></div>
  <div class="qcard" id="qcard">
    <p class="ask">${h(q.round)}</p>
    ${q.t==='type'?`<p class="ask" style="font-weight:400">${h(q.ask)}</p><div class="big">${h(q.prompt)}</div>`:
      q.t==='pair'?`<p class="ask" style="font-weight:400">${h(q.ask)}</p><div class="big name">${h(q.prompt)}</div>`:
      q.t==='tap'?`<p class="sub-note">${h(q.ask)}</p><div class="big name">${h(q.prompt)}</div>`:
      `<div class="big name" style="font-size:clamp(24px,6vw,30px)">${h(q.prompt)}</div>`}
    ${body}
    ${fb}
    ${fbp?'':'<button class="idk" data-act="idk">Ik weet het nog niet</button>'}
  </div>`;
}

