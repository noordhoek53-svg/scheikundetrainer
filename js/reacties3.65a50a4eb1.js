'use strict';
/* Deel "reacties3" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/reacties-p3.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   VERBRANDING EN ONTLEDING (klas 3, periode 3)
   =========================================================
   Eigen deel "reacties3" (heeft deel "rekenen" nodig voor eqAnalyse, countsTable en startElement).
   Twee onderwerpen met soort 'r3' (zie data/onderwerpen.js):
   - verbr: kennis (volledig/onvolledig) · welke stoffen ontstaan + kloppend maken · zelf opstellen met tegels
   - ontlr: thermolyse/elektrolyse/fotolyse · is het een ontleding? · opzet kiezen + kloppend maken · zelf opstellen
   Een opgave heeft één of meer stappen:
   - mc:   meerkeuze, één poging (fout: uitleg)
   - kies: stoffen aantikken, met een tip en een tweede poging
   - coef: kloppend maken met de vakjes en getallen van de reactievergelijkingen (toestanden staan erbij)
   - bouw: de hele vergelijking maken met tegels: Deeltjes, Coëfficiënt, Toestand (s)(l)(g)(aq), Teken
   Bij elke stap kan de leerling "Ik weet het niet" kiezen: dan telt de stap als fout en volgt de uitleg.
   Formules zoals in de rest van de app (C2H6O voor ethanol, CH4O voor methanol). Water mag bij het zelf opstellen
   (l) of (g) zijn: bij een verbranding is het eerst damp, in de stoffenlijst is het (l). */

const R3_NAAM = {CH4:'methaan',C2H6:'ethaan',C3H8:'propaan',C4H10:'butaan',C8H18:'octaan',C2H6O:'ethanol',CH4O:'methanol',C6H12O6:'glucose',
  C:'koolstof',S:'zwavel',H2:'waterstof',CO:'koolstofmono-oxide',O2:'zuurstof',CO2:'koolstofdioxide',H2O:'water',SO2:'zwaveldioxide',SO3:'zwaveltrioxide',H2O2:'waterstofperoxide',
  HgO:'kwikoxide',Hg:'kwik',Ag2O:'zilveroxide',Ag:'zilver',CaCO3:'calciumcarbonaat',CaO:'calciumoxide',C12H22O11:'suiker',KClO3:'kaliumchloraat',KCl:'kaliumchloride',
  CuCO3:'kopercarbonaat',CuO:'koperoxide',NaHCO3:'natriumwaterstofcarbonaat',Na2CO3:'natriumcarbonaat',AgCl:'zilverchloride',Cl2:'chloor',AgBr:'zilverbromide',Br2:'broom',
  AgI:'zilverjodide',I2:'jood',CuCl2:'koperchloride',Cu:'koper',NH3:'ammoniak',N2:'stikstof',
  Al:'aluminium',AlCl3:'aluminiumchloride',Na:'natrium',NaCl:'natriumchloride',HCl:'waterstofchloride',Mg:'magnesium',MgO:'magnesiumoxide',NO:'stikstofmono-oxide',NO2:'stikstofdioxide',
  Fe:'ijzer',FeS:'ijzersulfide',NH4Cl:'salmiak',P:'fosfor',PCl3:'fosfortrichloride',Si:'silicium',SiCl4:'siliciumtetrachloride',Ca:'calcium',Zn:'zink',ZnS:'zinksulfide',
  PCl5:'fosforpentachloride',SiO2:'siliciumdioxide',K:'kalium',KCl:'kaliumchloride',ZnO:'zinkoxide',HBr:'waterstofbromide',CS2:'koolstofdisulfide',CS:'koolstofmonosulfide',SiO:'siliciummono-oxide',Br:'broomatoom',Cl:'chlooratoom',H:'waterstofatoom',O:'zuurstofatoom',N:'stikstofatoom'};
const R3_TOE_WOORD = {s:'vast',l:'vloeibaar',g:'een gas',aq:'opgelost in water'};
const R3_ENERGIE = {thermolyse:'warmte',elektrolyse:'stroom',fotolyse:'licht'};
const R3_SOORTEN = ['thermolyse','elektrolyse','fotolyse'];
const R3_SOORT_UITLEG = {thermolyse:'Bij een thermolyse ontleed je een stof met warmte (thermo = warmte).',elektrolyse:'Bij een elektrolyse ontleed je een stof met elektrische stroom.',fotolyse:'Bij een fotolyse ontleedt een stof door licht (foto = licht).'};
/* Uitbreidingen (bv. deel "bovenbouw"): eigen niveaus, staptypes en uitlegblokken op dezelfde r3-schermen */
const R3X = {maak:{}, ronde:{}, tegel:{}, help:{}, stap:{}, weetniet:{}, voor:{}, form:{}, instel:{}};   // instel: eigen instellingenscherm voor een niveau (bijvoorbeeld de vraagrichting), daarna pas starten
const R3_RONDE = {isonot:8, isonaam:8, isolad:8, kennis:10, producten:6, opstellen:5, soorten:10, herkennen:10, kloppend:6, zelf:5, zinkies:6, zinbouw:5};

/* ---------- Reactievergelijkingen opstellen uit een zin (klas 3, periode 2; Chemie Overal 3 vwo, paragraaf 3.2) ----------
   Zoals in het boek: de reactie staat in woorden. Formules uit de stoffenlijsten moet de leerling kennen; andere
   formules staan erbij. Toestanden bij kamertemperatuur (zoals de formuletabel achter in het boek).
   zin: de reactie in woorden, str: de vergelijking zonder coëfficiënten, extra: foute tegels (naast de losse atomen). */
const R3_ZIN = [
  {zin:'Waterstof reageert met zuurstof. Er ontstaat water.', str:'H2(g) + O2(g) -> H2O(l)', extra:['H2O2']},
  {zin:'Aluminium reageert met chloor. Er ontstaat aluminiumchloride (AlCl₃), een vaste stof.', str:'Al(s) + Cl2(g) -> AlCl3(s)', extra:[]},
  {zin:'Stikstof reageert met waterstof. Er ontstaat ammoniak.', str:'N2(g) + H2(g) -> NH3(g)', extra:[]},
  {zin:'Natrium reageert met chloor. Er ontstaat natriumchloride (NaCl), een vaste stof.', str:'Na(s) + Cl2(g) -> NaCl(s)', extra:[]},
  {zin:'Waterstof reageert met chloor. Er ontstaat waterstofchloride.', str:'H2(g) + Cl2(g) -> HCl(g)', extra:[]},
  {zin:'Magnesium reageert met zuurstof. Er ontstaat magnesiumoxide (MgO), een vaste stof.', str:'Mg(s) + O2(g) -> MgO(s)', extra:[]},
  {zin:'Koolstofmono-oxide reageert met zuurstof. Er ontstaat koolstofdioxide.', str:'CO(g) + O2(g) -> CO2(g)', extra:['C']},
  {zin:'Stikstofmono-oxide reageert met zuurstof. Er ontstaat stikstofdioxide.', str:'NO(g) + O2(g) -> NO2(g)', extra:[]},
  {zin:'Waterstofperoxide ontleedt. Er ontstaan water en zuurstof.', str:'H2O2(l) -> H2O(l) + O2(g)', extra:['H2']},
  {zin:'Methaan reageert met zuurstof. Er ontstaan koolstofdioxide en water.', str:'CH4(g) + O2(g) -> CO2(g) + H2O(l)', extra:['CO','H2']},
  {zin:'Ethaan reageert met zuurstof. Er ontstaan koolstofdioxide en water.', str:'C2H6(g) + O2(g) -> CO2(g) + H2O(l)', extra:['CO','CH4']},
  {zin:'IJzer reageert met zwavel. Er ontstaat ijzersulfide (FeS), een vaste stof.', str:'Fe(s) + S(s) -> FeS(s)', extra:['SO2']},
  {zin:'Ammoniak reageert met waterstofchloride. Er ontstaat salmiak (NH₄Cl), een vaste stof.', str:'NH3(g) + HCl(g) -> NH4Cl(s)', extra:['N2','Cl2']},
  {zin:'Fosfor reageert met chloor. Er ontstaat fosfortrichloride, een vloeistof.', str:'P(s) + Cl2(g) -> PCl3(l)', extra:['PCl5']},
  {zin:'Silicium reageert met chloor. Er ontstaat siliciumtetrachloride, een vloeistof.', str:'Si(s) + Cl2(g) -> SiCl4(l)', extra:['SiO2']},
  {zin:'Koolstof reageert met te weinig zuurstof. Er ontstaat koolstofmono-oxide.', str:'C(s) + O2(g) -> CO(g)', extra:['CO2']},
  {zin:'Calcium reageert met zuurstof. Er ontstaat calciumoxide (CaO), een vaste stof.', str:'Ca(s) + O2(g) -> CaO(s)', extra:[]},
  {zin:'Glucose wordt sterk verhit en ontleedt. Er ontstaan koolstof en water.', str:'C6H12O6(s) -> C(s) + H2O(l)', extra:['CO2','O2']},
  {zin:'Zink reageert met zwavel. Er ontstaat zinksulfide (ZnS), een vaste stof.', str:'Zn(s) + S(s) -> ZnS(s)', extra:['SO2']},
  {zin:'Zwavel verbrandt. Er ontstaat zwaveldioxide.', str:'S(s) + O2(g) -> SO2(g)', extra:['SO3']},
  {zin:'Koolstof verbrandt volledig. Er ontstaat koolstofdioxide.', str:'C(s) + O2(g) -> CO2(g)', extra:['CO']},
  {zin:'Propaan reageert met zuurstof. Er ontstaan koolstofdioxide en water.', str:'C3H8(g) + O2(g) -> CO2(g) + H2O(l)', extra:['CO','C4H10']},
  {zin:'Alcohol (ethanol) reageert met zuurstof. Er ontstaan koolstofdioxide en water.', str:'C2H6O(l) + O2(g) -> CO2(g) + H2O(l)', extra:['CO','C2H6']},
  {zin:'Glucose reageert met zuurstof. Er ontstaan koolstofdioxide en water.', str:'C6H12O6(s) + O2(g) -> CO2(g) + H2O(l)', extra:['CO','C']},
  {zin:'Methaan verbrandt met te weinig zuurstof. Er ontstaan koolstofmono-oxide en water.', str:'CH4(g) + O2(g) -> CO(g) + H2O(l)', extra:['CO2','C']},
  {zin:'Water wordt ontleed met elektrische stroom. Er ontstaan waterstof en zuurstof.', str:'H2O(l) -> H2(g) + O2(g)', extra:['H2O2']},
  {zin:'Ammoniak ontleedt. Er ontstaan stikstof en waterstof.', str:'NH3(g) -> N2(g) + H2(g)', extra:[]},
  {zin:'Waterstofchloride ontleedt. Er ontstaan waterstof en chloor.', str:'HCl(g) -> H2(g) + Cl2(g)', extra:[]},
  {zin:'Stikstof reageert met zuurstof. Er ontstaat stikstofmono-oxide.', str:'N2(g) + O2(g) -> NO(g)', extra:['NO2']},
  {zin:'Kalium reageert met chloor. Er ontstaat kaliumchloride (KCl), een vaste stof.', str:'K(s) + Cl2(g) -> KCl(s)', extra:[]},
  {zin:'Zilveroxide (Ag₂O) wordt verhit en ontleedt. Er ontstaan zilver en zuurstof.', str:'Ag2O(s) -> Ag(s) + O2(g)', extra:['AgO']},
  {zin:'Kwikoxide (HgO) wordt verhit en ontleedt. Er ontstaan kwik en zuurstof.', str:'HgO(s) -> Hg(l) + O2(g)', extra:[]},
  {zin:'Zink reageert met zuurstof. Er ontstaat zinkoxide (ZnO), een vaste stof.', str:'Zn(s) + O2(g) -> ZnO(s)', extra:[]},
  {zin:'Waterstof reageert met broom. Er ontstaat waterstofbromide (HBr), een gas.', str:'H2(g) + Br2(l) -> HBr(g)', extra:[]},
  {zin:'Koolstof reageert met zwavel. Er ontstaat koolstofdisulfide, een vloeistof.', str:'C(s) + S(s) -> CS2(l)', extra:['CS']},
  {zin:'Silicium reageert met zuurstof. Er ontstaat siliciumdioxide, een vaste stof.', str:'Si(s) + O2(g) -> SiO2(s)', extra:['SiO']}
];
// De stoffen met een formule die de leerling moet kennen; de rest staat in de zin
function r3ZinTegels(x){
  const e=eqParse(x.str), alle=[...e.L,...e.R], atomen=alle.filter(f=>R3_TWEE[f]).map(f=>R3_TWEE[f]);
  const basis=[...new Set([...alle,...atomen,...x.extra])];
  // Aanvullen tot minstens 7 tegels met andere bekende stoffen, zodat kiezen niet te makkelijk wordt
  const pool=shuffle(['H2O','CO2','CO','O2','H2','N2','Cl2','HCl','NH3','SO2','NO','C','S','H2O2'].filter(f=>!basis.includes(f)));
  while(basis.length<7 && pool.length) basis.push(pool.pop());
  return shuffle(basis);
}
function r3ZinUitleg(x){
  const e=eqParse(x.str), nm=l=>l.map(f=>`${h(r3Naam(f))} (${fmt(f)})`).join(' en ');
  const twee=[...e.L,...e.R].filter(f=>R3_TWEE[f]);
  return `Vóór de pijl: ${nm(e.L)}. Na de pijl: ${nm(e.R)}.${twee.length?` ${twee.map(f=>cap(r3Naam(f))).join(' en ')} ${twee.length>1?'bestaan':'bestaat'} uit moleculen van twee atomen: ${twee.map(fmt).join(', ')}.`:''}`;
}
function r3MaakZinKies(){
  const x=pick(R3_ZIN), e=eqParse(x.str);
  return {soort:'zin', key:x.str, sit:`<p class="zsit">${h(x.zin)}</p>`, steps:[
    {t:'kies', ask:'Welke formules horen in de reactievergelijking? Tik ze allemaal aan.', opts:r3ZinTegels(x), goed:[...e.L,...e.R], uitleg:r3ZinUitleg(x)},
    {t:'coef', ask:'Maak de reactievergelijking kloppend.', str:x.str, uitleg:'Je mag alleen getallen (coëfficiënten) vóór de formules zetten. De formules zelf verander je niet.'}
  ]};
}
function r3MaakZinBouw(){
  const x=pick(R3_ZIN.filter(y=>r3PastInTegels(y.str)));
  return {soort:'bouw', key:x.str, sit:`<p class="zsit">${h(x.zin)}</p>`, steps:[
    {t:'bouw', ask:'Maak de reactievergelijking, met toestanden.', verg:r3Verg(x.str), str:x.str, tegels:r3ZinTegels(x), r:'zin',
      uitleg:r3ZinUitleg(x)+' De toestanden gelden bij kamertemperatuur.'}
  ]};
}

/* ---------- Verbranding: brandstoffen ----------
   st: toestand bij kamertemperatuur. wat: waar je de stof van kent. onv: onvolledige verbranding oefenen. */
const R3_BRANDSTOF = [
  {f:'CH4',st:'g',wat:'aardgas',onv:true},
  {f:'C2H6',st:'g',onv:true},
  {f:'C3H8',st:'g',wat:'campinggas',onv:true},
  {f:'C4H10',st:'g',wat:'het gas in een aansteker',onv:true},
  {f:'C8H18',st:'l',wat:'benzine',onv:true},
  {f:'C2H6O',st:'l',wat:'brandspiritus',onv:true},
  {f:'CH4O',st:'l',onv:true},
  {f:'C6H12O6',st:'s',onv:false},
  {f:'C',st:'s',wat:'houtskool',onv:'CO'},
  {f:'H2',st:'g',onv:false},
  {f:'S',st:'s',onv:false},
  {f:'CO',st:'g',onv:false}
];
const R3_TOE = {O2:'g',CO2:'g',CO:'g',C:'s',H2O:'l',SO2:'g'};
// soort: 'vol', 'CO' (onvolledig, koolstofmono-oxide) of 'C' (onvolledig, roet)
function r3VerbrProducten(B,soort){
  const el=parseFormula(B.f), p=[];
  if(el.C) p.push(soort==='vol'?'CO2':soort);
  if(el.H) p.push('H2O');
  if(el.S) p.push('SO2');
  return p;
}
function r3VerbrStr(B,soort){ return `${B.f}(${B.st}) + O2(g) -> ${r3VerbrProducten(B,soort).map(f=>`${f}(${R3_TOE[f]})`).join(' + ')}`; }

/* ---------- Ontledingsreacties ----------
   str: de vergelijking (zonder coëfficiënten), met toestanden. zin: wat er gebeurt. */
const R3_ONTL = [
  {str:'H2O(l) -> H2(g) + O2(g)', soort:'elektrolyse', zin:'Je leidt elektrische stroom door water. Er ontstaan waterstof en zuurstof.'},
  {str:'CuCl2(aq) -> Cu(s) + Cl2(g)', soort:'elektrolyse', zin:'Je sluit een stroombron aan op een koperchloride-oplossing. Er ontstaan koper en chloor.'},
  {str:'HgO(s) -> Hg(l) + O2(g)', soort:'thermolyse', zin:'Je verhit rood kwikoxide. Er ontstaan kwik en zuurstof.'},
  {str:'Ag2O(s) -> Ag(s) + O2(g)', soort:'thermolyse', zin:'Je verhit zilveroxide. Er ontstaan zilver en zuurstof.'},
  {str:'CaCO3(s) -> CaO(s) + CO2(g)', soort:'thermolyse', zin:'In een kalkoven wordt kalksteen (calciumcarbonaat) sterk verhit. Er ontstaan calciumoxide en koolstofdioxide.'},
  {str:'CuCO3(s) -> CuO(s) + CO2(g)', soort:'thermolyse', zin:'Je verhit groen kopercarbonaat. Het wordt zwart: er ontstaan koperoxide en koolstofdioxide.'},
  {str:'KClO3(s) -> KCl(s) + O2(g)', soort:'thermolyse', zin:'Je verhit kaliumchloraat. Er ontstaan kaliumchloride en zuurstof.'},
  {str:'NaHCO3(s) -> Na2CO3(s) + H2O(g) + CO2(g)', soort:'thermolyse', zin:'In de oven ontleedt natriumwaterstofcarbonaat (bakpoeder) door de warmte. Er ontstaan natriumcarbonaat, waterdamp en koolstofdioxide. Daardoor rijst de cake.'},
  {str:'C12H22O11(s) -> C(s) + H2O(l)', soort:'thermolyse', zin:'Je verhit suiker in een reageerbuis. Er ontstaan koolstof en water.'},
  {str:'C6H12O6(s) -> C(s) + H2O(l)', soort:'thermolyse', zin:'Je verhit glucose sterk. Er ontstaan koolstof en water.'},
  {str:'CH4(g) -> C(s) + H2(g)', soort:'thermolyse', zin:'Methaan wordt bij een heel hoge temperatuur ontleed. Er ontstaan koolstof en waterstof.'},
  {str:'NH3(g) -> N2(g) + H2(g)', soort:'thermolyse', zin:'Ammoniak wordt bij een hoge temperatuur ontleed. Er ontstaan stikstof en waterstof.'},
  {str:'AgCl(s) -> Ag(s) + Cl2(g)', soort:'fotolyse', zin:'Wit zilverchloride wordt in het zonlicht grijs. Er ontstaan zilver en chloor.'},
  {str:'AgBr(s) -> Ag(s) + Br2(l)', soort:'fotolyse', zin:'Op een ouderwets fotorolletje zit zilverbromide. Waar licht op valt, ontstaan zilver en broom.'},
  {str:'AgI(s) -> Ag(s) + I2(s)', soort:'fotolyse', zin:'Zilverjodide ontleedt onder invloed van licht. Er ontstaan zilver en jood.'}
];
// Alleen een beschrijving (zonder vergelijking), voor "welke soort ontleding is dit?"
const R3_ONTL_EXTRA = [
  {soort:'elektrolyse', zin:'In een fabriek maken ze natrium door elektrische stroom door gesmolten keukenzout te leiden.'},
  {soort:'elektrolyse', zin:'Aluminium wordt gemaakt door elektrische stroom door gesmolten aluminiumoxide te leiden.'},
  {soort:'fotolyse', zin:'Waterstofperoxide zit in een bruine fles. In licht zou het langzaam ontleden in water en zuurstof.'},
  {soort:'thermolyse', zin:'Je verhit hout in een afgesloten buis zonder lucht. Er ontstaan houtskool (koolstof), water en gassen.'}
];

/* ---------- Kennisvragen ---------- [vraag, goed, [fout], uitleg] */
const R3_KENNIS_VERBR = [
  ['Welke stoffen ontstaan bij de volledige verbranding van aardgas (methaan, CH₄)?','koolstofdioxide en water',['koolstofmono-oxide en water','koolstof en waterstof','alleen koolstofdioxide'],'Bij volledige verbranding worden alle koolstofatomen CO₂ en alle waterstofatomen H₂O.'],
  ['Wanneer is een verbranding onvolledig?','als er te weinig zuurstof is',['als er te veel zuurstof is','als er water ontstaat','als de brandstof een vloeistof is'],'Bij te weinig zuurstof verbrandt de koolstof niet helemaal tot CO₂. Dan ontstaan ook koolstofmono-oxide (CO) en roet (C).'],
  ['Welke stoffen kunnen bij een onvolledige verbranding van een koolwaterstof ontstaan, naast water?','koolstofmono-oxide en roet (koolstof)',['alleen koolstofdioxide','waterstof en zuurstof','stikstof en zwaveldioxide'],'Bij te weinig zuurstof ontstaan koolstofmono-oxide (CO) en/of roet (C). De waterstof verbrandt wel tot water.'],
  ['Een gasbrander brandt met een gele vlam die roet geeft. Wat is er aan de hand?','er is te weinig zuurstof: de verbranding is onvolledig',['de verbranding is volledig','er is te veel zuurstof','het gas is bijna op'],'De gele kleur komt van gloeiende roetdeeltjes. Roet ontstaat bij onvolledige verbranding, door te weinig lucht.'],
  ['Je zet de luchttoevoer van de gasbrander helemaal open. Wat zie je?','een blauwe, ruisende vlam',['een gele, roetende vlam','de vlam gaat uit','een rode vlam'],'Met genoeg lucht is de verbranding volledig. De vlam is blauw, ruist en geeft geen roet.'],
  ['Waarom is koolstofmono-oxide (CO) zo gevaarlijk?','het is giftig en je kunt het niet zien of ruiken',['het ontploft heel makkelijk','het maakt alles zwart','het is een sterk zuur'],'CO is een kleurloos en reukloos gas. Het is giftig: je merkt het niet op tijd. Daarom hang je een CO-melder op.'],
  ['Waarvoor dient een CO-melder?','hij waarschuwt als er koolstofmono-oxide in de lucht is',['hij meet hoeveel zuurstof er is','hij waarschuwt voor rook van brand','hij meet hoeveel koolstofdioxide er is'],'Een CO-melder piept als er koolstofmono-oxide in de lucht komt, bijvoorbeeld door een cv-ketel of geiser die niet goed brandt.'],
  ['Wat is roet?','koolstof (C)',['koolstofdioxide (CO₂)','koolstofmono-oxide (CO)','as van de brandstof'],'Roet is koolstof die niet verbrand is. Het ontstaat bij onvolledige verbranding.'],
  ['Wat is de formule van koolstofmono-oxide?','CO',['CO₂','Co','C₂O'],'Mono betekent één: één C-atoom en één O-atoom, dus CO. Let op: Co (met een kleine o) is het element kobalt.'],
  ['Welke stof heb je altijd nodig bij een verbranding?','zuurstof',['koolstofdioxide','water','stikstof'],'Een verbranding is een reactie met zuurstof.'],
  ['Welke stof ontstaat bij de verbranding van waterstof?','water',['koolstofdioxide','waterstofperoxide','koolstofmono-oxide'],'Waterstof (H₂) reageert met zuurstof (O₂). Er ontstaat alleen water (H₂O). Er zit geen koolstof in, dus er ontstaat geen CO₂.'],
  ['Welke stof ontstaat bij de verbranding van zwavel?','zwaveldioxide',['zwavelzuur','koolstofdioxide','waterstofsulfide'],'Zwavel (S) reageert met zuurstof tot zwaveldioxide (SO₂).'],
  ['Hoe heten de stoffen die ontstaan als een element verbrandt, zoals CO₂ en SO₂?','oxiden',['zouten','zuren','metalen'],'Bij een verbranding ontstaan oxiden: verbindingen van een element met zuurstof.'],
  ['Welke verbranding levert de meeste warmte op?','een volledige verbranding',['een onvolledige verbranding','ze leveren evenveel warmte','dat hangt af van de kleur van de vlam'],'Bij een volledige verbranding verbrandt alle koolstof tot CO₂. Bij onvolledige verbranding blijft er energie in CO en roet zitten.'],
  ['Waarom moet je een ruimte met een gaskachel goed ventileren?','anders komt er te weinig zuurstof en ontstaat het giftige CO',['anders wordt het te warm','anders gaat de kachel roesten','anders ontstaat er te veel water'],'Zonder frisse lucht raakt de zuurstof op. Dan wordt de verbranding onvolledig en ontstaat koolstofmono-oxide.'],
  ['Met welke stof kun je koolstofdioxide aantonen?','kalkwater: het wordt troebel',['wit kopersulfaat: het wordt blauw','een gloeiende houtspaander: die vlamt op','water: het gaat bruisen'],'Leid je koolstofdioxide door helder kalkwater, dan wordt het kalkwater troebel.'],
  ['Met welke stof kun je water aantonen?','wit kopersulfaat: het wordt blauw',['kalkwater: het wordt troebel','een brandende lucifer: die gaat uit','jood: het wordt paars'],'Wit (watervrij) kopersulfaat wordt blauw als er water bij komt.']
];
const R3_KENNIS_ONTL = [
  ['Hoeveel stoffen staan er bij een ontledingsreactie vóór de pijl?','precies één',['twee','minstens twee','dat verschilt per reactie'],'Bij een ontleding valt één stof uit elkaar in twee of meer nieuwe stoffen. Vóór de pijl staat dus altijd maar één stof.'],
  ['Wat heb je nodig voor een thermolyse?','warmte',['licht','elektrische stroom','zuurstof'],R3_SOORT_UITLEG.thermolyse],
  ['Wat heb je nodig voor een elektrolyse?','elektrische stroom',['warmte','licht','water'],R3_SOORT_UITLEG.elektrolyse],
  ['Wat heb je nodig voor een fotolyse?','licht',['warmte','elektrische stroom','zuurstof'],R3_SOORT_UITLEG.fotolyse],
  ['Welke stoffen kun je ontleden?','ontleedbare stoffen',['niet-ontleedbare stoffen','alle stoffen','alleen gassen'],'Alleen ontleedbare stoffen kun je ontleden. Een niet-ontleedbare stof bestaat uit één soort atoom.'],
  ['Hoeveel stoffen ontstaan er bij een ontleding?','twee of meer',['precies één','geen','altijd drie'],'Bij een ontleding valt één stof uit elkaar in twee of meer nieuwe stoffen.'],
  ['Je moet bij een ontleding steeds energie toevoeren. Hoe heet zo’n reactie?','endotherm',['exotherm','een verbranding','een faseovergang'],'Een reactie die steeds energie nodig heeft, heet endotherm. Stop je met verwarmen, dan stopt de ontleding.'],
  ['Je ontleedt water met elektrische stroom. Welke stoffen ontstaan?','waterstof en zuurstof',['waterstof en koolstofdioxide','alleen waterdamp','zuurstof en ozon'],'Water (H₂O) bestaat uit waterstof- en zuurstofatomen. Bij de elektrolyse ontstaan waterstof (H₂) en zuurstof (O₂).']
];
// "Is dit een ontleding?" Niet-ontledingen: [vergelijking, uitleg]
const R3_GEEN_ONTL = [
  ['2 H2(g) + O2(g) -> 2 H2O(l)','Er staan twee stoffen vóór de pijl. Bij een ontleding staat er maar één stof vóór de pijl.'],
  ['Fe(s) + S(s) -> FeS(s)','Er staan twee stoffen vóór de pijl. Hier ontstaat juist één nieuwe stof uit twee stoffen.'],
  ['CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(l)','Dit is een verbranding: er staan twee stoffen vóór de pijl, methaan en zuurstof.'],
  ['2 Mg(s) + O2(g) -> 2 MgO(s)','Dit is een verbranding van magnesium. Er staan twee stoffen vóór de pijl.'],
  ['N2(g) + 3 H2(g) -> 2 NH3(g)','Er staan twee stoffen vóór de pijl. Bij een ontleding staat er maar één.'],
  ['CaO(s) + CO2(g) -> CaCO3(s)','Er staan twee stoffen vóór de pijl. Het is precies andersom dan de ontleding van calciumcarbonaat.'],
  ['H2(g) + Cl2(g) -> 2 HCl(g)','Er staan twee stoffen vóór de pijl. Bij een ontleding staat er maar één.'],
  ['C(s) + O2(g) -> CO2(g)','Dit is een verbranding van koolstof. Er staan twee stoffen vóór de pijl.'],
  ['H2O(s) -> H2O(l)','Er staat maar één stof vóór de pijl, maar er ontstaat geen nieuwe stof. Dit is smelten: een faseovergang.'],
  ['H2O(l) -> H2O(g)','Er ontstaat geen nieuwe stof: na de pijl staat nog steeds water. Dit is verdampen, een faseovergang.']
];

/* ---------- Hulpjes ---------- */
function r3Naam(f){ return R3_NAAM[f] || f; }
function r3Sol(str){ return eqSolve(str); }
// Vergelijking als HTML, met coëfficiënten (c: getallen of null) en toestanden
function r3EqHTML(str,c,metToe=true){
  const e=eqParse(str), sp=[...e.L,...e.R];
  return `<span class="zeq">${sp.map((f,i)=>`${i===e.L.length?'<span class="zo">→</span>':i?'<span class="zo">+</span>':''}<span class="zterm">${c&&c[i]>1?`<span class="zc">${c[i]}</span>`:''}<span class="zf">${fmt(f)}</span>${metToe&&e.P[i]?`<span class="zs">(${e.P[i]})</span>`:''}</span>`).join('')}</span>`;
}
// Een tekstvergelijking met coëfficiënten ("2 H2(g) + O2(g) -> 2 H2O(l)") omzetten naar str + c
function r3Los(txt){ const c=[]; const str=txt.split('->').map(k=>k.split('+').map(t=>{ const m=/^\s*(\d*)\s*(.*?)\s*$/.exec(t); c.push(m[1]?+m[1]:1); return m[2]; }).join(' + ')).join(' -> '); return {str,c}; }
function r3Opts(goed,fout){ return shuffle([goed,...fout]); }
function r3Verg(str){ const e=eqParse(str), c=r3Sol(str); return {L:e.L.map((f,i)=>({c:c[i],f,st:e.P[i]})), R:e.R.map((f,i)=>({c:c[e.L.length+i],f,st:e.P[e.L.length+i]}))}; }

/* ---------- Isotopen (klas 3, periode 2) ----------
   Echte isotopen [symbool, massagetal]. Atoomnummer uit PT_SYM (data/elementen.js). Neutraal atoom: elektronen = protonen. */
const R3_ISO = [['H',1],['H',2],['H',3],['He',3],['He',4],['Li',6],['Li',7],['Be',9],['B',10],['B',11],['C',12],['C',13],['C',14],['N',14],['N',15],['O',16],['O',17],['O',18],
  ['F',19],['Ne',20],['Ne',22],['Na',23],['Mg',24],['Mg',25],['Mg',26],['Al',27],['Si',28],['P',31],['S',32],['S',34],['Cl',35],['Cl',37],['Ar',40],['K',39],['K',40],['Ca',40],
  ['Fe',56],['Co',59],['Co',60],['Cu',63],['Cu',65],['Zn',64],['Br',79],['Br',81],['Sr',90],['Ag',107],['Ag',109],['I',127],['I',131],['Cs',137],['Au',197],['Hg',202],['Pb',206],['Pb',208],['Rn',222],['U',235],['U',238]];
// Ionen met lading [symbool, massagetal, lading]: veelvoorkomende ionen uit de onderbouw
const R3_ION = [['Li',7,1],['Na',23,1],['K',39,1],['Ag',107,1],['Ag',109,1],['Cu',63,1],['Cs',137,1],['Mg',24,2],['Mg',26,2],['Ca',40,2],['Ba',138,2],['Sr',90,2],
  ['Fe',56,2],['Fe',56,3],['Cu',63,2],['Cu',65,2],['Zn',64,2],['Pb',208,2],['Hg',202,2],['Co',59,2],['Al',27,3],
  ['F',19,-1],['Cl',35,-1],['Cl',37,-1],['Br',79,-1],['Br',81,-1],['I',127,-1],['O',16,-2],['O',18,-2],['S',32,-2],['N',14,-3]];
function r3LadTxt(q){ return q===0?'':(Math.abs(q)>1?Math.abs(q):'')+(q>0?'+':'−'); }
function r3IsoHTML(sym,A,Z,q=0){ return `<span class="r3iso" style="display:inline-flex;align-items:center;font-family:var(--font-display);font-weight:800;font-size:44px;line-height:1"><span style="display:inline-flex;flex-direction:column;align-items:flex-end;font-size:22px;line-height:1.05;margin-right:3px"><span>${A}</span><span>${Z==null?'&nbsp;':Z}</span></span>${sym}${q?`<sup style="font-size:24px;align-self:flex-start;margin-left:2px">${r3LadTxt(q)}</sup>`:''}</span>`; }
function r3MaakIso(metZ,lading){
  const [sym,A,q]=lading ? pick(R3_ION) : [...pick(R3_ISO),0], Z=PT_SYM.indexOf(sym)+1, naam=PT_NAME[Z-1], N=A-Z, E=Z-q;
  const wat = q>0 ? `een positief ion: het heeft ${q===1?'1 elektron':q+' elektronen'} afgestaan` : q<0 ? `een negatief ion: het heeft ${-q===1?'1 elektron':-q+' elektronen'} opgenomen` : '';
  const big=`<div class="r3isobox" style="text-align:center;margin:8px 0 10px">${r3IsoHTML(sym,A,metZ?Z:null,q)}<p class="sub-note">${q?h(naam)+'-ion':h(naam)+'-'+A}${metZ?'':' · zoek het atoomnummer op in het periodiek systeem'}</p></div>`;
  const eUitleg = q ? `De lading is ${Math.abs(q)}${q>0?'+':'−'}: dit is ${wat}. Dus <b>elektronen</b> = ${Z} ${q>0?'−':'+'} ${Math.abs(q)} = ${E}.`
    : `Een atoom is neutraal: evenveel <b>elektronen</b> als protonen, dus ${Z}.`;
  return {soort:'iso', key:sym+A+(metZ?'z':'')+(q?'q'+q:''), steps:[{t:'num', ask:`Hoeveel protonen, neutronen en elektronen heeft dit ${q?'ion':'atoom'}?`, big, sym, A, Z, q, metZ,
    fields:[['protonen',Z],['neutronen',N],['elektronen',E]],
    uitleg:`${cap(naam)} heeft atoomnummer ${Z}: dat is het aantal <b>protonen</b>. ${metZ?'':'Het atoomnummer vind je in het periodiek systeem. '}Het massagetal ${A} is protonen + neutronen, dus <b>neutronen</b> = ${A} − ${Z} = ${N}. ${eUitleg}`}]};
}
// Periodiek systeem bij de isotopen: leerlingen hebben zelf geen BINAS. Uitklapbaar, met atoomnummer en symbool.
let r3PtOpen=false;
function r3PtKnop(){
  let cel='';
  for(let z=1;z<=118;z++){ const [c,r]=ptPos(z), rij=r>8?Math.round(r)+1:r;
    cel+=`<span class="r3pt-c" style="grid-column:${c};grid-row:${rij}" title="${h(PT_NAME[z-1])}"><i>${z}</i>${PT_SYM[z-1]}</span>`; }
  return `<div class="r3pt"><button type="button" class="btn ghost small r3pt-knop" data-act="r3Pt" aria-expanded="${r3PtOpen}">${r3PtOpen?'Verberg':'Open'} het periodiek systeem</button>
    <div class="r3pt-paneel"${r3PtOpen?'':' hidden'}><div class="r3pt-scroll" tabindex="0" aria-label="Periodiek systeem met atoomnummers. Schuif opzij voor meer."><div class="r3pt-grid">${cel}</div></div><p class="sub-note">Klein getal: atoomnummer. Schuif opzij voor de rest van de tabel.</p></div></div>`;
}
function r3PtWissel(){
  r3PtOpen=!r3PtOpen;
  const k=document.querySelector('.r3pt-knop'), p=document.querySelector('.r3pt-paneel');
  if(k){ k.setAttribute('aria-expanded',String(r3PtOpen)); k.textContent=(r3PtOpen?'Verberg':'Open')+' het periodiek systeem'; }
  if(p) p.hidden=!r3PtOpen;
}

/* ---------- Opgaven maken ---------- */
function r3MC(ask,big,goed,fout,uitleg){ return {t:'mc',ask,big,opts:r3Opts(goed,fout),goed,uitleg}; }
function r3Kennis(lijst){ const [v,g,f,u]=lijst; return {soort:'kennis',key:v,steps:[r3MC(v,'',g,f,u)]}; }
// Verbranding, niveau 2: welke stoffen ontstaan, dan kloppend maken
function r3VerbrSituatie(B,soort){
  const naam=r3Naam(B.f), wie=`<b>${h(cap(naam))}</b> (${fmt(B.f)})${B.wat?`, bekend van ${h(B.wat)},`:''}`;
  if(soort==='vol') return `${wie} verbrandt volledig.`;
  if(soort==='CO') return `${wie} verbrandt met te weinig zuurstof. De CO-melder gaat af. Er ontstaat geen koolstofdioxide.`;
  return `${wie} verbrandt met te weinig zuurstof. Er ontstaat zwart roet. Er ontstaat geen koolstofdioxide.`;
}
function r3VerbrUitleg(B,soort){
  const p=r3VerbrProducten(B,soort), el=parseFormula(B.f);
  const delen=[];
  if(el.C) delen.push(soort==='vol'?'de koolstof verbrandt tot koolstofdioxide (CO₂)':soort==='CO'?'de koolstof verbrandt maar half, tot koolstofmono-oxide (CO)':'een deel van de koolstof verbrandt niet en blijft over als roet (C)');
  if(el.H) delen.push('de waterstof verbrandt tot water (H₂O)');
  if(el.S) delen.push('de zwavel verbrandt tot zwaveldioxide (SO₂)');
  return `${soort==='vol'?'Bij volledige verbranding':'Bij te weinig zuurstof'}: ${delen.join(' en ')}. Er ontstaat dus ${p.map(f=>fmt(f)).join(' en ')}.`;
}
function r3KiesSoort(B){ return B.onv===true ? pick(['vol','vol','CO','C']) : B.onv==='CO' ? pick(['vol','CO']) : 'vol'; }
function r3MaakProducten(){
  const B=pick(R3_BRANDSTOF), soort=r3KiesSoort(B), p=r3VerbrProducten(B,soort), str=r3VerbrStr(B,soort);
  const opts=shuffle(parseFormula(B.f).S ? ['SO2','SO3','CO2','H2O','O2','S'] : ['CO2','CO','C','H2O','H2','O2']);
  return {soort:'producten', key:B.f+soort, sit:r3VerbrSituatie(B,soort), steps:[
    {t:'kies', ask:'Welke stoffen ontstaan? Tik ze allemaal aan.', opts, goed:p, uitleg:r3VerbrUitleg(B,soort)},
    {t:'coef', ask:'Maak de reactievergelijking kloppend.', str, uitleg:'Begin met de atomen die maar in één stof links en één stof rechts zitten (C en H). Zuurstof doe je als laatste: O-atomen zitten rechts in meer stoffen.'}
  ]};
}
// Verbranding, niveau 3: de hele vergelijking zelf maken. Alleen reacties met coëfficiënten t/m 9 (er zijn tegels 2 t/m 9).
function r3PastInTegels(str){ const c=r3Sol(str); return c && c.every(x=>x<=9); }
function r3MaakVerbrBouw(){
  for(let n=0;n<50;n++){
    const B=pick(R3_BRANDSTOF), soort=r3KiesSoort(B), str=r3VerbrStr(B,soort);
    if(!r3PastInTegels(str)) continue;
    const el=parseFormula(B.f), p=r3VerbrProducten(B,soort);
    const tegels=el.S ? ['S','O2','SO2','SO3','O','H2O'] : B.f==='H2' ? ['H2','O2','H2O','H','O','H2O2'] : [B.f,'O2','CO2','CO','C','H2O','H2','O'];
    return {soort:'bouw', key:B.f+soort, sit:r3VerbrSituatie(B,soort), steps:[
      {t:'bouw', ask:'Maak de reactievergelijking, met toestanden.', verg:r3Verg(str), str, tegels:shuffle([...new Set(tegels)]), r:'verbr', vsoort:soort,
        uitleg:r3VerbrUitleg(B,soort)+' Zuurstof (O₂) staat vóór de pijl.'}
    ]};
  }
}
// Ontleding, niveau 1: welke soort?
function r3MaakSoort(){
  const x=pick(R3_ONTL.concat(R3_ONTL_EXTRA));
  return {soort:'soort', key:x.zin, steps:[{t:'mc', ask:'Welke soort ontleding is dit?', big:`<p class="zsit">${h(x.zin)}</p>`, opts:R3_SOORTEN.slice(), goed:x.soort, uitleg:R3_SOORT_UITLEG[x.soort]}]};
}
// Ontleding, niveau 2: is dit een ontleding?
function r3MaakHerken(ja){
  if(ja){ const x=pick(R3_ONTL), c=r3Sol(x.str);
    return {soort:'herken', key:x.str, steps:[{t:'mc', ask:'Is dit een ontledingsreactie?', big:`<div class="zline r3eq">${r3EqHTML(x.str,c)}</div>`, opts:['ja','nee'], goed:'ja',
      uitleg:`Ja. Er staat maar één stof vóór de pijl: ${h(r3Naam(eqParse(x.str).L[0]))}. Die valt uiteen in ${eqParse(x.str).R.length} nieuwe stoffen.`}]}; }
  const [txt,u]=pick(R3_GEEN_ONTL), {str,c}=r3Los(txt);
  return {soort:'herken', key:txt, steps:[{t:'mc', ask:'Is dit een ontledingsreactie?', big:`<div class="zline r3eq">${r3EqHTML(str,c)}</div>`, opts:['ja','nee'], goed:'nee', uitleg:'Nee. '+u}]};
}
// Ontleding, niveau 3: opzet kiezen, soort kiezen, kloppend maken
const R3_TWEE = {O2:'O',H2:'H',Cl2:'Cl',Br2:'Br',I2:'I',N2:'N'};
function r3Opzet(x){
  const e=eqParse(x.str), A=e.L[0], R=e.R, txt=(L,Rr)=>`${L.map(fmt).join(' + ')} → ${Rr.map(fmt).join(' + ')}`;
  const goed=txt([A],R), fout=[txt(R,[A]), `${fmt(A)} + ${R3_ENERGIE[x.soort]} → ${R.map(fmt).join(' + ')}`];
  const twee=R.find(f=>R3_TWEE[f]);
  fout.push(twee ? txt([A],R.map(f=>f===twee?R3_TWEE[f]:f)) : txt([A,'O2'],R));
  return {goed,fout,twee};
}
function r3MaakKloppend(){
  const x=pick(R3_ONTL), e=eqParse(x.str), o=r3Opzet(x), A=e.L[0];
  return {soort:'kloppend', key:x.str, sit:`<p class="zsit">${h(x.zin)}</p>`, steps:[
    {t:'mc', ask:'Welke opzet van de reactievergelijking is goed?', big:'', opts:r3Opts(o.goed,o.fout), goed:o.goed, html:true,
      uitleg:`Bij een ontleding staat er maar één stof vóór de pijl: ${fmt(A)}. ${cap(R3_ENERGIE[x.soort])} is energie en geen stof, dus dat zet je niet in de vergelijking.${o.twee?` ${cap(r3Naam(o.twee))} bestaat uit moleculen ${fmt(o.twee)}.`:''}`},
    {t:'mc', ask:'Welke soort ontleding is dit?', big:'', opts:R3_SOORTEN.slice(), goed:x.soort, uitleg:R3_SOORT_UITLEG[x.soort]},
    {t:'coef', ask:'Maak de reactievergelijking kloppend.', str:x.str, uitleg:'Er blijft maar één stof vóór de pijl staan. Je mag alleen getallen (coëfficiënten) vóór de formules zetten, niet de formules zelf veranderen.'}
  ]};
}
// Ontleding, niveau 4: zelf opstellen
function r3MaakOntlBouw(){
  const x=pick(R3_ONTL.filter(y=>r3PastInTegels(y.str))), e=eqParse(x.str), A=e.L[0];
  const tegels=[A,...e.R, R3_ENERGIE[x.soort]];
  const twee=e.R.find(f=>R3_TWEE[f]); if(twee) tegels.push(R3_TWEE[twee]);
  if(!e.R.includes('O2')) tegels.push('O2');
  return {soort:'bouw', key:x.str, sit:`<p class="zsit">${h(x.zin)}</p>`, steps:[
    {t:'bouw', ask:'Maak de reactievergelijking, met toestanden.', verg:r3Verg(x.str), str:x.str, tegels:shuffle([...new Set(tegels)]), r:'ontl', esoort:x.soort,
      uitleg:`Vóór de pijl staat alleen ${h(r3Naam(A))}. ${cap(R3_ENERGIE[x.soort])} is energie, geen stof.`}
  ]};
}
function r3MaakOpgave(t,level){
  if(R3X.maak[level]) return R3X.maak[level](t);
  if(level==='zinkies') return r3MaakZinKies();
  if(level==='zinbouw') return r3MaakZinBouw();
  if(level==='isonot') return r3MaakIso(true);
  if(level==='isonaam') return r3MaakIso(false);
  if(level==='isolad') return r3MaakIso(true,true);
  if(level==='kennis') return r3Kennis(pick(R3_KENNIS_VERBR));
  if(level==='producten') return r3MaakProducten();
  if(level==='opstellen') return r3MaakVerbrBouw();
  if(level==='soorten') return Math.random()<0.6 ? r3MaakSoort() : r3Kennis(pick(R3_KENNIS_ONTL));
  if(level==='herkennen') return r3MaakHerken(Math.random()<0.5);
  if(level==='kloppend') return r3MaakKloppend();
  return r3MaakOntlBouw();
}
function r3Nieuw(q){ q.i=0; q.fout=false; q.steps.forEach(s=>{ s.tries=0; s.fase='ask'; s.msg=null; s.mis=[]; s.sel=[]; s.tok=[]; s.ok=null; s.gekozen=null; s.draft=null;
  if(s.t==='coef'){ s.coeffs=Array(eqParse(s.str).L.length+eqParse(s.str).R.length).fill(''); s.solved=false; s.nsel=null; s.fout=false; } }); return q; }

/* ---------- Ronde ---------- */
function r3Start(t,level,herhaal){
  let qs;
  if(herhaal) qs=herhaal.map(q=>r3Nieuw(JSON.parse(JSON.stringify(q))));
  else { qs=[]; const keys=new Set(); let n=0;
    while(qs.length<(R3X.ronde[level]||R3_RONDE[level]) && n++<300){ const q=r3MaakOpgave(t,level); if(!q || (keys.has(q.key) && n<250)) continue; keys.add(q.key); qs.push(r3Nieuw(q)); } }
  S.r3={topic:t, level, qs, cur:0, klaar:0};
  go({name:'r3',topic:t});
}
function r3Cur(){ const Z=S.r3; return Z && Z.qs[Z.cur]; }
function r3Stap(){ const q=r3Cur(); return q && q.steps[q.i]; }
// Voor de getallen-tegels en vakjes (kern/interactie.js en setCoef): de huidige kloppend-maak-stap
function r3Coef(){ const s=r3Stap(); if(!s || s.t!=='coef') return null; return {get coeffs(){ return s.coeffs; }, get solved(){ return s.solved; }, get sel(){ return s.nsel; }, set sel(v){ s.nsel=v; }}; }
function r3Tel(s,ok){ const t=S.r3.topic; if(s.tries===0) count(ok,t); else if(ok && s.tries===1 && !s.hintGeteld){ hintFix(t); s.hintGeteld=true; } }
function r3KlaarStap(ok){ const q=r3Cur(), s=r3Stap(); s.fase='fb'; s.ok=ok; if(!ok) q.fout=true; save(); render({still:true}); if(!ok) shakeCard(); }
function r3Bol(q,wanneer){
  return q.steps.map((s,k)=>{ if(!wanneer) return ''; return s.ok===false?'f' : s.ok===true?(s.tries?'h':'g') : wanneer===1&&k===q.i?'n' : ''; });
}
// Meerkeuze: één poging
function r3Kies(arg){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='mc') return;
  const ok=arg===s.goed; r3Tel(s,ok); s.gekozen=arg; r3KlaarStap(ok);
}
function r3Weetniet(){
  const s=r3Stap(); if(!s || s.fase!=='ask') return;
  if(s.tries===0) count(false,S.r3.topic);
  s.idk=true;
  if(R3X.weetniet[s.t]) R3X.weetniet[s.t](s);
  if(s.t==='coef'){ s.coeffs=r3Sol(s.str).map(v=>v===1?'':String(v)); s.solved=true; }
  r3KlaarStap(false);
}
// Stoffen aantikken
function r3Toggle(f){ const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='kies') return; const i=s.sel.indexOf(f); if(i<0) s.sel.push(f); else s.sel.splice(i,1); save(); render({still:true}); }
function r3KiesCheck(){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='kies') return;
  const mist=s.goed.filter(f=>!s.sel.includes(f)), teveel=s.sel.filter(f=>!s.goed.includes(f)), ok=!mist.length && !teveel.length;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true;
  if(s.tries>=2) return r3KlaarStap(false);
  const t=teveel[0];
  if(S.r3.topic==='opst'){
    s.msg = t && Object.values(R3_TWEE).includes(t) && s.goed.includes(t+'2') ? `${cap(r3Naam(t+'2'))} bestaat uit moleculen van twee atomen: ${fmt(t+'2')}, niet ${fmt(t)}.`
      : teveel.length ? `${teveel.map(fmt).join(' en ')} ${teveel.length>1?'horen':'hoort'} niet in deze reactie. Lees de zin nog eens.`
      : `Je mist nog ${mist.length===1?'een stof':mist.length+' stoffen'}. Zet alle stoffen uit de zin erin: de beginstoffen én de reactieproducten.`;
    save(); render({still:true}); shakeCard(); return;
  }
  s.msg = t==='O2' ? 'Zuurstof (O₂) is een beginstof: die wordt bij de verbranding gebruikt. Hij staat vóór de pijl.'
    : t==='H2' ? 'Waterstof verbrandt: er ontstaat geen H₂, maar een oxide van waterstof.'
    : t==='CO' || t==='C' || t==='CO2' ? 'Kijk nog eens naar de koolstof. Is de verbranding volledig of onvolledig?'
    : t==='SO3' ? 'Bij de verbranding van zwavel ontstaat zwaveldioxide, met twee O-atomen.'
    : t==='S' ? 'Zwavel is de brandstof: die wordt gebruikt.'
    : teveel.length ? `${teveel.map(fmt).join(' en ')} ontstaat hier niet.`
    : `Je mist nog ${mist.length===1?'een stof':mist.length+' stoffen'}. Welke atomen zitten er in de brandstof? Van elk atoom ontstaat een product.`;
  save(); render({still:true}); shakeCard();
}
// Getallen invullen (isotopen)
function r3NumCheck(vals){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='num') return;
  const n=vals.map(v=>String(v).trim());
  if(n.some(v=>!/^\d{1,3}$/.test(v))){ s.msg='Vul in elk vakje een heel getal in.'; s.vorm=true; s.draft=n; save(); render({still:true}); return; }
  s.draft=n; const fout=s.fields.map(([naam,val],i)=>+n[i]===val?null:naam).filter(Boolean), ok=!fout.length;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true; s.vorm=false;
  if(s.tries>=2) return r3KlaarStap(false);
  const tips=[];
  if(fout.includes('protonen')) tips.push(s.metZ ? 'Het aantal protonen is het atoomnummer: het onderste getal.' : `Het aantal protonen is het atoomnummer. Zoek ${h(PT_NAME[s.Z-1])} op in het periodiek systeem.`);
  if(fout.includes('neutronen')) tips.push('Het massagetal (het bovenste getal) is protonen + neutronen samen. Neutronen = massagetal − atoomnummer.');
  if(fout.includes('elektronen')) tips.push(s.q>0 ? 'Een positief ion heeft elektronen afgestaan: elektronen = protonen − lading.' : s.q<0 ? 'Een negatief ion heeft elektronen opgenomen: elektronen = protonen + lading.' : 'Een atoom is neutraal: het heeft evenveel elektronen als protonen.');
  s.msg=`Nog niet goed: ${fout.join(' en ')}. ${tips.join(' ')}`;
  save(); render({still:true}); shakeCard();
}
// Kloppend maken
function r3CoefCheck(){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='coef') return;
  if(s.coeffs.some(v=>v!=='' && (!/^\d+$/.test(v)||+v<1))){ s.msg='Gebruik alleen hele getallen vanaf 1. Een leeg vakje telt als 1.'; s.vorm=true; save(); render({still:true}); return; }
  const a=eqAnalyse(s.str,s.coeffs), ok=a.bal && a.g===1;
  if(a.bal && a.g>1){ s.msg=`Het klopt, maar het kan kleiner. Alle getallen zijn deelbaar door ${a.g}.`; s.vorm=true; save(); render({still:true}); return; }
  r3Tel(s,ok);
  if(ok){ s.solved=true; if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true; s.vorm=false;
  s.msg=`Nog niet kloppend. Begin met tellen bij <b>${startElement(a)}</b>.`;
  save(); render({still:true}); shakeCard();
}
function r3CoefLeeg(){ const s=r3Stap(); if(!s || s.t!=='coef' || s.fase!=='ask') return; s.coeffs=s.coeffs.map(()=>''); s.msg=null; save(); render({still:true}); }

/* ---------- Zelf opstellen met tegels ---------- */
function r3Tok(arg){ const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='bouw' || s.tok.length>=40) return; s.tok.push(arg); s.msg=null; save(); render({still:true}); }
function r3TokTerug(){ const s=r3Stap(); if(!s || s.fase!=='ask') return; s.tok.pop(); s.msg=null; save(); render({still:true}); }
function r3TokWis(){ const s=r3Stap(); if(!s || s.fase!=='ask') return; s.tok=[]; s.msg=null; save(); render({still:true}); }
function r3LeesVerg(tok){
  const pijlen=tok.filter(x=>x==='>').length;
  if(!tok.length) return {fout:'Tik eerst tegels aan om de vergelijking te maken.'};
  if(pijlen===0) return {fout:'Er staat nog geen pijl in je vergelijking.'};
  if(pijlen>1) return {fout:'Een vergelijking heeft maar één pijl.'};
  const p=tok.indexOf('>'), uit={};
  for(const [naam,d] of [['L',tok.slice(0,p)],['R',tok.slice(p+1)]]){
    const termen=[[]]; d.forEach(x=>{ if(x==='+') termen.push([]); else termen[termen.length-1].push(x); });
    if(termen.length===1 && !termen[0].length) return {fout:`${naam==='L'?'Links':'Rechts'} van de pijl staat nog niets.`};
    const lijst=[];
    for(const t of termen){
      if(!t.length) return {fout:'Er staat een + zonder stof ernaast.'};
      const f=t.filter(x=>x.startsWith('f:')), c=t.filter(x=>x.startsWith('c:')), st=t.filter(x=>x.startsWith('st:'));
      if(f.length===0) return {fout:'Er staat een coëfficiënt of toestand zonder stof.'};
      if(f.length>1) return {fout:'Tussen twee stoffen hoort een +.'};
      if(c.length>1 || st.length>1) return {fout:'Per stof één coëfficiënt en één toestand. Schrijf zo: coëfficiënt, formule, toestand. Bijvoorbeeld 2 H₂O(l).'};
      const fi=t.indexOf(f[0]);
      if((c.length && t.indexOf(c[0])>fi) || (st.length && t.indexOf(st[0])<fi)) return {fout:'Zet de coëfficiënt vóór de formule en de toestand erachter. Bijvoorbeeld 2 H₂O(l).'};
      lijst.push({c:c.length?+c[0].slice(2):1, f:f[0].slice(2), st:st.length?st[0].slice(3):null});
    }
    uit[naam]=lijst;
  }
  return uit;
}
const r3IsEnergie=f=>['warmte','licht','stroom'].includes(f);
// Nakijken: null (goed) of een tip
function r3KijkBouw(s,u){
  const e=s.verg, alle=u.L.concat(u.R), set=l=>l.map(x=>x.f).sort().join('|');
  const bekend=new Set(e.L.concat(e.R).map(x=>x.f)), verwacht=f=>e.L.concat(e.R).find(x=>x.f===f);
  // 1. Welke stoffen
  const en=alle.find(x=>r3IsEnergie(x.f));
  if(en) return `${cap(en.f)} is energie en geen stof. Energie zet je niet in de reactievergelijking.`;
  const atoom=alle.find(x=>Object.values(R3_TWEE).includes(x.f) && !bekend.has(x.f));
  if(atoom){ const m=atoom.f+'2'; return `${cap(r3Naam(m))} bestaat uit moleculen ${fmt(m)}. Schrijf ${fmt(m)}, niet ${fmt(atoom.f)}.`; }
  const vreemd=alle.find(x=>!bekend.has(x.f));
  if(vreemd){
    const f=vreemd.f;
    if(s.r==='verbr'){
      if(f==='CO') return 'Bij deze verbranding ontstaat geen koolstofmono-oxide (CO). Lees nog eens wat er ontstaat.';
      if(f==='CO2') return 'Er ontstaat hier geen koolstofdioxide (CO₂): de verbranding is onvolledig.';
      if(f==='C') return 'Er ontstaat hier geen roet (C). Lees nog eens wat er ontstaat.';
      if(f==='H2') return 'Waterstof verbrandt tot water. Er ontstaat geen H₂.';
      if(f==='SO3') return 'Bij de verbranding van zwavel ontstaat zwaveldioxide (SO₂).';
      if(f==='H2O2') return 'Bij de verbranding van waterstof ontstaat water (H₂O), geen waterstofperoxide.';
      if(f==='H2O') return 'Er zit geen waterstof in de brandstof, dus er ontstaat geen water.';
    }
    if(s.r==='ontl' && f==='O2') return 'Bij een ontleding komt er geen zuurstof bij. Er staat maar één stof vóór de pijl.';
    return `${fmt(f)} hoort niet in deze vergelijking.`;
  }
  if(set(u.L)===set(e.R) && set(u.R)===set(e.L)) return 'Andersom: de beginstoffen staan vóór de pijl, de reactieproducten erachter.';
  const dubbel=alle.map(x=>x.f).find((f,i,a)=>a.indexOf(f)!==i);
  if(dubbel) return `${fmt(dubbel)} staat er twee keer in. Zet er liever een getal voor.`;
  if(set(u.L)!==set(e.L) || set(u.R)!==set(e.R)){
    if(s.r==='ontl' && u.L.length>1) return 'Bij een ontleding staat er maar één stof vóór de pijl.';
    if(s.r==='verbr' && !u.L.some(x=>x.f==='O2')) return 'Bij een verbranding reageert de brandstof met zuurstof. Zet O₂ vóór de pijl.';
    const mis=alle.find(x=>(e.L.some(y=>y.f===x.f) && u.R.includes(x)) || (e.R.some(y=>y.f===x.f) && u.L.includes(x)));
    if(mis) return `${fmt(mis.f)} staat aan de verkeerde kant van de pijl.`;
    return 'Er ontbreekt nog een stof.';
  }
  // 2. Toestanden
  if(alle.some(x=>!x.st)) return 'Achter elke stof hoort een toestand: (s), (l), (g) of (aq).';
  const fout=alle.find(x=>{ const v=verwacht(x.f); return x.f==='H2O' ? !['l','g'].includes(x.st) : x.st!==v.st; });
  if(fout){ const v=verwacht(fout.f), st=fout.f==='H2O'?'l':v.st;
    return fout.f==='H2O' ? 'Water is een vloeistof (l). Bij een verbranding mag ook (g): dan is het waterdamp.'
      : st==='aq' ? `${cap(r3Naam(fout.f))} is hier opgelost in water: (aq).`
      : `Kijk nog eens naar de toestand van ${h(r3Naam(fout.f))} (${fmt(fout.f)}). Bij kamertemperatuur is dat ${R3_TOE_WOORD[st]}: (${st}).`; }
  // 3. Getallen
  const tel={}; u.L.forEach(x=>{ const p=parseFormula(x.f); for(const k in p){ tel[k]=(tel[k]||0)+x.c*p[k]; } });
  const telR={}; u.R.forEach(x=>{ const p=parseFormula(x.f); for(const k in p){ telR[k]=(telR[k]||0)+x.c*p[k]; } });
  const scheef=Object.keys(Object.assign({},tel,telR)).filter(k=>(tel[k]||0)!==(telR[k]||0));
  if(scheef.length){ const k=scheef.find(x=>x!=='O'&&x!=='H')||scheef.find(x=>x!=='O')||scheef[0];
    return `Nog niet kloppend. Tel de ${k}-atomen: links ${tel[k]||0}, rechts ${telR[k]||0}.`; }
  const g=alle.map(x=>x.c).reduce((a,b)=>gcd(a,b));
  if(g>1) return 'Het klopt, maar gebruik de kleinste getallen die kunnen.';
  return null;
}
function r3BouwCheck(){
  const s=r3Stap(), q=r3Cur(); if(!s || s.fase!=='ask' || s.t!=='bouw') return;
  const u=r3LeesVerg(s.tok);
  if(u.fout){ s.msg=u.fout; s.vorm=true; save(); render({still:true}); shakeCard(); return; }   // vormfout telt niet als poging
  const tip=r3KijkBouw(s,u), ok=!tip;
  r3Tel(s,ok);
  if(ok){ if(s.tries) q.fout=true; return r3KlaarStap(true); }
  s.tries++; q.fout=true; s.msg=tip; s.vorm=false; save(); render({still:true}); shakeCard();
}
function r3Volgende(){
  const Z=S.r3, q=r3Cur(), s=r3Stap(); if(!s || s.fase!=='fb') return;
  if(q.i<q.steps.length-1){ q.i++; transition('next',()=>{ save(); render({fresh:true}); }); return; }
  if(!q.fout) Z.klaar++;
  Z.cur++;
  if(Z.cur>=Z.qs.length) r3VgOpslaan(Z);
  transition(Z.cur>=Z.qs.length?'fwd':'next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
function r3VgOpslaan(Z){
  if(!S.r3Vg) S.r3Vg={};
  const k=Z.topic+':'+Z.level, v=S.r3Vg[k]||(S.r3Vg[k]={rondes:0,goed:0,tot:0,best:0});
  v.rondes++; v.goed+=Z.klaar; v.tot+=Z.qs.length; v.best=Math.max(v.best,Math.round(Z.klaar/Z.qs.length*100));
}

/* ---------- Weergave ---------- */
const R3_NIVEAU_TEGEL = {zinkies:'Aa', zinbouw:'2HCl', isonot:'¹²C', isonaam:'Na', isolad:'Na⁺', kennis:'CO', producten:'CO2', opstellen:'2H2O', soorten:'Δ', herkennen:'?', kloppend:'2Ag', zelf:'AgCl'};
function vR3Menu(t){
  const T=TOPICS[t];
  const instel=S.screen.deel && R3X.instel[S.screen.deel];
  if(instel){ const lv=T.levels.find(l=>l[0]===S.screen.deel);
    return `${backBtn(T.title,'topic',t)}
  <div class="split tl"><div class="split-a tl-head">
  <div class="tl-title"><span class="tile" aria-hidden="true">${tegelInhoud(R3X.tegel[lv[0]]||'?')}</span><div style="min-width:0"><h1 class="title-l">${h(lv[1])}</h1></div></div>
  <p class="lead">${h(lv[2])}</p></div><div class="split-b">
  ${instel()}
  <div class="btns"><button class="btn wide" data-act="r3Start" data-arg="${t}|${lv[0]}">Start nieuwe ronde · ${R3X.ronde[lv[0]]||8} vragen</button></div>`; }
  const help = R3X.help[t] ? R3X.help[t]() : t==='iso' ? `<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
      <div style="text-align:center">${r3IsoHTML('C',14,6)}</div>
      <p class="help">Onder: het <b>atoomnummer</b> = aantal protonen. Boven: het <b>massagetal</b> = protonen + neutronen.</p>
      <p class="help">Neutronen = massagetal − atoomnummer: 14 − 6 = 8. Een atoom is neutraal: elektronen = protonen = 6.</p>
      <p class="help">Isotopen van een element hebben evenveel protonen, maar een ander aantal neutronen.</p><p class="help">Een ion heeft een lading. Bij 2+ heeft het atoom 2 elektronen afgestaan, bij 2− heeft het er 2 opgenomen. Het aantal protonen en neutronen blijft gelijk.</p></div>`
    : t==='verbr' ? `<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
      <p class="help"><b>Volledige verbranding</b> (genoeg zuurstof): kleurloze of blauwe vlam. C wordt CO₂, H wordt H₂O en S wordt SO₂.</p>
      <p class="help"><b>Onvolledige verbranding</b> (te weinig zuurstof): gele vlam. Uit C ontstaat dan ook koolstofmono-oxide (CO) en/of roet (C). H wordt nog steeds H₂O en S wordt SO₂.</p>
      <p class="help">Zo stel je de vergelijking op: brandstof en zuurstof (O₂) vóór de pijl, de reactieproducten erachter. Maak daarna kloppend. De coëfficiënt van O₂ doe je als laatste.</p>
      <div class="zline r3eq">${r3EqHTML('CH4(g) + O2(g) -> CO2(g) + H2O(l)',[1,2,1,2])}</div></div>`
    : t==='opst' ? `<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
      <p class="help">Zo stel je een reactievergelijking op. Voorbeeld: stikstof reageert met waterstof tot ammoniak.</p>
      ${stepsHTML([['Reactieschema','Namen van de beginstoffen vóór de pijl, de reactieproducten erachter, met de toestand:<br><b>stikstof (g) + waterstof (g) → ammoniak (g)</b>'],
        ['In formules','<b>N₂(g) + H₂(g) → NH₃(g)</b>'],
        ['Kloppend maken','<b>N₂(g) + 3 H₂(g) → 2 NH₃(g)</b>']])}
      <p class="help">Let op: waterstof, zuurstof, stikstof, fluor, chloor, broom en jood bestaan uit moleculen van twee atomen (H₂, O₂, N₂, F₂, Cl₂, Br₂, I₂).</p></div>`
    : `<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
      <p class="help">Bij een <b>ontleding</b> valt één stof uiteen in twee of meer nieuwe stoffen. Vóór de pijl staat altijd maar één stof.</p>
      <p class="help"><b>Thermolyse</b>: met warmte · <b>elektrolyse</b>: met elektrische stroom · <b>fotolyse</b>: door licht. Voor de meeste ontledingen is energie nodig: ze zijn endotherm.</p>
      <div class="zline r3eq">${r3EqHTML('H2O(l) -> H2(g) + O2(g)',[2,2,1])}</div></div>`;
  return `${vTopicHead(t)}
  <div class="cards">${T.levels.map(([id,titel,uitleg])=>{ const v=(S.r3Vg||{})[t+':'+id];
    return `<button class="card" data-act="${R3X.instel[id]?'topic':'r3Start'}" data-arg="${t}|${id}"><span class="tile" aria-hidden="true">${tegelInhoud(R3X.tegel[id]||R3_NIVEAU_TEGEL[id]||'?')}</span><span class="body"><h3>${h(titel)}</h3><p>${h(uitleg)}</p>${v?`<p><span class="pill good">beste ronde ${v.best}%</span></p>`:''}</span><span class="chev">${ICON.chev}</span></button>`; }).join('')}</div>
  ${help}`;
}
function r3TokHTML(x){
  if(x.startsWith('f:')) return `<span class="zf">${fmt(x.slice(2))}</span>`;
  if(x.startsWith('c:')) return `<span class="zc">${x.slice(2)}</span>`;
  if(x.startsWith('st:')) return `<span class="zs">(${x.slice(3)})</span>`;
  return `<span class="zo">${x==='>'?'→':'+'}</span>`;
}
function r3TokRij(tok){ let uit='', term=''; const sluit=()=>{ if(term){ uit+=`<span class="zterm">${term}</span>`; term=''; } };
  tok.forEach(x=>{ if(x==='+'||x==='>'){ sluit(); uit+=r3TokHTML(x); } else term+=r3TokHTML(x); }); sluit(); return uit; }
function r3Knop(arg,inhoud,s,i){
  const fb=s.fase==='fb', fout=fb&&s.gekozen===arg&&arg!==s.goed, goed=fb&&arg===s.goed;
  return `<button class="opt name${fout?' wrong':goed?' right pop':''}" data-act="r3Kies" data-arg="${h(arg)}" ${fb?'disabled':''}><span class="k">${i+1}</span><span class="t">${inhoud}</span></button>`;
}
function r3MCtekst(s,o){ return s.lbl ? s.lbl[o] : s.html ? o : s.opts.length===2 ? (o==='ja'?'Ja':'Nee') : h(cap(o)); }
function vR3Coef(s){
  const a=eqAnalyse(s.str,s.coeffs), nL=a.eq.L.length, fb=s.fase==='fb';
  const mis = s.msg && !s.vorm && !fb ? new Set(a.rows.filter(r=>r.l!==r.r).map(r=>r.e)) : null;
  const terms=a.sp.map((f,i)=>{ const hasMis=mis && Object.keys(parseFormula(f)).some(e=>mis.has(e));
    return `${i===nL?'<span class="op">→</span>':i>0?'<span class="op">+</span>':''}<span class="term${hasMis?' mismatch':''}"><input class="coef${s.coeffs[i]!==''?' filled':fb?' done':''}" data-i="${i}" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="Coëfficiënt voor ${h(f)}" placeholder="${fb?'':'·'}" value="${h(s.coeffs[i])}" ${fb?'disabled':''}><span>${fmt(f)}<span class="ph">(${a.eq.P[i]})</span></span></span>`; }).join('');
  return `<div class="eq">${terms}</div>
    ${fb?countsTable(a,null):`<div class="tiles" aria-label="Coëfficiënten">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="ntile" data-tile="${n}" aria-pressed="${s.nsel===n}" aria-label="Coëfficiënt ${n}">${n}</button>`).join('')}</div>
    <p class="help">Sleep een getal naar een vakje, of tik een getal en dan een vakje. Typen kan ook. Een leeg vakje telt als 1. De toestanden staan er al bij.</p>
    ${s.msg?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p>${s.vorm?'':countsTable(a,mis)}</div>`:''}
    <div class="btns row"><button class="btn ghost" data-act="r3CoefLeeg">Maak alles leeg</button><button class="btn" data-act="r3CoefCheck">Controleer</button></div>`}`;
}
function vR3Stap(q,s){
  const fb=s.fase==='fb';
  if(R3X.stap[s.t]) return R3X.stap[s.t](q,s);
  if(s.t==='mc') return `<div class="opts long">${s.opts.map((o,i)=>r3Knop(o,r3MCtekst(s,o),s,i)).join('')}</div>`;
  if(s.t==='kies') return `<div class="zchips" role="group" aria-label="Stoffen">${s.opts.map(f=>{ const aan=s.sel.includes(f), cls=fb?(s.goed.includes(f)?' goed':aan?' fout':''):'';
      return `<button class="zchip${cls}" data-act="r3Toggle" data-arg="${h(f)}" aria-pressed="${aan}" aria-label="${h(r3Naam(f))}" ${fb?'disabled':''}>${fmt(f)}</button>`; }).join('')}</div>
    ${s.msg&&!fb?`<div class="fb bad zmsg" role="status"><p>${s.msg}</p></div>`:''}
    ${fb?'':`<button class="btn wide" data-act="r3KiesCheck" ${s.sel.length?'':'disabled'}>Controleer</button>`}`;
  if(s.t==='coef') return vR3Coef(s);
  if(s.t==='num'){ const d=s.draft||[];
    return `<form class="gform r3num" data-form="r3num" autocomplete="off">${s.fields.map(([naam,val],i)=>`<div class="gfield"><span class="gl" style="min-width:192px">Aantal ${naam}:</span><input inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" aria-label="Aantal ${naam}" ${d[i]!=null?`value="${h(d[i])}"`:''} ${fb?'disabled':''} ${i===0&&!fb?'data-autofocus':''}>${fb?`<span class="gu">${+d[i]===val?'✓':'→ '+val}</span>`:''}</div>`).join('')}
      ${s.msg&&!fb?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`:''}
      ${fb?'':'<button class="btn wide" type="submit">Controleer</button>'}</form>`; }
  if(s.t==='bouw'){
    const lijn=`<div class="zline${fb?(s.ok?' goed':' fout'):''}" aria-live="polite" aria-label="Jouw vergelijking">${s.tok.length?r3TokRij(s.tok):'<span class="zleeg">Tik hieronder de tegels aan</span>'}</div>`;
    if(fb) return lijn + (s.ok?'':`<p class="zjuist-l">Zo is het goed:</p><div class="zline goed">${r3EqHTML(s.str,r3Sol(s.str)).replace(/^<span class="zeq">|<\/span>$/g,'')}</div>`);
    const tegel=(arg,inhoud,label)=>`<button class="ztegel" data-act="r3Tok" data-arg="${h(arg)}" aria-label="${h(label)}">${inhoud}</button>`;
    return `${lijn}
    ${s.msg?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`:''}
    <div class="zgereed"><button class="btn ghost small" data-act="r3Terug" ${s.tok.length?'':'disabled'}>⌫ Wis laatste</button><button class="btn ghost small" data-act="r3Wis" ${s.tok.length?'':'disabled'}>Alles wissen</button></div>
    <div class="zbank">
      <div class="zrij"><span class="zrij-l">Deeltjes</span>${s.tegels.map(f=>tegel('f:'+f,r3IsEnergie(f)?h(f):fmt(f),r3IsEnergie(f)?f:r3Naam(f))).join('')}</div>
      <div class="zrij"><span class="zrij-l">Coëfficiënt</span>${['2','3','4','5','6','7','8','9'].map(n=>tegel('c:'+n,n,'coëfficiënt '+n)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Toestand</span>${['s','l','g','aq'].map(x=>tegel('st:'+x,'('+x+')','toestand '+x)).join('')}</div>
      <div class="zrij"><span class="zrij-l">Teken</span>${tegel('+','+','plus')}${tegel('>','→','pijl')}</div>
    </div>
    <button class="btn wide" data-act="r3BouwCheck" ${s.tok.length?'':'disabled'}>Controleer</button>`;
  }
  return '';
}
function r3Uitleg(q,s){
  if(s.t==='coef'){ const c=r3Sol(s.str); return `${s.idk||!s.ok?'Zo is de vergelijking kloppend: ':'Kloppend: '}<span class="nw">${r3EqHTML(s.str,c)}</span><br>${s.uitleg}`; }
  if(s.t==='kies') return s.uitleg;
  return s.uitleg;
}
function r3Terug(Z){ return Z.topic+(R3X.instel[Z.level]?'|'+Z.level:''); }
function vR3(){
  const Z=S.r3, T=TOPICS[Z.topic], lv=T.levels.find(l=>l[0]===Z.level);
  if(Z.cur>=Z.qs.length){
    const i=T.levels.findIndex(l=>l[0]===Z.level), volg=T.levels[i+1], fout=Z.qs.filter(q=>q.fout).length;
    return `${backBtn('Oefenkeuzes','topic',r3Terug(Z))}
      <h1 class="title-l">${h(lv[1])}: klaar</h1>
      <div class="score"><span class="n"><span data-count="${Z.klaar}">${Z.klaar}</span>/${Z.qs.length}</span><span class="muted">in één keer goed</span></div>
      <div class="btns">
        ${fout?`<button class="btn lime wide" data-act="r3Herhaal">Oefen je ${fout} fout${fout>1?'en':''} opnieuw</button>`:''}
        ${volg?`<button class="btn wide" data-act="r3Start" data-arg="${Z.topic}|${volg[0]}">Volgende: ${h(volg[1])}</button>`:''}
        <div class="btns row"><button class="btn ghost wide" data-act="r3Start" data-arg="${Z.topic}|${Z.level}">Nieuwe ronde</button><button class="btn ghost wide" data-act="topic" data-arg="${r3Terug(Z)}">Oefenkeuzes</button></div>
      </div>`;
  }
  const q=r3Cur(), s=r3Stap(), fb=s.fase==='fb';
  const stapTxt = q.steps.length>1 ? `<p class="zstap">Stap ${q.i+1} van ${q.steps.length}</p>` : '';
  let fbHTML='';
  if(fb){
    const laatste=q.i===q.steps.length-1, verder= laatste ? (Z.cur===Z.qs.length-1?'Bekijk je score':'Volgende opgave') : 'Volgende stap';
    const kop = s.ok ? TICK+(s.tries?'Goed, met hint':'Goed!') : s.idk ? 'Geeft niet, zo zit het' : 'Nog niet goed';
    fbHTML=`<div class="fb ${s.ok?'good':'bad'}" role="status"><strong>${kop}</strong><p>${r3Uitleg(q,s)}</p>${s.ok?'':leesTerug(Z.topic,Z.level)}</div>
      <button class="btn wide" data-act="r3Volgende" data-autofocus>${verder}</button>`;
  }
  const tot=Z.qs.length;
  const idk = fb ? '' : `<button class="idk" data-act="r3Weetniet">Ik weet het niet</button>`;
  return `<div class="qhead">${backBtn('Oefenkeuzes','topic',r3Terug(Z))}<span class="prog-wrap"><span class="prog" aria-label="Opgave ${Z.cur+1} van ${tot}">${Z.cur+1}/${tot}</span>${boekLabel(Z.topic)}</span></div>
  ${bolletjes(Z.qs.map((x,i)=>r3Bol(x,i<Z.cur?2:i===Z.cur?1:0)),fb?Z.cur:-1)}
  <div class="qcard zcard" id="qcard">
    ${stapTxt}
    ${q.sit?`<div class="r3sit">${q.sit.startsWith('<')?q.sit:`<p class="zsit">${q.sit}</p>`}</div>`:''}
    <p class="ask">${h(s.ask)}</p>
    ${s.big||''}${q.soort==='iso'?r3PtKnop():''}${R3X.voor[q.soort]?R3X.voor[q.soort](q,s):''}
    ${vR3Stap(q,s)}
    ${idk}
    ${fbHTML}
  </div>`;
}

Object.assign(ACT,{
  r3Start:arg=>{ const [t,l]=arg.split('|'); r3Start(t,l); },
  r3Herhaal:()=>{ const Z=S.r3; r3Start(Z.topic,Z.level,Z.qs.filter(q=>q.fout)); },
  r3Kies:arg=>r3Kies(arg),
  r3Weetniet:()=>r3Weetniet(),
  r3Pt:()=>r3PtWissel(),
  r3Toggle:f=>r3Toggle(f),
  r3KiesCheck:()=>r3KiesCheck(),
  r3CoefCheck:()=>r3CoefCheck(),
  r3CoefLeeg:()=>r3CoefLeeg(),
  r3Tok:x=>r3Tok(x),
  r3Terug:()=>r3TokTerug(),
  r3Wis:()=>r3TokWis(),
  r3BouwCheck:()=>r3BouwCheck(),
  r3Volgende:()=>r3Volgende()
});
