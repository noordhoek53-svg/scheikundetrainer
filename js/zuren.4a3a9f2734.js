'use strict';
/* Deel "zuren" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/zuren.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   ZUREN EN BASEN (klas 5): namen en formules
   =========================================================
   Gebruikt de quiz (quiz.js) en het nakijken van formules met lading uit ionen.js (deel "ionen").
   Koolzuur en zwaveligzuur schrijf je als CO₂ + H₂O (H₂CO₃) en SO₂ + H₂O (H₂SO₃): beide schrijfwijzen zijn goed.
   [soort, naam, formule zoals in de tabel, andere goede formules (zonder spaties), andere goede namen] */
const ZB = [
  ['zuur','ethaanzuur (azijnzuur)','CH3COOH',['CH3COOH'],['ethaanzuur','azijnzuur']],
  ['zuur','fosforzuur','H3PO4',['H3PO4'],[]],
  ['zuur','koolzuur','CO2 + H2O (H2CO3)',['CO2+H2O','H2O+CO2','H2CO3','CO2+H2O(H2CO3)'],[]],
  ['zuur','zwaveligzuur','SO2 + H2O (H2SO3)',['SO2+H2O','H2O+SO2','H2SO3','SO2+H2O(H2SO3)'],[]],
  ['zuur','salpeterzuur','HNO3',['HNO3'],[]],
  ['zuur','waterstofchloride','HCl',['HCl'],[]],
  ['zuur','zwavelzuur','H2SO4',['H2SO4'],[]],
  ['base','ammoniak','NH3',['NH3'],[]],
  ['base','carbonaation','CO3^2-',[],['carbonaat-ion']],
  ['base','hydroxide-ion','OH^-',[],[]],
  ['base','oxide-ion','O^2-',[],[]],
  ['base','waterstofcarbonaation','HCO3^-',[],['waterstofcarbonaat-ion']]
];
// Paren die vaak door elkaar gaan, met uitleg
const ZB_REGEL = {s:'Onthoud: -ig- betekent één zuurstofatoom minder.', c:'Waterstofcarbonaat heeft een H extra en daardoor lading 1− in plaats van 2−.', o:'Hydroxide is O met een H erbij (lading 1−). Oxide is alleen O (lading 2−).'};
const ZB_PAAR = {H2SO4:['H2SO3','s'], H2SO3:['H2SO4','s'], 'CO3^2-':['HCO3^-','c'], 'HCO3^-':['CO3^2-','c'], 'OH^-':['O^2-','o'], 'O^2-':['OH^-','o']};
// Uitleg als de leerling de partner gaf: wat de leerling gaf, plus de regel. Verklapt het goede antwoord niet letterlijk.
function zbPaarTekst(t,it,ander){ return `${fmt(ander.formula)} is ${ander.ion?"het ":""}${h(ander.name)}. ${ZB_REGEL[ZB_PAAR[it.key][1]]}`; }
const ZB_UITLEG = {
  CH3COOH:'CH₃COOH is ethaanzuur, ook wel azijnzuur. Het is een zwak zuur: het staat één H⁺ af en wordt dan het acetaat-ion CH₃COO⁻.',
  H3PO4:'H₃PO₄ is fosforzuur. Het kan stap voor stap drie H⁺ afstaan. Zonder alle H⁺ blijft het fosfaat-ion PO₄³⁻ over.',
  H2CO3:'Koolzuur is CO₂ opgelost in water. Daarom schrijf je CO₂ + H₂O. De oude schrijfwijze H₂CO₃ zie je ook nog. Het is een zwak zuur.',
  H2SO3:'Zwaveligzuur is SO₂ opgelost in water: SO₂ + H₂O (H₂SO₃). Het is een zwak zuur. Let op: zwavelzuur is H₂SO₄.',
  HNO3:'HNO₃ is salpeterzuur, een sterk zuur. Het staat zijn H⁺ af en wordt dan het nitraat-ion NO₃⁻.',
  HCl:'HCl heet waterstofchloride. Een oplossing van HCl in water heet zoutzuur: H₃O⁺ + Cl⁻.',
  H2SO4:'H₂SO₄ is zwavelzuur, een sterk zuur. Zonder de twee H⁺ blijft het sulfaat-ion SO₄²⁻ over.',
  NH3:'NH₃ is ammoniak, een zwakke base. Het neemt een H⁺ op en wordt dan het ammoniumion NH₄⁺.',
  'CO3^2-':'CO₃²⁻ is het carbonaation, een base. Het neemt een H⁺ op en wordt dan HCO₃⁻.',
  'OH^-':'OH⁻ is het hydroxide-ion, een sterke base. Met een H⁺ erbij wordt het H₂O.',
  'O^2-':'O²⁻ is het oxide-ion, een sterke base. Met een H⁺ erbij wordt het OH⁻.',
  'HCO3^-':'HCO₃⁻ is het waterstofcarbonaation, een base. Het neemt een H⁺ op en wordt dan H₂CO₃ (CO₂ + H₂O).'
};
// Namen die vaak fout gaan, met uitleg (genormaliseerd: kleine letters, zonder spaties en streepjes)
const ZB_FOUTE_NAMEN = {
  zoutzuur:'Zoutzuur is de oplossing van HCl in water (H₃O⁺ + Cl⁻). De stof HCl zelf heet waterstofchloride.',
  stikstofzuur:'HNO₃ heet salpeterzuur.',
  fosfaatzuur:'H₃PO₄ heet fosforzuur: fosfor-zuur.',
  koolstofzuur:'Het heet koolzuur: kool-zuur.',
  ammonium:'Ammonium (NH₄⁺) is een ion. Het molecuul NH₃ heet ammoniak.',
  ammoniumion:'Ammonium (NH₄⁺) is een ion. Het molecuul NH₃ heet ammoniak.',
  carbonzuur:'Het heet koolzuur.',
  waterstofchloor:'HCl heet waterstofchloride: chloor wordt chloride.',
  chloorwaterstof:'HCl heet waterstofchloride.'
};

function zbItems(){
  return ZB.map(([soort,name,formula,acc,alt])=>{
    const ion=formula.includes('^'), d=ion?ionDelen(formula):null;
    const key=ion?formula:(acc.find(a=>/^H\d*[A-Z]/.test(a)&&!a.includes('+'))||acc[0]);
    return {key, soort, name, formula, acc, alt, ion, base:d?d.base:null, n:d?d.n:0, sign:d?d.sign:'',
      els:Object.keys(parseFormula(ion?d.base:key))};
  });
}
function zbNamen(it){ return [it.name,...it.alt]; }
function zbGetypt(s){ return String(s).replace(/[₀-₉]/g,d=>String(SUBS.indexOf(d))).replace(/⁺/g,'+').replace(/\s+/g,''); }

/* ---------- Nakijken ---------- */
function zbCheck(q,given){
  const it=q.item;
  if(q.ansFormula){
    if(it.ion) return ionCheck(q,given);
    const g=zbGetypt(given);
    if(it.acc.includes(g)) return {ok:true,tip:''};
    if(it.key==='CH3COOH' && (g==='C2H4O2'||g==='CH3CO2H')) return {ok:true,tip:'Schrijf azijnzuur liever als CH₃COOH. Dan zie je de zuurgroep COOH.'};
    return {ok:false};
  }
  const g=ionNaam(given), gz=ionNaamZonderIon(given), namen=zbNamen(it);
  if(namen.some(n=>ionNaam(n)===g)) return {ok:true,tip:''};
  if(it.ion && gz && namen.some(n=>ionNaamZonderIon(n)===gz)) return {ok:true,tip:`Vergeet het woord ion niet: ${h(it.name)}.`};
  if(g.length>=8 && !ZB_FOUTE_NAMEN[g] && !ionSpelHint(g,namen)){
    const ander=items(q.topic).some(o=>o.key!==it.key && zbNamen(o).some(n=>lev(g,ionNaam(n))<=2));
    if(!ander && namen.some(n=>lev(g,ionNaam(n))===1)) return {ok:true,tip:`Let op de spelling: ${h(namen[0].replace(/ \(.*\)$/,''))}.`};
  }
  return {ok:false};
}
function zbHint(q,given){
  const it=q.item, all=items(q.topic);
  if(q.ansFormula){
    const g=zbGetypt(given), lading=/[+-]$/.test(g)||/[⁻¹²³⁴-⁹]/.test(given);
    const ander=all.find(o=>o.key!==it.key && (o.ion ? ionLees(given).some(x=>x.base===o.base&&x.n===o.n&&x.sign===o.sign) : o.acc.includes(g)));
    if(ander && ZB_PAAR[it.key] && ZB_PAAR[it.key][0]===ander.key) return zbPaarTekst(q.topic,it,ander);
    if(g==='NH4+'||g==='NH4'||/^NH4/.test(g)) if(it.key==='NH3') return 'NH₄⁺ is het ammoniumion. Ammoniak is het molecuul NH₃, zonder lading.';
    if(it.key==='CH3COOH' && /^CH3COO[-⁻]?$/.test(g.replace('⁻','-'))) return 'CH₃COO⁻ is het acetaat-ion, de base. Het zuur heeft nog een H: CH₃COOH.';
    if(it.key==='HNO3' && g==='HNO2') return 'HNO₂ is salpeterigzuur. Salpeterzuur heeft drie O: HNO₃.';
    if(it.key==='H2CO3' && g==='CO2') return 'Koolzuur is CO₂ opgelost in water. Schrijf ook het water erbij: CO₂ + H₂O.';
    if(it.key==='H2SO3' && g==='SO2') return 'Zwaveligzuur is SO₂ opgelost in water. Schrijf ook het water erbij: SO₂ + H₂O.';
    if(ander) return `${fmt(ander.formula)} is ${h(ander.name)}. Dat is een andere stof.`;
    if(it.ion) return ionHint(q,given);
    if(it.acc.some(a=>a.toLowerCase()===g.toLowerCase())) return 'Let op hoofdletters en kleine letters. Elk symbool begint met een hoofdletter: Cl, niet CL.';
    if(lading) return 'Dit is een molecuul zonder lading. Laat de lading weg.';
    const a=ionAtoomHint(g,it.key); if(a) return a;
    const namen=it.els.map(e=>NAME_OF[e]);
    return `In dit molecuul zitten de atoomsoorten ${namen.length>1? namen.slice(0,-1).join(', ')+' en '+namen[namen.length-1] : namen[0]}.`;
  }
  const g=ionNaam(given);
  const spel=ionSpelHint(g,zbNamen(it)); if(spel) return spel;
  if(ZB_FOUTE_NAMEN[g] && !zbNamen(it).some(n=>ionNaam(n)===g)) return ZB_FOUTE_NAMEN[g];
  const ander=all.find(o=>o.key!==it.key && zbNamen(o).some(n=>ionNaam(n)===g||(o.ion&&ionNaamZonderIon(n)===ionNaamZonderIon(given))));
  if(ander && ZB_PAAR[it.key] && ZB_PAAR[it.key][0]===ander.key) return zbPaarTekst(q.topic,it,ander);
  if(ander) return `${cap(h(ander.name))} is ${fmt(ander.formula)}. Dat is een andere stof.`;
  if(lev(g,ionNaam(it.name.replace(/ \(.*\)$/,'')))<=2) return 'Bijna goed. Controleer de spelling.';
  return it.soort==='zuur' ? `Het is een zuur. De naam begint met "${h(it.name.slice(0,3))}".` : `Het is een base. De naam begint met "${h(it.name.slice(0,3))}".`;
}
function zbUitleg(q){ return ZB_UITLEG[q.item.key]; }

/* ---------- Meerkeuze ---------- */
function zbFouteKeuzes(t,it,dir){
  const pool=items(t).filter(o=>o.soort===it.soort && o.key!==it.key), special=[];
  const val=o=>dir==='n2f'?o.formula:o.name;
  if(ZB_PAAR[it.key]){ const p=items(t).find(o=>o.key===ZB_PAAR[it.key][0]); if(p) special.push(val(p)); }
  if(dir==='n2f' && it.key==='HNO3') special.push('HNO2');
  if(dir==='n2f' && it.key==='NH3') special.push('NH4^+');
  if(dir==='n2f' && it.key==='CH3COOH') special.push('CH3COO^-');
  const score=o=>{ let s=0; o.els.forEach(e=>{ if(it.els.includes(e)) s+=2; }); return s+Math.random()*2; };
  const rest=pool.filter(o=>!special.includes(val(o))).sort((a,b)=>score(b)-score(a)).map(val);
  return [...new Set(special)].concat(shuffle(rest.slice(0,4))).slice(0,3);
}

/* ---------- Overzicht ---------- */
function zbOverzicht(t){
  const tab=soort=>table(['Naam','Formule'],items(t).filter(it=>it.soort===soort).map(it=>[h(it.name),`<span class="f">${fmt(it.formula).replace(" (","<br>(")}</span>`]),[1]);
  return `<p class="lead">7 zuren en 5 basen. Oefen ze beide kanten op.</p>
  ${zbTypUitleg()}
  <h2 class="section-h">Zuren</h2>${tab('zuur')}
  <h2 class="section-h">Basen</h2>${tab('base')}
  <div class="note-box"><b>Handig om te onthouden</b><br>
  -ig- betekent één zuurstofatoom minder: zwavelzuur H<sub>2</sub>SO<sub>4</sub>, zwaveligzuur H<sub>2</sub>SO<sub>3</sub>.<br>
  Koolzuur en zwaveligzuur schrijf je als gas opgelost in water: CO<sub>2</sub> + H<sub>2</sub>O en SO<sub>2</sub> + H<sub>2</sub>O.<br>
  HCl heet waterstofchloride. Opgelost in water heet het zoutzuur.<br>
  Een zuur staat H<sup class="lad">+</sup> af, een base neemt H<sup class="lad">+</sup> op.</div>`;
}
function zbTypUitleg(){ return ionTypUitleg().replace('ijzer(III)ion','zwavelzuur').replace('met het Romeinse cijfer tussen haakjes: ','gewoon: ').replace('<code>zwavelzuur</code>. ','<code>zwavelzuur</code>. Koolzuur typ je als <code>CO2 + H2O</code> of <code>H2CO3</code>. '); }
// Invulveld: zoals bij ionen, maar een + na een spatie blijft een gewone plus (CO₂ + H₂O)
function zbLive(s){
  const delen=String(s).split(/(\s\+\s?)/);
  return delen.map(d=>/^\s\+\s?$/.test(d)?' + ':ionLive(d)).join('').replace(/\s{2,}/g,' ');
}
function zbVoorbeeld(s){
  if(!String(s).trim()) return '';
  const g=zbGetypt(s);
  if(/\+[A-Z]/.test(g)) return `Jij schrijft: <b>${g.split('+').map(x=>fmt(x)).join(' + ')}</b>`;
  return ionVoorbeeld(s).replace(/ <span class="ivw">· de lading ontbreekt nog<\/span>/,'');
}
const HK_zb = {items:zbItems, check:zbCheck, hint:zbHint, uitleg:zbUitleg, fout:zbFouteKeuzes, overzicht:zbOverzicht,
  groep:(it,k)=>it.soort===k, typUitleg:zbTypUitleg, vbTekst:it=>it.key==='H2SO4'?'HNO₃ of OH⁻':it.key==='OH^-'?'H₂SO₄ of NH₃':'H₂SO₄ of OH⁻', live:zbLive, voorbeeld:zbVoorbeeld,
  vraag:(it,dir)=>{ const w=it.soort==='zuur'?'dit zuur':'deze base'; return dir==='n2f'?`Wat is de formule van ${w}?`:`Hoe heet ${w}?`; },
  naamHulp:()=>'Typ de naam van de stof. Hoofdletters en streepjes maken niet uit.'};
