'use strict';
/* Deel "quiz" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/quiz.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   OEFENSTOF: VRAGEN MAKEN
   ========================================================= */
function items(topic){
  switch(topic){
    case 'elem': return E1.map(([name,sym,alt])=>({key:sym,name,sym,alt:alt||null}));
    case 'ontl': return ONTL.map(([name,formula,phase])=>({key:formula,name,formula,phase}));
    case 'niet': return NIET.map(([name,sym,formula,phase])=>({key:sym,name,sym,formula,phase,hof:false,alt:ALT_OF[sym]||null}))
                  .concat(HOF.map(([name,sym,formula,phase])=>({key:sym,name,sym,formula,phase,hof:true,alt:ALT_OF[sym]||null})));
    case 'sys': return SYS.map(([name,formula])=>({key:formula,name,formula}));
    // Door elkaar (klas 3): elke stof onthoudt uit welke lijst hij komt (src). Vraag, uitleg, hint, tellers en
    // voortgang gaan via die lijst, zodat ze op de docentenpagina en in Voortgang bij ontl/niet meetellen.
    case 'mix3': return items('ontl').map(it=>Object.assign(it,{src:'ontl'})).concat(items('niet').map(it=>Object.assign(it,{src:'niet'})));
    default: { const k=HK(topic); if(k) return k.cache||(k.cache=k.items()); }
  }
}
const ASK = {
  ion4:{n2f:'Wat is de formule van dit ion?',f2n:'Hoe heet dit ion?'},
  ion5:{n2f:'Wat is de formule van dit ion?',f2n:'Hoe heet dit ion?'},
  zb5:{n2f:'Wat is de formule van deze stof?',f2n:'Hoe heet deze stof?'},
  elem:{n2s:'Wat is het symbool van',s2n:'Welk element heeft dit symbool?'},
  ontl:{n2f:'Wat is de formule van',f2n:'Welke stof heeft deze formule?'},
  niet:{n2f:'Wat is de stofformule van',f2n:'Welke stof heeft deze stofformule?',n2s:'Wat is het elementsymbool van'},
  sys:{n2f:'Wat is de formule van',f2n:'Wat is de systematische naam?'}
};
function answerOf(it,dir){ return dir==='n2s'? it.sym : dir==='n2f'? it.formula : it.name; }
function promptOf(it,dir){ return dir==='s2n'? it.sym : dir==='f2n'? it.formula : it.name; }
function buildQ(topic,it,dir,form){
  const toName = dir==='s2n'||dir==='f2n';
  const q = {topic,dir,form,key:it.key+'|'+dir,item:it,ask:(HK(topic)&&HK(topic).vraag)?HK(topic).vraag(it,dir):ASK[topic][dir],prompt:promptOf(it,dir),promptFormula:toName,answer:answerOf(it,dir),ansFormula:!toName,status:null,given:[],wrong:[]};
  if(form==='mc') q.opts = shuffle([q.answer,...distractors(topic,it,dir)]);
  return q;
}
function elSet(f){ return new Set(f.match(/[A-Z][a-z]?/g)||[]); }
function sim(a,b,mode){
  if(mode==='sym') return (a[0]===b[0]?3:0) + (a.length===b.length?.5:0);
  if(mode==='formula'){ const ea=elSet(a), eb=elSet(b); let s=0; ea.forEach(e=>{ if(eb.has(e)) s+=2; }); if(a[0]===b[0]) s+=1; return s-Math.abs(a.length-b.length)*.3; }
  let p=0; while(p<a.length&&p<b.length&&a[p]===b[p]) p++; return Math.min(p,5)-Math.abs(a.length-b.length)*.15;
}
function distractors(topic,it,dir){
  if(HK(topic)) return HK(topic).fout(topic,it,dir);
  const ans = answerOf(it,dir);
  const mode = dir==='n2s'||(topic==='niet'&&dir==='n2f'&&!it.hof) ? 'sym' : dir==='n2f' ? 'formula' : 'name';
  const special = [];
  if(topic==='niet'){
    if(dir==='n2f') special.push(it.hof? it.sym : it.sym+'2');
    if(dir==='n2s' && it.hof) special.push(it.formula);
  }
  const pool = [...new Set(items(topic).filter(o=>o.key!==it.key).map(o=>answerOf(o,dir)))].filter(v=>v!==ans && !special.includes(v));
  const ranked = pool.map(v=>({v,s:sim(ans,v,mode)+Math.random()*1.6})).sort((a,b)=>b.s-a.s).map(o=>o.v);
  return special.concat(shuffle(ranked.slice(0,5))).slice(0,3);
}
function checkAns(q,given){
  if(HK(q.topic)){ const r=HK(q.topic).check(q,given); q.tip=r.ok?r.tip:''; return r.ok; }
  if(q.ansFormula) return norm(given)===q.answer;
  const g=String(given).trim().toLowerCase().replace(/\s+/g,' ');
  return [q.answer,...(ALT_NAMES[q.answer]||[])].some(a=>a.toLowerCase()===g);
}
function explainQ(q){
  const it=q.item;
  if(HK(q.topic)) return HK(q.topic).uitleg(q);
  switch(q.topic){
    case 'elem': return `${h(it.sym)} is het symbool van ${h(it.name)}${it.alt?` (${h(it.alt)})`:''}.`;
    case 'ontl': return `${h(cap(it.name))} heeft de formule ${fmt(it.formula)}: ${countsText(it.formula)}. Fase bij kamertemperatuur: ${PHASE[it.phase]}.`;
    case 'niet': return it.hof
      ? `${h(cap(it.name))} bestaat uit moleculen ${fmt(it.formula)} met twee gelijke atomen. Elementsymbool: ${h(it.sym)}. Stofformule: ${fmt(it.formula)}. Fase: ${PHASE[it.phase]}.`
      : `Het elementsymbool van ${h(it.name)} is ${h(it.sym)}. De stofformule is ook ${h(it.sym)}. Fase: ${PHASE[it.phase]}.`;
    case 'sys': return sysExplain(it);
  }
}
function sysExplain(it){
  const c=Object.entries(parseFormula(it.formula));
  const parts=c.map(([e,n],i)=> i===0 && n===1 ? `1 ${NAME_OF[e]}atoom (mono laat je weg)` : `${n} ${NAME_OF[e]}atom${n>1?'en':''} (${PRE[n]})`);
  return `${fmt(it.formula)}: ${parts.join(' en ')}. Dus ${h(it.name)}.`;
}
function symHint(it,dir){
  if(dir==='s2n'){ return it.alt && it.alt[0].toUpperCase()===it.sym[0] ? `${h(it.sym)} komt van de Latijnse naam ${h(it.alt)}. Hoe heet dit element in het Nederlands?` : `De naam begint met "${h(it.name.slice(0,2))}".`; }
  return it.alt && it.alt[0].toUpperCase()===it.sym[0] ? `Het symbool komt van de Latijnse naam ${h(it.alt)}.` : `Het symbool begint met de letter ${h(it.sym[0])}.`;
}
function hintFor(q,given){
  const it=q.item;
  if(HK(q.topic)) return HK(q.topic).hint(q,given);
  if(q.ansFormula){
    const g=norm(given);
    if(/\((s|l|g|aq)\)/i.test(g)) return 'Laat de faseaanduiding weg. Typ alleen de formule, bijvoorbeeld CO2.';
    if(g.toLowerCase()===q.answer.toLowerCase()) return 'Let op hoofdletters en kleine letters. Elk symbool begint met een hoofdletter. Co is kobalt, CO is koolstofmono-oxide.';
    if(q.topic==='niet'){
      if(q.dir==='n2f' && it.hof && g===it.sym) return `${h(it.sym)} is het elementsymbool. ${h(cap(it.name))} bestaat uit moleculen van twee gelijke atomen.`;
      if(q.dir==='n2f' && !it.hof && g===it.sym+'2') return 'Alleen de zeven HOFBrINCl-stoffen bestaan uit moleculen van twee atomen. Deze stof hoort daar niet bij.';
      if(q.dir==='n2s' && it.hof && g===it.formula) return `${fmt(it.formula)} is de stofformule. Gevraagd wordt het symbool van één atoom.`;
    }
    if(q.topic==='elem'||q.dir==='n2s'||(q.topic==='niet'&&!it.hof)) return symHint(it,'n2s');
    let ge=null; try{ ge=parseFormula(g); }catch(e){}
    const ae=parseFormula(q.answer);
    if(ge){ const a=Object.keys(ae).sort().join(), b=Object.keys(ge).sort().join(); if(a===b) return q.topic==='sys' ? `De atoomsoorten kloppen. Kijk naar de voorvoegsels: ${PREFIX_GUIDE}.` : 'De atoomsoorten kloppen. Tel de aantallen atomen nog eens.'; }
    if(q.topic==='sys') return `Elk deel van de naam hoort bij een element. Voorvoegsels: ${PREFIX_GUIDE}.`;
    const names=Object.keys(ae).map(e=>NAME_OF[e]);
    return `In deze stof zitten de atoomsoorten ${names.length>1? names.slice(0,-1).join(', ')+' en '+names[names.length-1] : names[0]}.`;
  }
  if(q.form==='type' && lev(String(given).trim().toLowerCase(),q.answer)<=2) return 'Bijna goed. Controleer de spelling.';
  if(q.topic==='sys'){ const c=Object.entries(parseFormula(it.formula)); return `In ${fmt(it.formula)} zitten ${c.map(([e,n])=>`${n} ${NAME_OF[e]}atom${n>1?'en':''}`).join(' en ')}. Voorvoegsels: ${PREFIX_GUIDE}. Bij het eerste element laat je mono weg.`; }
  if(q.topic==='elem'||(q.topic==='niet'&&!it.hof)) return symHint(it,'s2n');
  return `De naam begint met "${h(q.answer.slice(0,2))}".`;
}

/* ---------- Rondes ---------- */
function settingsOf(t){
  const T=TOPICS[t], st=Object.assign({mode:'oefen',dir:'mix',form:T.forms[0]}, S.settings[t]||{});
  if(st.dir!=='mix' && !T.dirs.some(d=>d[0]===st.dir)) st.dir='mix';   // bijvoorbeeld de vervallen richting naam → symbool
  return st;
}
// alles: alle items van het onderwerp in één ronde, in willekeurige volgorde (klas 1: alle 39 elementen achter elkaar)
function newRound(topic, keys, alles){
  const st=settingsOf(topic), all=items(topic), T=TOPICS[topic], kies=alles ? ()=>shuffle(all) : HK(topic) ? ()=>ionRondeItems(topic,ionPool(topic)) : ()=>roundItems(topic,all);
  let picks;
  if(keys) picks=keys.map(k=>{ const [ik,dir]=k.split('|'); return {it:all.find(i=>i.key===ik),dir}; });
  else if(st.mode==='zelf'){
    // Zelftest: altijd door elkaar, de helft naar de naam en de helft vanaf de naam (bij 10 vragen 5 en 5)
    const toName=T.dirs.map(d=>d[0]).find(d=>d==='s2n'||d==='f2n'), fromName=T.dirs.map(d=>d[0]).filter(d=>d!==toName);
    const lijst=kies(), dirs=shuffle(lijst.map((_,i)=>i<Math.floor(lijst.length/2)?toName:null)).map(d=>d||pick(fromName));
    picks=lijst.map((it,i)=>({it,dir:dirs[i]}));
  }
  else picks=kies().map(it=>({it,dir: st.dir==='mix'? pick(T.dirs.map(d=>d[0])) : st.dir}));
  const form = st.mode==='zelf' ? 'type' : st.form;
  S.round={topic,mode:st.mode,form,qs:picks.map(p=>buildQ(p.it.src||topic,p.it,p.dir,form)),i:0,phase:'ask',hint:null,counted:false,repeat:!!keys,alles:!!alles};
  go({name:'quiz',topic});
}
function answerRound(given){
  const R=S.round, q=R.qs[R.i];
  if(R.mode==='zelf'){
    q.given=[given]; q.status='saved'; R.i++;
    if(R.i>=R.qs.length) R.phase='zdone';
    transition('next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
    toast('Antwoord opgeslagen'); return;
  }
  const ok=checkAns(q,given); q.given.push(given);
  if(R.phase==='ask'){
    count(ok,q.topic); progItem(q.topic,q.item.key,ok);
    if(ok){ q.status='first'; R.phase='feedback'; }
    else { R.phase='hint'; R.hint=hintFor(q,given); if(R.form==='mc') q.wrong.push(given); }
  } else if(R.phase==='hint'){
    if(ok){ q.status='hint'; hintFix(q.topic); progHint(q.topic,q.item.key); } else { q.status='miss'; if(R.form==='mc') q.wrong.push(given); }
    R.phase='feedback';
  }
  save(); render();
  if(!ok) shakeCard();
}
// "Ik weet het niet": telt als fout en toont meteen het goede antwoord met uitleg (zelftest: leeg antwoord, door naar de volgende)
function idkRound(){
  const R=S.round; if(!R || (R.phase!=='ask' && R.phase!=='hint')) return;
  if(R.mode==='zelf'){ answerRound(''); return; }
  const q=R.qs[R.i];
  if(R.phase==='ask'){ count(false,q.topic); progItem(q.topic,q.item.key,false); }
  q.status='miss'; q.idk=true; R.phase='feedback'; R.hint=null;
  save(); render();
}
function nextQ(){
  const R=S.round; if(!R || R.phase!=='feedback') return;   // dubbel tikken slaat geen vraag over
  R.i++; R.phase='ask'; R.hint=null;
  if(R.i>=R.qs.length){ go({name:'results',topic:R.topic}); return; }
  transition('next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
function revealZelftest(){
  const R=S.round;
  R.qs.forEach(q=>{ q.status = checkAns(q,q.given[0]) ? 'goed' : 'fout'; });
  const first=!R.counted;
  if(!R.counted){ R.qs.forEach(q=>{ count(q.status==='goed',q.topic); progItem(q.topic,q.item.key,q.status==='goed'); }); R.counted=true; }
  go({name:'results',topic:R.topic});
  if(first && R.qs.length>=10 && R.qs.every(q=>q.status==='goed')) setTimeout(()=>{ if(S.screen.name==='results') confetti(); },450);
}

/* ---------- Overzicht oefenstof ---------- */
function vOverview(t){
  const T=TOPICS[t];
  const body = T.bron ? T.bron.map(b=>`<h2 class="section-h">${h(TOPICS[b].title)}</h2>${overviewBody(b)}`).join('') : overviewBody(t);
  return `${backBtn('Instellingen','topic',t)}<h1 class="title-l">Overzicht oefenstof</h1><p class="muted" style="font-weight:700">${h(T.title)}</p>${body}
  ${T.kind==='list'?`<button class="btn wide" data-act="newRound" data-arg="${t}">Start nieuwe ronde</button>`:`<button class="btn wide" data-act="topic" data-arg="${t}">Naar de uitdaging</button>`}`;
}
function overviewBody(t){
  let body='';
  if(t==='elem'){
    body=`<p class="lead">Oefen in beide richtingen: vanaf de naam en vanaf het symbool.</p><div class="etiles">${E1.slice().sort((a,b)=>a[0].localeCompare(b[0])).map(([n,s,a])=>`<div class="et"><b>${s}</b><span>${n}</span>${a?`<em>${a}</em>`:''}</div>`).join('')}</div>`;
  } else if(t==='e118'){
    body=`<p class="lead">Alle 118 elementen op volgorde van atoomnummer.</p><div class="etiles">${PT_SYM.map((s,i)=>`<div class="et"><b>${s}</b><span>${PT_NAME[i]}</span></div>`).join('')}</div>`;
  } else if(t==='ontl'){
    body=`<p class="lead">16 stoffen. De fase geldt bij kamertemperatuur.</p>${table(['Stof','Formule','Typ zo','Fase'],ONTL.map(([n,f,p])=>[h(n),`<span class="f">${fmt(f)}</span>`,h(f),PHASE[p]]),[1])}
    <p class="help">Typ de cijfers gewoon, bijvoorbeeld H2O. Gebruik de hoofdletters precies zoals hierboven.</p>`;
  } else if(t==='niet'){
    body=`<p class="lead">36 stoffen. De fase geldt bij kamertemperatuur.</p>${table(['Stof','Symbool','Fase'],NIET.map(([n,s,f,p])=>[h(n),h(s),PHASE[p]]),[1])}
    <h2 class="section-h">De zeven HOFBrINCl-stoffen</h2>
    <p>In hun elementaire vorm bestaan deze stoffen uit moleculen met twee gelijke atomen. O is het symbool van zuurstof, O₂ is de formule van zuurstofgas. Het molecuul bevat één atoomsoort, dus de stof is niet-ontleedbaar.</p>
    ${table(['Stof','Symbool','Stofformule','Fase'],HOF.map(([n,s,f,p])=>[h(n),h(s),fmt(f),PHASE[p]]),[2])}`;
  } else if(t==='sys'){
    body=`<p class="lead">${cap(PREFIX_GUIDE)}. Bij het eerste element laat je mono weg.</p>
    <p class="note-box">In N₂O₄ zitten twee stikstofatomen en vier zuurstofatomen, dus distikstoftetraoxide. In PF₅ zitten vijf fluoratomen (penta) en in SF₆ zes (hexa).</p>
    ${table(['Systematische naam','Formule','Typ zo'],SYS.map(([n,f])=>[h(n),fmt(f),h(f)]),[1])}`;
  } else if(HK(t)){
    body=HK(t).overzicht(t);
  }
  return body;
}
function table(head,rows,boldCols=[]){ return `<div class="tablebox"><table><thead><tr>${head.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${boldCols.includes(i)?' class="f"':''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }

/* ---------- Quiz ---------- */
function promptBlock(q){
  const it=q.item;
  if(q.topic==='elem' && q.dir==='s2n') return `<div class="ptile">${h(it.sym)}</div>`;
  if(q.promptFormula) return `<div class="big">${fmt(q.prompt)}</div>`;
  return `<div class="big name">${h(q.prompt)}</div>`;
}
function optsBlock(opts,{formula,disabled,wrong=[],right=null,act}){
  const long = !formula && opts.some(o=>o.length>9);
  return `<div class="opts${long?' long':''}">${opts.map((o,i)=>{
    const cls = wrong.includes(o)?' wrong': right===o?' right pop':'';
    return `<button class="opt${formula?'':' name'}${cls}" data-act="${act}" data-arg="${h(o)}" ${disabled||wrong.includes(o)?'disabled':''}><span class="k">${i+1}</span><span class="t">${formula?fmt(o):h(o)}</span></button>`;
  }).join('')}</div>`;
}
function vQuiz(){
  const R=S.round, T=TOPICS[R.topic];
  if(R.phase==='zdone') return `${backBtn('Instellingen','topic',R.topic)}
    <div class="qcard"><h2 class="title-l">Zelftest klaar</h2><p>Al je ${R.qs.length} antwoorden zijn opgeslagen. Bekijk nu wat goed en fout was.</p>
    <button class="btn wide" data-act="reveal" data-autofocus>Bekijk je resultaat</button></div>`;
  const q=R.qs[R.i], fbPhase=R.phase==='feedback';
  const QST={first:'g',goed:'g',hint:'h',miss:'f',fout:'f',saved:'s'};
  const bar=bolletjes(R.qs.map((x,i)=>i===R.i&&!fbPhase?'n':(QST[x.status]||'')),fbPhase?R.i:-1);
  let answer='', fb='';
  if(R.form==='mc'){
    answer=optsBlock(q.opts,{formula:q.ansFormula,disabled:fbPhase,wrong:q.wrong,right:fbPhase?q.answer:null,act:'pick'});
  } else if(!fbPhase){
    const ionF=T.ionen && q.ansFormula;
    answer=`<form class="typein" data-form="type" autocomplete="off"><label class="vh" for="ans">Jouw antwoord</label><input id="ans" name="ans" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${ionF?(T.hk==='zb'?'Formule':'Formule met lading'):T.ionen?(T.hk==='zb'?'Naam van de stof':'Naam van het ion'):q.ansFormula?(q.dir==='n2s'?'Symbool':'Formule'):'Naam'}"${ionF?` data-ionvoorbeeld="${T.hk}"`:''} data-autofocus>${ionF?`<div class="ionhulp"><div class="ionrij"><span class="ionrij-l" id="ir-i">Index</span><div class="ionknop" role="group" aria-labelledby="ir-i">${['₁','₂','₃','₄','₅','₆'].map(c=>`<button type="button" data-act="ionTeken" data-arg="${c}" aria-label="index ${SUB_CIJFER.indexOf(c)}">${c}</button>`).join('')}</div></div>
      <div class="ionrij"><span class="ionrij-l" id="ir-l">Lading</span><div class="ionknop" role="group" aria-labelledby="ir-l">${['¹','²','³','⁴','⁵','⁶','⁺','⁻'].map(c=>`<button type="button" data-act="ionTeken" data-arg="${c}" aria-label="lading ${c==='⁺'?'plus':c==='⁻'?'min':SUP_CIJFER.indexOf(c)}">${c}</button>`).join('')}</div></div><p class="help ionvb" aria-live="polite" data-ionvb data-leeg="Typ de symbolen. Tik de kleine cijfers en de lading met de knoppen, zoals ${HK(R.topic).vbTekst(q.item)}.">Typ de symbolen. Tik de kleine cijfers en de lading met de knoppen, zoals ${HK(R.topic).vbTekst(q.item)}.</p></div>`:''}<button class="btn" type="submit">Controleer</button></form>`
      + (ionF?''
        : T.ionen?`<p class="help">${HK(R.topic).naamHulp(q.item)}</p>`:'');
  }
  if(R.phase==='hint') fb=`<div class="fb hint" role="status"><strong>Nog niet goed</strong><p>${R.hint}</p><p class="yours">Probeer het nog een keer.</p>${leesTerug(R.topic)}</div>`;
  if(fbPhase){
    const ok=q.status!=='miss';
    fb=`<div class="fb ${q.status==='hint'?'hint':ok?'good':'bad'}" role="status"><strong>${ok?TICK:''}${q.status==='first'?'Goed!':q.status==='hint'?'Goed, na een hint':q.idk?'Geen probleem':'Helaas'}</strong>
      ${!ok?`<p>Het juiste antwoord is <b>${q.ansFormula?fmt(q.answer):h(q.answer)}</b>.</p>`:''}
      ${R.form==='type'&&q.given.length?`<p class="yours">Jij typte: ${h(q.given[q.given.length-1])}</p>`:''}
      ${ok&&q.tip?`<p class="iontip">${q.tip}</p>`:''}
      <p>${explainQ(q)}</p>${!ok||q.status==='hint'?leesTerug(R.topic):''}</div>
      <button class="btn wide" data-act="nextQ" data-autofocus>${R.i+1<R.qs.length?'Volgende vraag':'Naar je resultaat'}</button>`;
  }
  return `<div class="qhead">${backBtn('Instellingen','topic',R.topic)}<span class="prog-wrap"><span class="prog" aria-label="Vraag ${R.i+1} van ${R.qs.length}">${R.i+1}/${R.qs.length}</span>${boekLabel(R.topic)}</span></div>
  ${bar}
  <div class="qcard" id="qcard">
    <p class="ask">${h(q.ask)}${R.mode==='zelf'?' <span class="pill">Zelftest</span>':''}</p>
    ${promptBlock(q)}
    ${answer}
    ${fbPhase?'':`<button class="idk" data-act="quizIdk">Ik weet het niet</button>`}
    ${fb}
  </div>`;
}
function vResults(){
  const R=S.round, zelf=R.mode==='zelf';
  const n=st=>R.qs.filter(q=>q.status===st).length;
  const first=zelf?n('goed'):n('first'), missedKeys=R.qs.filter(q=>q.status!=='first'&&q.status!=='goed').map(q=>q.key);
  const stats= zelf
    ? `<div class="stats two"><div class="stat good"><b>${n('goed')}</b><span>Goed</span></div><div class="stat bad"><b>${n('fout')}</b><span>Fout</span></div></div>`
    : `<div class="stats"><div class="stat good"><b>${n('first')}</b><span>in één keer goed</span></div><div class="stat hint"><b>${n('hint')}</b><span>na een hint goed</span></div><div class="stat bad"><b>${n('miss')}</b><span>gemist</span></div></div>`;
  const list=(zelf?R.qs:R.qs.filter(q=>q.status!=='first')).map(q=>{
    const cls=q.status==='goed'||q.status==='first'?'good':q.status==='hint'?'hint':'bad';
    return `<div class="rv ${cls}"><span class="a">${h(q.ask)}</span><span class="q">${q.promptFormula?fmt(q.prompt):h(q.prompt)} → ${q.ansFormula?fmt(q.answer):h(q.answer)}</span>
      ${zelf && q.status==='fout'?`<span class="a">Jouw antwoord: ${h(q.given[0]||'(leeg)')}</span>`:''}
      ${zelf||q.status!=='first'?`<span>${explainQ(q)}</span>`:''}</div>`;
  }).join('');
  return `${backBtn('Instellingen','topic',R.topic)}
  <div class="split res"><div class="split-a">
  <h1 class="title-l">${zelf?'Resultaat zelftest':'Ronde klaar'}</h1>
  <div class="score"><span class="n"><span data-count="${first}">${first}</span>/${R.qs.length}</span><span class="muted">${zelf?'goed':'in één keer goed'}</span></div>
  ${stats}
  <div class="btns">
    ${missedKeys.length?`<button class="btn lime wide" data-act="repeat">Herhaal gemiste vragen (${missedKeys.length})</button>`:''}
    <div class="btns row"><button class="btn wide" data-act="${R.alles?'allRound':'newRound'}" data-arg="${R.topic}">${R.alles?'Nog een keer alles':'Nieuwe ronde'}</button><button class="btn ghost wide" data-act="topic" data-arg="${R.topic}">Instellingen</button></div>
  </div>
  ${zelf && first===R.qs.length && R.qs.length>=10?`<p class="lead">Alle ${R.qs.length} goed. Knap gedaan!</p>`:''}
  </div><div class="split-b">
  ${list?`<h2 class="section-h">${zelf?'Alle antwoorden met uitleg':'Deze vragen gingen de eerste keer fout'}</h2><div class="review">${list}</div>`:'<p class="lead">Alles in één keer goed. Sterk gedaan!</p>'}</div></div>`;
}

