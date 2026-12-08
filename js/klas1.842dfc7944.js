'use strict';
/* Deel "klas1" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/k1-omrekenen.js, src/js/onderdelen/k1-gevaren.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   EENHEDEN OMREKENEN (klas 1, periode 2) — NOVA 1|2 vwo, hoofdstuk 2 + vaardigheid 3 en 4
   =========================================================
   Eigen deel "klas1" (na reacties3): gebruikt de r3-schermen (ronde, stappen, bolletjes, uitleg, ik weet het niet).
   Drie onderwerpen: oml1 (afstanden), omo1 (oppervlaktes), omi1 (inhoudsmaten).
   Zoals in het boek: Stap 1 "met welk getal vermenigvuldig of deel je?", Stap 2 uitrekenen en opschrijven.
   - Lengte:      km hm dam m dm cm mm      elke stap × 10
   - Oppervlakte: km² hm² dam² m² dm² cm² mm²  elke stap × 100  (10 × 10)
   - Inhoud:      m³ dm³ cm³ mm³            elke stap × 1000 (10 × 10 × 10)
                  L dL cL mL                elke stap × 10;  1 L = 1 dm³, 1 mL = 1 cm³ (boek §2.3: 1 m³ = 1000 dm³ = 1000 L)
   Getallen worden als tekst verschoven (geen kommagetallen-afrondfouten): "0,0072" × 1000 = "7,2".
   Staptype omr: antwoord typen met de eenheid erachter, twee pogingen, met een tip die zegt wat er misging. */

/* ---------- Getallen als tekst ---------- */
// "0,50" of "1 200" → "0.5" / "1200". Geeft null bij iets dat geen getal is.
function omGetal(raw){
  let t=String(raw).trim().replace(/[\s  ]/g,'');
  if(!t) return null;
  if(t.includes(',') && t.includes('.')) return null;
  t=t.replace(',','.');
  if(!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  return omNorm(t);
}
function omNorm(t){
  let [i,f='']=String(t).split('.');
  i=i.replace(/^0+(?=\d)/,''); f=f.replace(/0+$/,'');
  if(i==='') i='0';
  return f ? i+'.'+f : i;
}
// Komma k plaatsen naar rechts (k > 0: keer 10^k) of naar links (k < 0: gedeeld door 10^-k)
function omSchuif(t,k){
  let [i,f='']=omNorm(t).split('.');
  let cijfers=i+f, p=i.length+k;
  if(p<0){ cijfers='0'.repeat(-p)+cijfers; p=0; }
  if(p>cijfers.length) cijfers=cijfers+'0'.repeat(p-cijfers.length);
  return omNorm(cijfers.slice(0,p)+'.'+cijfers.slice(p));
}
// Nederlandse schrijfwijze: komma, en een spatie per drie cijfers vanaf 10 000 (zoals het boek: 30 000)
function omToon(t){
  let [i,f]=omNorm(t).split('.');
  if(i.length>4) i=i.replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  return f ? i+','+f : i;
}
function omDecimalen(t){ const f=omNorm(t).split('.')[1]; return f?f.length:0; }
function omCijfersVoor(t){ return omNorm(t).split('.')[0].replace(/^0$/,'').length; }
function omFactor(k){ return omToon('1'+'0'.repeat(Math.abs(k))); }
function omBew(k){ return k===0 ? 'blijft gelijk' : (k>0?'× ':': ')+omFactor(k); }

/* ---------- De trappen ---------- */
const OM_LEN=['km','hm','dam','m','dm','cm','mm'];
const OM_OPP=OM_LEN.map(u=>u+'²');
const OM_KUB=['m³','dm³','cm³','mm³'];
const OM_LIT=['L','dL','cL','mL'];
// Macht van 10 ten opzichte van m, m² of m³
const OM_MACHT={km:3,hm:2,dam:1,m:0,dm:-1,cm:-2,mm:-3, 'km²':6,'hm²':4,'dam²':2,'m²':0,'dm²':-2,'cm²':-4,'mm²':-6,
  'm³':0,'dm³':-3,'cm³':-6,'mm³':-9, L:-3,dL:-4,cL:-5,mL:-6};
const OM_SOORT={oml1:'len',omo1:'opp',omi1:'inh'};
const OM_STAP={len:10,opp:100,inh:1000};
function omK(van,naar){ return OM_MACHT[van]-OM_MACHT[naar]; }
function omIsLiter(u){ return OM_LIT.includes(u); }
function omTrapVan(u){ return OM_LEN.includes(u)?OM_LEN : OM_OPP.includes(u)?OM_OPP : OM_KUB.includes(u)?OM_KUB : OM_LIT; }

/* De trap (HTML, zodat de letters goed leesbaar zijn). Van (oranje) en naar (groen) zijn gemarkeerd.
   Bij inhoud met liters staat de literrij eronder: L onder dm³ en mL onder cm³ (dL en cL ertussen). */
function omTrapSVG(van,naar,metUitleg=true){
  const lit=omIsLiter(van)||omIsLiter(naar), kub=OM_KUB.includes(van)||OM_KUB.includes(naar);
  const blok=(u,kol,rij,trede)=>`<span class="omtr-b${u===van?' van':u===naar?' naar':''}" style="grid-column:${kol};grid-row:${rij};--t:${trede}">${u}</span>`;
  if(lit && kub){
    const boven=['m³','dm³','cm³'].map((u,i)=>blok(u,1+i*3,1,i)).join('');
    const onder=OM_LIT.map((u,i)=>blok(u,4+i,3,i)).join('');
    return `<div class="omtrap omtrap-dubbel" role="img" aria-label="Trap van m³, dm³ en cm³ (elke stap keer 1000), met daaronder L, dL, cL en mL (elke stap keer 10). 1 L = 1 dm³ en 1 mL = 1 cm³.">
      <div class="omtr-grid" style="grid-template-columns:repeat(7,1fr)">${boven}<span class="omtr-is" style="grid-column:4;grid-row:2">=</span><span class="omtr-is" style="grid-column:7;grid-row:2">=</span>${onder}</div>
      ${metUitleg?'<p class="omtr-t">Kubieke maten: elke stap × 1000. Liters: elke stap × 10. 1 L = 1 dm³ en 1 mL = 1 cm³.</p>':''}</div>`;
  }
  const rij=omTrapVan(van), f=omIsLiter(van)?10:OM_STAP[OM_LEN.includes(van)?'len':OM_OPP.includes(van)?'opp':'inh'];
  return `<div class="omtrap" role="img" aria-label="Trap van ${rij.join(', ')}. Elke stap omlaag is keer ${f}.">
    <div class="omtr-grid trap" style="grid-template-columns:repeat(${rij.length},1fr)">${rij.map((u,i)=>blok(u,i+1,1,i)).join('')}</div>
    ${metUitleg?`<p class="omtr-t">Stap omlaag: <b>× ${omToon(String(f))}</b> · stap omhoog: <b>: ${omToon(String(f))}</b></p>`:''}</div>`;
}

/* ---------- Uitleg bij een omrekening ---------- */
function omStappenTxt(van,naar){
  const rij=omTrapVan(van), a=rij.indexOf(van), b=rij.indexOf(naar), n=Math.abs(b-a), f=omIsLiter(van)?10:OM_STAP[OM_LEN.includes(van)?'len':OM_OPP.includes(van)?'opp':'inh'];
  const waarom = f===100 ? ' (want 10 × 10)' : f===1000 && !omIsLiter(van) ? ' (want 10 × 10 × 10)' : '';
  const k=omK(van,naar);
  return `Van ${van} naar ${naar} is ${n} ${n===1?'stap':'stappen'} ${b>a?'omlaag':'omhoog'} op de trap. Elke stap is ${b>a?'×':':'} ${omToon(String(f))}${waarom}${n>1?`, dus samen ${omBew(k)}`:''}.`;
}
function omUitlegPad(van,naar){
  const k=omK(van,naar);
  if(omIsLiter(van)===omIsLiter(naar)) return omStappenTxt(van,naar);
  // Liters en kubieke maten: eerst de gelijke eenheid zoeken
  const L=omIsLiter(van)?van:naar, gelijk=L==='L'?'dm³':'cm³', zin=L==='L'?'1 L = 1 dm³':'1 mL = 1 cm³';
  const kub=omIsLiter(van)?naar:van;
  if(kub===gelijk) return `${zin}: het getal blijft hetzelfde.`;
  const a=omIsLiter(van)?gelijk:van, z=omIsLiter(van)?naar:gelijk, n=Math.abs(OM_KUB.indexOf(z)-OM_KUB.indexOf(a));
  return `${zin}. Van ${a} naar ${z} is ${n===1?'1 stap':n+' stappen'} ${OM_KUB.indexOf(z)>OM_KUB.indexOf(a)?'omlaag':'omhoog'} op de kubieke trap. Je doet dus ${omBew(k)}.`;
}
function omReken(v,van,naar){ const k=omK(van,naar), a=omSchuif(v,k); return k===0 ? `${omToon(v)} ${van} = ${omToon(a)} ${naar}` : `${omToon(v)} ${omBew(k)} = ${omToon(a)} ${naar}`; }

/* ---------- Opgaven maken ---------- */
const OM_RONDE=8;
// Een mooi getal: m (1 tot 999, hoogstens 3 cijfers die niet 0 zijn) × 10^p
function omMooi(pMin,pMax){
  const m=pick([pick([1,2,3,4,5,6,7,8,9]), Math.floor(Math.random()*90)+10, Math.floor(Math.random()*900)+100, Math.floor(Math.random()*90)+10]);
  const p=pMin+Math.floor(Math.random()*(pMax-pMin+1));
  return omSchuif(String(m),p);
}
function omPaar(lijst,minS,maxS){
  const stappen=(a,b)=>{ const r=omTrapVan(a); return Math.abs(r.indexOf(a)-r.indexOf(b)); };
  let a,b,n=0; do{ a=pick(lijst); b=pick(lijst); n++; } while(n<300 && (a===b || stappen(a,b)<minS || stappen(a,b)>maxS));
  return [a,b];
}
// Past de uitkomst? Niet te veel cijfers achter de komma en niet te groot.
function omPast(v,k,maxDec,maxVoor){ const a=omSchuif(v,k); return omDecimalen(a)<=maxDec && omCijfersVoor(a)<=maxVoor && omDecimalen(v)<=maxDec; }

// Bewerkingsstap: met welk getal vermenigvuldig of deel je?
function omBewStap(van,naar,soort){
  const k=omK(van,naar), goed=omBew(k);
  const fout=new Set();
  if(k!==0){
    fout.add(omBew(-k));
    if(soort==='opp'){ fout.add(omBew(k/2)); fout.add(omBew(-k/2)); }
    else if(soort==='inh' && !omIsLiter(van) && !omIsLiter(naar)){ fout.add(omBew(k/3)); fout.add(omBew(2*k/3)); }
    else if(soort==='inh' && (omIsLiter(van)!==omIsLiter(naar))) fout.add('blijft gelijk');
    fout.add(omBew(k+(k>0?1:-1))); if(Math.abs(k)>1) fout.add(omBew(k-(k>0?1:-1)));
  } else { ['× 1000',': 1000','× 10'].forEach(x=>fout.add(x)); }
  fout.delete(goed);
  const opts=[goed,...shuffle([...fout]).slice(0,3)];
  const lbl=Object.fromEntries(opts.map(o=>[o,o==='blijft gelijk'?'Het getal blijft gelijk':o]));
  return {t:'mc',ask:`Van ${van} naar ${naar}: wat doe je met het getal?`,big:'',opts:shuffle(opts),goed,lbl,uitleg:omUitlegPad(van,naar)};
}
// Antwoordstap
function omAntStap(v,van,naar,soort,ask){
  const k=omK(van,naar);
  return {t:'omr',ask:ask||`Reken om. Hoeveel ${naar} is ${omToon(v)} ${van}?`,v,van,naar,soort,k,ans:omSchuif(v,k),
    uitleg:`${omUitlegPad(van,naar)}<br><b>${omReken(v,van,naar)}</b>`};
}
function omSom(v,van,naar){ return `<p class="omr-som${(omToon(v)+van+naar).length>11?' lang':''}"><span class="nw">${omToon(v)} ${van}</span> <span class="omr-is">=</span> <span class="nw"><span class="omr-gat" aria-label="hoeveel">…</span> ${naar}</span></p>`; }
function omOpgave(van,naar,v,soort,metBew,trap){
  const steps=metBew ? [omBewStap(van,naar,soort), omAntStap(v,van,naar,soort,'Schrijf het antwoord op.')] : [omAntStap(v,van,naar,soort)];
  return {soort:'omr', key:van+naar+v, sit:omSom(v,van,naar), trap, steps};
}
// Getal kiezen bij een eenheidspaar en niveau. heel: het gegeven getal is een heel getal.
function omKiesGetal(van,naar,heel,maxDec,maxVoor,maxGeg=1e9){
  const k=omK(van,naar); let v, n=0;
  do{ v = heel ? omMooi(0, k<0?Math.min(4,-k+1):1) : omMooi(-4,2); n++; }
  while(n<300 && (!omPast(v,k,maxDec,maxVoor) || +v>maxGeg || (heel && omDecimalen(v)) || (!heel && !omDecimalen(v) && omDecimalen(omSchuif(v,k))===0 && Math.random()<0.7) || +v===0));
  return v;
}
function omMaakNiveau(t,level){
  const soort=OM_SOORT[t];
  if(level.endsWith('echt')) return omMaakEcht(t);
  if(level==='obegrip') return omMaakBegrip('opp');
  let van,naar,heel=true,metBew=true,trap=false,maxDec=3,maxVoor=7,maxGeg=1e9;
  if(level==='lbuur'){ [van,naar]=omPaar(['m','dm','cm','mm'],1,1); trap=true; maxDec=2; maxGeg=2000; }
  else if(level==='lmeer'){ [van,naar]=omPaar(['km','m','dm','cm','mm'],2,6); maxDec=3; }
  else if(level==='lkomma'){ [van,naar]=omPaar(['km','m','dm','cm','mm'],1,6); heel=false; metBew=false; maxDec=4; }
  else if(level==='obuur'){ if(Math.random()<0.25) return omMaakBegrip('opp'); [van,naar]=omPaar(['m²','dm²','cm²','mm²'],1,1); trap=true; maxDec=2; maxGeg=20000; }
  else if(level==='omeer'){ [van,naar]=omPaar(['km²','m²','dm²','cm²','mm²'],2,3); maxDec=4; maxVoor=8; }
  else if(level==='okomma'){ [van,naar]=omPaar(['km²','m²','dm²','cm²','mm²'],1,3); heel=false; metBew=false; maxDec=4; maxVoor=8; }
  else if(level==='ikub'){ if(Math.random()<0.25) return omMaakBegrip('inh'); [van,naar]=pick([['m³','dm³'],['dm³','m³'],['dm³','cm³'],['cm³','dm³'],['m³','cm³'],['cm³','m³']]); trap=true; maxDec=3; maxVoor=7; if(Math.abs(omK(van,naar))>3) trap=false; }
  else if(level==='iliter'){ [van,naar]=omPaar(OM_LIT,1,3); trap=true; maxDec=3; }
  else if(level==='ikop'){ [van,naar]=pick([['dm³','L'],['L','dm³'],['cm³','mL'],['mL','cm³'],['m³','L'],['L','m³'],['cm³','L'],['L','cm³'],['mL','dm³'],['dm³','mL'],['m³','L'],['cm³','L'],['L','cm³']]); maxDec=3; heel=Math.random()<0.6; }
  const v=omKiesGetal(van,naar,heel,maxDec,maxVoor,maxGeg);
  return omOpgave(van,naar,v,soort,metBew,trap);
}
// Waarom × 100 en × 1000? Met een tekening van een vierkant of kubus.
function omRaster(){ let r=''; for(let i=1;i<10;i++) r+=`<line x1="${20+i*12}" y1="20" x2="${20+i*12}" y2="140"/><line x1="20" y1="${20+i*12}" x2="140" y2="${20+i*12}"/>`;
  return `<svg class="omraster" viewBox="0 0 230 160" role="img" aria-label="Een vierkant van 1 dm bij 1 dm, verdeeld in hokjes van 1 cm bij 1 cm"><rect class="omr-vk" x="20" y="20" width="120" height="120"/><g class="omr-lijn">${r}</g><rect class="omr-hokje" x="20" y="20" width="12" height="12"/><text x="80" y="156" text-anchor="middle">1 dm = 10 cm</text><text x="148" y="84">1 dm</text><text x="148" y="30">← 1 cm²</text></svg>`; }
const OM_BEGRIP={
  opp:[
    {ask:'Hoeveel cm² past er in 1 dm²?',goed:'100',fout:['10','1000','20'],big:omRaster,uitleg:'1 dm = 10 cm. Een vierkant van 1 dm bij 1 dm is 10 cm × 10 cm = 100 cm². Daarom is elke stap op de oppervlaktetrap × 100.'},
    {ask:'Hoeveel dm² past er in 1 m²?',goed:'100',fout:['10','1000','4'],uitleg:'1 m = 10 dm. Een vierkant van 1 m bij 1 m is 10 dm × 10 dm = 100 dm².'},
    {ask:'Hoeveel mm² past er in 1 cm²?',goed:'100',fout:['10','1000','40'],uitleg:'1 cm = 10 mm. Een vierkant van 1 cm bij 1 cm is 10 mm × 10 mm = 100 mm².'},
    {ask:'Waarom is elke stap op de oppervlaktetrap × 100?',goed:'Je rekent de lengte én de breedte om: 10 × 10 = 100',fout:['Omdat er twee nullen in m² staan','Omdat een vierkant vier zijden heeft','Omdat 1 m² = 100 m'],uitleg:'Een oppervlakte is lengte × breedte. Beide worden 10 keer zo groot, dus de oppervlakte 10 × 10 = 100 keer.'}
  ],
  inh:[
    {ask:'Hoeveel cm³ past er in 1 dm³?',goed:'1000',fout:['10','100','30'],uitleg:'1 dm = 10 cm. Een kubus van 1 dm bij 1 dm bij 1 dm is 10 × 10 × 10 = 1000 cm³. Dat is precies 1 liter.'},
    {ask:'Hoeveel dm³ past er in 1 m³?',goed:'1000',fout:['10','100','3'],uitleg:'1 m = 10 dm. Een kubus van 1 m is 10 × 10 × 10 = 1000 dm³. Dat is 1000 L.'},
    {ask:'Hoeveel liter is 1 dm³?',goed:'1',fout:['10','100','1000'],uitleg:'1 dm³ = 1 L: een kubus met ribben van 1 dm.'},
    {ask:'Hoeveel mL is 1 cm³?',goed:'1',fout:['10','100','1000'],uitleg:'1 cm³ = 1 mL: een kubus met ribben van 1 cm.'}
  ]
};
function omMaakBegrip(soort){
  const x=pick(OM_BEGRIP[soort]), lbl=Object.fromEntries([x.goed,...x.fout].map(o=>[o,h(o)]));
  return {soort:'omb', key:x.ask, steps:[{t:'mc',ask:x.ask,big:x.big?x.big():'',opts:shuffle([x.goed,...x.fout]),goed:x.goed,lbl,uitleg:x.uitleg}]};
}

/* ---------- In het echt: omrekenen in een verhaaltje (zonder hulpstap) ----------
   Langere verhaaltjes met ook andere getallen erin, zodat de leerling zelf moet zoeken welk getal nodig is (Devin 8-12).
   v: mogelijke getallen voor {v}. vraag: de vraag onder het verhaal.
   Gecontroleerd: A4 = 21 × 29,7 cm (≈ 624 cm²), marathon 42,195 km, Mount Everest 8849 m, Afsluitdijk 32 km, atletiekbaan 400 m. */
const OM_ECHT={
  oml1:[
    {zin:'Sem slijpt zijn potlood. Voor het slijpen was het potlood {v} lang, daarna nog 15 cm. Het puntje is 2 mm lang.',v:['17,5','18','16,4'],van:'cm',naar:'mm',vraag:'Hoe lang was het potlood vóór het slijpen, in mm?'},
    {zin:'Een A4-blad is 21 cm breed en {v} hoog. Een pak papier bevat 500 vellen en is 5 cm dik.',v:['29,7'],van:'cm',naar:'mm',vraag:'Hoe hoog is een A4-blad in mm?'},
    {zin:'Lotte fietst elke ochtend {v} naar school. Daar doet ze 15 minuten over. Haar fiets heeft wielen van 28 inch.',v:['2,5','4,8','7','12,3'],van:'km',naar:'m',vraag:'Hoeveel meter fietst Lotte naar school?'},
    {zin:'De Mount Everest is {v} hoog. Klimmers beginnen in een basiskamp op 5364 m hoogte en doen er ongeveer 60 dagen over.',v:['8849'],van:'m',naar:'km',vraag:'Hoe hoog is de Mount Everest in km?'},
    {zin:'In de tuin loopt een mier van {v} lang. Hij sjouwt een blaadje dat 2 cm breed is, over een tegel van 30 cm.',v:['4','6','3,5'],van:'mm',naar:'cm',vraag:'Hoe lang is de mier in cm?'},
    {zin:'Een marathon is {v} lang. De snelste lopers doen er iets meer dan 2 uur over. Elke 5 km staat er een drankpost.',v:['42,195'],van:'km',naar:'m',vraag:'Hoeveel meter is een marathon?'},
    {zin:'De deur van het lokaal is {v} hoog en 90 cm breed. Het lokaal zelf is 3 m hoog.',v:['2,1','2,15','2,3'],van:'m',naar:'cm',vraag:'Hoe hoog is de deur in cm?'},
    {zin:'Een voetbalveld is {v} lang en 68 m breed. Het doel is 7,32 m breed.',v:['105','100','110'],van:'m',naar:'km',vraag:'Hoe lang is het voetbalveld in km?'},
    {zin:'Op je bureau ligt een liniaal van {v}. Je meet een gum van 5 cm en een paperclip van 32 mm.',v:['30','15','20'],van:'cm',naar:'m',vraag:'Hoe lang is de liniaal in m?'},
    {zin:'De Afsluitdijk is {v} lang en ongeveer 90 m breed. Hij werd in 1932 gesloten.',v:['32'],van:'km',naar:'m',vraag:'Hoe lang is de Afsluitdijk in m?'},
    {zin:'Een doosje bevat 100 paperclips. Eén paperclip is {v} lang en de draad is 1 mm dik.',v:['3,2','2,8','5'],van:'cm',naar:'mm',vraag:'Hoe lang is één paperclip in mm?'},
    {zin:'De tafel in de klas is {v} hoog. Het tafelblad is 120 cm lang en 2 cm dik.',v:['75','72','80'],van:'cm',naar:'dm',vraag:'Hoe hoog is de tafel in dm?'},
    {zin:'Onder de microscoop bekijk je een haar. De haar is ongeveer {v} dik en 25 cm lang.',v:['0,08','0,07','0,1'],van:'mm',naar:'cm',vraag:'Hoe dik is de haar in cm?'},
    {zin:'Een rondje op de atletiekbaan is {v}. De baan heeft 8 lanen van 1,22 m breed.',v:['400'],van:'m',naar:'km',vraag:'Hoe lang is één rondje in km?'},
    {zin:'Een smartphone is 15 cm lang, 7 cm breed en {v} dik.',v:['8','7,5','9'],van:'mm',naar:'cm',vraag:'Hoe dik is de smartphone in cm?'}
  ],
  omo1:[
    {zin:'Een A4-blad is 21 cm breed en 29,7 cm hoog. De oppervlakte is ongeveer {v}. Een pak bevat 500 vellen.',v:['624'],van:'cm²',naar:'dm²',vraag:'Hoe groot is de oppervlakte van een A4-blad in dm²?'},
    {zin:'De slaapkamer van Noor is 4 m lang en heeft een oppervlakte van {v}. Het raam is 1,5 m breed.',v:['12','9,5','14'],van:'m²',naar:'dm²',vraag:'Hoe groot is de slaapkamer in dm²?'},
    {zin:'Een postzegel kost 1,21 euro en heeft een oppervlakte van {v}. Hij is 3 cm hoog.',v:['6','5,5','8'],van:'cm²',naar:'mm²',vraag:'Hoe groot is de postzegel in mm²?'},
    {zin:'Het scherm van een tablet heeft een oppervlakte van {v}. De tablet weegt 480 g en is 7 mm dik.',v:['4,5','3,8','5'],van:'dm²',naar:'cm²',vraag:'Hoe groot is het scherm in cm²?'},
    {zin:'Een stoeptegel is 30 cm lang en heeft een oppervlakte van {v}. Hij is 4,5 cm dik.',v:['9','16','25'],van:'dm²',naar:'m²',vraag:'Hoe groot is één stoeptegel in m²?'},
    {zin:'Het schoolplein heeft een oppervlakte van {v}. Er staan 12 bankjes en het hek is 180 m lang.',v:['1800','2500','1200'],van:'m²',naar:'dm²',vraag:'Hoe groot is het schoolplein in dm²?'},
    {zin:'Je nagel is ongeveer 1 cm breed en heeft een oppervlakte van ongeveer {v}. Een nagel groeit 3 mm per maand.',v:['1,2','1','0,8'],van:'cm²',naar:'mm²',vraag:'Hoe groot is je nagel in mm²?'},
    {zin:'Een tafelblad heeft een oppervlakte van {v}. De tafel heeft 4 poten van 72 cm.',v:['1,5','2','1,2'],van:'m²',naar:'cm²',vraag:'Hoe groot is het tafelblad in cm²?'},
    {zin:'Een bankpasje is 8,6 cm lang en 0,8 mm dik. De oppervlakte is ongeveer {v}.',v:['46'],van:'cm²',naar:'dm²',vraag:'Hoe groot is het bankpasje in dm²?'},
    {zin:'Het klaslokaal heeft een oppervlakte van {v} en is 3 m hoog. Er zitten 28 leerlingen in.',v:['56','60','64'],van:'m²',naar:'dm²',vraag:'Hoe groot is het lokaal in dm²?'},
    {zin:'Een gemeente heeft 25 000 inwoners en een oppervlakte van {v}. Er lopen 40 km fietspaden doorheen.',v:['25','40','18,5'],van:'km²',naar:'m²',vraag:'Hoe groot is de gemeente in m²?'},
    {zin:'Een vel met 24 stickers heeft een oppervlakte van {v}. Eén sticker is 4 cm breed.',v:['300','250','420'],van:'cm²',naar:'m²',vraag:'Hoe groot is het vel stickers in m²?'}
  ],
  omi1:[
    {zin:'Een pak melk kost 1,15 euro. Er zit {v} melk in, en het pak is 20 cm hoog.',v:['1','1,5','0,5'],van:'L',naar:'mL',vraag:'Hoeveel mL melk zit er in het pak?'},
    {zin:'Een blikje frisdrank is 11,5 cm hoog. Er zit {v} in, met 35 g suiker.',v:['330','250','150'],van:'mL',naar:'L',vraag:'Hoeveel liter frisdrank zit er in het blikje?'},
    {zin:'Voor een recept heb je 200 g bloem, 2 eieren en een theelepel olie nodig. Een theelepel is {v}.',v:['5'],van:'mL',naar:'cm³',vraag:'Hoeveel cm³ is een theelepel?'},
    {zin:'Een emmer is 30 cm hoog. Je vult hem met {v} water van 15 °C.',v:['10','8','12'],van:'L',naar:'cm³',vraag:'Hoeveel cm³ water zit er in de emmer?'},
    {zin:'Een badkuip is 1,7 m lang. Er zit {v} water in van 38 °C.',v:['150','120','180'],van:'L',naar:'m³',vraag:'Hoeveel m³ water zit er in de badkuip?'},
    {zin:'Een zwembad is 25 m lang en 2 m diep. Het bevat {v} water.',v:['375','450','600'],van:'m³',naar:'L',vraag:'Hoeveel liter water zit er in het zwembad?'},
    {zin:'Een fles water kost 89 cent. Er zit {v} in en de fles is 30 cm hoog.',v:['1,5','0,75','2'],van:'L',naar:'cL',vraag:'Hoeveel cL water zit er in de fles?'},
    {zin:'Je schenkt een glas van 9 cm hoog vol. Er gaat {v} limonade in.',v:['25','20','33'],van:'cL',naar:'mL',vraag:'Hoeveel mL limonade zit er in het glas?'},
    {zin:'In het aquarium zwemmen 12 vissen. Het aquarium is 60 cm lang en heeft een volume van {v}.',v:['0,12','0,2','0,06'],van:'m³',naar:'L',vraag:'Hoeveel liter is het aquarium?'},
    {zin:'Een dobbelsteen weegt 8 g. Hij heeft ribben van 1,5 cm en een volume van {v}.',v:['3,4','4','2,7'],van:'cm³',naar:'mL',vraag:'Hoeveel mL is het volume van de dobbelsteen?'},
    {zin:'In een maatcilinder van 100 mL zit {v} water. Je laat er een steentje van 12 g in zakken.',v:['50','75','36'],van:'mL',naar:'L',vraag:'Hoeveel liter water zat er eerst in de maatcilinder?'},
    {zin:'Een melkpak is 7 cm breed en 20 cm hoog. Het heeft een volume van {v}.',v:['1'],van:'dm³',naar:'cm³',vraag:'Hoeveel cm³ is het melkpak?'},
    {zin:'Een vrachtwagen van 18 ton rijdt 120 km. Hij vervoert {v} zand.',v:['12','15','9,5'],van:'m³',naar:'dm³',vraag:'Hoeveel dm³ zand vervoert de vrachtwagen?'},
    {zin:'Een flesje hoestdrank kost 6 euro. Er zit {v} in, en je neemt 3 keer per dag 5 mL.',v:['100','150','60'],van:'mL',naar:'dL',vraag:'Hoeveel dL hoestdrank zit er in het flesje?'},
    {zin:'De auto rijdt 1 op 18. In de tank zit {v} benzine, en een liter kost ongeveer 2 euro.',v:['45','50','60'],van:'dm³',naar:'L',vraag:'Hoeveel liter benzine zit er in de tank?'}
  ]
};
function omMaakEcht(t){
  const x=pick(OM_ECHT[t]), vRaw=pick(x.v), v=omGetal(vRaw), soort=OM_SOORT[t];
  const zin=x.zin.replace('{v}',`<span class="nw">${omToon(v)} ${x.van}</span>`);
  const st=omAntStap(v,x.van,x.naar,soort,x.vraag); st.echt=true;
  return {soort:'omr', key:x.zin+vRaw, sit:`<p class="zsit">${zin}</p>`, trap:false, steps:[st]};
}

/* ---------- Staptype omr: antwoord typen ---------- */
function omCheck(f){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='omr') return;
  const inp=f.querySelector('input'), raw=inp?inp.value:'';
  s.draft=raw;
  const t=String(raw).replace(/[\s ]/g,'');
  // Een punt als scheiding van duizendtallen (30.000)? Niet goed of fout rekenen, maar uitleggen.
  if(/^\d{1,3}(\.\d{3})+$/.test(t) && omGetal(t.replace(/\./g,''))===s.ans && omGetal(t)!==s.ans){
    s.msg='Gebruik geen punt in een groot getal. Schrijf 30000 of 30 000. Een komma gebruik je alleen voor een kommagetal.'; s.vorm=true; save(); render({still:true}); return; }
  const n=omGetal(raw);
  if(n===null){ s.msg='Typ alleen een getal, bijvoorbeeld 350 of 0,35. De eenheid staat er al achter.'; s.vorm=true; save(); render({still:true}); return; }
  const ok=n===s.ans;
  r3Tel(s,ok);
  if(ok){ s.gekozen=n; if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true; s.vorm=false;
  if(s.tries>=2){ s.gekozen=n; return r3KlaarStap(false); }
  s.msg=omTip(s,n); save(); render({still:true}); shakeCard();
}
// Wat ging er mis? Zoek met hoeveel plaatsen de leerling de komma verschoof.
function omTip(s,n){
  let j=null; for(let i=-14;i<=14;i++) if(omSchuif(s.v,i)===n){ j=i; break; }
  const k=s.k, lit=omIsLiter(s.van)||omIsLiter(s.naar);
  if(j===null && s.echt) return `Dat klopt niet. Kijk goed welk getal je nodig hebt: in het verhaal staan ook andere getallen. Je hebt de ${s.van} nodig.`;
  if(j===null) return 'Dat klopt niet. Kijk of je de goede cijfers hebt: bij omrekenen blijven de cijfers hetzelfde, alleen de komma verschuift (of er komen nullen bij).';
  if(k===0) return `${s.van==='L'||s.naar==='L'?'1 L = 1 dm³':'1 mL = 1 cm³'}. Het getal blijft dus hetzelfde.`;
  if(j===0) return 'Je hebt het getal niet veranderd. Kijk op de trap hoeveel stappen het is.';
  if(j===-k) return `Je rekende de verkeerde kant op. Van ${s.van} naar ${s.naar} ${k>0?'wordt de eenheid kleiner, dus het getal groter: vermenigvuldigen':'wordt de eenheid groter, dus het getal kleiner: delen'}.`;
  if(Math.sign(j)!==Math.sign(k)) return `Let op de richting. Van ${s.van} naar ${s.naar} ${k>0?'vermenigvuldig':'deel'} je.`;
  if(s.soort==='opp' && j===k/2) return 'Bij oppervlakte is elke stap op de trap × 100, niet × 10. Een vierkant van 1 dm bij 1 dm is 10 cm × 10 cm = 100 cm².';
  if(s.soort==='inh' && !lit && (j===k/3 || j===2*k/3)) return 'Bij kubieke maten is elke stap op de trap × 1000. Een kubus van 1 dm is 10 × 10 × 10 = 1000 cm³.';
  if(lit && !(omIsLiter(s.van)&&omIsLiter(s.naar))) return 'Gebruik 1 L = 1 dm³ en 1 mL = 1 cm³. Tel daarna de stappen op de trap.';
  return `De goede richting, maar ${Math.abs(j)>Math.abs(k)?'te veel':'te weinig'} stappen. Tel de stappen op de trap nog eens: elke stap is × ${omToon(String(lit&&omIsLiter(s.van)&&omIsLiter(s.naar)?10:OM_STAP[s.soort]))}.`;
}
function vOmStap(q,s){
  const fb=s.fase==='fb';
  if(fb){
    const jij=s.gekozen!=null?`<p class="omr-jij">Jij typte: <b>${omToon(s.gekozen)} ${s.naar}</b>${s.ok?' '+TICK:''}</p>`:'';
    return jij+(s.ok?'':`<p class="zjuist-l">Het goede antwoord:</p><div class="zline goed omr-ant">${omToon(s.ans)} ${s.naar}</div>`);
  }
  return `<form class="typein calcin omrin" data-form="omr" autocomplete="off"><label class="vh" for="cans">Jouw antwoord in ${s.naar}</label><span class="unitwrap"><input id="cans" name="ans" inputmode="decimal" enterkeyhint="done" autocorrect="off" spellcheck="false" placeholder="Antwoord" value="${s.draft!=null?h(s.draft):''}" data-autofocus><span class="unit" aria-hidden="true">${s.naar}</span></span><button class="btn" type="submit">Controleer</button></form>
    ${s.msg?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`:''}
    <div class="omr-rm">${vRekenmachine()}</div>`;
}
// Boven de stap: de trap (bij de eerste niveaus altijd, en bij de uitleg na het antwoord)
function vOmVoor(q,s){
  const st=q.steps[q.steps.length-1];
  if(!q.trap && s.fase!=='fb') return '';
  return `<div class="omr-trap">${omTrapSVG(st.van,st.naar)}</div>`;
}

/* ---------- Hulp op het keuzescherm ---------- */
function omHelp(t){
  const kop='<div class="panel calc-help"><h2 class="section-h">Zo reken je om</h2>';
  if(t==='oml1') return `${kop}<div class="omr-trap">${omTrapSVG('m','cm')}</div>
    <p class="help">Op de trap staan de lengtematen. Ga je een stap <b>omlaag</b> (naar een kleinere eenheid), dan doe je <b>× 10</b>. Een stap <b>omhoog</b>: <b>: 10</b>.</p>
    <p class="help">Voorbeeld: van m naar cm is 2 stappen omlaag: × 10 × 10 = × 100. Dus 3,5 m = 3,5 × 100 = 350 cm.</p>
    <div class="units"><span>1&nbsp;km = 1000&nbsp;m</span><span>1&nbsp;m = 10&nbsp;dm = 100&nbsp;cm = 1000&nbsp;mm</span><span>1&nbsp;cm = 10&nbsp;mm</span></div></div>`;
  if(t==='omo1') return `${kop}<div class="omr-trap">${omTrapSVG('m²','dm²')}</div>
    <p class="help">Bij oppervlakte is elke stap op de trap <b>× 100</b>. Dat komt doordat je de lengte én de breedte omrekent: 1&nbsp;dm² = 10&nbsp;cm × 10&nbsp;cm = 100&nbsp;cm².</p>
    <p class="help">Voorbeeld: van m² naar cm² is 2 stappen omlaag: × 100 × 100 = × 10&nbsp;000. Dus 2,5 m² = 25&nbsp;000 cm².</p>
    <div style="text-align:center">${omRaster()}</div></div>`;
  return `${kop}<div class="omr-trap">${omTrapSVG('dm³','L')}</div>
    <p class="help">Bij kubieke maten is elke stap op de trap <b>× 1000</b> (10 × 10 × 10). Bij liters is elke stap × 10.</p>
    <div class="units"><span>1&nbsp;m³ = 1000&nbsp;dm³ = 1000&nbsp;L</span><span>1&nbsp;dm³ = 1&nbsp;L = 1000&nbsp;cm³</span><span>1&nbsp;cm³ = 1&nbsp;mL</span></div>
    <p class="help">Voorbeeld uit het boek: 0,125 L = 0,125 × 1000 = 125 mL.</p></div>`;
}

/* ---------- Registreren ---------- */
R3X.stap.omr=vOmStap;
R3X.form.omr=f=>omCheck(f);
R3X.weetniet.omr=s=>{ s.gekozen=null; };
R3X.voor.omr=vOmVoor;
['oml1','omo1','omi1'].forEach(t=>{ R3X.help[t]=()=>omHelp(t); });
const OM_NIVEAUS={lbuur:'cm',lmeer:'km',lkomma:'0,5',lecht:'m',obuur:'m²',omeer:'km²',okomma:'0,5',oecht:'m²',ikub:'dm³',iliter:'L',ikop:'mL',iecht:'L'};
for(const [id,tegel] of Object.entries(OM_NIVEAUS)){ R3X.tegel[id]=tegel; R3X.ronde[id]=OM_RONDE; }
for(const t of ['oml1','omo1','omi1']) for(const [id] of TOPICS[t].levels) R3X.maak[id]=()=>omMaakNiveau(t,id);
/* ---------- Gevarensymbolen (klas 1, periode 2) — NOVA 1|2 vwo §2.1, figuur 3 ----------
   De zes symbolen uit het boek, met de betekenis en uitleg zoals in het boek. EXTRA: de drie andere GHS-symbolen.
   Eigen tekeningen van de officiële GHS-pictogrammen (rode ruit, wit vlak, zwart pictogram), geen plaatjes van buiten.
   Niveaus: symbool → betekenis, betekenis → symbool, uitleg en voorbeelden (beide kanten op), extra: alle negen. */
const GEV_RUIT='<polygon points="50,6 94,50 50,94 6,50" fill="#fff" stroke="#E0001B" stroke-width="7" stroke-linejoin="round"/>';
const GEV_TEKEN={
  corrosief:`<g fill="#000"><g transform="rotate(-38 35 33)"><rect x="31" y="22" width="8" height="20" rx="1.5" fill="#fff" stroke="#000" stroke-width="2.4"/><rect x="31" y="36" width="8" height="6" rx="1.5"/></g>
    <g transform="rotate(38 65 33)"><rect x="61" y="22" width="8" height="20" rx="1.5" fill="#fff" stroke="#000" stroke-width="2.4"/><rect x="61" y="36" width="8" height="6" rx="1.5"/></g>
    <path d="M42 45 q-1.6 3 0 4.4 q1.6-1.4 0-4.4z M40 51 q-1.4 2.6 0 3.8 q1.4-1.2 0-3.8z M58 45 q-1.6 3 0 4.4 q1.6-1.4 0-4.4z M60 51 q-1.4 2.6 0 3.8 q1.4-1.2 0-3.8z"/>
    <path d="M27 59 h17 v8 h-17z M33 59 l2 3 l2-3z" /><path d="M35 59 l2 3.5 l2.5-3.5z" fill="#fff"/>
    <path d="M55 67 v-6 c0-1.4 1-2.2 2.2-2.2 h5 l1.4-2.6 c.6-1 2-.8 2.2.3 l-.6 2.3 h4.6 c1.2 0 1.2 1.7 0 1.7 h-3 h3.6 c1.2 0 1.2 1.7 0 1.7 h-3.6 h3.2 c1.2 0 1.2 1.7 0 1.7 h-3.2 h2.4 c1.1 0 1.1 1.6 0 1.6 z"/>
    <path d="M61 59 l1.8 2.6 l1.8-2.6z" fill="#fff"/><rect x="26" y="69" width="48" height="2.4"/></g>`,
  explosief:`<g fill="#000"><polygon points="47,44 50,51 57,47 54,54 62,56 54,59 58,66 50,62 46,69 44,61 36,63 40,57 33,52 41,51 38,44 45,48"/>
    <circle cx="47" cy="56" r="4.5" fill="#fff"/>
    <path d="M52 30 l4-2 1 4 -4 1z M62 36 l3 1 -1 3 -3-1z M36 33 l3-1 1 3 -3 1z M30 44 l3 0 0 3 -3 0z M66 46 l3-1 1 3 -3 1z M45 26 l2.5 0 0 2.5 -2.5 0z"/>
    <path d="M47 41 l-1-6 M53 42 l3-5 M41 45 l-4-4 M58 49 l5-2 M40 70 l-3 2 M56 69 l3 2" stroke="#000" stroke-width="2" stroke-linecap="round"/></g>`,
  ontvlambaar:`<g fill="#000"><path d="M50 22 C52 32 61 36 62 48 C63 57 58 64 50 66 C42 64 37 57 38 48 C39 42 43 39 44 33 C47 37 47 41 48 44 C51 39 52 31 50 22Z"/>
    <path fill="#fff" d="M50 47 C53 52 55 55 54.5 58.5 C54 62 52 63.5 50 63.5 C48 63.5 45.5 62 45.5 58.5 C45.5 55 48 52.5 50 47Z"/><rect x="33" y="69" width="34" height="4"/></g>`,
  oxiderend:`<g fill="#000"><path d="M50 21 C52 29 59 32 60 42 C60.5 47 58.5 50 56 52 L44 52 C41.5 50 39.5 47 40 42 C41 37 44 35 45 30 C47 33 47 36 48 39 C51 35 52 28 50 21Z"/>
    <circle cx="50" cy="58" r="9.5" fill="#fff" stroke="#000" stroke-width="5"/><rect x="33" y="72" width="34" height="4"/></g>`,
  giftig:`<g><path d="M33 52 L67 72 M67 52 L33 72" stroke="#000" stroke-width="5.5" stroke-linecap="round"/>
    <g fill="#000"><circle cx="31" cy="50" r="3.4"/><circle cx="34" cy="48" r="3.4"/><circle cx="69" cy="50" r="3.4"/><circle cx="66" cy="48" r="3.4"/><circle cx="31" cy="74" r="3.4"/><circle cx="34" cy="76" r="3.4"/><circle cx="69" cy="74" r="3.4"/><circle cx="66" cy="76" r="3.4"/>
    <circle cx="50" cy="40" r="12.5"/><rect x="43" y="47" width="14" height="12" rx="3"/></g>
    <g fill="#fff"><circle cx="45" cy="40" r="3.6"/><circle cx="55" cy="40" r="3.6"/><path d="M50 45 l-2 4 h4z"/><rect x="45.6" y="54" width="1.6" height="5"/><rect x="49.2" y="54" width="1.6" height="5"/><rect x="52.8" y="54" width="1.6" height="5"/></g></g>`,
  schadelijk:`<g fill="#000"><path d="M45.5 26 h9 l-2.2 32 h-4.6z"/><circle cx="50" cy="67" r="4.8"/></g>`,
  gas:`<g fill="#000"><g transform="rotate(-12 50 57)"><rect x="27" y="49" width="38" height="16" rx="8"/><rect x="65" y="53" width="5" height="8"/><rect x="70" y="50" width="4" height="14" rx="1"/></g></g>`,
  gezondheid:`<g fill="#000"><circle cx="50" cy="31" r="7.5"/><path d="M33 73 C33 53 40 42 50 42 C60 42 67 53 67 73 Z"/>
    <polygon fill="#fff" points="50,48 52,54 58,52 54.5,57 59,61 53,61 52,67 49,62 44.5,66 45.5,60 40,58 45.5,55.5 43,50 48.5,53"/></g>`,
  milieu:`<g fill="#000"><rect x="25" y="67" width="50" height="2.4"/>
    <path d="M37 67 V40 M37 50 L30 43 M37 46 L44 38 M37 56 L43 51 M30 43 L28 39 M44 38 L46 35" stroke="#000" stroke-width="2.8" stroke-linecap="round" fill="none"/>
    <path d="M47 61 C51 56 61 56 66 61 C61 66 51 66 47 61Z"/><path d="M66 61 L73 56 L72 66Z"/><path d="M51 59 l3 3 M54 59 l-3 3" stroke="#fff" stroke-width="1.4"/></g>`
};
const GEV={
  corrosief:{naam:'corrosief',uitleg:'kan materialen, ogen en huid ernstig aantasten',tip:'Je ziet twee buisjes waaruit vloeistof druppelt op een stuk materiaal en op een hand. Die worden aangetast.'},
  explosief:{naam:'explosief',uitleg:'kan door een vonk of schok ontploffen',tip:'Je ziet een bom die ontploft: er vliegen stukjes in het rond.'},
  ontvlambaar:{naam:'ontvlambaar',uitleg:'kan heel gemakkelijk in brand vliegen',tip:'Je ziet alleen een vlam.'},
  oxiderend:{naam:'oxiderend',uitleg:'kan brandbare stoffen heviger laten branden',tip:'Je ziet een vlam boven een rondje. Let op het verschil met ontvlambaar: daar staat alleen een vlam.'},
  giftig:{naam:'giftig',uitleg:'kan je ernstig ziek maken of zelfs dodelijk zijn',tip:'Je ziet een doodshoofd met gekruiste botten.'},
  schadelijk:{naam:'schadelijk, irriterend',uitleg:'is schadelijk, kan ogen en huid irriteren',tip:'Je ziet een uitroepteken: pas op, maar minder ernstig dan het doodshoofd.'},
  gas:{naam:'gassen onder druk',uitleg:'bevat gas onder druk en kan ontploffen als het warm wordt',tip:'Je ziet een gasfles.',extra:true},
  gezondheid:{naam:'ernstig gevaar voor de gezondheid',uitleg:'kan op lange termijn ernstige schade geven, bijvoorbeeld aan je longen of kanker',tip:'Je ziet een persoon met een ster op de borst: schade binnen in je lichaam.',extra:true},
  milieu:{naam:'gevaarlijk voor het milieu',uitleg:'is giftig voor planten en dieren, vooral in het water',tip:'Je ziet een dode boom en een dode vis.',extra:true}
};
const GEV_BOEK=['corrosief','explosief','ontvlambaar','oxiderend','giftig','schadelijk'];
const GEV_ALLE=Object.keys(GEV);
// Voorbeelden en situaties (gecontroleerd: boek §2.1 noemt natriumhydroxide als corrosief, spiritus en alcohol als brandbaar)
const GEV_SIT=[
  ['corrosief','Gootsteenontstopper met natriumhydroxide veroorzaakt ernstige brandwonden op je huid.'],
  ['corrosief','Deze vloeistof vreet een gat in metaal en is gevaarlijk voor je ogen.'],
  ['explosief','Vuurwerk kan door een vonk of een klap ontploffen.'],
  ['explosief','Deze stof kan ontploffen als je ertegen stoot.'],
  ['ontvlambaar','Wasbenzine en spiritus vliegen heel snel in brand.'],
  ['ontvlambaar','Je mag deze stof niet in de buurt van een brander zetten, want hij vat meteen vlam.'],
  ['oxiderend','Deze stof geeft zuurstof af. Een vuurtje gaat daardoor veel feller branden.'],
  ['oxiderend','Houd deze stof weg van papier en hout: die gaan er heviger door branden.'],
  ['giftig','Als je een klein beetje van deze stof inslikt, kan dat al dodelijk zijn.'],
  ['giftig','Deze stof kan je ernstig ziek maken als je hem inademt of inslikt.'],
  ['schadelijk','Deze stof kan je ogen en je huid irriteren.'],
  ['schadelijk','Deze stof is schadelijk als je hem inslikt, maar niet dodelijk.']
];
const GEV_SIT_EXTRA=[
  ['gas','In deze fles zit gas onder hoge druk. Als hij warm wordt, kan hij ontploffen.'],
  ['gezondheid','Wie deze stof vaak inademt, kan na jaren longschade of kanker krijgen.'],
  ['milieu','Deze stof mag niet in de gootsteen: hij is giftig voor vissen en waterplanten.']
];
function gevSVG(k,cls='gsym',label){ return `<svg class="${cls}" viewBox="0 0 100 100" role="img" aria-label="${label||'Gevarensymbool'}">${GEV_RUIT}${GEV_TEKEN[k]}</svg>`; }
function gevNaam(k){ return GEV[k].naam; }
function gevFout(k,lijst,n=3){ return shuffle(lijst.filter(x=>x!==k)).slice(0,n); }
function gevUitleg(k){ const g=GEV[k]; return `Dit symbool betekent <b>${h(g.naam)}</b>: het ${h(g.uitleg)}. ${h(g.tip)}`; }
// Opties met een tekening: de sleutels zijn de namen van de symbolen; de knop toont alleen de tekening
function gevSymOpties(k,lijst){ const opts=[k,...gevFout(k,lijst)]; return {opts:shuffle(opts), lbl:Object.fromEntries(opts.map((o,i)=>[o,gevSVG(o,'gsym gsym-opt',`Symbool ${String.fromCharCode(65+i)}`)]))}; }
function gevNaamOpties(k,lijst){ const opts=[k,...gevFout(k,lijst)]; return {opts:shuffle(opts), lbl:Object.fromEntries(opts.map(o=>[o,h(cap(GEV[o].naam))]))}; }
function gevS2B(k,lijst){ const O=gevNaamOpties(k,lijst); return {t:'mc',ask:'Wat betekent dit gevarensymbool?',big:`<div class="gsym-groot">${gevSVG(k,'gsym gsym-big','Het gevarensymbool')}</div>`,opts:O.opts,lbl:O.lbl,goed:k,uitleg:gevUitleg(k)}; }
function gevB2S(k,lijst,metUitleg){ const O=gevSymOpties(k,lijst), g=GEV[k];
  return {t:'mc',ask:'Welk gevarensymbool hoort hierbij?',big:`<p class="gsym-wat"><b>${h(cap(g.naam))}</b>${metUitleg?`<span>${h(g.uitleg)}</span>`:''}</p>`,opts:O.opts,lbl:O.lbl,goed:k,uitleg:gevUitleg(k),symOpts:true}; }
function gevMaak(level){
  if(level==='gs2b'){ const k=pick(GEV_BOEK); return {soort:'gev',key:'s'+k,steps:[gevS2B(k,GEV_BOEK)]}; }
  if(level==='gb2s'){ const k=pick(GEV_BOEK); return {soort:'gev',key:'b'+k,steps:[gevB2S(k,GEV_BOEK,false)]}; }
  if(level==='guit'){
    if(Math.random()<0.3){ const k=pick(GEV_BOEK), O=gevNaamOpties(k,GEV_BOEK);
      return {soort:'gev',key:'u'+k,steps:[{t:'mc',ask:'Welke betekenis hoort bij deze uitleg?',big:`<p class="gsym-wat"><span>Deze stof ${h(GEV[k].uitleg)}.</span></p>`,opts:O.opts,lbl:O.lbl,goed:k,uitleg:gevUitleg(k)}]}; }
    const [k,zin]=pick(GEV_SIT), O=gevSymOpties(k,GEV_BOEK);
    return {soort:'gev',key:zin,steps:[{t:'mc',ask:'Welk gevarensymbool hoort op de verpakking?',big:`<p class="gsym-wat"><span>${h(zin)}</span></p>`,opts:O.opts,lbl:O.lbl,goed:k,uitleg:gevUitleg(k),symOpts:true}]};
  }
  // galle: alle negen, beide kanten op; de drie extra symbolen komen vaker
  const k=Math.random()<0.45?pick(['gas','gezondheid','milieu']):pick(GEV_ALLE), r=Math.random();
  if(r<0.35) return {soort:'gev',key:'as'+k,steps:[gevS2B(k,GEV_ALLE)]};
  if(r<0.7) return {soort:'gev',key:'ab'+k,steps:[gevB2S(k,GEV_ALLE,true)]};
  const sit=[...GEV_SIT,...GEV_SIT_EXTRA].filter(x=>x[0]===k), zin=pick(sit)[1], O=gevSymOpties(k,GEV_ALLE);
  return {soort:'gev',key:'az'+zin,steps:[{t:'mc',ask:'Welk gevarensymbool hoort op de verpakking?',big:`<p class="gsym-wat"><span>${h(zin)}</span></p>`,opts:O.opts,lbl:O.lbl,goed:k,uitleg:gevUitleg(k),symOpts:true}]};
}
function gevHelp(){
  const kaart=k=>`<div class="gsym-kaart">${gevSVG(k,'gsym','Gevarensymbool '+GEV[k].naam)}<span><b>${h(GEV[k].naam)}</b>${h(GEV[k].uitleg)}</span></div>`;
  return `<div class="panel calc-help"><h2 class="section-h">De zes gevarensymbolen uit je boek</h2>
    <div class="gsym-lijst">${GEV_BOEK.map(kaart).join('')}</div>
    <p class="help">Deze symbolen staan op verpakkingen van gevaarlijke stoffen. Ze horen bij het GHS: overal ter wereld dezelfde symbolen.</p>
    <h2 class="section-h">Extra</h2><div class="gsym-lijst">${['gas','gezondheid','milieu'].map(kaart).join('')}</div></div>`;
}
R3X.help.gev1=gevHelp;
const GEV_NIVEAUS={gs2b:[6,'!'],gb2s:[6,'?'],guit:[8,'Aa'],galle:[9,'9']};
for(const [id,[ronde,tegel]] of Object.entries(GEV_NIVEAUS)){ R3X.maak[id]=()=>gevMaak(id); R3X.ronde[id]=ronde; R3X.tegel[id]=tegel; }
