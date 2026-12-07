'use strict';
/* Deel "bovenbouw" van de leerlingenapp. Gemaakt door bouw.js uit: src/js/onderdelen/bb-kern.js, src/js/onderdelen/bb-naamgeving.js, src/js/onderdelen/bb-energie.js, src/js/onderdelen/bb-redox.js.
   Niet met de hand aanpassen. Wordt geladen door kern/laden.js. */
/* =========================================================
   BOVENBOUW PERIODE 3 (4 en 5 vwo) — gedeelde hulpjes
   =========================================================
   Eigen deel "bovenbouw" (na reacties3): gebruikt de r3-schermen (ronde, stappen, bolletjes, uitleg, ik weet het niet)
   en voegt via R3X eigen niveaus en staptypes toe. Alle stappen zijn gewone gegevens (geen functies), want de ronde
   wordt in localStorage bewaard.
   Staptypes hier:
   - mc met lbl: meerkeuze met eigen weergave per optie (bv. een tekening). opts zijn korte sleutels.
   - getal: getallen invullen met komma en min-teken, met marge (vormingswarmte, reactiewarmte, bronspanning)
   - vak:   coëfficiënten invullen bij een halfreactie of vergelijking met ladingen; atomen én lading moeten kloppen
   - naam:  een systematische naam bouwen met tegels (stam, uitgang, plaatsnummers, voor- en achtervoegsels)
   - lab:   een concentratie-tijdgrafiek maken met schakelaars (zie bb-energie.js)
   Bronnen: BINAS 6e druk (tabel 48, 57A/B en 66D), zie LEESMIJ. */

/* ---------- Deeltjes ---------- */
// "MnO4^-" → {atomen:{Mn:1,O:4}, lading:-1}. "e^-" heeft geen atomen. Een toestand "(s)" achteraan telt niet mee.
function bbDeeltje(f){
  if(f==='e^-') return {atomen:{}, lading:-1};
  const i=f.indexOf('^'); let b=i<0?f:f.slice(0,i), q=0;
  if(i>=0){ const m=/^(\d*)([+-])$/.exec(f.slice(i+1)); q=(m[1]?+m[1]:1)*(m[2]==='+'?1:-1); }
  b=b.replace(/\((s|l|g|aq)\)$/,'');
  return {atomen:parseFormula(b), lading:q};
}
// Naam/formule voor de weergave: ionen zonder (aq), zoals in BINAS
function bbF(f){ return f==='e^-' ? 'e<sup class="lad">−</sup>' : fmt(f); }
function bbTerm(c,f){ return `<span class="bbt">${c>1?`<span class="zc">${c}</span>`:''}${bbF(f)}</span>`; }
// Een vergelijking als HTML. L en R: [[coëfficiënt, deeltje], ...]. pijl: '→' of '⇌'
function bbVerg(L,R,pijl='→'){
  const kant=k=>k.map(([c,f])=>bbTerm(c,f)).join('<span class="zo">+</span>');
  return `<span class="bbeq">${kant(L)}<span class="zo">${pijl}</span>${kant(R)}</span>`;
}
// Optellen van halfreacties: elk deel [[c,f],...] links en rechts, met factor. Deeltjes die links en rechts staan
// vallen tegen elkaar weg; H+ en OH- aan dezelfde kant worden water.
function bbTelOp(delen){
  const net={}, volg=[];
  const voeg=(f,c)=>{ if(!(f in net)){ net[f]=0; volg.push(f); } net[f]+=c; };
  delen.forEach(([L,R,k])=>{ L.forEach(([c,f])=>voeg(f,c*k)); R.forEach(([c,f])=>voeg(f,-c*k)); });
  // H+ en OH- die allebei links (of rechts) overblijven: samen water
  const H=net['H^+']||0, OH=net['OH^-']||0;
  if(H*OH>0){ const n=Math.sign(H)*Math.min(Math.abs(H),Math.abs(OH)); net['H^+']-=n; net['OH^-']-=n; voeg('H2O(l)',n); }
  const L=[], R=[];
  volg.forEach(f=>{ const c=net[f]; if(c>0) L.push([c,f]); else if(c<0) R.push([-c,f]); });
  return {L,R};
}
function bbVergTekst(L,R){ return L.map(([c,f])=>(c>1?c+' ':'')+f).join(' + ')+' → '+R.map(([c,f])=>(c>1?c+' ':'')+f).join(' + '); }
// Klopt de vergelijking (atomen en lading)? Geeft een lijst met verschillen.
function bbBalans(L,R){
  const tel=k=>{ const a={}; let q=0; k.forEach(([c,f])=>{ if(!c) return; const d=bbDeeltje(f); for(const [e,n] of Object.entries(d.atomen)) a[e]=(a[e]||0)+n*c; q+=d.lading*c; }); return {a,q}; };
  const l=tel(L), r=tel(R), fout=[];
  new Set([...Object.keys(l.a),...Object.keys(r.a)]).forEach(e=>{ if((l.a[e]||0)!==(r.a[e]||0)) fout.push({e,l:l.a[e]||0,r:r.a[e]||0}); });
  return {fout, ql:l.q, qr:r.q, ok:!fout.length && l.q===r.q};
}
function bbGgd(a,b){ return b?bbGgd(b,a%b):Math.abs(a); }
function bbKgv(a,b){ return a/bbGgd(a,b)*b; }
function bbGetal(x,dec=2){ return (x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(dec).replace('.',','); }
function bbSlim(x){ return (x<0?'−':'')+String(+Math.abs(x).toFixed(3)).replace('.',','); }
function bbGetalKaal(x,dec=2){ return (x<0?'−':'')+Math.abs(x).toFixed(dec).replace('.',','); }

/* ---------- Staptype getal ---------- */
// fields: [[label, waarde, marge, eenheid, tip], ...]
function bbLeesGetal(v){
  const t=String(v).trim().replace(/\s/g,'').replace(/[−–]/g,'-').replace(',','.');
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
}
function bbGetalCheck(f){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='getal') return;
  const raw=[...f.querySelectorAll('input')].map(x=>x.value), n=raw.map(bbLeesGetal);
  s.draft=raw;
  if(n.some(isNaN)){ s.msg='Vul in elk vakje een getal in. Een komma mag, en een min-teken ook.'; s.vorm=true; save(); render({still:true}); return; }
  const fout=s.fields.map(([lab,val,marge],i)=>Math.abs(n[i]-val)<=marge+1e-9?null:i).filter(x=>x!==null), ok=!fout.length;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true; s.vorm=false;
  if(s.tries>=2) return r3KlaarStap(false);
  // Alleen het teken fout? Dat is een veelgemaakte fout: apart zeggen.
  const teken=fout.filter(i=>Math.abs(n[i]+s.fields[i][1])<=s.fields[i][2]+1e-9 && s.fields[i][1]!==0);
  s.msg = teken.length===fout.length ? 'Bijna: let op het teken (+ of −).' : `Nog niet goed: ${fout.map(i=>h(s.fields[i][0])).join(', ')}. ${fout.map(i=>s.fields[i][4]||'').filter(Boolean)[0]||''}`;
  save(); render({still:true}); shakeCard();
}
function vBbGetal(q,s){
  const fb=s.fase==='fb', d=s.draft||[];
  return `<form class="gform bbgetal" data-form="bbgetal" autocomplete="off">${s.fields.map(([lab,val,marge,eenh],i)=>{
      const v=bbLeesGetal(d[i]), goed=fb && Math.abs(v-val)<=marge+1e-9;
      return `<div class="gfield"><span class="gl">${lab}</span><input inputmode="decimal" autocomplete="off" aria-label="${h(lab.replace(/<[^>]+>/g,''))}" ${d[i]!=null?`value="${h(d[i])}"`:''} ${fb?'disabled':''} ${i===0&&!fb?'data-autofocus':''}><span class="gu">${eenh||''}${fb?(goed?' ✓':` → ${bbSlim(val)}`):''}</span></div>`; }).join('')}
    ${s.tip&&!fb?`<p class="help">${s.tip}</p>`:''}
    ${s.msg&&!fb?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`:''}
    ${fb?'':'<button class="btn wide" type="submit">Controleer</button>'}</form>`;
}

/* ---------- Staptype vak: coëfficiënten bij een halfreactie ---------- */
// s.L, s.R: deeltjes per plek. s.vast: plekken (index) waarbij leeg = 1 (de hoofddeeltjes); bij de rest betekent leeg: zit er niet in.
// s.doel: de goede vergelijking {L,R} met kleinste getallen.
function bbVakNet(L,R){ const n={}; L.forEach(([c,f])=>n[f]=(n[f]||0)+c); R.forEach(([c,f])=>n[f]=(n[f]||0)-c); return n; }
function bbVakLees(s){ return s.vals.map((v,i)=>{ const f=i<s.L.length?s.L[i]:s.R[i-s.L.length]; return v===''?(s.vast.includes(i)?1:0):+v; }); }
function bbVakCheck(){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='vak') return;
  s.vals=[...document.querySelectorAll('.bbvak input')].map(x=>x.value.trim());
  if(s.vals.some(v=>v!=='' && !/^\d{1,2}$/.test(v))){ s.msg='Gebruik alleen hele getallen.'; s.vorm=true; save(); render({still:true}); return; }
  const c=bbVakLees(s), nL=s.L.length, L=s.L.map((f,i)=>[c[i],f]), R=s.R.map((f,i)=>[c[nL+i],f]);
  const dubbel=s.L.filter((f,i)=>c[i]>0 && s.R.some((g,j)=>g===f && c[nL+j]>0));
  if(dubbel.length){ s.msg=`${dubbel.map(bbF).join(' en ')} staat nu aan twee kanten. Zet elk deeltje maar aan één kant.`; s.vorm=true; save(); render({still:true}); return; }
  const net=bbVakNet(L,R), doel=bbVakNet(s.doel.L,s.doel.R), soorten=new Set([...Object.keys(net),...Object.keys(doel)].filter(f=>net[f]||doel[f]));
  const sleutel=[...soorten][0], k=doel[sleutel]?net[sleutel]/doel[sleutel]:0;
  const evenredig=k>0 && [...soorten].every(f=>(net[f]||0)===k*(doel[f]||0));
  if(evenredig && k>1){ s.msg=`Het klopt, maar het kan kleiner. Alle getallen zijn deelbaar door ${k}.`; s.vorm=true; save(); render({still:true}); return; }
  const ok=evenredig && k===1;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true; s.vorm=false;
  if(s.tries>=3) return r3KlaarStap(false);
  const b=bbBalans(L,R);
  s.msg = b.fout.length ? `Nog niet goed. ${b.fout.slice(0,2).map(x=>`${x.e}: links ${x.l}, rechts ${x.r}`).join('; ')}. ${s.tipAtoom||''}`
    : b.ql!==b.qr ? `De atomen kloppen, maar de lading niet: links ${bbGetalKaal(b.ql,0)}, rechts ${bbGetalKaal(b.qr,0)}. Elektronen (e⁻) maken de lading gelijk.`
    : 'Atomen en lading kloppen, maar dit is niet de goede halfreactie. Kijk of de deeltjes aan de goede kant staan.';
  save(); render({still:true}); shakeCard();
}
function vBbVak(q,s){
  const fb=s.fase==='fb', nL=s.L.length;
  const vak=(f,i)=>`<span class="bbvt"><input class="coef${s.vals[i]!==''?' filled':''}${s.vast.includes(i)&&s.vast.length<s.L.length+s.R.length?' vast':''}" inputmode="numeric" pattern="[0-9]*" maxlength="2" aria-label="Coëfficiënt voor ${h(f)}" placeholder="${s.vast.includes(i)?'·':''}" value="${h(s.vals[i])}" ${fb?'disabled':''}><span class="bbf">${bbF(f)}</span></span>`;
  const kant=(lijst,off)=>lijst.map((f,i)=>vak(f,off+i)).join('<span class="zo">+</span>');
  return `<div class="bbvak${fb?' klaar':''}">${kant(s.L,0)}<span class="zo">→</span>${kant(s.R,nL)}</div>
    ${fb?(s.ok?'':`<p class="zjuist-l">Zo is het goed:</p><div class="zline goed">${bbVerg(s.doel.L,s.doel.R)}</div>`):`<p class="help">${s.vast.length<s.L.length+s.R.length?'Bij de gekleurde hoofddeeltjes telt een leeg vakje als 1. Bij H⁺, OH⁻, H₂O en e⁻ betekent leeg: dit deeltje hoort er niet in.':'Een leeg vakje telt als 1.'}</p>
    ${s.msg?`<div class="fb ${s.vorm?'hint':'bad'} zmsg" role="status"><p>${s.msg}</p></div>`:''}
    <button class="btn wide" data-act="bbVakCheck">Controleer</button>`}`;
}

/* ---------- Staptype naam: naam bouwen met tegels ---------- */
function bbNaamTok(x){ const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='naam' || s.tok.length>=30) return; s.tok.push(x); s.msg=null; save(); render({still:true}); }
function bbNaamTerug(){ const s=r3Stap(); if(!s || s.fase!=='ask') return; s.tok.pop(); s.msg=null; save(); render({still:true}); }
function bbNaamWis(){ const s=r3Stap(); if(!s || s.fase!=='ask') return; s.tok=[]; s.msg=null; save(); render({still:true}); }
function bbNaamCheck(){
  const s=r3Stap(); if(!s || s.fase!=='ask' || s.t!=='naam' || !s.tok.length) return;
  const naam=s.tok.join(''), ok=s.goed.includes(naam);
  r3Tel(s,ok);
  if(ok){ s.gekozen=naam; if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true;
  if(s.tries>=2){ s.gekozen=naam; return r3KlaarStap(false); }
  s.msg=kwTip(naam,s); save(); render({still:true}); shakeCard();
}
function vBbNaam(q,s){
  const fb=s.fase==='fb';
  const lijn=`<div class="zline bbnaam${fb?(s.ok?' goed':' fout'):''}" aria-live="polite" aria-label="Jouw naam">${s.tok.length?h(s.tok.join('')):'<span class="zleeg">Tik hieronder de stukjes aan</span>'}</div>`;
  if(fb) return lijn+(s.ok?'':`<p class="zjuist-l">Zo is het goed:</p><div class="zline goed bbnaam">${h(s.goed[0])}</div>`);
  const tegel=x=>`<button class="ztegel bbtegel" data-act="bbNaamTok" data-arg="${h(x)}">${h(x)}</button>`;
  return `${lijn}
    ${s.msg?`<div class="fb bad zmsg" role="status"><p>${s.msg}</p></div>`:''}
    <div class="zgereed"><button class="btn ghost small" data-act="bbNaamTerug" ${s.tok.length?'':'disabled'}>⌫ Wis laatste</button><button class="btn ghost small" data-act="bbNaamWis" ${s.tok.length?'':'disabled'}>Alles wissen</button></div>
    <div class="zbank">${s.bank.map(([lab,lijst])=>`<div class="zrij"><span class="zrij-l">${h(lab)}</span>${lijst.map(tegel).join('')}</div>`).join('')}</div>
    <button class="btn wide" data-act="bbNaamCheck" ${s.tok.length?'':'disabled'}>Controleer</button>`;
}

/* ---------- Registreren ---------- */
R3X.stap.getal=vBbGetal;
R3X.stap.vak=vBbVak;
R3X.stap.naam=vBbNaam;
R3X.form.bbgetal=f=>bbGetalCheck(f);
R3X.weetniet.vak=s=>{ s.vals=[...s.L,...s.R].map(()=>''); };
R3X.weetniet.naam=s=>{ s.gekozen=s.tok.join(''); };
// Meerkeuze met eigen weergave: opts zijn sleutels, lbl geeft per sleutel de HTML
function bbMC(ask,big,goed,fout,uitleg,lbl){ const st={t:'mc',ask,big,opts:r3Opts(goed,fout),goed,uitleg}; st.lbl=lbl||Object.fromEntries(st.opts.map(o=>[o,h(cap(o))])); return st; }
function bbStap(t,o){ return Object.assign({t},o); }
function bbVakStap(ask,big,L,R,vast,doel,uitleg,tipAtoom){ return {t:'vak',ask,big,L,R,vast,doel,uitleg,tipAtoom,vals:[...L,...R].map(()=>'')}; }
function bbRegistreer(niveaus){ for(const [id,o] of Object.entries(niveaus)){ R3X.maak[id]=o.maak; R3X.ronde[id]=o.ronde; if(o.tegel) R3X.tegel[id]=o.tegel; } }
Object.assign(ACT,{
  bbVakCheck:()=>bbVakCheck(),
  bbNaamTok:x=>bbNaamTok(x), bbNaamTerug:()=>bbNaamTerug(), bbNaamWis:()=>bbNaamWis(), bbNaamCheck:()=>bbNaamCheck()
});
/* =========================================================
   NAAMGEVING KOOLSTOFVERBINDINGEN (4 vwo, H3, periode 3)
   =========================================================
   Regels volgens BINAS tabel 66D (6e druk):
   - stam = langste keten (bij gelijke lengte: de keten met de meeste takken); stam + uitgang aan/een/yn
   - één soort karakteristieke groep: als achtervoegsel (zuur > al > on > ol > amine); halogenen alleen als voorvoegsel
   - laagste plaatsnummer voor het achtervoegsel, dan voor de dubbele/drievoudige binding, dan het laagste stel voor alle
     voorvoegsels (eerste verschil), dan alfabetisch; voorvoegsels alfabetisch (di/tri/tetra tellen niet mee)
   - spelling zoals BINAS: but-1-een, propaan-2-ol, butaan-2-on, ethaanamine, pentaanzuur, 2-methylpropaan.
     Zonder plaatsnummer vóór een klinker: methanol, ethanal, propanon (zoals in BINAS tabel 57B).
   Plaatsnummers die niets toevoegen (de naam is zonder ook eenduidig) mag de leerling weglaten: dat wordt per stof
   uitgerekend door alle isomeren met dezelfde onderdelen langs te gaan. Getoond wordt de naam mét plaatsnummers,
   behalve bij stoffen zonder voorvoegsels of met hooguit 2 C-atomen (propeen, propanon, chloorethaan).
   Molecuul: {n, bond:{t:'een'|'yn',p} | null, fg:{t:'zuur'|'al'|'on'|'ol'|'amine', p:[...]} | null, subs:[{t,p}]}
   Posities zijn tekenposities 1..n (links naar rechts); de nummering in de naam wordt daaruit afgeleid. */

const KW_STAM=['','meth','eth','prop','but','pent','hex','hept','oct','non','dec'];
const KW_MULT=['','','di','tri','tetra'];
const KW_HALO=['fluor','chloor','broom','jood'];
const KW_HALO_SYM={fluor:'F',chloor:'Cl',broom:'Br',jood:'I'};
const KW_FG_VAL={zuur:3, al:2, on:2, ol:1, amine:1};

/* ---------- Geldigheid ---------- */
function kwVrij(m,i){   // hoeveel bindingen koolstofatoom i nog over heeft voor H-atomen, na keten, binding, groepen en takken
  let b=(m.n===1?0:(i===1||i===m.n)?1:2);
  if(m.bond && (i===m.bond.p || i===m.bond.p+1)) b+=m.bond.t==='een'?1:2;
  if(m.fg) b+=m.fg.p.filter(p=>p===i).length*KW_FG_VAL[m.fg.t];
  b+=m.subs.filter(s=>s.p===i).length;
  return 4-b;
}
function kwGeldig(m){
  const n=m.n;
  for(let i=1;i<=n;i++) if(kwVrij(m,i)<0) return false;
  if(m.fg){
    if((m.fg.t==='zuur'||m.fg.t==='al') && m.fg.p.some(p=>p!==1&&p!==n)) return false;
    if(m.fg.t==='on' && m.fg.p.some(p=>p===1||p===n)) return false;
    if(new Set(m.fg.p).size!==m.fg.p.length) return false;
  }
  for(const s of m.subs){
    if(s.t==='methyl' && (s.p===1||s.p===n)) return false;                 // dan wordt de keten langer
    if(s.t==='ethyl'){
      if(m.bond||m.fg||s.p<3||s.p>n-2) return false;
      if(s.p===3 && m.subs.some(x=>x!==s&&x.p<=2)) return false;              // anders twijfel over de langste keten
      if(s.p===n-2 && m.subs.some(x=>x!==s&&x.p>=n-1)) return false;
    }
  }
  if(m.subs.filter(s=>s.t==='ethyl').length>1) return false;
  // geen halogeen op hetzelfde C-atoom als een OH- of NH2-groep (zulke stoffen zijn niet stabiel)
  if(m.fg && (m.fg.t==='ol'||m.fg.t==='amine') && m.subs.some(s=>KW_HALO.includes(s.t) && m.fg.p.includes(s.p))) return false;
  // Tekenruimte: per koolstofatoom hooguit 2 takken/groepen boven en onder, plus de uiteinden
  for(let i=1;i<=n;i++){ const k=m.subs.filter(s=>s.p===i).length+(m.fg?m.fg.p.filter(p=>p===i).length:0); if(k>(n===1?4:(i===1||i===n)?3:2)) return false; }
  return true;
}

/* ---------- Naam ---------- */
function kwVolg(a,b){ for(let i=0;i<Math.max(a.length,b.length);i++){ if((a[i]||0)!==(b[i]||0)) return (a[i]||0)-(b[i]||0); } return 0; }
// Nummering: richting r=0 links→rechts, r=1 rechts→links
function kwNummer(m,r){
  const L=p=>r?m.n+1-p:p;
  return {
    fg: m.fg ? m.fg.p.map(L).sort((a,b)=>a-b) : [],
    bond: m.bond ? Math.min(L(m.bond.p),L(m.bond.p+1)) : 0,
    subs: m.subs.map(s=>({t:s.t,p:L(s.p)})),
  };
}
function kwKiesRichting(m){
  const a=kwNummer(m,0), b=kwNummer(m,1);
  let d=kwVolg(a.fg,b.fg); if(d) return d<0?0:1;
  d=a.bond-b.bond; if(d) return d<0?0:1;
  d=kwVolg(a.subs.map(s=>s.p).sort((x,y)=>x-y), b.subs.map(s=>s.p).sort((x,y)=>x-y)); if(d) return d<0?0:1;
  const alf=N=>N.subs.slice().sort((x,y)=>x.t.localeCompare(y.t)||x.p-y.p).map(s=>s.p);
  d=kwVolg(alf(a),alf(b)); return d<=0?0:1;
}
// Naam in onderdelen (zodat plaatsnummers weggelaten kunnen worden). weg: set met groepnamen zonder plaatsnummers
function kwDelen(m,r){
  const N=kwNummer(m,r), groepen={};
  N.subs.forEach(s=>(groepen[s.t]=groepen[s.t]||[]).push(s.p));
  const voor=Object.keys(groepen).sort((x,y)=>x.localeCompare(y)).map(t=>({id:t, loc:groepen[t].sort((a,b)=>a-b), naam:KW_MULT[groepen[t].length]+t}));
  return {m, voor, bond:m.bond?{t:m.bond.t,loc:[N.bond]}:null, fg:m.fg?{t:m.fg.t,loc:N.fg}:null};
}
function kwSchrijf(D,weg=new Set()){
  const m=D.m, stam=KW_STAM[m.n];
  let s=D.voor.map(v=>weg.has(v.id)?v.naam:v.loc.join(',')+'-'+v.naam).join('-');
  if(D.bond){ s+= weg.has('bond') ? stam+D.bond.t : `${stam}-${D.bond.loc[0]}-${D.bond.t}`; }
  else if(D.fg){
    const f=D.fg, k=f.loc.length, suf=KW_MULT[k]+f.t, zonderLoc = f.t==='zuur'||f.t==='al'||weg.has('fg');
    s+= zonderLoc ? (k===1 && /^(ol|al|on)$/.test(f.t) ? stam+'an'+f.t : stam+'aan'+suf) : `${stam}aan-${f.loc.join(',')}-${suf}`;
  } else s+=stam+'aan';
  return s;
}
function kwNaamVol(m){ return kwSchrijf(kwDelen(m,kwKiesRichting(m))); }
function kwKlonen(m){ return {n:m.n, bond:m.bond?{...m.bond}:null, fg:m.fg?{t:m.fg.t,p:m.fg.p.slice()}:null, subs:m.subs.map(s=>({...s}))}; }
function kwSpiegel(m){ const x=kwKlonen(m), S=p=>m.n+1-p; if(x.bond) x.bond.p=m.n-x.bond.p; if(x.fg) x.fg.p=x.fg.p.map(S); x.subs.forEach(s=>s.p=S(s.p)); return x; }

/* ---------- Alle isomeren met dezelfde onderdelen (voor eenduidigheid en foute keuzes) ---------- */
const KW_RUIMTE={};
function kwSleutel(m){ return [m.n, m.bond?m.bond.t:'', m.fg?m.fg.t+m.fg.p.length:'', m.subs.map(s=>s.t).sort().join('.')].join('|'); }
function kwRuimte(m){
  const key=kwSleutel(m); if(KW_RUIMTE[key]) return KW_RUIMTE[key];
  const n=m.n, uit={};   // canonieke naam → molecuul
  const bonds = m.bond ? Array.from({length:n-1},(_,i)=>({t:m.bond.t,p:i+1})) : [null];
  let fgs=[null];
  if(m.fg){ const k=m.fg.p.length, kand=m.fg.t==='zuur'||m.fg.t==='al'?[1,n]:m.fg.t==='on'?Array.from({length:n-2},(_,i)=>i+2):Array.from({length:n},(_,i)=>i+1);
    fgs=[]; const rec=(st,acc)=>{ if(acc.length===k){ fgs.push({t:m.fg.t,p:acc.slice()}); return; } for(let i=st;i<kand.length;i++){ acc.push(kand[i]); rec(i+1,acc); acc.pop(); } }; rec(0,[]); }
  const types=m.subs.map(s=>s.t), plekken=[];
  const rec2=(i,acc)=>{ if(i===types.length){ plekken.push(acc.slice()); return; } for(let p=1;p<=n;p++){ acc.push(p); rec2(i+1,acc); acc.pop(); } }; rec2(0,[]);
  for(const b of bonds) for(const f of fgs) for(const pl of plekken){
    const x={n, bond:b, fg:f, subs:types.map((t,i)=>({t,p:pl[i]}))};
    if(!kwGeldig(x)) continue;
    const naam=kwNaamVol(x); if(!uit[naam]) uit[naam]=x;
  }
  return KW_RUIMTE[key]=uit;
}
// Goede schrijfwijzen: de volledige naam en elke variant waarin weggelaten plaatsnummers niets onduidelijk maken
function kwVarianten(m){ const D=kwDelen(m,kwKiesRichting(m)), ids=[...D.voor.map(v=>v.id), ...(D.bond?['bond']:[]), ...(D.fg&&D.fg.t!=='zuur'&&D.fg.t!=='al'?['fg']:[])];
  const uit=[]; for(let mask=0;mask<(1<<ids.length);mask++){ const weg=new Set(ids.filter((_,i)=>mask&(1<<i))); uit.push({weg,naam:kwSchrijf(D,weg),alles:weg.size===ids.length&&ids.length>0}); } return uit; }
function kwNamen(m){
  const vol=kwNaamVol(m), R=kwRuimte(m), andere=Object.keys(R).filter(x=>x!==vol);
  const bezet=new Set(); andere.forEach(a=>kwVarianten(R[a]).forEach(v=>bezet.add(v.naam)));
  const goed=kwVarianten(m).filter(v=>!bezet.has(v.naam)), alles=goed.find(v=>v.alles);
  const toon = alles && (m.n<=2 || !m.subs.length) && !(m.fg && m.fg.p.length>1) ? alles.naam : vol;
  return [toon, ...new Set(goed.map(v=>v.naam).filter(x=>x!==toon))];
}

/* ---------- Structuurformule tekenen (beknopt, zoals BINAS: H3C – CH2 – CH3, takken eronder of erboven) ---------- */
const KW_FS=19, KW_W={C:13,H:13.5,O:14.5,N:14,F:11,Cl:17,Br:20,I:7,sub:7.5};
function kwBreed(txt){ let w=0; for(const d of kwStukjes(txt)) w+= d.sub ? KW_W.sub : KW_W[d.t]; return w; }
function kwStukjes(txt){ const uit=[]; const re=/(Cl|Br|[A-Z])|(\d)/g; let x; while((x=re.exec(txt))) uit.push(x[1]?{t:x[1]}:{t:x[2],sub:true}); return uit; }
function kwTekst(txt,x,y,anker){   // anker: x is het midden van dit atoom-teken (index) in txt
  const st=kwStukjes(txt); let voor=0; for(let i=0;i<anker;i++) voor+= st[i].sub?KW_W.sub:KW_W[st[i].t];
  const w0=st[anker].sub?KW_W.sub:KW_W[st[anker].t], x0=x-voor-w0/2;
  let s='', cx=x0;
  for(const d of st){ const w=d.sub?KW_W.sub:KW_W[d.t]; s+= d.sub ? `<tspan x="${(cx+w/2).toFixed(1)}" y="${y+5}" font-size="13">${d.t}</tspan>` : `<tspan x="${(cx+w/2).toFixed(1)}" y="${y}">${d.t}</tspan>`; cx+=w; }
  return {svg:`<text text-anchor="middle" font-size="${KW_FS}">${s}</text>`, l:x0, r:cx};
}
function kwHLabel(nH,hVoor){ const H=nH?('H'+(nH>1?nH:'')):''; return hVoor ? {t:H+'C', a:H?(nH>1?2:1):0} : {t:'C'+H, a:0}; }
const KW_SUBTXT={methyl:'CH3', fluor:'F', chloor:'Cl', broom:'Br', jood:'I'};
function kwTeken(m){
  const n=m.n, G=KW_FS;   // G: verticale stap
  const items=[], lijnen=[];
  const plek=Array.from({length:n+1},()=>({op:null,neer:null,links:null,rechts:null}));
  // Wat zit er aan elk koolstofatoom (behalve H)
  const aan=i=>{ const l=[]; m.subs.filter(s=>s.p===i).forEach(s=>l.push(s.t)); if(m.fg) m.fg.p.filter(p=>p===i).forEach(()=>l.push(m.fg.t)); return l; };
  for(let i=1;i<=n;i++){
    const P=plek[i], eind=[]; if(n===1){ eind.push('rechts','links'); } else { if(i===1) eind.push('links'); if(i===n) eind.push('rechts'); }
    const l=aan(i).sort((a,b)=>(a==='zuur'||a==='al')?-1:(b==='zuur'||b==='al')?1:0);
    for(const t of l){
      if(t==='zuur'){ P.op='=O'; P[eind[0]]='OH'; eind.shift(); continue; }
      if(t==='al'){ P[eind[0]]='=O'; eind.shift(); continue; }
      if(t==='on'){ P.op='=O'; continue; }
      const lab = t==='ol'?'OH' : t==='amine'?'NH2' : t==='ethyl'?'ethyl' : KW_SUBTXT[t];
      if(eind.length && t!=='methyl' && t!=='ethyl'){ P[eind.shift()]=lab; continue; }
      if(!P.op) P.op=lab; else if(!P.neer) P.neer=lab; else P[eind.shift()]=lab;
    }
  }
  // Labels en x-posities van de keten
  const lab=[]; let x=0, minX=1e9, maxX=-1e9;
  for(let i=1;i<=n;i++){
    const P=plek[i], hVoor = i===1 && !P.links;
    const L=kwHLabel(kwVrij(m,i),hVoor); lab.push(L);
  }
  const xs=[];
  for(let i=1;i<=n;i++){
    const L=lab[i-1], st=kwStukjes(L.t); let voor=0; for(let k=0;k<L.a;k++) voor+=st[k].sub?KW_W.sub:KW_W[st[k].t];
    const links=voor+KW_W.C/2, rechts=kwBreed(L.t)-links;
    if(i===1){ x=0; } else { const vL=lab[i-2], stv=kwStukjes(vL.t); let vv=0; for(let k=0;k<vL.a;k++) vv+=stv[k].sub?KW_W.sub:KW_W[stv[k].t]; const vr=kwBreed(vL.t)-vv-KW_W.C/2;
      const beide=(plek[i-1].op&&plek[i].op)||(plek[i-1].neer&&plek[i].neer); x=xs[i-2]+Math.max(beide?46:30, vr+18+links); }
    xs.push(x);
  }
  const Y=0, txt=[];
  const binding=(x1,y1,x2,y2,orde)=>{ const dx=x2-x1, dy=y2-y1, d=Math.hypot(dx,dy), nx=-dy/d*3.2, ny=dx/d*3.2;
    const offs=orde===1?[0]:orde===2?[-0.5,0.5]:[-1,0,1];
    offs.forEach(o=>lijnen.push(`<line x1="${(x1+nx*o*2).toFixed(1)}" y1="${(y1+ny*o*2).toFixed(1)}" x2="${(x2+nx*o*2).toFixed(1)}" y2="${(y2+ny*o*2).toFixed(1)}"/>`)); };
  const ext=[];
  for(let i=1;i<=n;i++){
    const t=kwTekst(lab[i-1].t,xs[i-1],Y+6,lab[i-1].a); txt.push(t.svg); ext.push(t);
  }
  for(let i=1;i<n;i++){ const orde=m.bond&&m.bond.p===i?(m.bond.t==='een'?2:3):1; binding(ext[i-1].r+3,Y,ext[i].l-3,Y,orde); }
  for(let i=1;i<=n;i++){
    const P=plek[i], cx=xs[i-1];
    for(const kant of ['op','neer']){
      const v=P[kant]; if(!v) continue; const r=kant==='op'?-1:1;
      if(v==='=O'){ binding(cx,Y+r*12,cx,Y+r*30,2); txt.push(kwTekst('O',cx,Y+r*42+6,0).svg); continue; }
      if(v==='ethyl'){ binding(cx,Y+r*12,cx,Y+r*30,1); txt.push(kwTekst('CH2',cx,Y+r*42+6,0).svg); binding(cx,Y+r*54,cx,Y+r*72,1); txt.push(kwTekst('CH3',cx,Y+r*84+6,0).svg); continue; }
      binding(cx,Y+r*12,cx,Y+r*30,1); txt.push(kwTekst(v,cx,Y+r*42+6,0).svg);
    }
    for(const kant of ['links','rechts']){
      const v=P[kant]; if(!v) continue; const r=kant==='links'?-1:1, e=ext[i-1];
      const rand = r<0 ? e.l-3 : e.r+3;
      let s=v, orde=1; if(v==='=O'){ s='O'; orde=2; }
      if(r<0 && s==='OH') s='HO'; if(r<0 && s==='NH2') s='H2N';
      const w=kwBreed(s), st=kwStukjes(s), anker = r<0 ? st.length-1-(s==='H2N'?0:0) : 0;
      // anker = het zware atoom (O, N, Cl...) aan de kant van de binding
      const ai = r<0 ? st.findIndex((d,k)=>!d.sub && d.t!=='H' ) : 0;
      let voorA=0; for(let k=0;k<ai;k++) voorA+=st[k].sub?KW_W.sub:KW_W[st[k].t];
      const wa=KW_W[st[ai].t], ax = r>0 ? rand+20+wa/2 : rand-20-(w-voorA-wa)-wa/2;
      binding(rand,Y,r>0?ax-wa/2-3:ax+wa/2+3,Y,orde);
      const t=kwTekst(s,ax,Y+6,ai); txt.push(t.svg); ext.push(t);
    }
  }
  ext.forEach(e=>{ minX=Math.min(minX,e.l); maxX=Math.max(maxX,e.r); });
  const heeft=k=>plek.some(P=>P[k]), diep=k=>plek.some(P=>P[k]==='ethyl');
  const top = heeft('op') ? (diep('op')?-100:-58) : -16, bot = heeft('neer') ? (diep('neer')?100:58) : 16;
  const W=maxX-minX+16, H=bot-top;
  return `<svg class="kwsvg" viewBox="${(minX-8).toFixed(0)} ${top} ${W.toFixed(0)} ${H}" width="${Math.round(W*0.9)}" style="max-width:100%;height:auto" role="img" aria-label="Structuurformule"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${lijnen.join('')}</g><g fill="currentColor" font-family="var(--font-body)">${txt.join('')}</g></svg>`;
}
function kwBox(m){ return `<div class="kwbox">${kwTeken(m)}</div>`; }

/* ---------- Moleculen maken per niveau ---------- */
function kwRnd(a,b){ return a+Math.floor(Math.random()*(b-a+1)); }
function kwProbeer(maker){ for(let i=0;i<200;i++){ const m=maker(); if(m && kwGeldig(m)) return Math.random()<0.5?kwSpiegel(m):m; } return null; }
function kwSubs(n,lijst){ return lijst.map(t=>({t,p:kwRnd(1,n)})); }
function kwMaakLin(){
  const t=pick(['aan','aan','een','een','yn']), n=t==='aan'?kwRnd(1,10):kwRnd(2,10);
  return kwProbeer(()=>({n, bond:t==='aan'?null:{t,p:kwRnd(1,Math.max(1,Math.floor(n/2)))}, fg:null, subs:[]}));
}
function kwMaakVert(){
  return kwProbeer(()=>{
    const soort=pick(['aan','aan','aan','een']);
    if(soort==='een'){ const n=kwRnd(3,6); return {n, bond:{t:'een',p:kwRnd(1,n-1)}, fg:null, subs:kwSubs(n,Array(kwRnd(1,2)).fill('methyl'))}; }
    const n=kwRnd(4,8), k=pick([1,1,2,2,3]), subs=kwSubs(n,Array(k).fill('methyl'));
    if(n>=5 && Math.random()<0.3) subs[0]={t:'ethyl',p:kwRnd(3,n-2)};
    return {n, bond:null, fg:null, subs};
  });
}
function kwMaakHalo(){
  return kwProbeer(()=>{
    const n=pick([1,1,2,2,3,3,4,5,6]), k=n===1?kwRnd(1,4):pick([1,1,2,2,3]), h1=pick(KW_HALO), h2=Math.random()<0.3?pick(KW_HALO):h1;
    const subs=kwSubs(n,Array.from({length:k},(_,i)=>i?h2:h1));
    if(n>=4 && Math.random()<0.35) subs.push({t:'methyl',p:kwRnd(2,n-1)});
    return {n, bond:null, fg:null, subs};
  });
}
const KW_GROEP={kwol:['ol'], kwamine:['amine'], kwzuur:['zuur'], kwalon:['al','on','al','on','al','on']};
function kwMaakKar(zwaar,soorten,kansTak){
  return kwProbeer(()=>{
    const t=pick(soorten||['ol','ol','amine','zuur','zuur','al','on','on']), n=t==='on'?kwRnd(3,6):kwRnd(1,6);
    const k = t==='ol' && n>=2 && zwaar && Math.random()<0.3 ? 2 : 1;
    const p = t==='zuur'||t==='al' ? [1] : t==='on' ? [kwRnd(2,n-1)] : Array.from({length:k},()=>kwRnd(1,n));
    const subs=[]; if(zwaar || Math.random()<(kansTak===undefined?0.35:kansTak)){ if(n>=3 && Math.random()<0.6) subs.push({t:'methyl',p:kwRnd(2,n-1)}); else if(n>=2) subs.push({t:pick(KW_HALO),p:kwRnd(1,n)}); }
    return {n, bond:null, fg:{t,p}, subs};
  });
}
function kwMaakMix(){
  const r=Math.random();
  if(r<0.25) return kwProbeer(()=>{ const n=kwRnd(5,9), subs=kwSubs(n,Array(kwRnd(2,3)).fill('methyl')); if(Math.random()<0.4) subs[0]={t:'ethyl',p:kwRnd(3,n-2)}; return {n,bond:null,fg:null,subs}; });
  if(r<0.4) return kwProbeer(()=>{ const n=kwRnd(4,7), t=pick(['een','yn']); return {n, bond:{t,p:kwRnd(1,n-1)}, fg:null, subs:kwSubs(n,Array(kwRnd(1,2)).fill('methyl'))}; });
  if(r<0.6) return kwProbeer(()=>{ const n=kwRnd(3,6); return {n,bond:null,fg:null,subs:[...kwSubs(n,[pick(KW_HALO),pick(KW_HALO)]),{t:'methyl',p:kwRnd(2,n-1)}]}; });
  return kwMaakKar(true);
}

/* ---------- Opgaven ---------- */
function kwFouteNamen(m,goed){
  const fout=new Set(), toon=x=>kwNamen(x)[0], D=kwDelen(m,1-kwKiesRichting(m)), andersom=kwSchrijf(D);
  fout.add(andersom);
  const vol=kwNaamVol(m), D0=kwDelen(m,kwKiesRichting(m));
  if(D0.voor.length>1){ const D2={...D0, voor:D0.voor.slice().reverse()}; fout.add(kwSchrijf(D2)); }
  // andere uitgang of achtervoegsel
  if(m.bond){ fout.add(vol.replace(m.bond.t==='een'?'-een':'-yn',m.bond.t==='een'?'-yn':'-een').replace(/(een|yn)$/,x=>x==='een'?'yn':'een')); }
  else if(!m.fg && m.n>=2){ const x=kwKlonen(m); x.bond={t:'een',p:1}; if(kwGeldig(x)) fout.add(toon(x)); }
  if(m.fg){ const ruil={ol:'al',al:'ol',on:'al',zuur:'al',amine:'ol'}[m.fg.t]; const x=kwKlonen(m); x.fg.t=ruil; if(ruil==='al'){ x.fg.p=[1]; } if(kwGeldig(x)) fout.add(toon(x)); else fout.add(vol.replace(/(ol|al|on|zuur|amine)$/,ruil)); }
  // een C-atoom meer of minder in de stam
  [m.n-1,m.n+1].forEach(k=>{ if(k>=1&&k<=10){ const st=KW_STAM[m.n], ns=KW_STAM[k]; const i=vol.lastIndexOf(st); if(i>=0) fout.add(vol.slice(0,i)+ns+vol.slice(i+st.length)); } });
  // de tak meegeteld in de keten (alleen bij methyl op plek 2): bv. 2-methylbutaan → pentaan-achtig
  const R=kwRuimte(m); shuffle(Object.keys(R)).forEach(a=>{ if(fout.size<12) fout.add(toon(R[a])); });
  goed.forEach(g=>fout.delete(g));
  return [...fout].filter(x=>x && !goed.includes(x));
}
function kwUitleg(m,naam){
  const D=kwDelen(m,kwKiesRichting(m)), stuk=[];
  stuk.push(`De langste keten heeft ${m.n} C-atoom${m.n>1?'en':''}: stam <b>${KW_STAM[m.n]}</b>.`);
  stuk.push(m.bond ? `Er is een ${m.bond.t==='een'?'dubbele':'drievoudige'} binding: uitgang <b>-${m.bond.t}</b>${m.n>3?`, met het laagste plaatsnummer (${D.bond.loc[0]})`:''}.`
    : m.fg ? `De karakteristieke groep geeft het achtervoegsel <b>-${KW_MULT[m.fg.p.length]}${m.fg.t}</b>${m.fg.t==='zuur'||m.fg.t==='al'?' (dat C-atoom is altijd nummer 1)':`, met het laagste plaatsnummer (${D.fg.loc.join(',')})`}.` : 'Alleen enkele bindingen: uitgang <b>-aan</b>.');
  if(D.voor.length) stuk.push(`Voorvoegsels${D.voor.length>1?' in alfabetische volgorde':''}: ${D.voor.map(v=>`<b>${v.loc.join(',')}-${v.naam}</b>`).join(', ')}.`);
  return stuk.join(' ')+` Dus: <b>${h(naam)}</b>.`;
}
function kwBank(niveau,m){
  const bank=[['Stam',KW_STAM.slice(1)],['Uitgang',['aan','an','een','yn']],['Plaats',[...Array.from({length:Math.max(m.n,4)},(_,i)=>String(i+1)),',','-']]];
  if(niveau!=='kwlin') bank.push(['Voorvoegsel',['methyl','ethyl','di','tri','tetra']]);
  if(niveau!=='kwlin'&&niveau!=='kwvert') bank.push(['Halogeen',KW_HALO.slice()]);
  if(niveau==='kwkar'||niveau==='kwmix'||KW_GROEP[niveau]) bank.push(['Achtervoegsel',['ol','al','on','zuur','amine']]);
  return bank;
}
function kwTip(naam,s){
  const t=s.tips||[], x=t.find(([n])=>n===naam);
  if(x) return x[1];
  if(/aan(ol|al|on)$/.test(naam) && s.goed.some(g=>g===naam.replace(/aan(ol|al|on)$/,'an$1'))) return 'Bijna! Zonder plaatsnummer schrijf je één a: methanol, ethanal, propanon.';
  if(/an(ol|al|on)$/.test(naam) && s.goed.some(g=>g===naam.replace(/an(ol|al|on)$/,'aan$1'))) return 'Bijna! Kijk nog eens naar de spelling van -aan.';
  const stam=KW_STAM.slice(1).find(st=>naam.includes(st+'a')||naam.includes(st+'-')||naam.endsWith(st+'een')||naam.endsWith(st+'yn'));
  if(stam && !s.goed[0].includes(stam+(s.goed[0].includes(stam+'-')?'-':''))) return 'Tel de C-atomen in de langste keten nog eens. Tel ook door een tak heen als de keten daar langer wordt.';
  return 'Nog niet goed. Werk in stappen: langste keten (stam), uitgang, plaatsnummers zo laag mogelijk, voorvoegsels alfabetisch.';
}
function kwMaakOpgave(niveau){
  const m = niveau==='kwlin'?kwMaakLin() : niveau==='kwvert'?kwMaakVert() : niveau==='kwhalo'?kwMaakHalo() : niveau==='kwkar'?kwMaakKar(false) : KW_GROEP[niveau]?kwMaakKar(false,KW_GROEP[niveau],0.25) : kwMaakMix();
  if(!m) return null;
  const goed=kwNamen(m), naam=goed[0], fout=kwFouteNamen(m,goed), uitleg=kwUitleg(m,naam);
  const r=Math.random(), vorm = r<0.4 ? 'bouw' : r<0.7 ? 'naam' : 'struct';
  const key=kwNaamVol(m)+vorm;
  if(vorm==='bouw'){
    const D=kwDelen(m,1-kwKiesRichting(m)), andersom=kwSchrijf(D);
    return {soort:'kw', key, steps:[{t:'naam', ask:'Wat is de systematische naam van deze stof?', big:kwBox(m), goed, bank:kwBank(niveau,m), tok:[],
      tips:andersom!==naam?[[andersom,'Nummer de keten vanaf de andere kant: de plaatsnummers moeten zo laag mogelijk zijn.']]:[], uitleg}]};
  }
  if(vorm==='naam'){
    const opties=shuffle(fout).slice(0,3); if(opties.length<3) return null;
    const lbl={}; [naam,...opties].forEach(x=>lbl[x]=`<span class="bbnm">${h(x)}</span>`);
    return {soort:'kw', key, steps:[bbMC('Wat is de systematische naam van deze stof?',kwBox(m),naam,opties,uitleg,lbl)]};
  }
  // naam → structuurformule: kies de goede tekening
  const R=kwRuimte(m), vol=kwNaamVol(m);
  let andere=Object.keys(R).filter(x=>x!==vol).map(x=>R[x]);
  [m.n-1,m.n+1].forEach(k=>{ if(k>=2&&k<=10){ const x=kwKlonen(m); x.n=k; if(k<m.n && (x.subs.some(s=>s.p>k) || (x.fg&&x.fg.p.some(p=>p>k)) || (x.bond&&x.bond.p>=k))) return; if(kwGeldig(x)&&kwNaamVol(x)!==vol) andere.push(x); } });
  if(m.bond){ const x=kwKlonen(m); x.bond.t=m.bond.t==='een'?'yn':'een'; if(kwGeldig(x)) andere.push(x); }
  if(m.fg){ const x=kwKlonen(m); x.fg.t={ol:'amine',amine:'ol',zuur:'al',al:'zuur',on:'ol'}[m.fg.t]; if(x.fg.t==='ol'&&m.fg.t==='on'){} if(kwGeldig(x)) andere.push(x); }
  const gezien=new Set([vol]); andere=shuffle(andere).filter(x=>{ const k=kwNaamVol(x); if(gezien.has(k)) return false; gezien.add(k); return true; }).slice(0,3);
  if(andere.length<3) return null;
  const lbl={}, sleutels=['A','B','C','D'], alle=shuffle([m,...andere]);
  let goedeSleutel='';
  alle.forEach((x,i)=>{ const v=Math.random()<0.5?kwSpiegel(x):x; lbl[sleutels[i]]=`<span class="kwopt">${kwTeken(v)}</span>`; if(x===m) goedeSleutel=sleutels[i]; });
  const st=bbMC('Welke structuurformule hoort bij deze naam?',`<p class="bbvraagnaam">${h(naam)}</p>`,goedeSleutel,sleutels.filter(k=>k!==goedeSleutel),uitleg,lbl);
  st.opts=sleutels.slice();   // vaste volgorde A-D (de tekeningen zijn al gehusseld)
  return {soort:'kw', key, steps:[st]};
}
bbRegistreer({
  kwlin:{maak:()=>kwMaakOpgave('kwlin'), ronde:10, tegel:'C4H10'},
  kwvert:{maak:()=>kwMaakOpgave('kwvert'), ronde:10, tegel:'CH3'},
  kwhalo:{maak:()=>kwMaakOpgave('kwhalo'), ronde:10, tegel:'Cl'},
  kwol:{maak:()=>kwMaakOpgave('kwol'), ronde:10, tegel:'OH'},
  kwamine:{maak:()=>kwMaakOpgave('kwamine'), ronde:10, tegel:'NH2'},
  kwzuur:{maak:()=>kwMaakOpgave('kwzuur'), ronde:10, tegel:'COOH'},
  kwalon:{maak:()=>kwMaakOpgave('kwalon'), ronde:10, tegel:'C=O'},
  kwkar:{maak:()=>kwMaakOpgave('kwkar'), ronde:10, tegel:'R–X'},
  kwmix:{maak:()=>kwMaakOpgave('kwmix'), ronde:10, tegel:'?'}
});
R3X.help.kws4=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  ${stepsHTML([['Langste keten','Tel de C-atomen in de langste keten: <b>meth eth prop but pent hex hept oct non dec</b> (1 t/m 10). Zijn er twee even lang, kies dan de keten met de meeste takken.'],
    ['Uitgang','Alleen enkele bindingen: <b>-aan</b>. Een dubbele binding: <b>-een</b>. Een drievoudige binding: <b>-yn</b>.'],
    ['Achtervoegsel','Een karakteristieke groep: <b>-zuur</b> (COOH), <b>-al</b> (CHO), <b>-on</b> (C=O in de keten), <b>-ol</b> (OH), <b>-amine</b> (NH₂). Halogenen (fluor, chloor, broom, jood) zijn altijd een voorvoegsel.'],
    ['Plaatsnummers','Zo laag mogelijk: eerst voor het achtervoegsel, dan voor de dubbele of drievoudige binding, dan voor de voorvoegsels.'],
    ['Voorvoegsels','Takken (methyl, ethyl) en halogenen in alfabetische volgorde. Meer van hetzelfde: di, tri, tetra (die tellen niet mee voor het alfabet).']])}
  <p class="help">Voorbeelden: <b>but-1-een</b>, <b>2-methylpropaan</b>, <b>propaan-2-ol</b>, <b>2-chloor-3-methylbutaan</b>, <b>ethaanzuur</b>. Zonder plaatsnummer schrijf je één a vóór een klinker: methanol, ethanal, propanon. Zie BINAS tabel 66D.</p></div>`;
/* =========================================================
   ENERGIE EN REACTIESNELHEID (4 vwo, H5, periode 3)
   =========================================================
   - ener4: energiediagrammen lezen (exo/endo, activeringsenergie, reactiewarmte, katalysator) en reactiewarmte
     uitrekenen met vormingswarmtes (BINAS tabel 57A/57B, 6e druk, in 10^5 J mol^-1; elementen: 0).
     ΔE = (som vormingswarmtes reactieproducten) − (som vormingswarmtes beginstoffen), met de coëfficiënten.
   - snel4: de vijf factoren (soort stof, temperatuur, concentratie, verdelingsgraad, katalysator), het botsende-
     deeltjesmodel, concentratie-tijdgrafieken lezen en zelf maken (lab), koppeling met het energiediagram.
   De grafieken zijn modellen (c = c0·e^(−kt)): de vorm klopt, de getallen zijn niet gemeten. */

/* ---------- Vormingswarmtes uit BINAS 57A/57B (10^5 J/mol) ---------- */
const EN_VW = {'CO2(g)':-3.935,'CO(g)':-1.105,'H2O(l)':-2.86,'H2O(g)':-2.42,'CH4(g)':-0.75,'C2H6(g)':-0.84,'C3H8(g)':-1.04,'C2H4(g)':0.52,
  'C2H6O(l)':-2.78,'CH4O(l)':-2.39,'NH3(g)':-0.459,'HCl(g)':-0.923,'NO(g)':0.913,'NO2(g)':0.332,'N2O4(g)':0.111,'SO2(g)':-2.97,'SO3(g)':-3.96,
  'CaCO3(s)':-12.08,'CaO(s)':-6.35,'Ca(OH)2(s)':-9.85,'MgCO3(s)':-10.96,'MgO(s)':-6.02,'NH4Cl(s)':-3.14,'CuO(s)':-1.57,'Fe2O3(s)':-8.24,
  'Al2O3(s)':-16.76,'H2O2(l)':-1.88,'ZnO(s)':-3.51};
const EN_NAAM = {'C2H6O(l)':'ethanol','CH4O(l)':'methanol','C2H4(g)':'etheen','C3H8(g)':'propaan','CH4(g)':'methaan','C2H6(g)':'ethaan'};
// Reacties: [beginstoffen, producten, omschrijving, per mol ...]. Elke 'per'-stof heeft coëfficiënt 1.
const EN_REACTIES = [
  {r:[[1,'C(s)'],[1,'O2(g)']], p:[[1,'CO2(g)']], zin:'De verbranding van koolstof', per:'koolstof', niv:1},
  {r:[[1,'CH4(g)'],[2,'O2(g)']], p:[[1,'CO2(g)'],[2,'H2O(l)']], zin:'De volledige verbranding van methaan', per:'methaan', niv:1},
  {r:[[1,'CuO(s)'],[1,'H2(g)']], p:[[1,'Cu(s)'],[1,'H2O(l)']], zin:'Koper(II)oxide reageert met waterstof', per:'koper(II)oxide', niv:1},
  {r:[[1,'CaCO3(s)']], p:[[1,'CaO(s)'],[1,'CO2(g)']], zin:'De ontleding van kalksteen (calciumcarbonaat)', per:'calciumcarbonaat', niv:1},
  {r:[[1,'MgCO3(s)']], p:[[1,'MgO(s)'],[1,'CO2(g)']], zin:'De ontleding van magnesiumcarbonaat', per:'magnesiumcarbonaat', niv:1},
  {r:[[1,'NH4Cl(s)']], p:[[1,'NH3(g)'],[1,'HCl(g)']], zin:'De ontleding van salmiak (ammoniumchloride)', per:'ammoniumchloride', niv:1},
  {r:[[1,'Ca(OH)2(s)']], p:[[1,'CaO(s)'],[1,'H2O(g)']], zin:'De ontleding van gebluste kalk (calciumhydroxide)', per:'calciumhydroxide', niv:1},
  {r:[[1,'C3H8(g)'],[5,'O2(g)']], p:[[3,'CO2(g)'],[4,'H2O(l)']], zin:'De volledige verbranding van propaan', per:'propaan', niv:2},
  {r:[[1,'C2H4(g)'],[3,'O2(g)']], p:[[2,'CO2(g)'],[2,'H2O(l)']], zin:'De volledige verbranding van etheen', per:'etheen', niv:2},
  {r:[[1,'C2H6O(l)'],[3,'O2(g)']], p:[[2,'CO2(g)'],[3,'H2O(l)']], zin:'De volledige verbranding van ethanol', per:'ethanol', niv:2},
  {r:[[1,'CH4(g)'],[2,'O2(g)']], p:[[1,'CO2(g)'],[2,'H2O(g)']], zin:'De volledige verbranding van methaan, waarbij het water als gas vrijkomt', per:'methaan', niv:2},
  {r:[[1,'N2(g)'],[3,'H2(g)']], p:[[2,'NH3(g)']], zin:'De bereiding van ammoniak', per:'stikstof', niv:2},
  {r:[[1,'N2(g)'],[1,'O2(g)']], p:[[2,'NO(g)']], zin:'Stikstof en zuurstof reageren in een automotor tot stikstofmono-oxide', per:'stikstof', niv:2},
  {r:[[1,'H2(g)'],[1,'Cl2(g)']], p:[[2,'HCl(g)']], zin:'Waterstof reageert met chloor', per:'waterstof', niv:2},
  {r:[[2,'SO2(g)'],[1,'O2(g)']], p:[[2,'SO3(g)']], zin:'Zwaveldioxide reageert met zuurstof tot zwaveltrioxide', per:'zuurstof', niv:2},
  {r:[[1,'Fe2O3(s)'],[3,'CO(g)']], p:[[2,'Fe(s)'],[3,'CO2(g)']], zin:'In de hoogoven reageert ijzer(III)oxide met koolstofmono-oxide', per:'ijzer(III)oxide', niv:2},
  {r:[[1,'Fe2O3(s)'],[2,'Al(s)']], p:[[1,'Al2O3(s)'],[2,'Fe(s)']], zin:'De thermietreactie: aluminium met ijzer(III)oxide', per:'ijzer(III)oxide', niv:2},
  {r:[[1,'N2O4(g)']], p:[[2,'NO2(g)']], zin:'Distikstoftetraoxide valt uiteen in stikstofdioxide', per:'distikstoftetraoxide', niv:2},
];
function enDE(R){ const som=k=>k.reduce((a,[c,f])=>a+c*(EN_VW[f]||0),0); return Math.round((som(R.p)-som(R.r))*1000)/1000; }
function enVerg(R){ return bbVerg(R.r,R.p); }
function enIsElement(f){ return !(f in EN_VW); }
function enV(x){ return (x>0?'+':'')+bbSlim(x); }

/* ---------- Energiediagram tekenen ---------- */
// o: {beg, prod, top, kat (lager topje, gestippeld), schaal (getallen langs de as), pijlen:[['a','Ea'],['b','dE'],['c','terug']], klein}
function enDiag(o){
  const W=o.klein?230:300, H=o.klein?150:210, x0=o.schaal?44:26, y0=H-22, top=Math.max(o.top, o.beg, o.prod)+1, bodem=Math.min(o.beg,o.prod)-1;
  const Y=e=>y0-(e-bodem)/(top-bodem)*(y0-26);
  const span=W-x0-14, xb1=x0+8, xb2=x0+8+span*0.24, xp1=W-14-span*0.24, xp2=W-14, xm=(xb2+xp1)/2, d=(xm-xb2)*0.55;
  const bult=(t,stip)=>`<path d="M${xb2} ${Y(o.beg)} C ${xb2+d} ${Y(o.beg)}, ${xm-d} ${Y(t)}, ${xm} ${Y(t)} C ${xm+d} ${Y(t)}, ${xp1-d} ${Y(o.prod)}, ${xp1} ${Y(o.prod)}" fill="none" stroke="currentColor" stroke-width="2"${stip?' stroke-dasharray="5 4"':''}/>`;
  let s=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="8" stroke="currentColor" stroke-width="1.6" marker-end="url(#enpijl)"/><text x="${x0+8}" y="14" font-size="13" font-style="italic">E</text>`;
  if(o.schaal){ for(let e=Math.ceil(bodem);e<=Math.floor(top);e++){ s+=`<line x1="${x0-4}" y1="${Y(e)}" x2="${x0}" y2="${Y(e)}" stroke="currentColor"/><text x="${x0-7}" y="${Y(e)+4}" text-anchor="end" font-size="10">${e}</text>`; }
    s+=`<text x="4" y="${y0+16}" font-size="9.5">(10⁵ J/mol)</text>`; }
  s+=`<line x1="${xb1}" y1="${Y(o.beg)}" x2="${xb2}" y2="${Y(o.beg)}" stroke="currentColor" stroke-width="3"/><line x1="${xp1}" y1="${Y(o.prod)}" x2="${xp2}" y2="${Y(o.prod)}" stroke="currentColor" stroke-width="3"/>`;
  if(!o.klein){ s+=`<text x="${(xb1+xb2)/2}" y="${Y(o.beg)+16}" text-anchor="middle" font-size="11">beginstoffen</text><text x="${(xp1+xp2)/2}" y="${Y(o.prod)+16}" text-anchor="middle" font-size="11">producten</text>`; }
  s+=bult(o.top,false);
  if(o.kat!=null){ s+=bult(o.kat,true); s+=`<text x="${xm}" y="${Y(o.top)-6}" text-anchor="middle" font-size="12" font-weight="700">1</text><text x="${xm}" y="${Y(o.kat)+16}" text-anchor="middle" font-size="12" font-weight="700">2</text>`; }
  const pijl=(x,e1,e2,lab)=>{ if(Math.abs(Y(e1)-Y(e2))<6) return ''; return `<line x1="${x}" y1="${Y(e1)}" x2="${x}" y2="${Y(e2)}" stroke="var(--green)" stroke-width="2" marker-end="url(#enpijlb)"/><text x="${x+5}" y="${(Y(e1)+Y(e2))/2+4}" font-size="13" font-weight="700" fill="var(--green)">${lab}</text>`; };
  (o.pijlen||[]).forEach(([lab,wat])=>{ s+= wat==='Ea'?pijl(xm-12,o.beg,o.top,lab) : wat==='dE'?pijl(xp1-8,o.beg,o.prod,lab) : pijl(xm+16,o.prod,o.top,lab); });
  // stippellijntje op hoogte van de beginstoffen als hulp bij ΔE
  if((o.pijlen||[]).some(p=>p[1]==='dE')) s+=`<line x1="${xb2}" y1="${Y(o.beg)}" x2="${xp1}" y2="${Y(o.beg)}" stroke="currentColor" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/>`;
  return `<svg class="ensvg" viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%;height:auto" role="img" aria-label="Energiediagram"><defs><marker id="enpijl" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor"/></marker><marker id="enpijlb" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--green)"/></marker></defs><g fill="currentColor">${s}</g></svg>`;
}
function enBox(o){ return `<div class="bbfig">${enDiag(o)}</div>`; }

/* ---------- ener4: opgaven ---------- */
function enMaakDiagLees(){
  const r=Math.random(), exo=Math.random()<0.6;
  const beg=exo?kwRnd(3,6):kwRnd(1,3), prod=exo?beg-kwRnd(2,4):beg+kwRnd(1,3), top=Math.max(beg,prod)+kwRnd(1,3);
  const Ea=top-beg, dE=prod-beg;
  if(r<0.25) return {soort:'en',key:'exo'+beg+prod+top, steps:[bbMC('Is deze reactie exotherm of endotherm?',enBox({beg,prod,top}),exo?'exotherm':'endotherm',[exo?'endotherm':'exotherm'],
    exo?'De reactieproducten liggen <b>lager</b> dan de beginstoffen: er komt energie vrij. De reactie is <b>exotherm</b> (ΔE is negatief).':'De reactieproducten liggen <b>hoger</b> dan de beginstoffen: er is energie nodig. De reactie is <b>endotherm</b> (ΔE is positief).')]};
  if(r<0.55){ const vraag=pick(['Ea','dE','c']), goed={Ea:'a',dE:'b',c:'c'}[vraag];
    const ask={Ea:'Welke pijl geeft de activeringsenergie aan?',dE:'Welke pijl geeft de reactiewarmte (ΔE) aan?',c:'Welke pijl geeft de activeringsenergie van de teruggaande reactie aan?'}[vraag];
    const u='Pijl <b>a</b> loopt van de beginstoffen naar de top: de <b>activeringsenergie</b>. Pijl <b>b</b> loopt van de beginstoffen naar de producten: de <b>reactiewarmte ΔE</b>. Pijl <b>c</b> loopt van de producten naar de top: de activeringsenergie van de teruggaande reactie.';
    return {soort:'en',key:'pijl'+vraag+beg+prod, steps:[bbMC(ask,enBox({beg,prod,top,pijlen:[['a','Ea'],['b','dE'],['c','terug']]}),goed,['a','b','c'].filter(x=>x!==goed),u,{a:'Pijl a',b:'Pijl b',c:'Pijl c'})]};
  }
  // aflezen met getallen
  return {soort:'en',key:'lees'+beg+prod+top, steps:[bbStap('getal',{ask:'Lees af: hoe groot zijn de activeringsenergie en de reactiewarmte?', big:enBox({beg,prod,top,schaal:true}), dec:0,
    fields:[['Activeringsenergie',Ea,0.01,'·10⁵ J/mol','De activeringsenergie is het verschil tussen de beginstoffen en de top. Die is altijd positief.'],['Reactiewarmte ΔE',dE,0.01,'·10⁵ J/mol','ΔE = E(producten) − E(beginstoffen). Liggen de producten lager, dan is ΔE negatief.']],
    tip:'Gebruik een min-teken als ΔE negatief is.',
    uitleg:`Activeringsenergie: van de beginstoffen (${beg}) naar de top (${top}): <b>${Ea}·10⁵ J/mol</b>. Reactiewarmte: ΔE = E(producten) − E(beginstoffen) = ${prod} − ${beg} = <b>${bbGetal(dE,0)}·10⁵ J/mol</b>: ${dE<0?'exotherm':'endotherm'}.`})]};
}
function enMaakKat(){
  const exo=Math.random()<0.6, beg=exo?5:2, prod=exo?2:4, top=Math.max(beg,prod)+3, kat=Math.max(beg,prod)+1;
  const r=Math.random();
  if(r<0.4) return {soort:'en',key:'kat1'+exo, steps:[bbMC('Eén lijn hoort bij de reactie zonder katalysator, de andere bij de reactie mét katalysator. Welke lijn hoort bij de reactie met katalysator?',enBox({beg,prod,top,kat}),'2',['1'],
    'Een katalysator zorgt voor een andere reactieweg met een <b>lagere activeringsenergie</b>: de top ligt lager. Dat is lijn 2. De beginstoffen, de producten en ΔE blijven hetzelfde.',{1:'Lijn 1',2:'Lijn 2'})]};
  const kennis=pick([
    ['Wat verandert er in het energiediagram door een katalysator?','De activeringsenergie wordt lager',['De reactiewarmte wordt kleiner','De beginstoffen komen hoger te liggen','De producten komen lager te liggen'],'Een katalysator verlaagt alleen de <b>activeringsenergie</b> (de top). De beginstoffen, de producten en dus ΔE veranderen niet.'],
    ['Wat verandert er in het energiediagram als je de temperatuur verhoogt?','Niets: het diagram blijft hetzelfde',['De activeringsenergie wordt lager','De reactiewarmte wordt groter','De top komt hoger te liggen'],'Het energiediagram verandert niet. Bij een hogere temperatuur hebben <b>meer deeltjes genoeg energie</b> om over de top (de activeringsenergie) te komen, en ze botsen vaker.'],
    ['Waarom gaat een reactie sneller met een katalysator?','Meer botsingen zijn effectief, omdat de activeringsenergie lager is',['De deeltjes bewegen sneller','Er zijn meer deeltjes per liter','De reactie levert meer energie op'],'Door de <b>lagere activeringsenergie</b> hebben meer botsende deeltjes genoeg energie om te reageren: meer botsingen zijn effectief.'],
    ['Wordt een katalysator verbruikt bij de reactie?','Nee, na afloop is hij er nog net zoveel',['Ja, hij reageert mee en is daarna op','Ja, maar alleen bij exotherme reacties','Nee, hij doet niet mee aan de reactie'],'Een katalysator doet wel mee aan de reactie (andere reactieweg), maar wordt <b>teruggevormd</b>. Na afloop is er nog evenveel.'],
    ['Een reactie heeft een hoge activeringsenergie. Wat betekent dat voor de reactiesnelheid bij kamertemperatuur?','De reactie verloopt langzaam',['De reactie verloopt snel','De reactie is endotherm','De reactie levert veel energie op'],'Bij een hoge activeringsenergie hebben maar weinig deeltjes genoeg energie: weinig effectieve botsingen, dus een <b>lage reactiesnelheid</b>. Dat zegt niets over exo of endo.']]);
  return {soort:'en',key:kennis[0], steps:[bbMC(kennis[0],enBox({beg,prod,top,kat:r<0.7?kat:null}),kennis[1],kennis[2],kennis[3])]};
}
function enMaakKiesDiag(){
  const exo=Math.random()<0.5, dE=exo?-kwRnd(2,4):kwRnd(1,3), Ea=Math.max(0,dE)+kwRnd(1,3);
  const maak=(d,a)=>{ const beg=d<0?6:2, prod=beg+d; return enDiag({beg,prod,top:beg+a,klein:true,schaal:true}); };
  const geldig=([d,a])=>a>Math.max(0,d), goed=[dE,Ea];
  const fout=[[-dE,Math.max(Ea,-dE+1)],[dE,Ea+1],[dE,Ea-1],[dE,Ea+2],[-dE,Math.max(Ea,-dE+1)+1]].filter(geldig);
  // let op: alle vier verschillend
  const opties=[goed,...fout].filter((x,i,a)=>a.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===i).slice(0,4);
  if(opties.length<4) return null;
  const sl=['A','B','C','D'], meng=shuffle(opties), lbl={}; let g='';
  meng.forEach((x,i)=>{ lbl[sl[i]]=`<span class="enopt"><b>${sl[i]}</b>${maak(x[0],x[1])}</span>`; if(x===goed) g=sl[i]; });
  const st=bbMC(`Welk energiediagram hoort bij een reactie met ΔE = ${bbGetal(dE,0)}·10⁵ J/mol en een activeringsenergie van ${Ea}·10⁵ J/mol?`,'',g,sl.filter(x=>x!==g),
    `ΔE = ${bbGetal(dE,0)}·10⁵ J/mol: de producten liggen ${Math.abs(dE)} ${dE<0?'lager':'hoger'} dan de beginstoffen (${dE<0?'exotherm':'endotherm'}). De top ligt ${Ea} boven de <b>beginstoffen</b>.`,lbl);
  st.opts=sl.slice(); return {soort:'en',key:'kies'+dE+Ea,steps:[st]};
}
function enMaakWarmte(niv){
  const R=pick(EN_REACTIES.filter(x=>x.niv===niv));
  const dE=enDE(R), stoffen=[...R.r,...R.p].map(x=>x[1]).filter(f=>!enIsElement(f)), elementen=[...R.r,...R.p].map(x=>x[1]).filter(enIsElement);
  const big=`<p class="zsit">${h(R.zin)}:</p><div class="zline r3eq">${enVerg(R)}</div>`;
  const som=k=>k.map(([c,f])=>enIsElement(f)?null:`${c>1?c+' × ':''}(${enV(EN_VW[f])})`).filter(Boolean).join(' + ')||'0';
  const uitleg=`ΔE = (som producten) − (som beginstoffen) = [${som(R.p)}] − [${som(R.r)}] = <b>${enV(dE)}·10⁵ J</b> per mol ${h(R.per)}.${elementen.length?` ${[...new Set(elementen)].map(fmt).join(', ')}: element${elementen.length>1?'en':''}, vormingswarmte 0.`:''}`;
  const steps=[];
  if(niv===1) steps.push(bbStap('getal',{ask:'Zoek de vormingswarmtes op in BINAS (tabel 57).', big, dec:3,
    fields:stoffen.filter((f,i,a)=>a.indexOf(f)===i).map(f=>[`${fmt(f)}${EN_NAAM[f]?` <span class="muted">(${EN_NAAM[f]})</span>`:''}`,EN_VW[f],0.0005,'·10⁵ J/mol','Kijk goed naar de toestand: H₂O(l) en H₂O(g) hebben een andere vormingswarmte.']),
    tip:'Elementen (zoals O₂, H₂, C en Fe) hebben vormingswarmte 0: die hoef je niet op te zoeken.',
    uitleg:stoffen.filter((f,i,a)=>a.indexOf(f)===i).map(f=>`${fmt(f)}: ${enV(EN_VW[f])}·10⁵ J/mol`).join('<br>')}));
  steps.push(bbStap('getal',{ask:`Bereken de reactiewarmte ΔE per mol ${R.per}.`, big:niv===1?`<div class="zline r3eq">${enVerg(R)}</div>`:big+`<p class="help">Zoek de vormingswarmtes op in BINAS tabel 57.</p>`, dec:2,
    fields:[['ΔE',dE,0.02,'·10⁵ J/mol','ΔE = (som vormingswarmtes producten) − (som vormingswarmtes beginstoffen). Vergeet de coëfficiënten niet.']], uitleg}));
  steps.push(bbMC('Is deze reactie exotherm of endotherm?','',dE<0?'exotherm':'endotherm',[dE<0?'endotherm':'exotherm'],dE<0?'ΔE is negatief: er komt energie vrij, dus <b>exotherm</b>.':'ΔE is positief: er is energie nodig, dus <b>endotherm</b>.'));
  if(niv===2){ const beg=dE<0?6:2, prod=beg+(dE<0?-3:2), sl={A:enDiag({beg,prod,top:beg+2,klein:true}),B:enDiag({beg:prod,prod:beg,top:Math.max(beg,prod)+2,klein:true})};
    steps.pop(); steps.push(bbMC('Welk energiediagram hoort bij deze reactie?','', 'A',['B'],dE<0?'ΔE is negatief (exotherm): de producten liggen <b>lager</b> dan de beginstoffen.':'ΔE is positief (endotherm): de producten liggen <b>hoger</b> dan de beginstoffen.',{A:`<span class="enopt">${sl.A}</span>`,B:`<span class="enopt">${sl.B}</span>`})); }
  return {soort:'en', key:R.zin+niv, steps};
}

/* ---------- Reactiesnelheid: grafieken ---------- */
// curves: [{c0,k,stijl:'ref'|'jij'|'A'..,label}], tijd 0..T
function snGrafiek(curves,o={}){
  const W=300,H=200,x0=40,y0=H-30,x1=W-12,y1=12, T=o.T||100, cmax=o.cmax||1.6;
  const X=t=>x0+t/T*(x1-x0), Y=c=>y0-c/cmax*(y0-y1);
  let s=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="currentColor" stroke-width="1.5"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="currentColor" stroke-width="1.5"/>`;
  s+=`<text x="${(x0+x1)/2}" y="${H-6}" text-anchor="middle" font-size="12">tijd (s) →</text><text x="12" y="${(y0+y1)/2}" font-size="12" transform="rotate(-90 12 ${(y0+y1)/2})" text-anchor="middle">${o.ylab||'concentratie (mol/L) →'}</text>`;
  const kleur={ref:'currentColor',jij:'var(--green)',A:'#2563eb',B:'#c2410c',C:'#15803d',doel:'#7c3aed'};
  curves.forEach(cv=>{ let d=''; for(let i=0;i<=60;i++){ const t=i/60*T, c=cv.c0*Math.exp(-cv.k*t); d+=(i?'L':'M')+X(t).toFixed(1)+' '+Y(c).toFixed(1); }
    const dash=cv.stijl==='ref'?' stroke-dasharray="4 4" opacity=".55"':cv.stijl==='doel'?' stroke-dasharray="7 4"':'';
    s+=`<path d="${d}" fill="none" stroke="${kleur[cv.stijl]||kleur.A}" stroke-width="${cv.stijl==='ref'?2:2.6}"${dash}/>`;
    if(cv.label){ const tl=cv.lt||(cv.k>0.05?8:30), c=cv.c0*Math.exp(-cv.k*tl); s+=`<text x="${X(tl)+6}" y="${Y(c)-6}" font-size="13" font-weight="700" fill="${kleur[cv.stijl]||kleur.A}">${cv.label}</text>`; } });
  (o.punten||[]).forEach(([lab,t,cv])=>{ const c=cv.c0*Math.exp(-cv.k*t); s+=`<circle cx="${X(t)}" cy="${Y(c)}" r="4.5" fill="currentColor"/><text x="${X(t)+7}" y="${Y(c)-7}" font-size="13" font-weight="700">${lab}</text>`; });
  return `<svg class="snsvg" viewBox="0 0 ${W} ${H}" width="${W}" style="max-width:100%;height:auto" role="img" aria-label="Concentratie-tijdgrafiek"><g fill="currentColor">${s}</g></svg>`;
}
const SN_PROEVEN = {
  h2o2:{zin:'Waterstofperoxide-oplossing ontleedt met bruinsteen (MnO₂) als katalysator: 2 H₂O₂ → 2 H₂O + O₂. Je meet de concentratie H₂O₂.', ylab:'[H₂O₂] (mol/L) →',
    factoren:{temp:['lager','normaal','hoger'], conc:['lager','normaal','hoger'], verd:['grover','normaal','fijner'], kat:['zonder','met']}, basis:{temp:'normaal',conc:'normaal',verd:'normaal',kat:'met'}},
  metaal:{zin:'Een metaal reageert met zoutzuur (het metaal is in overmaat). Je meet de concentratie H₃O⁺.', ylab:'[H₃O⁺] (mol/L) →',
    factoren:{soort:['ijzer','zink','magnesium'], temp:['lager','normaal','hoger'], conc:['lager','normaal','hoger'], verd:['grover','normaal','fijner']}, basis:{soort:'zink',temp:'normaal',conc:'normaal',verd:'normaal'}}
};
const SN_LABEL={soort:'Soort metaal',temp:'Temperatuur',conc:'Beginconcentratie',verd:'Verdelingsgraad',kat:'Katalysator'};
const SN_UITLEG={verd:{grover:'grove brokken',normaal:'korrels',fijner:'poeder'}};
function snCurve(proef,inst){
  const f={lager:0.5,normaal:1,hoger:2.2, grover:0.45,fijner:2.4, zonder:0.04,met:1, ijzer:0.35,zink:1,magnesium:3};
  let k=0.045; for(const [fac,v] of Object.entries(inst)) if(fac!=='conc') k*=f[v];
  const c0={lager:0.5,normaal:1,hoger:1.5}[inst.conc];
  return {c0,k};
}
const SN_OPDR = [
  ['h2o2',{temp:'hoger'},'Proef 2: dezelfde proef, maar bij een hogere temperatuur.','Bij een hogere temperatuur bewegen de deeltjes sneller: ze botsen vaker en harder. Meer botsingen zijn effectief, de lijn daalt sneller. De beginconcentratie blijft gelijk.'],
  ['h2o2',{conc:'hoger'},'Proef 2: dezelfde proef, maar met een geconcentreerdere waterstofperoxide-oplossing.','Een hogere beginconcentratie: de lijn begint hoger. Er zijn meer deeltjes per liter, dus meer botsingen per seconde: in het begin daalt de lijn steiler.'],
  ['h2o2',{verd:'fijner'},'Proef 2: dezelfde proef, maar met bruinsteen als fijn poeder.','Fijner verdeeld bruinsteen heeft een groter oppervlak: er zijn meer plekken waar deeltjes kunnen botsen. De lijn daalt sneller.'],
  ['h2o2',{kat:'zonder'},'Proef 2: dezelfde proef, maar zonder bruinsteen.','Zonder katalysator is de activeringsenergie veel hoger: bijna geen botsing is effectief. De concentratie daalt heel langzaam.'],
  ['h2o2',{temp:'lager',conc:'lager'},'Proef 2: bij een lagere temperatuur en met een verdunde oplossing.','De lijn begint lager (lagere beginconcentratie) en daalt langzamer (lagere temperatuur: deeltjes bewegen langzamer, minder en minder harde botsingen).'],
  ['h2o2',{verd:'grover',temp:'hoger'},'Proef 2: met bruinsteen in grove brokken, maar bij een hogere temperatuur.','Twee factoren tegelijk: grove brokken (kleiner oppervlak, langzamer) en een hogere temperatuur (sneller).'],
  ['metaal',{soort:'magnesium'},'Proef 2: dezelfde proef, maar met magnesium in plaats van zink.','Soort stof: magnesium is een onedeler metaal dan zink en reageert sneller met zoutzuur. De lijn daalt sneller.'],
  ['metaal',{soort:'ijzer'},'Proef 2: dezelfde proef, maar met ijzer in plaats van zink.','Soort stof: ijzer is edeler dan zink en reageert langzamer met zoutzuur.'],
  ['metaal',{verd:'fijner'},'Proef 2: dezelfde proef, maar met zinkpoeder in plaats van korrels.','Zinkpoeder heeft een groter oppervlak (grotere verdelingsgraad): meer botsingen per seconde, de lijn daalt sneller.'],
  ['metaal',{conc:'lager'},'Proef 2: dezelfde proef, maar met verdund zoutzuur.','Een lagere beginconcentratie: de lijn begint lager en er zijn minder botsingen per seconde.'],
  ['metaal',{soort:'magnesium',temp:'lager'},'Proef 2: met magnesium in plaats van zink, en bij een lagere temperatuur.','Twee factoren: magnesium reageert sneller (soort stof), maar de lagere temperatuur maakt de reactie langzamer.'],
];
function snMaakLab(){
  const [pid,wijz,zin,u]=pick(SN_OPDR), P=SN_PROEVEN[pid], doel=Object.assign({},P.basis,wijz);
  return {soort:'sn', key:'lab'+zin, steps:[{t:'lab', ask:'Maak de grafiek van proef 2. Zet de schakelaars goed: de lijn verandert mee.', big:`<p class="zsit">${P.zin}</p><p class="zsit"><b>Proef 1</b> is de gestippelde lijn. <b>${h(zin)}</b></p>`, pid, inst:Object.assign({},P.basis), doel, uitleg:u}]};
}
function vSnLab(q,s){
  const P=SN_PROEVEN[s.pid], fb=s.fase==='fb', ref=snCurve(s.pid,P.basis), jij=snCurve(s.pid,s.inst);
  const curves=[{...ref,stijl:'ref',label:'1'},{...jij,stijl:'jij',label:'2',lt:20}];
  if(fb && !s.ok) curves.push({...snCurve(s.pid,s.doel),stijl:'doel',label:'goed',lt:45});
  const knoppen=Object.entries(P.factoren).map(([fac,waarden])=>`<div class="snrij"><span class="snlab">${SN_LABEL[fac]}</span><div class="snseg" role="group" aria-label="${SN_LABEL[fac]}">${waarden.map(v=>`<button class="snknop${s.inst[fac]===v?' on':''}" data-act="snZet" data-arg="${fac}|${v}" aria-pressed="${s.inst[fac]===v}" ${fb?'disabled':''}>${h((SN_UITLEG[fac]&&pid_verd(s.pid,fac))?SN_UITLEG[fac][v]:v)}</button>`).join('')}</div></div>`).join('');
  return `<div class="bbfig">${snGrafiek(curves,{ylab:P.ylab})}</div><div class="snknoppen">${knoppen}</div>
    ${s.msg&&!fb?`<div class="fb bad zmsg" role="status"><p>${s.msg}</p></div>`:''}
    ${fb?'':`<button class="btn wide" data-act="snCheck">Controleer</button>`}`;
}
function pid_verd(pid,fac){ return fac==='verd'; }
function snZet(arg){ const s=r3Stap(); if(!s||s.t!=='lab'||s.fase!=='ask') return; const [f,v]=arg.split('|'); s.inst[f]=v; s.msg=null; save(); render({still:true}); }
function snCheck(){
  const s=r3Stap(); if(!s||s.t!=='lab'||s.fase!=='ask') return;
  const mis=Object.keys(s.doel).filter(f=>s.inst[f]!==s.doel[f]), ok=!mis.length;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true;
  if(s.tries>=2) return r3KlaarStap(false);
  const P=SN_PROEVEN[s.pid], veranderd=Object.keys(s.doel).filter(f=>s.doel[f]!==P.basis[f]);
  s.msg = mis.some(f=>!veranderd.includes(f)) ? `Verander alleen wat er in proef 2 anders is. ${mis.filter(f=>!veranderd.includes(f)).map(f=>SN_LABEL[f]).join(' en ')} blijft gelijk aan proef 1.` : `Kijk nog eens naar: ${mis.map(f=>SN_LABEL[f].toLowerCase()).join(' en ')}.`;
  save(); render({still:true}); shakeCard();
}
function snMaakGraf(){
  const r=Math.random();
  const ref={c0:1,k:0.045};
  if(r<0.6){
    const [wat,goed,zin,u]=pick([
      ['temp',{c0:1,k:0.1},'Proef 2 wordt uitgevoerd bij een hogere temperatuur.','Hogere temperatuur: zelfde beginconcentratie, maar de lijn daalt sneller.'],
      ['kat',{c0:1,k:0.1},'Bij proef 2 wordt een katalysator toegevoegd.','Katalysator: zelfde beginconcentratie, de lijn daalt sneller.'],
      ['conc',{c0:1.5,k:0.045},'Proef 2 wordt uitgevoerd met een hogere beginconcentratie.','Hogere beginconcentratie: de lijn begint hoger en daalt in het begin steiler.'],
      ['concl',{c0:0.5,k:0.045},'Proef 2 wordt uitgevoerd met een lagere beginconcentratie.','Lagere beginconcentratie: de lijn begint lager.'],
      ['koud',{c0:1,k:0.02},'Proef 2 wordt uitgevoerd bij een lagere temperatuur.','Lagere temperatuur: zelfde beginconcentratie, maar de lijn daalt langzamer.']]);
    const kand=[{c0:1,k:0.1},{c0:1,k:0.02},{c0:1.5,k:0.045},{c0:0.5,k:0.045},{c0:1.5,k:0.1}];
    const fout=shuffle(kand.filter(x=>!(x.c0===goed.c0&&x.k===goed.k))).slice(0,2), meng=shuffle([goed,...fout]), sl=['A','B','C'];
    let g=''; meng.forEach((x,i)=>{ x.stijl=sl[i]; x.label=sl[i]; x.lt=[10,30,55][i]; if(x===goed) g=sl[i]; });
    const st=bbMC('Welke lijn hoort bij proef 2?',`<p class="zsit">De gestippelde lijn hoort bij proef 1. ${zin}</p><div class="bbfig">${snGrafiek([{...ref,stijl:'ref'},...meng])}</div>`,g,sl.filter(x=>x!==g),u,{A:'Lijn A',B:'Lijn B',C:'Lijn C'});
    st.opts=sl.slice(); return {soort:'sn',key:'graf'+wat,steps:[st]};
  }
  const cv={c0:1.2,k:0.04};
  if(r<0.8) return {soort:'sn',key:'punt',steps:[bbMC('Op welk punt is de reactiesnelheid het grootst?',`<div class="bbfig">${snGrafiek([{...cv,stijl:'A'}],{punten:[['P',4,cv],['Q',30,cv],['R',70,cv]]})}</div>`,'P',['Q','R'],
    'De reactiesnelheid zie je aan hoe <b>steil</b> de lijn is. In het begin (P) is de concentratie het hoogst: de meeste botsingen per seconde, de lijn is het steilst.',{P:'Punt P',Q:'Punt Q',R:'Punt R'})]};
  return {soort:'sn',key:'waarom',steps:[bbMC('Waarom wordt de lijn steeds minder steil?',`<div class="bbfig">${snGrafiek([{...cv,stijl:'A'}])}</div>`,'De concentratie van de beginstof daalt, dus er zijn minder botsingen per seconde',
    ['De temperatuur daalt tijdens de reactie','De katalysator raakt op','De activeringsenergie wordt steeds hoger'],'Tijdens de reactie wordt de beginstof verbruikt: de <b>concentratie daalt</b>. Minder deeltjes per liter betekent minder botsingen per seconde, dus de reactiesnelheid neemt af.')]};
}
const SN_KENNIS = [
  ['Je maakt een kampvuur aan met dunne takjes in plaats van dikke blokken hout. Welke factor speelt hier een rol?','verdelingsgraad',['temperatuur','concentratie','katalysator','soort stof'],'Dunne takjes zijn <b>fijner verdeeld</b>: een groter oppervlak, dus meer botsingen met zuurstof per seconde.'],
  ['Melk bederft langzamer in de koelkast. Welke factor speelt hier een rol?','temperatuur',['verdelingsgraad','concentratie','katalysator','soort stof'],'Bij een lage <b>temperatuur</b> bewegen de deeltjes langzamer: ze botsen minder vaak en minder hard.'],
  ['Een uitlaatgas wordt in de auto omgezet in de katalysator (met platina). Welke factor speelt hier een rol?','katalysator',['temperatuur','verdelingsgraad','concentratie','soort stof'],'Platina is een <b>katalysator</b>: een andere reactieweg met een lagere activeringsenergie.'],
  ['Natrium reageert heftig met water, ijzer heel langzaam. Welke factor speelt hier een rol?','soort stof',['temperatuur','verdelingsgraad','concentratie','katalysator'],'Dit is de <b>soort stof</b>: sommige stoffen reageren van nature veel sneller dan andere.'],
  ['Hout brandt veel feller in zuivere zuurstof dan in lucht. Welke factor speelt hier een rol?','concentratie',['temperatuur','verdelingsgraad','katalysator','soort stof'],'In zuivere zuurstof is de <b>concentratie</b> zuurstof veel hoger: meer botsingen per seconde.'],
  ['Meelstof kan ontploffen, een zak meel niet. Welke factor speelt hier een rol?','verdelingsgraad',['temperatuur','concentratie','katalysator','soort stof'],'Meelstof in de lucht is heel <b>fijn verdeeld</b>: een enorm oppervlak. De verbranding gaat zo snel dat het een explosie wordt.'],
  ['Enzymen in je speeksel breken zetmeel snel af. Welke factor speelt hier een rol?','katalysator',['temperatuur','concentratie','verdelingsgraad','soort stof'],'Enzymen zijn <b>biologische katalysatoren</b>.'],
  ['Waarom gaat een reactie sneller bij een hogere concentratie?','Er zijn meer deeltjes per liter, dus meer botsingen per seconde',['De deeltjes bewegen sneller','De activeringsenergie wordt lager','De botsingen zijn harder'],'Meer deeltjes per volume: de deeltjes <b>botsen vaker</b>. De botsingen zijn niet harder.'],
  ['Waarom gaat een reactie sneller bij een hogere temperatuur?','De deeltjes botsen vaker én harder, dus meer botsingen zijn effectief',['Er zijn meer deeltjes per liter','De activeringsenergie wordt lager','Er ontstaat een groter oppervlak'],'De deeltjes bewegen sneller: ze botsen <b>vaker</b>, en <b>harder</b>. Meer deeltjes hebben genoeg energie (de activeringsenergie): meer effectieve botsingen.'],
  ['Wat is een effectieve botsing?','Een botsing waarbij de deeltjes reageren',['Een botsing tussen twee gelijke deeltjes','Elke botsing tussen deeltjes','Een botsing met de wand van het vat'],'Niet elke botsing leidt tot een reactie. Een botsing is <b>effectief</b> als de deeltjes genoeg energie hebben (en goed botsen), zodat ze reageren.'],
  ['Waarom gaat een reactie sneller als je een vaste stof fijner verdeelt?','Het oppervlak is groter, dus er zijn meer botsingen per seconde',['De deeltjes bewegen sneller','De activeringsenergie wordt lager','De concentratie van de vaste stof wordt hoger'],'Alleen aan het <b>oppervlak</b> kunnen deeltjes botsen. Fijner verdeeld = groter oppervlak = meer botsingen per seconde.'],
  ['Wat is de reactiesnelheid?','De afname van de concentratie van een beginstof per seconde',['De tijd die een reactie duurt','De snelheid waarmee de deeltjes bewegen','De hoeveelheid energie die vrijkomt per seconde'],'De reactiesnelheid is hoeveel <b>mol per liter per seconde</b> van een stof wordt omgezet (of ontstaat): mol L⁻¹ s⁻¹.']
];
function snMaakKennis(){ const [v,g,f,u]=pick(SN_KENNIS); const st=bbMC(v,'',g,f.length>3?shuffle(f).slice(0,3):f,u); return {soort:'sn',key:v,steps:[st]}; }

bbRegistreer({
  endiag:{maak:()=>{ const r=Math.random(); return r<0.6?enMaakDiagLees():r<0.85?enMaakKat():enMaakKiesDiag(); }, ronde:8, tegel:'E'},
  vwrm:{maak:()=>enMaakWarmte(1), ronde:5, tegel:'ΔE'},
  vwrm2:{maak:()=>enMaakWarmte(2), ronde:5, tegel:'57'},
  snfact:{maak:()=>snMaakKennis(), ronde:8, tegel:'v'},
  sngraf:{maak:()=>snMaakGraf(), ronde:6, tegel:'c'},
  snlab:{maak:()=>snMaakLab(), ronde:5, tegel:'t'},
  sneng:{maak:()=>Math.random()<0.4?enMaakKat():enMaakKiesDiag()||enMaakKat(), ronde:6, tegel:'Ea'}
});
R3X.stap.lab=vSnLab;
R3X.weetniet.lab=s=>{ s.inst=Object.assign({},s.doel); };
Object.assign(ACT,{snZet:a=>snZet(a), snCheck:()=>snCheck()});
R3X.help.ener4=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  <div class="bbfig">${enDiag({beg:5,prod:2,top:8,pijlen:[['Ea','Ea'],['ΔE','dE']]})}</div>
  <p class="help"><b>Exotherm</b>: producten lager dan beginstoffen, ΔE negatief. <b>Endotherm</b>: producten hoger, ΔE positief. De <b>activeringsenergie</b> loopt van de beginstoffen naar de top.</p>
  ${stepsHTML([['Vormingswarmtes opzoeken','BINAS tabel 57, in 10⁵ J/mol. Let op de toestand (H₂O(l) of H₂O(g)). Elementen: 0.'],['Invullen','ΔE = (som vormingswarmtes producten) − (som vormingswarmtes beginstoffen). Vermenigvuldig met de coëfficiënten.'],['Teken','Negatief: exotherm. Positief: endotherm.']])}
  <p class="help">Voorbeeld: CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(l): ΔE = [−3,935 + 2 × (−2,86)] − [−0,75] = −8,91·10⁵ J per mol methaan.</p></div>`;
R3X.help.snel4=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  <p class="help">Deeltjes reageren als ze <b>botsen</b> met genoeg energie: een <b>effectieve botsing</b>. De reactie gaat sneller als er meer effectieve botsingen per seconde zijn.</p>
  ${stepsHTML([['Soort stof','De ene stof reageert van nature sneller dan de andere (natrium sneller dan ijzer).'],['Temperatuur','Hoger: deeltjes bewegen sneller, botsen vaker én harder.'],['Concentratie','Hoger: meer deeltjes per liter, dus vaker botsingen.'],['Verdelingsgraad','Fijner verdeeld: groter oppervlak, dus vaker botsingen.'],['Katalysator','Andere reactieweg met een lagere activeringsenergie: meer botsingen zijn effectief. Wordt niet verbruikt.']])}
  <div class="bbfig">${snGrafiek([{c0:1,k:0.045,stijl:'ref',label:'1'},{c0:1,k:0.1,stijl:'A',label:'2',lt:15}])}</div>
  <p class="help">In een concentratie-tijdgrafiek zie je de snelheid aan de <b>steilheid</b>. Lijn 2 daalt sneller: die reactie gaat sneller. Een hogere beginconcentratie zie je aan een hoger beginpunt.</p></div>`;
/* =========================================================
   ELEKTROCHEMIE (5 vwo, H9, periode 3)
   =========================================================
   Halfreacties en standaardelektrodepotentialen uit BINAS tabel 48 (6e druk, notatie met H+).
   - redox5: redoxreacties opstellen zoals bij zuur-base: deeltjes → sterkste oxidator en reductor → verloopt het?
     → halfreacties → kloppend maken voor de elektronen → totaalreactie.
     Regel: er verloopt een reactie als V0(oxidator) > V0(reductor).
   - half5: halfreacties zelf opstellen (zuur en basisch milieu): atomen en lading kloppend maken met H+/OH-, H2O, e-.
   - elys5: elektrolyse: aan de negatieve elektrode reageert de sterkste oxidator, aan de positieve de sterkste
     reductor (ook het elektrodemateriaal, als dat geen koolstof of platina is).
   - cel5: elektrochemische cellen en brandstofcellen met een tekening: polen, elektronen, zoutbrug, halfreacties,
     bronspanning ΔV = V0(oxidator) − V0(reductor).
   Keuzes (staan ook in LEESMIJ): NO3- is alleen oxidator als er H+ bij is; SO4 2- telt niet als oxidator (BINAS:
   alleen in warm, geconcentreerd zwavelzuur); geen elektrolyse van chloride-oplossingen (daar wijkt de praktijk af
   van de tabel). Ionen zonder (aq), zoals in BINAS. */

// Halfreacties: [oxidatorkant, reductorkant, V0]
const RX = {
  H2O2:  [[[1,'H2O2'],[2,'H^+'],[2,'e^-']], [[2,'H2O(l)']], 1.78],
  MnO4:  [[[1,'MnO4^-'],[8,'H^+'],[5,'e^-']], [[1,'Mn^2+'],[4,'H2O(l)']], 1.51],
  Cl2:   [[[1,'Cl2'],[2,'e^-']], [[2,'Cl^-']], 1.36],
  Cr2O7: [[[1,'Cr2O7^2-'],[14,'H^+'],[6,'e^-']], [[2,'Cr^3+'],[7,'H2O(l)']], 1.36],
  O2z:   [[[1,'O2(g)'],[4,'H^+'],[4,'e^-']], [[2,'H2O(l)']], 1.23],
  Br2:   [[[1,'Br2'],[2,'e^-']], [[2,'Br^-']], 1.09],
  NO3:   [[[1,'NO3^-'],[4,'H^+'],[3,'e^-']], [[1,'NO(g)'],[2,'H2O(l)']], 0.96],
  Ag:    [[[1,'Ag^+'],[1,'e^-']], [[1,'Ag(s)']], 0.80],
  Fe3:   [[[1,'Fe^3+'],[1,'e^-']], [[1,'Fe^2+']], 0.77],
  O2H2O2:[[[1,'O2(g)'],[2,'H^+'],[2,'e^-']], [[1,'H2O2']], 0.70],
  I2:    [[[1,'I2'],[2,'e^-']], [[2,'I^-']], 0.54],
  O2b:   [[[1,'O2(g)'],[2,'H2O(l)'],[4,'e^-']], [[4,'OH^-']], 0.40],
  Cu:    [[[1,'Cu^2+'],[2,'e^-']], [[1,'Cu(s)']], 0.34],
  H:     [[[2,'H^+'],[2,'e^-']], [[1,'H2(g)']], 0.00],
  Pb:    [[[1,'Pb^2+'],[2,'e^-']], [[1,'Pb(s)']], -0.13],
  Ni:    [[[1,'Ni^2+'],[2,'e^-']], [[1,'Ni(s)']], -0.26],
  Fe2:   [[[1,'Fe^2+'],[2,'e^-']], [[1,'Fe(s)']], -0.45],
  Zn:    [[[1,'Zn^2+'],[2,'e^-']], [[1,'Zn(s)']], -0.76],
  H2O:   [[[2,'H2O(l)'],[2,'e^-']], [[1,'H2(g)'],[2,'OH^-']], -0.83],
  Al:    [[[1,'Al^3+'],[3,'e^-']], [[1,'Al(s)']], -1.66],
  Mg:    [[[1,'Mg^2+'],[2,'e^-']], [[1,'Mg(s)']], -2.37],
  Na:    [[[1,'Na^+'],[1,'e^-']], [[1,'Na(s)']], -2.71],
  K:     [[[1,'K^+'],[1,'e^-']], [[1,'K(s)']], -2.93]
};
// Welke halfreactie een deeltje heeft als oxidator (ox) en als reductor (red). H2O: altijd allebei.
const RX_OX = {'H2O2':'H2O2','MnO4^-':'MnO4','Cl2':'Cl2','Cr2O7^2-':'Cr2O7','O2(g)':'O2z','Br2':'Br2','NO3^-':'NO3','Ag^+':'Ag','Fe^3+':'Fe3','I2':'I2',
  'Cu^2+':'Cu','H^+':'H','Pb^2+':'Pb','Ni^2+':'Ni','Fe^2+':'Fe2','Zn^2+':'Zn','H2O(l)':'H2O','Al^3+':'Al','Mg^2+':'Mg','Na^+':'Na','K^+':'K'};
const RX_RED = {'H2O(l)':'O2z','Cl^-':'Cl2','Br^-':'Br2','Ag(s)':'Ag','Fe^2+':'Fe3','H2O2':'O2H2O2','I^-':'I2','Cu(s)':'Cu','H2(g)':'H','Pb(s)':'Pb','Ni(s)':'Ni','Fe(s)':'Fe2','Zn(s)':'Zn','Al(s)':'Al','Mg(s)':'Mg','Na(s)':'Na','K(s)':'K'};
const RX_NAAM = {'H2O(l)':'water','H^+':'H⁺','Cl^-':'chloride-ion','I^-':'jodide-ion','Br^-':'bromide-ion'};
function rxOxHalf(id){ const [L,R,V]=RX[id]; return {L,R,V,id}; }
function rxRedHalf(id){ const [L,R,V]=RX[id]; return {L:R,R:L,V,id}; }   // omgekeerd: reductor → oxidator + e-
function rxE(half){ return (half.L.concat(half.R).find(x=>x[1]==='e^-')||[0])[0]; }
function rxHalfHTML(half,pijl='→'){ return `<span class="zline r3eq bbhalf">${bbVerg(half.L,half.R,pijl)}</span>`; }

/* ---------- Mengsels ---------- */
// d: deeltjes; afl: foute deeltjes om uit te kiezen [deeltje, tip]; zuur: is er H+ (dan kan NO3- oxidator zijn)
const RX_MENG = [
  {zin:'Je doet zinkpoeder in een kopersulfaatoplossing.', d:['Zn(s)','Cu^2+','SO4^2-','H2O(l)'], afl:[['CuSO4(s)','Kopersulfaat is opgelost: het bestaat uit losse ionen, Cu²⁺ en SO₄²⁻.'],['Zn^2+','Het zink heeft nog niet gereageerd: het is Zn(s).'],['Cu(s)','Er is nog geen koper: dat ontstaat pas bij de reactie.']]},
  {zin:'Je zet een koperdraad in een zilvernitraatoplossing.', d:['Cu(s)','Ag^+','NO3^-','H2O(l)'], afl:[['AgNO3(s)','Zilvernitraat is opgelost: Ag⁺ en NO₃⁻.'],['Cu^2+','Het koper heeft nog niet gereageerd: het is Cu(s).'],['Ag(s)','Zilver ontstaat pas bij de reactie.']]},
  {zin:'Je voegt chloorwater toe aan een kaliumjodide-oplossing.', d:['Cl2','K^+','I^-','H2O(l)'], afl:[['Cl^-','Chloorwater bevat Cl₂-moleculen, nog geen chloride-ionen.'],['KI(s)','Kaliumjodide is opgelost: K⁺ en I⁻.'],['I2','Jood ontstaat pas bij de reactie.']]},
  {zin:'Je voegt broomwater toe aan een natriumjodide-oplossing.', d:['Br2','Na^+','I^-','H2O(l)'], afl:[['Br^-','Broomwater bevat Br₂-moleculen.'],['Na(s)','Natrium zit als Na⁺-ion in de oplossing.'],['I2','Jood ontstaat pas bij de reactie.']]},
  {zin:'Je doet een stukje magnesiumlint in zoutzuur.', d:['Mg(s)','H^+','Cl^-','H2O(l)'], zuur:true, afl:[['HCl','Zoutzuur bestaat uit H⁺ (H₃O⁺) en Cl⁻, geen HCl-moleculen.'],['Mg^2+','Het magnesium heeft nog niet gereageerd: Mg(s).'],['Cl2','Chloride-ionen zijn geen chloor.']]},
  {zin:'Je doet ijzervijlsel in zoutzuur.', d:['Fe(s)','H^+','Cl^-','H2O(l)'], zuur:true, afl:[['HCl','Zoutzuur bestaat uit H⁺ en Cl⁻.'],['Fe^3+','Het ijzer heeft nog niet gereageerd: Fe(s).'],['H2(g)','Waterstof ontstaat pas bij de reactie.']]},
  {zin:'Je voegt een aangezuurde kaliumpermanganaatoplossing toe aan een ijzer(II)sulfaatoplossing.', d:['K^+','MnO4^-','H^+','Fe^2+','SO4^2-','H2O(l)'], zuur:true, afl:[['KMnO4(s)','Kaliumpermanganaat is opgelost: K⁺ en MnO₄⁻.'],['Fe^3+','Er is ijzer(II), dus Fe²⁺.'],['Mn^2+','Mn²⁺ ontstaat pas bij de reactie.']]},
  {zin:'Je voegt een aangezuurde waterstofperoxide-oplossing (met zwavelzuur) toe aan een kaliumjodide-oplossing.', d:['H2O2','H^+','SO4^2-','K^+','I^-','H2O(l)'], zuur:true, afl:[['H2SO4','Zwavelzuur is in water geïoniseerd: H⁺ en SO₄²⁻.'],['O2(g)','Er is geen zuurstof.'],['I2','Jood ontstaat pas bij de reactie.']]},
  {zin:'Je zet een koperdraad in verdund zoutzuur.', d:['Cu(s)','H^+','Cl^-','H2O(l)'], zuur:true, afl:[['HCl','Zoutzuur bestaat uit H⁺ en Cl⁻.'],['Cu^2+','Het koper is nog Cu(s).'],['Cl2','Chloride-ionen zijn geen chloor.']]},
  {zin:'Je legt een zilveren ring in een kopersulfaatoplossing.', d:['Ag(s)','Cu^2+','SO4^2-','H2O(l)'], afl:[['Ag^+','Het zilver is nog Ag(s).'],['CuSO4(s)','Kopersulfaat is opgelost: Cu²⁺ en SO₄²⁻.'],['Cu(s)','Er is nog geen koper.']]},
  {zin:'Je doet aluminiumfolie in een kopersulfaatoplossing.', d:['Al(s)','Cu^2+','SO4^2-','H2O(l)'], afl:[['Al^3+','Het aluminium is nog Al(s).'],['CuSO4(s)','Kopersulfaat is opgelost.'],['Cu(s)','Koper ontstaat pas bij de reactie.']]},
  {zin:'Je doet koperkrullen in verdund salpeterzuur.', d:['Cu(s)','H^+','NO3^-','H2O(l)'], zuur:true, afl:[['HNO3','Salpeterzuur is in water geïoniseerd: H⁺ en NO₃⁻.'],['Cu^2+','Het koper is nog Cu(s).'],['NO(g)','NO ontstaat pas bij de reactie.']]},
  {zin:'Je voegt een aangezuurde kaliumdichromaatoplossing toe aan een ijzer(II)sulfaatoplossing.', d:['K^+','Cr2O7^2-','H^+','Fe^2+','SO4^2-','H2O(l)'], zuur:true, afl:[['K2Cr2O7(s)','Kaliumdichromaat is opgelost: K⁺ en Cr₂O₇²⁻.'],['Cr^3+','Cr³⁺ ontstaat pas bij de reactie.'],['Fe^3+','Er is ijzer(II): Fe²⁺.']]},
  {zin:'Een stukje natrium reageert met water.', d:['Na(s)','H2O(l)'], afl:[['Na^+','Het natrium is nog Na(s).'],['H^+','Zuiver water bevat (bijna) geen H⁺.'],['OH^-','Zuiver water bevat (bijna) geen OH⁻.']]},
  {zin:'Je voegt een ijzer(III)chloride-oplossing toe aan een kaliumjodide-oplossing.', d:['Fe^3+','Cl^-','K^+','I^-','H2O(l)'], afl:[['FeCl3(s)','IJzer(III)chloride is opgelost: Fe³⁺ en Cl⁻.'],['Fe^2+','Er is ijzer(III): Fe³⁺.'],['I2','Jood ontstaat pas bij de reactie.']]},
  {zin:'Je voegt chloorwater toe aan een natriumbromide-oplossing.', d:['Cl2','Na^+','Br^-','H2O(l)'], afl:[['Cl^-','Chloorwater bevat Cl₂-moleculen.'],['NaBr(s)','Natriumbromide is opgelost: Na⁺ en Br⁻.'],['Br2','Broom ontstaat pas bij de reactie.']]},
  {zin:'Je voegt joodwater (I₂ in water) toe aan een natriumbromide-oplossing.', d:['I2','Na^+','Br^-','H2O(l)'], afl:[['I^-','Joodwater bevat I₂-moleculen.'],['NaBr(s)','Natriumbromide is opgelost: Na⁺ en Br⁻.'],['Br2','Er is geen broom.']]},
  {zin:'Je doet een strip magnesium in een zinksulfaatoplossing.', d:['Mg(s)','Zn^2+','SO4^2-','H2O(l)'], afl:[['Mg^2+','Het magnesium is nog Mg(s).'],['ZnSO4(s)','Zinksulfaat is opgelost: Zn²⁺ en SO₄²⁻.'],['Zn(s)','Zink ontstaat pas bij de reactie.']]}
];
// Kandidaten: alle deeltjes die oxidator / reductor kunnen zijn in dit mengsel
function rxKand(M){
  const ox=[], red=[];
  M.d.forEach(f=>{ if(RX_OX[f] && !(f==='NO3^-' && !M.zuur)) ox.push({f,half:rxOxHalf(RX_OX[f])}); if(RX_RED[f]) red.push({f,half:rxRedHalf(RX_RED[f])}); });
  // MnO4-, Cr2O7 2-, H2O2 en O2 (zuur) hebben H+ nodig; zonder H+ laten we ze weg (komt in deze mengsels niet voor)
  ox.sort((a,b)=>b.half.V-a.half.V); red.sort((a,b)=>a.half.V-b.half.V);
  return {ox, red, sox:ox[0], sred:red[0]};
}
function rxTotaal(oxH,redH){
  const eo=rxE(oxH), er=rxE(redH), k=bbKgv(eo,er);
  return {fo:k/eo, fr:k/er, ...bbTelOp([[oxH.L,oxH.R,k/eo],[redH.L,redH.R,k/er]])};
}
function rxNaam(f){ return RX_NAAM[f] || ''; }

/* ---------- Staptype kiesd: deeltjes aantikken ---------- */
function rxToggle(f){ const s=r3Stap(); if(!s||s.fase!=='ask'||s.t!=='kiesd') return; const i=s.sel.indexOf(f); if(i<0) s.sel.push(f); else s.sel.splice(i,1); save(); render({still:true}); }
function rxKiesCheck(){
  const s=r3Stap(); if(!s||s.fase!=='ask'||s.t!=='kiesd') return;
  const mist=s.goed.filter(f=>!s.sel.includes(f)), teveel=s.sel.filter(f=>!s.goed.includes(f)), ok=!mist.length&&!teveel.length;
  r3Tel(s,ok);
  if(ok){ if(s.tries) r3Cur().fout=true; return r3KlaarStap(true); }
  s.tries++; r3Cur().fout=true;
  if(s.tries>=2) return r3KlaarStap(false);
  const tip=teveel.map(f=>(s.tips.find(x=>x[0]===f)||[])[1]).filter(Boolean)[0];
  s.msg = tip ? tip : mist.includes('H2O(l)') ? 'Vergeet het water niet: het is een oplossing, dus H₂O doet ook mee.' : mist.length ? `Je mist nog ${mist.length===1?'een deeltje':mist.length+' deeltjes'}. Splits opgeloste zouten en zuren in ionen.` : 'Er zit een deeltje bij dat er niet is.';
  save(); render({still:true}); shakeCard();
}
function vRxKies(q,s){
  const fb=s.fase==='fb';
  return `<div class="zchips" role="group" aria-label="Deeltjes">${s.opts.map(f=>{ const aan=s.sel.includes(f), cls=fb?(s.goed.includes(f)?' goed':aan?' fout':''):'';
      return `<button class="zchip${cls}" data-act="rxToggle" data-arg="${h(f)}" aria-pressed="${aan}" ${fb?'disabled':''}>${bbF(f)}</button>`; }).join('')}</div>
    ${s.msg&&!fb?`<div class="fb bad zmsg" role="status"><p>${s.msg}</p></div>`:''}
    ${fb?'':`<button class="btn wide" data-act="rxKiesCheck" ${s.sel.length?'':'disabled'}>Controleer</button>`}`;
}
R3X.stap.kiesd=vRxKies;
Object.assign(ACT,{rxToggle:f=>rxToggle(f), rxKiesCheck:()=>rxKiesCheck()});

/* ---------- Stappen bouwen ---------- */
function rxStapDeeltjes(M,extra=''){
  return {t:'kiesd', ask:'Welke deeltjes zijn er aanwezig? Tik ze allemaal aan.'+extra, big:'', opts:shuffle([...M.d,...M.afl.map(x=>x[0])]), goed:M.d.slice(), tips:M.afl, sel:[],
    uitleg:`Aanwezig: ${M.d.map(bbF).join(', ')}. Opgeloste zouten en zuren splits je in ionen. Water doet ook mee.`};
}
// Altijd minstens 3 keuzes: aanvullen met andere deeltjes uit het mengsel
function rxAanvul(opts,d){ const uit=opts.slice(); for(const f of shuffle(d)) if(uit.length<3 && !uit.includes(f)) uit.push(f); return uit; }
function rxLijstV(lijst){ return lijst.map(k=>`${bbF(k.f)} (${bbGetal(k.half.V)} V)`).join(', '); }
function rxStapOx(M,K){
  const opts=rxAanvul(K.ox.map(k=>k.f),M.d), lbl={}; opts.forEach(f=>lbl[f]=bbF(f));
  const st=bbMC('Wat is de sterkste oxidator? Gebruik BINAS tabel 48.','',K.sox.f,opts.filter(f=>f!==K.sox.f),
    `Oxidatoren in het mengsel: ${rxLijstV(K.ox)}. De sterkste oxidator staat het hoogst in de tabel (grootste V₀): <b>${bbF(K.sox.f)}</b>.${M.d.includes('SO4^2-')?' SO₄²⁻ is alleen een oxidator in warm, geconcentreerd zwavelzuur.':''}${M.d.includes('NO3^-')&&!M.zuur?' NO₃⁻ is alleen een oxidator als er ook H⁺ is.':''}`,lbl);
  return st;
}
function rxStapRed(M,K){
  const opts=rxAanvul(K.red.map(k=>k.f),M.d), lbl={}; opts.forEach(f=>lbl[f]=bbF(f));
  return bbMC('Wat is de sterkste reductor?','',K.sred.f,opts.filter(f=>f!==K.sred.f),
    `Reductoren in het mengsel: ${rxLijstV(K.red)}. De sterkste reductor staat het laagst in de tabel (kleinste V₀): <b>${bbF(K.sred.f)}</b>.`,lbl);
}
function rxStapVerloop(K){
  const ja=K.sox.half.V>K.sred.half.V;
  return bbMC('Verloopt er een redoxreactie?','',ja?'ja':'nee',[ja?'nee':'ja'],
    `V₀(oxidator) = ${bbGetal(K.sox.half.V)} V en V₀(reductor) = ${bbGetal(K.sred.half.V)} V. ${ja?'De oxidator staat hoger in de tabel dan de reductor (V₀ox > V₀red): er <b>verloopt een reactie</b>.':'De oxidator staat lager in de tabel dan de reductor (V₀ox < V₀red): er verloopt <b>geen reactie</b>.'}`);
}
function rxStapHalf(K,wie){
  const k = wie==='ox' ? K.sox : K.sred, goed=k.half, sl=['a','b','c','d'];
  const omgekeerd={L:goed.R,R:goed.L};
  const anders = wie==='ox' ? (K.ox[1]||null) : (K.red[1]||null);
  const eFout={L:goed.L.map(([c,f])=>[f==='e^-'?(c===1?2:1):c,f]), R:goed.R.map(([c,f])=>[f==='e^-'?(c===1?2:1):c,f])};
  const kand=[goed,omgekeerd,anders?anders.half:null,eFout].filter(Boolean).slice(0,4);
  const meng=shuffle(kand), lbl={}; let g='';
  meng.forEach((x,i)=>{ lbl[sl[i]]=rxHalfHTML(x); if(x===goed) g=sl[i]; });
  const st=bbMC(wie==='ox'?'Wat is de halfreactie van de oxidator?':'Wat is de halfreactie van de reductor?','',g,sl.slice(0,meng.length).filter(x=>x!==g),
    wie==='ox' ? `De oxidator neemt elektronen op. Neem de regel van ${bbF(k.f)} over uit BINAS 48, van links naar rechts: ${rxHalfHTML(goed)}`
      : `De reductor staat elektronen af. Neem de regel van ${bbF(k.f)} uit BINAS 48 over en draai hem om (van rechts naar links): ${rxHalfHTML(goed)}`,lbl);
  st.opts=sl.slice(0,meng.length); return st;
}
function rxStapFactor(K,T){
  const eo=rxE(K.sox.half), er=rxE(K.sred.half);
  return bbStap('getal',{ask:'Maak de elektronen gelijk. Met hoeveel vermenigvuldig je elke halfreactie?', big:`<div class="bbhalfjes"><span class="sub-note">oxidator:</span>${rxHalfHTML(K.sox.half)}<span class="sub-note">reductor:</span>${rxHalfHTML(K.sred.half)}</div>`, dec:0,
    fields:[['Oxidator-halfreactie ×',T.fo,0.01,'','Zoek het kleinste getal dat deelbaar is door beide aantallen elektronen.'],['Reductor-halfreactie ×',T.fr,0.01,'','']],
    uitleg:`De oxidator neemt ${eo} e⁻ op, de reductor staat er ${er} af. Kleinste gemene veelvoud: ${bbKgv(eo,er)}. Dus oxidator × <b>${T.fo}</b> en reductor × <b>${T.fr}</b>.`});
}
function rxStapTotaal(K,T){
  const goed={L:T.L,R:T.R}, sl=['a','b','c','d'];
  const zonder=bbTelOp([[K.sox.half.L,K.sox.half.R,1],[K.sred.half.L,K.sred.half.R,1]]);
  const metE={L:[...K.sox.half.L.map(([c,f])=>[c*T.fo,f]),...K.sred.half.L.map(([c,f])=>[c*T.fr,f])], R:[...K.sox.half.R.map(([c,f])=>[c*T.fo,f]),...K.sred.half.R.map(([c,f])=>[c*T.fr,f])]};
  const om={L:T.R,R:T.L};
  const tekst=x=>bbVergTekst(x.L,x.R);
  let kand=[goed,om,metE];
  if(tekst(zonder)!==tekst(goed)) kand.push(zonder); else { const fout={L:T.L.map(([c,f],i)=>[i===0?c+1:c,f]),R:T.R}; kand.push(fout); }
  const meng=shuffle(kand), lbl={}; let g='';
  meng.forEach((x,i)=>{ lbl[sl[i]]=`<span class="zline r3eq bbhalf">${bbVerg(x.L,x.R)}</span>`; if(x===goed) g=sl[i]; });
  const st=bbMC('Wat is de totaalreactie?','',g,sl.filter(x=>x!==g),
    `Tel de halfreacties op (oxidator × ${T.fo}, reductor × ${T.fr}). De elektronen vallen tegen elkaar weg${K.sox.half.L.concat(K.sred.half.R).some(x=>x[1]==='H^+'||x[1]==='H2O(l)')?', en ook deeltjes die links en rechts staan':''}: <span class="zline r3eq bbhalf">${bbVerg(T.L,T.R)}</span>`,lbl);
  st.opts=sl.slice(); return st;
}
function rxSit(M){ return `<p class="zsit">${h(M.zin)}</p>`; }
function rxMaak(niveau){
  const pool = niveau==='rtot'||niveau==='rhalf' ? RX_MENG.filter(M=>{ const K=rxKand(M); return K.sox.half.V>K.sred.half.V; }) : RX_MENG;
  const M=pick(pool), K=rxKand(M), steps=[];
  if(niveau==='rdeelt'){ steps.push(rxStapDeeltjes(M)); }
  else if(niveau==='rsterk'){ steps.push(rxStapDeeltjes(M), rxStapOx(M,K), rxStapRed(M,K), rxStapVerloop(K)); }
  else if(niveau==='rhalf'){ steps.push(rxStapOx(M,K), rxStapRed(M,K), rxStapHalf(K,'ox'), rxStapHalf(K,'red')); }
  else { const T=rxTotaal(K.sox.half,K.sred.half); steps.push(rxStapDeeltjes(M), rxStapOx(M,K), rxStapRed(M,K), rxStapHalf(K,'ox'), rxStapHalf(K,'red'), rxStapFactor(K,T), rxStapTotaal(K,T)); }
  return {soort:'rx', key:niveau+M.zin, sit:rxSit(M), steps};
}

/* ---------- Halfreacties zelf opstellen ---------- */
// [hoofddeeltje links, hoofddeeltje rechts, milieu, goede halfreactie {L,R}, omschrijving]
const HF = [
  ['MnO4^-','Mn^2+','zuur',{L:[[1,'MnO4^-'],[8,'H^+'],[5,'e^-']],R:[[1,'Mn^2+'],[4,'H2O(l)']]},'Permanganaat wordt in zuur milieu omgezet in Mn²⁺.'],
  ['Cr2O7^2-','Cr^3+','zuur',{L:[[1,'Cr2O7^2-'],[14,'H^+'],[6,'e^-']],R:[[2,'Cr^3+'],[7,'H2O(l)']]},'Dichromaat wordt in zuur milieu omgezet in Cr³⁺.'],
  ['H2O2','H2O(l)','zuur',{L:[[1,'H2O2'],[2,'H^+'],[2,'e^-']],R:[[2,'H2O(l)']]},'Waterstofperoxide reageert als oxidator in zuur milieu.'],
  ['H2O2','O2(g)','zuur',{L:[[1,'H2O2']],R:[[1,'O2(g)'],[2,'H^+'],[2,'e^-']]},'Waterstofperoxide reageert als reductor in zuur milieu.'],
  ['NO3^-','NO(g)','zuur',{L:[[1,'NO3^-'],[4,'H^+'],[3,'e^-']],R:[[1,'NO(g)'],[2,'H2O(l)']]},'Nitraat wordt in zuur milieu omgezet in stikstofmono-oxide.'],
  ['NO3^-','NO2(g)','zuur',{L:[[1,'NO3^-'],[2,'H^+'],[1,'e^-']],R:[[1,'NO2(g)'],[1,'H2O(l)']]},'Nitraat wordt in geconcentreerd zuur omgezet in stikstofdioxide.'],
  ['O2(g)','H2O(l)','zuur',{L:[[1,'O2(g)'],[4,'H^+'],[4,'e^-']],R:[[2,'H2O(l)']]},'Zuurstof reageert als oxidator in zuur milieu.'],
  ['MnO2(s)','Mn^2+','zuur',{L:[[1,'MnO2(s)'],[4,'H^+'],[2,'e^-']],R:[[1,'Mn^2+'],[2,'H2O(l)']]},'Bruinsteen wordt in zuur milieu omgezet in Mn²⁺.'],
  ['PbO2(s)','Pb^2+','zuur',{L:[[1,'PbO2(s)'],[4,'H^+'],[2,'e^-']],R:[[1,'Pb^2+'],[2,'H2O(l)']]},'Lood(IV)oxide wordt in zuur milieu omgezet in Pb²⁺.'],
  ['ClO3^-','Cl^-','zuur',{L:[[1,'ClO3^-'],[6,'H^+'],[6,'e^-']],R:[[1,'Cl^-'],[3,'H2O(l)']]},'Chloraat wordt in zuur milieu omgezet in chloride.'],
  ['SO3^2-','SO4^2-','zuur',{L:[[1,'SO3^2-'],[1,'H2O(l)']],R:[[1,'SO4^2-'],[2,'H^+'],[2,'e^-']]},'Sulfiet reageert als reductor in zuur milieu.'],
  ['H2C2O4','CO2(g)','zuur',{L:[[1,'H2C2O4']],R:[[2,'CO2(g)'],[2,'H^+'],[2,'e^-']]},'Oxaalzuur reageert als reductor.'],
  ['C2H6O','C2H4O','zuur',{L:[[1,'C2H6O']],R:[[1,'C2H4O'],[2,'H^+'],[2,'e^-']]},'Ethanol wordt omgezet in ethanal (C₂H₄O).'],
  ['O2(g)','OH^-','basisch',{L:[[1,'O2(g)'],[2,'H2O(l)'],[4,'e^-']],R:[[4,'OH^-']]},'Zuurstof reageert als oxidator in basisch milieu.'],
  ['H2O(l)','H2(g)','basisch',{L:[[2,'H2O(l)'],[2,'e^-']],R:[[1,'H2(g)'],[2,'OH^-']]},'Water reageert als oxidator (er ontstaat waterstof).'],
  ['MnO4^-','MnO2(s)','basisch',{L:[[1,'MnO4^-'],[2,'H2O(l)'],[3,'e^-']],R:[[1,'MnO2(s)'],[4,'OH^-']]},'Permanganaat wordt in basisch milieu omgezet in bruinsteen.'],
  ['H2O2','OH^-','basisch',{L:[[1,'H2O2'],[2,'e^-']],R:[[2,'OH^-']]},'Waterstofperoxide reageert als oxidator in basisch milieu.'],
  ['SO3^2-','SO4^2-','basisch',{L:[[1,'SO3^2-'],[2,'OH^-']],R:[[1,'SO4^2-'],[1,'H2O(l)'],[2,'e^-']]},'Sulfiet reageert als reductor in basisch milieu.'],
  ['NO3^-','NO2^-','basisch',{L:[[1,'NO3^-'],[1,'H2O(l)'],[2,'e^-']],R:[[1,'NO2^-'],[2,'OH^-']]},'Nitraat wordt in basisch milieu omgezet in nitriet.'],
  ['Zn(s)','Zn(OH)4^2-','basisch',{L:[[1,'Zn(s)'],[4,'OH^-']],R:[[1,'Zn(OH)4^2-'],[2,'e^-']]},'Zink reageert als reductor in sterk basisch milieu.'],
  ['Al(s)','Al(OH)4^-','basisch',{L:[[1,'Al(s)'],[4,'OH^-']],R:[[1,'Al(OH)4^-'],[3,'e^-']]},'Aluminium reageert als reductor in sterk basisch milieu.']
];
function hfMaak(niveau){
  const lijst=HF.filter(x=>niveau==='hfc'?x[2]==='basisch':x[2]==='zuur'), [a,b,mil,doel,zin]=pick(lijst);
  const hulp = mil==='zuur' ? 'H^+' : 'OH^-';
  let L,R,vast;
  if(niveau==='hfa'){ L=doel.L.map(x=>x[1]); R=doel.R.map(x=>x[1]); vast=[...L,...R].map((_,i)=>i); }
  else { L=[a,hulp,'H2O(l)','e^-'].filter((f,i,s)=>s.indexOf(f)===i); R=[b,hulp,'H2O(l)','e^-'].filter((f,i,s)=>s.indexOf(f)===i); vast=[0,L.length]; }
  const stappen = mil==='zuur' ? 'Zo maak je een halfreactie kloppend in zuur milieu: 1) de atomen behalve O en H, 2) O met H₂O, 3) H met H⁺, 4) de lading met e⁻.'
    : 'In basisch milieu: maak eerst kloppend alsof het zuur is (met H⁺), en zet dan aan beide kanten evenveel OH⁻ erbij: H⁺ + OH⁻ wordt H₂O. Of gebruik meteen OH⁻ en H₂O.';
  const big=`<p class="zsit">${h(zin)} <b>${mil==='zuur'?'Zuur':'Basisch'} milieu.</b></p><div class="zline r3eq">${bbVerg([[1,a]],[[1,b]])}</div>`;
  return {soort:'hf', key:niveau+a+b+mil, steps:[bbVakStap(niveau==='hfa'?'Vul de coëfficiënten in.':'Maak de halfreactie kloppend. Laat een vakje leeg als dat deeltje er niet in hoort.',big,L,R,vast,doel,
    `${stappen}<br>Goed: <span class="zline r3eq bbhalf">${bbVerg(doel.L,doel.R)}</span>`, mil==='zuur'?'Werk in deze volgorde: andere atomen, dan O (met H₂O), dan H (met H⁺), dan de lading (met e⁻).':'Kijk welke kant zuurstof tekort heeft. In basisch milieu gebruik je OH⁻ en H₂O.')]};
}

/* ---------- Elektrolyse ---------- */
const EL = [
  {zin:'Elektrolyse van een kopersulfaatoplossing met koolstofelektroden.', d:['Cu^2+','SO4^2-','H2O(l)'], min:'Cu', plus:'O2z', afl:[['CuSO4(s)','Het zout is opgelost: losse ionen.'],['C(s)','Koolstof is onaantastbaar: het reageert niet.']], wat:'koper en zuurstof'},
  {zin:'Elektrolyse van een kaliumjodide-oplossing met koolstofelektroden.', d:['K^+','I^-','H2O(l)'], min:'H2O', plus:'I2', afl:[['KI(s)','Het zout is opgelost: K⁺ en I⁻.'],['C(s)','Koolstof is onaantastbaar.']], wat:'waterstof en jood'},
  {zin:'Elektrolyse van een zinkbromide-oplossing met koolstofelektroden.', d:['Zn^2+','Br^-','H2O(l)'], min:'Zn', plus:'Br2', afl:[['ZnBr2(s)','Het zout is opgelost.'],['C(s)','Koolstof is onaantastbaar.']], wat:'zink en broom'},
  {zin:'Elektrolyse van een natriumsulfaatoplossing met platina-elektroden.', d:['Na^+','SO4^2-','H2O(l)'], min:'H2O', plus:'O2z', afl:[['Na2SO4(s)','Het zout is opgelost.'],['Pt(s)','Platina is onaantastbaar.']], wat:'waterstof en zuurstof'},
  {zin:'Elektrolyse van een zilvernitraatoplossing met platina-elektroden.', d:['Ag^+','NO3^-','H2O(l)'], min:'Ag', plus:'O2z', afl:[['AgNO3(s)','Het zout is opgelost.'],['Pt(s)','Platina is onaantastbaar.']], wat:'zilver en zuurstof'},
  {zin:'Elektrolyse van een koperbromide-oplossing met koolstofelektroden.', d:['Cu^2+','Br^-','H2O(l)'], min:'Cu', plus:'Br2', afl:[['CuBr2(s)','Het zout is opgelost.'],['C(s)','Koolstof is onaantastbaar.']], wat:'koper en broom'},
  {zin:'Elektrolyse van een kopersulfaatoplossing met twee koperelektroden (koper zuiveren).', d:['Cu^2+','SO4^2-','H2O(l)','Cu(s)'], min:'Cu', plus:'Cu', aant:'Cu(s)', afl:[['CuSO4(s)','Het zout is opgelost.'],['Cu^+','Kopersulfaat bevat Cu²⁺.']], wat:'koper (en koper lost op)'},
  {zin:'Elektrolyse van een nikkelsulfaatoplossing met twee nikkelelektroden (vernikkelen).', d:['Ni^2+','SO4^2-','H2O(l)','Ni(s)'], min:'Ni', plus:'Ni', aant:'Ni(s)', afl:[['NiSO4(s)','Het zout is opgelost.'],['Ni^3+','Nikkelsulfaat bevat Ni²⁺.']], wat:'nikkel (en nikkel lost op)'},
  {zin:'Elektrolyse van een kaliumnitraatoplossing met twee zinkelektroden.', d:['K^+','NO3^-','H2O(l)','Zn(s)'], min:'H2O', plus:'Zn', aant:'Zn(s)', afl:[['KNO3(s)','Het zout is opgelost.'],['Zn^2+','Er is nog geen Zn²⁺ in de oplossing.']], wat:'waterstof (en zink lost op)'},
  {zin:'Elektrolyse van een zilvernitraatoplossing met twee zilverelektroden (verzilveren).', d:['Ag^+','NO3^-','H2O(l)','Ag(s)'], min:'Ag', plus:'Ag', aant:'Ag(s)', afl:[['AgNO3(s)','Het zout is opgelost.'],['Ag^2+','Zilvernitraat bevat Ag⁺.']], wat:'zilver (en zilver lost op)'}
];
function elKand(E){
  const ox=E.d.filter(f=>RX_OX[f] && f!=='NO3^-').map(f=>({f,half:rxOxHalf(RX_OX[f])})).sort((a,b)=>b.half.V-a.half.V);
  const red=E.d.filter(f=>RX_RED[f]).map(f=>({f,half:rxRedHalf(RX_RED[f])})).sort((a,b)=>a.half.V-b.half.V);
  return {ox,red,sox:ox[0],sred:red[0]};
}
function elMaak(niveau){
  const E=pick(EL.filter(x=>niveau==='elaant'?x.aant:!x.aant)), K=elKand(E);
  // controle: de tabel geeft dezelfde uitkomst als de gegevens
  if(K.sox.half.id!==E.min || K.sred.half.id!==E.plus) console.warn('elektrolyse klopt niet',E.zin);
  const sit=`<p class="zsit">${h(E.zin)}</p>`, steps=[];
  steps.push(rxStapDeeltjes({d:E.d,afl:E.afl}, E.aant?' Let op: ook het metaal van de elektroden.':''));
  const oO=rxAanvul(K.ox.map(k=>k.f),E.d), oR=rxAanvul(K.red.map(k=>k.f),E.d), lblO={}, lblR={}; oO.forEach(f=>lblO[f]=bbF(f)); oR.forEach(f=>lblR[f]=bbF(f));
  steps.push(bbMC('Welk deeltje reageert aan de negatieve elektrode?','',K.sox.f,oO.filter(f=>f!==K.sox.f),
    `Aan de negatieve elektrode komen elektronen de oplossing in: daar reageert de <b>sterkste oxidator</b>. Oxidatoren: ${rxLijstV(K.ox)}. Dus <b>${bbF(K.sox.f)}</b>.${E.d.includes('NO3^-')?' NO₃⁻ is zonder H⁺ geen oxidator.':''}${E.d.includes('SO4^2-')?' SO₄²⁻ telt niet als oxidator.':''}`,lblO));
  steps.push(bbMC('Welk deeltje reageert aan de positieve elektrode?','',K.sred.f,oR.filter(f=>f!==K.sred.f),
    `Aan de positieve elektrode worden elektronen weggehaald: daar reageert de <b>sterkste reductor</b>${E.aant?', en dat kan ook het metaal van de elektrode zijn':''}. Reductoren: ${rxLijstV(K.red)}. Dus <b>${bbF(K.sred.f)}</b>.`,lblR));
  if(niveau!=='elpool'){
    steps.push(rxStapHalf(K,'ox')); steps[steps.length-1].ask='Wat is de halfreactie aan de negatieve elektrode?';
    steps.push(rxStapHalf(K,'red')); steps[steps.length-1].ask='Wat is de halfreactie aan de positieve elektrode?';
    if(!E.aant || E.min!==E.plus){ const T=rxTotaal(K.sox.half,K.sred.half); steps.push(rxStapTotaal(K,T)); steps[steps.length-1].ask='Wat is de totaalreactie van deze elektrolyse?'; }
  }
  return {soort:'el', key:niveau+E.zin, sit, steps};
}
const EL_KENNIS = [
  ['Wat is het verschil tussen een elektrolyse en een elektrochemische cel?','Bij een elektrolyse dwing je een reactie af met een stroombron',['Bij een elektrolyse levert de reactie stroom','Bij een elektrolyse reageert altijd water','Bij een elektrolyse zijn er geen elektroden nodig'],'In een elektrochemische cel verloopt een reactie vanzelf en levert die stroom. Bij een <b>elektrolyse</b> zorgt een stroombron ervoor dat een reactie verloopt die niet vanzelf gaat.'],
  ['Wat reageert er bij een elektrolyse aan de negatieve elektrode?','De sterkste oxidator',['De sterkste reductor','Altijd water','Het elektrodemateriaal'],'De negatieve elektrode geeft elektronen af aan de oplossing: daar reageert de <b>sterkste oxidator</b>.'],
  ['Wat reageert er bij een elektrolyse aan de positieve elektrode?','De sterkste reductor (ook het elektrodemateriaal kan dat zijn)',['De sterkste oxidator','Altijd zuurstof','Alleen negatieve ionen'],'De positieve elektrode neemt elektronen op: daar reageert de <b>sterkste reductor</b>. Een metalen elektrode kan zelf de sterkste reductor zijn.'],
  ['Welke elektroden zijn onaantastbaar?','Koolstof en platina',['Koper en zink','IJzer en nikkel','Zilver en goud'],'<b>Koolstof (grafiet) en platina</b> reageren bij een elektrolyse niet mee.']
];

/* ---------- Elektrochemische cellen en brandstofcellen ---------- */
// [elektrode links, oplossing links (deeltje), elektrode rechts, oplossing rechts]; halfreacties volgen uit de tabel
const CEL = [
  {l:{el:'Zn',opl:'ZnSO4',ox:'Zn^2+',red:'Zn(s)',id:'Zn'}, r:{el:'Cu',opl:'CuSO4',ox:'Cu^2+',red:'Cu(s)',id:'Cu'}},
  {l:{el:'Mg',opl:'MgSO4',ox:'Mg^2+',red:'Mg(s)',id:'Mg'}, r:{el:'Ag',opl:'AgNO3',ox:'Ag^+',red:'Ag(s)',id:'Ag'}},
  {l:{el:'Fe',opl:'FeSO4',ox:'Fe^2+',red:'Fe(s)',id:'Fe2'}, r:{el:'Cu',opl:'CuSO4',ox:'Cu^2+',red:'Cu(s)',id:'Cu'}},
  {l:{el:'Zn',opl:'ZnSO4',ox:'Zn^2+',red:'Zn(s)',id:'Zn'}, r:{el:'Ag',opl:'AgNO3',ox:'Ag^+',red:'Ag(s)',id:'Ag'}},
  {l:{el:'Ni',opl:'NiSO4',ox:'Ni^2+',red:'Ni(s)',id:'Ni'}, r:{el:'Cu',opl:'CuSO4',ox:'Cu^2+',red:'Cu(s)',id:'Cu'}},
  {l:{el:'Pb',opl:'Pb(NO3)2',ox:'Pb^2+',red:'Pb(s)',id:'Pb'}, r:{el:'Ag',opl:'AgNO3',ox:'Ag^+',red:'Ag(s)',id:'Ag'}},
  {l:{el:'Zn',opl:'ZnSO4',ox:'Zn^2+',red:'Zn(s)',id:'Zn'}, r:{el:'Pt',opl:'Fe2(SO4)3',ox:'Fe^3+',red:'Fe^2+',id:'Fe3',tekst:'Fe³⁺ en Fe²⁺'}},
  {l:{el:'Cu',opl:'CuSO4',ox:'Cu^2+',red:'Cu(s)',id:'Cu'}, r:{el:'C',opl:'Cl2',ox:'Cl2',red:'Cl^-',id:'Cl2',tekst:'chloorwater met Cl⁻'}}
];
// Formule in een SVG-tekst: cijfers als subscript met tspan (HTML zoals <sub> mag niet in SVG)
function svgF(f){ return h(f).replace(/([A-Za-z)])(\d+)/g,'$1<tspan baseline-shift="sub" font-size="75%">$2</tspan>'); }
function celTeken(C,toon){   // toon: {e:true} pijl voor elektronen, {ion:true} zoutbrug
  const L=C.l, R=C.r, w=320, hh=210;
  const vat=(x,kant)=>`<path d="M${x} 90 v90 q0 10 10 10 h80 q10 0 10-10 v-90" fill="none" stroke="currentColor" stroke-width="2"/><rect x="${x+2}" y="118" width="96" height="70" rx="8" fill="var(--green-soft)" opacity=".7"/>`;
  const staaf=(x,lab)=>`<rect x="${x}" y="70" width="14" height="100" rx="2" fill="${lab==='Pt'||lab==='C'?'#555':'#b08d57'}" stroke="currentColor" stroke-width="1.2"/><text x="${x<160?x-5:x+19}" y="100" text-anchor="${x<160?'end':'start'}" font-size="15" font-weight="700">${lab}</text>`;
  const oplTxt=(x,S)=>`<text x="${x+50}" y="205" text-anchor="middle" font-size="11">${S.tekst?h(S.tekst):svgF(S.opl)+'-oplossing'}</text>`;
  let s=vat(30)+vat(190)+staaf(66,L.el)+staaf(240,R.el);
  s+=`<path d="M100 130 v-40 q0-12 12-12 h96 q12 0 12 12 v40" fill="none" stroke="currentColor" stroke-width="10" stroke-opacity=".25"/><text x="160" y="72" text-anchor="middle" font-size="11">zoutbrug</text>`;
  s+=`<path d="M73 70 V22 H247 V70" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="160" cy="22" r="13" fill="var(--surface)" stroke="currentColor" stroke-width="2"/><text x="160" y="27" text-anchor="middle" font-size="13" font-weight="700">V</text>`;
  s+=oplTxt(30,L)+oplTxt(190,R);
  if(toon&&toon.e){ const neg=RX[L.id][2]<RX[R.id][2]?'l':'r', x1=neg==='l'?95:225, x2=neg==='l'?135:185;
    s+=`<line x1="${x1}" y1="12" x2="${x2}" y2="12" stroke="var(--green)" stroke-width="2.5" marker-end="url(#celp)"/><text x="${(x1+x2)/2}" y="9" text-anchor="middle" font-size="11" fill="var(--green)">e⁻</text>`; }
  return `<svg class="celsvg" viewBox="0 0 ${w} ${hh+6}" width="${w}" style="max-width:100%;height:auto" role="img" aria-label="Elektrochemische cel: links ${L.el} in ${L.opl}, rechts ${R.el} in ${R.opl}"><defs><marker id="celp" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--green)"/></marker></defs><g fill="currentColor">${s}</g></svg>`;
}
function celMaak(niveau){
  if(niveau==='bcel') return bcMaak();
  let C=pick(CEL); if(Math.random()<0.5) C={l:C.r,r:C.l};
  const L=C.l, R=C.r, negL=RX[L.id][2]<RX[R.id][2], neg=negL?L:R, pos=negL?R:L, ox=rxOxHalf(pos.id), red=rxRedHalf(neg.id), dV=Math.round((ox.V-red.V)*100)/100;
  const big=`<div class="bbfig">${celTeken(C)}</div>`, naam=S_=>S_.el==='Pt'||S_.el==='C'?`de ${S_.el==='Pt'?'platina':'koolstof'}elektrode`:`de ${S_.el}-elektrode`;
  const steps=[];
  steps.push(bbMC('Welke elektrode is de negatieve pool?',big,neg.el,[pos.el],
    `Vergelijk de halfreacties in BINAS 48: ${bbF(L.ox)}/${bbF(L.red)} ${bbGetal(RX[L.id][2])} V en ${bbF(R.ox)}/${bbF(R.red)} ${bbGetal(RX[R.id][2])} V. De sterkste reductor is <b>${bbF(neg.red)}</b> (laagste V₀): die staat elektronen af. Daar is de <b>negatieve pool</b>.`,{[L.el]:naam(L),[R.el]:naam(R)}));
  if(niveau==='celbouw'){
    steps.push(bbMC('Welke kant op gaan de elektronen door de draad?',`<div class="bbfig">${celTeken(C)}</div>`,'np',['pn'],
      `Elektronen gaan door de draad van de <b>negatieve</b> pool (${neg.el}) naar de <b>positieve</b> pool (${pos.el}).<div class="bbfig">${celTeken(C,{e:true})}</div>`,{np:`Van ${neg.el} naar ${pos.el}`,pn:`Van ${pos.el} naar ${neg.el}`}));
    steps.push(bbMC(`Naar welke kant bewegen de negatieve ionen in de zoutbrug?`,'',neg.el,[pos.el],
      `Bij de negatieve pool ontstaan positieve ionen (of verdwijnen negatieve), bij de positieve pool verdwijnen positieve ionen. Om elk vat neutraal te houden gaan de <b>negatieve ionen naar de negatieve pool</b> (${neg.el}) en de positieve ionen naar de positieve pool.`,{[L.el]:`Naar de kant van ${L.el}`,[R.el]:`Naar de kant van ${R.el}`}));
    steps.push(bbMC('Wat gebeurt er met de massa van de negatieve elektrode?','',neg.red.endsWith('(s)')?'af':'gelijk',['toe',neg.red.endsWith('(s)')?'gelijk':'af'],
      neg.red.endsWith('(s)')?`Aan de negatieve pool reageert ${bbF(neg.red)} tot ionen die oplossen: de elektrode wordt <b>lichter</b>.`:'Deze elektrode reageert zelf niet mee: de massa blijft gelijk.',{af:'De massa neemt af',toe:'De massa neemt toe',gelijk:'De massa blijft gelijk'}));
  } else {
    const K={sox:{f:pos.ox,half:ox},sred:{f:neg.red,half:red},ox:[{f:pos.ox,half:ox},{f:neg.ox,half:rxOxHalf(neg.id)}],red:[{f:neg.red,half:red},{f:pos.red,half:rxRedHalf(pos.id)}]};
    steps.push(rxStapHalf(K,'red')); steps[1].ask='Wat is de halfreactie aan de negatieve pool?';
    steps.push(rxStapHalf(K,'ox')); steps[2].ask='Wat is de halfreactie aan de positieve pool?';
    const T=rxTotaal(ox,red); steps.push(rxStapTotaal(K,T));
    steps.push(bbStap('getal',{ask:'Bereken de bronspanning van deze cel.', big:'', dec:2, fields:[['ΔV',dV,0.005,'V','ΔV = V₀(oxidator) − V₀(reductor). De bronspanning is positief.']],
      uitleg:`ΔV = V₀(oxidator) − V₀(reductor) = ${bbGetal(ox.V)} − (${bbGetal(red.V)}) = <b>${bbSlim(dV)} V</b>.`}));
  }
  return {soort:'cel', key:niveau+L.el+R.el, steps};
}
// Brandstofcellen
const BC = [
  {naam:'waterstof-zuurstofcel met een zuur elektrolyt (H⁺ gaat door het membraan)', br:'H2(g)', ion:'H^+', min:{L:[[1,'H2(g)']],R:[[2,'H^+'],[2,'e^-']]}, plus:{L:[[1,'O2(g)'],[4,'H^+'],[4,'e^-']],R:[[2,'H2O(l)']]}, tot:{L:[[2,'H2(g)'],[1,'O2(g)']],R:[[2,'H2O(l)']]}, dV:1.23},
  {naam:'waterstof-zuurstofcel met een basisch elektrolyt (OH⁻ gaat door het membraan)', br:'H2(g)', ion:'OH^-', min:{L:[[1,'H2(g)'],[2,'OH^-']],R:[[2,'H2O(l)'],[2,'e^-']]}, plus:{L:[[1,'O2(g)'],[2,'H2O(l)'],[4,'e^-']],R:[[4,'OH^-']]}, tot:{L:[[2,'H2(g)'],[1,'O2(g)']],R:[[2,'H2O(l)']]}, dV:1.23},
  {naam:'methanolcel met een zuur elektrolyt (H⁺ gaat door het membraan)', br:'CH4O(l)', ion:'H^+', min:{L:[[1,'CH4O(l)'],[1,'H2O(l)']],R:[[1,'CO2(g)'],[6,'H^+'],[6,'e^-']]}, plus:{L:[[1,'O2(g)'],[4,'H^+'],[4,'e^-']],R:[[2,'H2O(l)']]}, tot:{L:[[2,'CH4O(l)'],[3,'O2(g)']],R:[[2,'CO2(g)'],[4,'H2O(l)']]}, dV:null}
];
function bcTeken(B,toon){
  const s=`<rect x="20" y="50" width="280" height="120" rx="10" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="40" y="60" width="14" height="100" fill="#555"/><rect x="266" y="60" width="14" height="100" fill="#555"/>
    <rect x="154" y="58" width="12" height="104" fill="var(--green-soft)" stroke="currentColor" stroke-dasharray="3 3"/><text x="160" y="185" text-anchor="middle" font-size="11">membraan</text>
    <text x="90" y="105" text-anchor="middle" font-size="14" font-weight="700">${svgF(B.br.replace(/\(.*\)/,''))}</text><text x="90" y="122" text-anchor="middle" font-size="11">brandstof</text>
    <text x="230" y="105" text-anchor="middle" font-size="14" font-weight="700">O<tspan baseline-shift="sub" font-size="10">2</tspan></text><text x="230" y="122" text-anchor="middle" font-size="11">zuurstof (lucht)</text>
    <path d="M47 60 V22 H273 V60" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="160" cy="22" r="13" fill="var(--surface)" stroke="currentColor" stroke-width="2"/><text x="160" y="27" text-anchor="middle" font-size="13" font-weight="700">V</text>
    <text x="47" y="200" text-anchor="middle" font-size="12">elektrode A</text><text x="273" y="200" text-anchor="middle" font-size="12">elektrode B</text>
    ${toon?`<line x1="95" y1="12" x2="135" y2="12" stroke="var(--green)" stroke-width="2.5" marker-end="url(#celp)"/><text x="115" y="9" text-anchor="middle" font-size="11" fill="var(--green)">e⁻</text>`:''}`;
  return `<svg class="celsvg" viewBox="0 0 320 210" width="320" style="max-width:100%;height:auto" role="img" aria-label="Brandstofcel"><defs><marker id="celp" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--green)"/></marker></defs><g fill="currentColor">${s}</g></svg>`;
}
function bcMaak(){
  const B=pick(BC), sit=`<p class="zsit">Een ${h(B.naam)}. Bij elektrode A komt de brandstof binnen, bij elektrode B zuurstof.</p><div class="bbfig">${bcTeken(B)}</div>`, sl=['a','b','c','d'];
  const halfMC=(ask,goed,fout,u)=>{ const gz=new Set(), meng=shuffle([goed,...fout].filter(x=>{ const t=bbVergTekst(x.L,x.R); if(gz.has(t)) return false; gz.add(t); return true; })), lbl={}; let g=''; meng.forEach((x,i)=>{ lbl[sl[i]]=rxHalfHTML(x); if(x===goed) g=sl[i]; }); const st=bbMC(ask,'',g,sl.slice(0,meng.length).filter(x=>x!==g),u,lbl); st.opts=sl.slice(0,meng.length); return st; };
  const ander=BC.find(x=>x!==B&&x.br===B.br)||BC[0];
  const steps=[
    bbMC('Welke elektrode is de negatieve pool?','','A',['B'],'De brandstof is de <b>reductor</b>: die staat elektronen af. Daar is de <b>negatieve pool</b> (A). Zuurstof is de oxidator en reageert aan de positieve pool (B).',{A:'Elektrode A (brandstof)',B:'Elektrode B (zuurstof)'}),
    halfMC('Wat is de halfreactie aan de negatieve pool?',B.min,[{L:B.min.R,R:B.min.L},ander.min!==B.min?ander.min:{L:B.plus.R,R:B.plus.L}],`De brandstof staat elektronen af. Met ${bbF(B.ion)} in het elektrolyt: ${rxHalfHTML(B.min)}`),
    halfMC('Wat is de halfreactie aan de positieve pool?',B.plus,[{L:B.plus.R,R:B.plus.L},ander.plus!==B.plus?ander.plus:{L:B.min.R,R:B.min.L}],`Zuurstof neemt elektronen op${B.ion==='H^+'?', samen met H⁺ (BINAS 48, +1,23 V)':', samen met water (BINAS 48, +0,40 V)'}: ${rxHalfHTML(B.plus)}`),
    halfMC('Wat is de totaalreactie?',B.tot,[{L:[...B.min.L,...B.plus.L],R:[...B.min.R,...B.plus.R]},{L:B.tot.R,R:B.tot.L}],`Maak de elektronen gelijk en tel op. Alles wat links en rechts staat valt weg: ${rxHalfHTML(B.tot)}`),
    bbMC(`Welke kant op beweegt ${B.ion==='H^+'?'H⁺':'OH⁻'} door het membraan?`,'',B.ion==='H^+'?'AB':'BA',[B.ion==='H^+'?'BA':'AB'],
      B.ion==='H^+'?'H⁺ ontstaat bij A (negatieve pool) en wordt gebruikt bij B: H⁺ gaat <b>van A naar B</b>.':'OH⁻ ontstaat bij B (positieve pool) en wordt gebruikt bij A: OH⁻ gaat <b>van B naar A</b>.',{AB:'Van A naar B',BA:'Van B naar A'})
  ];
  if(B.dV) steps.push(bbStap('getal',{ask:'Bereken de bronspanning van deze cel met BINAS 48.',big:'',dec:2,fields:[['ΔV',B.dV,0.005,'V','ΔV = V₀(oxidator) − V₀(reductor).']],
    uitleg:B.ion==='H^+'?'ΔV = V₀(O₂/H₂O) − V₀(H⁺/H₂) = 1,23 − 0,00 = <b>1,23 V</b>.':'ΔV = V₀(O₂/OH⁻) − V₀(H₂O/H₂) = 0,40 − (−0,83) = <b>1,23 V</b>.'}));
  return {soort:'cel', key:'bc'+B.naam, sit, steps};
}

bbRegistreer({
  rdeelt:{maak:()=>rxMaak('rdeelt'), ronde:6, tegel:'Cu^2+'},
  rsterk:{maak:()=>rxMaak('rsterk'), ronde:5, tegel:'V0'},
  rhalf:{maak:()=>rxMaak('rhalf'), ronde:4, tegel:'e^-'},
  rtot:{maak:()=>rxMaak('rtot'), ronde:4, tegel:'2e^-'},
  hfa:{maak:()=>hfMaak('hfa'), ronde:6, tegel:'H^+'},
  hfb:{maak:()=>hfMaak('hfb'), ronde:6, tegel:'H2O'},
  hfc:{maak:()=>hfMaak('hfc'), ronde:5, tegel:'OH^-'},
  elpool:{maak:()=>Math.random()<0.3?(()=>{ const [v,g,f,u]=pick(EL_KENNIS); return {soort:'el',key:v,steps:[bbMC(v,'',g,f,u)]}; })():elMaak('elpool'), ronde:6, tegel:'−'},
  elreac:{maak:()=>elMaak('elreac'), ronde:4, tegel:'Cu'},
  elaant:{maak:()=>elMaak('elaant'), ronde:4, tegel:'Ni'},
  celbouw:{maak:()=>celMaak('celbouw'), ronde:4, tegel:'Zn'},
  celreac:{maak:()=>celMaak('celreac'), ronde:4, tegel:'ΔV'},
  bcel:{maak:()=>celMaak('bcel'), ronde:3, tegel:'H2'}
});
R3X.help.redox5=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  ${stepsHTML([['Deeltjes','Schrijf alle deeltjes op. Opgeloste zouten en zuren als ionen, en vergeet H₂O niet.'],['Sterkste oxidator en reductor','BINAS 48: de sterkste oxidator staat het hoogst (links), de sterkste reductor het laagst (rechts).'],['Verloopt het?','Alleen als V₀(oxidator) > V₀(reductor).'],['Halfreacties','Oxidator: regel overnemen. Reductor: regel omdraaien.'],['Elektronen gelijk','Vermenigvuldig de halfreacties tot evenveel e⁻, tel op en streep weg wat links en rechts staat.']])}
  <p class="help">Voorbeeld: zink in kopersulfaatoplossing. Cu²⁺ + 2 e⁻ → Cu(s) en Zn(s) → Zn²⁺ + 2 e⁻, samen: Cu²⁺ + Zn(s) → Cu(s) + Zn²⁺. In BINAS 48 staat H⁺: dat is hetzelfde als H₃O⁺.</p></div>`;
R3X.help.half5=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  ${stepsHTML([['Andere atomen','Maak eerst de atomen behalve O en H kloppend.'],['Zuurstof','Te weinig O aan een kant? Zet daar H₂O bij.'],['Waterstof','Zuur milieu: maak H kloppend met H⁺. Basisch milieu: gebruik OH⁻ en H₂O.'],['Lading','Maak de lading gelijk met elektronen (e⁻).']])}
  <p class="help">Voorbeeld: MnO₄⁻ → Mn²⁺ in zuur milieu: MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O. Controleer: links lading −1 + 8 − 5 = +2, rechts +2.</p></div>`;
R3X.help.elys5=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  <p class="help">Bij een <b>elektrolyse</b> dwingt een stroombron een redoxreactie af. Aan de <b>negatieve elektrode</b> reageert de sterkste oxidator, aan de <b>positieve elektrode</b> de sterkste reductor.</p>
  <p class="help">Koolstof en platina zijn <b>onaantastbaar</b>. Een andere metalen positieve elektrode kan zelf de sterkste reductor zijn: dan lost het metaal op (zo zuiver je koper of vernikkel je een voorwerp).</p>
  <p class="help">Let op: SO₄²⁻ en NO₃⁻ (zonder H⁺) tellen niet als oxidator. Water kan oxidator én reductor zijn.</p></div>`;
R3X.help.cel5=()=>`<div class="panel calc-help"><h2 class="section-h">Zo zit het</h2>
  <p class="help">In een <b>elektrochemische cel</b> verloopt een redoxreactie vanzelf, gescheiden in twee halfcellen. De reductor reageert aan de <b>negatieve pool</b>, de oxidator aan de <b>positieve pool</b>. Elektronen gaan door de draad van − naar +.</p>
  <p class="help">De <b>zoutbrug</b> houdt beide vaten neutraal: negatieve ionen gaan naar de negatieve pool, positieve ionen naar de positieve pool.</p>
  <p class="help"><b>Bronspanning</b>: ΔV = V₀(oxidator) − V₀(reductor). Zink en koper: 0,34 − (−0,76) = 1,10 V.</p>
  <p class="help">Een <b>brandstofcel</b> krijgt steeds nieuwe brandstof (reductor, negatieve pool) en zuurstof (oxidator, positieve pool).</p></div>`;
