'use strict';
/* Deel "rekenen" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/reactievergelijkingen.js, src/js/onderdelen/rekenen-dichtheid.js, src/js/onderdelen/rekenen-massaverhoudingen.js, src/js/onderdelen/rekenen-percentage.js, src/js/onderdelen/rekenen-molecuulmassa.js, src/js/onderdelen/rekenen-dichtheid-klas1.js, src/js/onderdelen/rekenen-weergave.js, src/js/onderdelen/rekenmachine.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- Reactievergelijkingen ---------- */
// eqParse en eqSolve staan in kern/hulpfuncties.js (ook nodig voor de tegels, de begrippentrainer en de zelftest)
function eqKey(topic,level){ return topic+':'+level; }
function eqState(topic,level){
  const k=eqKey(topic,level);
  if(!S.eq[k]) S.eq[k]={solo:0,helped:0,order:[],pos:0,shown:false};
  const st=S.eq[k];
  if(!st.hist) st.hist=Array(Math.min(st.solo,4)).fill('g');
  if(st.revealed==null) st.revealed=0;
  return st;
}
function revealEq(){
  const E=S.eqCur; if(!E || E.solved) return;
  const sol=eqSolve(E.str); if(!sol) return;
  const st=eqState(E.topic,E.level);
  if(E.checks===0){ count(false,E.topic); E.checks++; }
  E.coeffs=sol.map(v=>v===1?'':String(v));
  E.solved=true; E.revealed=true; E.result={type:'revealed'};
  st.hist.push('r'); st.revealed++;
  save(); render();
}
function levelDef(topic,level){ return TOPICS[topic].levels.find(l=>l[0]===level); }
function startEq(topic,level){
  const st=eqState(topic,level), list=EQS[levelDef(topic,level)[2]];
  // Nieuwe volgorde als de vorige op is, of als de lijst langer is geworden. De laatst geziene vergelijkingen
  // komen dan niet vooraan, zodat een leerling dezelfde vergelijking niet snel terugziet.
  if(st.pos>=st.order.length || st.order.length!==list.length){ st.order=eqNieuweVolgorde(list.length,st.order.slice(0,st.pos)); st.pos=0; }
  const idx=st.order[st.pos++], eq=eqParse(list[idx]);
  S.eqCur={topic,level,idx,str:list[idx],coeffs:Array(eq.L.length+eq.R.length).fill(''),checks:0,result:null,showWork:false,sel:null,solved:false};
  go({name:'eq',topic,level}, S.screen.name==='eq'?'next':undefined);
}
// Schudt 0..n-1. De laatste (hoogstens 15, of de helft) uit 'gezien' komen niet in het eerste deel van de nieuwe volgorde.
function eqNieuweVolgorde(n,gezien){
  const k=Math.min(15,Math.floor(n/2)), recent=new Set(gezien.filter(i=>i<n).slice(-k));
  const rest=shuffle([...Array(n).keys()].filter(i=>!recent.has(i))), r=shuffle([...recent]);
  // recente achter de eerste k nieuwe zetten, verder willekeurig
  const voor=rest.slice(0,k), na=shuffle(rest.slice(k).concat(r));
  return voor.concat(na);
}
function eqAnalyse(str,coeffs){
  const eq=eqParse(str), sp=[...eq.L,...eq.R], c=coeffs.map(v=>v===''?1:+v);
  const parsed=sp.map(parseFormula), els=[];
  parsed.forEach(p=>Object.keys(p).forEach(e=>{ if(!els.includes(e)) els.push(e); }));
  const rows=els.map(e=>{
    let l=0,r=0; const lw=[],rw=[];
    parsed.forEach((p,i)=>{ if(!p[e]) return; const v=c[i]*p[e]; if(i<eq.L.length){ l+=v; lw.push([c[i],sp[i],p[e]]); } else { r+=v; rw.push([c[i],sp[i],p[e]]); } });
    return {e,l,r,lw,rw,inL:lw.length,inR:rw.length};
  });
  const bal=rows.every(r=>r.l===r.r), g=c.reduce((a,b)=>gcd(a,b));
  return {eq,sp,c,rows,bal,g};
}
function checkEq(){
  const E=S.eqCur;
  if(E.coeffs.some(v=>v!=='' && (!/^\d+$/.test(v)||+v<1))){ E.result={type:'invalid'}; save(); render(); return; }
  const a=eqAnalyse(E.str,E.coeffs), st=eqState(E.topic,E.level);
  let type = a.bal ? (a.g>1 ? 'reduce' : 'ok') : 'wrong';
  if(E.checks===0) count(type==='ok',E.topic);
  E.checks++;
  if(type==='ok'){ E.solved=true; if(E.checks===1){ st.solo++; st.hist.push('g'); } else { st.helped++; st.hist.push('h'); if(!E.revealed) hintFix(E.topic); } }
  E.result={type,g:a.g};
  save(); render();
  if(type!=='ok') shakeCard();
}
function nextEq(){
  const E=S.eqCur; if(!E || !E.solved) return;
  const st=eqState(E.topic,E.level);
  if(st.solo>=4 && !st.shown){ st.shown=true; go({name:'eqdone',topic:E.topic,level:E.level}); return; }
  startEq(E.topic,E.level);
}
function setCoef(i,val){
  const E=eqDoel(); if(!E || E.solved) return;
  val=String(val).replace(/\D/g,'').replace(/^0+/,'').slice(0,2);
  E.coeffs[i]=val; save();
  const inp=document.querySelector(`.coef[data-i="${i}"]`);
  if(inp){ if(inp.value!==val) inp.value=val; inp.classList.toggle('filled',val!==''); inp.classList.remove('pop'); if(val!==''){ void inp.offsetWidth; inp.classList.add('pop'); } }
}

/* ---------- Reactievergelijkingen-weergave ---------- */
// Klas 3: eerst kiezen tussen kloppend maken en opstellen (scherm topic zonder deel), daarna de niveaus
function vEqKeuze(t){
  const T=TOPICS[t], O=TOPICS[T.opstellen];
  const kaart=(act,arg,tile,titel,uitleg)=>`<button class="card" data-act="${act}" data-arg="${arg}"><span class="tile" aria-hidden="true">${tf(tile)}</span><span class="body"><h3>${h(titel)}</h3><p>${h(uitleg)}</p></span><span class="chev">${ICON.chev}</span></button>`;
  return `${vTopicHead(t)}
  <div class="cards">${kaart('topic',t+'|kloppend','3O2',T.kloppendTitel,T.kloppendDoel+' Drie niveaus.')}${kaart('topic',T.opstellen,'2HCl',O.title,O.goal)}</div>`;
}
function vEqLevels(t){
  const T=TOPICS[t];
  if(T.opstellen && S.screen.deel!=='kloppend') return vEqKeuze(t);
  const kop = T.opstellen ? `${backBtn(T.title,'topic',t)}
  <div class="split tl"><div class="split-a tl-head">
  <div class="tl-title">${tileHTML(t)}<div style="min-width:0"><h1 class="title-l">${h(T.kloppendTitel)}</h1></div></div>
  <p class="lead">${h(T.kloppendDoel)}</p></div><div class="split-b">` : vTopicHead(t);
  return `${kop}
  <div class="cards">${T.levels.map(([id,name,list],i)=>{ const st=S.eq[eqKey(t,id)]||{solo:0,helped:0};
    const desc = (list==='A'?'Twee elementen en weinig stoffen per kant.':list==='B'?'Meer stoffen per kant.':'Haakjes en grotere coëfficiënten.');
    return `<button class="card" data-act="eqStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(eqTileFormula(t+':'+id,[list],7,list==='B'?['A']:list==='C'?['A','B']:[]))}</span><span class="body"><h3>${name}</h3><p>${desc}</p>${st.solo||st.helped||st.revealed?`<p><span class="pill good">${st.solo} zelfstandig</span> <span class="pill">${st.helped} met hulp</span>${st.revealed?` <span class="pill bad">${st.revealed} antwoord getoond</span>`:''}</p>`:''}</span><span class="chev">${ICON.chev}</span></button>`; }).join('')}</div>
  <p class="help">Na vier zelfstandig opgeloste vergelijkingen zie je het niveauoverzicht en kun je door naar het volgende niveau.</p>`;
}
function vEq(){
  const E=S.eqCur, st=eqState(E.topic,E.level), ld=levelDef(E.topic,E.level);
  const a=eqAnalyse(E.str,E.coeffs), nL=a.eq.L.length;
  const mis = E.result && E.result.type==='wrong' ? new Set(a.rows.filter(r=>r.l!==r.r).map(r=>r.e)) : null;
  const terms=a.sp.map((f,i)=>{
    const hasMis = mis && Object.keys(parseFormula(f)).some(e=>mis.has(e));
    return `${i===nL?'<span class="op">→</span>':i>0?'<span class="op">+</span>':''}<span class="term${hasMis?' mismatch':''}"><input class="coef${E.coeffs[i]!==''?' filled':E.solved?' done':''}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="Coëfficiënt voor ${h(f)}" placeholder="${E.solved?'':'·'}" value="${h(E.coeffs[i])}" ${E.solved?'disabled':''}><span>${fmt(f)}${E.topic==='reac3'&&a.eq.P[i]?`<span class="ph">(${a.eq.P[i]})</span>`:''}</span></span>`;
  }).join('');
  let fb='';
  const R=E.result;
  if(R){
    if(R.type==='invalid') fb=`<div class="fb hint"><strong>Alleen hele getallen</strong><p>Gebruik getallen vanaf 1. Een leeg vakje telt als 1.</p></div>`;
    if(R.type==='revealed') fb=`<div class="fb bad" role="status"><strong>Het antwoord</strong><p>Zo is de vergelijking kloppend. Een leeg vakje betekent 1. Tel per element na dat links en rechts gelijk zijn.</p>${countsTable(a,null)}${leesTerug(E.topic)}</div>
      <button class="btn wide" data-act="eqNext" data-autofocus>Naar de volgende vraag</button>`;
    if(R.type==='ok') fb=`<div class="fb ${E.checks===1?'good':'hint'}" role="status"><strong>${TICK}${E.checks===1?'Kloppend, in één keer!':'Kloppend, met hulp'}</strong><p>Links en rechts staan van elk element evenveel atomen.</p>${countsTable(a,null)}</div>
      <button class="btn wide" data-act="eqNext" data-autofocus>Volgende vergelijking</button>`;
    if(R.type==='reduce') fb=`<div class="fb hint" role="status"><strong>Het klopt, maar het kan kleiner</strong><p>Alle getallen zijn deelbaar door ${R.g}. Gebruik de kleinste gehele getallen.</p></div>`;
    if(R.type==='wrong'){
      const start=startElement(a);
      fb=`<div class="fb bad" role="status"><strong>Nog niet kloppend</strong><p>Begin met tellen bij <b>${start}</b> (${NAME_OF[start]}).</p>${countsTable(a,mis)}${leesTerug(E.topic)}</div>`;
    }
  }
  const hist=st.hist.slice(-16), empty=Math.max(0,4-st.solo), justIdx=E.solved?hist.length-1:-1;
  const dots=hist.map((d,i)=>`<i class="${d==='g'?'on':d==='h'?'hi':'red'}${i===justIdx?' just':''}"></i>`).join('')+'<i></i>'.repeat(empty);
  return `<div class="qhead">${backBtn('Niveaus','topic',E.topic+(TOPICS[E.topic].opstellen?'|kloppend':''))}<span class="prog-wrap"><span class="prog">${ld[1]}</span>${boekLabel(E.topic)}</span></div>
  <div class="navrow"><div class="dots" aria-label="${st.solo} van 4 zelfstandig opgelost, ${st.revealed} keer antwoord getoond">${dots}</div><span class="help">${st.solo} zelfstandig · ${st.helped} met hulp${st.revealed?` · ${st.revealed} antwoord getoond`:''}</span></div>
  <div class="qcard" id="qcard">
    <p class="ask">Maak de vergelijking kloppend</p>
    <div class="eq">${terms}</div>
    ${E.solved?'':`<div class="tiles" aria-label="Coëfficiënten">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="ntile" data-tile="${n}" aria-pressed="${E.sel===n}" aria-label="Coëfficiënt ${n}">${n}</button>`).join('')}</div>
    <p class="help">Sleep een getal naar een vakje, of tik een getal en dan een vakje. Typen kan ook. Een leeg vakje telt als 1.${E.topic==='reac3'?' De fasen staan er al bij en veranderen niet.':''}</p>
    <div class="btns row"><button class="btn ghost" data-act="eqClear">Maak alles leeg</button><button class="btn" data-act="eqCheck">Controleer</button></div>
    <button class="idk" data-act="eqReveal">Toon antwoord</button>`}
    ${fb}
  </div>`;
}
// Telt per stof: hoeveel atomen van elk element (coëfficiënt × aantal in de formule), daarna het totaal links en rechts
function countsTable(a,mis){
  const els=a.rows.map(r=>r.e), nL=a.eq.L.length;
  const kol=e=>mis&&mis.has(e)?' class="mis"':'';
  const stofRij=i=>{
    const p=parseFormula(a.sp[i]), c=a.c[i];
    return `<tr><th scope="row" class="stof">${c>1?`<b class="co">${c}</b> `:''}${fmt(a.sp[i])}</th>${els.map(e=>p[e]?`<td><b>${c*p[e]}</b><small>${c}&thinsp;×&thinsp;${p[e]}</small></td>`:'<td class="leeg" aria-label="geen">–</td>').join('')}</tr>`;
  };
  const kant=(naam,van,tot,som)=>`<tr class="kant"><th scope="rowgroup" colspan="${els.length+1}">${naam} van de pijl</th></tr>`
    +[...Array(tot-van).keys()].map(k=>stofRij(van+k)).join('')
    +`<tr class="som"><th scope="row">Totaal</th>${a.rows.map(r=>`<td${kol(r.e)}>${som(r)}</td>`).join('')}</tr>`;
  return `<div class="tablebox"><table class="counts per-stof"><thead><tr><th scope="col">Stof</th>${els.map(e=>`<th scope="col"${kol(e)}>${e}</th>`).join('')}</tr></thead>
  <tbody>${kant('Links',0,nL,r=>r.l)}${kant('Rechts',nL,a.sp.length,r=>r.r)}</tbody></table></div>
  <p class="counts-uitleg">Per stof: coëfficiënt × aantal atomen in de formule.</p>`;
}
function startElement(a){
  const bad=a.rows.filter(r=>r.l!==r.r);
  const simple=bad.filter(r=>r.inL===1&&r.inR===1);
  return (simple.find(r=>r.e!=='O'&&r.e!=='H') || simple.find(r=>r.e!=='O') || simple[0] || bad.find(r=>r.e!=='O'&&r.e!=='H') || bad[0]).e;
}
function vEqDone(t,level){
  const T=TOPICS[t], st=eqState(t,level), i=T.levels.findIndex(l=>l[0]===level), next=T.levels[i+1];
  return `${backBtn('Niveaus','topic',t+(TOPICS[t].opstellen?'|kloppend':''))}
  <h1 class="title-l">Niveau ${T.levels[i][1]} gehaald</h1>
  <div class="stats two"><div class="stat good"><b>${st.solo}</b><span>in één keer zelfstandig opgelost</span></div><div class="stat hint"><b>${st.helped}</b><span>hersteld met hulp</span></div></div>
  <div class="btns">
    ${next?`<button class="btn wide" data-act="eqStart" data-arg="${t}|${next[0]}">Door naar ${next[1]}</button>`:'<p class="lead">Dit was het hoogste niveau.</p>'}
    <button class="btn ${next?'ghost':''} wide" data-act="eqStart" data-arg="${t}|${level}">Blijf oefenen op ${T.levels[i][1]}</button>
  </div>`;
}

// Stap voor stap: in plaats van meteen de uitwerking krijgt de leerling per stap een eigen vraag, zoals "Weet je welke formule je nodig hebt?".
// Ja: van Gegevens tot en met Rekenen vult de leerling zelf het antwoord van die stap in en de app kijkt het na.
// Bij de laatste stap (Eenheid) controleert de leerling zichzelf. Nee of fout: uitleg, berekening en uitkomst.
const TAB_KIND={'8':'tabel 8 (metalen)','10A':'tabel 10A (vaste stoffen)','11':'tabel 11 (vloeistoffen)','12':'tabel 12 (gassen en dampen)'};
// Omrekenen van eenheid a naar b: 'keer 1000', 'delen door 1000' of 'het getal blijft hetzelfde'
function convOp(a,b){ const k=UF[a]/UF[b]; return k===1 ? 'het getal blijft hetzelfde' : k>1 ? `doe je keer ${nlOut(String(k))}` : `deel je door ${nlOut(String(Math.round(1/k)))}`; }
// Antwoordkeuzes bij Gevraagd en Formule. De volgorde hangt af van de opgave, zodat hij niet verspringt.
function guideChoices(right,wrong,seed){ const o=[right,...wrong].map((t,j)=>({t,ok:j===0})), r=seed%o.length; return o.slice(r).concat(o.slice(0,r)); }
const OTHER_UNIT={g:'kg',kg:'g','cm³':'L',mL:'L',L:'mL','dm³':'cm³','m³':'L'};
function calcGuide(C){
  if(C.mv) return C.mv.guide;
  const I=calcInfo(C), T=I.T, U=calcUnits(I), f=U.find, nb='&nbsp;', rows=calcSteps(C).map(r=>r[1]);
  const giv=rows[0].split('<br>'), rhoRow=giv.pop(), qRows=giv.join('<br>');
  const qName=U.q==='V'?'het volume':'de massa', sub=rname(T.s), conv=!T.dims && I.giveU!==U.sysU;
  const given=`In de opgave staat ${U.q} = ${C.disp[0]}${nb}${I.giveU}.`;
  // Dezelfde getallen als in de uitwerking, om de ingevulde antwoorden na te kijken
  const rhoNum=I.gas?I.rho:I.si?I.rho*1000:I.rho;
  const givNum=T.dims?I.giveVal:I.giveVal*UF[I.giveU]/UF[U.sysU];
  const res=f==='m'?rhoNum*givNum:givNum/rhoNum;
  const NAME={V:'Volume',m:'Massa'};
  const fRho={lab:'ρ =',unit:U.uR,val:rhoNum,tol:0.005,aria:`Dichtheid in ${U.uR}`};
  const fGiv={lab:`${U.q} =`,unit:T.dims?'m³':U.sysU,val:givNum,aria:`${NAME[T.dims?'V':U.q]} in ${T.dims?'m³':U.sysU}`};
  // De dichtheid: in de tekst (niveau 1) of opzoeken in BINAS
  let rhoTask, rhoHow;
  const rhoQ = T.lvl===1 ? 'Weet je welke dichtheid in de opgave staat?' : T.lvl===4 ? 'Weet je in welke tabel je de dichtheid vindt?' : 'Weet je hoe je de dichtheid opzoekt?';
  if(T.lvl===1){ rhoTask='Zoek de dichtheid op in de tekst van de opgave.'; rhoHow=`De dichtheid staat in de opgave zelf: ρ = ${I.rs}${nb}g/cm³.`; }
  else {
    rhoTask = T.lvl===4 ? `Zoek de dichtheid van ${sub} op in BINAS. Zoek zelf uit welke tabel je nodig hebt.` : `Zoek de dichtheid van ${sub} op in BINAS tabel ${I.tab}.`;
    rhoHow = (T.lvl===4 ? `${cap(sub)} staat in ${TAB_KIND[I.tab]}. ` : '') + `Open tabel ${I.tab} hieronder bij BINAS en zoek ${sub} in de lijst. Daar staat ${I.rs}.`
      + (I.gas ? ` Tabel 12 geeft de dichtheid in kg/m³, bij 0${nb}°C.`
        : I.si ? ` Dat is de dichtheid in 10³${nb}kg/m³. Je rekent hier met kg/m³, dus je doet keer 1000.`
        : ` Dat is de dichtheid in 10³${nb}kg/m³. Hetzelfde getal is de dichtheid in g/cm³.`);
  }
  const steps=[];
  if(T.dims){
    steps.push({n:'Gegevens',task:`Bereken eerst het volume van ${T.what}.`,q:`Weet je hoe je het volume van ${T.what} berekent?`,ok:qRows,fields:[{...fGiv,lab:'V ='}],how:`${cap(T.what)} heeft de vorm van een balk. Het volume van een balk is lengte × breedte × hoogte.`});
    steps.push({n:'Gegevens',task:rhoTask,q:rhoQ,ok:rhoRow,fields:[fRho],how:rhoHow});
  } else if(conv){
    steps.push({n:'Gegevens',task:`Schrijf op hoeveel ${U.q==='V'?'volume':'massa'} er gegeven is, en reken dat om naar ${U.sysU}.`,q:`Weet je hoe je dat omrekent naar ${U.sysU}?`,ok:qRows,fields:[fGiv],
      how:`${given} Je rekent met ${U.sysU}, omdat de dichtheid in ${U.uR} staat. ${convFact(I.giveU,U.sysU)}, dus ${convOp(I.giveU,U.sysU)}.`});
    steps.push({n:'Gegevens',task:rhoTask,q:rhoQ,ok:rhoRow,fields:[fRho],how:rhoHow});
  } else {
    steps.push({n:'Gegevens',task:`Schrijf op wat er gegeven is: ${qName} en de dichtheid.`+(T.lvl>1?' '+rhoTask:''),q:T.lvl>1?'Weet je wat er gegeven is en waar je de dichtheid vindt?':'Weet je welke gegevens in de opgave staan?',ok:rows[0],fields:[fGiv,fRho],
      how:`${given} ${rhoHow} Schrijf alles op met de goede letter: m voor massa, V voor volume en ρ voor dichtheid.`});
  }
  const qWord=T.find==='m'?'de massa m':'het volume V';
  steps.push({n:'Gevraagd',task:'Lees de vraag in de opgave nog eens goed.',q:'Weet je wat er wordt gevraagd en welke eenheid daarbij hoort?',ok:rows[1],
    opts:guideChoices(calcAsked(T),[`${qWord} in ${OTHER_UNIT[T.unit]}`, T.find==='m'?`het volume V in ${U.uV}`:`de massa m in ${U.uM}`],C.k+steps.length),
    how:`Lees de vraag: “${T.ask}” Je moet dus ${calcAsked(T)} berekenen.`});
  steps.push({n:'Formule',task:`Kies de formule waarmee je ${f==='m'?'de massa':'het volume'} uitrekent.`,q:'Weet je welke formule je nodig hebt?',ok:rows[2],
    opts:guideChoices(f==='m'?'m = ρ × V':'V = m / ρ', f==='m'?['m = V / ρ','m = ρ / V']:['V = ρ / m','V = m × ρ'],C.k*2+steps.length),
    how: f==='m' ? 'De formule voor dichtheid is ρ = m / V. De massa krijg je als je de dichtheid keer het volume doet: m = ρ × V.'
                 : 'De formule voor dichtheid is ρ = m / V. Het volume krijg je als je de massa deelt door de dichtheid: V = m / ρ.'});
  steps.push({n:'Invullen',task:'Vul de getallen in de formule in.',q:'Weet je welk getal je waar invult?',ok:rows[3],tpl:true,swap:f==='m',
    fields: f==='m' ? [{lab:'m =',ph:'ρ',val:rhoNum,aria:`Dichtheid ρ in ${U.uR}`},{op:'×',ph:'V',val:givNum,aria:`Volume V in ${U.uV}`}]
                    : [{lab:'V =',ph:'m',val:givNum,aria:`Massa m in ${U.uM}`},{op:'/',ph:'ρ',val:rhoNum,aria:`Dichtheid ρ in ${U.uR}`}],
    how:`Zet de getallen op de plek van de letters. Gebruik ${f==='m'?`ρ in ${U.uR} en V in ${U.uV}`:`m in ${U.uM} en ρ in ${U.uR}`}. Dan passen de eenheden bij elkaar.`});
  const keys=rows[3].split(' = ')[1].replace(' / ',' ÷ ');
  steps.push({n:'Rekenen',task:'Reken het uit met je rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:rows[4],fields:[{lab:`${f} =`,val:res,aria:'Uitkomst van je rekenmachine'}],
    how:`Typ op je rekenmachine: <span class="nw">${keys} =</span>`});
  const same=T.unit===U.resU, fin=rows[5].split('<br>').slice(1).join('<br>');
  const why = f==='m' ? `Je rekende met ${U.uR} en ${U.uV}, dus de massa is in ${U.uM}.` : `Je rekende met ${U.uM} en ${U.uR}, dus het volume is in ${U.uV}.`;
  steps.push({n:'Eenheid',task: same ? 'Schrijf het antwoord op met de goede eenheid.' : `Reken je uitkomst om naar ${T.unit} en schrijf het antwoord op.`,q: same ? 'Weet je in welke eenheid je uitkomst is?' : `Weet je hoe je je uitkomst omrekent naar ${T.unit}?`,ok:fin,
    how: why + (same ? ' Dat is ook de eenheid die gevraagd wordt.' : ` Gevraagd wordt ${T.unit}. ${convFact(U.resU,T.unit)}, dus ${convOp(U.resU,T.unit)}.`) + (Math.abs(I.ans)>=1000 ? ' Rond af op een heel getal.' : ' Rond af op drie cijfers.')});
  return steps;
}
// Nakijken van een ingevuld getal: binnen 2% (de dichtheid binnen 0,5%) of dezelfde drie cijfers
function guideNum(raw){ return calcParse(String(raw).replace(/^\s*[ρp]\s*[=≈]/i,'')); }
function guideFieldOk(nums,F){
  const p3=x=>+(+x).toPrecision(3), t=F.tol||0.02;
  return !!nums && nums.some(x=>Math.abs(x-F.val)<=t*Math.abs(F.val) || p3(x)===p3(F.val));
}
function startGuide(){
  const C=S.calcCur; if(!C || C.phase==='right' || C.phase==='guide' || C.phase==='shown') return;
  const st=calcState(C.topic,C.level);
  if(C.tries===0) count(false,C.topic);
  if(C.tries===0) C.res={type:'revealed'};
  C.phase='guide'; C.guide={pos:0,ans:[]}; st.revealed++; st.hist.push('r');
  save(); render(); guideScroll();
}
// Ja: bij een stap met invulveld of keuzes verschijnt dat eerst. Nee (of "Ik weet het toch niet"): uitleg.
function stepGuide(a){
  const C=S.calcCur; if(!C || C.phase!=='guide') return;
  const G=calcGuide(C), g=C.guide, i=g.pos; if(i>=G.length) return;
  if(a==='ja'){
    if(g.ans[i]) return;
    if(G[i].fields || G[i].opts){ g.ans[i]='try'; save(); render(); guideScroll(); return; }
    g.ans[i]='ja';
  } else {
    if(g.ans[i] && g.ans[i]!=='try') return;
    g.ans[i]='nee'; delete g.err; delete g.draft;
  }
  g.pos++; save(); render(); guideScroll();
}
function checkGuide(i,vals){
  const C=S.calcCur; if(!C || C.phase!=='guide') return;
  const g=C.guide, s=calcGuide(C)[i]; if(g.pos!==i || g.ans[i]!=='try' || !s || !s.fields) return;
  const nums=vals.map(guideNum);
  if(nums.some(n=>!n)){ g.err=i; g.draft=vals.map(v=>String(v).slice(0,24)); save(); render(); return; }
  const fit=(order)=>order.every((F,j)=>guideFieldOk(nums[j],F));
  const perms=a=>a.length<=1?[a]:a.flatMap((x,k)=>perms([...a.slice(0,k),...a.slice(k+1)]).map(p=>[x,...p]));   // bij vermenigvuldigen maakt de volgorde niet uit
  const ok=fit(s.fields) || (s.swap && fit(s.fields.length===3 ? [s.fields[1],s.fields[0],s.fields[2]] : [...s.fields].reverse())) || (s.any && perms(s.fields).some(fit));
  g.ans[i]=ok?'goed':'fout'; (g.typed=g.typed||{})[i]=vals.map(v=>String(v).trim().slice(0,16));
  delete g.err; delete g.draft;
  g.pos++; save(); render(); guideScroll();
}
function pickGuide(j){
  const C=S.calcCur; if(!C || C.phase!=='guide') return;
  const g=C.guide, i=g.pos, s=calcGuide(C)[i]; if(!s || !s.opts || !s.opts[j] || g.ans[i]!=='try') return;
  g.ans[i]=s.opts[j].ok?'goed':'fout'; (g.picked=g.picked||{})[i]=j;
  g.pos++; save(); render(); guideScroll();
}
function explainGuide(i){
  const C=S.calcCur; if(!C || C.phase!=='guide' || C.guide.ans[i]!=='ja') return;
  C.guide.ans[i]='uitleg'; save(); render();
  const el=document.querySelector(`.gstep[data-i="${i}"]`); if(el) el.scrollIntoView({block:'nearest',behavior:reducedMotion()?'auto':'smooth'});
}
// Houd de nieuwe stap (of de knop Volgende opgave) in beeld
function guideScroll(){
  const el=document.querySelector('.gstep.cur') || document.querySelector('.guide-done');
  if(el) el.scrollIntoView({block:'nearest',behavior:reducedMotion()?'auto':'smooth'});
}
// Invulveld(en) of keuzeknoppen van de huidige stap
function guideInput(s,i,g){
  if(s.opts) return `<div class="gopts" role="group" aria-label="Kies het goede antwoord" tabindex="-1" data-autofocus>${s.opts.map((o,j)=>`<button class="btn ghost" data-act="guidePick" data-arg="${j}">${o.t}</button>`).join('')}</div>`;
  const draft=g.err===i && g.draft || [], last=s.fields.length-1;
  const inp=(F,j)=>`<input id="g${i}f${j}" inputmode="decimal" enterkeyhint="${j<last?'next':'done'}" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="${F.aria}"${F.ph?` placeholder="${F.ph}"`:''}${draft[j]!=null?` value="${h(draft[j])}"`:''}${j===0?' data-autofocus':''}>`;
  const body = s.tpl
    ? `<div class="gtpl">${s.fields.map((F,j)=>`<span class="gpart"><span class="${j?'gop':'gl'}" aria-hidden="true">${j?F.op:F.lab}</span>${inp(F,j)}</span>`).join('')}</div>`
    : s.fields.map((F,j)=>`<div class="gfield"><span class="gl" aria-hidden="true">${F.lab}</span>${inp(F,j)}${F.unit?`<span class="gu" aria-hidden="true">${F.unit}</span>`:''}</div>`).join('');
  return `<form class="gform" data-form="guide" data-i="${i}" autocomplete="off">${body}${g.err===i?'<p class="gerr" role="alert">Typ alleen een getal. Een komma mag, bijvoorbeeld 2,5.</p>':''}<button class="btn" type="submit">Controleer</button></form>`;
}
// Wat de leerling invulde of koos, voor bij een fout antwoord
function guideYours(s,i,g){
  const nb='&nbsp;';
  if(s.opts){ const j=(g.picked||{})[i]; return s.opts[j] ? ` Jij koos: ${s.opts[j].t}.` : ''; }
  const t=(g.typed||{})[i]; if(!t) return '';
  if(s.tpl) return ` Jij vulde in: <span class="nw">${s.fields[0].lab} ${s.fields.map((F,j)=>(j?F.op+' ':'')+h(t[j]||'')).join(' ')}</span>.`;
  return ' Jij typte '+s.fields.map((F,j)=>`<span class="nw">${F.lab} ${h(t[j])}${F.unit?nb+F.unit:''}</span>`).join(' en ')+'.';
}
function vGuide(C){
  const G=calcGuide(C), g=C.guide, I=calcInfo(C), u=I.T.unit, R=C.res||{}, done=g.pos>=G.length;
  const intro = R.type && R.type!=='revealed' && R.type!=='nan'
    ? `<p class="yours">Jij typte ${h(C.last)}&nbsp;${u}. ${R.type==='near'?'Dat ligt er dichtbij, maar het klopt nog niet precies.':'Dat klopt nog niet.'}</p>` : '';
  const items=G.slice(0,Math.min(g.pos+1,G.length)).map((s,i)=>{
    const a=g.ans[i];
    let body;
    if(!a) body=`<p class="gq">${s.q}</p><div class="gbtns"><button class="btn" data-act="guideStep" data-arg="ja" data-autofocus>Ja</button><button class="btn ghost" data-act="guideStep" data-arg="nee">Nee</button></div>`;
    else if(a==='try') body=`<p class="gq">${s.tq?s.tq:s.tpl?`Typ de getallen op de plek van ${s.fields[0].ph} en ${s.fields[1].ph}.`:s.fields?'Vul je antwoord in.':'Kies het goede antwoord.'}</p>${guideInput(s,i,g)}<button class="idk gmore" data-act="guideStep" data-arg="nee">Ik weet het toch niet</button>`;
    else if(a==='goed') body=`<p class="gok">Top, dat klopt!</p><div class="gres">${s.ok}</div>`;
    else if(a==='fout') body=`<p class="gbad">Dat klopt nog niet.${guideYours(s,i,g)}</p><p class="ghow">${s.how}</p><div class="gres">${s.ok}</div>`;
    else if(a==='ja') body=`<p class="gok">Top, kom jij ook uit op dit antwoord?</p><div class="gres">${s.ok}</div><button class="idk gmore" data-act="guideExplain" data-arg="${i}">Nee, ik kom ergens anders uit</button>`;
    else body=`<p class="ghow">${a==='uitleg'?'Zo kom je erop. ':''}${s.how}</p><div class="gres">${s.ok}</div>`;
    return `<li class="gstep${i===g.pos?' cur':''}" data-i="${i}"><p class="gname"><span class="sn" aria-hidden="true">${i+1}</span><span>Stap ${i+1} van ${G.length}: ${s.n}</span></p><p class="gtask">${s.task}</p>${body}</li>`;
  }).join('');
  return `<div class="fb hint guide-intro" role="status"><strong>Stap voor stap</strong>${intro}<p>We lossen deze opgave samen op. Kun je een stap zelf? Dan vul je je eigen antwoord in.</p></div>
  <ol class="guide-steps">${items}</ol>
  ${done?`<div class="fb good guide-done"><strong>${TICK}Klaar</strong><p>Het antwoord is <b>${nlAns(I.ans)}&nbsp;${u}</b>. Probeer de volgende opgave weer zelf.</p></div>
  <button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>`:''}`;
}

/* ---------- Volume en massa omrekenen (dichtheid) ---------- */
// Dichtheden uit BINAS. Tabel 8 (metalen), 10A (vaste stoffen) en 11 (vloeistoffen): bij 293 K, in 10³ kg/m³.
// Dat getal is ook de dichtheid in g/cm³. Tabel 12 (gassen): bij 273 K en p0, in kg/m³ (= g/L). IJs staat in tabel 10A bij 269 K.
const RHO = {
  aluminium:['2,70','8'], goud:['19,3','8'], ijzer:['7,87','8'], koper:['8,96','8'], lood:['11,3','8'], magnesium:['1,74','8'], platina:['21,5','8'], zilver:['10,50','8'],
  diamant:['3,52','10A'], ijs:['0,917','10A'], marmer:['2,7','10A'], kaarsvet:['0,85','10A'], eikenhout:['0,78','10A'], zand:['1,6','10A'],
  water:['0,9982','11'], olijfolie:['0,92','11'], aceton:['0,79','11'], ethanol:['0,80','11'], kwik:['13,5','11'], benzine:['0,72','11'], zeewater:['1,024','11'],
  helium:['0,178','12'], koolstofdioxide:['1,986','12'], lucht:['1,293','12'], aardgas:['0,833','12'],
  zink:['7,2','8'], tin:['7,31','8'], nikkel:['8,90','8'], wolfraam:['19,3','8'], chroom:['7,19','8'], kalium:['0,86','8'],
  suiker:['1,58','10A'], teflon:['2,2','10A'], was:['0,95','10A'], graniet:['2,7','10A'], ebbenhout:['1,26','10A'], polyetheen:['0,93','10A'], perspex:['1,2','10A'], pvc:['1,3','10A'], keukenzout:['2,17','10A'], balsahout:['0,15','10A'], silicium:['2,33','10A'],
  glycerol:['1,26','11'], spiritus:['0,85','11'], terpentijn:['0,84','11'], zwavelzuur:['1,84','11'], stookolie:['0,95','11'], petroleum:['0,79','11'], methanol:['0,79','11'],
  waterstof:['0,090','12'], argon:['1,78','12'], zuurstof:['1,43','12'], methaan:['0,72','12'], propaan:['2,02','12']
};
// Zo heet de stof in BINAS, als dat anders is dan in de tekst
const RHO_NAME = {kaarsvet:'paraffine (kaarsvet)', eikenhout:'eikenhout (hout, eiken-)', ethanol:'alcohol (ethanol)', zand:'zand (droog)', aardgas:'aardgas (Gronings)', ebbenhout:'ebbenhout (hout, ebben-)', balsahout:'balsahout (hout, balsa-)', spiritus:'spiritus (95%)', pvc:'pvc (polyvinylchloride)'};
// BINAS tabel 8, 10A, 11 en 12, alleen de kolom dichtheid (overgenomen uit BINAS). Tabel 9 en 10B horen er bewust niet bij.
// Rij: [naam, dichtheid]. ['naam'] zonder dichtheid is een groep, ['>naam', d] hoort bij de groep erboven.
// Weggelaten: rijen zonder dichtheid (in tabel 12 de stoffen die bij 0 °C vloeibaar zijn).
const BINAS_TAB = [
  {nr:'8', t:'Gegevens van metalen', c:'T = 293&nbsp;K (20&nbsp;°C)', u:'10³&nbsp;kg/m³', r:[
    ['aluminium','2,70'],['beryllium','1,85'],['bismut','9,80'],['cadmium','8,65'],['calcium','1,55'],['chroom','7,19'],['goud','19,3'],['ijzer','7,87'],
    ['kalium','0,86'],['kobalt','8,9'],['koper','8,96'],['kwik','13,546'],['lood','11,3'],['magnesium','1,74'],['molybdeen','10,2'],['natrium','0,97'],
    ['nikkel','8,90'],['platina','21,5'],['tantaal','16,7'],['tin','7,31'],['uraan','19,1'],['wolfraam','19,3'],['zilver','10,50'],['zink','7,2']]},
  {nr:'10A', t:'Gegevens van vaste stoffen', c:'T = 293&nbsp;K (20&nbsp;°C)', u:'10³&nbsp;kg/m³', r:[
    ['acryl','1,2'],['asbest','0,58'],['asfalt','1,2'],['bakeliet','1,3'],['barnsteen','1,0'],['basalt','2,7–3,2'],['been (bot)','1,9'],['boter','0,86–0,87'],
    ['bruinsteen','3,4'],['calciet','2,7'],['cement (beton)','1,5–2,4'],['diamant','3,52'],['eboniet','1,15'],['fosfor'],['>wit','1,82'],['>rood','2,20'],
    ['germanium','5,32'],['gips','2,32'],['glas'],['>gewoon','2,5–2,6'],['>flint-','3,1–3,9'],['grafiet','2,1'],['graniet','2,7'],
    ['hout'],['>balsa-','0,15'],['>ebben-','1,26'],['>eiken-','0,78'],['>vuren-','0,58'],['ijs (T = 269&nbsp;K)','0,917'],['ivoor','1,9'],['kamfer','0,99'],
    ['keukenzout','2,17'],['koolstof','3,5'],['kurk','0,20–0,35'],['kwarts','2,2–2,5'],['marmer','2,7'],['mica','2,8'],['naftaleen','1,15'],['nylon','1,14'],
    ['papier','0,7–1,2'],['paraffine','0,85'],['perspex','1,2'],['polyetheen','0,93'],['polystyreen','1,06'],['porselein','2,4'],['pvc (polyvinyl&shy;chloride)','1,3'],
    ['rubber','1,2–1,6'],['seleen','4,79'],['silicium','2,33'],['steen'],['>baksteen','1,5–1,8'],['>klinker','1,5–2,0'],['suiker','1,58'],['teflon','2,2'],
    ['was','0,95'],['zand (droog)','1,6'],['zwavel'],['>rombisch','2,07'],['>monoklien','1,96']]},
  {nr:'11', t:'Gegevens van vloeistoffen', c:'T = 293&nbsp;K (20&nbsp;°C)', u:'10³&nbsp;kg/m³', r:[
    ['aceton [propanon]','0,79'],['alcohol [ethanol]','0,80'],['aniline','1,02'],['benzeen','0,88'],['benzine','0,72'],['chloroform','1,49'],
    ['ether [ethoxy&shy;ethaan]','0,71'],['glycerol','1,26'],['koolstof&shy;disulfide','1,26'],['kwik','13,5'],['melk','1,02–1,04'],['methanol','0,79'],
    ['olijfolie','0,92'],['paraffine&shy;olie','0,80'],['petroleum','0,79'],['siliconen&shy;olie','0,76'],['spiritus (95%)','0,85'],['stookolie','0,95'],
    ['terpentijn','0,84'],['tetra','1,59'],['water','0,9982'],['zeewater','1,024'],['zwaar water','1,105'],['zwavelzuur','1,84']]},
  {nr:'12', t:'Gegevens van gassen en dampen', c:'T = 273&nbsp;K (0&nbsp;°C) en p = p<sub>0</sub> (standaarddruk)', u:'kg/m³', r:[
    ['aardgas (Gronings)','0,833'],['acetyleen [ethyn]','1,18'],['ammoniak','0,77'],['argon','1,78'],['chloor','3,21'],['deuterium','0,180'],['ethaan','1,36'],
    ['ethyleen [etheen]','1,26'],['fluor','1,70'],['freon-12','5,51'],['helium','0,178'],['isobutaan [2-methyl&shy;propaan]','2,67'],['koolstof&shy;dioxide','1,986'],
    ['koolstof&shy;monoöxide','1,25'],['krypton','3,745'],['lucht','1,293'],['methaan','0,72'],['neon','0,90'],['ozon','2,22'],['propaan','2,02'],['stikstof','1,25'],
    ['waterdamp (bij 373&nbsp;K)','0,598'],['waterstof','0,090'],['xenon','5,9'],['zuurstof','1,43'],['zwavel&shy;dioxide','2,93']]}
];
// Opgaven. give: [laagste, hoogste, stap, eenheid] van het getal in de tekst. find: 'm' (massa) of 'V' (volume). unit: eenheid van het antwoord.
// Niveau 1: de dichtheid staat in de tekst. Niveau 2 en 3: de leerling zoekt hem op in de genoemde BINAS-tabel. Niveau 4: zonder tabelnummer.
// De stap is klein (vaak 0,1), zodat de leerling steeds een ander getal ziet. Nieuwe opgaven staan achteraan, zodat bewaarde voortgang blijft kloppen.
const CALC = [
  {lvl:1,s:'aluminium',find:'m',unit:'g',give:[12,48,0.1,'cm³'],text:v=>`Bij Natuurkunde krijg je een blokje aluminium van ${v}&nbsp;cm³. De dichtheid van aluminium is 2,70&nbsp;g/cm³.`,ask:'Bereken de massa van het blokje in g.'},
  {lvl:1,s:'goud',find:'V',unit:'cm³',give:[3,9,0.1,'g'],text:v=>`Een gouden ring heeft een massa van ${v}&nbsp;g. De dichtheid van goud is 19,3&nbsp;g/cm³.`,ask:'Bereken het volume van de ring in cm³.'},
  {lvl:1,s:'kaarsvet',find:'m',unit:'g',give:[80,240,1,'cm³'],text:v=>`Een kaars heeft een volume van ${v}&nbsp;cm³. Kaarsvet (paraffine) heeft een dichtheid van 0,85&nbsp;g/cm³.`,ask:'Bereken de massa van de kaars in g.'},
  {lvl:1,s:'ijs',find:'m',unit:'g',give:[12,30,0.1,'cm³'],text:v=>`In je glas drijft een ijsblokje van ${v}&nbsp;cm³. De dichtheid van ijs is 0,917&nbsp;g/cm³.`,ask:'Bereken de massa van het ijsblokje in g.'},
  {lvl:1,s:'zilver',find:'V',unit:'cm³',give:[25,60,0.1,'g'],text:v=>`Een lepel van puur zilver heeft een massa van ${v}&nbsp;g. De dichtheid van zilver is 10,50&nbsp;g/cm³.`,ask:'Bereken het volume van de lepel in cm³.'},
  {lvl:1,s:'koper',find:'m',unit:'g',give:[5,15,0.1,'cm³'],text:v=>`Een rol koperdraad heeft een volume van ${v}&nbsp;cm³. De dichtheid van koper is 8,96&nbsp;g/cm³.`,ask:'Bereken de massa van het koperdraad in g.'},
  {lvl:1,s:'olijfolie',find:'V',unit:'cm³',give:[50,200,0.5,'g'],text:v=>`Voor een recept weeg je ${v}&nbsp;g olijfolie af. De dichtheid van olijfolie is 0,92&nbsp;g/cm³.`,ask:'Bereken het volume van de olijfolie in cm³.'},
  {lvl:1,s:'lood',find:'V',unit:'cm³',give:[10,60,0.1,'g'],text:v=>`Een visser heeft een loden gewichtje van ${v}&nbsp;g. De dichtheid van lood is 11,3&nbsp;g/cm³.`,ask:'Bereken het volume van het gewichtje in cm³.'},
  {lvl:1,s:'eikenhout',find:'m',unit:'g',give:[150,600,1,'cm³'],text:v=>`Een plankje van eikenhout heeft een volume van ${v}&nbsp;cm³. De dichtheid van eikenhout is 0,78&nbsp;g/cm³.`,ask:'Bereken de massa van het plankje in g.'},

  {lvl:2,s:'ijzer',find:'m',unit:'g',give:[0.4,1.6,0.01,'cm³'],text:v=>`Een ijzeren spijker heeft een volume van ${v}&nbsp;cm³.`,ask:'Bereken de massa van de spijker in g.'},
  {lvl:2,s:'diamant',find:'V',unit:'cm³',give:[0.1,0.6,0.01,'g'],text:v=>`Een diamant in een ring heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van de diamant in cm³.'},
  {lvl:2,s:'marmer',find:'V',unit:'cm³',give:[300,1500,1,'g'],text:v=>`Een beeldje van marmer heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van het beeldje in cm³.'},
  {lvl:2,s:'aceton',find:'V',unit:'cm³',give:[20,80,0.1,'g'],text:v=>`Veel nagellakremovers bestaan vooral uit aceton. Je weegt ${v}&nbsp;g aceton af.`,ask:'Bereken het volume van de aceton in cm³.'},
  {lvl:2,s:'kwik',find:'m',unit:'g',give:[0.1,0.3,0.01,'cm³'],text:v=>`Een oude laboratoriumthermometer bevat ${v}&nbsp;cm³ kwik.`,ask:'Bereken de massa van het kwik in g.'},
  {lvl:2,s:'magnesium',find:'V',unit:'cm³',give:[0.1,0.5,0.01,'g'],text:v=>`Bij Scheikunde verbrand je een lintje magnesium van ${v}&nbsp;g.`,ask:'Bereken het volume van het lintje in cm³.'},
  {lvl:2,s:'ethanol',find:'m',unit:'g',give:[10,100,0.5,'cm³'],text:v=>`Je meet ${v}&nbsp;cm³ alcohol (ethanol) af in een maatcilinder.`,ask:'Bereken de massa van de alcohol in g.'},
  {lvl:2,s:'platina',find:'m',unit:'g',give:[0.2,0.6,0.01,'cm³'],text:v=>`Een ring van platina heeft een volume van ${v}&nbsp;cm³.`,ask:'Bereken de massa van de ring in g.'},
  {lvl:2,s:'koper',find:'V',unit:'cm³',give:[15,45,0.1,'g'],text:v=>`Een sleutelhanger van koper heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van de sleutelhanger in cm³.'},

  {lvl:3,s:'water',find:'m',unit:'kg',give:[5,12,0.1,'L'],text:v=>`Een emmer is gevuld met ${v}&nbsp;L water.`,ask:'Bereken de massa van het water in kg.'},
  {lvl:3,s:'olijfolie',find:'m',unit:'g',give:[100,1000,1,'mL'],text:v=>`In een fles olijfolie zit nog ${v}&nbsp;mL olie.`,ask:'Bereken de massa van de olijfolie in g.'},
  {lvl:3,s:'benzine',find:'V',unit:'L',give:[20,40,0.1,'kg'],text:v=>`Bij het tanken komt er ${v}&nbsp;kg benzine in de tank van een auto.`,ask:'Bereken hoeveel liter benzine dat is.'},
  {lvl:3,s:'zeewater',find:'m',unit:'kg',give:[60,240,0.5,'L'],text:v=>`Een zeeaquarium is gevuld met ${v}&nbsp;L zeewater.`,ask:'Bereken de massa van het zeewater in kg.'},
  {lvl:3,s:'goud',find:'V',unit:'cm³',give:[1,12.5,0.01,'kg'],text:v=>`Een goudstaaf heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van de goudstaaf in cm³.'},
  {lvl:3,s:'ijs',find:'m',unit:'kg',give:[1,4,0.1,'dm³'],text:v=>`In een koelbox ligt een blok ijs van ${v}&nbsp;dm³.`,ask:'Bereken de massa van het ijs in kg.'},
  {lvl:3,s:'ijzer',find:'V',unit:'cm³',give:[3,7,0.1,'kg'],text:v=>`Een ijzeren kogel voor kogelstoten heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van de kogel in cm³.'},
  {lvl:3,s:'ethanol',find:'V',unit:'mL',give:[200,800,1,'g'],text:v=>`In het practicumlokaal staat een fles met ${v}&nbsp;g ethanol (alcohol).`,ask:'Bereken het volume van de ethanol in mL.'},
  {lvl:3,s:'aluminium',find:'m',unit:'kg',give:[0.5,4,0.01,'dm³'],text:v=>`Een plaat aluminium heeft een volume van ${v}&nbsp;dm³.`,ask:'Bereken de massa van de plaat in kg.'},

  {lvl:4,s:'water',find:'m',unit:'kg',give:[4,20,0.1,'m³'],text:v=>`Een opzetzwembad in de tuin bevat ${v}&nbsp;m³ water.`,ask:'Bereken de massa van het water in kg.'},
  {lvl:4,s:'benzine',find:'m',unit:'kg',give:[20,35,0.1,'m³'],text:v=>`Een tankwagen brengt ${v}&nbsp;m³ benzine naar een tankstation.`,ask:'Bereken de massa van de benzine in kg.'},
  {lvl:4,s:'zand',find:'V',unit:'m³',give:[8000,20000,10,'kg'],text:v=>`Een vrachtwagen mag ${v}&nbsp;kg droog zand vervoeren.`,ask:'Bereken hoeveel m³ zand dat is.'},
  {lvl:4,s:'helium',find:'m',unit:'g',give:[4,12,0.1,'L'],text:v=>`Een ballon is gevuld met ${v}&nbsp;L helium. Ga uit van helium van 0&nbsp;°C.`,ask:'Bereken de massa van het helium in g.'},
  {lvl:4,s:'koolstofdioxide',find:'V',unit:'L',give:[2,10,0.1,'g'],text:v=>`Je vult een ballon met ${v}&nbsp;g koolstofdioxide. Ga uit van gas van 0&nbsp;°C.`,ask:'Bereken het volume van het gas in L.'},
  {lvl:4,s:'lucht',what:'het lokaal',find:'m',unit:'kg',dims:[[7,10,0.1],[6,8,0.1],[2.8,3.2,0.05]],text:(l,b,hh)=>`Een klaslokaal is ${l}&nbsp;m lang, ${b}&nbsp;m breed en ${hh}&nbsp;m hoog. Ga uit van lucht van 0&nbsp;°C.`,ask:'Bereken de massa van de lucht in het lokaal in kg.',tip:'Bereken eerst het volume van het lokaal: V = lengte × breedte × hoogte.'},
  {lvl:4,s:'aardgas',find:'m',unit:'kg',give:[800,1600,1,'m³'],text:v=>`Een gezin verbruikt in een jaar ${v}&nbsp;m³ aardgas. Ga uit van Gronings aardgas van 0&nbsp;°C.`,ask:'Bereken de massa van dat aardgas in kg.'},
  {lvl:4,s:'ijs',find:'V',unit:'m³',give:[20000,80000,10,'kg'],text:v=>`Voor een ijsbaan wordt ${v}&nbsp;kg water bevroren tot ijs.`,ask:'Bereken het volume van het ijs in m³.',tip:'Bij het bevriezen blijft de massa gelijk. Reken met de dichtheid van ijs.'},

  // Niveau 1, extra: de dichtheid staat in de tekst
  {lvl:1,s:'zink',find:'m',unit:'g',give:[8,30,0.1,'cm³'],text:v=>`Een loodgieter zaagt een stukje zinken dakgoot af van ${v}&nbsp;cm³. De dichtheid van zink is 7,2&nbsp;g/cm³.`,ask:'Bereken de massa van het stukje zink in g.'},
  {lvl:1,s:'suiker',find:'m',unit:'g',give:[2,10,0.1,'cm³'],text:v=>`Een brok kandijsuiker heeft een volume van ${v}&nbsp;cm³. De dichtheid van suiker is 1,58&nbsp;g/cm³.`,ask:'Bereken de massa van de kandijsuiker in g.'},
  {lvl:1,s:'glycerol',find:'V',unit:'cm³',give:[10,60,0.5,'g'],text:v=>`Voor zelfgemaakt bellenblaas weeg je ${v}&nbsp;g glycerol af. De dichtheid van glycerol is 1,26&nbsp;g/cm³.`,ask:'Bereken het volume van de glycerol in cm³.'},
  {lvl:1,s:'teflon',find:'m',unit:'g',give:[1,4,0.1,'cm³'],text:v=>`Op een koekenpan zit een antiaanbaklaag van ${v}&nbsp;cm³ teflon. De dichtheid van teflon is 2,2&nbsp;g/cm³.`,ask:'Bereken de massa van de teflonlaag in g.'},
  {lvl:1,s:'was',find:'m',unit:'g',give:[20,80,0.5,'cm³'],text:v=>`Een imker giet een blok bijenwas van ${v}&nbsp;cm³. De dichtheid van was is 0,95&nbsp;g/cm³.`,ask:'Bereken de massa van het blok was in g.'},
  {lvl:1,s:'graniet',find:'V',unit:'cm³',give:[40,250,0.5,'g'],text:v=>`Een steen van graniet uit de tuin heeft een massa van ${v}&nbsp;g. De dichtheid van graniet is 2,7&nbsp;g/cm³.`,ask:'Bereken het volume van de steen in cm³.'},
  {lvl:1,s:'nikkel',find:'m',unit:'g',give:[2,9,0.1,'cm³'],text:v=>`Voor een practicum krijg je een plaatje nikkel van ${v}&nbsp;cm³. De dichtheid van nikkel is 8,90&nbsp;g/cm³.`,ask:'Bereken de massa van het plaatje in g.'},
  {lvl:1,s:'spiritus',find:'V',unit:'cm³',give:[20,90,0.5,'g'],text:v=>`In het brandertje van een fonduestel zit ${v}&nbsp;g spiritus. De dichtheid van spiritus is 0,85&nbsp;g/cm³.`,ask:'Bereken het volume van de spiritus in cm³.'},
  {lvl:1,s:'ebbenhout',find:'m',unit:'g',give:[6,20,0.1,'cm³'],text:v=>`Een schaakstuk van ebbenhout heeft een volume van ${v}&nbsp;cm³. De dichtheid van ebbenhout is 1,26&nbsp;g/cm³.`,ask:'Bereken de massa van het schaakstuk in g.'},
  {lvl:1,s:'tin',find:'V',unit:'cm³',give:[15,60,0.5,'g'],text:v=>`Een tinnen soldaatje heeft een massa van ${v}&nbsp;g. De dichtheid van tin is 7,31&nbsp;g/cm³.`,ask:'Bereken het volume van het soldaatje in cm³.'},
  {lvl:1,s:'zeewater',find:'m',unit:'g',give:[100,400,1,'cm³'],text:v=>`Op het strand schep je ${v}&nbsp;cm³ zeewater in een beker. De dichtheid van zeewater is 1,024&nbsp;g/cm³.`,ask:'Bereken de massa van het zeewater in g.'},

  // Niveau 2, extra: de dichtheid zoek je op in BINAS (tabel 8, 10A of 11)
  {lvl:2,s:'wolfraam',find:'m',unit:'g',give:[0.1,0.9,0.01,'cm³'],text:v=>`De gloeidraad van een ouderwetse lamp is van wolfraam. Een rolletje wolfraamdraad heeft een volume van ${v}&nbsp;cm³.`,ask:'Bereken de massa van het rolletje in g.'},
  {lvl:2,s:'chroom',find:'V',unit:'cm³',give:[0.5,3,0.1,'g'],text:v=>`Een kraan is verchroomd. Er zit ${v}&nbsp;g chroom op de kraan.`,ask:'Bereken het volume van het chroom in cm³.'},
  {lvl:2,s:'kalium',find:'m',unit:'g',give:[0.2,1.5,0.1,'cm³'],text:v=>`Je docent snijdt voor een proef een blokje kalium af van ${v}&nbsp;cm³.`,ask:'Bereken de massa van het blokje kalium in g.'},
  {lvl:2,s:'polyetheen',find:'V',unit:'cm³',give:[5,25,0.1,'g'],text:v=>`Een plastic tas van polyetheen heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van het plastic in cm³.'},
  {lvl:2,s:'perspex',find:'m',unit:'g',give:[10,60,0.5,'cm³'],text:v=>`Een plaatje perspex heeft een volume van ${v}&nbsp;cm³.`,ask:'Bereken de massa van het plaatje in g.'},
  {lvl:2,s:'pvc',find:'V',unit:'cm³',give:[50,300,1,'g'],text:v=>`Een stuk pvc-buis heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van het pvc in cm³.'},
  {lvl:2,s:'keukenzout',find:'V',unit:'cm³',give:[2,15,0.1,'g'],text:v=>`Een groot kristal keukenzout heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van het kristal in cm³.'},
  {lvl:2,s:'balsahout',find:'m',unit:'g',give:[40,200,1,'cm³'],text:v=>`Een modelvliegtuigje van balsahout heeft een volume van ${v}&nbsp;cm³.`,ask:'Bereken de massa van het vliegtuigje in g.'},
  {lvl:2,s:'terpentijn',find:'m',unit:'g',give:[20,150,0.5,'cm³'],text:v=>`Een schilder giet ${v}&nbsp;cm³ terpentijn in een potje.`,ask:'Bereken de massa van de terpentijn in g.'},
  {lvl:2,s:'zwavelzuur',find:'m',unit:'g',give:[10,100,0.5,'cm³'],text:v=>`In het lab staat een flesje met ${v}&nbsp;cm³ geconcentreerd zwavelzuur.`,ask:'Bereken de massa van het zwavelzuur in g.'},
  {lvl:2,s:'silicium',find:'V',unit:'cm³',give:[0.5,5,0.1,'g'],text:v=>`Een stukje silicium uit een zonnepaneel heeft een massa van ${v}&nbsp;g.`,ask:'Bereken het volume van het silicium in cm³.'},

  // Niveau 3, extra: ook liters, milliliters, dm³ en kilogrammen
  {lvl:3,s:'stookolie',find:'m',unit:'kg',give:[500,1500,1,'L'],text:v=>`Een tank in de kelder bevat ${v}&nbsp;L stookolie.`,ask:'Bereken de massa van de stookolie in kg.'},
  {lvl:3,s:'lood',find:'V',unit:'cm³',give:[2,8,0.1,'kg'],text:v=>`Een duiker draagt loden gewichten met een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van het lood in cm³.'},
  {lvl:3,s:'zilver',find:'V',unit:'cm³',give:[0.5,2.5,0.01,'kg'],text:v=>`Een zilveren schaal heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van de schaal in cm³.'},
  {lvl:3,s:'glycerol',find:'m',unit:'g',give:[100,1000,1,'mL'],text:v=>`Bij de drogist koop je een fles met ${v}&nbsp;mL glycerol.`,ask:'Bereken de massa van de glycerol in g.'},
  {lvl:3,s:'petroleum',find:'m',unit:'g',give:[150,600,1,'mL'],text:v=>`Het reservoir van een petroleumlamp bevat ${v}&nbsp;mL petroleum.`,ask:'Bereken de massa van de petroleum in g.'},
  {lvl:3,s:'marmer',find:'m',unit:'kg',give:[5,20,0.1,'dm³'],text:v=>`Een marmeren vensterbank heeft een volume van ${v}&nbsp;dm³.`,ask:'Bereken de massa van de vensterbank in kg.'},
  {lvl:3,s:'graniet',find:'V',unit:'dm³',give:[10,40,0.1,'kg'],text:v=>`Een tegel van graniet heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van de tegel in dm³.'},
  {lvl:3,s:'olijfolie',find:'m',unit:'kg',give:[3,10,0.1,'L'],text:v=>`Een restaurant koopt een blik met ${v}&nbsp;L olijfolie.`,ask:'Bereken de massa van de olijfolie in kg.'},
  {lvl:3,s:'methanol',find:'V',unit:'L',give:[5,20,0.1,'kg'],text:v=>`In het magazijn van school staat een jerrycan met ${v}&nbsp;kg methanol.`,ask:'Bereken hoeveel liter methanol dat is.'},
  {lvl:3,s:'koper',find:'V',unit:'cm³',give:[1,4,0.01,'kg'],text:v=>`Een koperen ketel heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van het koper in cm³.'},
  {lvl:3,s:'eikenhout',find:'m',unit:'kg',give:[20,60,0.1,'dm³'],text:v=>`Een tafelblad van eikenhout heeft een volume van ${v}&nbsp;dm³.`,ask:'Bereken de massa van het tafelblad in kg.'},

  // Niveau 4, extra: grote hoeveelheden in m³, en gassen (zonder tabelnummer)
  {lvl:4,s:'waterstof',find:'m',unit:'kg',give:[1,6,0.1,'m³'],text:v=>`Een weerballon wordt gevuld met ${v}&nbsp;m³ waterstof. Ga uit van waterstof van 0&nbsp;°C.`,ask:'Bereken de massa van de waterstof in kg.'},
  {lvl:4,s:'argon',find:'m',unit:'g',give:[20,120,0.5,'L'],text:v=>`Bij het lassen gebruikt een lasser ${v}&nbsp;L argon. Ga uit van argon van 0&nbsp;°C.`,ask:'Bereken de massa van het argon in g.'},
  {lvl:4,s:'zuurstof',find:'m',unit:'g',give:[60,300,1,'L'],text:v=>`In het ziekenhuis krijgt een patiënt in een uur ${v}&nbsp;L zuurstof. Ga uit van zuurstof van 0&nbsp;°C.`,ask:'Bereken de massa van de zuurstof in g.'},
  {lvl:4,s:'methaan',find:'m',unit:'g',give:[200,500,1,'L'],text:v=>`Een koe boert per dag ${v}&nbsp;L methaan uit. Ga uit van methaan van 0&nbsp;°C.`,ask:'Bereken de massa van het methaan in g.'},
  {lvl:4,s:'propaan',find:'V',unit:'m³',give:[5,10.5,0.1,'kg'],text:v=>`Een gasfles voor de barbecue bevat ${v}&nbsp;kg propaan. Ga uit van propaangas van 0&nbsp;°C.`,ask:'Bereken het volume van dat gas in m³.'},
  {lvl:4,s:'koolstofdioxide',find:'V',unit:'L',give:[90,180,1,'g'],text:v=>`Een auto stoot per kilometer ${v}&nbsp;g koolstofdioxide uit. Ga uit van gas van 0&nbsp;°C.`,ask:'Bereken het volume van dat gas in L.'},
  {lvl:4,s:'lucht',what:'de slaapkamer',find:'m',unit:'kg',dims:[[3,5,0.1],[2.5,4,0.1],[2.4,2.7,0.05]],text:(l,b,hh)=>`Een slaapkamer is ${l}&nbsp;m lang, ${b}&nbsp;m breed en ${hh}&nbsp;m hoog. Ga uit van lucht van 0&nbsp;°C.`,ask:'Bereken de massa van de lucht in de slaapkamer in kg.',tip:'Bereken eerst het volume van de kamer: V = lengte × breedte × hoogte.'},
  {lvl:4,s:'helium',find:'m',unit:'kg',give:[2,15,0.1,'m³'],text:v=>`Een reclameballon is gevuld met ${v}&nbsp;m³ helium. Ga uit van helium van 0&nbsp;°C.`,ask:'Bereken de massa van het helium in kg.'},
  {lvl:4,s:'zand',find:'m',unit:'kg',give:[2,8,0.1,'m³'],text:v=>`Een kiepwagen stort ${v}&nbsp;m³ droog zand in een zandbak.`,ask:'Bereken de massa van het zand in kg.'},
  {lvl:4,s:'ijzer',find:'V',unit:'m³',give:[2000,9000,10,'kg'],text:v=>`Een ijzeren onderdeel van een brug heeft een massa van ${v}&nbsp;kg.`,ask:'Bereken het volume van het onderdeel in m³.'},
  {lvl:4,s:'stookolie',find:'m',unit:'kg',give:[50,300,0.5,'m³'],text:v=>`Een schip tankt ${v}&nbsp;m³ stookolie.`,ask:'Bereken de massa van de stookolie in kg.'},
  {lvl:4,s:'lucht',find:'m',unit:'kg',give:[10,40,0.1,'m³'],text:v=>`Een springkussen bevat ${v}&nbsp;m³ lucht. Ga uit van lucht van 0&nbsp;°C.`,ask:'Bereken de massa van de lucht in kg.'}
];
const UF = {g:1, kg:1000, 'cm³':1, mL:1, L:1000, 'dm³':1000, 'm³':1e6};
function rname(s){ return RHO_NAME[s]||s; }
function decOf(step){ const t=String(step); return t.includes('.') ? t.split('.')[1].length : 0; }
function nlOut(t){ let [i,f]=t.split('.'); if(Math.abs(+i)>=10000) i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'\u202F'); return f!==undefined ? i+','+f : i; }
function nlFixed(v,d){ return nlOut(v.toFixed(d)); }
// Tussenstap: hele getallen vanaf 100, anders 4 cijfers zonder nullen aan het eind
function nlNum(x){ if(Math.abs(x)>=100) return nlOut(String(Math.round(x))); let t=x.toPrecision(4); if(t.includes('.')) t=t.replace(/0+$/,'').replace(/\.$/,''); return nlOut(t); }
// Antwoord: hele getallen vanaf 100, anders 3 significante cijfers
function nlAns(x){ return Math.abs(x)>=100 ? nlOut(String(Math.round(x))) : nlOut(x.toPrecision(3)); }
function calcState(topic,level){
  const k=topic+':'+level;
  if(!S.calc[k]) S.calc[k]={solo:0,helped:0,revealed:0,hist:[],order:[],pos:0,shown:false};
  return S.calc[k];
}
function calcInfo(C){
  if(C.mv){ const M=C.mv; return {T:{unit:M.unit,lvl:0,ask:M.ask,text:()=>M.story},ans:M.ans,alt:NaN}; }
  const T=CALC[C.k], [rs,tab]=RHO[T.s], rho=+rs.replace(',','.'), gas=tab==='12';
  const giveU=T.dims?'m³':T.give[3], giveVal=T.dims?C.vals.reduce((a,b)=>a*b,1):C.vals[0];
  const si=gas||giveU==='m³'||T.unit==='m³';
  const rhoC=gas?rho/1000:rho, base=giveVal*UF[giveU];   // g/cm³, en het gegeven in g of cm³
  const ansB=T.find==='m'?rhoC*base:base/rhoC, altB=T.find==='m'?base/rhoC:rhoC*base;
  return {T,rs,tab,rho,gas,si,giveU,giveVal,ans:ansB/UF[T.unit],alt:altB/UF[T.unit]};
}
// Hints en uitwerking volgen hetzelfde stappenplan
const STEP_NAMES = ['Gegevens','Gevraagd','Formule','Invullen','Rekenen','Eenheid'];
// Eenheden waarmee je rekent: g, cm³ en g/cm³, of bij grote hoeveelheden en gassen kg, m³ en kg/m³
function calcUnits(I){
  const find=I.T.find, q=find==='m'?'V':'m', uV=I.si?'m³':'cm³', uM=I.si?'kg':'g', uR=I.si?'kg/m³':'g/cm³';
  return {find, q, uV, uM, uR, sysU:q==='V'?uV:uM, resU:find==='m'?uM:uV};
}
// Omrekenfeit tussen twee eenheden
function convFact(a,b){
  const t=({'L|cm³':'1 L = 1 dm³ = 1000 cm³', 'cm³|dm³':'1 L = 1 dm³ = 1000 cm³', 'cm³|mL':'1 mL = 1 cm³', 'g|kg':'1 kg = 1000 g', 'L|m³':'1 m³ = 1000 L'})[[a,b].sort().join('|')];
  return t ? `<span class="nw">${t}</span>` : '';
}
function calcFormula(find){ return find==='m' ? 'ρ = m / V, dus m = ρ × V' : 'ρ = m / V, dus V = m / ρ'; }
function calcAsked(T){ return `${T.find==='m'?'de massa m':'het volume V'} in ${T.unit}`; }
// Uitwerking: gegevens, gevraagd, formule, invullen, rekenen, eenheid
function calcSteps(C){
  if(C.mv) return C.mv.guide.map(s=>[s.n,s.ok]);
  const I=calcInfo(C), T=I.T, U=calcUnits(I), f=U.find, nb='&nbsp;';
  let rhoTxt, rhoShow, rhoNum;
  if(I.gas){ rhoNum=I.rho; rhoShow=I.rs; rhoTxt=`ρ = ${I.rs}${nb}kg/m³ (BINAS tabel 12, bij 0${nb}°C)`; }
  else if(I.si){ rhoNum=I.rho*1000; rhoShow=nlOut(String(+rhoNum.toPrecision(6))); rhoTxt=`ρ = ${I.rs} · 10³${nb}kg/m³ = ${rhoShow}${nb}kg/m³ (BINAS tabel ${I.tab})`; }
  else { rhoNum=I.rho; rhoShow=I.rs; rhoTxt= T.lvl===1 ? `ρ = ${I.rs}${nb}g/cm³` : `ρ = ${I.rs}${nb}g/cm³ (BINAS tabel ${I.tab}: ${I.rs} · 10³${nb}kg/m³)`; }
  const giv=[];
  let givNum, givShow;
  if(T.dims){
    const [l,b,hh]=C.disp;
    givNum=I.giveVal; givShow=nlOut(String(+givNum.toFixed(4)));   // precies, zodat invullen en rekenen hetzelfde geven
    giv.push(`l = ${l}${nb}m, b = ${b}${nb}m, h = ${hh}${nb}m`, `V = l × b × h = ${l} × ${b} × ${hh} = ${givShow}${nb}m³`);
  } else {
    givNum=I.giveVal*UF[I.giveU]/UF[U.sysU];
    givShow= I.giveU===U.sysU ? C.disp[0] : nlNum(givNum);
    giv.push(`${U.q} = ${C.disp[0]}${nb}${I.giveU}${I.giveU!==U.sysU?` = ${givShow}${nb}${U.sysU}`:''}`);
  }
  giv.push(rhoTxt);
  const res=f==='m'?rhoNum*givNum:givNum/rhoNum, same=T.unit===U.resU;
  const why= f==='m' ? `Je rekende met ${U.uR} en ${U.uV}, dus de massa is in ${U.uM}.` : `Je rekende met ${U.uM} en ${U.uR}, dus het volume is in ${U.uV}.`;
  return [
    giv.join('<br>'),
    calcAsked(T),
    calcFormula(f),
    f==='m' ? `m = ${rhoShow} × ${givShow}` : `V = ${givShow} / ${rhoShow}`,
    `${f} = ${nlNum(res)}`,
    `${why}<br>${same ? `<b>${f} = ${nlAns(I.ans)}${nb}${T.unit}</b>` : `${f} = ${nlNum(res)}${nb}${U.resU} = <b>${nlAns(I.ans)}${nb}${T.unit}</b>`}`
  ].map((v,i)=>[STEP_NAMES[i],v]);
}
// Hint na een fout antwoord: eerst wat er mis lijkt te gaan, dan dezelfde stappen als aanwijzing (zonder het antwoord)
function calcHint(C){
  if(C.mv){ const R=C.res||{}; return {lead: R.msg?[R.msg] : R.type==='near'?['Je zit er dichtbij, maar het klopt nog niet precies. Rond pas aan het eind af.']:[], steps:C.mv.hint}; }
  const I=calcInfo(C), T=I.T, U=calcUnits(I), f=U.find, R=C.res, nb='&nbsp;', lead=[];
  if(R.type==='inverse') lead.push(f==='m' ? 'Je hebt gedeeld door de dichtheid. Voor de massa moet je juist vermenigvuldigen.' : 'Je hebt vermenigvuldigd. Voor het volume moet je de massa delen door de dichtheid.');
  else if(R.type==='big'||R.type==='small') lead.push(`Je antwoord is ${R.f} keer te ${R.type==='big'?'groot':'klein'}. Kijk goed naar de eenheden.`);
  else if(R.type==='near') lead.push('Je zit er dichtbij, maar het klopt nog niet precies. Controleer de dichtheid die je gebruikte, en rond pas aan het eind af.');
  const giv=[];
  if(T.dims){ const [l,b,hh]=C.disp; giv.push(`l = ${l}${nb}m, b = ${b}${nb}m, h = ${hh}${nb}m`); }
  else giv.push(`${U.q} = ${C.disp[0]}${nb}${I.giveU}`);
  if(T.tip) giv.push(T.tip);
  if(T.lvl===1) giv.push(`ρ = ${I.rs}${nb}g/cm³`);
  else if(I.gas) giv.push(`ρ: zoek ${rname(T.s)} op in BINAS tabel 12. Die tabel geeft de dichtheid in kg/m³, bij 0${nb}°C.`);
  else if(I.si) giv.push(`ρ: zoek ${rname(T.s)} op in BINAS tabel ${I.tab}. Daar staat de dichtheid in 10³${nb}kg/m³. Keer 1000 geeft de dichtheid in kg/m³.`);
  else giv.push(`ρ: zoek ${rname(T.s)} op in BINAS tabel ${I.tab}. Het getal in de tabel (×${nb}10³${nb}kg/m³) is ook de dichtheid in g/cm³.`);
  if(!T.dims && I.giveU!==U.sysU) giv.push(`Reken ${U.q==='V'?'het volume':'de massa'} om naar ${U.sysU}: ${convFact(I.giveU,U.sysU)}.`);
  const same=T.unit===U.resU;
  const steps=[
    giv.join('<br>'),
    calcAsked(T),
    calcFormula(f),
    f==='m' ? `Gebruik ρ in ${U.uR} en V in ${U.uV}. Dan passen de eenheden bij elkaar.` : `Gebruik m in ${U.uM} en ρ in ${U.uR}. Dan passen de eenheden bij elkaar.`,
    `Reken ${f==='m'?'ρ × V':'m / ρ'} uit. Rond nog niet af.`,
    (f==='m' ? `Met ${U.uR} en ${U.uV} krijg je de massa in ${U.uM}.` : `Met ${U.uM} en ${U.uR} krijg je het volume in ${U.uV}.`) + (same ? ' Dat is ook de eenheid die gevraagd wordt.' : ` Reken daarna om naar ${T.unit}: ${convFact(U.resU,T.unit)}.`)
  ].map((v,i)=>[STEP_NAMES[i],v]);
  return {lead, steps};
}
// Leest een getal met komma of punt. "1.500" kan ook 1500 betekenen: dan tellen beide lezingen.
function calcParse(raw){
  const s=String(raw).replace(/[\s\u00A0\u202F]/g,'').replace(/^[mMvV]?[=≈~]+/,'');
  const m=/^\d[\d.,]*|^[.,]\d+/.exec(s); if(!m) return null;
  let t=m[0].replace(/[.,]$/,''); const c=[];
  if(t.includes(',')&&t.includes('.')) c.push(t.lastIndexOf(',')>t.lastIndexOf('.') ? t.replace(/\./g,'').replace(',','.') : t.replace(/,/g,''));
  else if(t.includes(',')){ if(t.split(',').length===2) c.push(t.replace(',','.')); else c.push(t.replace(/,/g,'')); }
  else if(t.includes('.')){ if(t.split('.').length===2) c.push(t); if(/^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) c.push(t.replace(/\./g,'')); }
  else c.push(t);
  const n=c.map(Number).filter(v=>isFinite(v)); return n.length ? n : null;
}
function calcJudge(nums,I){
  const a=I.ans, near=(x,y,t)=>Math.abs(x-y)<=t*Math.abs(y), p2=x=>+(+x).toPrecision(2);
  if(nums.some(x=>near(x,a,0.02) || p2(x)===p2(a))) return {type:'ok'};
  const x=nums[0];
  if(near(x,I.alt,0.02)) return {type:'inverse'};
  for(const [k,f] of [[1e3,'1000'],[1e6,'een miljoen']]){
    if(near(x,a*k,0.02)) return {type:'big',f};
    if(near(x,a/k,0.02)) return {type:'small',f};
  }
  if(near(x,a,0.1)) return {type:'near'};
  return {type:'wrong'};
}
/* ---------- Massaverhoudingen (3e klas) ----------
   Drie niveaus: 1 kruislings vermenigvuldigen, 2 overmaat en ondermaat, 3 met volume en dichtheid uit BINAS.
   Elke opgave wordt bij de start gemaakt (andere reactie en andere getallen) en bewaard in S.calcCur.mv,
   met de uitwerking, het stappenplan en de hulpstappen erbij. */
// Massaverhoudingen uit de atoommassa's, afgerond op kleine hele getallen zoals in het boek.
// sp: stoffen in de volgorde van de verhouding; nr: aantal beginstoffen (de rest zijn reactieproducten)
const MV_R = [
  {id:'fes', sp:['ijzer','zwavel','ijzersulfide'], r:[7,4,11], nr:2, story:'Bij een practicum verhit je ijzerpoeder met zwavel. Er ontstaat ijzersulfide.'},
  {id:'zns', sp:['zink','zwavel','zinksulfide'], r:[2,1,3], nr:2, story:'Je docent laat zinkpoeder met zwavel reageren. Er ontstaat zinksulfide.'},
  {id:'cus', sp:['koper','zwavel','kopersulfide'], r:[4,1,5], nr:2, story:'Een koperdraad wordt verhit in zwaveldamp. Er ontstaat kopersulfide.'},
  {id:'mgo', sp:['magnesium','zuurstof','magnesiumoxide'], r:[3,2,5], nr:2, story:'Je verbrandt magnesiumlint. Het magnesium reageert met zuurstof tot magnesiumoxide.'},
  {id:'h2o', sp:['waterstof','zuurstof','water'], r:[1,8,9], nr:2, story:'In de motor van een raket reageert waterstof met zuurstof. Er ontstaat water.'},
  {id:'co2', sp:['koolstof','zuurstof','koolstofdioxide'], r:[3,8,11], nr:2, story:'Houtskool bestaat bijna helemaal uit koolstof. Bij een barbecue verbrandt de koolstof volledig tot koolstofdioxide.'},
  {id:'alo', sp:['aluminium','zuurstof','aluminiumoxide'], r:[9,8,17], nr:2, story:'Aluminiumpoeder verbrandt fel in zuurstof. Er ontstaat aluminiumoxide.'},
  {id:'cao', sp:['calcium','zuurstof','calciumoxide'], r:[5,2,7], nr:2, story:'Calcium reageert met zuurstof. Er ontstaat calciumoxide.'},
  {id:'cuo', sp:['koper','zuurstof','koperoxide'], r:[4,1,5], nr:2, story:'Je verhit koper in een brander. Het koper reageert met zuurstof tot zwart koperoxide.'},
  {id:'so2', sp:['zwavel','zuurstof','zwaveldioxide'], r:[1,1,2], nr:2, story:'Zwavel verbrandt met een blauwe vlam. Er ontstaat zwaveldioxide.'},
  {id:'nh3', sp:['stikstof','waterstof','ammoniak'], r:[14,3,17], nr:2, story:'In een fabriek reageert stikstof met waterstof. Er ontstaat ammoniak.'},
  {id:'ontl', sp:['water','waterstof','zuurstof'], r:[9,1,8], nr:1, story:'Met elektrolyse ontleed je water in waterstof en zuurstof.'}
];
// Dichtheden uit BINAS (zelfde getallen als in de tabellen bij de opgave). Gassen: kg/m³ bij 0 °C, en dat is ook g/L.
const MV_RHO = {
  ijzer:['7,87','8'], zink:['7,2','8'], koper:['8,96','8'], magnesium:['1,74','8'], aluminium:['2,70','8'], calcium:['1,55','8'],
  zwavel:['2,07','10A','zwavel (rombisch)'], water:['0,9982','11'], zuurstof:['1,43','12'], waterstof:['0,090','12']
};
const mvNum=s=>+s.replace(',','.');
function mvRand(lo,hi,step){ const n=Math.round((hi-lo)/step), d=decOf(step); return +(lo+step*Math.floor(Math.random()*(n+1))).toFixed(d); }
const mvIsReact=(R,i)=>i<R.nr;
function mvRatioTxt(R){ return `${R.sp.join(' : ')} = ${R.r.join(' : ')}`; }
function mvTable(cols,top,bot,unit){ return `<table class="vtab"><tr><th></th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr><tr><th>massa&shy;verhouding</th>${top.map(v=>`<td>${v}</td>`).join('')}</tr><tr><th>massa (${unit||'g'})</th>${bot.map(v=>`<td>${v}</td>`).join('')}</tr></table>`; }
const mvG=v=>`${v}${'&nbsp;'}g`;
// De vraag bij een gevraagde massa
function mvAskMass(R,g,a){
  if(!mvIsReact(R,a)) return `Bereken hoeveel gram ${R.sp[a]} er ontstaat.`;
  return mvIsReact(R,g) ? `Bereken hoeveel gram ${R.sp[a]} er nodig is.` : `Bereken hoeveel gram ${R.sp[a]} er heeft gereageerd.`;
}
// Stap: welke twee getallen uit de verhouding horen bij elkaar
function mvRatioStep(R,g,a,seed){
  const o=[0,1,2].find(i=>i!==g&&i!==a), right=`${R.sp[g]} : ${R.sp[a]} = ${R.r[g]} : ${R.r[a]}`;
  const cand=[`${R.sp[g]} : ${R.sp[a]} = ${R.r[a]} : ${R.r[g]}`, `${R.sp[g]} : ${R.sp[a]} = ${R.r[g]} : ${R.r[o]}`, `${R.sp[g]} : ${R.sp[a]} = ${R.r[o]} : ${R.r[a]}`];
  const wrong=[...new Set(cand)].filter(t=>t!==right).slice(0,2);
  return {n:'Verhouding',task:`Zoek in de massaverhouding de getallen van ${R.sp[g]} en ${R.sp[a]}.`,q:`Weet je welke getallen uit de massaverhouding bij ${R.sp[g]} en ${R.sp[a]} horen?`,ok:right,
    opts:guideChoices(right,wrong,seed),how:`In de massaverhouding ${mvRatioTxt(R)} hoort ${R.r[g]} bij ${R.sp[g]} en ${R.r[a]} bij ${R.sp[a]}.`};
}
// Stappen: verhoudingstabel, kruislings vermenigvuldigen en uitrekenen
function mvCrossSteps(R,g,a,mShow,mVal,res){
  const tab=mvTable([R.sp[g],R.sp[a]],[R.r[g],R.r[a]],[mShow,'x']);
  return [
    {n:'Invullen',task:`Zet de getallen in een verhoudingstabel en vermenigvuldig kruislings.${tab}`,q:'Weet je welke getallen je kruislings vermenigvuldigt?',tq:'Typ de drie getallen uit de tabel op de goede plek.',
      ok:`${tab}x = ${mShow} × ${R.r[a]} / ${R.r[g]}`,tpl:true,swap:true,
      fields:[{lab:'x =',ph:'getal',val:mVal,aria:`Massa van ${R.sp[g]} in g`},{op:'×',ph:'getal',val:R.r[a],aria:`Getal van ${R.sp[a]} uit de verhouding`},{op:'/',ph:'getal',val:R.r[g],aria:`Getal van ${R.sp[g]} uit de verhouding`}],
      how:`${mShow} en ${R.r[a]} staan schuin tegenover elkaar. Die vermenigvuldig je met elkaar. Daarna deel je door het getal dat overblijft: ${R.r[g]}.`},
    {n:'Rekenen',task:'Reken het uit met je rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`x = ${nlNum(res)}`,
      fields:[{lab:'x =',val:res,aria:'Uitkomst van je rekenmachine'}],how:`Typ op je rekenmachine: <span class="nw">${mShow} × ${R.r[a]} ÷ ${R.r[g]} =</span>`}
  ];
}
function mvAnswerStep(txt,ans,unit,why){
  return {n:'Antwoord',task:'Schrijf het antwoord op met de goede eenheid.',q:'Weet je in welke eenheid je antwoord is?',ok:`${txt} <b>${nlAns(ans)}&nbsp;${unit}</b>`,
    how:`${why} ${Math.abs(ans)>=100?'Rond af op een heel getal.':'Rond af op drie cijfers.'}`};
}
function mvAskStep(right,wrong,ask,seed){
  return {n:'Gevraagd',task:'Lees de vraag in de opgave nog eens goed.',q:'Weet je wat er wordt gevraagd en welke eenheid daarbij hoort?',ok:right,opts:guideChoices(right,wrong,seed),how:`Lees de vraag: “${ask}” Je moet dus ${right} berekenen.`};
}

// Niveau 1: massaverhouding en de massa van één stof gegeven
function mvGen1(R){
  const g=pick([0,1,2]), a=pick([0,1,2].filter(i=>i!==g)), o=[0,1,2].find(i=>i!==g&&i!==a);
  const m=Math.random()<0.6 ? mvRand(2,60,0.1) : mvRand(10,250,1), mShow=nlFixed(m,decOf(m%1?0.1:1)), ans=m*R.r[a]/R.r[g];
  const giv = !mvIsReact(R,g) ? `Er ontstaat ${mvG(mShow)} ${R.sp[g]}.` : R.nr===1 ? `Je ontleedt ${mvG(mShow)} ${R.sp[g]}.` : `Je laat ${mvG(mShow)} ${R.sp[g]} volledig reageren.`;
  const ask=mvAskMass(R,g,a), seed=Math.floor(m*10);
  const guide=[
    mvRatioStep(R,g,a,seed),
    mvAskStep(`de massa van ${R.sp[a]} in g`,[`de massa van ${R.sp[o]} in g`,`de massa van ${R.sp[a]} in kg`],ask,seed+1),
    ...mvCrossSteps(R,g,a,mShow,m,ans),
    mvAnswerStep(`Er ${mvIsReact(R,a)?(mvIsReact(R,g)?'is':'heeft'):'ontstaat'}`,ans,'g','Je rekende met grammen, dus je antwoord is in gram.')
  ];
  guide[guide.length-1].ok = `${cap(R.sp[a])}: <b>${nlAns(ans)}&nbsp;g</b>`;
  return {story:`${R.story} <span class="mvr">Massaverhouding: ${mvRatioTxt(R)}</span>${giv}`, ask, unit:'g', ans,
    wrongs:[[m*R.r[g]/R.r[a],'Je hebt de verhouding omgedraaid. Kijk goed welk getal bij welke stof hoort.']],
    hint:[['Verhouding',`Zoek in de massaverhouding het getal van ${R.sp[g]} en het getal van ${R.sp[a]}.`],
      ['Verhoudingstabel','Zet de getallen uit de verhouding in de bovenste rij. Zet de massa die je weet eronder, en x op de plek van wat je zoekt.'],
      ['Kruislings','Vermenigvuldig de twee getallen die schuin tegenover elkaar staan. Deel dan door het derde getal.'],
      ['Antwoord','Rond af op drie cijfers en zet er g achter.']],
    guide};
}

// Niveau 2: twee beginstoffen met elk een massa (Chemie Overal 3 vwo, paragraaf 4.4).
// 'over': welke stof is in overmaat en hoeveel blijft er over. 'prod': hoeveel reactieproduct ontstaat (reken door met de ondermaat).
function mvGen2(R){
  const [A,B]=R.sp, [a,b]=R.r;
  let mA,mB,needB,f;
  do{ mA=mvRand(4,60,0.1); needB=mA*b/a; f=Math.random()<0.5 ? 0.45+Math.random()*0.4 : 1.2+Math.random()*0.7; mB=+(needB*f).toFixed(1); }
  while(mB<0.5 || Math.abs(mB/needB-1)<0.15);
  const bOver=mB>needB, X=bOver?1:0, Y=1-X;            // X in overmaat, Y in ondermaat
  const m=[mA,mB], show=m.map(v=>nlOut(String(v))), sp=R.sp, r=R.r;
  const needX=m[Y]*r[X]/r[Y];
  const type=Math.random()<0.6?'over':'prod';
  const prod=m[Y]*r[2]/r[Y];
  const ans= type==='over' ? m[X]-needX : prod;
  const ask= type==='over' ? `Bereken welke stof in overmaat is en hoeveel gram ervan overblijft.` : `Bereken hoeveel gram ${sp[2]} er ontstaat.`;
  const seed=Math.floor(mA*10);
  // Zoals in het boek: reken met de massa van de eerste stof uit hoeveel er van de tweede nodig is, en vergelijk
  const from=0, to=1, need=needB;
  const tab=mvTable([sp[from],sp[to]],[r[from],r[to]],[show[from],'x']);
  const guide=[
    mvRatioStep(R,from,to,seed),
    {n:'Nodig',task:`Bereken hoeveel gram ${sp[to]} er nodig is om alle ${mvG(show[from])} ${sp[from]} te laten reageren.`,q:`Weet je hoe je uitrekent hoeveel gram ${sp[to]} er nodig is?`,
      ok:`${tab}x = ${show[from]} × ${r[to]} / ${r[from]} = ${nlNum(need)}&nbsp;g ${sp[to]}`,fields:[{lab:`${sp[to]} =`,unit:'g',val:need,aria:`Benodigde massa ${sp[to]} in g`}],
      how:`Maak een verhoudingstabel met ${sp[from]} en ${sp[to]}. Vermenigvuldig kruislings: ${show[from]} × ${r[to]} / ${r[from]}.`},
    {n:'Vergelijken',task:`Vergelijk wat er nodig is met wat er is: ${mvG(show[to])} ${sp[to]}.`,q:'Weet je welke stof in overmaat is?',
      ok:`Nodig: ${nlNum(need)}&nbsp;g ${sp[to]}. Er is ${mvG(show[to])}. ${cap(sp[X])} is in overmaat, ${sp[Y]} is in ondermaat.`,
      opts:guideChoices(`${sp[X]} is in overmaat`,[`${sp[Y]} is in overmaat`],seed+2),
      how:`Er is ${bOver?'meer':'minder'} ${sp[to]} (${mvG(show[to])}) dan nodig (${nlNum(need)}&nbsp;g). ${bOver?`Dus ${sp[to]} is in overmaat en ${sp[from]} reageert helemaal: ${sp[from]} is in ondermaat.`:`Dus ${sp[to]} is op voordat alle ${sp[from]} heeft gereageerd: ${sp[to]} is in ondermaat en ${sp[from]} is in overmaat.`}`}];
  if(type==='over'){
    if(!bOver) guide.push({n:'Reageert',task:`Bereken hoeveel gram ${sp[X]} er reageert met alle ${mvG(show[Y])} ${sp[Y]}.`,q:`Weet je hoe je uitrekent hoeveel ${sp[X]} er reageert?`,
      ok:`${mvTable([sp[Y],sp[X]],[r[Y],r[X]],[show[Y],'x'])}x = ${show[Y]} × ${r[X]} / ${r[Y]} = ${nlNum(needX)}&nbsp;g ${sp[X]}`,fields:[{lab:`${sp[X]} =`,unit:'g',val:needX,aria:`Massa ${sp[X]} die reageert, in g`}],
      how:`Reken met de ondermaat: maak een verhoudingstabel met ${sp[Y]} en ${sp[X]} en vermenigvuldig kruislings.`});
    guide.push({n:'Overmaat',task:`Bereken hoeveel gram ${sp[X]} er overblijft.`,q:'Weet je hoe je de overmaat uitrekent?',ok:`overmaat = ${show[X]} − ${nlNum(needX)} = ${nlNum(ans)}&nbsp;g`,
      fields:[{lab:'overmaat =',unit:'g',val:ans,aria:`Overmaat ${sp[X]} in g`}],how:`Er is ${mvG(show[X])} ${sp[X]}, en er reageert ${nlNum(needX)}&nbsp;g. Wat overblijft is de overmaat: ${show[X]} − ${nlNum(needX)}.`});
    guide.push(mvAnswerStep('Er blijft over:',ans,'g','Je rekende met grammen, dus je antwoord is in gram.'));
    guide[guide.length-1].ok = `${cap(sp[X])} is in overmaat. Er blijft <b>${nlAns(ans)}&nbsp;g ${sp[X]}</b> over.`;
  } else {
    guide.push({n:'Doorrekenen',task:`Reken door met de ondermaat: bereken hoeveel gram ${sp[2]} er ontstaat uit ${mvG(show[Y])} ${sp[Y]}.`,q:'Weet je met welke stof je doorrekent?',
      ok:`${mvTable([sp[Y],sp[2]],[r[Y],r[2]],[show[Y],'x'])}x = ${show[Y]} × ${r[2]} / ${r[Y]} = ${nlNum(prod)}&nbsp;g ${sp[2]}`,fields:[{lab:`${sp[2]} =`,unit:'g',val:prod,aria:`Massa ${sp[2]} in g`}],
      how:`Als de ondermaat (${sp[Y]}) op is, stopt de reactie. Reken dus altijd door met de ondermaat: verhoudingstabel met ${sp[Y]} en ${sp[2]}.`});
    guide.push(mvAnswerStep('Er ontstaat:',prod,'g','Je rekende met grammen, dus je antwoord is in gram.'));
    guide[guide.length-1].ok = `Er ontstaat <b>${nlAns(prod)}&nbsp;g ${sp[2]}</b>.`;
  }
  // Eerst kiezen welke stof in overmaat (of ondermaat) is, dan pas het getal (Devin 8-12)
  const kies={vraag: type==='over'?'Welke stof is in overmaat?':`Welke stof is in ondermaat? Daarmee reken je door.`, opts:[sp[0],sp[1]], goed: type==='over'?X:Y,
    uitleg:`Uit ${mvG(show[Y])} ${sp[Y]} heb je ${nlNum(needX)}&nbsp;g ${sp[X]} nodig. Er is ${mvG(show[X])} ${sp[X]}, dat is meer. Dus ${sp[X]} is in overmaat en ${sp[Y]} is in ondermaat.`};
  return {story:`${R.story} <span class="mvr">Massaverhouding: ${mvRatioTxt(R)}</span>Je laat ${mvG(show[0])} ${sp[0]} reageren met ${mvG(show[1])} ${sp[1]}.`, ask, unit:'g', ans, kies,
    wrongs: type==='over' ? [[needX,`Dat is hoeveel gram ${sp[X]} er reageert. De overmaat is wat er overblijft: wat er is, min wat er reageert.`],[m[Y]*r[Y]/r[X],'Je hebt de verhouding omgedraaid. Kijk goed welk getal bij welke stof hoort.']]
                          : [[m[X]*r[2]/r[X],`Je rekende door met ${sp[X]}, maar dat is de overmaat. Reken altijd door met de ondermaat: ${sp[Y]}.`],[m[0]+m[1],'Je telde de twee massa’s op. Maar niet alles reageert: een deel van de overmaat blijft over. Reken door met de ondermaat.']],
    hint:[['Nodig',`Reken met een verhoudingstabel uit hoeveel gram ${sp[1]} er nodig is voor alle ${sp[0]}.`],
      ['Vergelijken','Vergelijk wat er nodig is met wat er is. Welke stof is in overmaat en welke in ondermaat?'],
      type==='over' ? ['Overmaat','De overmaat is: wat er is, min wat er reageert.'] : ['Doorrekenen','Reken door met de ondermaat, want als die op is stopt de reactie.'],
      ['Antwoord','Rond af op drie cijfers en zet er g achter.']],
    guide};
}

// Niveau 3: het volume van een stof gegeven. Met de dichtheid uit BINAS naar de massa, dan kruislings.
const MV3 = MV_R.flatMap(R=>R.sp.map((s,g)=>({R,g})).filter(x=>mvIsReact(x.R,x.g) && MV_RHO[x.R.sp[x.g]] && MV_RHO[x.R.sp[x.g]][1]!=='12'));
function mvGen3(){
  const {R,g}=pick(MV3), a=pick([0,1,2].filter(i=>i!==g)), sp=R.sp, r=R.r;
  const [rsG,tabG,nameG]=MV_RHO[sp[g]], rhoG=mvNum(rsG), liq=tabG==='11', gU=liq?'mL':'cm³';
  const V= liq ? mvRand(10,200,1) : mvRand(1,15,0.1), Vs=nlFixed(V,liq?0:1), mG=rhoG*V, mA=mG*r[a]/r[g];
  const volOk=MV_RHO[sp[a]] && Math.random()<0.5, gasA=volOk && MV_RHO[sp[a]][1]==='12';
  const [rsA,tabA,nameA]=volOk?MV_RHO[sp[a]]:[];
  const rhoA=volOk?mvNum(rsA):0, ans= volOk ? mA/rhoA : mA, unit= volOk ? (gasA?'L':'cm³') : 'g';
  const giv = R.nr===1 ? `Je ontleedt ${Vs}&nbsp;${gU} ${sp[g]}.` : `Je laat ${Vs}&nbsp;${gU} ${sp[g]} volledig reageren.`;
  const verb = mvIsReact(R,a) ? 'er nodig is' : 'er ontstaat';
  const ask = volOk ? (gasA ? `Bereken hoeveel liter ${sp[a]} ${verb}. Ga uit van gas van 0&nbsp;°C.` : `Bereken hoeveel cm³ ${sp[a]} ${verb}.`) : mvAskMass(R,g,a);
  const note = sp[g]==='zwavel'||(volOk&&sp[a]==='zwavel') ? ' Ga uit van rombische zwavel.' : '';
  const seed=Math.floor(V*10);
  const rhoHow=(nm,tab,rs)=>`Open tabel ${tab} hieronder bij BINAS en zoek ${nm}. Daar staat ${rs}. Dat is de dichtheid in 10³&nbsp;kg/m³. Hetzelfde getal is de dichtheid in g/cm³.`;
  const mShow=nlNum(mG);
  const guide=[
    {n:'Dichtheid',task:`Zoek de dichtheid van ${sp[g]} op in BINAS tabel ${tabG}.`,q:'Weet je hoe je de dichtheid opzoekt?',ok:`ρ = ${rsG}&nbsp;g/cm³ (BINAS tabel ${tabG})`,
      fields:[{lab:'ρ =',unit:'g/cm³',val:rhoG,tol:0.005,aria:`Dichtheid van ${sp[g]} in g/cm³`}],how:rhoHow(nameG||sp[g],tabG,rsG)},
    {n:'Massa',task:`Bereken de massa van ${Vs}&nbsp;${gU} ${sp[g]}.`,q:`Weet je hoe je de massa van ${sp[g]} uitrekent?`,ok:`m = ρ × V = ${rsG} × ${Vs} = ${mShow}&nbsp;g ${sp[g]}`,
      fields:[{lab:'m =',unit:'g',val:mG,aria:`Massa ${sp[g]} in g`}],how:`Gebruik m = ρ × V. ${liq?'1&nbsp;mL = 1&nbsp;cm³, dus ':''}Met ρ in g/cm³ en V in cm³ krijg je de massa in g: ${rsG} × ${Vs}.`},
    mvRatioStep(R,g,a,seed),
    ...mvCrossSteps(R,g,a,mShow,mG,mA).map(s=>s.n==='Rekenen'&&volOk?{...s,task:`Reken de massa van ${sp[a]} uit. Rond nog niet af.`}:s)
  ];
  if(volOk){
    guide.push(gasA
      ? {n:'Dichtheid',task:`Zoek de dichtheid van ${sp[a]} op in BINAS tabel 12.`,q:'Weet je hoe je de dichtheid van een gas opzoekt?',ok:`ρ = ${rsA}&nbsp;kg/m³ = ${rsA}&nbsp;g/L (BINAS tabel 12, bij 0&nbsp;°C)`,
          fields:[{lab:'ρ =',unit:'g/L',val:rhoA,tol:0.005,aria:`Dichtheid van ${sp[a]} in g/L`}],how:`Tabel 12 geeft de dichtheid van gassen in kg/m³, bij 0&nbsp;°C. Bij ${sp[a]} staat ${rsA}. Omdat 1&nbsp;kg = 1000&nbsp;g en 1&nbsp;m³ = 1000&nbsp;L, is dat ook ${rsA}&nbsp;g/L.`}
      : {n:'Dichtheid',task:`Zoek de dichtheid van ${sp[a]} op in BINAS tabel ${tabA}.`,q:'Weet je hoe je de dichtheid opzoekt?',ok:`ρ = ${rsA}&nbsp;g/cm³ (BINAS tabel ${tabA})`,
          fields:[{lab:'ρ =',unit:'g/cm³',val:rhoA,tol:0.005,aria:`Dichtheid van ${sp[a]} in g/cm³`}],how:rhoHow(nameA||sp[a],tabA,rsA)});
    guide.push({n:'Volume',task:`Reken de massa van ${sp[a]} om naar het volume.`,q:'Weet je hoe je van massa naar volume gaat?',ok:`V = m / ρ = ${nlNum(mA)} / ${rsA} = ${nlNum(ans)}&nbsp;${unit}`,
      fields:[{lab:'V =',unit,val:ans,aria:`Volume ${sp[a]} in ${unit}`}],how:`Gebruik V = m / ρ: ${nlNum(mA)} / ${rsA}. Met m in g en ρ in ${gasA?'g/L':'g/cm³'} krijg je het volume in ${unit}.`});
  }
  guide.push(mvAnswerStep('',ans,unit, volOk ? (gasA?'Je deelde grammen door g/L, dus je antwoord is in liter.':'Je deelde grammen door g/cm³, dus je antwoord is in cm³.') : 'Je rekende met grammen, dus je antwoord is in gram.'));
  guide[guide.length-1].ok = `${cap(sp[a])}: <b>${nlAns(ans)}&nbsp;${unit}</b>`;
  const wrongs=[[V*r[a]/r[g]/(volOk?rhoA:1),'Je rekende met het volume alsof het de massa is. Reken eerst de massa uit met de dichtheid: m = ρ × V.'],[mG*r[g]/r[a]/(volOk?rhoA:1),'Je hebt de verhouding omgedraaid. Kijk goed welk getal bij welke stof hoort.']];
  if(volOk) wrongs.push([mA,`Dit is de massa van ${sp[a]} in gram. Gevraagd is het volume: deel nog door de dichtheid.`],[mA*rhoA,'Voor het volume deel je de massa door de dichtheid: V = m / ρ.']);
  return {story:`${R.story} <span class="mvr">Massaverhouding: ${mvRatioTxt(R)}</span>${giv}${note}`, ask, unit, ans, tabs:[...new Set([tabG,volOk?tabA:null].filter(Boolean))], wrongs,
    hint:[['Dichtheid',`Zoek de dichtheid van ${sp[g]} op in BINAS tabel ${tabG}.`],['Massa',`Reken de massa van ${sp[g]} uit met m = ρ × V.`],
      ['Kruislings',`Reken met de massaverhouding en een verhoudingstabel de massa van ${sp[a]} uit.`],
      ...(volOk?[['Volume',`Zoek de dichtheid van ${sp[a]} op${gasA?' in tabel 12 (bij 0&nbsp;°C, in kg/m³ = g/L)':''} en reken uit: V = m / ρ.`]]:[]),
      ['Antwoord',`Rond af op drie cijfers en zet er ${unit} achter.`]],
    guide};
}
// Niveau 4: massaverhouding afleiden (Chemie Overal 3 vwo, paragraaf 3.3).
// a) uit meetgegevens met de wet van behoud van massa, b) uit de reactievergelijking met molecuulmassa's.
// Het antwoord is een verhouding van twee getallen, zoals in het boek (bv. 26,0 : 34,0). Twee invulvakjes (ratio:true);
// nagekeken wordt de verhouding b/a, dus 1 : 1,31 is ook goed.
const MV4_EQ = [
  {str:'2 H2 + O2 → 2 H2O', story:'Waterstof verbrandt tot water.'},
  {str:'C + O2 → CO2', story:'Koolstof verbrandt volledig tot koolstofdioxide.'},
  {str:'S + O2 → SO2', story:'Zwavel verbrandt tot zwaveldioxide.'},
  {str:'N2 + 3 H2 → 2 NH3', story:'Stikstof en waterstof reageren tot ammoniak.'},
  {str:'2 Mg + O2 → 2 MgO', story:'Magnesium verbrandt tot magnesiumoxide.'},
  {str:'4 Al + 3 O2 → 2 Al2O3', story:'Aluminium reageert met zuurstof tot aluminiumoxide.'},
  {str:'CH4 + 2 O2 → CO2 + 2 H2O', story:'Methaan verbrandt volledig.'},
  {str:'2 CO + O2 → 2 CO2', story:'Koolstofmono-oxide verbrandt tot koolstofdioxide.'},
  {str:'2 H2O2 → 2 H2O + O2', story:'Waterstofperoxide ontleedt in water en zuurstof.'},
  {str:'Fe + S → FeS', story:'IJzer reageert met zwavel tot ijzersulfide.'},
  {str:'2 H2O → 2 H2 + O2', story:'Water wordt ontleed met elektrolyse.'}
];
const MV4_NAAM={H2:'waterstof',O2:'zuurstof',H2O:'water',C:'koolstof',CO2:'koolstofdioxide',S:'zwavel',SO2:'zwaveldioxide',N2:'stikstof',NH3:'ammoniak',Mg:'magnesium',MgO:'magnesiumoxide',
  Al:'aluminium',Al2O3:'aluminiumoxide',CH4:'methaan',CO:'koolstofmono-oxide',H2O2:'waterstofperoxide',Fe:'ijzer',FeS:'ijzersulfide'};
function mv4Parse(str){ const [l,r]=str.split(' → '), part=t=>t.split(' + ').map(x=>{ const m=/^(\d+) (.+)$/.exec(x); return m?[+m[1],m[2]]:[1,x]; });
  return {L:part(l),R:part(r),alle:part(l).concat(part(r))}; }
function mv4Meet(){
  const R=pick(MV_R.filter(x=>x.nr===2 && x.r[0]!==x.r[1])), sp=R.sp, r=R.r;   // zonder 1 : 1 (zwavel en zuurstof), dat is te makkelijk
  const mA=mvRand(1.5,30,0.1), mP=+(mA*r[2]/r[0]).toFixed(1), mB=+(mP-mA).toFixed(1);   // massa's zoals gemeten (één decimaal)
  const ontbreekt=Math.random()<0.5 ? 1 : 2;           // welke massa niet gegeven is: de tweede beginstof of het product
  const m=[mA,mB,mP], show=m.map(v=>nlFixed(v,1));
  const paren=[[0,1],[0,2],[1,2],[1,0]], [i,j]=pick(paren), ans=m[j]/m[i];
  const zin = ontbreekt===1 ? `Je laat ${mvG(show[0])} ${sp[0]} volledig reageren met ${sp[1]}. Er ontstaat ${mvG(show[2])} ${sp[2]}. Er blijft niets over.`
                            : `Je laat ${mvG(show[0])} ${sp[0]} reageren met ${mvG(show[1])} ${sp[1]}. Beide stoffen reageren helemaal op.`;
  const ask=`Bereken de massaverhouding ${sp[i]} : ${sp[j]} (één decimaal).`;
  const seed=Math.floor(mA*10);
  const behoud = ontbreekt===1
    ? {n:'Behoud van massa',task:`Bereken hoeveel gram ${sp[1]} er heeft gereageerd.`,q:'Weet je hoe je die massa uitrekent?',ok:`m ${sp[1]} = ${show[2]} − ${show[0]} = ${show[1]}&nbsp;g`,
        fields:[{lab:`m ${sp[1]} =`,unit:'g',val:mB,aria:`Massa ${sp[1]} in g`}],how:`Wet van behoud van massa: de beginstoffen samen wegen evenveel als het reactieproduct. Dus ${sp[1]} = ${show[2]} − ${show[0]}.`}
    : {n:'Behoud van massa',task:`Bereken hoeveel gram ${sp[2]} er ontstaat.`,q:'Weet je hoe je die massa uitrekent?',ok:`m ${sp[2]} = ${show[0]} + ${show[1]} = ${show[2]}&nbsp;g`,
        fields:[{lab:`m ${sp[2]} =`,unit:'g',val:mP,aria:`Massa ${sp[2]} in g`}],how:`Wet van behoud van massa: het reactieproduct weegt evenveel als de beginstoffen samen. Dus ${sp[2]} = ${show[0]} + ${show[1]}.`};
  const nodig=[i,j].includes(ontbreekt);
  const guide=[...(nodig?[behoud]:[]),
    {n:'Verhouding',task:`Schrijf de massa’s van ${sp[i]} en ${sp[j]} als verhouding.`,q:'Weet je welke massa’s je als verhouding schrijft?',ok:`${sp[i]} : ${sp[j]} = ${show[i]} : ${show[j]}`,
      opts:guideChoices(`${sp[i]} : ${sp[j]} = ${show[i]} : ${show[j]}`,[`${sp[i]} : ${sp[j]} = ${show[j]} : ${show[i]}`,`${sp[i]} : ${sp[j]} = ${show[i]} : ${show[3-i-j]}`],seed),
      how:`Zet de massa van ${sp[i]} links en die van ${sp[j]} rechts, in dezelfde volgorde als in de vraag.`},
    {n:'Antwoord',task:'Schrijf de massaverhouding op.',q:'Weet je hoe je de verhouding opschrijft?',ok:`${sp[i]} : ${sp[j]} = <b>${show[i]} : ${show[j]}</b>`,how:'De massa’s zijn de verhouding. Je hoeft niet te delen.'}];
  const wrongs=[[m[i]/m[j],'Je hebt de verhouding omgedraaid. Deel de massa van de tweede stof door die van de eerste.']];
  if(ontbreekt===1 && j===1) wrongs.push([mP/mA,`Dit is ${sp[2]} gedeeld door ${sp[0]}. Reken eerst uit hoeveel ${sp[1]} er heeft gereageerd: ${show[2]} − ${show[0]}.`]);
  if(ontbreekt===1 && i===1) wrongs.push([m[j]/mP,`Je gebruikte de massa van ${sp[2]} als massa van ${sp[1]}. Reken eerst uit hoeveel ${sp[1]} er heeft gereageerd.`]);
  return {story:`${R.story} ${zin}`, ask, unit:'', ans, ratio:true, fin:`${show[i]} : ${show[j]}`, wrongs,
    hint:[...(nodig?[['Behoud van massa','Beginstoffen samen = reactieproducten samen. Zo vind je de massa die niet gegeven is.']]:[]),
      ['Verhouding',`Schrijf op: ${sp[i]} : ${sp[j]} = massa ${sp[i]} : massa ${sp[j]}, in dezelfde volgorde als in de vraag.`],['Antwoord','Geef beide getallen met één decimaal.']], guide};
}
function mv4Verg(){
  const E=pick(MV4_EQ), P=mv4Parse(E.str), alle=P.alle;
  let a,b; do{ a=Math.floor(Math.random()*alle.length); b=Math.floor(Math.random()*alle.length); } while(a===b);
  const [ca,fa]=alle[a], [cb,fb]=alle[b], Ma=mmMol(fa), Mb=mmMol(fb), ma=ca*Ma, mb=cb*Mb, ans=mb/ma, na=MV4_NAAM[fa], nb=MV4_NAAM[fb];
  const regel=(c,f,M)=>`${c} × ${mmU(M)} = ${mmU(c*M)}&nbsp;u`;
  const seed=a*7+b;
  const guide=[
    {n:'Molecuulmassa',task:`Bereken de molecuulmassa van ${fmt(fa)} en van ${fmt(fb)}.`,q:'Weet je hoe je de molecuulmassa’s uitrekent?',ok:`${fmt(fa)}: ${mmSom(mmTel(fa))} = ${mmU(Ma)}&nbsp;u<br>${fmt(fb)}: ${mmSom(mmTel(fb))} = ${mmU(Mb)}&nbsp;u`,
      fields:[{lab:`${fa}:`,unit:'u',val:Ma,tol:0.003,aria:`Molecuulmassa van ${na} in u`},{lab:`${fb}:`,unit:'u',val:Mb,tol:0.003,aria:`Molecuulmassa van ${nb} in u`}],
      how:'Zoek de atoommassa’s op in het periodiek systeem. Doe aantal atomen × atoommassa en tel op.'},
    {n:'Coëfficiënten',task:'Doe elke molecuulmassa keer de coëfficiënt uit de reactievergelijking.',q:'Weet je wat je met de coëfficiënten doet?',ok:`${na}: ${regel(ca,fa,Ma)}<br>${nb}: ${regel(cb,fb,Mb)}`,
      fields:[{lab:`${na}:`,unit:'u',val:ma,tol:0.003,aria:`Massa van ${na} in de reactie, in u`},{lab:`${nb}:`,unit:'u',val:mb,tol:0.003,aria:`Massa van ${nb} in de reactie, in u`}],
      how:`In de vergelijking staat ${ca>1?ca:'(geen getal, dus) 1'} vóór ${fmt(fa)} en ${cb>1?cb:'(geen getal, dus) 1'} vóór ${fmt(fb)}. Zoveel moleculen reageren of ontstaan er, dus zoveel keer tel je de molecuulmassa.`},
    {n:'Antwoord',task:'Schrijf de massaverhouding op.',q:'Weet je hoe je de verhouding opschrijft?',ok:`${na} : ${nb} = <b>${mmU(ma)} : ${mmU(mb)}</b>`,how:'De twee massa’s in u zijn de massaverhouding. Je hoeft niet te delen.'}];
  const wrongs=[[ma/mb,'Je hebt de verhouding omgedraaid. Deel de massa van de tweede stof door die van de eerste.'],
    [Mb/Ma,'Je bent de coëfficiënten vergeten. Doe elke molecuulmassa keer het getal dat ervoor staat in de reactievergelijking.']];
  return {pt:true, story:`${E.story} <span class="mvr">${E.str.replace(/(\d+ )?([A-Z][A-Za-z0-9]*)/g,(m0,c,f)=>(c||'')+fmt(f))}</span>`, ask:`Bereken met de reactievergelijking de massaverhouding ${na} : ${nb}.`,
    unit:'', ans, ratio:true, fin:`${mmU(ma)} : ${mmU(mb)}`, wrongs,
    hint:[['Molecuulmassa',`Bereken de molecuulmassa van ${fmt(fa)} en ${fmt(fb)} met het periodiek systeem.`],['Coëfficiënten','Doe elke molecuulmassa keer de coëfficiënt in de vergelijking.'],
      ['Antwoord',`Schrijf op: ${na} : ${nb} = massa ${na} : massa ${nb}.`]], guide};
}
function mvGen4(){ return Math.random()<0.5 ? mv4Meet() : mv4Verg(); }
function mvGen(lvl,avoid){
  let M, tries=0;
  do{ M = lvl===1 ? mvGen1(pick(MV_R)) : lvl===2 ? mvGen2(pick(MV_R.filter(R=>R.nr===2))) : lvl===3 ? mvGen3() : mvGen4(); M.key=M.story.slice(0,30)+M.ask.slice(0,60); }
  while(M.key===avoid && ++tries<10);
  // een typische fout die toevallig hetzelfde getal geeft (bij 1 : 1) is geen fout
  M.wrongs=M.wrongs.filter(([v])=>Math.abs(v/M.ans-1)>=0.03);
  return M;
}
function mvJudge(nums,M){
  const near=(x,y,t)=>Math.abs(x-y)<=t*Math.abs(y), p2=x=>+(+x).toPrecision(2);
  // M.tol: strenger nakijken (molecuulmassa: een vergeten H-atoom moet fout zijn), dan geen afronding op twee cijfers
  if(nums.some(x=>near(x,M.ans,M.tol||0.02)||(!M.tol&&p2(x)===p2(M.ans)))) return {type:'ok'};
  const x=nums[0];
  for(const [v,msg] of M.wrongs) if(near(x,v,0.02)) return {type:'wrong',msg};
  if(near(x,M.ans*1000,0.02)||near(x,M.ans/1000,0.02)) return {type:'wrong',msg:'Je antwoord is 1000 keer te groot of te klein. Kijk goed naar de eenheden.'};
  if(near(x,M.ans,M.tol?0.03:0.1)) return {type:'near'};
  return {type:'wrong'};
}

function startCalc(topic,level){
  if(TOPICS[topic].model){
    const st=calcState(topic,level), ld=levelDef(topic,level), md=TOPICS[topic].model, M=md==='d1' ? d1Gen(ld,st.lastKey,st.solo) : md==='pct' ? pctGen(ld[2],st.lastKey) : md==='mm' ? mmGen(ld[2],st.lastKey) : mvGen(ld[2],st.lastKey); st.lastKey=M.key;
    S.calcCur={topic,level,mv:M,disp:[''],tries:0,phase:'ask',res:null,last:''};
    go({name:'calc',topic,level}, S.screen.name==='calc'?'next':undefined); return;
  }
  const st=calcState(topic,level), ld=levelDef(topic,level);
  const list=CALC.map((q,i)=>q.lvl===ld[2]?i:-1).filter(i=>i>=0);
  // Alle opgaven van het niveau in willekeurige volgorde; opnieuw schudden als de lijst op is of als er opgaven bij zijn gekomen
  if(st.pos>=st.order.length || st.order.length!==list.length || st.order.some(i=>!CALC[i]||CALC[i].lvl!==ld[2])){ st.order=shuffle(list); st.pos=0; }
  const k=st.order[st.pos++], T=CALC[k];
  // Steeds een ander getal: nooit hetzelfde als de vorige keer bij deze opgave
  if(!st.last) st.last={};
  let vals, disp, tries=0;
  do{
    vals=[]; disp=[];
    (T.dims||[T.give]).forEach(([lo,hi,step])=>{
      const d=T.dec!=null?T.dec:decOf(step), n=Math.round((hi-lo)/step);
      const v=+(lo+step*Math.floor(Math.random()*(n+1))).toFixed(d);
      vals.push(v); disp.push(nlFixed(v,d));
    });
  } while(disp.join('|')===st.last[k] && ++tries<20);
  st.last[k]=disp.join('|');
  S.calcCur={topic,level,k,vals,disp,tries:0,phase:'ask',res:null,last:''};
  go({name:'calc',topic,level}, S.screen.name==='calc'?'next':undefined);
}
function answerCalc(raw){
  { const C=S.calcCur;   // overmaat/ondermaat: de keuze wordt bij de eerste keer Controleer nagekeken (één poging, telt als antwoord)
    if(C && C.mv && C.mv.kies && C.kies==null){
      if(C.kiesSel==null){ C.kiesMis=true; C.kiesConcept=raw; save(); render({still:true}); return; }
      C.kies=C.kiesSel; C.kiesMis=false; count(C.kies===C.mv.kies.goed,C.topic);
    } }
  const C=S.calcCur; if(!C || (C.phase!=='ask'&&C.phase!=='hint')) return;
  let nums;
  if(C.mv && C.mv.ratio){ const d=String(raw).split(':'), a=d.length===2&&calcParse(d[0]), b=d.length===2&&calcParse(d[1]); nums = a&&b&&a[0]>0 ? [b[0]/a[0]] : null; }
  else nums=calcParse(raw);
  if(!nums){ C.res={type:'nan',prev:C.res}; save(); render(); return; }
  const I=calcInfo(C), r=C.mv ? mvJudge(nums,C.mv) : calcJudge(nums,I), st=calcState(C.topic,C.level);
  C.last=String(raw).trim().slice(0,30);
  if(C.tries===0) count(r.type==='ok',C.topic);
  C.tries++; C.res=r;
  if(r.type==='ok'){ C.phase='right'; if(C.tries===1){ st.solo++; st.hist.push('g'); } else { st.helped++; st.hist.push('h'); hintFix(C.topic); } }
  else if(C.tries===1) C.phase='hint';
  else { C.phase='guide'; C.guide={pos:0,ans:[]}; st.revealed++; st.hist.push('r'); }
  save(); render();
  if(r.type!=='ok') shakeCard();
  if(C.phase==='guide') guideScroll();
}
function nextCalc(){
  const C=S.calcCur; if(!C) return;
  const guideDone=C.phase==='guide' && C.guide && C.guide.pos>=calcGuide(C).length;
  if(C.phase!=='right' && C.phase!=='shown' && !guideDone) return;
  if(C.mv && C.mv.mat && C.matPick==null) return;   // eerst het materiaal kiezen
  if(C.mv && C.mv.kies && C.kies==null && C.phase!=='guide' && C.phase!=='shown') return;
  const st=calcState(C.topic,C.level);
  if(st.solo>=4 && !st.shown){ st.shown=true; go({name:'calcdone',topic:C.topic,level:C.level}); return; }
  startCalc(C.topic,C.level);
}


/* Overmaat en ondermaat: eerst de stof kiezen (één poging, telt als antwoord), daarna het getal typen */
function mvKies(j){
  const C=S.calcCur; if(!C || !C.mv || !C.mv.kies || C.kies!=null || C.phase!=='ask') return;
  j=+j; if(!(j===0||j===1)) return;
  const inp=document.getElementById('cans'); if(inp) C.kiesConcept=inp.value;   // half getypt antwoord bewaren
  C.kiesSel=j; C.kiesMis=false; save(); render({still:true});
}
function vMvKies(C){
  const K=C.mv.kies;
  if(C.kies==null) return `<div class="mvkies"><p class="calc-ask">${K.vraag}</p><div class="gopts" role="group" aria-label="${K.vraag}">${K.opts.map((o,j)=>`<button class="btn ghost" data-act="mvKies" data-arg="${j}" aria-pressed="${C.kiesSel===j}">${cap(o)}</button>`).join('')}</div>
    ${C.kiesMis?'<p class="help mvkies-mis">Kies eerst een stof, en klik dan op Controleer.</p>':''}<p class="calc-ask">Hoeveel gram?</p></div>`;
  const ok=C.kies===K.goed;
  return `<div class="fb ${ok?'good':'bad'} mvkies-fb" role="status"><strong>${ok?TICK+'Goed':'Niet goed'}</strong><p>${ok?`${cap(K.opts[K.goed])} is in ${K.vraag.includes('overmaat')?'overmaat':'ondermaat'}.`:K.uitleg}</p></div>`;
}
Object.assign(ACT,{mvKies:j=>mvKies(j)});
/* ---------- Massa- en volumepercentage (3e klas, periode 3) ----------
   Werkt net als de massaverhoudingen: elke opgave wordt bij de start gemaakt (andere context en andere getallen)
   en bewaard in S.calcCur.mv, met uitwerking, hints en de stappen van "Help me stap voor stap".
   Vier niveaus (ld[2]): 1 massapercentage, 2 volumepercentage, 3 door elkaar (zelf kiezen), 4 terugrekenen.
   Formule (zoals in de methode):  massapercentage = massa stof / massa mengsel × 100%
                                   volumepercentage = volume stof / volume mengsel × 100%
   Het mengsel is stof + de rest. Bij vloeistoffen tellen we de volumes gewoon op (zo doet het boek het ook;
   bij alcohol en water is het echte volume in werkelijkheid iets kleiner). */
// Contexten. p: realistisch aandeel van de stof (fractie), A: [min,max,stap] van de hoeveelheid stof.
// De hoeveelheid van de rest volgt uit p, zodat het percentage altijd realistisch is.
const PCT_M = [
  {id:'suiker', m4:'Deze suikeroplossing', stof:'suiker', rest:'water', mengsel:'suikeroplossing', p:[0.03,0.1], A:[5,30,1], zin:(a,b)=>`Je lost ${a} g suiker op in ${b} g water.`},
  {id:'zout', m4:'Deze zoutoplossing', stof:'keukenzout', rest:'water', mengsel:'zoutoplossing', p:[0.02,0.08], A:[4,30,1], zin:(a,b)=>`Voor een proef los je ${a} g keukenzout op in ${b} g water.`},
  {id:'zee', m4:'Zeewater', stof:'zout', rest:'water', mengsel:'zeewater', p:[0.03,0.04], A:[10,40,1], zin:(a,b)=>`Je dampt zeewater in. Er blijft ${a} g zout over en er is ${b} g water verdampt.`},
  {id:'messing', m4:'Messing', stof:'koper', rest:'zink', mengsel:'messing', p:[0.58,0.7], A:[8,25,0.1], zin:(a,b)=>`Een sleutel is gemaakt van messing, een mengsel van koper en zink. De sleutel bevat ${a} g koper en ${b} g zink.`},
  {id:'goud', m4:'', stof:'goud', rest:'andere metalen', mengsel:'ring', p:[0.58,0.75], A:[2,6,0.1], zin:(a,b)=>`Een gouden ring is een mengsel van goud met andere metalen. De ring bevat ${a} g goud en ${b} g andere metalen.`},
  {id:'soldeer', m4:'Soldeertin', stof:'tin', rest:'koper', mengsel:'soldeertin', p:[0.97,0.99], A:[20,60,1], zin:(a,b)=>`Soldeertin is een mengsel van tin en koper. Een rolletje bevat ${a} g tin en ${b} g koper.`},
  {id:'staal', m4:'', stof:'koolstof', rest:'ijzer', mengsel:'staal', p:[0.003,0.015], A:[0.5,2,0.1], zin:(a,b)=>`Staal is een mengsel van ijzer en koolstof. Een stalen staaf bevat ${b} g ijzer en ${a} g koolstof.`},
  {id:'jood', m4:'Joodtinctuur', stof:'jood', rest:'alcohol', mengsel:'joodtinctuur', p:[0.02,0.05], A:[1,5,0.1], zin:(a,b)=>`Joodtinctuur is een mengsel van jood en alcohol. Je lost ${a} g jood op in ${b} g alcohol.`}
];
const PCT_V = [
  {id:'wijn', m4:'Deze wijn', stof:'alcohol', rest:'water', mengsel:'wijn', p:[0.1,0.14], A:[10,20,1], u:'mL', zin:(a,b)=>`Een glas wijn bevat ${a} mL alcohol en ${b} mL water.`},
  {id:'bier', m4:'Dit bier', stof:'alcohol', rest:'water', mengsel:'bier', p:[0.04,0.07], A:[10,20,1], u:'mL', zin:(a,b)=>`Een flesje bier bevat ${a} mL alcohol en ${b} mL water.`},
  {id:'lucht', m4:'Lucht', stof:'zuurstof', rest:'andere gassen', mengsel:'lucht', p:[0.205,0.21], A:[40,200,1], u:'mL', zin:(a,b)=>`In een fles lucht zit ${a} mL zuurstof en ${b} mL andere gassen.`},
  {id:'adem', m4:'Uitgeademde lucht', stof:'koolstofdioxide', rest:'andere gassen', mengsel:'uitgeademde lucht', p:[0.035,0.045], A:[10,40,1], u:'mL', zin:(a,b)=>`Je blaast een ballon op. In de ballon zit ${a} mL koolstofdioxide en ${b} mL andere gassen.`},
  {id:'koel', m4:'Deze koelvloeistof', stof:'antivries', rest:'water', mengsel:'koelvloeistof', p:[0.3,0.5], A:[1,3,0.1], u:'L', zin:(a,b)=>`Voor de koelvloeistof van een auto meng je ${a} L antivries met ${b} L water.`},
  {id:'siroop', m4:'Deze limonade', stof:'siroop', rest:'water', mengsel:'limonade', p:[0.12,0.2], A:[20,60,5], u:'mL', zin:(a,b)=>`Je maakt limonade van ${a} mL siroop en ${b} mL water.`},
  {id:'azijn', m4:'Schoonmaakazijn', stof:'azijnzuur', rest:'water', mengsel:'schoonmaakazijn', p:[0.06,0.12], A:[20,60,1], u:'mL', zin:(a,b)=>`Een fles schoonmaakazijn bevat ${a} mL azijnzuur en ${b} mL water.`},
  {id:'gel', m4:'Deze handgel', stof:'ethanol', rest:'water', mengsel:'handgel', p:[0.6,0.75], A:[30,80,1], u:'mL', zin:(a,b)=>`Een flesje handgel bevat ${a} mL ethanol en ${b} mL water.`}
];
// Twee vloeistoffen met massa én volume (niveau 3): dichtheid in g/mL
const PCT_VL = [
  {id:'eth', stof:'ethanol', rho:0.79, A:[10,60,1]},
  {id:'glycol', stof:'glycol (antivries)', kort:'glycol', rho:1.11, A:[20,100,5]},
  {id:'aceton', stof:'aceton', rho:0.79, A:[5,40,1]},
  {id:'azz', stof:'azijnzuur', rho:1.05, A:[10,50,1]}
];
const PCT_W={m:{l:'m',w:'massa',pw:'massapercentage'}, v:{l:'V',w:'volume',pw:'volumepercentage'}};

function pctHoeveel(X){ // hoeveelheid stof a en rest b, met realistisch aandeel
  const [lo,hi,st]=X.A, d=decOf(st), a=mvRand(lo,hi,st), p=X.p[0]+Math.random()*(X.p[1]-X.p[0]);
  let b=+(a*(1/p-1)).toFixed(d); if(b<=0) b=st;
  return {a,b,d};
}
// Een nette som met hetzelfde aantal decimalen als de gegevens
const pctTxt=(v,d)=>nlFixed(v,d);
function pctFormule(q,stof){ const W=PCT_W[q]; return `${W.pw} = ${W.w} ${stof} / ${W.w} mengsel × 100%`; }
function pctFormOpts(q,stof,rest,seed){
  const W=PCT_W[q];
  return guideChoices(pctFormule(q,stof),[`${W.pw} = ${W.w} ${stof} / ${W.w} ${rest} × 100%`,`${W.pw} = ${W.w} mengsel / ${W.w} ${stof} × 100%`],seed);
}
// Stappen 'Mengsel' t/m 'Antwoord' (gedeeld door niveau 1, 2 en 3)
function pctStappen(q,X,a,b,d,u,seed){
  const W=PCT_W[q], L=W.l, tot=+(a+b).toFixed(d), ans=a/tot*100, kort=X.kort||X.stof, sa=pctTxt(a,d), sb=pctTxt(b,d), st=pctTxt(tot,d);
  return {tot,ans,steps:[
    {n:'Mengsel',task:`Bereken ${q==='m'?'de massa':'het volume'} van het hele mengsel.`,q:`Weet je hoe je ${q==='m'?'de massa':'het volume'} van het mengsel uitrekent?`,
      ok:`${L} mengsel = ${sa} + ${sb} = ${st}&nbsp;${u}`,fields:[{lab:`${L} mengsel =`,unit:u,val:tot,aria:`${cap(W.w)} van het mengsel in ${u}`}],
      how:`Het mengsel is ${kort} en ${X.rest} samen. Tel ze op: ${sa} + ${sb} = ${st}&nbsp;${u}.`},
    {n:'Formule',task:`Kies de formule voor het ${W.pw}.`,q:'Weet je welke formule je nodig hebt?',ok:pctFormule(q,kort),opts:pctFormOpts(q,kort,X.rest,seed),
      how:`Het ${W.pw} zegt welk deel van het hele mengsel uit ${kort} bestaat. Je deelt dus door ${q==='m'?'de massa':'het volume'} van het <b>mengsel</b>, niet door ${q==='m'?'de massa':'het volume'} van ${X.rest}. Daarna doe je keer 100%.`},
    {n:'Invullen',task:'Vul de getallen in de formule in.',q:'Weet je welk getal je waar invult?',tq:'Typ de getallen op de goede plek.',ok:`${W.pw} = ${sa} / ${st} × 100%`,tpl:true,
      fields:[{lab:'percentage =',ph:`${L} ${kort}`,val:a,aria:`${cap(W.w)} van ${kort} in ${u}`},{op:'/',ph:`${L} mengsel`,val:tot,aria:`${cap(W.w)} van het mengsel in ${u}`},{op:'×',ph:'100',val:100,aria:'keer 100'}],
      how:`Boven de deelstreep ${q==='m'?'de massa':'het volume'} van ${kort} (${sa}&nbsp;${u}), onder de deelstreep ${q==='m'?'de massa':'het volume'} van het mengsel (${st}&nbsp;${u}). Dan keer 100.`},
    {n:'Rekenen',task:'Reken het uit met je rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`${W.pw} = ${nlNum(ans)}%`,
      fields:[{lab:'percentage =',unit:'%',val:ans,aria:'Uitkomst van je rekenmachine'}],how:`Typ op je rekenmachine: <span class="nw">${sa} ÷ ${st} × 100 =</span>`},
    {n:'Antwoord',task:'Schrijf het antwoord op met de goede eenheid.',q:'Weet je hoe je het antwoord opschrijft?',ok:`Het ${W.pw} ${kort} is <b>${nlAns(ans)}%</b>.`,
      how:`Een percentage schrijf je met het teken %. ${Math.abs(ans)>=100?'':'Rond af op drie cijfers.'}`}
  ]};
}
function pctWrongs(q,X,a,b,tot){
  const W=PCT_W[q], kort=X.kort||X.stof;
  return [
    [a/b*100,`Je deelde door ${q==='m'?'de massa':'het volume'} van ${X.rest}. Deel door ${q==='m'?'de massa':'het volume'} van het hele mengsel: ${kort} + ${X.rest}.`],
    [a/tot,'Je bent keer 100% vergeten. Dan krijg je een deel van 1, geen percentage.'],
    [b/tot*100,`Dit is het percentage ${X.rest}. Gevraagd wordt het percentage ${kort}.`],
    [tot/a*100,'Je hebt de breuk omgedraaid. De stof staat boven de deelstreep, het mengsel eronder.']
  ];
}
function pctHint(q,X){
  const W=PCT_W[q], kort=X.kort||X.stof;
  return [['Gegevens',`Zoek ${q==='m'?'de massa':'het volume'} van ${kort} en van ${X.rest}.`],['Mengsel',`Tel ze op: dat is ${q==='m'?'de massa':'het volume'} van het mengsel.`],
    ['Formule',`${W.pw} = ${W.w} ${kort} / ${W.w} mengsel × 100%`],['Antwoord','Rond af op drie cijfers en zet er % achter.']];
}
// Niveau 1 en 2: massa (of volume) van beide stoffen gegeven
function pctGen12(q){
  const X=pick(q==='m'?PCT_M:PCT_V), u=q==='m'?'g':X.u, {a,b,d}=pctHoeveel(X), W=PCT_W[q], seed=Math.floor(a*10);
  const sa=pctTxt(a,d), sb=pctTxt(b,d), ask=`Bereken het ${W.pw} ${X.stof}.`;
  const S1={n:'Gegevens',task:'Schrijf op wat er gegeven is.',q:'Weet je welke gegevens in de opgave staan?',ok:`${W.l} ${X.stof} = ${sa}&nbsp;${u}<br>${W.l} ${X.rest} = ${sb}&nbsp;${u}`,
    fields:[{lab:`${W.l} ${X.stof} =`,unit:u,val:a,aria:`${cap(W.w)} van ${X.stof} in ${u}`},{lab:`${W.l} ${X.rest} =`,unit:u,val:b,aria:`${cap(W.w)} van ${X.rest} in ${u}`}],
    how:`In de opgave staat ${sa}&nbsp;${u} ${X.stof} en ${sb}&nbsp;${u} ${X.rest}.`};
  const R=pctStappen(q,X,a,b,d,u,seed+1);
  return {key:X.id+q, story:X.zin(sa,sb), ask, unit:'%', ans:R.ans, wrongs:pctWrongs(q,X,a,b,R.tot), hint:pctHint(q,X), guide:[S1,...R.steps]};
}
// Niveau 3: door elkaar. Soms staan massa én volume erbij, dan moet de leerling kiezen.
function pctGen3(){
  if(Math.random()<0.4) return pctGen12(Math.random()<0.5?'m':'v');
  const X=pick(PCT_VL), q=Math.random()<0.5?'m':'v', W=PCT_W[q], kort=X.kort||X.stof;
  const Va=mvRand(...X.A), Vb=mvRand(50,250,5), ma=+(Va*X.rho).toFixed(1), mb=+(Vb*1.00).toFixed(1);
  const Xr={...X,rest:'water'};
  const a=q==='m'?ma:Va, b=q==='m'?mb:Vb, d=q==='m'?1:0, u=q==='m'?'g':'mL', seed=Math.floor(Va*10);
  const story=`Je mengt ${nlOut(String(Va))} mL ${X.stof} met ${nlOut(String(Vb))} mL water. De ${kort} heeft een massa van ${nlFixed(ma,1)} g, het water een massa van ${nlFixed(mb,1)} g.`;
  const ask=`Bereken het ${W.pw} ${kort}.`;
  const S0={n:'Kiezen',task:`Welke gegevens heb je nodig voor het ${W.pw}?`,q:'Weet je welke gegevens je nodig hebt?',ok:q==='m'?'Voor het massapercentage gebruik je de massa’s.':'Voor het volumepercentage gebruik je de volumes.',
    opts:guideChoices(q==='m'?'de massa’s in g':'de volumes in mL',[q==='m'?'de volumes in mL':'de massa’s in g'],seed),
    how:`Het ${W.pw} reken je uit met ${q==='m'?'massa’s':'volumes'}. De andere getallen gebruik je hier niet.`};
  const S1={n:'Gegevens',task:'Schrijf de gegevens op die je nodig hebt.',q:'Weet je welke getallen je gebruikt?',ok:`${W.l} ${kort} = ${pctTxt(a,d)}&nbsp;${u}<br>${W.l} water = ${pctTxt(b,d)}&nbsp;${u}`,
    fields:[{lab:`${W.l} ${kort} =`,unit:u,val:a,aria:`${cap(W.w)} van ${kort} in ${u}`},{lab:`${W.l} water =`,unit:u,val:b,aria:`${cap(W.w)} van water in ${u}`}],
    how:`Je gebruikt alleen de ${q==='m'?'massa’s':'volumes'}: ${pctTxt(a,d)}&nbsp;${u} ${kort} en ${pctTxt(b,d)}&nbsp;${u} water.`};
  const R=pctStappen(q,Xr,a,b,d,u,seed+1);
  const anderA=q==='m'?Va:ma, anderTot=q==='m'?Va+Vb:ma+mb;
  const wrongs=[[anderA/anderTot*100,`Dit is het ${PCT_W[q==='m'?'v':'m'].pw}. Gevraagd wordt het ${W.pw}: gebruik de ${q==='m'?'massa’s':'volumes'}.`],...pctWrongs(q,Xr,a,b,R.tot)];
  return {key:X.id+q+'3', story, ask, unit:'%', ans:R.ans, wrongs, hint:[['Kiezen',`Voor het ${W.pw} gebruik je de ${q==='m'?'massa’s':'volumes'}.`],...pctHint(q,Xr)], guide:[S0,S1,...R.steps]};
}
// Niveau 4: percentage en de hoeveelheid mengsel gegeven. Gevraagd: hoeveel van de stof.
function pctGen4(){
  const q=Math.random()<0.5?'m':'v', X=pick((q==='m'?PCT_M:PCT_V).filter(x=>x.m4)), W=PCT_W[q], u=q==='m'?'g':X.u;
  const pRaw=(X.p[0]+Math.random()*(X.p[1]-X.p[0]))*100, pc=pRaw<10?+pRaw.toFixed(1):Math.round(pRaw), pcs=nlOut(String(pc));
  const T= u==='L' ? mvRand(2,8,0.5) : X.id==='lucht'||X.id==='adem' ? mvRand(500,3000,100) : mvRand(50,750,10);
  const Ts=nlOut(String(T)), ans=pc/100*T, seed=Math.floor(T);
  const mengsel=X.mengsel;
  const story=`${X.m4} bevat ${pcs}% ${X.stof}. Dat is het ${W.pw}. Je hebt ${Ts}&nbsp;${u} ${mengsel}.`;
  const ask=`Bereken hoeveel ${u==='g'?'gram':u==='L'?'liter':'mL'} ${X.stof} erin zit.`;
  const guide=[
    {n:'Gegevens',task:'Schrijf op wat er gegeven is.',q:'Weet je welke gegevens in de opgave staan?',ok:`${W.pw} = ${pcs}%<br>${W.l} mengsel = ${Ts}&nbsp;${u}`,
      fields:[{lab:'percentage =',unit:'%',val:pc,aria:'Percentage'},{lab:`${W.l} mengsel =`,unit:u,val:T,aria:`${cap(W.w)} van het mengsel in ${u}`}],
      how:`Het percentage is ${pcs}%. ${q==='m'?'De massa':'Het volume'} van het hele mengsel is ${Ts}&nbsp;${u}.`},
    {n:'Formule',task:`Kies hoe je ${q==='m'?'de massa':'het volume'} van ${X.stof} uitrekent.`,q:'Weet je welke formule je nodig hebt?',ok:`${W.w} ${X.stof} = percentage / 100 × ${W.w} mengsel`,
      opts:guideChoices(`${W.w} ${X.stof} = percentage / 100 × ${W.w} mengsel`,[`${W.w} ${X.stof} = percentage × ${W.w} mengsel`,`${W.w} ${X.stof} = ${W.w} mengsel / percentage`],seed),
      how:`${pcs}% betekent ${pcs} van elke 100. Je deelt het percentage door 100 en doet dat keer ${q==='m'?'de massa':'het volume'} van het mengsel.`},
    {n:'Invullen',task:'Vul de getallen in.',q:'Weet je welk getal je waar invult?',tq:'Typ de getallen op de goede plek.',ok:`${W.w} ${X.stof} = ${pcs} / 100 × ${Ts}`,tpl:true,
      fields:[{lab:`${W.l} ${X.stof} =`,ph:'%',val:pc,aria:'Percentage'},{op:'/',ph:'100',val:100,aria:'gedeeld door 100'},{op:'×',ph:`${W.l} mengsel`,val:T,aria:`${cap(W.w)} van het mengsel`}],
      how:`Eerst het percentage (${pcs}), dan delen door 100, dan keer ${q==='m'?'de massa':'het volume'} van het mengsel (${Ts}).`},
    {n:'Rekenen',task:'Reken het uit met je rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`${W.l} ${X.stof} = ${nlNum(ans)}&nbsp;${u}`,
      fields:[{lab:`${W.l} =`,unit:u,val:ans,aria:'Uitkomst van je rekenmachine'}],how:`Typ op je rekenmachine: <span class="nw">${pcs} ÷ 100 × ${Ts} =</span>`},
    {n:'Antwoord',task:'Schrijf het antwoord op met de goede eenheid.',q:'Weet je in welke eenheid je antwoord is?',ok:`Er zit <b>${nlAns(ans)}&nbsp;${u}</b> ${X.stof} in.`,
      how:`Je rekende met ${u}, dus je antwoord is ook in ${u}. ${Math.abs(ans)>=100?'Rond af op een heel getal.':'Rond af op drie cijfers.'}`}
  ];
  return {key:X.id+'4', story, ask, unit:u, ans,
    wrongs:[[pc*T,'Je antwoord is 100 keer te groot. Deel het percentage eerst door 100.'],[T-ans,`Dit is de hoeveelheid van de rest van het mengsel. Gevraagd wordt hoeveel ${X.stof} erin zit.`],[T/pc,'Je hebt gedeeld door het percentage. Doe: percentage / 100 × mengsel.']],
    hint:[['Gegevens','Zoek het percentage en de hoeveelheid mengsel.'],['Formule',`${W.w} ${X.stof} = percentage / 100 × ${W.w} mengsel`],['Antwoord',`Rond af op drie cijfers en zet er ${u} achter.`]], guide};
}
function pctGen(lvl,avoid){
  let M, n=0;
  do{ M = lvl===1 ? pctGen12('m') : lvl===2 ? pctGen12('v') : lvl===3 ? pctGen3() : pctGen4(); } while(M.key===avoid && ++n<10);
  M.wrongs=M.wrongs.filter(([v])=>isFinite(v) && Math.abs(v/M.ans-1)>=0.03);
  return M;
}
/* ---------- Molecuulmassa en massapercentage (3e klas, periode 2; Chemie Overal 3 vwo, paragraaf 2.3) ----------
   Werkt net als de massaverhoudingen: elke opgave wordt bij de start gemaakt en bewaard in S.calcCur.mv,
   met uitwerking, hints en de stappen van "Help me stap voor stap".
   Drie niveaus (ld[2]): 1 molecuulmassa, 2 massapercentage van een atoomsoort, 3 vanuit de naam (eerst zelf de formule).
   Atoommassa's zoals in het periodiek systeem achter in het boek: vier cijfers (H 1,008, C 12,01, O 16,00),
   uit BINAS tabel 40A (PT_DATA). Rekenregels uit het boek:
     molecuulmassa = som van (aantal atomen × atoommassa), in u
     massapercentage = massa atoomsoort / molecuulmassa × 100%   (antwoord met één decimaal) */
// Afronden op vier cijfers; de kleine opslag voorkomt dat 24,305 door de computer op 24,30 uitkomt (moet 24,31 zijn)
const MM_AM = PT_DATA.map(r=>{ const x=+r.split(' ')[0].replace(',','.'), d=Math.max(0,3-Math.floor(Math.log10(x))); return Math.round(x*10**d*(1+1e-12))/10**d; });
function mmAm(sym){ return MM_AM[Z_OF[sym]-1]; }
const mmAmTxt=sym=>nlOut(mmAm(sym).toFixed(Math.max(0,3-Math.floor(Math.log10(mmAm(sym))))));
// Telt de atomen in een formule zonder haakjes, in de volgorde waarin ze voor het eerst staan: CH3COOH → [[C,2],[H,4],[O,2]]
function mmTel(f){
  const n={}, volg=[];
  for(const [,s,d] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)){ if(!(s in n)){ n[s]=0; volg.push(s); } n[s]+=d?+d:1; }
  return volg.map(s=>[s,n[s]]);
}
// Stoffen: de ontleedbare stoffen en de systematische namen (die kennen de leerlingen), zonder dubbele formules
const MM_STOF = (()=>{ const uit=[], gehad=new Set();
  for(const [n,f] of ONTL.concat(SYS)) if(!gehad.has(f) && !f.includes('(')){ gehad.add(f); uit.push({naam:n,f}); }
  return uit; })();
const mmMol=f=>mmTel(f).reduce((a,[s,k])=>a+k*mmAm(s),0);
const mmU=x=>nlFixed(x,2);   // molecuulmassa met twee decimalen, zoals in het boek (18,02 u)
const mmP=x=>nlFixed(x,1);   // percentage met één decimaal
// De som van de molecuulmassa als tekst: 2 × 1,008 + 1 × 16,00
const mmSom=T=>T.map(([s,k])=>`${k} × ${mmAmTxt(s)}`).join(' + ');
const mmNaam=X=>X.naam;
function mmZin(X){ return `${cap(mmNaam(X))} heeft de formule <b>${fmt(X.f)}</b>.`; }

// Stappen voor de molecuulmassa (gedeeld door alle niveaus)
function mmMolStappen(X,seed){
  const T=mmTel(X.f), M=mmMol(X.f);
  return [
    {n:'Tellen',task:`Tel hoeveel atomen van elke soort er in één molecuul ${fmt(X.f)} zitten.`,q:'Weet je hoe je de atomen telt?',
      ok:T.map(([s,k])=>`${s}: ${k}`).join('<br>'),fields:T.map(([s,k])=>({lab:`${s}:`,val:k,tol:0.001,aria:`Aantal ${PT_NAME[Z_OF[s]-1]}atomen`})),
      how:`Het getal rechtsonder een symbool (de index) zegt hoeveel atomen er zijn. Staat er geen getal, dan is het 1.${T.length<mmTelRuw(X.f)?' Komt een symbool twee keer voor, tel dan alles bij elkaar op.':''}`},
    {n:'Atoommassa',task:'Zoek de atoommassa van elke atoomsoort op in het periodiek systeem.',q:'Weet je waar je de atoommassa vindt?',
      ok:T.map(([s])=>`${s}: ${mmAmTxt(s)}&nbsp;u`).join('<br>'),fields:T.map(([s])=>({lab:`${s}:`,unit:'u',val:mmAm(s),tol:0.004,aria:`Atoommassa van ${PT_NAME[Z_OF[s]-1]} in u`})),
      how:'Open het periodiek systeem hierboven. De atoommassa staat in het vakje van de atoomsoort, onder het symbool. Let op: dat is niet het atoomnummer.'},
    {n:'Optellen',task:'Reken de molecuulmassa uit: aantal × atoommassa, voor elke atoomsoort, en tel alles op.',q:'Weet je hoe je de molecuulmassa uitrekent?',
      ok:`molecuulmassa = ${mmSom(T)} = ${mmU(M)}&nbsp;u`,fields:[{lab:'molecuulmassa =',unit:'u',val:M,tol:0.003,aria:'Molecuulmassa in u'}],
      how:`Doe voor elke atoomsoort het aantal atomen keer de atoommassa. Tel die uitkomsten op: <span class="nw">${mmSom(T)} =</span>`}
  ];
}
function mmTelRuw(f){ return (f.match(/[A-Z][a-z]?/g)||[]).length; }
// Typische fouten bij de molecuulmassa
function mmMolWrongs(X){
  const T=mmTel(X.f);
  return [
    [T.reduce((a,[s])=>a+mmAm(s),0),'Je bent de indexen vergeten. Doe elke atoommassa keer het aantal atomen van die soort.'],
    [T.reduce((a,[s,k])=>a+k*Z_OF[s],0),'Je rekende met de atoomnummers. Gebruik de atoommassa uit het periodiek systeem.'],
    [T.reduce((a,[s])=>a+Z_OF[s],0),'Je rekende met de atoomnummers en vergat de indexen. Gebruik de atoommassa’s, keer het aantal atomen.']
  ];
}
// Stap 0 bij niveau 3: de formule bij de naam
function mmFormuleStap(X,seed){
  const T=mmTel(X.f), fout=new Set();
  // Afleiders: een andere stof met dezelfde atoomsoorten, of een index veranderd
  MM_STOF.filter(Y=>Y.f!==X.f && mmTel(Y.f).map(t=>t[0]).sort().join()===T.map(t=>t[0]).sort().join()).forEach(Y=>fout.add(Y.f));
  const verander=(i,d)=>T.map(([s,k],j)=>s+((j===i?k+d:k)>1?(j===i?k+d:k):'')).join('');
  T.forEach(([,k],i)=>{ fout.add(verander(i,1)); if(k>1) fout.add(verander(i,-1)); });
  fout.delete(X.f);
  const wrong=shuffle([...fout].filter(f=>!/^[A-Z][a-z]?$/.test(f))).slice(0,2);
  return {n:'Stofformule',task:`Wat is de formule van ${mmNaam(X)}?`,q:`Weet je de formule van ${mmNaam(X)}?`,ok:`${cap(mmNaam(X))}: ${fmt(X.f)}`,
    opts:guideChoices(fmt(X.f),wrong.map(fmt),seed),
    how:SYS.some(s=>s[1]===X.f) ? `Dit is een systematische naam. De voorvoegsels (mono, di, tri, tetra, penta, hexa) geven de indexen. Een mono vóór de eerste atoomsoort schrijf je niet. Dus: ${fmt(X.f)}.`
      : `Deze formule moet je uit je hoofd kennen. Hij staat in de lijst met ontleedbare stoffen: ${mmNaam(X)} is ${fmt(X.f)}.`};
}
const MM_HINT_MOL=[['Tellen','Tel hoeveel atomen van elke soort er in het molecuul zitten. Kijk naar de indexen.'],
  ['Atoommassa','Zoek de atoommassa van elke atoomsoort op in het periodiek systeem. Niet het atoomnummer!'],
  ['Optellen','Doe aantal × atoommassa voor elke atoomsoort en tel alles op.'],['Antwoord','Geef de molecuulmassa in u, met twee decimalen.']];

// Niveau 1: molecuulmassa
function mmGenMol(X,metNaam){
  const M=mmMol(X.f), seed=X.f.length*7+Math.floor(Math.random()*5);
  const guide=[...(metNaam?[mmFormuleStap(X,seed)]:[]),...mmMolStappen(X,seed+1),
    {n:'Antwoord',task:'Schrijf het antwoord op met de goede eenheid.',q:'Weet je in welke eenheid de molecuulmassa is?',ok:`De molecuulmassa van ${fmt(X.f)} is <b>${mmU(M)}&nbsp;u</b>.`,
      how:'De massa van atomen en moleculen geef je in u (atomaire massa-eenheid). Geef twee decimalen.'}];
  return {key:'m'+X.f, pt:true, tol:0.004, story:metNaam?`Je bekijkt de stof <b>${mmNaam(X)}</b>.`:mmZin(X), ask:metNaam?`Bereken de molecuulmassa van ${mmNaam(X)}.`:`Bereken de molecuulmassa van ${fmt(X.f)}.`,
    unit:'u', ans:M, fin:`${mmU(M)}&nbsp;u`, wrongs:mmMolWrongs(X), hint:metNaam?[['Formule',`Schrijf eerst de formule van ${mmNaam(X)} op.`],...MM_HINT_MOL]:MM_HINT_MOL, guide};
}
// Niveau 2: massapercentage van een atoomsoort
function mmGenPerc(X,metNaam){
  const T=mmTel(X.f), [s,k]=pick(T), am=mmAm(s), M=mmMol(X.f), mA=k*am, ans=mA/M*100, atoom=PT_NAME[Z_OF[s]-1], seed=X.f.length*5+k;
  const guide=[...(metNaam?[mmFormuleStap(X,seed)]:[]),...mmMolStappen(X,seed+1),
    {n:'Massa atoomsoort',task:`Reken uit hoeveel u ${atoom} er in één molecuul zit.`,q:`Weet je hoe je de massa van ${atoom} in het molecuul uitrekent?`,
      ok:`massa ${s} = ${k} × ${mmAmTxt(s)} = ${mmU(mA)}&nbsp;u`,fields:[{lab:`massa ${s} =`,unit:'u',val:mA,tol:0.003,aria:`Massa van ${atoom} in het molecuul, in u`}],
      how:`Er ${k===1?'zit 1 atoom':`zitten ${k} atomen`} ${atoom} (${s}) in het molecuul. Doe het aantal keer de atoommassa: ${k} × ${mmAmTxt(s)}.`},
    {n:'Formule',task:'Kies de formule voor het massapercentage.',q:'Weet je welke formule je nodig hebt?',ok:'massapercentage = massa atoomsoort / molecuulmassa × 100%',
      opts:guideChoices('massapercentage = massa atoomsoort / molecuulmassa × 100%',['massapercentage = molecuulmassa / massa atoomsoort × 100%','massapercentage = atoommassa / molecuulmassa'],seed+2),
      how:'Het massapercentage zegt welk deel van de massa van het molecuul uit die atoomsoort bestaat. Je deelt de massa van de atoomsoort door de molecuulmassa, en doet dat keer 100%.'},
    {n:'Invullen',task:'Vul de getallen in de formule in.',q:'Weet je welk getal je waar invult?',tq:'Typ de getallen op de goede plek.',ok:`massapercentage = ${mmU(mA)} / ${mmU(M)} × 100%`,tpl:true,
      fields:[{lab:'percentage =',ph:`massa ${s}`,val:mA,tol:0.003,aria:`Massa van ${atoom} in u`},{op:'/',ph:'molecuulmassa',val:M,tol:0.003,aria:'Molecuulmassa in u'},{op:'×',ph:'100',val:100,aria:'keer 100'}],
      how:`Boven de deelstreep de massa van ${atoom} (${mmU(mA)}&nbsp;u), onder de deelstreep de molecuulmassa (${mmU(M)}&nbsp;u). Dan keer 100.`},
    {n:'Rekenen',task:'Reken het uit met je rekenmachine.',q:'Weet je hoe je dit uitrekent?',ok:`massapercentage = ${nlFixed(ans,2)}%`,
      fields:[{lab:'percentage =',unit:'%',val:ans,tol:0.004,aria:'Uitkomst van je rekenmachine'}],how:`Typ op je rekenmachine: <span class="nw">${mmU(mA)} ÷ ${mmU(M)} × 100 =</span>`},
    {n:'Antwoord',task:'Schrijf het antwoord op.',q:'Weet je hoe je het antwoord opschrijft?',ok:`Het massapercentage ${atoom} in ${fmt(X.f)} is <b>${mmP(ans)}%</b>.`,
      how:'Een percentage schrijf je met het teken %. Geef één decimaal.'}];
  const wrongs=[[am/M*100,`Je rekende met één atoom ${atoom}. Er ${k===1?'zit maar 1 atoom, kijk nog eens naar de molecuulmassa':`zitten ${k} atomen ${atoom} in het molecuul: doe ${k} × ${mmAmTxt(s)}`}.`],
    [mA/M,'Je bent keer 100% vergeten. Dan krijg je een deel van 1, geen percentage.'],
    [M/mA*100,'Je hebt de breuk omgedraaid. De massa van de atoomsoort staat boven de deelstreep, de molecuulmassa eronder.'],
    [(1-mA/M)*100,`Dit is het percentage van de andere atoomsoorten samen. Gevraagd wordt het percentage ${atoom}.`],
    [k*Z_OF[s]/mmTel(X.f).reduce((a,[t,j])=>a+j*Z_OF[t],0)*100,'Je rekende met de atoomnummers. Gebruik de atoommassa’s uit het periodiek systeem.']];
  return {key:'p'+X.f+s, pt:true, tol:0.004, story:metNaam?`Je bekijkt de stof <b>${mmNaam(X)}</b>.`:mmZin(X), ask:`Bereken het massapercentage ${atoom} in ${metNaam?mmNaam(X):fmt(X.f)}. Geef je antwoord met één decimaal.`,
    unit:'%', ans, fin:`${mmP(ans)}%`, wrongs,
    hint:[...(metNaam?[['Formule',`Schrijf eerst de formule van ${mmNaam(X)} op.`]]:[]),['Molecuulmassa','Reken eerst de molecuulmassa uit: aantal × atoommassa voor elke atoomsoort, en tel op.'],
      ['Massa atoomsoort',`Reken uit hoeveel u ${atoom} er in het molecuul zit: aantal ${s}-atomen × atoommassa.`],
      ['Formule','massapercentage = massa atoomsoort / molecuulmassa × 100%'],['Antwoord','Geef één decimaal en zet er % achter.']], guide};
}
// Stoffen met minstens twee atoomsoorten (bij één atoomsoort is het percentage altijd 100%)
const MM_POOL = MM_STOF.filter(X=>mmTel(X.f).length>=2 && !/Se|Te|Xe/.test(X.f));   // zonder de zeldzame seleen, telluur en xenon
function mmGen(lvl,avoid){
  let M, n=0;
  do{
    const X=pick(MM_POOL);
    M = lvl===1 ? mmGenMol(X,false) : lvl===2 ? mmGenPerc(X,false) : (Math.random()<0.5 ? mmGenMol(X,true) : mmGenPerc(X,true));
  } while(M.key===avoid && ++n<10);
  M.wrongs=M.wrongs.filter(([v])=>isFinite(v) && Math.abs(v/M.ans-1)>=0.01);
  return M;
}

// Uitklapbaar periodiek systeem met atoommassa's (leerlingen hebben het boek of BINAS niet altijd bij de hand)
let mmPtOpen=false;
function mmPtKnop(){
  let cel='';
  for(let z=1;z<=118;z++){ const [c,r]=ptPos(z), rij=r>8?Math.round(r)+1:r, m=MM_AM[z-1];
    const mt=isFinite(m)&&m>0 ? nlOut(m.toFixed(Math.max(0,3-Math.floor(Math.log10(m))))) : '';
    cel+=`<span class="r3pt-c mmpt-c" style="grid-column:${c};grid-row:${rij}" title="${h(PT_NAME[z-1])}${mt?', atoommassa '+mt+' u':''}">${PT_SYM[z-1]}<i>${mt}</i></span>`; }
  return `<div class="r3pt mmpt"><button type="button" class="btn ghost small r3pt-knop" data-act="mmPt" aria-expanded="${mmPtOpen}">${mmPtOpen?'Verberg':'Open'} het periodiek systeem</button>
    <div class="r3pt-paneel"${mmPtOpen?'':' hidden'}><div class="r3pt-scroll" tabindex="0" aria-label="Periodiek systeem met atoommassa's in u. Schuif opzij voor meer."><div class="r3pt-grid mmpt-grid">${cel}</div></div><p class="sub-note">Onder het symbool staat de atoommassa in u. Schuif opzij voor de rest van de tabel.</p></div></div>`;
}
function mmPtWissel(){
  mmPtOpen=!mmPtOpen;
  const k=document.querySelector('.mmpt .r3pt-knop'), p=document.querySelector('.mmpt .r3pt-paneel');
  if(k){ k.setAttribute('aria-expanded',String(mmPtOpen)); k.textContent=(mmPtOpen?'Verberg':'Open')+' het periodiek systeem'; }
  if(p) p.hidden=!mmPtOpen;
}
Object.assign(ACT,{ mmPt:()=>mmPtWissel() });
/* ---------- Dichtheid berekenen (1e klas) ----------
   Vijf keuzes (de vijfde is 'welk materiaal' met de massa in kg). Alles in cm, cm², cm³ en gram.
   Binnen een keuze wordt het lastiger: hele getallen, kommagetallen, en dan de diameter van een cilinder.
   vol: alleen het volume van een balk, kubus of cilinder;  rho: alleen de dichtheid (ρ = m / V);
   com: eerst het volume, dan de dichtheid;  mat: volume, dichtheid en dan in BINAS opzoeken welk materiaal het is.
   Werkt net als de massaverhoudingen: elke opgave wordt bij de start gemaakt en bewaard in S.calcCur.mv,
   met de uitwerking (guide), de hints en de typische fouten (wrongs). */

// Dichtheden in g/cm³: dezelfde getallen als BINAS tabel 8, 10A en 11
const D1_RHO = {
  aluminium:['2,70','8'], ijzer:['7,87','8'], koper:['8,96','8'], lood:['11,3','8'], zilver:['10,50','8'], magnesium:['1,74','8'], goud:['19,3','8'], platina:['21,5','8'], zink:['7,2','8'], tin:['7,31','8'],
  kaarsvet:['0,85','10A'], eikenhout:['0,78','10A'], ebbenhout:['1,26','10A'], balsahout:['0,15','10A'], vurenhout:['0,58','10A'], perspex:['1,2','10A'], pvc:['1,3','10A'], teflon:['2,2','10A'], marmer:['2,7','10A'], was:['0,95','10A'],
  water:['0,9982','11'], olijfolie:['0,92','11'], alcohol:['0,80','11'], glycerol:['1,26','11'], zeewater:['1,024','11']
};
// Vaste stoffen voor opgaven waarin de stof genoemd wordt
const D1_VAST = ['aluminium','ijzer','koper','lood','zilver','magnesium','goud','zink','tin','kaarsvet','eikenhout','ebbenhout','perspex','pvc','teflon','marmer','was'];
// Welk materiaal? Alleen stoffen die in hun BINAS-tabel duidelijk te herkennen zijn (geen buren met bijna dezelfde dichtheid).
const D1_MAT = {
  metaal:{wat:'een onbekend metaal', tab:'8', ok:['aluminium','magnesium','ijzer','lood','zilver','platina']},
  hout:{wat:'een onbekende houtsoort', tab:'10A', ok:['balsahout','ebbenhout','eikenhout','vurenhout']}
};
const D1_METALEN = BINAS_TAB[0].r.filter(r=>r[1]).map(([n,v])=>[n,+v.replace(',','.')]);
// Voorwerpen bij "alleen volume": [onbepaald, bepaald]
const D1_DING = {
  balk:[['een doos','de doos'],['een houten blok','het blok'],['een pak sap','het pak'],['een stuk zeep','het stuk zeep'],['een blok kaarsvet','het blok']],
  kubus:[['een houten kubus','de kubus'],['een kubusvormig doosje','het doosje'],['een groot ijsblok','het ijsblok']],
  cilinder:[['een blik','het blik'],['een kaars','de kaars'],['een ronde pot','de pot'],['een metalen staaf','de staaf']]
};
// Lidwoord: de meeste stoffen zijn het-woorden
const D1_DE = ['olijfolie','alcohol','glycerol','was'];
const D1_VORM = {balk:'een balk', kubus:'een kubus', cilinder:'een cilinder'};
const d1n = v => nlOut(String(+(+v).toFixed(3)));   // 6 → "6", 6.5 → "6,5"
const d1cm = v => `${d1n(v)}&nbsp;cm`;

/* Tekening van de balk, kubus of cilinder met de maten erbij */
function d1Fig(F){
  const lab = (x,y,t,a) => `<text x="${x}" y="${y}"${a?` text-anchor="${a}"`:''}>${t}</text>`;
  if(F.shape!=='cilinder'){
    const k=F.shape==='kubus', x=k?120:100, y=56, w=k?90:130, hh=k?90:80, dx=44, dy=-30;
    const fr=`${x},${y} ${x+w},${y} ${x+w},${y+hh} ${x},${y+hh}`, top=`${x},${y} ${x+dx},${y+dy} ${x+w+dx},${y+dy} ${x+w},${y}`, side=`${x+w},${y} ${x+w+dx},${y+dy} ${x+w+dx},${y+hh+dy} ${x+w},${y+hh}`;
    const L = k ? ['ribbe = '+d1cm(F.l)] : ['l = '+d1cm(F.l),'b = '+d1cm(F.b),'h = '+d1cm(F.h)];
    return `<svg class="vfig" viewBox="0 0 360 ${y+hh+34}" role="img" aria-label="Tekening van ${D1_VORM[F.shape]}">
      <polygon class="f2" points="${top}"/><polygon class="f3" points="${side}"/><polygon class="f1" points="${fr}"/>
      ${k ? lab(x+w/2,y+hh+24,L[0],'middle')
          : lab(x+w/2,y+hh+24,L[0],'middle')+lab(x+w+dx/2+10,y+hh+dy/2+18,L[1],'start')+lab(x-10,y+hh/2+5,L[2],'end')}
    </svg>`;
  }
  const cx=150, rx=62, ry=17, t=38, b=170;
  const rl = F.d!=null ? `<line class="dl" x1="${cx-rx}" y1="${t}" x2="${cx+rx}" y2="${t}"/><circle class="dot" cx="${cx}" cy="${t}" r="3"/>${lab(cx,t-ry-6,'d = '+d1cm(F.d),'middle')}`
                       : `<line class="dl" x1="${cx}" y1="${t}" x2="${cx+rx}" y2="${t}"/><circle class="dot" cx="${cx}" cy="${t}" r="3"/>${lab(cx+rx/2,t-ry-6,'r = '+d1cm(F.r),'middle')}`;
  return `<svg class="vfig" viewBox="0 0 360 ${b+ry+12}" role="img" aria-label="Tekening van een cilinder">
    <path class="f1" d="M${cx-rx},${t} L${cx-rx},${b} A${rx},${ry} 0 0 0 ${cx+rx},${b} L${cx+rx},${t} Z"/>
    <ellipse class="f2" cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}"/>
    <path class="hid" d="M${cx-rx},${b} A${rx},${ry} 0 0 1 ${cx+rx},${b}"/>
    ${rl}
    <line class="ml" x1="${cx+rx+18}" y1="${t}" x2="${cx+rx+18}" y2="${b}"/><line class="ml" x1="${cx+rx+12}" y1="${t}" x2="${cx+rx+24}" y2="${t}"/><line class="ml" x1="${cx+rx+12}" y1="${b}" x2="${cx+rx+24}" y2="${b}"/>
    ${lab(cx+rx+30,(t+b)/2+5,'h = '+d1cm(F.h),'start')}
  </svg>`;
}

/* Maten van een voorwerp. lvl 1: hele getallen, 2: kommagetallen, 3: kommagetallen en de diameter van een cilinder */
function d1Shape(lvl,shape){
  const st=lvl===1?1:0.1;
  let F, n=0;
  do{
    if(shape==='balk') F={shape, l:mvRand(lvl===1?3:2.5,lvl===1?12:15,st), b:mvRand(2,10,st), h:mvRand(lvl===1?2:1.5,10,st)};
    else if(shape==='kubus'){ const z=mvRand(lvl===1?2:1.5,lvl===1?8:9,st); F={shape,l:z,b:z,h:z}; }
    else if(lvl===3){ const d=mvRand(2,12,pick([1,0.1])); F={shape,d,r:d/2,h:mvRand(2,20,st)}; }
    else F={shape,r:mvRand(1,6,st),h:mvRand(2,lvl===1?15:20,st)};
  } while(++n<20 && ((shape==='balk' && (F.l===F.b||F.b===F.h||F.l===F.h)) || (lvl===2 && [F.l,F.b,F.h,F.r].filter(v=>v!=null).every(v=>v%1===0))));
  F.A = shape==='cilinder' ? Math.PI*F.r*F.r : null;
  F.V = shape==='cilinder' ? F.A*F.h : F.l*F.b*F.h;
  return F;
}
function d1Maten(F){
  if(F.shape==='balk') return `${d1cm(F.l)} lang, ${d1cm(F.b)} breed en ${d1cm(F.h)} hoog`;
  if(F.shape==='kubus') return `elke ribbe is ${d1cm(F.l)}`;
  return `${F.d!=null?`de diameter is ${d1cm(F.d)}`:`de straal is ${d1cm(F.r)}`} en de hoogte is ${d1cm(F.h)}`;
}

/* Uitwerkingen volgens GGFIRE: Gegevens, Gevraagd, Formule, Invullen, Rekenen, Eenheid (zoals bij de 3e klas). */
const D1_NB='&nbsp;';
// Gegevens bij een voorwerp: de maten. Bij een cilinder met diameter reken je die meteen om naar de straal.
function d1GegMaten(F){
  const nb=D1_NB;
  if(F.shape==='balk') return {txt:`l = ${d1cm(F.l)}<br>b = ${d1cm(F.b)}<br>h = ${d1cm(F.h)}`, task:'Schrijf de maten op die in de opgave staan.', how:'In de opgave staan de lengte (l), de breedte (b) en de hoogte (h).',
    fields:[{lab:'l =',unit:'cm',val:F.l,aria:'Lengte in cm'},{lab:'b =',unit:'cm',val:F.b,aria:'Breedte in cm'},{lab:'h =',unit:'cm',val:F.h,aria:'Hoogte in cm'}]};
  if(F.shape==='kubus') return {txt:`ribbe = ${d1cm(F.l)}, dus l = b = h = ${d1cm(F.l)}`, task:'Schrijf de maten op die in de opgave staan.', how:'Bij een kubus zijn alle ribben even lang. De lengte, breedte en hoogte zijn dus gelijk.',
    fields:[{lab:'ribbe =',unit:'cm',val:F.l,aria:'Ribbe in cm'}]};
  const fr={lab:'r =',unit:'cm',val:F.r,aria:'Straal in cm'}, fh={lab:'h =',unit:'cm',val:F.h,aria:'Hoogte in cm'};
  if(F.d!=null) return {txt:`d = ${d1cm(F.d)}, dus r = ${d1n(F.d)} / 2 = ${d1cm(F.r)}<br>h = ${d1cm(F.h)}`, task:'Schrijf de gegevens op. Reken de diameter meteen om naar de straal.', how:`De straal is de helft van de diameter: r = d / 2 = ${d1n(F.d)} / 2.`, fields:[fr,fh]};
  return {txt:`r = ${d1cm(F.r)}<br>h = ${d1cm(F.h)}`, task:'Schrijf de maten op die in de opgave staan.', how:'In de opgave staan de straal (r) en de hoogte (h).', fields:[fr,fh]};
}
// Formule, Invullen en Rekenen voor het volume
function d1VolFIR(F,seed){
  const nb=D1_NB;
  if(F.shape!=='cilinder'){
    const k=F.shape==='kubus', [l,b,h]=[F.l,F.b,F.h].map(d1n);
    return {calc:`V = ${l} × ${b} × ${h} = ${nlNum(F.V)}${nb}cm³`, steps:[
      {n:'Formule',task:'Kies de formule voor het volume.',q:'Weet je de formule voor het volume?',ok:'V = l × b × h',
        opts:guideChoices('V = l × b × h',['V = l + b + h','V = l × b'],seed),how:'Het volume van een balk is lengte × breedte × hoogte: V = l × b × h.'+(k?' Een kubus is een balk met drie gelijke ribben.':'')},
      {n:'Invullen',task:'Vul de maten in de formule in.',q:'Weet je welke getallen je invult?',tq:'Typ de drie maten in cm.',ok:`V = ${l} × ${b} × ${h}`,tpl:true,any:true,
        fields:[{lab:'V =',ph:'l',val:F.l,aria:'Lengte in cm'},{op:'×',ph:'b',val:F.b,aria:'Breedte in cm'},{op:'×',ph:'h',val:F.h,aria:'Hoogte in cm'}],
        how:k?`Alle ribben zijn ${l}${nb}cm. Je vult dus drie keer ${l} in.`:`Zet de lengte, breedte en hoogte op de plek van l, b en h.`},
      {n:'Rekenen',task:'Reken het uit met de rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`V = ${nlNum(F.V)}`,
        fields:[{lab:'V =',val:F.V,aria:'Uitkomst van je rekenmachine'}],how:`Typ op de rekenmachine: <span class="nw">${l} × ${b} × ${h} =</span>`}]};
  }
  const r=d1n(F.r), h=d1n(F.h);
  return {calc:`V = π × ${r}² × ${h} = ${nlNum(F.V)}${nb}cm³`, steps:[
    {n:'Formule',task:'Kies de formule voor het volume van een cilinder.',q:'Weet je de formule voor het volume van een cilinder?',ok:'V = π × r² × h',
      opts:guideChoices('V = π × r² × h',['V = π × r × h','V = r² × h'],seed),how:'Het grondvlak is een cirkel met een oppervlakte van π × r². Keer de hoogte geeft het volume: V = π × r² × h.'},
    {n:'Invullen',task:'Vul de straal en de hoogte in de formule in.',q:'Weet je welke getallen je invult?',tq:'Typ de straal en de hoogte in cm.',ok:`V = π × ${r}² × ${h}`,tpl:true,
      fields:[{lab:'V = π ×',ph:'r',val:F.r,aria:'Straal in cm'},{op:'² ×',ph:'h',val:F.h,aria:'Hoogte in cm'}],how:`De straal is ${r}${nb}cm en de hoogte is ${h}${nb}cm.`},
    {n:'Rekenen',task:'Reken het uit met de rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`V = ${nlNum(F.V)}`,
      fields:[{lab:'V =',val:F.V,aria:'Uitkomst van je rekenmachine'}],how:`r² betekent r × r. Typ op de rekenmachine: <span class="nw">π × ${r} × ${r} × ${h} =</span> (of gebruik de knop x²).`}]};
}
function d1VolWrongs(F){
  if(F.shape!=='cilinder'){
    const two='Je hebt maar twee maten vermenigvuldigd. Gebruik alle drie: V = l × b × h.';
    return F.shape==='kubus' ? [[3*F.l,'Je deed de ribbe keer 3. Vermenigvuldig de ribbe drie keer met zichzelf: V = l × b × h.'],[F.l*F.l,'Je deed ribbe × ribbe. Voor het volume heb je drie ribben nodig: V = l × b × h.']]
      : [[F.l+F.b+F.h,'Je hebt de maten opgeteld. Voor het volume vermenigvuldig je: V = l × b × h.'],[F.l*F.b,two],[F.b*F.h,two],[F.l*F.h,two]];
  }
  const w=[[Math.PI*F.r*F.h,'Je vergat het kwadraat. r² betekent r × r: V = π × r × r × h.'],[F.r*F.r*F.h,'Je vergat π. V = π × r² × h. Op de rekenmachine zit een π-knop.'],
    [F.A,'Dit is de oppervlakte van het grondvlak. Vermenigvuldig nog met de hoogte.'],[2*Math.PI*F.r*F.h,'r² is r × r, niet 2 × r. V = π × r × r × h.']];
  if(F.d!=null) w.push([Math.PI*F.d*F.d*F.h,'Je rekende met de diameter in plaats van de straal. De straal is de helft van de diameter: r = d / 2.'],[Math.PI*F.d*F.h,'Je rekende met de diameter, en zonder kwadraat. Eerst r = d / 2, dan V = π × r × r × h.']);
  else w.push([Math.PI*F.r*F.r*F.h/4,'De straal staat al in de opgave. Die hoef je niet te halveren.']);
  return w;
}
// Formule, Invullen en Rekenen voor de dichtheid (m in g, V in cm³)
function d1RhoFIR(m,V,mS,vS,seed){
  return [
    {n:'Formule',task:'Kies de formule voor de dichtheid.',q:'Weet je de formule voor de dichtheid?',ok:'ρ = m / V',
      opts:guideChoices('ρ = m / V',['ρ = V / m','ρ = m × V'],seed),how:'Dichtheid is massa gedeeld door volume: ρ = m / V. Zo reken je uit hoeveel gram 1&nbsp;cm³ van de stof weegt.'},
    {n:'Invullen',task:'Vul de massa (in g) en het volume (in cm³) in de formule in.',q:'Weet je welke getallen je invult?',tq:'Typ de massa en het volume op de goede plek.',ok:`ρ = ${mS} / ${vS}`,tpl:true,
      fields:[{lab:'ρ =',ph:'m',val:m,aria:'Massa in g'},{op:'/',ph:'V',val:V,aria:'Volume in cm³'}],how:`De massa komt boven de deelstreep en het volume eronder: ρ = ${mS} / ${vS}.`},
    {n:'Rekenen',task:'Reken het uit met de rekenmachine. Rond nog niet af.',q:'Weet je hoe je dit uitrekent?',ok:`ρ = ${nlNum(m/V)}`,
      fields:[{lab:'ρ =',val:m/V,aria:'Uitkomst van je rekenmachine'}],how:`Typ op de rekenmachine: <span class="nw">${mS} ÷ ${vS} =</span>`}];
}
const D1_RHO_WRONGS=(m,V)=>[[V/m,'Je deelde het volume door de massa. Het is andersom: ρ = m / V.'],[m*V,'Je hebt vermenigvuldigd. Voor de dichtheid deel je de massa door het volume: ρ = m / V.']];
function d1Gevraagd(what,seed,ask){
  const A={V:'het volume V in cm³', rho:'de dichtheid ρ in g/cm³'}, W={V:['de oppervlakte A in cm²','de massa m in g'], rho:['de massa m in g','het volume V in cm³']};
  return {n:'Gevraagd',task:'Lees de vraag in de opgave nog eens goed.',q:'Weet je wat er wordt gevraagd en welke eenheid daarbij hoort?',ok:A[what],opts:guideChoices(A[what],W[what],seed),how:`Lees de vraag: “${ask}” Je moet dus ${A[what]} berekenen.`};
}
function d1Eenheid(what,ans,seed){
  const u=what==='V'?'cm³':'g/cm³', s=what==='V'?'V':'ρ';
  return {n:'Eenheid',task:'Schrijf het antwoord op met de goede eenheid.',q:'Weet je in welke eenheid je antwoord is?',ok:`${s} = <b>${nlAns(ans)}&nbsp;${u}</b>`,
    opts:guideChoices(u, what==='V'?['cm²','cm']:['g','cm³'], seed),
    how:(what==='V'?'Je vermenigvuldigde cm × cm × cm, dus het volume is in cm³.':'Je deelde gram door cm³, dus de dichtheid is in g/cm³.')+(Math.abs(ans)>=100?' Rond af op een heel getal.':' Rond af op drie cijfers.')};
}
const D1_HINT_E = (u)=>['Eenheid', u==='cm³'?'cm × cm × cm geeft cm³.':'Gram gedeeld door cm³ geeft g/cm³.'];

/* Een massa die bij een volume past, in gram: lvl 1 hele grammen, anders één decimaal. Met kg: altijd in kilogram. */
function d1Massa(rho,V,lvl,kg){
  const g=rho*V;
  if(kg){ const k=+(g/1000).toPrecision(4); return {m:k*1000,mShow:nlOut(String(k)),mU:'kg'}; }
  let m = lvl===1 ? Math.max(1,Math.round(g)) : +g.toFixed(g>=1000?0:1);
  if(Math.abs(m/g-1)>0.01) m=+g.toFixed(1);   // bij een kleine massa zou afronden de dichtheid te veel veranderen
  return {m,mShow:nlOut(String(m)),mU:'g'};
}
// Na het antwoord: van welk materiaal was het voorwerp? (zelfde getallen als BINAS)
function d1Onthul(s){ return {naam:d1Name(s), rs:D1_RHO[s][0], tab:D1_RHO[s][1]}; }
function d1OnthulHTML(C){ const o=C.mv.onthul; return `<p class="help d1-onthul">Het voorwerp was van <b>${o.naam}</b>. In BINAS tabel ${o.tab} staat bij ${o.naam} een dichtheid van ${o.rs}&nbsp;g/cm³.</p>`; }
function d1Name(s){ return s==='kaarsvet'?'kaarsvet (paraffine)':s; }

/* De opgave maken */
function d1GenVol(lvl){
  const shape=pick(lvl===3?['balk','kubus','cilinder','cilinder']:['balk','kubus','cilinder']), F=d1Shape(lvl,shape);
  const [een,de]=pick(D1_DING[shape]), seed=Math.floor(F.V*7), ans=F.V, ask=`Bereken het volume van ${de} in cm³.`;
  const G=d1GegMaten(F), P=d1VolFIR(F,seed);
  const steps=[{n:'Gegevens',task:G.task,q:'Weet je welke gegevens in de opgave staan?',ok:G.txt,fields:G.fields,how:G.how}, d1Gevraagd('V',seed+1,ask), ...P.steps, d1Eenheid('V',ans,seed+2)];
  const hint=[['Gegevens',F.d!=null?'Schrijf de maten op. Reken de diameter om naar de straal: r = d / 2.':'Schrijf de maten op die gegeven zijn.'],['Gevraagd','Het volume V in cm³.'],
    ['Formule',shape==='cilinder'?'V = π × r² × h. Op de rekenmachine zit een π-knop.':'V = l × b × h.'+(shape==='kubus'?' Bij een kubus zijn alle ribben even lang.':'')],['Invullen','Zet de maten in cm op de plek van de letters.'],['Rekenen','Reken het uit met de rekenmachine. Rond nog niet af.'],D1_HINT_E('cm³')];
  return {story:`${cap(een)} heeft de vorm van ${D1_VORM[shape]}: ${d1Maten(F)}.${d1Fig(F)}`, ask, unit:'cm³', ans, wrongs:d1VolWrongs(F), hint, guide:steps, key:shape+F.V};
}
function d1GenRho(lvl){
  const seed=Math.floor(Math.random()*1000);
  const s=pick(D1_VAST), rho=+D1_RHO[s][0].replace(',','.');
  let V = lvl===1 ? mvRand(5,120,1) : lvl===2 ? mvRand(2,90,0.1) : mvRand(10,400,0.1);
  if(lvl>1 && V%1===0) V+=0.5;
  let M=d1Massa(rho,V,lvl);
  if(M.m<2){ V=Math.ceil(2/rho)*5; M=d1Massa(rho,V,lvl); }
  const vS=nlOut(String(V)), ans=M.m/V, ask='Bereken de dichtheid van het voorwerp in g/cm³.';
  const steps=[{n:'Gegevens',task:'Schrijf op wat er gegeven is: de massa en het volume.',q:'Weet je welke gegevens in de opgave staan?',ok:`m = ${M.mShow}${D1_NB}g<br>V = ${vS}${D1_NB}cm³`,
      fields:[{lab:'m =',unit:'g',val:M.m,aria:'Massa in g'},{lab:'V =',unit:'cm³',val:V,aria:'Volume in cm³'}],how:'In de opgave staan de massa (m) en het volume (V). Schrijf ze op met de goede letter.'},
    d1Gevraagd('rho',seed+1,ask), ...d1RhoFIR(M.m,V,M.mShow,vS,seed+2), d1Eenheid('rho',ans,seed+3)];
  const hint=[['Gegevens','Schrijf de massa m in g en het volume V in cm³ op.'],['Gevraagd','De dichtheid ρ in g/cm³.'],['Formule','ρ = m / V: de massa gedeeld door het volume.'],['Invullen','De massa boven de deelstreep, het volume eronder.'],['Rekenen','Deel de massa door het volume met de rekenmachine.'],D1_HINT_E('g/cm³')];
  // Geen materiaalnaam en geen BINAS-tabel: die zouden het antwoord verraden (Devin 8-12). Na afloop zie je wat het was.
  return {story:`Een voorwerp van een onbekende stof heeft een volume van ${vS}&nbsp;cm³ en een massa van ${M.mShow}&nbsp;g.`, ask,
    unit:'g/cm³', ans, wrongs:D1_RHO_WRONGS(M.m,V), hint, guide:steps, onthul:d1Onthul(s), key:s+V};
}
// com en mat: bij Gegevens reken je eerst het volume uit, dan GGFIRE voor de dichtheid; bij mat daarna het materiaal kiezen
function d1GenCom(lvl,mat,kg){
  const shape=pick(lvl===3?['balk','cilinder','cilinder']:['balk','kubus','cilinder']), F=d1Shape(lvl,shape), seed=Math.floor(Math.random()*1000);
  let s, X=null, wat;
  if(mat){
    const kind=Math.random()<0.65?'metaal':'hout', K=D1_MAT[kind]; s=pick(K.ok); wat=K.wat;
    const rho=+D1_RHO[s][0].replace(',','.');
    const opts = kind==='hout' ? shuffle(K.ok.slice()) : shuffle([s,...shuffle(D1_METALEN.filter(([n,v])=>n!==s && Math.abs(v/rho-1)>=0.15).map(r=>r[0])).slice(0,3)]);
    X={ok:s,tab:K.tab,rs:D1_RHO[s][0],opts};
  } else s=pick(D1_VAST);
  const rho=+D1_RHO[s][0].replace(',','.'), M=d1Massa(rho,F.V,lvl,kg), nb=D1_NB, ans=M.m/F.V;
  const ask = mat ? 'Bereken eerst het volume en daarna de dichtheid in g/cm³. Zoek dan in BINAS op welk materiaal het is.' : 'Bereken eerst het volume en daarna de dichtheid in g/cm³.';
  const G=d1GegMaten(F), P=d1VolFIR(F,seed), vS=nlNum(F.V), mS=M.mU==='g'?M.mShow:nlNum(M.m);
  const steps=[
    {n:'Gegevens',task:'Schrijf de maten op en bereken eerst het volume.',q:'Weet je hoe je het volume uitrekent?',ok:`${G.txt}<br>${P.calc}`,
      fields:[{lab:'V =',unit:'cm³',val:F.V,aria:'Volume in cm³'}],how:`${G.how} ${shape==='cilinder'?'Het volume van een cilinder is V = π × r² × h.':'Het volume van een balk is V = l × b × h.'} Typ op de rekenmachine: <span class="nw">${P.steps[2].how.split('<span class="nw">')[1].split('</span>')[0]}</span>`},
    M.mU==='kg'
      ? {n:'Gegevens',task:`De massa is ${M.mShow}${nb}kg. Reken de massa om naar gram.`,q:'Weet je hoe je kg omrekent naar g?',ok:`m = ${M.mShow}${nb}kg = ${M.mShow} × 1000 = ${mS}${nb}g`,
          fields:[{lab:'m =',unit:'g',val:M.m,aria:'Massa in g'}],how:'Je rekent met gram en cm³. 1&nbsp;kg = 1000&nbsp;g, dus je doet keer 1000.'}
      : {n:'Gegevens',task:'Schrijf de massa op.',q:'Weet je hoe groot de massa is?',ok:`m = ${mS}${nb}g`,fields:[{lab:'m =',unit:'g',val:M.m,aria:'Massa in g'}],how:'De massa staat in de opgave.'},
    d1Gevraagd('rho',seed+1,ask), ...d1RhoFIR(M.m,F.V,mS,vS,seed+2), d1Eenheid('rho',ans,seed+3)];
  const wrongs=[...d1VolWrongs(F).map(([v,t])=>[M.m/v,'Je volume klopt nog niet. '+t]), [F.V,'Dit is het volume. Deel nu nog de massa door het volume: ρ = m / V.'], ...D1_RHO_WRONGS(M.m,F.V)];
  if(M.mU==='kg') wrongs.push([M.m/1000/F.V,'Reken de massa eerst om naar gram: 1 kg = 1000 g.']);
  const hint=[['Gegevens',`Reken eerst het volume uit: ${shape==='cilinder'?(F.d!=null?'r = d / 2, dan ':'')+'V = π × r² × h':'V = l × b × h'}.${M.mU==='kg'?' Reken de massa om naar gram.':''}`],['Gevraagd','De dichtheid ρ in g/cm³.'],
    ['Formule','ρ = m / V: de massa gedeeld door het volume.'],['Invullen','De massa in g boven de deelstreep, het volume in cm³ eronder.'],['Rekenen','Deel de massa door het volume met de rekenmachine.'],D1_HINT_E('g/cm³')];
  const ding = mat ? `Je krijgt een voorwerp van ${wat}. Het heeft de vorm van ${D1_VORM[shape]}` : `${cap(shape==='cilinder'?'een staaf':shape==='kubus'?'een blokje':'een blok')} van een onbekende stof heeft de vorm van ${D1_VORM[shape]}`;
  // Alleen bij 'welk materiaal' staat BINAS erbij; anders geen naam en geen tabel, en na afloop zie je wat het was
  return {story:`${ding}: ${d1Maten(F)}. De massa is ${M.mShow}&nbsp;${M.mU}.${d1Fig(F)}`, ask, unit:'g/cm³', ans, wrongs, hint, guide:steps, binas:!!mat, mat:X, onthul:mat?null:d1Onthul(s), key:shape+F.V};
}
// Eén niveau per keuze. De opgaven worden lastiger met het aantal opgaven dat de leerling zelfstandig goed had:
// eerst hele getallen, dan kommagetallen, daarna ook de diameter van een cilinder.
function d1Gen(ld,avoid,solo){
  const g=ld[5], kg=ld[0]==='matkg', lvl=(solo||0)<2 ? 1 : solo<4 ? 2 : pick([2,3,3]);
  let M, n=0;
  do{ M = g==='vol' ? d1GenVol(lvl) : g==='rho' ? d1GenRho(lvl) : d1GenCom(lvl,g==='mat',kg); }
  while(M.key===avoid && ++n<10);
  M.wrongs=M.wrongs.filter(([v])=>isFinite(v) && Math.abs(v/M.ans-1)>=0.03);
  return M;
}
/* Welk materiaal? Na het rekenen kiest de leerling het materiaal uit BINAS. */
function d1MatBlock(C){
  const X=C.mv.mat, p=C.matPick, rho=`${nlAns(C.mv.ans)}&nbsp;g/cm³`;
  if(p==null) return `<div class="fb hint mat" role="status"><strong>Welk materiaal is het?</strong><p>De dichtheid is ${rho}. Zoek in BINAS tabel ${X.tab} welk materiaal deze dichtheid heeft.</p>
    <div class="gopts" role="group" aria-label="Kies het materiaal" tabindex="-1" data-autofocus>${X.opts.map((o,j)=>`<button class="btn ghost" data-act="calcMat" data-arg="${j}">${o}</button>`).join('')}</div></div>`;
  const ok=X.opts[p]===X.ok;
  return `<div class="fb ${ok?'good':'bad'}" role="status"><strong>${ok?TICK+'Goed gevonden!':'Helaas'}</strong><p>${ok?'':`Jij koos ${X.opts[p]}. `}In BINAS tabel ${X.tab} heeft <b>${X.ok}</b> een dichtheid van ${X.rs}&nbsp;g/cm³. Dat past bij ${rho}.</p></div>
  <button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>`;
}
function pickMat(j){
  const C=S.calcCur; if(!C || !C.mv || !C.mv.mat || C.matPick!=null || !C.mv.mat.opts[j]) return;
  C.matPick=j; save(); render();
}
/* ---------- Volume en massa: weergave ---------- */
function calcPills(st){
  return st && (st.solo||st.helped||st.revealed) ? `<p><span class="pill good">${st.solo} zelfstandig</span> <span class="pill">${st.helped} met hulp</span>${st.revealed?` <span class="pill bad">${st.revealed} stap voor stap</span>`:''}</p>` : '';
}
function vCalcLevels(t){
  const T=TOPICS[t];
  const help = T.model==='mv' ? `<div class="panel calc-help">
    <h2 class="section-h">Zo reken je</h2>
    <p class="help">Stoffen reageren altijd in een vaste massaverhouding. Bij ijzer : zwavel = 7 : 4 reageert 7&nbsp;g ijzer met precies 4&nbsp;g zwavel.</p>
    ${mvTable(['ijzer','zwavel'],[7,4],['21','x'])}
    <p class="help">Kruislings vermenigvuldigen: x = 21 × 4 / 7 = 12&nbsp;g zwavel.</p>
    <p class="help"><b>Overmaat en ondermaat</b>: reken met de massa van de ene stof uit hoeveel gram je van de andere stof nodig hebt. Vergelijk dat met wat er is. Is er meer dan nodig, dan is die stof in <b>overmaat</b>: overmaat = wat er is − wat er reageert. De stof die helemaal reageert, is in <b>ondermaat</b>. Reken voor de reactieproducten altijd door met de ondermaat, want als die op is, stopt de reactie.</p>
    <p class="help"><b>Massaverhouding afleiden</b>: met de wet van behoud van massa vind je de massa die niet gegeven is. De beginstoffen samen wegen evenveel als de reactieproducten samen. De massa’s zijn dan de massaverhouding, bijvoorbeeld koolstof : zuurstof = 26,0 : 34,0.</p>
  </div>` : T.model==='pct' ? `<div class="panel calc-help">
    <h2 class="section-h">Zo reken je</h2>
    <div class="formules"><span style="font-size:16px">massapercentage = massa gevraagde stof / massa totale mengsel × 100%</span><span style="font-size:16px">volumepercentage = volume gevraagde stof / volume totale mengsel × 100%</span></div>
    <p class="help">Het mengsel is alles samen: de stof en de rest. Je lost 10&nbsp;g suiker op in 190&nbsp;g water. Het mengsel is 10 + 190 = 200&nbsp;g. Het massapercentage suiker is 10 / 200 × 100% = 5%.</p>
    <p class="help">Andersom: 5% van 200&nbsp;g is 5 / 100 × 200 = 10&nbsp;g.</p>
  </div>` : T.model==='mm' ? `<div class="panel calc-help">
    <h2 class="section-h">Zo reken je</h2>
    <p class="help"><b>Molecuulmassa</b>: tel de atomen van elke soort, zoek hun atoommassa op in het periodiek systeem, doe aantal × atoommassa en tel alles op. De eenheid is u.</p>
    <p class="help">Water, H₂O: 2 × 1,008 + 1 × 16,00 = 18,016&nbsp;u</p>
    <div class="formules"><span style="font-size:16px">massapercentage = massa atoomsoort / molecuulmassa × 100%</span></div>
    <p class="help">Voorbeeld: het massapercentage zuurstof in glucose, C₆H₁₂O₆.</p>
    ${stepsHTML([['Totale molecuulmassa','6 × 12,01 + 12 × 1,008 + 6 × 16,00 = 180,16&nbsp;u'],['Massa van de gevraagde atoomsoort','6 × 16,00 = 96,00&nbsp;u'],['Massapercentage','96,00 / 180,16 × 100% = 53,29%']])}
  </div>` : '';
  if(T.groups) return vD1Levels(t);
  if(help) return `${vTopicHead(t)}
  <div class="cards">${T.levels.map(([id,name,,tile,desc])=>`<button class="card" data-act="calcStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(tile)}</span><span class="body"><h3>${name}</h3><p>${desc}</p>${calcPills(S.calc[t+':'+id])}</span><span class="chev">${ICON.chev}</span></button>`).join('')}</div>
  <p class="help">Na vier opgaven die je in één keer goed hebt, zie je het niveauoverzicht en kun je door naar het volgende niveau.</p>
  ${help}`;
  return `${vTopicHead(t)}
  <div class="cards">${T.levels.map(([id,name,,tile,desc])=>`<button class="card" data-act="calcStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(tile)}</span><span class="body"><h3>${name}</h3><p>${desc}</p>${calcPills(S.calc[t+':'+id])}</span><span class="chev">${ICON.chev}</span></button>`).join('')}</div>
  <p class="help">Na vier opgaven die je in één keer goed hebt, zie je het niveauoverzicht en kun je door naar het volgende niveau.</p>
  <div class="panel calc-help">
    <h2 class="section-h">Zo reken je</h2>
    <div class="formules"><span style="font-size:18px">dichtheid = massa / volume</span></div>
    <div class="formules"><span>ρ = m / V</span><span>m = ρ × V</span><span>V = m / ρ</span></div>
    <p class="help">ρ (rho) is de dichtheid, m is de massa en V is het volume. De eenheid is bijvoorbeeld kg/m³ of g/mL.</p>
    <div class="units"><span>1&nbsp;mL = 1&nbsp;cm³</span><span>1&nbsp;L = 1&nbsp;dm³ = 1000&nbsp;cm³</span><span>1&nbsp;m³ = 1000&nbsp;L</span><span>1&nbsp;kg = 1000&nbsp;g</span></div>
    <p class="help">In BINAS tabel 8, 10A en 11 staat de dichtheid in 10³&nbsp;kg/m³. Dat getal is ook de dichtheid in g/cm³ en in kg/L. Tabel 12 geeft de dichtheid van gassen in kg/m³, bij 0&nbsp;°C. Bij elke opgave kun je deze tabellen openklappen.</p>
  </div>`;
}
// Dichtheid klas 1: de niveaus per keuze, met een kopje erboven
function vD1Levels(t){
  const T=TOPICS[t], card=([id,name,,tile,desc])=>`<button class="card" data-act="calcStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(tile)}</span><span class="body"><h3>${name}</h3><p>${desc}</p>${calcPills(S.calc[t+':'+id])}</span><span class="chev">${ICON.chev}</span></button>`;
  return `${vTopicHead(t)}
  <div class="cards">${T.levels.map(card).join('')}</div>
  <p class="help">De opgaven worden steeds iets lastiger: eerst hele getallen, dan kommagetallen, en daarna krijg je bij een cilinder soms de diameter.</p>
  <div class="panel calc-help">
    <h2 class="section-h">Zo reken je</h2>
    <div class="formules"><span>V = l × b × h</span><span>V = π × r² × h</span><span>r = d / 2</span><span>ρ = m / V</span></div>
    <p class="help">V is het volume, l, b en h zijn de lengte, breedte en hoogte. r is de straal en d de diameter van de cirkel. ρ (rho) is de dichtheid en m de massa.</p>
    <div class="units"><span>lengte in cm</span><span>oppervlakte in cm²</span><span>volume in cm³</span><span>massa in g</span><span>1&nbsp;kg = 1000&nbsp;g</span></div>
    <p class="help">Met massa in g en volume in cm³ krijg je de dichtheid in g/cm³. In BINAS tabel 8 (metalen) en 10A (vaste stoffen) is dat hetzelfde getal als de dichtheid in 10³&nbsp;kg/m³.</p>
  </div>`;
}
function stepsHTML(rows){ return `<dl class="steps">${rows.map(([k,v],i)=>`<div><dt><span class="sn" aria-hidden="true">${i+1}</span>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`; }
function calcStepsHTML(C){ return stepsHTML(calcSteps(C)); }
// BINAS-tabellen bij elke opgave. Ze staan dicht, zodat de leerling zelf de goede tabel zoekt.
function vBinas(C){
  const open=C.open||[];
  return `<section class="panel binas" aria-labelledby="binas-h">
    <div class="binas-head"><h2 class="section-h" id="binas-h">BINAS</h2><p class="help">Zoek de dichtheid zelf op. Tik op een tabel om hem te openen.</p></div>
    <div class="btabs">${BINAS_TAB.map(B=>`<details class="btab" data-tab="${B.nr}"${open.includes(B.nr)?' open':''}>
      <summary><span class="btt"><span class="bnr">Tabel ${B.nr}</span> ${B.t}</span><span class="bch" aria-hidden="true">${ICON.chev}</span></summary>
      <table class="bt">${B.c?`<caption>Dichtheid bij ${B.c}</caption>`:''}
        <thead><tr><th scope="col">Stof</th><th scope="col">Dichtheid<br>${B.u}</th></tr></thead>
        <tbody>${B.r.map(([n,v])=>n[0]==='>' ? `<tr class="sub"><td>${n.slice(1)}</td><td>${v}</td></tr>`
          : v===undefined ? `<tr class="grp"><td colspan="2">${n}</td></tr>`
          : `<tr><td>${n}</td><td>${v}</td></tr>`).join('')}</tbody>
      </table>
    </details>`).join('')}</div>
  </section>`;
}
function vCalc(){
  const C=S.calcCur, I=calcInfo(C), T=I.T, st=calcState(C.topic,C.level), ld=levelDef(C.topic,C.level);
  const open=C.phase==='ask'||C.phase==='hint', R=C.res, u=T.unit;
  let fb='';
  if(R && R.type==='nan') fb=C.mv&&C.mv.ratio?`<div class="fb hint" role="status"><strong>Typ twee getallen</strong><p>Typ in elk vakje een getal, bijvoorbeeld 26,0 en 34,0.</p></div>`:`<div class="fb hint" role="status"><strong>Typ een getal</strong><p>Typ alleen het getal. Een komma mag, bijvoorbeeld 2,5.</p></div>`;
  else if(C.phase==='hint'){ const H=calcHint(C); fb=`<div class="fb hint" role="status"><strong>Nog niet goed</strong>${H.lead.map(t=>`<p>${t}</p>`).join('')}<p>Volg het stappenplan:</p>${stepsHTML(H.steps)}<p class="yours">Jij typte ${h(C.last)}${u?'&nbsp;'+u:''}. Probeer het nog een keer.</p>${leesTerug(C.topic,C.level)}</div>`; }
  else if(C.phase==='right') fb=`<div class="fb ${C.tries===1?'good':'hint'}" role="status"><strong>${TICK}${C.tries===1?'Goed!':'Goed, na een hint'}</strong><p>Zo kun je het opschrijven:</p>${calcStepsHTML(C)}</div>
    <button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>`;
  else if(C.phase==='shown') fb=`<div class="fb bad" role="status"><strong>${R.type==='revealed'?'De uitwerking':R.type==='near'?'Bijna':'Helaas'}</strong>
    ${R.type!=='revealed'?`<p class="yours">Jij typte ${h(C.last)}&nbsp;${u}.${R.type==='near'?' Dat ligt dicht bij het antwoord. Controleer de dichtheid die je gebruikte, en rond pas aan het eind af.':''}</p>`:''}
    <p>Het antwoord is <b>${C.mv&&C.mv.fin?C.mv.fin:nlAns(I.ans)+'&nbsp;'+u}</b>. Zo reken je het uit:</p>${calcStepsHTML(C)}${leesTerug(C.topic,C.level)}</div>
    <button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>`;
  else if(C.phase==='guide') fb=vGuide(C);
  if(C.mv && C.mv.onthul && (C.phase==='right'||C.phase==='shown'||C.phase==='guide')) fb=fb.split('<button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>').join(d1OnthulHTML(C)+'<button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>');
  if(C.mv && C.mv.mat) fb=fb.split('<button class="btn wide" data-act="calcNext" data-autofocus>Volgende opgave</button>').join(d1MatBlock(C));
  const hist=st.hist.slice(-16), empty=Math.max(0,4-st.solo), just=!open&&(C.phase==='shown'||C.phase==='guide'||C.phase==='right')?hist.length-1:-1;
  const dots=hist.map((d,i)=>`<i class="${d==='g'?'on':d==='h'?'hi':'red'}${i===just?' just':''}"></i>`).join('')+'<i></i>'.repeat(empty);
  return `<div class="split rev cs"><div class="split-a">
  <div class="qhead">${backBtn('Niveaus','topic',C.topic)}<span class="prog-wrap"><span class="prog">${ld[1]}</span>${boekLabel(C.topic,C.level)}</span></div>
  <div class="navrow"><div class="dots" aria-label="${st.solo} van 4 in één keer goed${st.revealed?`, ${st.revealed} keer stap voor stap geholpen`:''}">${dots}</div><span class="help">${st.solo} zelfstandig · ${st.helped} met hulp${st.revealed?` · ${st.revealed} stap voor stap`:''}</span></div>
  <div class="qcard" id="qcard">
    <div class="story">${T.dims?T.text(...C.disp):T.text(C.disp[0])}</div>
    ${C.mv&&C.mv.tabs?`<p class="binas-ref"><span class="pill">Zoek de dichtheid op in BINAS tabel ${C.mv.tabs.join(' en ')}</span></p>`:''}
    ${T.lvl===2||T.lvl===3?`<p class="binas-ref"><span class="pill">Zoek de dichtheid op in BINAS tabel ${I.tab}</span></p>`:''}
    <p class="calc-ask">${T.ask}</p>
    ${C.mv&&C.mv.kies&&(open||C.kies!=null)?vMvKies(C):''}
    ${C.mv&&C.mv.pt?mmPtKnop():''}
    ${open&&C.mv&&C.mv.ratio?`<form class="typein calcin ratioin" data-form="calcv" autocomplete="off"><label class="vh" for="cans">Eerste getal van de verhouding</label><input id="cans" name="a" inputmode="decimal" enterkeyhint="next" autocorrect="off" spellcheck="false" placeholder="getal" data-autofocus><span class="ratio-sep" aria-hidden="true">:</span><label class="vh" for="cans2">Tweede getal van de verhouding</label><input id="cans2" name="b" inputmode="decimal" enterkeyhint="done" autocorrect="off" spellcheck="false" placeholder="getal"><button class="btn" type="submit">Controleer</button></form>
    <button class="idk" data-act="calcReveal">Help me stap voor stap</button>`:open?`<form class="typein calcin" data-form="calc" autocomplete="off"><label class="vh" for="cans">Jouw antwoord in ${u}</label><span class="unitwrap"><input id="cans" name="ans" inputmode="decimal" enterkeyhint="done" autocorrect="off" spellcheck="false" placeholder="Antwoord"${C.kiesConcept&&C.kies==null?` value="${h(C.kiesConcept)}"`:''} data-autofocus><span class="unit" aria-hidden="true">${u}</span></span><button class="btn" type="submit">Controleer</button></form>
    <button class="idk" data-act="calcReveal">Help me stap voor stap</button>`:''}
    ${fb}
  </div>
  ${!C.mv||C.mv.tabs||C.mv.binas?vBinas(C):''}
  </div><div class="split-b side">
  ${vRekenmachine()}
  </div></div>`;
}
function vCalcDone(t,level){
  const T=TOPICS[t], st=calcState(t,level), i=T.levels.findIndex(l=>l[0]===level), next=T.levels[i+1] && T.levels[i+1][5]===T.levels[i][5] ? T.levels[i+1] : null;
  return `${backBtn('Niveaus','topic',t)}
  <h1 class="title-l">Niveau ${T.levels[i][1]} gehaald</h1>
  <div class="stats two"><div class="stat good"><b>${st.solo}</b><span>in één keer goed</span></div><div class="stat hint"><b>${st.helped}</b><span>goed na een hint</span></div></div>
  <div class="btns">
    ${next?`<button class="btn wide" data-act="calcStart" data-arg="${t}|${next[0]}">Door naar ${next[1]}</button>`:'<p class="lead">Dit was het hoogste niveau.</p>'}
    <button class="btn ${next?'ghost':''} wide" data-act="calcStart" data-arg="${t}|${level}">Blijf oefenen op ${T.levels[i][1]}</button>
  </div>`;
}

/* ---------- Rekenmachine bij de rekenopdrachten ----------
   Eenvoudig: + − × ÷, haakjes, een komma, π en kwadraat (x²). Rekent zelf (geen eval). De knoppen werken alleen het
   rekenmachinevak bij, zodat een half ingetypt antwoord in het antwoordvak blijft staan. */
const RM={open:!!(window.matchMedia && matchMedia('(min-width:960px)').matches), expr:'', res:null, done:false, err:false};
function rmParse(src){
  const t=src.replace(/,/g,'.').match(/\d*\.?\d+|[-+×÷()π²]/g)||[]; let i=0;
  const peek=()=>t[i], next=()=>t[i++];
  function atom(){ const k=next(); if(k==='('){ const v=sum(); if(next()!==')') throw 0; return v; } if(k==='-') return -prim(); if(k==='+') return prim(); if(k==='π') return Math.PI; const v=Number(k); if(k===undefined||!isFinite(v)) throw 0; return v; }
  function prim(){ let v=atom(); while(peek()==='²'){ next(); v=v*v; } return v; }
  // 2π of 3(4+1): zonder ×-teken tussen een getal en π of een haakje wordt er vermenigvuldigd
  function prod(){ let v=prim(); while(peek()==='×'||peek()==='÷'||(peek()!==undefined&&/^[\d.π(]/.test(peek()))){ const o=/^[×÷]$/.test(peek())?next():'×', w=prim(); v= o==='×'?v*w:v/w; } return v; }
  function sum(){ let v=prod(); while(peek()==='+'||peek()==='-'){ const o=next(), w=prod(); v= o==='+'?v+w:v-w; } return v; }
  const v=sum(); if(i<t.length||!isFinite(v)) throw 0; return v;
}
function rmFmt(x){ if(x===0) return '0'; let s=Math.abs(x)>=1e12||Math.abs(x)<1e-6 ? x.toExponential(6).replace(/\.?0+e/,'e') : String(+x.toPrecision(10)); return s.replace('.',',').replace('-','−'); }
const rmShow=e=>h(e).replace(/-/g,'−');
function rmKey(k){
  if(k==='C'){ RM.expr=''; RM.res=null; RM.done=false; RM.err=false; }
  else if(k==='⌫'){ if(RM.done){ RM.done=false; RM.res=null; } RM.expr=RM.expr.slice(0,-1); RM.err=false; }
  else if(k==='='){ if(!RM.expr) return; try{ RM.res=rmParse(RM.expr); RM.err=false; RM.done=true; }catch(e){ RM.err=true; RM.res=null; } }
  else {
    const op=/[-+×÷²]/.test(k);
    if(RM.done){ RM.expr = op && RM.res!=null ? rmFmt(RM.res).replace('−','-') : ''; RM.done=false; RM.res=null; }
    if(op && /[-+×÷]$/.test(RM.expr) && k!=='-') RM.expr=RM.expr.slice(0,-1);     // twee bewerkingen achter elkaar: de laatste telt
    if(k===',' && RM.expr.split(/[-+×÷()]/).pop().includes(',')) return;     // één komma per getal
    if(RM.expr.length<40) RM.expr+=k; RM.err=false;
  }
  rmPaint();
}
function rmDisplay(){
  return `<div class="rm-expr" aria-hidden="true">${RM.expr?rmShow(RM.expr):'&nbsp;'}</div><div class="rm-res" role="status" aria-live="polite">${RM.err?'Dat kan ik niet uitrekenen':RM.res!=null?'= '+rmFmt(RM.res):RM.expr?'':'0'}</div>`;
}
function rmPaint(){ const d=document.querySelector('.rm-disp'); if(d) d.innerHTML=rmDisplay(); const u=document.querySelector('[data-act="rmUse"]'); if(u) u.disabled=RM.res==null; }
function vRekenmachine(){
  const keys=['7','8','9','÷','4','5','6','×','1','2','3','-','0',',','=','+','(',')','π','²','C','⌫'];
  const lab={'-':'−','÷':'÷','×':'×','⌫':'⌫','²':'x²'}, aria={'-':'min','÷':'gedeeld door','×':'keer','+':'plus','=':'is','⌫':'wis laatste','C':'wis alles',',':'komma','(':'haakje openen',')':'haakje sluiten','π':'pi','²':'kwadraat'};
  return `<section class="panel rm" aria-label="Rekenmachine">
    <button class="rm-toggle" data-act="rmToggle" aria-expanded="${RM.open}"><svg class="rm-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg><span>Rekenmachine</span><span class="bch" aria-hidden="true">${ICON.chev}</span></button>
    <div class="rm-body"${RM.open?'':' hidden'}>
      <div class="rm-disp">${rmDisplay()}</div>
      <div class="rm-keys">${keys.map(k=>`<button type="button" class="rm-k${/[-+×÷]/.test(k)?' op':k==='='?' eq':k==='C'||k==='⌫'?' fn':''}" data-act="rmKey" data-arg="${k}"${aria[k]?` aria-label="${aria[k]}"`:''}>${lab[k]||k}</button>`).join('')}</div>
      <button type="button" class="btn ghost wide rm-use" data-act="rmUse"${RM.res==null?' disabled':''}>Zet de uitkomst in het antwoordvak</button>
    </div>
  </section>`;
}
function rmToggle(){
  RM.open=!RM.open; const p=document.querySelector('.rm'), b=document.querySelector('.rm-body'), t=document.querySelector('.rm-toggle');
  if(t) t.setAttribute('aria-expanded',RM.open);
  if(p && b) klap(p,RM.open,v=>{ b.hidden=!v; });
}
// Uitkomst in het antwoordvak, of in het eerste lege vakje van de hulpstap
function rmUse(){
  if(RM.res==null) return;
  const v=rmFmt(RM.res).replace('−','-');
  const inp=document.getElementById('cans') || (S.screen.name==='toets'||S.screen.name==='toets1'?document.getElementById('tans'):null) || [...document.querySelectorAll('.gstep.cur input')].find(x=>!x.value) || document.querySelector('.gstep.cur input');
  if(!inp){ toast('Er is nu geen antwoordvak'); return; }
  inp.value=v; inp.focus({preventScroll:false}); toast('Uitkomst ingevuld');
}
// Toetsenbord: werkt als je in de rekenmachine bezig bent
document.addEventListener('keydown',e=>{
  if(!e.target.closest || !e.target.closest('.rm') || e.ctrlKey || e.metaKey || e.altKey) return;
  const map={'*':'×','x':'×','/':'÷',':':'÷','.':',',',':',','Enter':'=','=':'=','Backspace':'⌫','Escape':'C','Delete':'C','p':'π','^':'²'};
  const k= /^[0-9()+\-]$/.test(e.key) ? e.key : map[e.key];
  if(k){ e.preventDefault(); rmKey(k); }
});

