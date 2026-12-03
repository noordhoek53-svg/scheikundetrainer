'use strict';
/* Deel "zuurbase" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/zuurbase-reacties.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   ZUUR-BASEREACTIES (klas 5): reactievergelijkingen opstellen in de volgorde van de les
   =========================================================
   Eigen deel "zuurbase", pas geladen als een leerling dit onderwerp opent. Gebruikt uit deel "zouten":
   zLeesVerg (tegels lezen), zTokenRij en zVergHTML (vergelijking tonen). De opmaak is die van de zouten.
   Drie niveaus (TOPICS[t].levels):
   - deeltjes: welke deeltjes zitten er in één oplossing?
   - zuurbase: twee oplossingen → deeltjes aantikken → het zuur en de base aanwijzen (Binas tabel 49)
   - reactie:  dezelfde twee stappen en dan de reactievergelijking maken met tegels
   Vakinhoud (Binas tabel 49, 6e editie) en schrijfwijzen zoals gangbaar op havo/vwo:
   - Sterke zuren (HCl, HNO₃, H₂SO₄) staan in water hun H⁺ af. Verdund zwavelzuur: H₃O⁺, HSO₄⁻ en SO₄²⁻
     (HSO₄⁻ is een zwak zuur); daarom komt zwavelzuur alleen voor bij het niveau "deeltjes".
   - Zwakke zuren en basen (CH₃COOH, HCOOH, H₂C₂O₄, H₃PO₄, NH₃) schrijf je als molecuul.
   - Meerwaardig: met een OVERMAAT sterke base staat een meerwaardig zuur al zijn H⁺ af
     (H₂C₂O₄ + 2 OH⁻ → C₂O₄²⁻ + 2 H₂O; H₃PO₄ + 3 OH⁻ → PO₄³⁻ + 3 H₂O). Met een OVERMAAT sterk zuur
     neemt CO₃²⁻ twee H⁺ op: 2 H₃O⁺ + CO₃²⁻ → CO₂ + 3 H₂O. Bij "overmaat" staat dat in de opgave.
   - H₂CO₃ valt uiteen in CO₂ + H₂O; H₂CO₃(aq) wordt ook goed gerekend (zoals bij zuren en basen klas 5).
     CO₂ mag (g) of (aq) zijn.
   - Cl⁻, NO₃⁻ en SO₄²⁻ zijn zulke zwakke basen dat ze hier niet reageren (tribune-ionen).
   - Na⁺, K⁺, Ca²⁺ en Ba²⁺ zijn geen zuur en geen base.
   Bewust weggelaten: zwak zuur + zwakke base (pijl of evenwicht?) en combinaties die een neerslag geven
   (zwavelzuur, fosforzuur of oxaalzuur met kalkwater of barytwater). */

/* ---------- Deeltjes en hun rol ----------
   h: hoeveel H⁺ het deeltje hier afstaat (zuur) of opneemt (base); prod: wat er na 1, 2, 3 H⁺ van over is */
const ZBR_ZUUR = {
  'H3O^+':      {sterk:true,  h:1, prod:['H2O'],                        tekst:'H₃O⁺ is het sterkste zuur dat in water kan bestaan.'},
  'CH3COOH':    {sterk:false, h:1, prod:['CH3COO^-'],                   tekst:'CH₃COOH is een zwak zuur (Kz = 1,7·10⁻⁵).'},
  'HCOOH':      {sterk:false, h:1, prod:['HCOO^-'],                     tekst:'HCOOH is een zwak zuur (Kz = 1,8·10⁻⁴).'},
  'CH3CH2COOH': {sterk:false, h:1, prod:['CH3CH2COO^-'],                tekst:'CH₃CH₂COOH is een zwak zuur (Kz = 1,4·10⁻⁵).'},
  'CH3CHOHCOOH':{sterk:false, h:1, prod:['CH3CHOHCOO^-'],               tekst:'CH₃CHOHCOOH is een zwak zuur (Kz = 1,4·10⁻⁴).'},
  'C6H5COOH':   {sterk:false, h:1, prod:['C6H5COO^-'],                  tekst:'C₆H₅COOH is een zwak zuur (Kz = 6,3·10⁻⁵).'},
  'HF':         {sterk:false, h:1, prod:['F^-'],                        tekst:'HF is een zwak zuur (Kz = 6,3·10⁻⁴).'},
  'HNO2':       {sterk:false, h:1, prod:['NO2^-'],                      tekst:'HNO₂ is een zwak zuur (Kz = 5,6·10⁻⁴).'},
  'NH4^+':      {sterk:false, h:1, prod:['NH3'],                        tekst:'NH₄⁺ is een zwak zuur (Kz = 5,6·10⁻¹⁰).'},
  'H2C2O4':     {sterk:false, h:2, prod:['HC2O4^-','C2O4^2-'],          tekst:'H₂C₂O₄ is een zwak, tweewaardig zuur (Kz = 5,6·10⁻² en 1,6·10⁻⁴).', waardig:'tweewaardig'},
  'H3PO4':      {sterk:false, h:3, prod:['H2PO4^-','HPO4^2-','PO4^3-'], tekst:'H₃PO₄ is een zwak, driewaardig zuur (Kz = 6,9·10⁻³, 6,2·10⁻⁸ en 4,8·10⁻¹³).', waardig:'driewaardig'},
  'H3C6H5O7':   {sterk:false, h:3, prod:['H2C6H5O7^-','HC6H5O7^2-','C6H5O7^3-'], tekst:'H₃C₆H₅O₇ (citroenzuur) is een zwak, driewaardig zuur (Kz = 7,4·10⁻⁴, 1,7·10⁻⁵ en 4,0·10⁻⁷).', waardig:'driewaardig'}
};
const ZBR_BASE = {
  'OH^-':        {sterk:true,  h:1, prod:['H2O'],                          tekst:'OH⁻ is een sterke base.'},
  'NH3':         {sterk:false, h:1, prod:['NH4^+'],                        tekst:'NH₃ is een zwakke base (Kb = 1,8·10⁻⁵).'},
  'CH3NH2':      {sterk:false, h:1, prod:['CH3NH3^+'],                     tekst:'CH₃NH₂ is een zwakke base (Kb = 4,6·10⁻⁴).'},
  'CH3COO^-':    {sterk:false, h:1, prod:['CH3COOH'],                      tekst:'CH₃COO⁻ is een zwakke base (Kb = 5,8·10⁻¹⁰).'},
  'HCOO^-':      {sterk:false, h:1, prod:['HCOOH'],                        tekst:'HCOO⁻ is een zwakke base (Kb = 5,6·10⁻¹¹).'},
  'CH3CH2COO^-': {sterk:false, h:1, prod:['CH3CH2COOH'],                   tekst:'CH₃CH₂COO⁻ is een zwakke base (Kb = 7,4·10⁻¹⁰).'},
  'F^-':         {sterk:false, h:1, prod:['HF'],                           tekst:'F⁻ is een zwakke base (Kb = 1,6·10⁻¹¹).'},
  'NO2^-':       {sterk:false, h:1, prod:['HNO2'],                         tekst:'NO₂⁻ is een zwakke base (Kb = 1,8·10⁻¹¹).'},
  'HCO3^-':      {sterk:false, h:1, prod:['H2CO3'],                        tekst:'HCO₃⁻ is een zwakke base (Kb = 2,2·10⁻⁸).', ookZuur:'4,7·10⁻¹¹'},
  'CO3^2-':      {sterk:false, h:2, prod:['HCO3^-','H2CO3'],               tekst:'CO₃²⁻ is een zwakke, tweewaardige base (Kb = 2,1·10⁻⁴ en 2,2·10⁻⁸).', waardig:'tweewaardig'},
  'C2O4^2-':     {sterk:false, h:2, prod:['HC2O4^-','H2C2O4'],             tekst:'C₂O₄²⁻ is een zwakke, tweewaardige base (Kb = 6,3·10⁻¹¹ en 1,8·10⁻¹³).', waardig:'tweewaardig'},
  'HPO4^2-':     {sterk:false, h:2, prod:['H2PO4^-','H3PO4'],              tekst:'HPO₄²⁻ is een zwakke base die twee H⁺ kan opnemen (Kb = 1,6·10⁻⁷ en 1,4·10⁻¹²).', waardig:'tweewaardig', ookZuur:'4,8·10⁻¹³'},
  'PO4^3-':      {sterk:false, h:3, prod:['HPO4^2-','H2PO4^-','H3PO4'],    tekst:'PO₄³⁻ is een driewaardige base (Kb = 2,1·10⁻², 1,6·10⁻⁷ en 1,4·10⁻¹²).', waardig:'driewaardig'}
};
const ZBR_HEEL_ZWAK = ['Cl^-','Br^-','I^-','NO3^-','ClO4^-','SO4^2-'];   // basen die hier niet reageren
const ZBR_GEEN = ['Na^+','K^+','Ca^2+','Ba^2+'];   // geen zuur en geen base

/* ---------- De oplossingen ----------
   naam (in een zin), deeltjes (zonder water), uitleg, af: afleiders bij stap 1 met hun tip */
const ZBR_ZWAK_TIP = (naam,soort)=>`${naam} is een <b>${soort==='zuur'?'zwak zuur':'zwakke base'}</b> (Binas tabel 49). Het ${soort==='zuur'?'splitst':'reageert'} in water maar heel weinig. Welk deeltje zit er dan vooral in de oplossing?`;
// Een zwak zuur: alleen de moleculen
const zbrZwak=(naam,stof,f)=>({soort:'zuur', naam, deeltjes:[f],
  uitleg:`${stof} is een zwak zuur: maar weinig moleculen staan een H⁺ af. In de oplossing zitten vooral ${fmtTxt(f)}-moleculen.`,
  af:{'H3O^+':ZBR_ZWAK_TIP(cap(stof.split(' (')[0]),'zuur'), [ZBR_ZUUR[f].prod[ZBR_ZUUR[f].h-1]]:ZBR_ZWAK_TIP(cap(stof.split(' (')[0]),'zuur')}});
// Een zout (natrium- of kaliumzout) met een basisch negatief ion
const zbrZout=(naam,stof,f,pos,ion,extra)=>({soort:'base', naam, deeltjes:[pos,ion],
  uitleg:`${stof} (${fmtTxt(f)}) is een zout. In water zijn de ionen los: ${fmt(pos)} en ${fmt(ion)}.`,
  af:Object.assign({[f]:`${stof} is een zout. In de oplossing zijn de ionen los: er zitten geen ${fmtTxt(f)}-deeltjes in.`}, extra||{})});
const ZBR_OPL = {
  zoutzuur:{soort:'zuur', naam:'zoutzuur', deeltjes:['H3O^+','Cl^-'],
    uitleg:'Zoutzuur is HCl opgelost in water. HCl is een sterk zuur: elk molecuul staat een H⁺ af aan water. Er zitten dus H₃O⁺ en Cl⁻ in.',
    af:{'HCl':'HCl is een sterk zuur. In water staat elk HCl-molecuul zijn H⁺ af aan water. Er zitten dus geen HCl-moleculen meer in zoutzuur.'}},
  salpeter:{soort:'zuur', naam:'verdund salpeterzuur', deeltjes:['H3O^+','NO3^-'],
    uitleg:'Salpeterzuur (HNO₃) is een sterk zuur: elk molecuul staat een H⁺ af aan water. In de oplossing zitten H₃O⁺ en NO₃⁻.',
    af:{'HNO3':'HNO₃ is een sterk zuur. In water staat elk HNO₃-molecuul zijn H⁺ af aan water. Er zitten dus geen HNO₃-moleculen meer in.'}},
  zwavel:{soort:'zuur', naam:'verdund zwavelzuur', deeltjes:['H3O^+','HSO4^-','SO4^2-'],
    uitleg:'Zwavelzuur (H₂SO₄) is een sterk zuur: de eerste H⁺ gaat helemaal over. HSO₄⁻ is een zwak zuur (Kz = 1,0·10⁻²) en staat zijn H⁺ maar voor een deel af. In verdund zwavelzuur zitten dus H₃O⁺, HSO₄⁻ en SO₄²⁻.',
    af:{'H2SO4':'H₂SO₄ is een sterk zuur. In water staat het zijn H⁺ af aan water. Er zitten dus geen H₂SO₄-moleculen meer in.',
        'SO4^-':'Kijk naar de lading: het sulfaation is SO₄²⁻.'}},
  broom:{soort:'zuur', naam:'waterstofbromide-oplossing', deeltjes:['H3O^+','Br^-'],
    uitleg:'Waterstofbromide (HBr) is een sterk zuur: elk molecuul staat een H⁺ af aan water. In de oplossing zitten H₃O⁺ en Br⁻.',
    af:{'HBr':'HBr is een sterk zuur. In water staat elk HBr-molecuul zijn H⁺ af aan water. Er zitten dus geen HBr-moleculen meer in.'}},
  jood:{soort:'zuur', naam:'waterstofjodide-oplossing', deeltjes:['H3O^+','I^-'],
    uitleg:'Waterstofjodide (HI) is een sterk zuur: elk molecuul staat een H⁺ af aan water. In de oplossing zitten H₃O⁺ en I⁻.',
    af:{'HI':'HI is een sterk zuur. In water staat elk HI-molecuul zijn H⁺ af aan water. Er zitten dus geen HI-moleculen meer in.'}},
  perchloor:{soort:'zuur', naam:'perchloorzuuroplossing', deeltjes:['H3O^+','ClO4^-'],
    uitleg:'Perchloorzuur (HClO₄) is een sterk zuur: elk molecuul staat een H⁺ af aan water. In de oplossing zitten H₃O⁺ en ClO₄⁻.',
    af:{'HClO4':'HClO₄ is een sterk zuur. In water staat elk HClO₄-molecuul zijn H⁺ af aan water. Er zitten dus geen HClO₄-moleculen meer in.'}},
  azijn:zbrZwak('azijnzuuroplossing','Azijnzuur (ethaanzuur)','CH3COOH'),
  mieren:zbrZwak('mierenzuuroplossing','Mierenzuur (methaanzuur)','HCOOH'),
  propaan:zbrZwak('propaanzuuroplossing','Propaanzuur','CH3CH2COOH'),
  melk:zbrZwak('melkzuuroplossing','Melkzuur (2-hydroxypropaanzuur)','CH3CHOHCOOH'),
  benzoe:zbrZwak('benzoëzuuroplossing','Benzoëzuur','C6H5COOH'),
  fluor:zbrZwak('waterstoffluoride-oplossing','Waterstoffluoride (HF)','HF'),
  nitriet:zbrZwak('salpeterigzuuroplossing','Salpeterigzuur (HNO₂)','HNO2'),
  oxaal:zbrZwak('oxaalzuuroplossing','Oxaalzuur (ethaandizuur)','H2C2O4'),
  fosfor:zbrZwak('fosforzuuroplossing','Fosforzuur','H3PO4'),
  citroen:zbrZwak('citroenzuuroplossing','Citroenzuur','H3C6H5O7'),
  amchloride:{soort:'zuur', naam:'ammoniumchloride-oplossing', deeltjes:['NH4^+','Cl^-'],
    uitleg:'Ammoniumchloride is een zout. In water zijn de ionen los: NH₄⁺ en Cl⁻.',
    af:{'NH3':'Ammoniumchloride is een zout van het ammoniumion (NH₄⁺), niet van ammoniak (NH₃).',
        'HCl':'Ammoniumchloride is een zout. In de oplossing zitten de losse ionen, geen HCl-moleculen.'}},
  amnitraat:{soort:'zuur', naam:'ammoniumnitraatoplossing', deeltjes:['NH4^+','NO3^-'],
    uitleg:'Ammoniumnitraat is een zout. In water zijn de ionen los: NH₄⁺ en NO₃⁻.',
    af:{'NH3':'Ammoniumnitraat is een zout van het ammoniumion (NH₄⁺), niet van ammoniak (NH₃).',
        'HNO3':'Ammoniumnitraat is een zout. In de oplossing zitten de losse ionen, geen HNO₃-moleculen.'}},
  natronloog:{soort:'base', naam:'natronloog', deeltjes:['Na^+','OH^-'],
    uitleg:'Natronloog is natriumhydroxide opgelost in water. Daarin zitten de losse ionen Na⁺ en OH⁻.',
    af:{'NaOH':'Natriumhydroxide is een zout. In natronloog zijn de ionen los: er zitten geen NaOH-deeltjes in.'}},
  kaliloog:{soort:'base', naam:'kaliloog', deeltjes:['K^+','OH^-'],
    uitleg:'Kaliloog is kaliumhydroxide opgelost in water. Daarin zitten de losse ionen K⁺ en OH⁻.',
    af:{'KOH':'Kaliumhydroxide is een zout. In kaliloog zijn de ionen los: er zitten geen KOH-deeltjes in.'}},
  kalkwater:{soort:'base', naam:'kalkwater', deeltjes:['Ca^2+','OH^-'],
    uitleg:'Kalkwater is calciumhydroxide opgelost in water. Daarin zitten de losse ionen Ca²⁺ en OH⁻.',
    af:{'Ca(OH)2':'Calciumhydroxide is een zout. In kalkwater zijn de ionen los: er zitten geen Ca(OH)₂-deeltjes in.',
        'Ca^+':'Kijk naar de lading: calcium staat in groep 2 en vormt Ca²⁺.'}},
  baryt:{soort:'base', naam:'barytwater', deeltjes:['Ba^2+','OH^-'],
    uitleg:'Barytwater is bariumhydroxide opgelost in water. Daarin zitten de losse ionen Ba²⁺ en OH⁻.',
    af:{'Ba(OH)2':'Bariumhydroxide is een zout. In barytwater zijn de ionen los: er zitten geen Ba(OH)₂-deeltjes in.',
        'Ba^+':'Kijk naar de lading: barium staat in groep 2 en vormt Ba²⁺.'}},
  ammonia:{soort:'base', naam:'ammonia', deeltjes:['NH3'],
    uitleg:'Ammonia is ammoniak (NH₃) opgelost in water. NH₃ is een zwakke base: maar heel weinig moleculen nemen een H⁺ op. In de oplossing zitten vooral NH₃-moleculen.',
    af:{'NH4^+':ZBR_ZWAK_TIP('Ammoniak','base'), 'OH^-':ZBR_ZWAK_TIP('Ammoniak','base')}},
  methylamine:{soort:'base', naam:'methaanamine-oplossing', deeltjes:['CH3NH2'],
    uitleg:'Methaanamine (methylamine, CH₃NH₂) is een zwakke base: maar weinig moleculen nemen een H⁺ op. In de oplossing zitten vooral CH₃NH₂-moleculen.',
    af:{'CH3NH3^+':ZBR_ZWAK_TIP('Methaanamine','base'), 'OH^-':ZBR_ZWAK_TIP('Methaanamine','base')}},
  natacetaat:zbrZout('natriumacetaatoplossing','Natriumacetaat (natriumethanoaat)','NaCH3COO','Na^+','CH3COO^-',{'CH3COOH':'Natriumacetaat is een zout van het acetaation (CH₃COO⁻). Er zitten geen azijnzuurmoleculen in.'}),
  natmethanoaat:zbrZout('natriummethanoaatoplossing','Natriummethanoaat (natriumformiaat)','NaHCOO','Na^+','HCOO^-',{'HCOOH':'Natriummethanoaat is een zout van het methanoaation (HCOO⁻). Er zitten geen mierenzuurmoleculen in.'}),
  natpropanoaat:zbrZout('natriumpropanoaatoplossing','Natriumpropanoaat','NaCH3CH2COO','Na^+','CH3CH2COO^-',{'CH3CH2COOH':'Natriumpropanoaat is een zout van het propanoaation. Er zitten geen propaanzuurmoleculen in.'}),
  natfluoride:zbrZout('natriumfluoride-oplossing','Natriumfluoride','NaF','Na^+','F^-',{'HF':'Natriumfluoride is een zout van het fluoride-ion (F⁻). Er zitten geen HF-moleculen in.'}),
  natnitriet:zbrZout('natriumnitrietoplossing','Natriumnitriet','NaNO2','Na^+','NO2^-',{'NO3^-':'Kijk goed naar de naam: nitriet is NO₂⁻, nitraat is NO₃⁻.'}),
  soda:zbrZout('natriumcarbonaatoplossing','Natriumcarbonaat','Na2CO3','Na^+','CO3^2-',{'Na2^+':'Na₂⁺ bestaat niet. Het kleine getal 2 in Na₂CO₃ betekent: twee losse Na⁺-ionen.'}),
  potas:zbrZout('kaliumcarbonaatoplossing','Kaliumcarbonaat','K2CO3','K^+','CO3^2-',{'K2^+':'K₂⁺ bestaat niet. Het kleine getal 2 in K₂CO₃ betekent: twee losse K⁺-ionen.'}),
  bicarbonaat:zbrZout('natriumwaterstofcarbonaatoplossing','Natriumwaterstofcarbonaat','NaHCO3','Na^+','HCO3^-',{'CO3^2-':'Kijk goed naar de naam: waterstofcarbonaat is HCO₃⁻, met een H erin.'}),
  natoxalaat:zbrZout('natriumoxalaatoplossing','Natriumoxalaat (natriumethaandioaat)','Na2C2O4','Na^+','C2O4^2-',{'H2C2O4':'Natriumoxalaat is een zout van het oxalaation (C₂O₄²⁻). Er zitten geen oxaalzuurmoleculen in.'}),
  natfosfaat:zbrZout('natriumfosfaatoplossing','Natriumfosfaat','Na3PO4','Na^+','PO4^3-',{'Na3^+':'Na₃⁺ bestaat niet. Het kleine getal 3 in Na₃PO₄ betekent: drie losse Na⁺-ionen.'}),
  natwfosfaat:zbrZout('natriumwaterstoffosfaatoplossing','Natriumwaterstoffosfaat','Na2HPO4','Na^+','HPO4^2-',{'PO4^3-':'Kijk goed naar de naam: waterstoffosfaat is HPO₄²⁻, met een H erin.'})
};
const ZBR_ZUREN = Object.keys(ZBR_OPL).filter(k=>ZBR_OPL[k].soort==='zuur');
const ZBR_BASEN = Object.keys(ZBR_OPL).filter(k=>ZBR_OPL[k].soort==='base');
function zbrZuurVan(o){ return ZBR_OPL[o].deeltjes.find(f=>ZBR_ZUUR[f]); }
function zbrBaseVan(o){ return ZBR_OPL[o].deeltjes.find(f=>ZBR_BASE[f]); }
// Combinaties die een neerslag geven (Binas 45A: BaSO₄ s, CaSO₄ m, fosfaten en fluoriden van Ca en Ba s; calcium- en bariumoxalaat en -citraat slecht oplosbaar)
const ZBR_NEERSLAG = ['zwavel|kalkwater','zwavel|baryt','fosfor|kalkwater','fosfor|baryt','oxaal|kalkwater','oxaal|baryt','citroen|kalkwater','citroen|baryt','fluor|kalkwater','fluor|baryt'];
// Alleen combinaties waarbij een reactie verloopt die op school eenduidig is: één van beide is sterk, en geen neerslag
function zbrCombos(){
  const uit=[];
  for(const z of ZBR_ZUREN) for(const b of ZBR_BASEN){
    // Zwavelzuur alleen bij "deeltjes": daar reageren H₃O⁺ én HSO₄⁻ (twee vergelijkingen), dat kan nog niet
    if(z==='zwavel') continue;
    const zs=ZBR_ZUUR[zbrZuurVan(z)].sterk, bs=ZBR_BASE[zbrBaseVan(b)].sterk;
    if((zs || bs) && !ZBR_NEERSLAG.includes(z+'|'+b)) uit.push([z,b]);
  }
  return uit;
}
// De reactie. Een meerwaardig deeltje reageert met een overmaat van een sterk deeltje: n H⁺ gaan over.
// Geeft {verg, alt} (alt: met H₂CO₃ in plaats van CO₂ + H₂O) en n.
function zbrReactie(zuur,base){
  const Z=ZBR_ZUUR[zuur], B=ZBR_BASE[base], n=Math.max(Z.h,B.h), cz=n/Z.h, cb=n/B.h;
  const R=[]; const voeg=(f,c)=>{ const x=R.find(y=>y.f===f); if(x) x.c+=c; else R.push({c,f,st:f==='H2O'?'l':'aq'}); };
  voeg(Z.prod[Z.h-1],cz); voeg(B.prod[B.h-1],cb);
  const L=[{c:cz,f:zuur,st:'aq'},{c:cb,f:base,st:'aq'}];
  const h2co3=R.find(x=>x.f==='H2CO3');
  if(!h2co3) return {n, verg:{L,R}};
  const alt={L, R:R.map(x=>({...x}))}, k=h2co3.c;
  const R2=R.filter(x=>x.f!=='H2CO3').map(x=>({...x}));
  R2.unshift({c:k,f:'CO2',st:'g',stOok:['aq']});
  const w=R2.find(y=>y.f==='H2O'); if(w) w.c+=k; else R2.push({c:k,f:'H2O',st:'l'});
  return {n, verg:{L,R:R2}, alt};
}

/* ---------- Opgaven maken ---------- */
function zbrStapKies(opl){
  const ionen=[...new Set(opl.flatMap(o=>ZBR_OPL[o].deeltjes))];
  const af=[...new Set(opl.flatMap(o=>Object.keys(ZBR_OPL[o].af)))].filter(f=>!ionen.includes(f));
  return {t:'kies', ionen, opts:shuffle([...ionen,...shuffle(af).slice(0,Math.max(2,7-ionen.length))])};
}
function zbrMaakDeeltjes(o){ return {soort:'deeltjes', opl:[o], steps:[zbrStapKies([o])]}; }
function zbrMaakReactie(z,b,metVerg){
  const zuur=zbrZuurVan(z), base=zbrBaseVan(b), alle=[...new Set([...ZBR_OPL[z].deeltjes,...ZBR_OPL[b].deeltjes])];
  const tribune=alle.filter(f=>f!==zuur && f!==base), {n,verg,alt}=zbrReactie(zuur,base);
  // Meerwaardig: de opgave noemt welke oplossing in overmaat is (het sterke deeltje)
  const overmaat = n>1 ? (ZBR_ZUUR[zuur].h>1 ? b : z) : null;
  const opl=Math.random()<.5?[z,b]:[b,z];   // "Je voegt X toe aan Y": soms het zuur bij de base, soms andersom
  const steps=[zbrStapKies(opl), {t:'zb', opts:shuffle([...alle,'H2O']), zuur, base, tribune, n}];
  if(metVerg){
    const Z=ZBR_ZUUR[zuur], B=ZBR_BASE[base];
    const tegels=new Set([...alle, ...verg.R.map(x=>x.f), 'H2O', ...Z.prod, ...B.prod]);
    if(alt) tegels.add('CO2');
    if(!Z.sterk) tegels.add('H3O^+');
    if(!B.sterk) tegels.add('OH^-');
    steps.push({t:'verg', verg, alt:alt||null, tegels:shuffle([...tegels]), tribune, zuur, base, n});
  }
  return {soort:metVerg?'reactie':'zuurbase', opl, z, b, overmaat, steps};
}
const ZBR_RONDE = {deeltjes:6, zuurbase:6, reactie:6};
// Molverhouding zuur : base in de vergelijking, bv. '2:1' voor 2 H₃O⁺ + CO₃²⁻
function zbrVerh(z,b){ const Z=ZBR_ZUUR[zbrZuurVan(z)], B=ZBR_BASE[zbrBaseVan(b)], n=Math.max(Z.h,B.h); return (n/Z.h)+':'+(n/B.h); }
function zbrMaakRonde(level){
  if(level==='deeltjes'){ const z=shuffle(ZBR_ZUREN.slice()), b=shuffle(ZBR_BASEN.slice()); return shuffle([...z.slice(0,3),...b.slice(0,3)]).map(zbrMaakDeeltjes); }
  // Elke ronde alle molverhoudingen: 1:1 (twee keer), 2:1, 3:1, 1:2 en 1:3
  const c=zbrCombos(), groepen={};
  c.forEach(x=>{ const k=zbrVerh(...x); (groepen[k]=groepen[k]||[]).push(x); });
  Object.values(groepen).forEach(shuffle);
  const volgorde=['1:1','2:1','3:1','1:2','1:3','1:1','1:1','2:1','1:2'], gekozen=[];
  for(const g of volgorde){ if(gekozen.length>=ZBR_RONDE[level]) break; const x=(groepen[g]||[]).shift(); if(x) gekozen.push(x); }
  return shuffle(gekozen).map(([z,b])=>zbrMaakReactie(z,b,level==='reactie'));
}
function zbrNieuw(q){ q.i=0; q.fout=false; q.steps.forEach(s=>{ s.tries=0; s.fase='ask'; s.msg=null; s.mis=[]; s.sel=[]; s.tok=[]; s.ok=null; s.kz=null; s.kb=null; }); return q; }

/* ---------- Ronde ---------- */
function zbrStart(t,level,herhaal){
  const qs = herhaal ? herhaal.map(q=>zbrNieuw(JSON.parse(JSON.stringify(q)))) : zbrMaakRonde(level).map(zbrNieuw);
  S.zbr={topic:t, level, qs, cur:0, klaar:0};
  go({name:'zbr',topic:t});
}
// Bolletjes per stap (zoals bij de zouten): groen in één keer goed, oranje goed na een tip, rood fout, open rondje nu bezig.
// wanneer: 2 opgave al gemaakt, 1 nu bezig, 0 nog niet.
function zbrStapBol(q,wanneer){
  return q.steps.map((s,k)=>{ if(!wanneer) return '';
    return s.ok===false?'f' : s.ok===true?(s.tries?'h':'g') : wanneer===1&&k===q.i?'n' : ''; });
}
function zbrCur(){ const Z=S.zbr; return Z && Z.qs[Z.cur]; }
function zbrStap(){ const q=zbrCur(); return q && q.steps[q.i]; }
// Eerste antwoord telt; goed na een fout telt als "met hint" (zoals bij de zouten)
function zbrTel(s,ok){ const t=S.zbr.topic; if(s.tries===0) count(ok,t); else if(ok && s.tries===1 && !s.hintGeteld){ hintFix(t); s.hintGeteld=true; } }
function zbrKlaarStap(ok){ const q=zbrCur(), s=zbrStap(); s.fase='fb'; s.ok=ok; if(!ok) q.fout=true; save(); render(); if(!ok) shakeCard(); }
function zbrFout(s,msg){ s.tries++; zbrCur().fout=true; if(s.tries>=2) return zbrKlaarStap(false); s.msg=msg; s.vorm=false; save(); render({still:true}); shakeCard(); }
function zbrVolgende(){
  const Z=S.zbr, q=zbrCur(), s=zbrStap(); if(!s || s.fase!=='fb') return;
  if(q.i<q.steps.length-1){ q.i++; transition('next',()=>{ save(); render({fresh:true}); }); return; }
  if(!q.fout) Z.klaar++;
  Z.cur++;
  if(Z.cur>=Z.qs.length){ zbrVgOpslaan(Z); S.screen={name:'zbr',topic:Z.topic}; }
  transition(Z.cur>=Z.qs.length?'fwd':'next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
function zbrVgOpslaan(Z){
  if(!S.zbrVg) S.zbrVg={};
  const k=Z.topic+':'+Z.level, v=S.zbrVg[k]||(S.zbrVg[k]={rondes:0,goed:0,tot:0,best:0});
  v.rondes++; v.goed+=Z.klaar; v.tot+=Z.qs.length; v.best=Math.max(v.best,Math.round(Z.klaar/Z.qs.length*100));
}

/* ---------- Stap 1: deeltjes aantikken ---------- */
function zbrToggle(f){ const s=zbrStap(); if(!s || s.fase!=='ask' || s.t!=='kies') return; const i=s.sel.indexOf(f); if(i<0) s.sel.push(f); else s.sel.splice(i,1); save(); render({still:true}); }
function zbrKiesCheck(){
  const s=zbrStap(), q=zbrCur(); if(!s || s.fase!=='ask') return;
  const mist=s.ionen.filter(f=>!s.sel.includes(f)), teveel=s.sel.filter(f=>!s.ionen.includes(f)), ok=!mist.length && !teveel.length;
  zbrTel(s,ok);
  if(ok){ if(s.tries) q.fout=true; return zbrKlaarStap(true); }
  let msg;
  if(teveel.length){
    const f=teveel[0], o=q.opl.find(o=>ZBR_OPL[o].af[f]);
    msg = o ? ZBR_OPL[o].af[f] : `${fmt(f)} zit niet in ${q.opl.length>1?'deze oplossingen':'deze oplossing'}.`;
  } else {
    const o=q.opl.find(o=>ZBR_OPL[o].deeltjes.some(f=>mist.includes(f)));
    msg = `Je mist nog ${mist.length===1?'een deeltje':mist.length+' deeltjes'}. Kijk nog eens goed naar ${h(ZBR_OPL[o].naam)}.`;
  }
  zbrFout(s,msg);
}

/* ---------- Stap 2: het zuur en de base aanwijzen ---------- */
function zbrKiesZB(arg){ const s=zbrStap(); if(!s || s.fase!=='ask' || s.t!=='zb') return; const [w,f]=arg.split('|'); if(w==='z') s.kz=s.kz===f?null:f; else s.kb=s.kb===f?null:f; s.msg=null; save(); render({still:true}); }
function zbrTipZuur(s,f){
  if(f==='H2O') return 'Water is een heel zwak zuur. Er zit een sterker zuur in het mengsel.';
  if(f===s.base && ZBR_BASE[f].ookZuur) return `${fmt(f)} kan ook een H⁺ afstaan, maar het is een heel zwak zuur (Kz = ${ZBR_BASE[f].ookZuur}). Er zit een veel sterker zuur in het mengsel.`;
  if(f===s.base) return `${fmt(f)} is een base: die neemt juist een H⁺ op. Welk deeltje kan een H⁺ afstaan?`;
  if(ZBR_HEEL_ZWAK.includes(f)) return `${fmt(f)} heeft geen H⁺ om af te staan. Het is geen zuur.`;
  if(ZBR_GEEN.includes(f)) return `${fmt(f)} is geen zuur: het staat niet in tabel 49.`;
  return `${fmt(f)} is hier niet het zuur.`;
}
function zbrTipBase(s,f){
  if(f==='H2O') return 'Water is een heel zwakke base. Er zit een sterkere base in het mengsel.';
  if(f===s.zuur) return `${fmt(f)} is een zuur: dat staat juist een H⁺ af. Welk deeltje kan een H⁺ opnemen?`;
  if(ZBR_HEEL_ZWAK.includes(f)) return `${fmt(f)} staat wel bij de basen in tabel 49, maar is zo zwak (K<sub>b</sub> ≪ 10<sup>−14</sup>) dat het niet reageert. Zoek een sterkere base.`;
  if(ZBR_GEEN.includes(f)) return `${fmt(f)} is geen base: het staat niet in tabel 49.`;
  return `${fmt(f)} is hier niet de base.`;
}
function zbrZBCheck(){
  const s=zbrStap(); if(!s || s.fase!=='ask' || !s.kz || !s.kb) return;
  const okZ=s.kz===s.zuur, okB=s.kb===s.base, ok=okZ&&okB;
  zbrTel(s,ok);
  if(ok){ if(s.tries) zbrCur().fout=true; return zbrKlaarStap(true); }
  s.mis.push(s.kz+'|'+s.kb);
  zbrFout(s, [okZ?'':zbrTipZuur(s,s.kz), okB?'':zbrTipBase(s,s.kb)].filter(Boolean).join(' '));
}

/* ---------- Stap 3: de vergelijking met tegels ---------- */
function zbrTok(arg){ const s=zbrStap(); if(!s || s.fase!=='ask' || s.t!=='verg') return; if(s.tok.length>=30) return; s.tok.push(arg); s.msg=null; save(); render({still:true}); }
function zbrTokTerug(){ const s=zbrStap(); if(!s || s.fase!=='ask') return; s.tok.pop(); s.msg=null; save(); render({still:true}); }
function zbrTokWis(){ const s=zbrStap(); if(!s || s.fase!=='ask') return; s.tok=[]; s.msg=null; save(); render({still:true}); }
// Atomen en lading van een formule zoals 'CH3COO^-' of 'Ca(OH)2'
function zbrAtomen(f){
  const i=f.indexOf('^'), b=i<0?f:f.slice(0,i), lad=i<0?'':f.slice(i+1), uit={};
  const tel=(s,k)=>{ const re=/([A-Z][a-z]?)(\d*)|\(([^)]*)\)(\d*)/g; let m; while((m=re.exec(s))){ if(m[1]) uit[m[1]]=(uit[m[1]]||0)+k*(+m[2]||1); else tel(m[3],k*(+m[4]||1)); } };
  tel(b,1);
  uit.lading = lad ? (lad.endsWith('-')?-1:1)*(parseInt(lad,10)||1) : 0;
  return uit;
}
function zbrBalans(u){
  const som=kant=>{ const t={}; kant.forEach(x=>{ const a=zbrAtomen(x.f); for(const k in a) t[k]=(t[k]||0)+x.c*a[k]; }); return t; };
  const L=som(u.L), R=som(u.R); return [...new Set([...Object.keys(L),...Object.keys(R)])].every(k=>(L[k]||0)===(R[k]||0));
}
// Precies goed (deeltjes, getallen en toestanden), tegen één vergelijking
function zbrPrecies(u,e){
  const zelfde=(a,b)=>a.length===b.length && b.every(y=>{ const x=a.find(x=>x.f===y.f); return x && x.c===y.c && (x.st===y.st || (y.stOok||[]).includes(x.st)); });
  return zelfde(u.L,e.L) && zelfde(u.R,e.R);
}
function zbrWaardig(f){ const d=ZBR_ZUUR[f]||ZBR_BASE[f]; return d && d.waardig; }
// Nakijken: geeft null (goed) of een tip. Eerst welke deeltjes, dan de toestanden, dan de getallen.
function zbrKijkVerg(s,u){
  if(zbrPrecies(u,s.verg) || (s.alt && zbrPrecies(u,s.alt))) return null;
  const alle=u.L.concat(u.R), e=(s.alt && alle.some(x=>x.f==='H2CO3')) ? s.alt : s.verg;   // met H₂CO₃: vergelijk met die schrijfwijze
  const set=l=>l.map(x=>x.f).sort().join('|'), bekend=new Set(e.L.concat(e.R).map(x=>x.f));
  const Z=ZBR_ZUUR[s.zuur], B=ZBR_BASE[s.base], meer=Z.h>1?s.zuur:B.h>1?s.base:null;
  const trib=[...new Set(alle.filter(x=>s.tribune.includes(x.f)).map(x=>x.f))];
  if(trib.length) return `${trib.map(fmt).join(' en ')} doe${trib.length>1?'n':'t'} niet mee: ${trib.length>1?'dat zijn':'dat is een'} tribune-ion${trib.length>1?'en':''}. Die laat je weg uit de reactievergelijking.`;
  if(!Z.sterk && alle.some(x=>x.f==='H3O^+')) return `Let op: ${fmt(s.zuur)} is een <b>zwak zuur</b>. In de oplossing zit bijna geen H₃O⁺. Schrijf het zuur zoals het in de oplossing zit: als ${s.zuur.includes('^')?'ion':'molecuul'}.`;
  if(!B.sterk && alle.some(x=>x.f==='OH^-')) return `Let op: ${fmt(s.base)} is een <b>zwakke base</b>. In de oplossing zit bijna geen OH⁻. Schrijf de base zoals hij in de oplossing zit: als ${s.base.includes('^')?'ion':'molecuul'}.`;
  // Een tussenstap van een meerwaardig deeltje (HCO₃⁻, HC₂O₄⁻, H₂PO₄⁻, HPO₄²⁻)
  if(meer){ const D=ZBR_ZUUR[meer]||ZBR_BASE[meer], tussen=alle.find(x=>D.prod.slice(0,D.h-1).includes(x.f) && !bekend.has(x.f));
    if(tussen) return `Er is een overmaat ${ZBR_ZUUR[meer]?'base':'zuur'}. ${fmt(meer)} is ${D.waardig}: ${ZBR_ZUUR[meer]?'het staat dan al zijn H⁺ af':'het neemt dan '+D.h+' H⁺ op'}. ${fmt(tussen.f)} reageert dus nog verder.`; }
  const vreemd=alle.find(x=>!bekend.has(x.f));
  if(vreemd) return `${fmt(vreemd.f)} hoort niet in deze vergelijking.`;
  if(set(u.L)===set(e.R) && set(u.R)===set(e.L)) return 'Andersom: het zuur en de base staan links van de pijl. Wat er ontstaat, staat rechts.';
  const dubbel=[u.L,u.R].map(k=>k.map(x=>x.f).find((f,i,a)=>a.indexOf(f)!==i)).find(Boolean);
  if(dubbel) return `${fmt(dubbel)} staat er twee keer in. Zet er liever een getal voor.`;
  if(set(u.L)!==set(e.L)){
    if(!u.L.some(x=>x.f===s.zuur) || !u.L.some(x=>x.f===s.base)) return `Links van de pijl staan het zuur en de base die reageren: ${fmt(s.zuur)} en ${fmt(s.base)}.`;
    return 'Links van de pijl staan alleen het zuur en de base.';
  }
  if(set(u.R)!==set(e.R)){
    if(e.R.some(x=>x.f==='CO2') && !u.R.some(x=>x.f==='CO2')) return 'Er ontstaat H₂CO₃ (koolzuur). Dat valt uiteen in CO₂ en H₂O.';
    return meer ? `Rechts staat wat er ontstaat. ${fmt(meer)} is ${zbrWaardig(meer)}: ${ZBR_ZUUR[meer]?'wat blijft er over als alle H⁺ eraf zijn?':'wat ontstaat er als het '+ZBR_BASE[meer].h+' H⁺ heeft opgenomen?'}`
      : `Rechts staat wat er ontstaat. Het zuur ${fmt(s.zuur)} geeft één H⁺ af: wat blijft er over? De base ${fmt(s.base)} neemt dat H⁺ op: wat wordt het?`;
  }
  if(alle.some(x=>!x.st)) return 'Achter elke stof hoort een toestandsaanduiding, zoals (aq), (l) of (g).';
  if(alle.some(x=>x.f==='H2O' && x.st!=='l')) return 'Water is een vloeistof: H₂O(l).';
  if(alle.some(x=>x.f==='CO2' && x.st!=='g' && x.st!=='aq')) return 'CO₂ is een gas: CO₂(g). Opgelost in water mag ook: CO₂(aq).';
  if(alle.some(x=>x.f!=='H2O' && x.f!=='CO2' && x.st!=='aq')) return 'Deeltjes die in water zijn opgelost, krijgen (aq).';
  const getal=f=>alle.find(y=>y.f===f).c, goedG=f=>e.L.concat(e.R).find(x=>x.f===f).c, fs=[...bekend];
  if(fs.every(f=>getal(f)===goedG(f))) return null;
  const k=getal(fs[0])/goedG(fs[0]);
  if(k>1 && Number.isInteger(k) && fs.every(f=>getal(f)===goedG(f)*k)) return 'Het klopt, maar gebruik de kleinste getallen die kunnen.';
  if(meer){ const ander=meer===s.zuur?s.base:s.zuur;
    if(getal(ander)!==goedG(ander)*getal(meer)/goedG(meer)) return `${fmt(meer)} is ${zbrWaardig(meer)}. Hoeveel ${fmt(ander)} ${meer===s.zuur?'is er nodig om alle H⁺ op te nemen':'is er nodig om '+ZBR_BASE[meer].h+' H⁺ te leveren'}?`; }
  return zbrBalans(u) ? 'Gebruik de kleinste getallen die kunnen.' : 'De vergelijking klopt nog niet. Tel de H-atomen en de O-atomen links en rechts van de pijl. Ze moeten gelijk zijn.';
}
function zbrVergCheck(){
  const s=zbrStap(), q=zbrCur(); if(!s || s.fase!=='ask') return;
  const u=zLeesVerg(s.tok);
  if(u.fout){ s.msg=u.fout.replace('2 Cl⁻(aq)','2 H₂O(l)'); s.vorm=true; save(); render({still:true}); shakeCard(); return; }   // vormfout: telt niet als poging
  const tip=zbrKijkVerg(s,u), ok=!tip;
  zbrTel(s,ok);
  if(ok){ if(s.tries) q.fout=true; return zbrKlaarStap(true); }
  s.tries++; q.fout=true; s.msg=tip; s.vorm=false; save(); render({still:true}); shakeCard();
}
function zbrVergToon(){ const s=zbrStap(); if(!s || s.fase!=='ask' || s.tries<2) return; zbrKlaarStap(false); }

/* ---------- Uitleg na een stap ---------- */
function zbrUitleg(q,s){
  if(s.t==='kies') return q.opl.map(o=>ZBR_OPL[o].uitleg).join(' ');
  if(s.t==='zb'){
    const z=ZBR_ZUUR[s.zuur], b=ZBR_BASE[s.base];
    let t=`${z.tekst} ${b.tekst}`;
    if(z.h>1) t+=` Met een overmaat sterke base staat het alle ${z.h} H⁺ af.`;
    if(b.h>1) t+=` Met een overmaat sterk zuur neemt het ${b.h} H⁺ op.`;
    if(!z.sterk && b.sterk) t+=' Met een sterke base reageert ook een zwak zuur.';
    if(z.sterk && !b.sterk) t+=' Met een sterk zuur reageert ook een zwakke base.';
    if(s.tribune.length) t+=` ${s.tribune.map(fmt).join(' en ')} doe${s.tribune.length>1?'n':'t'} niet mee: ${s.tribune.length>1?'tribune-ionen':'een tribune-ion'}.`;
    return t;
  }
  if(s.t==='verg'){
    const R=s.verg.R.map(x=>(x.c>1?x.c+' ':'')+fmt(x.f));
    const Z=ZBR_ZUUR[s.zuur], B=ZBR_BASE[s.base];
    const kern = Z.h>1 ? `Het zuur ${fmt(s.zuur)} staat ${Z.h} H⁺ af aan ${Z.h} ${fmt(s.base)}`
      : B.h>1 ? `De base ${fmt(s.base)} neemt ${B.h} H⁺ op van ${B.h} ${fmt(s.zuur)}`
      : `Het zuur ${fmt(s.zuur)} geeft een H⁺ af aan de base ${fmt(s.base)}`;
    const co2 = s.verg.R.some(x=>x.f==='CO2') ? ' Het H₂CO₃ dat eerst ontstaat, valt uiteen in CO₂ en H₂O.' : '';
    return `${kern}. Zo ontstaan ${R.join(' en ')}.${co2}${s.tribune.length?` ${s.tribune.map(fmt).join(' en ')} ${s.tribune.length>1?'zijn tribune-ionen en staan':'is een tribune-ion en staat'} er niet in.`:''}`;
  }
  return '';
}

/* ---------- Weergave ---------- */
const ZBR_NIVEAU_TEGEL = {deeltjes:'H3O^+', zuurbase:'OH^-', reactie:'H2O'};
function vZbrMenu(t){
  const T=TOPICS[t];
  return `${vTopicHead(t)}
  <div class="cards">${T.levels.map(([id,titel,uitleg])=>{ const v=(S.zbrVg||{})[t+':'+id];
    return `<button class="card" data-act="zbrStart" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tf(ZBR_NIVEAU_TEGEL[id])}</span><span class="body"><h3>${h(titel)}</h3><p>${h(uitleg)}</p>${v?`<p><span class="pill good">beste ronde ${v.best}%</span></p>`:''}</span><span class="chev">${ICON.chev}</span></button>`; }).join('')}</div>
  <p class="help">Zoek op in je Binas, tabel 49. Lukt het niet? Dan krijg je een tip en nog een kans.</p>`;
}
function zbrSituatie(q){
  const n=q.opl.map(o=>ZBR_OPL[o].naam);
  const om=q.overmaat ? `<p class="sub-note">Er is een overmaat ${h(ZBR_OPL[q.overmaat].naam)}.</p>` : '';
  return q.opl.length>1 ? `<p class="zsit">Je voegt <b>${h(n[0])}</b> toe aan <b>${h(n[1])}</b>.</p>${om}` : `<p class="zsit"><b>${h(cap(n[0]))}</b></p>`;
}
function zbrVraag(q,s){
  if(s.t==='kies') return {ask:`Welke deeltjes zitten er in ${q.opl.length>1?'de oplossingen':'deze oplossing'}? Tik ze aan.`, big:zbrSituatie(q)+'<p class="sub-note">Water hoef je niet aan te tikken.</p>'};
  if(s.t==='zb') return {ask:'Welk deeltje is het zuur en welk deeltje is de base?', big:`${zbrSituatie(q)}<p class="sub-note">Zoek op in Binas tabel 49. Kies het sterkste zuur en de sterkste base.</p>`};
  return {ask:'Maak de reactievergelijking. Zet alleen de deeltjes erin die meedoen.', big:`<p class="zsit">Zuur: ${fmt(s.zuur)}. Base: ${fmt(s.base)}.</p>${q.overmaat?`<p class="sub-note">Er is een overmaat ${h(ZBR_OPL[q.overmaat].naam)}.</p>`:''}`};
}
function vZbrStap(q,s){
  const fb=s.fase==='fb';
  if(s.t==='kies') return `<div class="zchips" role="group" aria-label="Deeltjes">${s.opts.map(f=>{ const aan=s.sel.includes(f), cls=fb?(s.ionen.includes(f)?' goed':aan?' fout':''):'';
      return `<button class="zchip${cls}" data-act="zbrToggle" data-arg="${h(f)}" aria-pressed="${aan}" ${fb?'disabled':''}>${fmt(f)}</button>`; }).join('')}</div>
    ${fb?'':`<button class="btn wide" data-act="zbrKiesCheck" ${s.sel.length?'':'disabled'}>Controleer</button>`}`;
  if(s.t==='zb'){
    const groep=(w,label,goed,keuze)=>`<p class="zbr-l">${label}</p><div class="zchips" role="group" aria-label="${w==='z'?'Het zuur':'De base'}">${s.opts.map(f=>{
      const aan=keuze===f, cls=fb?(f===goed?' goed':aan?' fout':''):'';
      return `<button class="zchip${cls}" data-act="zbrKiesZB" data-arg="${w}|${h(f)}" aria-pressed="${aan}" ${fb?'disabled':''}>${fmt(f)}</button>`; }).join('')}</div>`;
    return groep('z','Het zuur <span>(staat H⁺ af)</span>',s.zuur,s.kz)+groep('b','De base <span>(neemt H⁺ op)</span>',s.base,s.kb)
      + (fb?'':`<button class="btn wide" data-act="zbrZBCheck" ${s.kz&&s.kb?'':'disabled'}>Controleer</button>`);
  }
  const lijn=`<div class="zline${fb?(s.ok?' goed':' fout'):''}" aria-live="polite" aria-label="Jouw vergelijking">${s.tok.length?zTokenRij(s.tok):'<span class="zleeg">Tik hieronder de tegels aan</span>'}</div>`;
  if(fb) return lijn + (s.ok?'':`<p class="zjuist-l">Zo is het goed:</p><div class="zline goed">${zVergHTML(s.verg).replace(/^<span class="zeq">|<\/span>$/g,'')}</div>`);
  const tegel=(arg,inhoud,label)=>`<button class="ztegel" data-act="zbrTok" data-arg="${h(arg)}" aria-label="${h(label)}">${inhoud}</button>`;
  return `${lijn}
    <div class="zgereed"><button class="btn ghost small" data-act="zbrTerug" ${s.tok.length?'':'disabled'}>⌫ Wis laatste</button><button class="btn ghost small" data-act="zbrWis" ${s.tok.length?'':'disabled'}>Alles wissen</button></div>
    <div class="zbank">
      <div class="zrij"><span class="zrij-l">Deeltjes</span>${s.tegels.map(f=>tegel('f:'+f,fmt(f),fmtTxt(f.replace('^',' ')))).join('')}</div>
      <div class="zrij"><span class="zrij-l">Coëfficiënt</span>${['2','3','4'].map(n=>tegel('c:'+n,n,'coëfficiënt '+n)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Toestand</span>${['s','l','g','aq'].map(x=>tegel('st:'+x,'('+x+')','toestand '+x)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Teken</span>${tegel('+','+','plus')}${tegel('>','→','pijl')}</div>
    </div>
    <button class="btn wide" data-act="zbrCheck" ${s.tok.length?'':'disabled'}>Controleer</button>
    ${s.tries>=2?'<button class="idk" data-act="zbrToon">Laat het goede antwoord zien</button>':''}`;
}
function vZbr(){
  const Z=S.zbr, T=TOPICS[Z.topic], lv=T.levels.find(l=>l[0]===Z.level);
  if(Z.cur>=Z.qs.length){
    const i=T.levels.findIndex(l=>l[0]===Z.level), volg=T.levels[i+1], fout=Z.qs.filter(q=>q.fout).length;
    return `${backBtn('Oefenkeuzes','topic',Z.topic)}
      <h1 class="title-l">${h(lv[1])}: klaar</h1>
      <div class="score"><span class="n"><span data-count="${Z.klaar}">${Z.klaar}</span>/${Z.qs.length}</span><span class="muted">in één keer goed</span></div>
      <div class="btns">
        ${fout?`<button class="btn lime wide" data-act="zbrHerhaal">Oefen je ${fout} fout${fout>1?'en':''} opnieuw</button>`:''}
        ${volg?`<button class="btn wide" data-act="zbrStart" data-arg="${Z.topic}|${volg[0]}">Volgende: ${h(volg[1])}</button>`:''}
        <div class="btns row"><button class="btn ghost wide" data-act="zbrStart" data-arg="${Z.topic}|${Z.level}">Nieuwe ronde</button><button class="btn ghost wide" data-act="topic" data-arg="${Z.topic}">Oefenkeuzes</button></div>
      </div>`;
  }
  const q=zbrCur(), s=zbrStap(), v=zbrVraag(q,s), fb=s.fase==='fb';
  const stapTxt = q.steps.length>1 ? `<p class="zstap">Stap ${q.i+1} van ${q.steps.length}</p>` : '';
  let fbHTML='';
  if(fb){
    const laatste=q.i===q.steps.length-1, verder= laatste ? (Z.cur===Z.qs.length-1?'Bekijk je score':'Volgende opgave') : 'Volgende stap';
    fbHTML=`<div class="fb ${s.ok?'good':'bad'}" role="status"><strong>${s.ok?TICK+(s.tries?'Goed, met hint':'Goed!'):'Nog niet goed'}</strong><p>${zbrUitleg(q,s)}</p></div>
      <button class="btn wide" data-act="zbrVolgende" data-autofocus>${verder}</button>`;
  } else if(s.msg) fbHTML=`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`;
  const tot=Z.qs.length;
  return `<div class="qhead">${backBtn('Oefenkeuzes','topic',Z.topic)}<span class="prog" aria-label="Opgave ${Z.cur+1} van ${tot}">${Z.cur+1}/${tot}</span></div>
  ${bolletjes(Z.qs.map((x,i)=>zbrStapBol(x,i<Z.cur?2:i===Z.cur?1:0)),fb?Z.cur:-1)}
  <div class="qcard zcard" id="qcard">
    ${stapTxt}
    <p class="ask">${v.ask}</p>
    ${v.big}
    ${s.msg&&!fb&&s.t==='verg'?fbHTML:''}
    ${vZbrStap(q,s)}
    ${s.t!=='verg'||fb?fbHTML:''}
  </div>`;
}

Object.assign(ACT,{
  zbrStart:arg=>{ const [t,l]=arg.split('|'); zbrStart(t,l); },
  zbrHerhaal:()=>{ const Z=S.zbr; zbrStart(Z.topic,Z.level,Z.qs.filter(q=>q.fout)); },
  zbrVolgende:()=>zbrVolgende(),
  zbrToggle:f=>zbrToggle(f),
  zbrKiesCheck:()=>zbrKiesCheck(),
  zbrKiesZB:arg=>zbrKiesZB(arg),
  zbrZBCheck:()=>zbrZBCheck(),
  zbrTok:x=>zbrTok(x),
  zbrTerug:()=>zbrTokTerug(),
  zbrWis:()=>zbrTokWis(),
  zbrCheck:()=>zbrVergCheck(),
  zbrToon:()=>zbrVergToon()
});
