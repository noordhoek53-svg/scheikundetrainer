'use strict';
/* Deel "zouten" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/zouten.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   ZOUTEN (klas 4 en 5): oplosbaarheid (Binas 45A), oplos-, indamp- en neerslagvergelijkingen
   =========================================================
   Eigen deel "zouten", pas geladen als een leerling dit onderwerp opent.
   Vijf niveaus (TOPICS[t].levels):
   - opzoek:   eerst de ionen kiezen, dan opzoeken in tabel 45A (g/m/s/r/i)
   - snel:     alleen opzoeken, en "welk zout is slecht oplosbaar?"
   - oplos:    oplosvergelijking bouwen met tegels:   CaCl₂(s) → Ca²⁺(aq) + 2 Cl⁻(aq)
   - indamp:   indampvergelijking (andersom):          2 K⁺(aq) + SO₄²⁻(aq) → K₂SO₄(s)
   - neerslag: ionen kiezen → wat slaat neer → vergelijking zonder tribune-ionen
   Formules intern zoals elders in de app: lading achter een ^ ('SO4^2-'), fmt() zet het om. */

/* ---------- Binas tabel 45A (6e editie), bij kamertemperatuur ----------
   Overgenomen uit BINAS.pdf (tabel 45A "Zouten in water: schematisch overzicht") en per cel gecontroleerd.
   g = goed oplosbaar, m = matig, s = slecht, i = instabiel, r = reageert met water.
   Eén letter per kolom, kolommen in de volgorde van T45_NEG. */
const T45_NEG = ['NO3^-','CH3COO^-','Cl^-','Br^-','I^-','SO4^2-','F^-','S^2-','OH^-','SO3^2-','CO3^2-','PO4^3-','O^2-'];
const T45_POS = ['Na^+','K^+','NH4^+','Mg^2+','Al^3+','Fe^2+','Zn^2+','Fe^3+','Cu^2+','Ca^2+','Ba^2+','Hg^2+','Pb^2+','Hg^+','Ag^+'];
const T45_RIJ = {
  'Na^+':  'ggggggggggggr',
  'K^+':   'ggggggggggggr',
  'NH4^+': 'gggggggrigrri',
  'Mg^2+': 'ggggggsmsmmss',
  'Al^3+': 'gggggggrsrrss',
  'Fe^2+': 'ggggggmssssss',
  'Zn^2+': 'gggggggssssss',
  'Fe^3+': 'ggggrgmrsrrss',
  'Cu^2+': 'ggggrggssssss',
  'Ca^2+': 'gggggmsmmsssr',
  'Ba^2+': 'gggggsmmgsssr',
  'Hg^2+': 'gggmsrrsirsss',
  'Pb^2+': 'ggmmssmssssss',
  'Hg^+':  'gmssssrsissss',
  'Ag^+':  'gmsssmgsissss'
};
function t45(c,a){ return T45_RIJ[c][T45_NEG.indexOf(a)]; }
const T45_BET = {g:['goed oplosbaar','meer dan ca. 0,1 mol per liter'], m:['matig oplosbaar','tussen ca. 0,01 en 0,1 mol per liter'], s:['slecht oplosbaar','minder dan ca. 0,01 mol per liter'], r:['reageert met water','het zout lost niet gewoon op, maar reageert met water'], i:['instabiel','deze stof valt uit elkaar en bestaat niet als vast zout']};
const T45_KNOP = ['g','m','s','r','i'];

// Namen: het deel dat in de zoutnaam komt
const ZN_POS = {'Na^+':'natrium','K^+':'kalium','NH4^+':'ammonium','Mg^2+':'magnesium','Al^3+':'aluminium','Fe^2+':'ijzer(II)','Zn^2+':'zink','Fe^3+':'ijzer(III)','Cu^2+':'koper(II)','Ca^2+':'calcium','Ba^2+':'barium','Hg^2+':'kwik(II)','Pb^2+':'lood(II)','Hg^+':'kwik(I)','Ag^+':'zilver'};
const ZN_NEG = {'NO3^-':'nitraat','CH3COO^-':'acetaat','Cl^-':'chloride','Br^-':'bromide','I^-':'jodide','SO4^2-':'sulfaat','F^-':'fluoride','S^2-':'sulfide','OH^-':'hydroxide','SO3^2-':'sulfiet','CO3^2-':'carbonaat','PO4^3-':'fosfaat','O^2-':'oxide'};
// Ionen met een andere lading die leerlingen vaak verwarren (afleiders)
const Z_ANDERE_LADING = {'Fe^2+':'Fe^3+','Fe^3+':'Fe^2+','Cu^2+':'Cu^+','Hg^2+':'Hg^+','Pb^2+':'Pb^4+'};
const Z_LIJKT = {'SO4^2-':'SO3^2-','SO3^2-':'SO4^2-','NO3^-':'NO2^-','S^2-':'SO3^2-','CO3^2-':'HCO3^-','O^2-':'OH^-','OH^-':'O^2-'};
// Niet in de opgaven: kwik(I) (bestaat als Hg₂²⁺, formules als Hg₂Cl₂) en acetaat (schrijfwijze verschilt per methode)
const Z_POS_OPG = T45_POS.filter(c=>c!=='Hg^+');
const Z_NEG_OPG = T45_NEG.filter(a=>a!=='CH3COO^-');

/* ---------- Formules en namen ---------- */
function zDeel(f){ const i=f.indexOf('^'), m=/^(\d*)([+-])$/.exec(f.slice(i+1)); return {base:f.slice(0,i), q:m[1]?+m[1]:1, sign:m[2]}; }
function zIon(base,q,sign){ return base+'^'+(q>1?q:'')+sign; }
function zGgd(a,b){ return b?zGgd(b,a%b):a; }
function zSamengesteld(base){ const c=parseFormula(base); return Object.keys(c).length>1 || Object.values(c).some(n=>n>1); }
function zMet(base,n){ return n===1 ? base : zSamengesteld(base) ? '('+base+')'+n : base+n; }
function zAantal(c,a){ const qc=zDeel(c).q, qa=zDeel(a).q, k=qc*qa/zGgd(qc,qa); return {nc:k/qc, na:k/qa}; }
function zFormule(c,a){ const {nc,na}=zAantal(c,a); return zMet(zDeel(c).base,nc)+zMet(zDeel(a).base,na); }
function zNaam(c,a){ return ZN_POS[c]+ZN_NEG[a]; }
function zOplossing(c,a){ const n=zNaam(c,a); return n+(/[aeiou]$/.test(n)?'-':'')+'oplossing'; }
function zIonNaam(f){ return ZN_POS[f] ? ZN_POS[f]+'ion' : ZN_NEG[f] ? ZN_NEG[f]+'-ion' : fmtTxtIon(f); }
function fmtTxtIon(f){ return f; }
function zPaar(c,a){ return `${fmt(c)} en ${fmt(a)}`; }

/* ---------- Opgaven maken ---------- */
const Z_RONDE = {opzoek:8, snel:10, tabel:10, oplos:6, indamp:6, neerslag:5};
// Een zout kiezen met een bepaalde letter in de tabel, zodat de antwoorden gevarieerd zijn
function zKiesMet(letters){
  const opties=[]; Z_POS_OPG.forEach(c=>T45_NEG.forEach(a=>{ if(letters.includes(t45(c,a))) opties.push([c,a]); }));
  return pick(opties);
}
function zKiesOpzoek(){
  const x=Math.random(), L= x<.34?'g' : x<.68?'s' : x<.84?'m' : 'ri';
  return zKiesMet(L);
}
// Afleiders bij "uit welke ionen bestaat dit zout?"
function zIonAfleiders(c,a){
  const dc=zDeel(c), da=zDeel(a), {nc,na}=zAantal(c,a), uit=[];
  if(Z_ANDERE_LADING[c]) uit.push([Z_ANDERE_LADING[c],a]);
  else uit.push([zIon(dc.base,dc.q===1?2:dc.q-1,'+'),a]);
  uit.push([c,zIon(da.base,da.q===1?2:1,'-')]);
  if(na>1 && nc!==na) uit.push([zIon(dc.base,na,'+'),zIon(da.base,nc,'-')]);       // indexen gelezen als ladingen
  if(na>1) uit.push([c,zIon(zMet(da.base,na),da.q,'-')]);       // Cl₂⁻ in plaats van 2 Cl⁻
  if(nc>1) uit.push([zIon(zMet(dc.base,nc),dc.q,'+'),a]);
  if(Z_LIJKT[a]) uit.push([c,Z_LIJKT[a]]);
  const gezien=new Set([c+'|'+a]), goed=[];
  shuffle(uit).forEach(p=>{ const k=p.join('|'); if(!gezien.has(k)){ gezien.add(k); goed.push(k); } });
  while(goed.length<3){ const k=c+'|'+pick(T45_NEG); if(!gezien.has(k)){ gezien.add(k); goed.push(k); } }
  return goed.slice(0,3);
}
function zToonFormule(c,a){ return a!=='CH3COO^-' && c!=='Hg^+'; }
function zMaakOpzoek(stappen){
  const [c,a]=zKiesOpzoek(), metFormule=zToonFormule(c,a) && Math.random()<.5;
  const q={soort:'opzoek', c, a, metFormule, steps:[]};
  if(stappen) q.steps.push({t:'ionen', opts:shuffle([c+'|'+a, ...zIonAfleiders(c,a)]), goed:c+'|'+a});
  q.steps.push({t:'tab', goed:t45(c,a)});
  return q;
}
function zMaakWelke(){
  const [c,a]=zKiesMet('s'), fout=[];
  while(fout.length<3){ const p=zKiesMet('g'); if(!fout.some(x=>x[0]===p[0]&&x[1]===p[1]) && !(p[0]===c&&p[1]===a)) fout.push(p); }
  const opts=shuffle([[c,a],...fout]).map(p=>p.join('|'));
  return {soort:'welke', c, a, steps:[{t:'welke', opts, goed:c+'|'+a}]};
}
// Vergelijking: {L:[{c,f,st}], R:[...]}
function zVergOplos(c,a){ const {nc,na}=zAantal(c,a); return {L:[{c:1,f:zFormule(c,a),st:'s'}], R:[{c:nc,f:c,st:'aq'},{c:na,f:a,st:'aq'}]}; }
function zVergNeerslag(c,a){ const v=zVergOplos(c,a); return {L:v.R, R:v.L}; }
// Tegels: de goede stoffen plus een paar typische fouten
function zTegels(c,a,extra){
  const dc=zDeel(c), da=zDeel(a), {nc,na}=zAantal(c,a), uit=[zFormule(c,a),c,a];
  if(na>1) uit.push(zIon(zMet(da.base,na),da.q,'-'));
  else if(nc>1) uit.push(zIon(zMet(dc.base,nc),dc.q,'+'));
  uit.push(Z_ANDERE_LADING[c] || zIon(dc.base,dc.q===1?2:dc.q-1,'+'));
  (extra||[]).forEach(f=>uit.push(f));
  return shuffle([...new Set(uit)]);
}
function zKiesOplosbaar(){ const opties=[]; Z_POS_OPG.forEach(c=>Z_NEG_OPG.forEach(a=>{ if(t45(c,a)==='g') opties.push([c,a]); })); return pick(opties); }
function zMaakVerg(soort){
  // Liefst zouten met meer dan één ion van een soort (2 Cl⁻, 3 NO₃⁻ ...): daar zit de oefening
  let [c,a]=zKiesOplosbaar(); for(let i=0;i<3;i++){ const {nc,na}=zAantal(c,a); if(nc>1||na>1) break; [c,a]=zKiesOplosbaar(); }
  const v=zVergOplos(c,a);
  return {soort, c, a, steps:[{t:'verg', verg: soort==='oplos'? v : {L:v.R,R:v.L}, tegels:zTegels(c,a)}]};
}
// Neerslag: twee oplossingen (beide g) waarvan precies één nieuwe combinatie slecht oplosbaar is (soms geen)
function zMaakNeerslag(){
  const geen=Math.random()<.15;
  for(let poging=0;poging<2000;poging++){
    const c1=pick(Z_POS_OPG), c2=pick(Z_POS_OPG), a1=pick(Z_NEG_OPG), a2=pick(Z_NEG_OPG);
    if(c1===c2 || a1===a2 || t45(c1,a1)!=='g' || t45(c2,a2)!=='g') continue;
    const x=t45(c1,a2), y=t45(c2,a1);
    if(!'gs'.includes(x) || !'gs'.includes(y)) continue;
    const ns=(x==='s')+(y==='s');
    if(geen ? ns!==0 : ns!==1) continue;
    const [pc,pa]= x==='s'?[c1,a2] : y==='s'?[c2,a1] : [null,null];
    const ionen=[c1,a1,c2,a2];
    const steps=[{t:'kies', ionen, opts:shuffle([...ionen, ...zKiesAfleidIonen(c1,a1,c2,a2)])},
      {t:'welkeNeer', opts:shuffle([zFormule(c1,a2),zFormule(c2,a1)]).concat(['geen']), goed: pc?zFormule(pc,pa):'geen', paren:[[c1,a2],[c2,a1]]}];
    if(pc){ const tribune=ionen.filter(f=>f!==pc && f!==pa); steps.push({t:'verg', verg:zVergNeerslag(pc,pa), tegels:zTegels(pc,pa,tribune), tribune}); }
    return {soort:'neerslag', c1,a1,c2,a2, pc,pa, steps};
  }
  return zMaakNeerslagVast();
}
function zMaakNeerslagVast(){ const c1='Ag^+',a1='NO3^-',c2='Na^+',a2='Cl^-'; return {soort:'neerslag',c1,a1,c2,a2,pc:c1,pa:a2,steps:[{t:'kies',ionen:[c1,a1,c2,a2],opts:shuffle([c1,a1,c2,a2,...zKiesAfleidIonen(c1,a1,c2,a2),'Cl2^-'].slice(0,6))},{t:'welkeNeer',opts:['AgCl','NaNO3','geen'],goed:'AgCl',paren:[[c1,a2],[c2,a1]]},{t:'verg',verg:zVergNeerslag(c1,a2),tegels:zTegels(c1,a2,[c2,a1]),tribune:[c2,a1]}]}; }
function zKiesAfleidIonen(c1,a1,c2,a2){
  const uit=[], {na}=zAantal(c1,a1);
  // Een index die als deel van het ion is gelezen (Cl₂⁻), en een verkeerde lading
  const da=zDeel(a1); if(na>1) uit.push(zIon(zMet(da.base,na),da.q,'-'));
  const d2=zDeel(c2); uit.push(Z_ANDERE_LADING[c2] || zIon(d2.base,d2.q===1?2:d2.q-1,'+'));
  if(uit.length<2){ const d=zDeel(a2); uit.push(zIon(d.base,d.q===1?2:1,'-')); }
  return [...new Set(uit)].filter(f=>![c1,a1,c2,a2].includes(f)).slice(0,2);
}
function zMaakOpgave(level){
  if(level==='opzoek') return zMaakOpzoek(true);
  if(level==='snel') return Math.random()<.3 ? zMaakWelke() : zMaakOpzoek(false);
  // Klas 5: opzoeken met en zonder stappen in één onderdeel
  if(level==='tabel'){ const x=Math.random(); return x<.4 ? zMaakOpzoek(true) : x<.8 ? zMaakOpzoek(false) : zMaakWelke(); }
  if(level==='neerslag') return zMaakNeerslag();
  return zMaakVerg(level);
}
function zNieuw(q){ q.i=0; q.fout=false; q.steps.forEach(s=>{ s.tries=0; s.fase='ask'; s.msg=null; s.mis=[]; s.sel=[]; s.tok=[]; s.ok=null; }); return q; }

/* ---------- Ronde ---------- */
function zoutStart(t,level,herhaal){
  let qs;
  if(herhaal) qs=herhaal.map(q=>zNieuw(JSON.parse(JSON.stringify(q))));
  else { qs=[]; const sleutels=new Set(); let n=0;
    while(qs.length<Z_RONDE[level] && n++<200){ const q=zMaakOpgave(level), k=[q.soort,q.c,q.a,q.c1,q.c2,q.a1,q.a2].join('|'); if(sleutels.has(k)) continue; sleutels.add(k); qs.push(zNieuw(q)); } }
  S.zout={topic:t, level, qs, cur:0, klaar:0};
  go({name:'zout',topic:t});
}
// Bolletjes per stap: groen in één keer goed, oranje goed na een tip, rood fout, open rondje nu bezig.
// wanneer: 2 opgave al gemaakt, 1 nu bezig, 0 nog niet. Neerslag zonder neerslag heeft maar twee stappen.
// Een neerslagopgave toont altijd drie bolletjes tot hij af is, anders verraadt een groepje van twee dat er geen neerslag ontstaat.
function zStapBol(q,wanneer){
  const af = wanneer===2 || (wanneer===1 && q.i===q.steps.length-1 && q.steps[q.i].fase==='fb');
  const n = q.soort==='neerslag' && !af ? 3 : q.steps.length;
  return Array.from({length:n},(_,k)=>{ const s=q.steps[k];
    if(!wanneer || !s) return '';
    return s.ok===false?'f' : s.ok===true?(s.tries?'h':'g') : wanneer===1&&k===q.i?'n' : ''; });
}
function zCur(){ const Z=S.zout; return Z && Z.qs[Z.cur]; }
function zStap(){ const q=zCur(); return q && q.steps[q.i]; }
// Eerste antwoord telt; goed na een fout telt als "met hint" (zoals bij de andere oefeningen)
function zTel(s,ok){ const t=S.zout.topic; if(s.tries===0) count(ok,t); else if(ok && s.tries===1 && !s.hintGeteld){ hintFix(t); s.hintGeteld=true; } }
function zKlaarStap(ok){
  const q=zCur(), s=zStap(); s.fase='fb'; s.ok=ok; if(!ok) q.fout=true;
  save(); render(); if(!ok) shakeCard();
}
function zKies(arg){
  const s=zStap(); if(!s || s.fase!=='ask' || s.mis.includes(arg)) return;
  const ok = arg===s.goed;
  zTel(s,ok);
  if(ok){ if(s.tries) zCur().fout=true; return zKlaarStap(true); }
  s.mis.push(arg); s.tries++;
  if(s.tries>=2){ s.gekozen=arg; return zKlaarStap(false); }
  zCur().fout=true; s.msg=zHint(s,arg); save(); render(); shakeCard();
}
function zVolgende(){
  const Z=S.zout, q=zCur(), s=zStap(); if(!s || s.fase!=='fb') return;
  // Bij neerslag: is er geen neerslag, dan is de opgave na stap 2 klaar
  if(q.i<q.steps.length-1){ q.i++; transition('next',()=>{ save(); render({fresh:true}); }); return; }
  if(!q.fout) Z.klaar++;
  Z.cur++;
  if(Z.cur>=Z.qs.length){ zVgOpslaan(Z); S.screen={name:'zout',topic:Z.topic}; }
  transition(Z.cur>=Z.qs.length?'fwd':'next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
function zVgOpslaan(Z){
  if(!S.zoutVg) S.zoutVg={};
  const k=Z.topic+':'+Z.level, v=S.zoutVg[k]||(S.zoutVg[k]={rondes:0,goed:0,tot:0,best:0});
  v.rondes++; v.goed+=Z.klaar; v.tot+=Z.qs.length; v.best=Math.max(v.best,Math.round(Z.klaar/Z.qs.length*100));
}

/* ---------- Ionen aantikken (neerslag stap 1) ---------- */
function zToggle(f){ const s=zStap(); if(!s || s.fase!=='ask') return; const i=s.sel.indexOf(f); if(i<0) s.sel.push(f); else s.sel.splice(i,1); save(); render({still:true}); }
function zKiesCheck(){
  const s=zStap(); if(!s || s.fase!=='ask') return;
  const mist=s.ionen.filter(f=>!s.sel.includes(f)), teveel=s.sel.filter(f=>!s.ionen.includes(f)), ok=!mist.length && !teveel.length;
  zTel(s,ok);
  if(ok){ if(s.tries) zCur().fout=true; return zKlaarStap(true); }
  s.tries++; zCur().fout=true;
  if(s.tries>=2) return zKlaarStap(false);
  const q=zCur();
  s.msg = teveel.length ? `${teveel.map(fmt).join(' en ')} ${teveel.length>1?'zitten':'zit'} niet in deze oplossingen. Kijk goed naar de lading en naar de getallen in de formule: een klein getal onderaan is geen deel van het ion.`
    : `Je mist nog ${mist.length===1?'een ion':mist.length+' ionen'}. In elke oplossing zitten twee soorten ionen: ${h(zNaam(q.c1,q.a1))} en ${h(zNaam(q.c2,q.a2))}.`;
  save(); render({still:true}); shakeCard();
}

/* ---------- Vergelijking bouwen met tegels ---------- */
const Z_TEKEN = {'+':'+','>':'→'};
function zTok(arg){ const s=zStap(); if(!s || s.fase!=='ask') return; if(s.tok.length>=30) return; s.tok.push(arg); s.msg=null; save(); render({still:true}); }
function zTokTerug(){ const s=zStap(); if(!s || s.fase!=='ask') return; s.tok.pop(); s.msg=null; save(); render({still:true}); }
function zTokWis(){ const s=zStap(); if(!s || s.fase!=='ask') return; s.tok=[]; s.msg=null; save(); render({still:true}); }
// Tekens → {L,R} of {fout:'...'}
function zLeesVerg(tok){
  const pijlen=tok.filter(x=>x==='>').length;
  if(!tok.length) return {fout:'Tik eerst tegels aan om de vergelijking te maken.'};
  if(pijlen===0) return {fout:'Er staat nog geen pijl in je vergelijking.'};
  if(pijlen>1) return {fout:'Een vergelijking heeft maar één pijl.'};
  const p=tok.indexOf('>'), kant=d=>{
    const termen=[[]]; d.forEach(x=>{ if(x==='+') termen.push([]); else termen[termen.length-1].push(x); });
    return termen;
  };
  const uit={};
  for(const [naam,d] of [['L',tok.slice(0,p)],['R',tok.slice(p+1)]]){
    const termen=kant(d), lijst=[];
    if(termen.length===1 && !termen[0].length) return {fout:`${naam==='L'?'Links':'Rechts'} van de pijl staat nog niets.`};
    for(const t of termen){
      if(!t.length) return {fout:'Er staat een + zonder stof ernaast.'};
      const f=t.filter(x=>x.startsWith('f:')), c=t.filter(x=>x.startsWith('c:')), st=t.filter(x=>x.startsWith('st:'));
      if(f.length===0) return {fout:'Er staat een coëfficiënt of toestand zonder deeltje.'};
      if(f.length>1) return {fout:'Tussen twee stoffen hoort een +.'};
      if(c.length>1 || st.length>1) return {fout:'Per deeltje één coëfficiënt en één toestand. Schrijf zo: coëfficiënt, formule, toestand. Bijvoorbeeld 2 Cl⁻(aq).'};
      const fi=t.indexOf(f[0]);
      if((c.length && t.indexOf(c[0])>fi) || (st.length && t.indexOf(st[0])<fi)) return {fout:'Zet de coëfficiënt vóór de formule en de toestand erachter. Bijvoorbeeld 2 Cl⁻(aq).'};
      lijst.push({c:c.length?+c[0].slice(2):1, f:f[0].slice(2), st:st.length?st[0].slice(3):null});
    }
    uit[naam]=lijst;
  }
  return uit;
}
function zZoutVan(verg){ return verg.L.concat(verg.R).find(x=>x.st==='s').f; }
// Nakijken: geeft null (goed) of een tip
function zKijkVerg(s,soort,u){
  const e=s.verg, set=l=>l.map(x=>x.f).sort().join('|'), alle=u.L.concat(u.R), zout=zZoutVan(e);
  const ionen=e.L.concat(e.R).filter(x=>x.f!==zout).map(x=>x.f);
  const bekend=new Set(e.L.concat(e.R).map(x=>x.f));
  // 1. Welke stoffen
  const tribune=alle.filter(x=>(s.tribune||[]).includes(x.f));
  if(tribune.length) return `${[...new Set(tribune.map(x=>fmt(x.f)))].join(' en ')} doe${tribune.length>1?'n':'t'} niet mee: ${tribune.length>1?'dat zijn':'dat is een'} tribune-ion${tribune.length>1?'en':''}. Die laat je weg uit de neerslagvergelijking.`;
  const vreemd=alle.find(x=>!bekend.has(x.f));
  if(vreemd){
    const d=zDeel(vreemd.f), echt=ionen.find(f=>{ const g=zDeel(f); return g.sign===d.sign && (vreemd.f.replace(/[()]/g,'').startsWith(g.base.replace(/[()]/g,''))); });
    if(echt && zDeel(echt).q===d.q) return `${fmt(vreemd.f)} bestaat niet. In ${fmt(zout)} zitten losse ${fmt(echt)}-ionen. Schrijf er een getal voor, bijvoorbeeld 2 ${fmt(echt)}.`;
    if(echt) return `Kijk naar de lading. In ${h(zNaamF(zout))} zit het ${h(zIonNaam(echt))}. Welke lading heeft dat ion?`;
    return `${fmt(vreemd.f)} hoort niet in deze vergelijking.`;
  }
  if(set(u.L)===set(e.R) && set(u.R)===set(e.L)) return soort==='oplos' ? 'Andersom: bij oplossen staat het vaste zout links van de pijl en de ionen rechts.'
    : soort==='indamp' ? 'Andersom: bij indampen ontstaat het vaste zout. De ionen staan links, het zout rechts.' : 'Andersom: de ionen staan links, de neerslag rechts van de pijl.';
  const dubbel=alle.map(x=>x.f).find((f,i,a)=>a.indexOf(f)!==i);
  if(dubbel) return `${fmt(dubbel)} staat er twee keer in. Gebruik liever een getal ervoor.`;
  if(set(u.L)!==set(e.L) || set(u.R)!==set(e.R)){
    if(!alle.some(x=>x.f===zout)) return soort==='neerslag' ? 'De neerslag zelf ontbreekt nog: welk vast zout ontstaat er?' : 'Het vaste zout ontbreekt nog in je vergelijking.';
    if(ionen.some(f=>!alle.some(x=>x.f===f))) return 'Er ontbreekt nog een ion.';
    return 'Kijk welke stoffen links en welke rechts van de pijl horen.';
  }
  // 2. Toestanden
  if(alle.some(x=>!x.st)) return 'Achter elke stof hoort een toestandsaanduiding, zoals (s) of (aq).';
  if(alle.some(x=>x.st==='g')) return '(g) gebruik je voor een gas. Een vast zout krijgt (s), opgeloste ionen krijgen (aq).';
  if(alle.some(x=>x.st==='l')) return '(l) gebruik je voor een zuivere vloeistof, zoals water. Een vast zout krijgt (s), opgeloste ionen krijgen (aq).';
  if(alle.some(x=>x.f===zout && x.st!=='s')) return soort==='neerslag' ? 'Een neerslag is een vaste stof: (s).' : 'Het zout is hier een vaste stof: (s).';
  if(alle.some(x=>x.f!==zout && x.st!=='aq')) return 'Ionen die in water zijn opgelost, krijgen (aq).';
  // 3. Getallen
  const getal=f=>{ const x=alle.find(y=>y.f===f); return x?x.c:0; }, goedG=f=>e.L.concat(e.R).find(x=>x.f===f).c;
  const fs=[...bekend];
  if(fs.every(f=>getal(f)===goedG(f))) return null;
  const k=getal(zout)/goedG(zout);
  if(k>1 && Number.isInteger(k) && fs.every(f=>getal(f)===goedG(f)*k)) return 'Het klopt, maar gebruik de kleinste getallen die kunnen.';
  const ip=ionen.find(f=>zDeel(f).sign==='+'), im=ionen.find(f=>zDeel(f).sign==='-');
  return `De getallen kloppen nog niet. Hoeveel ${fmt(ip)} en hoeveel ${fmt(im)} zitten er in één ${fmt(zout)}? Tip: de ladingen samen zijn 0.`;
}
function zNaamF(f){ for(const c of T45_POS) for(const a of T45_NEG) if(zFormule(c,a)===f) return zNaam(c,a); return f; }
function zVergCheck(){
  const s=zStap(), q=zCur(); if(!s || s.fase!=='ask') return;
  const u=zLeesVerg(s.tok);
  if(u.fout){ s.msg=u.fout; s.vorm=true; save(); render({still:true}); shakeCard(); return; }   // vormfout: telt niet als poging
  const tip=zKijkVerg(s,q.soort,u), ok=!tip;
  zTel(s,ok);
  if(ok){ if(s.tries) q.fout=true; return zKlaarStap(true); }
  s.tries++; q.fout=true; s.msg=tip; s.vorm=false; save(); render({still:true}); shakeCard();
}
function zVergToon(){ const s=zStap(); if(!s || s.fase!=='ask' || s.tries<2) return; zKlaarStap(false); }

/* ---------- Hints en uitleg ---------- */
function zHint(s,arg){
  const q=zCur();
  if(s.t==='tab') return `Nog niet goed. Zoek in tabel 45A de rij van ${fmt(q.c)} (links) en de kolom van ${fmt(q.a)} (boven).`;
  if(s.t==='ionen'){ const [c,a]=arg.split('|'), dc=zDeel(c), da=zDeel(a);
    if(dc.base!==zDeel(q.c).base || da.base!==zDeel(q.a).base){
      if(Z_LIJKT[q.a]===a) return `Nog niet goed. Kijk goed naar de naam: ${h(ZN_NEG[q.a])} is ${fmt(q.a)}.`;
      return 'Nog niet goed. Een klein getal onderaan in de formule zegt hoeveel ionen er zijn. Het hoort niet bij het ion zelf.'; }
    return `Nog niet goed. Kijk naar de lading van de ionen. ${ZN_POS[q.c].includes('(')?`De romeinse cijfers in ${h(ZN_POS[q.c])} geven de lading van het positieve ion.`:'Zoek de lading op in de ionentabel.'}`; }
  if(s.t==='welke') return 'Nog niet goed. Zoek bij elk zout de positieve en negatieve ionen op in tabel 45A. Zoek een s.';
  if(s.t==='welkeNeer') return 'Nog niet goed. Bekijk de twee nieuwe combinaties in tabel 45A. Staat er een s, dan slaat dat zout neer.';
  return 'Nog niet goed.';
}
function zUitleg(q,s){
  if(s.t==='tab'){ const b=T45_BET[s.goed]; return `In tabel 45A staat bij ${zPaar(q.c,q.a)} een <b>${s.goed}</b>: ${b[0]} (${b[1]}).`; }
  if(s.t==='ionen'){ const {nc,na}=zAantal(q.c,q.a); return `${h(cap(zNaam(q.c,q.a)))} bestaat uit ${zIonNaamH(q.c)} en ${zIonNaamH(q.a)}${nc>1||na>1?`, in de verhouding ${nc} : ${na}. Zo is de lading samen 0`:''}.`; }
  if(s.t==='welke') return `${h(cap(zNaam(q.c,q.a)))} (${zPaar(q.c,q.a)}) heeft in tabel 45A een <b>s</b>: slecht oplosbaar. De andere zouten hebben een g.`;
  if(s.t==='kies') return `In het mengsel zitten de ionen van allebei de oplossingen: ${q.steps[0].ionen.map(fmt).join(', ')}.`;
  if(s.t==='welkeNeer'){ const r=s.paren.map(([c,a])=>`${fmt(zFormule(c,a))}: ${t45(c,a)==='s'?'<b>s</b>, slaat neer':'<b>g</b>, blijft opgelost'}`).join(' · ');
    return `De nieuwe combinaties in tabel 45A: ${r}.${s.goed==='geen'?' Er ontstaat dus geen neerslag.':''}`; }
  if(s.t==='verg'){
    if(q.soort==='neerslag') return `Alleen de ionen die de neerslag vormen staan in de vergelijking. ${s.tribune.map(fmt).join(' en ')} ${s.tribune.length>1?'blijven':'blijft'} opgelost: tribune-ionen.`;
    const {nc,na}=zAantal(q.c,q.a);
    return `In één ${fmt(zFormule(q.c,q.a))} zitten ${nc} ${fmt(q.c)} en ${na} ${fmt(q.a)}. ${q.soort==='oplos'?'Het vaste zout (s) valt uiteen in opgeloste ionen (aq).':'Bij indampen verdampt het water en blijft het vaste zout (s) over.'}`;
  }
  return '';
}
function zIonNaamH(f){ return `${h(zIonNaam(f))} (${fmt(f)})`; }

/* ---------- Weergave ---------- */
const Z_NIVEAU_TEGEL = {tabel:'45A', opzoek:'45A', snel:'g/s', oplos:'(aq)', indamp:'(s)', neerslag:'AgCl'};
function vZoutMenu(t){
  const T=TOPICS[t];
  return `${vTopicHead(t)}
  <button class="btn ghost wide" data-act="zoutTabel" data-arg="${t}">Tabel 45A in de app bekijken</button>
  <div class="cards">${T.levels.map(([id,titel,uitleg],i)=>{ const v=(S.zoutVg||{})[t+':'+id];
    return `<button class="card" data-act="zoutStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(Z_NIVEAU_TEGEL[id])}</span><span class="body"><h3>${h(titel)}</h3><p>${h(uitleg)}</p>${v?`<p><span class="pill good">beste ronde ${v.best}%</span></p>`:''}</span><span class="chev">${ICON.chev}</span></button>`; }).join('')}</div>
  <p class="help">Zoek op in je Binas, tabel 45A. Lukt het niet? Dan krijg je een hint en nog een kans.</p>`;
}
function zFormuleHTML(f){ return `<span class="zf">${fmt(f)}</span>`; }
function zTokHTML(x){
  if(x.startsWith('f:')) return zFormuleHTML(x.slice(2));
  if(x.startsWith('c:')) return `<span class="zc">${x.slice(2)}</span>`;
  if(x.startsWith('st:')) return `<span class="zs">(${x.slice(3)})</span>`;
  return `<span class="zo">${Z_TEKEN[x]}</span>`;
}
// Tegels per stof bij elkaar houden (getal, formule, toestand), zodat een regel nooit midden in een stof afbreekt
function zTokenRij(tok){
  let uit='', term='';
  const sluit=()=>{ if(term){ uit+=`<span class="zterm">${term}</span>`; term=''; } };
  tok.forEach(x=>{ if(x==='+'||x==='>'){ sluit(); uit+=zTokHTML(x); } else term+=zTokHTML(x); });
  sluit(); return uit;
}
function zVergHTML(v){ const term=x=>`<span class="zterm">${x.c>1?`<span class="zc">${x.c}</span>`:''}${zFormuleHTML(x.f)}<span class="zs">(${x.st})</span></span>`; return `<span class="zeq">${v.L.map(term).join('<span class="zo">+</span>')}<span class="zo">→</span>${v.R.map(term).join('<span class="zo">+</span>')}</span>`; }
function zVraag(q,s){
  const naam=h(zNaam(q.c||'Na^+',q.a||'Cl^-'));
  if(s.t==='ionen') return {ask:'Uit welke ionen bestaat dit zout?', big: q.metFormule? `<div class="big">${fmt(zFormule(q.c,q.a))}</div><p class="sub-note">${naam}</p>` : `<div class="big name">${naam}</div>`};
  if(s.t==='tab') return {ask:`Hoe lost dit zout op in water? Zoek op in tabel 45A.`, big: q.metFormule? `<div class="big">${fmt(zFormule(q.c,q.a))}</div>` : `<div class="big name">${naam}</div>${q.steps.length>1?`<p class="sub-note">${zPaar(q.c,q.a)}</p>`:''}`};
  if(s.t==='welke') return {ask:'Welk zout is slecht oplosbaar?', big:''};
  if(s.t==='kies'||s.t==='welkeNeer'){ const sit=`<p class="zsit">Je giet <b>${h(zOplossing(q.c1,q.a1))}</b> bij <b>${h(zOplossing(q.c2,q.a2))}</b>.</p>`;
    return {ask: s.t==='kies'?'Tik alle ionen aan die in het mengsel zitten.':'Welk zout slaat neer? Zoek op in tabel 45A.', big:sit}; }
  if(s.t==='verg'){
    if(q.soort==='neerslag') return {ask:'Maak de neerslagvergelijking. Zet alleen de deeltjes erin die meedoen.', big:`<p class="zsit">${fmt(zFormule(q.pc,q.pa))} slaat neer.</p>`};
    return q.soort==='oplos' ? {ask:'Maak de oplosvergelijking.', big:`<p class="zsit"><b>${h(cap(zNaam(q.c,q.a)))}</b> lost op in water.</p>`}
      : {ask:'Maak de indampvergelijking.', big:`<p class="zsit">Je dampt <b>${h(zOplossing(q.c,q.a))}</b> in.</p>`};
  }
  return {ask:'',big:''};
}
function zKnop(arg,inhoud,s,i){
  const fb=s.fase==='fb', fout=s.mis.includes(arg)||(fb&&s.gekozen===arg), goed=fb&&arg===s.goed;
  return `<button class="opt name${fout?' wrong':goed?' right pop':''}" data-act="zoutKies" data-arg="${h(arg)}" ${fb||fout?'disabled':''}><span class="k">${i+1}</span><span class="t">${inhoud}</span></button>`;
}
function vZoutStap(q,s){
  const fb=s.fase==='fb';
  if(s.t==='tab') return `<div class="opts long zopts">${T45_KNOP.map((k,i)=>zKnop(k,`<b class="zlet">${k}</b> ${h(T45_BET[k][0])}`,s,i)).join('')}</div>`;
  if(s.t==='ionen') return `<div class="opts long">${s.opts.map((o,i)=>{ const [c,a]=o.split('|'); return zKnop(o,zPaar(c,a),s,i); }).join('')}</div>`;
  if(s.t==='welke') return `<div class="opts long">${s.opts.map((o,i)=>{ const [c,a]=o.split('|'); return zKnop(o,`${h(zNaam(c,a))} <span class="muted">${fmt(zFormule(c,a))}</span>`,s,i); }).join('')}</div>`;
  if(s.t==='welkeNeer') return `<div class="opts long">${s.opts.map((o,i)=>zKnop(o,o==='geen'?'Er ontstaat geen neerslag':fmt(o),s,i)).join('')}</div>`;
  if(s.t==='kies') return `<div class="zchips" role="group" aria-label="Ionen">${s.opts.map(f=>{ const aan=s.sel.includes(f), cls=fb?(s.ionen.includes(f)?' goed':aan?' fout':''):'';
      return `<button class="zchip${cls}" data-act="zoutToggle" data-arg="${h(f)}" aria-pressed="${aan}" ${fb?'disabled':''}>${fmt(f)}</button>`; }).join('')}</div>
    ${fb?'':`<button class="btn wide" data-act="zoutKiesCheck" ${s.sel.length?'':'disabled'}>Controleer</button>`}`;
  if(s.t==='verg'){
    const lijn=`<div class="zline${fb?(s.ok?' goed':' fout'):''}" aria-live="polite" aria-label="Jouw vergelijking">${s.tok.length?zTokenRij(s.tok):'<span class="zleeg">Tik hieronder de tegels aan</span>'}</div>`;
    if(fb) return lijn + (s.ok?'':`<p class="zjuist-l">Zo is het goed:</p><div class="zline goed">${zVergHTML(s.verg).replace(/^<span class="zeq">|<\/span>$/g,'')}</div>`);
    const tegel=(arg,inhoud,label)=>`<button class="ztegel" data-act="zoutTok" data-arg="${h(arg)}" aria-label="${h(label)}">${inhoud}</button>`;
    return `${lijn}
    <div class="zgereed"><button class="btn ghost small" data-act="zoutTerug" ${s.tok.length?'':'disabled'}>⌫ Wis laatste</button><button class="btn ghost small" data-act="zoutWis" ${s.tok.length?'':'disabled'}>Alles wissen</button></div>
    <div class="zbank">
      <div class="zrij"><span class="zrij-l">Deeltjes</span>${s.tegels.map(f=>tegel('f:'+f,fmt(f),fmtTxt(f.replace('^',' ')))).join('')}</div>
      <div class="zrij"><span class="zrij-l">Coëfficiënt</span>${['2','3','4'].map(n=>tegel('c:'+n,n,'coëfficiënt '+n)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Toestand</span>${['s','l','g','aq'].map(x=>tegel('st:'+x,'('+x+')','toestand '+x)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Teken</span>${tegel('+','+','plus')}${tegel('>','→','pijl')}</div>
    </div>
    <button class="btn wide" data-act="zoutCheck" ${s.tok.length?'':'disabled'}>Controleer</button>
    ${s.tries>=2?'<button class="idk" data-act="zoutToon">Laat het goede antwoord zien</button>':''}`;
  }
  return '';
}
function vZout(){
  const Z=S.zout, T=TOPICS[Z.topic], lv=T.levels.find(l=>l[0]===Z.level);
  if(Z.cur>=Z.qs.length){
    const i=T.levels.findIndex(l=>l[0]===Z.level), volg=T.levels[i+1], fout=Z.qs.filter(q=>q.fout).length;
    return `${backBtn('Oefenkeuzes','topic',Z.topic)}
      <h1 class="title-l">${h(lv[1])}: klaar</h1>
      <div class="score"><span class="n"><span data-count="${Z.klaar}">${Z.klaar}</span>/${Z.qs.length}</span><span class="muted">in één keer goed</span></div>
      <div class="btns">
        ${fout?`<button class="btn lime wide" data-act="zoutHerhaal">Oefen je ${fout} fout${fout>1?'en':''} opnieuw</button>`:''}
        ${volg?`<button class="btn wide" data-act="zoutStart" data-arg="${Z.topic}|${volg[0]}">Volgende: ${h(volg[1])}</button>`:''}
        <div class="btns row"><button class="btn ghost wide" data-act="zoutStart" data-arg="${Z.topic}|${Z.level}">Nieuwe ronde</button><button class="btn ghost wide" data-act="topic" data-arg="${Z.topic}">Oefenkeuzes</button></div>
      </div>`;
  }
  const q=zCur(), s=zStap(), v=zVraag(q,s), fb=s.fase==='fb';
  // Neerslag: altijd "van 3", anders verraadt "van 2" al bij stap 1 dat er geen neerslag ontstaat
  const stapTxt = q.steps.length>1 ? `<p class="zstap">Stap ${q.i+1} van ${q.soort==='neerslag'?3:q.steps.length}</p>` : '';
  let fbHTML='';
  if(fb){
    const laatste=q.i===q.steps.length-1, verder= laatste ? (Z.cur===Z.qs.length-1?'Bekijk je score':'Volgende opgave') : 'Volgende stap';
    fbHTML=`<div class="fb ${s.ok?'good':'bad'}" role="status"><strong>${s.ok?TICK+(s.tries?'Goed, met hint':'Goed!'):'Nog niet goed'}</strong><p>${zUitleg(q,s)}</p></div>
      <button class="btn wide" data-act="zoutVolgende" data-autofocus>${verder}</button>`;
  } else if(s.msg) fbHTML=`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`;
  const tot=Z.qs.length, pct=Z.cur/tot*100;
  return `<div class="qhead">${backBtn('Oefenkeuzes','topic',Z.topic)}<span class="prog" aria-label="Opgave ${Z.cur+1} van ${tot}">${Z.cur+1}/${tot}</span></div>
  ${bolletjes(Z.qs.map((x,i)=>zStapBol(x,i<Z.cur?2:i===Z.cur?1:0)),fb?Z.cur:-1)}
  <div class="qcard zcard" id="qcard">
    ${stapTxt}
    <p class="ask">${v.ask}</p>
    ${v.big}
    ${s.msg&&!fb&&s.t==='verg'?fbHTML:''}
    ${vZoutStap(q,s)}
    ${s.t!=='verg'||fb?fbHTML:''}
  </div>`;
}
// Kopie van tabel 45A, om te laten zien en te controleren
function vZoutTabel(t){
  const kleur=x=>`<td class="zt-${x}">${x}</td>`;
  return `${backBtn('Oefenkeuzes','topic',t)}
  <h1 class="title-l">Tabel 45A: zouten in water</h1>
  <p class="lead">Kopie van Binas tabel 45A (6e editie), bij kamertemperatuur. Positieve ionen links, negatieve ionen boven.</p>
  <div class="zt-wrap" tabindex="0" role="region" aria-label="Tabel 45A, scrol opzij"><table class="zt">
    <thead><tr><th scope="col"></th>${T45_NEG.map(a=>`<th scope="col">${fmt(a)}</th>`).join('')}</tr></thead>
    <tbody>${T45_POS.map(c=>`<tr><th scope="row">${c==='Hg^+'?`${fmt(c)} <small>(${fmt('Hg2^2+')})</small>`:fmt(c)}</th>${T45_NEG.map(a=>kleur(t45(c,a))).join('')}</tr>`).join('')}</tbody>
  </table></div>
  <ul class="zt-leg">${T45_KNOP.map(k=>`<li><span class="zt-${k}">${k}</span> ${h(T45_BET[k][0])}: ${h(T45_BET[k][1])}</li>`).join('')}</ul>`;
}

Object.assign(ACT,{
  zoutStart:arg=>{ const [t,l]=arg.split('|'); zoutStart(t,l); },
  zoutHerhaal:()=>{ const Z=S.zout; zoutStart(Z.topic,Z.level,Z.qs.filter(q=>q.fout)); },
  zoutTabel:t=>go({name:'zouttab',topic:t}),
  zoutKies:arg=>zKies(arg),
  zoutVolgende:()=>zVolgende(),
  zoutToggle:f=>zToggle(f),
  zoutKiesCheck:()=>zKiesCheck(),
  zoutTok:x=>zTok(x),
  zoutTerug:()=>zTokTerug(),
  zoutWis:()=>zTokWis(),
  zoutCheck:()=>zVergCheck(),
  zoutToon:()=>zVergToon()
});
