'use strict';
/* Deel "ionen" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/ionen.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   IONEN (klas 4 en 5): namen en formules van de ionentabel
   =========================================================
   Gebruikt de gewone oefenstof-quiz (quiz.js). Hier staat alleen wat anders is bij ionen:
   - kiezen welke ionen: positief, negatief of allebei (instelling "ion")
   - een lading in de formule: intern 'SO4^2-', op het scherm SO₄²⁻ (fmt)
   - mild nakijken van getypte formules en namen, met een tip als het net anders geschreven is
   - uitleg en hints per soort ion
   - een ronde kiest vaker ionen die je de vorige keer fout had of nog niet hebt geoefend */
// Klas 4 en 5: ionentabel [formule, naam]. Lading achter een ^ : 'SO4^2-' is SO₄²⁻ (fmt zet het om).
// Schrijfwijze zoals in de ionentabel van de sectie: positieve ionen aaneen (zilverion), negatieve met streepje (bromide-ion).
const IONEN_POS = [['Ag^+','zilverion'],['Al^3+','aluminiumion'],['Au^+','goud(I)ion'],['Au^3+','goud(III)ion'],['Ba^2+','bariumion'],['Ca^2+','calciumion'],['Cu^+','koper(I)ion'],['Cu^2+','koper(II)ion'],['Fe^2+','ijzer(II)ion'],['Fe^3+','ijzer(III)ion'],['Hg^+','kwik(I)ion'],['Hg^2+','kwik(II)ion'],['K^+','kaliumion'],['Li^+','lithiumion'],['Mg^2+','magnesiumion'],['Na^+','natriumion'],['Pb^2+','lood(II)ion'],['Pb^4+','lood(IV)ion'],['Sn^2+','tin(II)ion'],['Sn^4+','tin(IV)ion'],['U^3+','uraan(III)ion'],['U^6+','uraan(VI)ion'],['Zn^2+','zinkion'],['NH4^+','ammoniumion']];
const IONEN_NEG = [['Br^-','bromide-ion'],['Cl^-','chloride-ion'],['F^-','fluoride-ion'],['I^-','jodide-ion'],['O^2-','oxide-ion'],['S^2-','sulfide-ion'],['OH^-','hydroxide-ion'],['CO3^2-','carbonaat-ion'],['HCO3^-','waterstofcarbonaat-ion'],['PO4^3-','fosfaat-ion'],['NO3^-','nitraat-ion'],['NO2^-','nitriet-ion'],['SO4^2-','sulfaat-ion'],['SO3^2-','sulfiet-ion'],['S2O3^2-','thiosulfaat-ion'],['MnO4^-','permanganaat-ion'],['CH3COO^-','acetaat-ion']];
const ION_ROMEINS = {1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI'};
// Andere namen die ook goed zijn
const ION_ALT = {'jodide-ion':['iodide-ion'],'acetaat-ion':['ethanoaat-ion'],'uraan(III)ion':['uranium(III)ion'],'uraan(VI)ion':['uranium(VI)ion']};
// Paren -aat / -iet: zelfde atomen, één O verschil
const ION_AAT_IET = {'NO3^-':'NO2^-','NO2^-':'NO3^-','SO4^2-':'SO3^2-','SO3^2-':'SO4^2-'};
const ION_KEUZE = [['pos','Positief'],['neg','Negatief'],['alle','Allebei']];

function ionDelen(f){ const i=f.indexOf('^'), c=f.slice(i+1), m=/^(\d*)([+-])$/.exec(c); return {base:f.slice(0,i), n:m[1]?+m[1]:1, sign:m[2]}; }
function ionItems(){
  const maak=(lijst,sign)=>lijst.map(([formula,name])=>{
    const d=ionDelen(formula), els=Object.keys(parseFormula(d.base)), metaal=sign==='+'&&els.length===1;
    return {key:formula, formula, name, sign, base:d.base, n:d.n, els, metaal, rom:/\([IV]+\)/.test(name)};
  });
  return maak(IONEN_POS,'+').concat(maak(IONEN_NEG,'-'));
}
// Keuze welke groep (ionen: positief/negatief, zuren en basen: zuren/basen). Gaat via TOPICS[t].groepen en HK(t).groep.
function ionKeuze(t){ const st=settingsOf(t), G=TOPICS[t].groepen; return G.some(k=>k[0]===st.ion) ? st.ion : G[0][0]; }
function ionPool(t){ const k=ionKeuze(t), all=items(t); return k==='alle' ? all : all.filter(it=>HK(t).groep(it,k)); }
function ionLading(n,sign){ return (n>1?n:'')+sign; }
// Twee voorbeelden van typen die niet het antwoord op de huidige vraag verklappen
function ionVbTekst(it){ return ['Fe³⁺','SO₄²⁻','Cu²⁺','NO₃⁻','Na⁺'].filter(x=>ionLees(x)[0].base!==it.base).slice(0,2).join(' of '); }
function ionVbNaam(it){ return it.base==='Pb'?'koper(II)ion':'lood(IV)ion'; }
function ionVbIde(it){ return it.base==='Cl'?'bromide-ion':'chloride-ion'; }
function ionTekst(f){ const d=ionDelen(f); return d.base+(d.n===1&&!/\d$/.test(d.base)?'':' ')+ionLading(d.n,d.sign); }   // zo typ je het: SO4 2-

/* ---------- Ronde: eerst wat fout ging, dan wat nieuw is ---------- */
// Gewicht per ion: vorige keer fout 6, met een hint 4, nog nooit gevraagd 3, beheerst 1. Trekken zonder terugleggen.
function ionRondeItems(t,pool){
  const m=P().it[t]||{}, w=it=>{ const r=m[it.key]; return !r?3 : r[2]===0?6 : r[2]===2?4 : 1; };
  const rest=pool.slice(), uit=[];
  while(uit.length<10 && rest.length){
    const tot=rest.reduce((a,it)=>a+w(it),0); let x=Math.random()*tot, i=0;
    while(i<rest.length-1 && (x-=w(rest[i]))>0) i++;
    uit.push(rest.splice(i,1)[0]);
  }
  return uit;
}

/* ---------- Getypte formule lezen ---------- */
// Geeft {base, n, sign, vorm} of een lijst mogelijkheden als de lading aan de formule vastzit (SO42-).
const SUP_CIJFER='⁰¹²³⁴⁵⁶⁷⁸⁹';
function ionSchoon(s){
  return String(s).replace(/[₀-₉]/g,d=>String(SUBS.indexOf(d)))
    .replace(/([⁰¹²³⁴-⁹]*)([⁺⁻])/g,(m,c,t)=>(c?' '+c.split('').map(x=>SUP_CIJFER.indexOf(x)).join(''):'')+(t==='⁺'?'+':'-'))
    .replace(/([+-]?)([⁰¹²³⁴-⁹]+)/g,(m,t,d)=>(t||' ')+d.split('').map(x=>SUP_CIJFER.indexOf(x)).join(''))
    .replace(/[−–—‐]/g,'-').replace(/\^/g,' ').replace(/\((aq|s|l|g)\)/gi,'')
    .replace(/\(\s*(\d*\s*[+-]|[+-]\s*\d*)\s*\)\s*$/,' $1').replace(/\s+/g,' ').trim();
}
function ionLees(s){
  s=ionSchoon(s);
  let m;
  // Met spatie: SO4 2-  of  Fe 3+  of  Na 1+  of  Fe +3
  if((m=/^(\S+)\s+(\d*)\s*([+-])$/.exec(s))) return [{base:m[1],n:m[2]?+m[2]:1,sign:m[3],een:m[2]==='1',vorm:'spatie'}];
  if((m=/^(\S+)\s+(\d+)$/.exec(s))) return [{base:m[1],n:+m[2],sign:'',vorm:'geenteken'}];   // getal maar geen + of −
  if((m=/^(\S+)\s+([+-])\s*(\d+)$/.exec(s))) return [{base:m[1],n:+m[3],sign:m[2],een:m[3]==='1',vorm:'tekenvoor'}];
  // Teken eerst, dan het getal, vast aan de formule: Fe+3
  if((m=/^(\S*?[A-Za-z)])([+-])(\d+)$/.exec(s))) return [{base:m[1],n:+m[3],sign:m[2],een:m[3]==='1',vorm:'tekenvoor'}];
  // Vast aan de formule: SO42-  kan SO4 2- zijn of SO42 -. Alle mogelijkheden.
  if((m=/^(\S*?[A-Za-z)])(\d*)([+-])$/.exec(s))){
    const d=m[2], uit=[];
    for(let k=0;k<=d.length;k++) uit.push({base:m[1]+d.slice(0,k), n:d.slice(k)?+d.slice(k):1, sign:m[3], een:d.slice(k)==='1', vorm:k<d.length?'vast':'spatie'});
    return uit;
  }
  return [{base:s.replace(/\s+/g,''),n:0,sign:'',vorm:'geen'}];   // geen lading getypt
}
// Voorbeeld onder het invulveld: zo leest de app wat je typt
function ionVoorbeeld(s){
  if(!String(s).trim()) return '';
  const l=ionLees(s);
  if(l.length>1) return `<span class="ivw">Tik de lading met de knoppen, dan staat hij hoog</span>`;
  const x=l[0];
  if(x.vorm==='geen') return `Jij schrijft: <b>${fmt(x.base)}</b> <span class="ivw">· de lading ontbreekt nog</span>`;
  if(x.vorm==='geenteken') return `Jij schrijft: <b>${fmt(x.base)}<sup class="lad">${x.n}</sup></b> <span class="ivw">· nog + of − erachter</span>`;
  return `Jij schrijft: <b>${fmt(x.base+'^'+ionLading(x.n,x.sign))}</b>`;
}

/* ---------- Invulveld: meteen goed weergeven ----------
   Tijdens het typen zet de app de tekens om, zodat het er in het veld uitziet zoals het hoort:
   een cijfer direct na een letter gaat omlaag (SO4 → SO₄), + en − gaan omhoog (⁺ ⁻),
   en een spatie met daarachter een getal is de lading (SO₄ 2 → SO₄²). Knoppen: index ₁–₆ (laag) en lading ¹–⁶ ⁺ ⁻ (hoog), altijd dezelfde, zodat ze niets verklappen. */
const SUB_CIJFER='₀₁₂₃₄₅₆₇₈₉';
function ionLive(s){
  let uit='', hoog=false;   // hoog: we zitten in de lading
  const t=String(s).replace(/\^/g,' ');
  for(let i=0;i<t.length;i++){
    const c=t[i], vorig=uit[uit.length-1]||'';
    if(c==='+'||c==='⁺'){ uit=uit.replace(/\s+$/,'')+'⁺'; hoog=true; continue; }
    if(c==='-'||c==='−'||c==='–'||c==='⁻'){ uit=uit.replace(/\s+$/,'')+'⁻'; hoog=true; continue; }
    if(/\d/.test(c)||SUP_CIJFER.includes(c)||SUB_CIJFER.includes(c)){
      const d=/\d/.test(c)?+c:SUP_CIJFER.includes(c)?SUP_CIJFER.indexOf(c):SUB_CIJFER.indexOf(c);
      if(SUP_CIJFER.includes(c)){ uit=uit.replace(/\s+$/,'')+c; hoog=true; continue; }
      if(/\s$/.test(uit) && uit.trim()){ uit=uit.replace(/\s+$/,'')+SUP_CIJFER[d]; hoog=true; continue; }   // na een spatie: lading
      if(hoog && (SUP_CIJFER.includes(vorig)||vorig==='⁺'||vorig==='⁻')){ uit+=SUP_CIJFER[d]; continue; }
      if(/[A-Za-z)]/.test(vorig)||SUB_CIJFER.includes(vorig)){ uit+=SUB_CIJFER[d]; continue; }
      uit+=c; continue;
    }
    if(/\s/.test(c)){ if(uit && !/\s$/.test(uit)) uit+=' '; continue; }
    hoog=false; uit+=c;
  }
  return uit;
}

/* ---------- Nakijken ---------- */
function ionNaam(s){ return String(s).toLowerCase().replace(/[\s\-‐–—_.]/g,'').replace(/[()]/g,''); }
// Romeinse cijfers getypt met een kleine L: ijzer(lll)ion → ijzer(III)ion
function ionRomeinsL(s){ return String(s).replace(/\(([lLiIvV]+)\)/g,(m,x)=>'('+x.replace(/[lL]/g,'I').toUpperCase()+')'); }
// Veelvoorkomende spelfouten met een vaste regel. Klopt de naam na het verbeteren, dan krijgt de leerling deze regel als hint.
const SPEL = [
  [/flou/g,'fluo','Fluor en fluoride schrijf je met "uo": fl-uo-ride.'],
  [/aad(ion)?$/,'aat$1','-aat schrijf je aan het eind met een t: sulfaat, nitraat, fosfaat.'],
  [/aadion$/,'aation','-aat schrijf je met een t: sulfaat, nitraat, fosfaat.'],
  [/^kalc/,'calc','Calcium schrijf je met een c (symbool Ca). Kalium (K) is een ander element.'],
  [/hydroxyde/,'hydroxide','Hydroxide schrijf je met een i.'],
  [/^tio/,'thio','Thio schrijf je met th: thiosulfaat.'],
  [/^etaan/,'ethaan','Ethaan schrijf je met th: ethaanzuur.'],
  [/^y/,'ij','IJzer schrijf je met ij, niet met y.'],
  [/ph/g,'f','In het Nederlands schrijf je een f: sulfaat, fosfaat, fosforzuur.'],
  [/aluminum/,'aluminium','Aluminium heeft in het Nederlands een i extra: alumin-i-um.'],
  [/kopper/,'koper','Koper schrijf je met één p.'],
  [/permangaat/,'permanganaat','Permanganaat: per-man-gan-aat.'],
  [/ammoniumion$/,'ammoniumion',''],
  [/zwaveliczuur|zwavelich/,'zwaveligzuur','Zwaveligzuur schrijf je met een g: zwavel-ig-zuur.'],
  [/salpertzuur|salpeterzuur/,'salpeterzuur','']
];
function ionSpelHint(g,namen){
  for(const [re,naar,uitleg] of SPEL){ if(!uitleg) continue; const v=g.replace(re,naar); if(v!==g && namen.some(n=>ionNaam(n)===v||ionNaamZonderIon(n)===v.replace(/ion$/,''))) return uitleg; }
  return '';
}
// Formule: zelfde atomen maar andere volgorde of aantallen
function ionAtoomHint(gegeven,goed){
  let a=null,b=null; try{ a=parseFormula(gegeven); b=parseFormula(goed); }catch(e){ return ''; }
  const k=o=>Object.keys(o).sort().join(), n=o=>Object.keys(o).sort().map(e=>e+o[e]).join();
  if(n(a)===n(b) && gegeven!==goed) return 'Je hebt de goede atomen, maar in een andere volgorde. Schrijf ze in de volgorde die je in de tabel leerde.';
  if(k(a)===k(b)) return 'De atoomsoorten kloppen, maar de aantallen niet. Kijk goed naar de kleine cijfers (index).';
  return '';
}
function ionNaamZonderIon(s){ return ionNaam(s).replace(/ion(en)?$/,''); }
function ionAlleNamen(t){ return items(t).flatMap(it=>[it.name,...(ION_ALT[it.name]||[])].map(n=>({it,n}))); }
// {ok, tip}: tip = korte opmerking als het goed is maar net anders geschreven
function ionCheck(q,given){
  const it=q.item;
  if(q.ansFormula){
    for(const x of ionLees(given)){
      if(x.base===it.base && x.n===it.n && x.sign===it.sign){
        const tip = x.een ? `De 1 schrijf je niet op: ${fmt(it.formula)}.`
          : x.vorm==='tekenvoor' ? `Schrijf eerst het getal en dan het teken: ${fmt(it.formula)}.`
          : x.vorm==='vast' ? `Tip: tik de lading met de knoppen onder het veld. Dan staat hij meteen hoog: ${fmt(it.formula)}.` : '';
        return {ok:true,tip};
      }
    }
    return {ok:false};
  }
  const l=ionRomeinsL(given)!==String(given) && /\([lLiIvV]*[lL][lLiIvV]*\)/.test(given);
  const g=ionNaam(ionRomeinsL(given)), gz=ionNaamZonderIon(ionRomeinsL(given)), namen=[it.name,...(ION_ALT[it.name]||[])];
  if(namen.some(n=>ionNaam(n)===g)) return {ok:true,tip:l?'Romeinse cijfers typ je met de hoofdletter I, niet met een kleine l.':''};
  if(gz && namen.some(n=>ionNaamZonderIon(n)===gz)) return {ok:true,tip:`Vergeet het woord ion niet: ${h(it.name)}.`};
  // Romeins cijfer bij een metaal dat maar één soort ion vormt (natrium(I)ion): goed, met uitleg
  if(it.metaal && !it.rom){ const el=it.name.replace(/ion$/,''); if(new RegExp('^'+el+'(i|ii|iii|iv|vi)(ion)?$').test(g)) return {ok:true,tip:`Bij ${h(el)} schrijf je geen Romeins cijfer, want ${h(el)} vormt maar één soort ion: ${fmt(it.formula)}.`}; }
  // Eén tikfout in een lange naam, als er geen ander ion op lijkt: goed, met de juiste spelling
  if(g.length>=8){
    const d=lev(g,ionNaam(it.name)), ander=ionAlleNamen(q.topic).some(o=>o.it.key!==it.key && lev(g,ionNaam(o.n))<=2);
    if(d===1 && !ander && !ionSpelHint(g,namen)) return {ok:true,tip:`Let op de spelling: ${h(it.name)}.`};
  }
  return {ok:false};
}
function ionHint(q,given){
  const it=q.item;
  if(q.ansFormula){
    const l=ionLees(given), x=l[l.length>1?l.length-1:0], basis=l.find(y=>y.base===it.base);
    if(l.some(y=>y.base.toLowerCase()===it.base.toLowerCase() && y.base!==it.base)) return 'Let op hoofdletters en kleine letters. Elk symbool begint met een hoofdletter: Co is kobalt, CO is koolstofmono-oxide.';
    if(x.vorm==='geenteken' && x.base===it.base) return `Je lading heeft nog geen teken. Tik op ⁺ of ⁻ achter het getal.`;
    if(x.vorm==='geen' && x.base===it.base) return `De atomen kloppen, maar de lading ontbreekt. Tik de lading erachter met de knoppen onder het veld: eerst het getal, dan ⁺ of ⁻. Bijvoorbeeld: ${ionVbTekst(it)}.`;
    if(basis){
      if(basis.sign!==it.sign) return `Kijk naar het teken van de lading. Is dit een positief of een negatief ion?`;
      if(it.rom) return `De atomen kloppen, maar de lading niet. Het Romeinse cijfer in de naam geeft de lading: ${h(it.name.match(/\(([IV]+)\)/)[1])} betekent ${ionLading(it.n,'+')}.`;
      return `De atomen kloppen, maar de lading niet. Hoe groot is de lading van dit ion?`;
    }
    if(it.key==='NH4^+' && l.some(y=>y.base==='NH3')) return 'NH₃ is ammoniak, een molecuul zonder lading. Het ammoniumion heeft één H meer en een lading.';
    if(l.some(y=>y.base.replace(/([A-Za-z)])1(?!\d)/g,'$1')===it.base)) return 'Een index 1 schrijf je niet op. Haal de kleine 1 weg.';
    for(const y of l){ const a=ionAtoomHint(y.base,it.base); if(a) return a; }
    const partner=ION_AAT_IET[it.key];
    if(partner && l.some(y=>y.base===ionDelen(partner).base)) return `Dat is het ${h(items(q.topic).find(o=>o.key===partner).name)}. Onthoud: -aat heeft één zuurstofatoom meer dan -iet.`;
    if(it.metaal){ const lat=ALT_OF[it.base]; return lat && lat[0].toUpperCase()===it.base[0] ? `Het symbool komt van de Latijnse naam ${h(lat)}.` : `Het symbool begint met de letter ${h(it.base[0])}.`; }
    const namen=it.els.map(e=>NAME_OF[e]);
    return `In dit ion zitten de atoomsoorten ${namen.length>1? namen.slice(0,-1).join(', ')+' en '+namen[namen.length-1] : namen[0]}. Het is een ${it.sign==='+'?'positief':'negatief'} ion.`;
  }
  const spel=ionSpelHint(ionNaam(ionRomeinsL(given)),[it.name,...(ION_ALT[it.name]||[])]); if(spel) return spel;
  if(it.key==='NH4^+' && /^ammoniak/.test(ionNaam(given))) return 'Ammoniak is NH₃, een molecuul zonder lading. Met een H⁺ erbij wordt het NH₄⁺, het ammoniumion.';
  const g=ionNaam(ionRomeinsL(given)), gz=ionNaamZonderIon(ionRomeinsL(given)), ander=ionAlleNamen(q.topic).find(o=>o.it.key!==it.key && (ionNaam(o.n)===g || (gz && ionNaamZonderIon(o.n)===gz)));
  if(ander){
    const partner=ION_AAT_IET[it.key];
    if(partner===ander.it.key) return `${cap(h(ander.it.name))} is ${fmt(ander.it.formula)}. Onthoud: -aat heeft één zuurstofatoom meer dan -iet.`;
    if(ander.it.base===it.base) return `${cap(h(ander.it.name))} is ${fmt(ander.it.formula)}. Kijk goed naar de lading.`;
    return `${cap(h(ander.it.name))} is een ander ion: ${fmt(ander.it.formula)}.`;
  }
  if(/\d/.test(given) && it.rom) return `Schrijf de lading als Romeins cijfer tussen haakjes: I, II, III, IV of VI. Bijvoorbeeld ${ionVbNaam(it)}.`;
  if(it.rom){
    const el=it.name.replace(/\(.*$/,'');
    if(g===el+'ion'||g===el) return `${cap(h(el))} kan ionen met verschillende ladingen vormen. Zet de lading als Romeins cijfer tussen haakjes in de naam.`;
    if(g.startsWith(el)) return `Het Romeinse cijfer moet gelijk zijn aan de lading van het ion: ${fmt(it.formula)} heeft lading ${ionLading(it.n,'+')}.`;
  }
  if(it.sign==='-' && it.els.length===1){
    if(g.startsWith(ionNaam(NAME_OF[it.base]).slice(0,3))) return `Een negatief ion van één atoomsoort krijgt de uitgang -ide, zoals ${ionVbIde(it)}.`;
  }
  if(q.form==='type' && lev(g,ionNaam(it.name))<=2) return 'Bijna goed. Controleer de spelling.';
  return `De naam begint met "${h(it.name.slice(0,3))}".`;
}

/* ---------- Uitleg na het antwoord ---------- */
function ionUitleg(q){
  const it=q.item, F=fmt(it.formula), N=h(it.name), lad=ionLading(it.n,it.sign).replace('-','−');
  if(it.key==='NH4^+') return `${F} is het ammoniumion: een samengesteld ion van 1 stikstofatoom en 4 waterstofatomen, samen met lading +.`;
  if(it.key==='HCO3^-') return `${F} is het waterstofcarbonaat-ion: een carbonaat-ion (CO<sub>3</sub><sup class="lad">2−</sup>) met een H erbij. Daardoor is de lading 1− in plaats van 2−.`;
  if(it.key==='S2O3^2-') return `${F} is het thiosulfaat-ion. Het lijkt op sulfaat (SO<sub>4</sub><sup class="lad">2−</sup>), maar één O is vervangen door een S.`;
  if(it.key==='OH^-') return `${F} is het hydroxide-ion: 1 zuurstofatoom en 1 waterstofatoom, samen met lading −.`;
  if(it.key==='CH3COO^-') return `${F} is het acetaat-ion (ook: ethanoaat-ion). Het komt van azijnzuur, CH<sub>3</sub>COOH.`;
  if(ION_AAT_IET[it.key]){ const p=items(q.topic).find(o=>o.key===ION_AAT_IET[it.key]); return `${F} is het ${N}. Het ${h(p.name)} is ${fmt(p.formula)}. Onthoud: -aat heeft één zuurstofatoom meer dan -iet.`; }
  if(it.metaal && it.rom){
    const andere=items(q.topic).filter(o=>o.base===it.base && o.key!==it.key);
    return `${F} heet ${N}. Het Romeinse cijfer ${ION_ROMEINS[it.n]} geeft de lading ${lad} aan.${andere.length?` ${cap(h(NAME_OF[it.base]))} vormt ook ${andere.map(o=>fmt(o.formula)).join(' en ')}.`:''}`;
  }
  if(it.metaal) return `${F} is het ${N}. ${cap(h(NAME_OF[it.base]))} vormt maar één soort ion, daarom staat er geen Romeins cijfer in de naam.`;
  if(it.sign==='-' && it.els.length===1) return `${F} is het ${N}. Een negatief ion van één atoomsoort krijgt de uitgang -ide. De lading is ${lad}.`;
  return `${F} is het ${N}: een samengesteld ion met lading ${lad}.`;
}

/* ---------- Meerkeuze: foute keuzes die lijken op het goede antwoord ---------- */
function ionFouteKeuzes(q0,it,dir){
  const pool=items(q0).filter(o=>o.sign===it.sign && o.key!==it.key), special=[];
  if(dir==='n2f'){
    pool.filter(o=>o.base===it.base).forEach(o=>special.push(o.formula));   // Fe2+ bij Fe3+
    if(ION_AAT_IET[it.key]) special.push(ION_AAT_IET[it.key]);                // SO3 2- bij SO4 2-
    if(!special.length){                                                     // de goede atomen met een andere lading
      const n=it.n===1?2:it.n===2?(Math.random()<.5?1:3):it.n-1;
      special.push(it.base+'^'+ionLading(n,it.sign));
    }
    const score=o=>{ let s=0; o.els.forEach(e=>{ if(it.els.includes(e)) s+=2; }); if(o.n===it.n) s+=1; if(o.base[0]===it.base[0]) s+=1; return s+Math.random()*1.8; };
    const rest=pool.filter(o=>!special.includes(o.formula)).sort((a,b)=>score(b)-score(a)).map(o=>o.formula);
    return [...new Set(special)].concat(shuffle(rest.slice(0,5))).slice(0,3);
  }
  pool.filter(o=>o.base===it.base).forEach(o=>special.push(o.name));
  if(ION_AAT_IET[it.key]) special.push(items(q0).find(o=>o.key===ION_AAT_IET[it.key]).name);
  const score=o=>sim(it.name,o.name,'name')+(o.els.some(e=>it.els.includes(e))?2:0)+Math.random()*1.8;
  const rest=pool.filter(o=>!special.includes(o.name)).sort((a,b)=>score(b)-score(a)).map(o=>o.name);
  return [...new Set(special)].concat(shuffle(rest.slice(0,5))).slice(0,3);
}

/* ---------- Overzicht oefenstof ---------- */
function ionOverzicht(t){
  const tab=(sign)=>table(['Formule','Naam'],items(t).filter(it=>it.sign===sign).map(it=>[`<span class="f">${fmt(it.formula)}</span>`,h(it.name)]),[0]);
  return `<p class="lead">24 positieve en 17 negatieve ionen. Oefen ze beide kanten op.</p>
  ${ionTypUitleg()}
  <h2 class="section-h">Positieve ionen</h2>${tab('+')}
  <h2 class="section-h">Negatieve ionen</h2>${tab('-')}
  <div class="note-box"><b>Handig om te onthouden</b><br>
  Een metaal dat meer soorten ionen kan vormen, krijgt een Romeins cijfer in de naam. Dat cijfer is de lading: ijzer(III)ion is Fe<sup class="lad">3+</sup>.<br>
  Een negatief ion van één atoomsoort eindigt op -ide: chloride-ion.<br>
  -aat heeft één zuurstofatoom meer dan -iet: sulfaat SO<sub>4</sub><sup class="lad">2−</sup>, sulfiet SO<sub>3</sub><sup class="lad">2−</sup>.</div>`;
}
function ionTypUitleg(){
  return `<div class="note-box ion-typ"><b>Zo typ je een formule met lading</b><br>
  Typ de symbolen. Onder het veld staan twee rijen knoppen:<br>
  <b>Index</b> (klein cijfer onderaan) en <b>lading</b> (hoog): eerst het getal, dan ⁺ of ⁻. Een 1 schrijf je niet: Na⁺, niet Na¹⁺.<br>
  <span class="ivb">SO + <code>₄</code> + <code>²</code> + <code>⁻</code> → SO₄²⁻</span> <span class="ivb">Na + <code>⁺</code> → Na⁺</span><br>
  Zonder knoppen mag ook: <code>SO4 2-</code> wordt vanzelf SO₄²⁻.<br>
  <b>Een naam typ je</b> met het Romeinse cijfer tussen haakjes: <code>ijzer(III)ion</code>. Hoofdletters en streepjes maken bij namen niet uit.</div>`;
}

// Koppeling met de quiz (zie HK in kern/hulpfuncties.js)
const HK_ion = {items:ionItems, check:ionCheck, hint:ionHint, uitleg:ionUitleg, fout:ionFouteKeuzes, overzicht:ionOverzicht,
  groep:(it,k)=>it.sign===(k==='pos'?'+':'-'), typUitleg:ionTypUitleg, vbTekst:ionVbTekst, live:s=>ionLive(s), voorbeeld:ionVoorbeeld,
  naamHulp:it=>`Romeins cijfer tussen haakjes, zoals ${ionVbNaam(it)}. Hoofdletters en streepjes maken niet uit.`};
