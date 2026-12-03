'use strict';
/* Deel "begrippen" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/begrippentrainer.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* ---------- Begrippentrainer ---------- */
// Per niveau en hoofdstuk de begrippen uit het boek. Elk kaartje: id, begrip, goedgekeurde schrijfwijzen,
// omschrijving (zonder het begrip zelf), groep (voor lastige afleiders) en het boekbegrip waar het bij hoort.
const BEG_BOOK = {
  atomen:['Atomen','Alle stoffen bestaan uit atomen. Bij de meeste stoffen zitten die in groepjes aan elkaar: moleculen. Er zijn 118 verschillende atoomsoorten bekend, elk met een eigen symbool.'],
  atoommodel:['Atoommodel','Je kunt een atoommodel gebruiken om de bouw van een atoom te beschrijven. Er zijn vier atoommodellen die je moet kennen. Atoommodel van Dalton: atomen zijn ondeelbare massieve bolletjes. Atoommodel van Thomson: atomen zijn wel deelbaar, ze bevatten elektronen. Atoommodel van Rutherford: atomen bestaan uit een heel compacte atoomkern waar protonen, lading van 1+, in zitten en neutronen, met een neutrale lading. In een wolk om de kern bevinden zich elektronen, met een lading van 1−. Atoommodel van Bohr: is gelijk aan atoommodel van Rutherford alleen met elektronen in schillen rondom de atoomkern in plaats van in een wolk.'],
  atoomnummer:['Atoomnummer','Iedere atoomsoort heeft een uniek atoomnummer, dat aangeeft hoeveel protonen er in een atoom zitten. Je vindt het atoomnummer in het periodiek systeem.'],
  formule:['Formule','Je geeft in een formule met symbolen weer welke atoomsoorten in een stof voorkomen. Rechtsonder elk symbool staat een getal, de index, waarmee je aangeeft hoeveel van die atoomsoort voorkomt. Om meerdere moleculen weer te geven, zet je een getal, de coëfficiënt, voor de formule. De index 1 en de coëfficiënt 1 laat je altijd weg.'],
  isotopen:['Isotopen','Isotopen zijn atomen met hetzelfde atoomnummer maar een ander massagetal.'],
  macromicro:['Macroniveau en microniveau','Het macroniveau is datgene wat je met je zintuigen kunt waarnemen. Het microniveau kun je niet waarnemen. Je gebruikt dan een model, een versimpelde weergave van de werkelijkheid, om toch een voorstelling ervan te krijgen.'],
  massagetal:['Massagetal','Het massagetal is het aantal protonen plus het aantal neutronen in de kern van een atoom.'],
  moleculen:['Moleculen','De meeste stoffen bestaan uit kleine delen die we moleculen noemen. Moleculen zelf bestaan weer uit nog kleinere bouwstenen: atomen.'],
  ontleedbaar:['Ontleedbare en niet-ontleedbare stof','Een ontleedbare stof bestaat uit meerdere soorten atomen. Het wordt ook wel een verbinding genoemd. Een niet-ontleedbare stof bestaat maar uit één soort atomen.'],
  ps:['Periodiek systeem','In het periodiek systeem zijn alle bekende atoomsoorten op atoomnummer ingedeeld in perioden (rijen) en groepen (kolommen).'],
  ram:['Relatieve atoommassa','Elk atoom heeft een atoommassa in u. Elke atoomsoort heeft een relatieve (gewogen gemiddelde) atoommassa. Die vind je in het periodiek systeem. Met de relatieve atoommassa kun je de massa van moleculen, de molecuulmassa, berekenen maar ook het massapercentage van een atoomsoort in een verbinding.'],
  sysnaam:['Systematische naam','Dit is de scheikundige naam van een stof. Hiermee geef je aan welke atoomsoorten en hoeveel hiervan in een molecuul voorkomen. Sommige stoffen hebben ook een triviale naam, oftewel alledaagse naam.'],
  reactie:['Chemische reactie','Bij een chemische reactie verdwijnen de beginstoffen en ontstaan er nieuwe reactieproducten met andere stofeigenschappen. Een chemische reactie is over het algemeen moeilijk omkeerbaar. De toevoeging ‘chemische’ laat je meestal weg; je noemt het gewoon ‘reactie’.'],
  energie:['Energie-effect','Elke reactie heeft een energie-effect. Een reactie die alleen verloopt als je energie blijft toevoeren, noem je een endotherme reactie. Als er energie bij de reactie vrijkomt, is het een exotherme reactie. Een explosie is een razendsnelle exotherme reactie.'],
  massaverh:['Massaverhouding','Stoffen reageren in een vaste massaverhouding. Met behulp van de massaverhouding kun je berekenen hoeveel gram stof er ontstaat of nodig is.'],
  reactietemp:['Reactietemperatuur','Voor elke reactie is een bepaalde minimale temperatuur nodig. Dit noem je de reactietemperatuur. Is de temperatuur lager dan de reactietemperatuur, dan verloopt de reactie niet.'],
  vergelijking:['Reactievergelijking','Een reactievergelijking geeft een reactie weer. Hij bevat de formules van de beginstoffen en de reactieproducten. De vergelijking is kloppend gemaakt door het plaatsen van coëfficiënten voor de formules van stoffen. De coëfficiënt 1 hoef je niet op te schrijven. Als er stofnamen in plaats van formules en geen coëfficiënten in de vergelijking staan, dan is het een reactieschema.'],
  toestand:['Toestandsaanduidingen','vast: (s), vloeibaar: (l), gasvormig: (g), opgelost: (aq)'],
  behoud:['Wet van behoud van massa','Bij een chemische reactie is de totale massa van de beginstoffen gelijk aan de totale massa van de reactieproducten. Dit wordt ook wel de wet van Lavoisier genoemd.'],
  maat:['Ondermaat en overmaat','De beginstof(fen) die bij een reactie volledig reageren, zijn in ondermaat. Beginstof(fen) die niet volledig reageren, zijn in overmaat aanwezig. Daar blijft wat van over na de reactie.'],
  ontleding:['Ontledingsreactie','Een ontledingsreactie is een reactie met één beginstof en twee of meer reactieproducten. Ontleding door middel van warmte heet thermolyse, ontleding door middel van elektriciteit heet elektrolyse en ontleding door middel van licht heet fotolyse.']
};
// [id, begrip, [andere goede schrijfwijzen], omschrijving, groep, boekbegrip]
const BEG_CARDS = {
  h2:[
    ['atoom','atoom',['atomen'],'De kleinste bouwsteen van stoffen. Er zijn 118 soorten van bekend, elk met een eigen symbool.','deeltje','atomen'],
    ['molecuul','molecuul',['moleculen','molecule'],'Een groepje atomen dat aan elkaar zit. De meeste stoffen bestaan uit deze kleine deeltjes.','deeltje','moleculen'],
    ['atoommodel','atoommodel',['atoommodellen'],'Een model waarmee je de bouw van een atoom beschrijft.','model','atoommodel'],
    ['dalton','atoommodel van Dalton',['model van dalton','dalton'],'Atoommodel waarin atomen ondeelbare massieve bolletjes zijn.','model','atoommodel'],
    ['thomson','atoommodel van Thomson',['model van thomson','thomson'],'Atoommodel waarin atomen wel deelbaar zijn: ze bevatten elektronen.','model','atoommodel'],
    ['rutherford','atoommodel van Rutherford',['model van rutherford','rutherford'],'Atoommodel met een heel compacte kern met protonen en neutronen. De elektronen zitten in een wolk om de kern.','model','atoommodel'],
    ['bohr','atoommodel van Bohr',['model van bohr','bohr'],'Atoommodel met een kern met protonen en neutronen. De elektronen zitten in schillen rondom de kern.','model','atoommodel'],
    ['kern','atoomkern',['kern','de kern'],'Het heel compacte midden van een atoom, waarin de protonen en neutronen zitten.','deeltje','atoommodel'],
    ['proton','proton',['protonen'],'Deeltje in de atoomkern met een lading van 1+.','lading','atoommodel'],
    ['neutron','neutron',['neutronen'],'Deeltje in de atoomkern met een neutrale lading.','lading','atoommodel'],
    ['elektron','elektron',['elektronen','electron','electronen'],'Deeltje met een lading van 1− dat zich rondom de atoomkern bevindt.','lading','atoommodel'],
    ['atoomnummer','atoomnummer',[],'Het getal dat aangeeft hoeveel protonen er in een atoom zitten. Elke atoomsoort heeft een eigen getal, dat je vindt in het periodiek systeem.','getal','atoomnummer'],
    ['massagetal','massagetal',[],'Het aantal protonen plus het aantal neutronen in de kern van een atoom.','getal','massagetal'],
    ['isotopen','isotopen',['isotoop'],'Atomen met hetzelfde atoomnummer maar een ander massagetal.','getal','isotopen'],
    ['formule','formule',['formules'],'Hiermee geef je met symbolen weer welke atoomsoorten in een stof voorkomen.','formule','formule'],
    ['index','index',['indices','indexen'],'Het getal rechtsonder een symbool. Het geeft aan hoeveel van die atoomsoort voorkomt.','formule','formule'],
    ['coef','coëfficiënt',['coefficient','coëfficienten','coëfficiënten','coefficienten'],'Het getal vóór een formule, waarmee je meerdere moleculen weergeeft.','formule','formule'],
    ['macro','macroniveau',['macro-niveau','macro niveau'],'Alles wat je met je zintuigen kunt waarnemen.','niveau','macromicro'],
    ['micro','microniveau',['micro-niveau','micro niveau'],'Het niveau dat je niet kunt waarnemen. Je gebruikt een model om er toch een voorstelling van te krijgen.','niveau','macromicro'],
    ['model','model',['modellen'],'Een versimpelde weergave van de werkelijkheid.','niveau','macromicro'],
    ['ontleedbaar','ontleedbare stof',['ontleedbaar','verbinding','ontleedbare stoffen'],'Een stof die bestaat uit meerdere soorten atomen.','stof','ontleedbaar'],
    ['nietontleedbaar','niet-ontleedbare stof',['niet ontleedbare stof','niet-ontleedbaar','niet ontleedbaar','niet-ontleedbare stoffen'],'Een stof die maar uit één soort atomen bestaat.','stof','ontleedbaar'],
    ['ps','periodiek systeem',['het periodiek systeem','periodieke systeem'],'Een overzicht waarin alle bekende atoomsoorten op atoomnummer zijn ingedeeld in rijen en kolommen.','ps','ps'],
    ['periode','periode',['perioden','periodes'],'Een rij in het periodiek systeem.','ps','ps'],
    ['groep','groep',['groepen'],'Een kolom in het periodiek systeem.','ps','ps'],
    ['ram','relatieve atoommassa',['relatieve atoommassa\'s'],'De gewogen gemiddelde atoommassa van een atoomsoort. Je vindt die in het periodiek systeem.','massa','ram'],
    ['molmassa','molecuulmassa',['molecuulmassa\'s'],'De massa van een molecuul. Je berekent die met de relatieve atoommassa’s.','massa','ram'],
    ['massaperc','massapercentage',['massaprocent'],'Hoeveel procent van de massa van een verbinding uit een bepaalde atoomsoort bestaat.','massa','ram'],
    ['sysnaam','systematische naam',['systematische namen'],'De scheikundige naam van een stof. Die geeft aan welke atoomsoorten in een molecuul voorkomen, en hoeveel.','naam','sysnaam'],
    ['triviaal','triviale naam',['triviale namen'],'De alledaagse naam van een stof.','naam','sysnaam']
  ],
  h3:[
    ['reactie','chemische reactie',['reactie','chemische reacties','reacties'],'Hierbij verdwijnen de beginstoffen en ontstaan er nieuwe stoffen met andere stofeigenschappen. Het is meestal moeilijk omkeerbaar.','reactie','reactie'],
    ['beginstof','beginstoffen',['beginstof'],'De stoffen die bij een reactie verdwijnen.','reactie','reactie'],
    ['product','reactieproducten',['reactieproduct'],'De nieuwe stoffen die bij een reactie ontstaan.','reactie','reactie'],
    ['energie','energie-effect',['energieeffect','energie effect'],'Elke reactie heeft dit: er komt energie vrij, of je moet energie blijven toevoeren.','energie','energie'],
    ['endo','endotherme reactie',['endotherm','endotherme reacties'],'Een reactie die alleen verloopt als je energie blijft toevoeren.','energie','energie'],
    ['exo','exotherme reactie',['exotherm','exotherme reacties'],'Een reactie waarbij energie vrijkomt.','energie','energie'],
    ['explosie','explosie',['explosies'],'Een razendsnelle exotherme reactie.','energie','energie'],
    ['massaverh','massaverhouding',['massaverhoudingen'],'De vaste verhouding waarin stoffen met elkaar reageren. Hiermee bereken je hoeveel gram stof er ontstaat of nodig is.','massa','massaverh'],
    ['reactietemp','reactietemperatuur',[],'De minimale temperatuur die nodig is om een reactie te laten verlopen.','snel','reactietemp'],
    ['vergelijking','reactievergelijking',['reactievergelijkingen'],'Geeft een reactie weer met de formules van de beginstoffen en de reactieproducten, kloppend gemaakt met coëfficiënten.','schema','vergelijking'],
    ['schema','reactieschema',['reactieschema\'s'],'Geeft een reactie weer met stofnamen in plaats van formules, en zonder coëfficiënten.','schema','vergelijking'],
    ['ts','(s)',['s'],'De toestandsaanduiding voor vast.','toestand','toestand'],
    ['tl','(l)',['l'],'De toestandsaanduiding voor vloeibaar.','toestand','toestand'],
    ['tg','(g)',['g'],'De toestandsaanduiding voor gasvormig.','toestand','toestand'],
    ['taq','(aq)',['aq'],'De toestandsaanduiding voor opgelost (in water).','toestand','toestand'],
    ['behoud','wet van behoud van massa',['wet van lavoisier','behoud van massa'],'Bij een chemische reactie is de totale massa van de beginstoffen gelijk aan de totale massa van de reactieproducten.','massa','behoud']
  ],
  h44:[
    ['onder','ondermaat',['in ondermaat'],'Een beginstof die bij een reactie volledig reageert, is hierin aanwezig.','maat','maat'],
    ['over','overmaat',['in overmaat'],'Een beginstof die niet volledig reageert, is hierin aanwezig. Er blijft wat van over na de reactie.','maat','maat'],
    ['ontleding','ontledingsreactie',['ontleding','ontledingsreacties'],'Een reactie met één beginstof en twee of meer reactieproducten.','lyse','ontleding'],
    ['thermo','thermolyse',[],'Ontleding door middel van warmte.','lyse','ontleding'],
    ['elektro','elektrolyse',['electrolyse'],'Ontleding door middel van elektriciteit.','lyse','ontleding'],
    ['foto','fotolyse',[],'Ontleding door middel van licht.','lyse','ontleding']
  ]
};
// 3 havo: hoofdstuk 2 zonder het atoommodel van Bohr, hoofdstuk 3 gelijk aan vwo, paragraaf 4.4 met onvolledige verbranding
Object.assign(BEG_BOOK,{
  atoommodel_h:['Atoommodel','Je kunt een atoommodel gebruiken om de bouw van een atoom te beschrijven. Er zijn drie atoommodellen die je moet kennen. Atoommodel van Dalton: atomen zijn ondeelbare massieve bolletjes. Atoommodel van Thomson: atomen zijn wel deelbaar, ze bevatten elektronen. Atoommodel van Rutherford: atomen bestaan uit een heel compacte atoomkern waar protonen, lading van 1+, in zitten en neutronen, met een neutrale lading. In een wolk om de kern bevinden zich elektronen, met een lading van 1−.'],
  macro_h:['Macroniveau','Het macroniveau is datgene wat je met je zintuigen kunt waarnemen.'],
  micro_h:['Microniveau','Het microniveau kun je niet waarnemen. Je gebruikt dan een model, een versimpelde weergave van de werkelijkheid, om toch een voorstelling ervan te krijgen.'],
  moleculen_h:['Moleculen','De meeste stoffen bestaan uit heel kleine delen die we moleculen noemen. Moleculen zelf bestaan weer uit nog kleinere bouwstenen: atomen.'],
  ram_h:['Relatieve atoommassa','Elk atoom heeft een atoommassa in u. Elke atoomsoort heeft een relatieve atoommassa; dit is een gewogen gemiddelde van de atoommassa’s van alle in de natuur voorkomende isotopen. De relatieve atoommassa vind je in het periodiek systeem. Met de relatieve atoommassa kun je de massa van moleculen, de molecuulmassa, berekenen maar ook het massapercentage van een atoomsoort in een verbinding.'],
  maat_h:['Ondermaat en overmaat','De beginstof(fen) die bij een reactie volledig reageren, zijn in ondermaat. Beginstof(fen) die niet volledig reageren, zijn in overmaat aanwezig. Na de reactie is er nog een deel van deze beginstof(fen) aanwezig.'],
  ontleding_h:['Ontledingsreactie','Een ontledingsreactie is een reactie met één beginstof en twee of meer reactieproducten.'],
  k1_nova:['NOVA H2','','Uit je boek'],
  k1_wbddu:['WBDDU H1','','Uit de module'],
  onvolledig:['Onvolledige verbranding','Bij een onvolledige verbranding is onvoldoende zuurstof aanwezig. Als de brandstof C-atomen bevat, ontstaat er roet en/of koolstofmono-oxide.']
});
{ const hb={atoommodel:'atoommodel_h',moleculen:'moleculen_h',ram:'ram_h'}, cp=(c,book)=>['h_'+c[0],c[1],c[2],c[3],c[4],book||c[5]];
  BEG_CARDS.hh2=BEG_CARDS.h2.filter(c=>c[0]!=='bohr').map(c=>cp(c, c[0]==='macro'?'macro_h' : c[0]==='micro'||c[0]==='model'?'micro_h' : hb[c[5]]));
  BEG_CARDS.hh3=BEG_CARDS.h3.map(c=>cp(c));
  BEG_CARDS.hh44=[
    ['h_onder','ondermaat',['in ondermaat'],'Een beginstof die bij een reactie volledig reageert, is hierin aanwezig.','maat','maat_h'],
    ['h_over','overmaat',['in overmaat'],'Een beginstof die niet volledig reageert, is hierin aanwezig. Na de reactie is er nog een deel van over.','maat','maat_h'],
    ['h_ontleding','ontledingsreactie',['ontleding','ontledingsreacties'],'Een reactie met één beginstof en twee of meer reactieproducten.','reactie','ontleding_h'],
    ['h_onvolledig','onvolledige verbranding',['onvolledige verbrandingen','onvolledig verbranden'],'Een verbranding met te weinig zuurstof. Als de brandstof C-atomen bevat, ontstaat er roet en/of koolstofmono-oxide.','reactie','onvolledig']
  ]; }
BEG_CARDS.nova2=[
  ['k1_brandbaar','brandbaarheid',['brandbaar'],'Stofeigenschap die aangeeft hoe goed een stof kan branden.','eig'],
  ['k1_gevaar','gevarensymbool',['gevarensymbolen','gevarenpictogram'],'Afbeelding (pictogram) die aangeeft voor welk gevaar je moet oppassen.','eig'],
  ['k1_stofeig','stofeigenschap',['stofeigenschappen'],'Eigenschap waaraan je een stof kunt herkennen en die je kunt gebruiken om stoffen te onderscheiden.','eig'],
  ['k1_conc','concentratie',[],'De hoeveelheid opgeloste stof in een liter water.','meng'],
  ['k1_extra','extraheren',['extractie'],'Scheidingsmethode om oplosbare vaste stoffen te scheiden van niet-oplosbare vaste stoffen.','scheid'],
  ['k1_filtraat','filtraat',[],'De vloeistof die door het filter heen loopt tijdens het filtreren.','scheid'],
  ['k1_filtreren','filtreren',['filtratie'],'Scheidingsmethode om een vaste stof te scheiden van een vloeistof met behulp van een filter.','scheid'],
  ['k1_mengsel','mengsel',['mengsels'],'Stof die uit twee of meer soorten moleculen bestaat.','meng'],
  ['k1_moleculen','moleculen',['molecuul','molecule'],'Heel kleine deeltjes waar stoffen uit bestaan.','meng'],
  ['k1_oplossing','oplossing',['oplossingen'],'Mengsel van twee (of meer) stoffen waarbij de opgeloste stof volledig is opgenomen in het vloeibare oplosmiddel.','meng'],
  ['k1_residu','residu',[],'Deeltjes die achterblijven op het filter nadat alle vloeistof door het filter is gelopen.','scheid'],
  ['k1_suspensie','suspensie',['suspensies'],'Vloeistof waarin een fijn verdeeld poeder zweeft.','meng'],
  ['k1_zuiver','zuivere stof',['zuivere stoffen'],'Stof die uit één soort moleculen bestaat.','meng'],
  ['k1_massa','massa',[],'Maat die aangeeft uit hoeveel stof een voorwerp bestaat.','maat'],
  ['k1_onderdomp','onderdompelmethode',[],'Methode om het volume van een voorwerp met een onregelmatige vorm te bepalen.','maat'],
  ['k1_volume','volume',[],'Maat voor de ruimte die een voorwerp of stof inneemt.','maat'],
  ['k1_dichtheid','dichtheid',[],'De massa van 1 cm³ van een stof.','maat']
].map(c=>[...c,'k1_nova']);
BEG_CARDS.wbddu1=[
  ['k1_element','element',['elementen'],'Een stof die uit één soort atoom bestaat.','stof'],
  ['k1_atoom','atoom',['atomen'],'Het kleinste deeltje van een element. Elk element heeft zijn eigen soort van deze deeltjes.','deeltje'],
  ['k1_symbool','symbool',['symbolen'],'De afkorting van één of twee letters van een element, zoals Fe voor ijzer.','formule'],
  ['k1_ps','periodiek systeem',['periodiek systeem der elementen','het periodiek systeem'],'Overzicht waarin alle elementen op een vaste manier gerangschikt staan (BiNaS tabel 99).','formule'],
  ['k1_smeltpunt','smeltpunt',['smelttemperatuur'],'De temperatuur waarbij een stof smelt: van vast naar vloeibaar.','fase'],
  ['k1_kookpunt','kookpunt',['kooktemperatuur'],'De temperatuur waarbij een stof kookt: van vloeibaar naar gas.','fase'],
  ['k1_molecuul','molecuul',['moleculen','molecule'],'Een groepje atomen dat aan elkaar vastzit. Bij water zijn dat twee waterstofatomen en één zuurstofatoom.','deeltje'],
  ['k1_verbinding','verbinding',['verbindingen'],'Een stof waarvan de moleculen uit verschillende soorten atomen bestaan, zoals water (H₂O).','stof'],
  ['k1_molform','molecuulformule',['molecuulformules','formule'],'Formule die aangeeft welke atomen en hoeveel van elk in een molecuul zitten, zoals CuSO₄.','formule'],
  ['k1_structform','structuurformule',['structuurformules'],'Tekening die laat zien hoe de atomen in een molecuul aan elkaar vastzitten.','formule'],
  ['k1_kristal','kristal',['kristallen'],'Vaste stof waarin de deeltjes in een regelmatig patroon zijn opgestapeld, zoals de kubusjes van keukenzout.','stof'],
  ['k1_chemreactie','chemische reactie',['reactie','chemische reacties'],'Een proces waarbij stoffen veranderen in nieuwe stoffen.','reactie'],
  ['k1_reactievgl','reactievergelijking',['reactievergelijkingen'],'Een chemische reactie die met symbolen en formules is opgeschreven, zoals 4 Fe + 3 O₂ → 2 Fe₂O₃.','formule'],
  ['k1_verbranden','verbranden (oxidatie)',['verbranden','oxidatie','verbranding','oxideren'],'Een reactie waarbij een stof zich verbindt met zuurstof, zoals het roesten van ijzer.','reactie'],
  ['k1_koolwater','koolwaterstof',['koolwaterstoffen'],'Een stof die alleen uit koolstofatomen en waterstofatomen bestaat, zoals methaan (CH₄).','reactie'],
  ['k1_fossiel','fossiele brandstoffen',['fossiele brandstof'],'Steenkool, aardolie en aardgas: ontstaan uit plantenresten van miljoenen jaren geleden.','reactie'],
  ['k1_fase','fase',['fasen','fases','aggregatietoestand'],'De toestand van een stof: vast, vloeibaar of gas.','fase'],
  ['k1_faseovergang','faseovergang',['faseovergangen'],'Het overgaan van een stof van de ene fase naar de andere, zoals smelten of condenseren.','fase'],
  ['k1_kern','atoomkern',['kern'],'Het midden van een atoom. Een atoom bestaat verder vooral uit lege ruimte.','deeltje'],
  ['k1_proton','proton',['protonen'],'Positief geladen deeltje in de atoomkern.','deeltje'],
  ['k1_neutron','neutron',['neutronen'],'Deeltje zonder lading in de atoomkern.','deeltje'],
  ['k1_quark','quark',['quarks'],'Nog kleiner deeltje waaruit protonen en neutronen bestaan. Een proton en een neutron bestaan elk uit drie van deze deeltjes.','deeltje'],
  ['k1_elektron','elektron',['elektronen'],'Heel klein, negatief geladen deeltje dat rond de atoomkern beweegt.','deeltje'],
  ['k1_foton','foton',['fotonen'],'Een lichtdeeltje zonder massa.','deeltje'],
  ['k1_elementair','elementair deeltje',['elementaire deeltjes'],'Een deeltje dat niet uit nog kleinere deeltjes bestaat, zoals een elektron of een quark.','deeltje']
].map(c=>[...c,'k1_wbddu']);
const BEG_SETS = {
  k1:{topic:'begr1',name:'1e klas', chapters:[['nova2','NOVA H2 Stoffen'],['wbddu1','WBDDU H1']], combos:[['k1tp2','Alles voor TP2',['nova2','wbddu1']]]},
  vwo3:{topic:'begr3',name:'3 vwo', chapters:[['h2','Hoofdstuk 2'],['h3','Hoofdstuk 3'],['h44','Paragraaf 4.4']], combos:[['tp2','Alles voor TP2',['h2','h3','h44']]]},
  havo3:{topic:'begr3',name:'3 havo', chapters:[['hh2','Hoofdstuk 2'],['hh3','Hoofdstuk 3'],['hh44','Paragraaf 4.4']], combos:[['htp2','Alles voor TP2',['hh2','hh3','hh44']]]}
};
const BEG_DIRS=[['b2o','Begrip → omschrijving','Je kiest de goede omschrijving.'],['o2b','Omschrijving → begrip','Je typt het begrip.'],['mix','Door elkaar','Kiezen en typen door elkaar.'],['toe','Toepassen','Je past de begrippen toe in nieuwe vragen, elke keer met andere getallen, stoffen of elementen.']];
function begCard(id){ for(const ch in BEG_CARDS){ const c=BEG_CARDS[ch].find(x=>x[0]===id); if(c) return {id:c[0],term:c[1],acc:c[2],def:c[3],grp:c[4],book:c[5],ch}; } return null; }
function begChapters(set,sel){ const S0=BEG_SETS[set]; if(!S0) return []; const combo=S0.combos.find(c=>c[0]===sel); return combo ? combo[2] : S0.chapters.some(c=>c[0]===sel) ? [sel] : []; }
function begIds(set,sel){ return begChapters(set,sel).flatMap(ch=>BEG_CARDS[ch].map(c=>c[0])); }
// Welke begrippentrainer (klas) hoort bij het huidige scherm
function begT(){ const t=S.screen&&S.screen.topic; return TOPICS[t]&&TOPICS[t].kind==='begrip' ? t : (S.beg&&S.beg.topic)||'begr3'; }
function begSetsOf(t){ return Object.keys(BEG_SETS).filter(k=>BEG_SETS[k].topic===t); }
function begHasToe(set){ const S0=BEG_SETS[set]; return S0.chapters.some(c=>toeIds(set,c[0]).length); }
function begSettings(t){
  t=t||begT(); const sets=begSetsOf(t);
  const st=Object.assign({set:sets[0],sel:'',dir:'mix'}, S.settings[t]||{});
  if(!sets.includes(st.set)) st.set=sets[0];
  if(!begIds(st.set,st.sel).length) st.sel=BEG_SETS[st.set].combos[0][0];
  if(!BEG_DIRS.some(d=>d[0]===st.dir) || (st.dir==='toe' && !begHasToe(st.set))) st.dir='mix';
  return st;
}
function begSelName(set,sel){ const S0=BEG_SETS[set], c=S0.chapters.concat(S0.combos).find(x=>x[0]===sel); return c ? c[1] : ''; }
// Schrijfwijze vergelijken: hoofdletters, accenten, lidwoorden, streepjes, spaties en haakjes maken niet uit
function begNorm(s){ return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’‘`]/g,"'").trim().replace(/[.!?]+$/,'').replace(/^(de|het|een|'t)\s+/,'').replace(/[\s\-()]/g,''); }
function begOk(c,given){ const g=begNorm(given); return !!g && [c.term,...c.acc].some(a=>begNorm(a)===g); }
// Afleiders: eerst uit dezelfde groep, dan uit hetzelfde hoofdstuk, dan uit de rest van de keuze
function begOpts(c,ids){
  const pool=ids.filter(i=>i!==c.id).map(begCard).filter(o=>!begOk(c,o.term) && !begOk(o,c.term));
  const rank=o=>(o.grp===c.grp?2:0)+(o.ch===c.ch?1:0)+Math.random()*1.5;
  const wrong=pool.map(o=>({o,s:rank(o)})).sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.o.id);
  return shuffle([c.id,...wrong]);
}
function startBeg(ids,dir,t){
  t=t||begT(); const st=begSettings(t); if(dir) st.dir=dir;
  const all = st.dir==='toe' ? toeIds(st.set,st.sel) : begIds(st.set,st.sel);
  const list=ids && ids.length ? ids : all;
  const qs=shuffle(list).map(id=>({id,dir: st.dir==='mix' ? pick(['b2o','o2b']) : st.dir}));
  S.beg={topic:t,set:st.set,sel:st.sel,dir:st.dir,pool:all,queue:qs,n:list.length,done:0,res:{},back:{},cur:null,phase:'ask',hint:null,wrong:[],given:'',repeat:!!(ids&&ids.length)};
  begNext(true);
}
function begNext(first){
  const B=S.beg; B.cur=B.queue.shift(); B.phase='ask'; B.hint=null; B.wrong=[]; B.given=''; B.spell=false; B.tries=0;
  if(!B.cur){ go({name:'begdone',topic:B.topic||'begr3'}); return; }
  if(B.cur.dir==='b2o') B.cur.opts=begOpts(begCard(B.cur.id),B.pool);
  if(B.cur.dir==='toe') B.cur.g=toeGen(B.cur.id);
  if(first) go({name:'beg',topic:B.topic||'begr3'});
  else transition('next',()=>{ save(); render({fresh:true}); window.scrollTo(0,0); });
}
// Hints die per poging sterker worden (typen)
function begHint(c,tries){
  const t=c.term.replace(/(\S)\s+\(.*\)$/,'$1').replace(/^\(|\)$/g,'');
  if(t.length<=3) return tries<2 ? 'Kijk goed naar de afkorting tussen haakjes, bijvoorbeeld (s) voor vast.' : `Het is een afkorting van ${t.length} letters tussen haakjes.`;
  if(tries<2) return `Het begrip begint met “${h(t.slice(0,2))}”.`;
  const k=Math.min(3,Math.max(2,Math.floor(t.length/3)));
  let n=0; const ws=t.split(' '), pat=ws.map(w=>`<span>${[...w].map(ch=>`<i>${n++<k?h(ch):''}</i>`).join('')}</span>`).join('');
  return `Het begrip heeft ${ws.length>1?`${ws.length} woorden en `:''}${t.replace(/\s/g,'').length} letters. <span class="vh">Het begint met “${h(t.slice(0,k))}”.</span><span class="begpat" aria-hidden="true">${pat}</span>`;
}
// Kleine tikfout (1 letter bij korte woorden, anders hooguit 2), en niet precies een ander begrip uit de ronde
function begSpell(c,given,pool){
  const g=begNorm(given); if(!g) return false;
  if((pool||[]).some(id=>id!==c.id && begOk(begCard(id),given))) return false;
  return [c.term,...c.acc].some(a=>{ const n=begNorm(a), d=lev(g,n); return d>0 && d<=(n.length<=5?1:2); });
}
const BEG_TRIES=3;
function answerBeg(given){
  const B=S.beg; if(!B || !B.cur || (B.phase!=='ask' && B.phase!=='hint')) return;
  const q=B.cur, toe=q.dir==='toe', c= toe ? {id:q.id} : begCard(q.id);
  const idk = given==null;   // "Ik weet het niet": telt als fout, meteen het antwoord met uitleg
  const ok = idk ? false : toe ? !!(q.g.o[+given]||{}).ok : q.dir==='b2o' ? given===c.id : begOk(c,given);
  if(q.dir==='o2b') B.given=idk?'':String(given).trim().slice(0,40);
  B.idk=idk;
  const firstTry=B.phase==='ask';
  if(firstTry && !B.res[c.id]){ count(ok,B.topic||'begr3'); progItem('beg:'+B.set,(toe?'toe:':'')+c.id,ok); }
  if(ok){ B.phase='feedback'; B.st= firstTry ? 'first' : 'hint';
    if(!firstTry && !B.res[c.id]){ hintFix(B.topic||'begr3'); progHint('beg:'+B.set,(toe?'toe:':'')+c.id); } }
  else {
    B.tries= idk ? BEG_TRIES : (B.tries||0)+1; if(q.dir!=='o2b' && !idk) B.wrong.push(String(given));
    if(B.tries>=BEG_TRIES){ B.phase='feedback'; B.st='miss'; }
    else {
      B.phase='hint'; B.spell = q.dir==='o2b' && begSpell(c,given,B.pool);
      B.hint = toe ? (B.tries<2 ? 'Lees de vraag en de antwoorden nog eens goed.' : 'Lees de uitleg in de vraag nog eens rustig. Welk antwoord past precies?')
        : q.dir==='b2o' ? (B.tries<2 ? 'Lees de omschrijvingen nog eens goed.' : 'Let op de kleine verschillen tussen de omschrijvingen die over zijn.')
        : B.spell ? 'Bijna goed! Je bedoelt het goede begrip, maar de spelling klopt nog niet. Kijk goed naar de letters.' + (B.tries>=2 ? ' '+begHint(c,2) : '')
        : begHint(c,B.tries);
    }
  }
  if(B.phase==='feedback'){
    // Eerste uitkomst telt voor het resultaat. Niet in één keer goed: later in de ronde nog een keer (hooguit drie keer extra).
    if(!B.res[c.id]) B.res[c.id]=B.st;
    if(B.st==='first') B.done++;
    else { B.back[c.id]=(B.back[c.id]||0)+1; if(B.back[c.id]<=3) B.queue.splice(Math.min(3,B.queue.length),0,{id:c.id,dir:q.dir}); else B.done++; }
  }
  save(); render();
  if(!ok && !idk) shakeCard();
}
function begLeft(B){ const n=BEG_TRIES-(B.tries||0); return `Probeer het nog een keer. Je hebt nog ${n} ${n===1?'poging':'pogingen'}.`; }
function begOptsBlock(B,c,fb){
  return `<div class="opts long begopts">${B.cur.opts.map((id,i)=>{
    const o=begCard(id), cls=B.wrong.includes(id)?' wrong': fb&&id===c.id?' right pop':'';
    return `<button class="opt name${cls}" data-act="begPick" data-arg="${id}" ${fb||B.wrong.includes(id)?'disabled':''}><span class="k">${i+1}</span><span class="t">${h(o.def)}</span></button>`;
  }).join('')}</div>`;
}
function vToe(B){
  const g=B.cur.g, fbP=B.phase==='feedback', cls=(o,j)=>B.wrong.includes(String(j))?' wrong': fbP&&o.ok?' right pop':'';
  return `<p class="ask">${h(g.name)}</p><p class="begq">${g.t}</p>
  <div class="opts long begopts">${g.o.map((o,j)=>`<button class="opt name${cls(o,j)}" data-act="begPick" data-arg="${j}" ${fbP||B.wrong.includes(String(j))?'disabled':''}><span class="k">${j+1}</span><span class="t">${o.h}</span></button>`).join('')}</div>`;
}
function vBeg(){
  const B=S.beg, q=B.cur, fbP=B.phase==='feedback';
  if(q.dir==='toe') return vBegShell(B, vToe(B) + (fbP?'':'<button class="idk" data-act="begIdk">Ik weet het niet</button>') + (B.phase==='hint'?`<div class="fb hint" role="status"><strong>Nog niet goed</strong><p>${B.hint}</p><p class="yours">${begLeft(B)}</p></div>`:'')
    + (fbP?`<div class="fb ${B.st==='hint'?'hint':B.st!=='miss'?'good':'bad'}" role="status"><strong>${B.st!=='miss'?TICK:''}${B.st==='first'?'Goed!':B.st==='hint'?'Goed, na een hint':B.idk?'Geen probleem':'Helaas'}</strong>
      <div class="begbook"><span class="lbl">Uitleg</span><p>${q.g.u}</p></div>
      ${B.st!=='first'&&B.back[q.id]<=3?'<p class="yours">Zo’n vraag komt straks nog een keer terug, met andere gegevens.</p>':''}</div>
      <button class="btn wide" data-act="begNext" data-autofocus>${B.queue.length?'Volgende vraag':'Naar je resultaat'}</button>`:''));
  const c=begCard(B.cur.id);
  let body='', fb='';
  if(q.dir==='b2o'){
    body=`<p class="ask">Welke omschrijving hoort bij dit begrip?</p><div class="big name begterm">${h(c.term)}</div>${begOptsBlock(B,c,fbP)}`;
  } else {
    body=`<p class="ask">Welk begrip hoort bij deze omschrijving?</p><p class="begdef">${h(c.def)}</p>
    ${fbP?'':`<form class="typein" data-form="beg" autocomplete="off"><label class="vh" for="bans">Het begrip</label><input id="bans" name="ans" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Begrip" data-autofocus><button class="btn" type="submit">Controleer</button></form>`}`;
  }
  if(B.phase==='hint' && q.dir==='o2b' && B.spell) fb=`<div class="fb hint" role="status"><strong>Let op je spelling</strong><p>${B.hint}</p><p class="yours">Jij typte: ${h(B.given)}. ${begLeft(B)}</p></div>`;
  else if(B.phase==='hint') fb=`<div class="fb hint" role="status"><strong>Nog niet goed</strong><p>${B.hint}</p><p class="yours">${q.dir==='o2b'?`Jij typte: ${h(B.given)}. `:''}${begLeft(B)}</p></div>`;
  if(fbP){
    const ok=B.st!=='miss', bk=BEG_BOOK[c.book], bt=bk[0], btxt=bk[1]||c.def, blab=bk[2]||'Uit je boek', again=B.st!=='first' && B.back[c.id]<=3;
    fb=`<div class="fb ${B.st==='hint'?'hint':ok?'good':'bad'}" role="status"><strong>${ok?TICK:''}${B.st==='first'?'Goed!':B.st==='hint'?'Goed, na een hint':B.idk?'Geen probleem':'Helaas'}</strong>
      ${q.dir==='o2b'?`<p>${ok?(B.spell?'Zo schrijf je het goed: ':''):'Het juiste begrip is '}<b>${h(c.term)}</b>${ok&&!B.spell?'':'.'}${B.given&&!ok?` Jij typte: ${h(B.given)}.`:''}</p>`:''}
      <div class="begbook"><span class="lbl">${h(blab)}: ${h(bt)}</span><p>${h(btxt)}</p></div>
      ${again?'<p class="yours">Dit begrip komt straks nog een keer terug.</p>':''}</div>
      <button class="btn wide" data-act="begNext" data-autofocus>${B.queue.length?'Volgende begrip':'Naar je resultaat'}</button>`;
  }
  return vBegShell(B, body+(fbP?'':'<button class="idk" data-act="begIdk">Ik weet het niet</button>')+fb);
}
// Eén bolletje per begrip in deze ronde: hoe ging de eerste keer (goed, met hint, fout)
function begBolletjes(B){
  const st=Object.values(B.res).map(v=>v==='first'?'g':v==='hint'?'h':'f');
  const ids=Object.keys(B.res), nieuw=B.cur&&!B.res[B.cur.id];
  while(st.length<B.n) st.push(st.length===ids.length&&nieuw&&B.phase!=='feedback'?'n':'');
  const just=B.phase==='feedback'&&B.cur?ids.indexOf(B.cur.id):-1;
  return bolletjes(st,just);
}
function vBegShell(B,inner){
  const left=B.queue.length+(B.phase==='feedback'?0:1), pct=Math.round(100*B.done/Math.max(1,B.n));
  return `<div class="qhead">${backBtn('Begrippentrainer','topic',B.topic||'begr3')}<span class="prog">${h(BEG_SETS[B.set].name)} · ${h(begSelName(B.set,B.sel))}</span></div>
  <div class="begbar" role="progressbar" aria-label="Begrippen die goed zitten" aria-valuemin="0" aria-valuemax="${B.n}" aria-valuenow="${B.done}"><i style="width:${pct}%"></i></div>
  ${begBolletjes(B)}
  <p class="help begleft">${B.done} van ${B.n} klaar · nog ${left} ${left===1?'vraag':'vragen'}</p>
  <div class="qcard" id="qcard">${inner}</div>`;
}
function vBegDone(){
  const B=S.beg; if(!B) return vTopic(begT());
  const t=B.topic||'begr3';
  const ids=Object.keys(B.res), first=ids.filter(i=>B.res[i]==='first'), miss=ids.filter(i=>B.res[i]!=='first');
  const list=miss.map(id=>{ if(B.dir==='toe'){ const Q=TOE.find(x=>x.id===id); return `<div class="rv ${B.res[id]==='hint'?'hint':'bad'}"><span class="q">${h(Q.name)}</span></div>`; } const c=begCard(id); return `<div class="rv ${B.res[id]==='hint'?'hint':'bad'}"><span class="q">${h(c.term)}</span><span>${h(c.def)}</span></div>`; }).join('');
  return `${backBtn('Begrippentrainer','topic',t)}
  <div class="split res"><div class="split-a">
  <h1 class="title-l">Ronde klaar</h1>
  <div class="score"><span class="n"><span data-count="${first.length}">${first.length}</span>/${ids.length}</span><span class="muted">in één keer goed</span></div>
  <div class="btns">
    ${miss.length?`<button class="btn lime wide" data-act="begRepeat">Oefen de lastige begrippen (${miss.length})</button>`:''}
    <div class="btns row"><button class="btn wide" data-act="begStart">Nieuwe ronde</button><button class="btn ghost wide" data-act="topic" data-arg="${t}">Kies hoofdstuk</button></div>
  </div>
  </div><div class="split-b">
  ${list?`<h2 class="section-h">${B.dir==='toe'?'Deze vragen':'Deze begrippen'} gingen de eerste keer niet goed</h2><div class="review">${list}</div>`:'<p class="lead">Alles in één keer goed. Sterk gedaan!</p>'}</div></div>`;
}
function vBegSettings(t){
  t=t||begT(); const st=begSettings(t), S0=BEG_SETS[st.set], n=sel=>begIds(st.set,sel).length, nToe=toeIds(st.set,st.sel).length;
  const seg=(k,opts,cur)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-act="begSet" data-arg="${k}|${v}" aria-pressed="${cur===v}">${l}</button>`).join('')}</div>`;
  const B=S.beg, resume=B && B.cur && (B.topic||'begr3')===t && B.set===st.set && B.sel===st.sel && B.done>0;
  const sets=begSetsOf(t).map(k=>[k,BEG_SETS[k]]), dirs=BEG_DIRS.filter(d=>d[0]!=='toe'||begHasToe(st.set));
  return `${vTopicHead(t)}
  <div class="panel">
    ${sets.length>1?`<div class="field"><span>Niveau</span>${seg('set',sets.map(([k,v])=>[k,h(v.name)]),st.set)}</div>`:''}
    <div class="field"><span>Hoofdstuk</span>${seg('sel',S0.chapters.concat(S0.combos).map(([k,l])=>[k,`${h(l)} <span class="cnt">${n(k)}</span>`]),st.sel)}</div>
    <div class="field"><span>Vraagrichting</span>${seg('dir',dirs.map(([k,l])=>[k,h(l)]),st.dir)}<p class="help">${BEG_DIRS.find(d=>d[0]===st.dir)[2]} Begrippen die je niet in één keer goed hebt, komen later in de ronde terug.</p></div>
  </div>
  <div class="btns">
    ${resume?`<button class="btn lime wide" data-act="begResume">Ga verder met je ronde (${B.done}/${B.n})</button>`:''}
    <button class="btn wide" data-act="begStart">Start · ${st.dir==='toe'?`${nToe} ${nToe===1?'vraag':'vragen'}`:`${n(st.sel)} begrippen`}</button>
    <button class="btn ghost wide" data-act="begList">Bekijk de begrippen</button>
  </div>`;
}
function vBegList(){
  const t=begT(), st=begSettings(t);
  const body=begChapters(st.set,st.sel).map(ch=>{
    const chName=BEG_SETS[st.set].chapters.find(c=>c[0]===ch)[1];
    return `<h2 class="section-h">${h(chName)}</h2><div class="review">${BEG_CARDS[ch].map(c=>`<div class="rv"><span class="q">${h(c[1])}</span><span>${h(c[3])}</span></div>`).join('')}</div>`;
  }).join('');
  return `${backBtn('Begrippentrainer','topic',t)}<h1 class="title-l">Begrippen</h1><p class="muted" style="font-weight:700">${h(BEG_SETS[st.set].name)} · ${h(begSelName(st.set,st.sel))}</p>${body}
  <button class="btn wide" data-act="begStart">Start · ${begIds(st.set,st.sel).length} begrippen</button>`;
}

/* ---------- Begrippentrainer: toepassen ---------- */
// Elke vraag wordt bij het stellen opnieuw gemaakt, zodat de leerling steeds andere getallen, stoffen of elementen ziet.
// Een vraag: {t: vraag (HTML), o: [{h: antwoord (HTML), ok}], u: uitleg (HTML), name: kort onderwerp}
const ISOTOPES = [['H',[1,2,3]],['He',[3,4]],['Li',[6,7]],['B',[10,11]],['C',[12,13,14]],['N',[14,15]],['O',[16,17,18]],['Ne',[20,22]],['Mg',[24,25,26]],['Si',[28,29,30]],['Cl',[35,37]],['Ar',[36,40]],['K',[39,41]],['Ca',[40,44]],['Fe',[54,56]],['Cu',[63,65]],['Zn',[64,66]],['Br',[79,81]],['Ag',[107,109]],['U',[235,238]]];
const MASS_NUC = [['Na',23],['Al',27],['P',31],['S',32],['F',19],['I',127],['Au',197],['Pb',208],['Co',59],['Mn',55],['Ni',58],['Sn',120],['Hg',202],['Pt',195]].concat(ISOTOPES.flatMap(([s,a])=>a.map(x=>[s,x])));
function toeOpts(right,wrong){ return shuffle([{h:right,ok:true},...wrong.map(w=>({h:w,ok:false}))]); }
// Vier verschillende getallen als antwoord: het goede en drie afleiders
function toeNums(right,cands){ const out=[]; cands.forEach(v=>{ if(v>0 && v!==right && !out.includes(v) && out.length<3) out.push(v); }); let k=1; while(out.length<3){ const v=right+k*(k%2?1:-1)*1; if(v>0 && v!==right && !out.includes(v)) out.push(v); k++; } return toeOpts(String(right),out.map(String)); }
// Stofnamen bij formules uit de lijsten van de 3e klas
const STOF_NAAM = Object.fromEntries([...SYS.map(([n,f])=>[f,n]), ...ONTL.map(([n,f])=>[f,n]), ...NIET.map(([n,s,f])=>[f,n]), ...HOF.map(([n,s,f])=>[f,n])]);
// Reacties uit de oefenlijsten waarvan alle stoffen een naam in de lijsten hebben
let TOE_EQ=null;
function toeEqs(){ if(!TOE_EQ) TOE_EQ=Object.values(EQS).flat().map(e=>{ const q=eqParse(e), sol=eqSolve(e); return {L:q.L,R:q.R,sol}; }).filter(q=>q.sol && q.L.concat(q.R).every(f=>STOF_NAAM[f])); return TOE_EQ; }
const TOE = [
  {id:'massagetal',ch:['h2','hh2'],name:'Massagetal',gen(){
    const [s,A]=pick(MASS_NUC), Z=Z_OF[s], N=A-Z;
    return {t:`Een atoom heeft ${Z} ${Z===1?'proton':'protonen'} en ${N} ${N===1?'neutron':'neutronen'}. Wat is het massagetal?`, o:toeNums(A,[Z,N,Math.abs(N-Z),2*Z,A+Z]),
      u:`Het massagetal is het aantal protonen plus het aantal neutronen: ${Z} + ${N} = ${A}. Dit atoom is ${NAME_OF[s]}-${A}.`};
  }},
  {id:'dalton',ch:['h2','hh2'],name:'Atoommodellen',gen(){
    return {t:'Thomson ontdekte dat atomen elektronen bevatten. Waarom klopte het atoommodel van Dalton daarna niet meer?',
      o:toeOpts('Dalton zei dat atomen ondeelbaar zijn, maar een atoom bevat dus kleinere deeltjes',['Dalton had geen kern in zijn model','Dalton zei dat de elektronen in schillen zitten','Dalton kende nog niet alle 118 atoomsoorten']),
      u:'In het model van Dalton zijn atomen ondeelbare massieve bolletjes. Als een atoom elektronen bevat, is het atoom deelbaar. Daarom kwam het model van Thomson.'};
  }},
  {id:'isotopen',ch:['h2','hh2'],name:'Isotopen',gen(){
    const [s,list]=pick(ISOTOPES), [a,b]=shuffle(list).slice(0,2).sort((x,y)=>x-y), Z=Z_OF[s], nm=NAME_OF[s];
    const same=Math.random()<.5;
    return {t:`${cap(nm)}-${a} en ${nm}-${b} zijn isotopen. Wat is bij deze twee atomen ${same?'hetzelfde':'verschillend'}?`,
      o: same ? toeOpts('het atoomnummer',['het massagetal','het aantal neutronen','de massa van het atoom'])
              : toeOpts('het aantal neutronen',['het aantal protonen','het atoomnummer','de atoomsoort']),
      u:`Isotopen hebben hetzelfde atoomnummer maar een ander massagetal. ${cap(nm)} heeft atoomnummer ${Z}, dus allebei ${Z} protonen. ${cap(nm)}-${a} heeft ${a-Z} neutronen en ${nm}-${b} heeft er ${b-Z}.`};
  }},
  {id:'index',ch:['h2','hh2'],name:'Index en coëfficiënt',gen(){
    // Stoffen uit de lijsten van de 3e klas met minstens één index groter dan 1, zonder haakjes en zonder dubbele atoomsoort
    const pool=[...new Set([...ONTL.map(x=>x[1]),...SYS.map(x=>x[1]),...HOF.map(x=>x[2])])].filter(f=>{ const t=f.match(/[A-Z][a-z]?/g); return !f.includes('(') && new Set(t).size===t.length && /\d/.test(f); });
    const F=pick(pool), parts=Object.entries(parseFormula(F)), [X,n]=pick(parts.filter(p=>p[1]>1)), c=pick([2,3,4,5,6,7].filter(v=>!parts.some(p=>p[1]===v))), xn=NAME_OF[X], kind=pick(['coef','index','totaal']);
    const show=`<span class="nw">${c} ${fmt(F)}</span>`, stof=STOF_NAAM[F];
    const u=`${c} ${fmt(F)} betekent ${c} moleculen ${stof}. De ${c} vóór de formule is de coëfficiënt. De ${n} rechtsonder ${X} is de index: in één molecuul zitten ${n} ${xn}atomen. In ${c} moleculen samen zitten dus ${c} × ${n} = ${c*n} ${xn}atomen.`;
    if(kind==='coef') return {t:`Wat betekent de ${c} in ${show}?`, o:toeOpts(`Er zijn ${c} moleculen ${h(stof)}.`,[`In één molecuul zitten ${c} ${xn}atomen.`,`In het molecuul zitten ${c} soorten atomen.`,`Eén molecuul is ${c} keer zo zwaar.`]), u};
    if(kind==='index') return {t:`Wat betekent de ${n} achter ${X} in ${show}?`, o:toeOpts(`In één molecuul zitten ${n} ${xn}atomen.`,[`Er zijn ${n} moleculen ${h(stof)}.`,`In alle moleculen samen zitten ${n} ${xn}atomen.`,`In het molecuul zitten ${n} soorten atomen.`]), u};
    return {t:`Hoeveel ${xn}atomen zitten er in totaal in ${show}?`, o:toeNums(c*n,[n,c,c+n,c*n+c]), u};
  }},
  {id:'ontleedbaar',ch:['h2','hh2'],name:'Ontleedbaar of niet',gen(){
    const niet=NIET.map(([n,s,f])=>[n,f]).concat(HOF.map(([n,s,f])=>[n,f])), ontl=ONTL.map(([n,f])=>[n,f]).concat(SYS.map(([n,f])=>[n,f]).filter(([n,f])=>!ONTL.some(o=>o[1]===f)));
    const askNiet=Math.random()<.5, [rn,rf]=pick(askNiet?niet:ontl), wrong=shuffle(askNiet?ontl:niet).slice(0,3);
    const lbl=([n,f])=>`${h(n)}, ${fmt(f)}`, soorten=f=>Object.keys(parseFormula(f)).map(e=>NAME_OF[e]);
    const ss=soorten(rf);
    return {t:`Welke stof is ${askNiet?'niet-ontleedbaar':'ontleedbaar'}?`, o:toeOpts(lbl([rn,rf]),wrong.map(lbl)),
      u: askNiet ? `${cap(rn)} (${fmt(rf)}) bestaat maar uit één soort atomen: ${ss[0]}. Daarom is het een niet-ontleedbare stof. De andere stoffen bestaan uit meerdere soorten atomen.`
                 : `${cap(rn)} (${fmt(rf)}) bestaat uit meerdere soorten atomen: ${ss.slice(0,-1).join(', ')} en ${ss[ss.length-1]}. Daarom is het een ontleedbare stof (een verbinding). De andere stoffen bestaan maar uit één soort atomen.`};
  }},
  {id:'macromicro',ch:['h2','hh2'],name:'Macro- en microniveau',gen(){
    const macro=['Water kookt bij 100 °C.','IJzer is grijs en glanzend.','Suiker smaakt zoet.','Een ijsblokje smelt in je hand.','Kaarsvet wordt zacht als je het verwarmt.','Zout lost op in water.'];
    const micro=['Watermoleculen bewegen sneller als je water verwarmt.','Een watermolecuul bestaat uit twee waterstofatomen en één zuurstofatoom.','In een atoomkern zitten protonen en neutronen.','Bij verdampen komen de moleculen ver uit elkaar te liggen.'];
    const askMicro=Math.random()<.5, r=pick(askMicro?micro:macro), w=shuffle(askMicro?macro:micro).slice(0,3);
    return {t:`Welke uitspraak gaat over het ${askMicro?'microniveau':'macroniveau'}?`, o:toeOpts(h(r),w.map(h)),
      u:`Het macroniveau is wat je met je zintuigen kunt waarnemen. Het microniveau (moleculen, atomen en kleinere deeltjes) kun je niet waarnemen; daarvoor gebruik je een model. “${h(r)}” gaat over het ${askMicro?'microniveau':'macroniveau'}.`};
  }},
  {id:'ps',ch:['h2','hh2'],name:'Periodiek systeem',gen(){
    // Bekende elementen uit de lijsten, in de hoofdvakken van het periodiek systeem (zonder waterstof)
    const zs=[...new Set(E1.map(e=>Z_OF[e[1]]).concat(NIET.map(e=>Z_OF[e[1]]),HOF.map(e=>Z_OF[e[1]])))].filter(z=>z>1 && Number.isInteger(ptPos(z)[1]));
    const kolom=Math.random()<.5;
    const pairs=[]; zs.forEach(a=>zs.forEach(b=>{ if(a<b){ const [ca,ra]=ptPos(a),[cb,rb]=ptPos(b); if(kolom? ca===cb : ra===rb) pairs.push([a,b]); } }));
    const [a,b]=shuffle(pick(pairs)), na=PT_NAME[a-1], nb=PT_NAME[b-1];
    return {t:`${cap(na)} (${PT_SYM[a-1]}) en ${nb} (${PT_SYM[b-1]}) staan in dezelfde ${kolom?'kolom':'rij'} van het periodiek systeem. Wat betekent dat?`,
      o:toeOpts(kolom?'Ze horen bij dezelfde groep.':'Ze horen bij dezelfde periode.',[kolom?'Ze horen bij dezelfde periode.':'Ze horen bij dezelfde groep.','Ze hebben hetzelfde atoomnummer.','Het zijn isotopen.']),
      u:`In het periodiek systeem heten de rijen perioden en de kolommen groepen. ${cap(na)} heeft atoomnummer ${a} en ${nb} atoomnummer ${b}, dus het zijn verschillende atoomsoorten.`};
  }},
  {id:'schema',ch:['h3','hh3'],name:'Reactieschema en reactievergelijking',gen(){
    const E=pick(toeEqs()), sp=E.L.concat(E.R), nL=E.L.length;
    const side=(fs,txt)=>fs.map(txt).join(' + ');
    const show=co=>side(E.L,(f,i)=>`${co&&co[i]>1?co[i]+' ':''}${fmt(f)}`)+' → '+side(E.R,(f,i)=>`${co&&co[nL+i]>1?co[nL+i]+' ':''}${fmt(f)}`);
    const names=(co)=>side(E.L,(f,i)=>`${co&&co[i]>1?co[i]+' ':''}${STOF_NAAM[f]}`)+' → '+side(E.R,(f,i)=>`${co&&co[nL+i]>1?co[nL+i]+' ':''}${STOF_NAAM[f]}`);
    const balanced=E.sol.every(v=>v===1);   // dan is de vergelijking zonder getallen ook al kloppend
    // Een fout kloppend gemaakte versie: een coëfficiënt één hoger
    const bad=E.sol.slice(); bad[Math.floor(Math.random()*bad.length)]++;
    const schema=names(null), verg=show(E.sol), foutVerg=show(bad), losse=show(null), naamGetal=names(E.sol);
    const askSchema=Math.random()<.5;
    const wrong=askSchema ? [verg, balanced?foutVerg:losse, E.sol.some(v=>v>1)?naamGetal:foutVerg] : [schema, balanced?foutVerg:losse, E.sol.some(v=>v>1)?naamGetal:foutVerg];
    const uniq=[...new Set(wrong.filter(w=>w!==(askSchema?schema:verg)))]; while(uniq.length<3){ const b2=E.sol.slice(); b2[uniq.length%b2.length]+=uniq.length+1; const w=show(b2); if(!uniq.includes(w)) uniq.push(w); }
    return {t:`Welke weergave is ${askSchema?'een reactieschema':'een kloppende reactievergelijking'}?`, o:toeOpts(askSchema?schema:verg,uniq),
      u:`Een reactieschema geeft een reactie weer met stofnamen, zonder coëfficiënten: ${schema}. Een reactievergelijking gebruikt formules en is kloppend gemaakt met coëfficiënten: ${verg}.`};
  }},
  {id:'massa',ch:['h3','h44','hh3','hh44'],name:'Massaverhouding en overmaat',gen(){
    // Vaste massaverhouding (zoals in het boek): ijzer : zwavel = 7 : 4, zink : zwavel = 2 : 1
    const [met,rm,rs,prod]=pick([['ijzer',7,4,'ijzersulfide'],['zink',2,1,'zinksulfide']]);
    const nl=x=>String(Math.round(x*10)/10).replace('.',','), k=pick([1,1.5,2,2.5,3,3.5,4,4.5,5]), extra=pick([1,1.5,2,2.5,3,4,5,6]);
    const metOver=Math.random()<.5;
    let a,b,need,left;
    if(!metOver){ a=rm*k; need=rs*k; b=need+extra; }
    else { b=rs*k; need=rm*k; a=need+extra; }
    left=extra;
    const over=metOver?met:'zwavel', onder=metOver?'zwavel':met, prodM=metOver? b+need : a+need;
    const wrongN=[...new Set([need,a+b-prodM===left?prodM:0,left+rs,left+1].filter(v=>v>0&&v!==left))].slice(0,1)[0];
    const opts=toeOpts(`${nl(left)} g ${over}`,[`${nl(left)} g ${onder}`,`${nl(wrongN)} g ${over}`,'Er blijft niets over.']);
    return {t:`${cap(met)} en zwavel reageren in de massaverhouding ${met} : zwavel = ${rm} : ${rs}. Je laat ${nl(a)} g ${met} reageren met ${nl(b)} g zwavel. Wat blijft er over na de reactie?`, o:opts,
      u: metOver ? `Bij ${nl(b)} g zwavel hoort ${nl(b)} ÷ ${rs} × ${rm} = ${nl(need)} g ${met}. Je hebt ${nl(a)} g ${met}, dus er blijft ${nl(a)} − ${nl(need)} = ${nl(left)} g ${met} over. ${cap(met)} is in overmaat, zwavel in ondermaat. Er ontstaat ${nl(b)} + ${nl(need)} = ${nl(prodM)} g ${prod} (wet van behoud van massa).`
                 : `Bij ${nl(a)} g ${met} hoort ${nl(a)} ÷ ${rm} × ${rs} = ${nl(need)} g zwavel. Je hebt ${nl(b)} g zwavel, dus er blijft ${nl(b)} − ${nl(need)} = ${nl(left)} g zwavel over. Zwavel is in overmaat, ${met} in ondermaat. Er ontstaat ${nl(a)} + ${nl(need)} = ${nl(prodM)} g ${prod} (wet van behoud van massa).`};
  }},
  {id:'energie',ch:['h3','h44'],name:'Energie-effect en ontleding',gen(){
    const v=pick([
      ['Bij het ontleden van water moet je steeds stroom blijven geven. Stop je de stroom, dan stopt de reactie.','endotherm en elektrolyse',['exotherm en elektrolyse','endotherm en thermolyse','exotherm en fotolyse'],'Je moet steeds energie toevoeren, dus endotherm. De ontleding gebeurt met elektriciteit, dus elektrolyse.'],
      ['Je verhit suiker in een reageerbuis. Er ontstaan koolstof en water. Stop je met verhitten, dan stopt de reactie.','endotherm en thermolyse',['exotherm en thermolyse','endotherm en elektrolyse','exotherm en fotolyse'],'Je moet steeds energie toevoeren, dus endotherm. De ontleding gebeurt door warmte, dus thermolyse.'],
      ['Zilverbromide in een fotorolletje ontleedt alleen zolang er licht op valt.','endotherm en fotolyse',['exotherm en fotolyse','endotherm en thermolyse','exotherm en elektrolyse'],'Er moet steeds energie (licht) bij komen, dus endotherm. De ontleding gebeurt door licht, dus fotolyse.']
    ]);
    return {t:`${v[0]} Welke twee begrippen passen hierbij?`, o:toeOpts(v[1],v[2]), u:v[3]};
  }}
];
function toeIds(set,sel){ const chs=begChapters(set,sel); return TOE.filter(q=>q.ch.some(c=>chs.includes(c))).map(q=>q.id); }
function toeGen(id){ const Q=TOE.find(q=>q.id===id), g=Q.gen(); g.name=Q.name; return g; }

