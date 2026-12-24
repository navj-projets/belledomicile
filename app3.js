/* BelleDomicile · app3.js (partie 3 sur 4) : demandes, propositions, rendez-vous et sécurité */
const nf=()=>`${bar('Introuvable')}<div class="card"><p>Cet élément n'existe plus.</p><button class="btn" onclick="go('home')">Accueil</button></div>`;
const hh=h=>String(h||'').replace(':','h');
const ST={ouverte:['wait','Ouverte'],choisie:['ok','Professionnelle choisie'],terminee:['','Terminée'],annulee:['no','Annulée']};
const stBadge=s=>`<span class="badge ${(ST[s]||[''])[0]}">${(ST[s]||['',s])[1]}</span>`;
const dCard=d=>`<div class="card tap" onclick="go('demande','${esc(d.id)}')"><div class="row"><b>${esc(d.service)}</b>${stBadge(d.statut)}</div><p class="mu">${esc(d.commune)} · ${esc(d.quartier)}</p><p class="mu">${esc(dfull(d.jour))} à ${hh(d.heure)}${d.budget?' · budget '+fmt(d.budget):''}</p></div>`;

/* ============ NOUVELLE DEMANDE (3 étapes) ============ */
let DW=null,DT='open',CTX=null;
function startDemande(i){
 if(S.me.role!='client')return toast('Seuls les comptes clients peuvent faire une demande');
 DW={step:1,d:{service:typeof i=='number'?C.services[i]:C.services[0],commune:S.me.commune||C.communes[0],quartier:'',jour:'',heure:C.heures[2],budget:'',notes:'',tel:S.me.tel||'',adresse:''}};go('dnew')}
V.dnew=()=>{if(!DW)return nf();const d=DW.d;
 const top=`${bar('Nouvelle demande')}${wizbar(DW.step,3)}`;
 if(DW.step==1)return `${top}<div class="card"><h3>Que veux-tu ?</h3>
  <select id="ds">${C.services.map(s=>`<option${d.service==s?' selected':''}>${esc(s)}</option>`).join('')}</select>
  <select id="dc">${C.communes.map(c=>`<option${d.commune==c?' selected':''}>${esc(c)}</option>`).join('')}</select>
  <input id="dq" maxlength="60" placeholder="Ton quartier (ex. Dokui, Vridi…) *" value="${esc(d.quartier)}"></div>
  <div class="pad"><button class="btn full" onclick="dwNext()">Suivant</button></div>`;
 if(DW.step==2)return `${top}<div class="card"><h3>Quand ?</h3><p class="mu">Les rendez-vous se font de 8h à 17h : le service doit se terminer avant 17h.</p>
  <span class="lbl">Date</span><input id="dj" type="date" min="${new Date().toISOString().slice(0,10)}" value="${esc(d.jour)}">
  <span class="lbl">Heure de début</span><select id="dh">${C.heures.map(h=>`<option value="${h}"${d.heure==h?' selected':''}>${hh(h)}</option>`).join('')}</select>
  <input id="db" type="number" min="0" inputmode="numeric" placeholder="Ton budget en FCFA (facultatif)" value="${esc(d.budget)}">
  <textarea id="dn" rows="3" maxlength="300" placeholder="Précisions (style souhaité, longueur, nombre de personnes…)">${esc(d.notes)}</textarea></div>
  <div class="pad"><button class="btn full" onclick="dwNext()">Suivant</button><button class="btn o full" onclick="dwPrev()">Précédent</button></div>`;
 return `${top}<div class="card"><h3>Pour que la professionnelle te trouve</h3><p class="mu">Ton numéro et ton adresse précise ne sont visibles que de la professionnelle <b>que tu auras choisie</b>.</p>
  <input id="dt" type="tel" maxlength="19" placeholder="Ton numéro WhatsApp *" value="${esc(d.tel)}"><textarea id="da" rows="2" maxlength="200" placeholder="Adresse précise et repère *">${esc(d.adresse)}</textarea>
  <label class="rd"><input type="checkbox" id="dok"> Je comprends que le rendez-vous doit se terminer avant 17h et que je dois la recevoir dans un lieu normal de la maison.</label></div>
  <div class="pad"><button class="btn g full" onclick="run(dwSend)">Envoyer ma demande</button><button class="btn o full" onclick="dwPrev()">Précédent</button></div>`};
function dwKeep(){const d=DW.d;
 if(DW.step==1){d.service=g('ds');d.commune=g('dc');d.quartier=g('dq')}
 else if(DW.step==2){d.jour=g('dj');d.heure=g('dh');d.budget=g('db');d.notes=g('dn')}
 else{d.tel=g('dt');d.adresse=g('da')}}
function dwNext(){dwKeep();const d=DW.d;
 if(DW.step==1&&d.quartier.length<2)return toast('Indique ton quartier');
 if(DW.step==2){const t=d.jour?new Date(d.jour+'T00:00:00').getTime():0,n=new Date();n.setHours(0,0,0,0);if(!t||t<n.getTime())return toast('Choisis une date à venir')}
 DW.step++;render();scrollTo(0,0)}
function dwPrev(){dwKeep();DW.step--;render()}
async function dwSend(){dwKeep();const d=DW.d;
 if(d.tel.replace(/\D/g,'').length<8)return toast('Entre ton numéro WhatsApp');
 if(d.adresse.length<5)return toast('Entre ton adresse précise');
 if(!chk('dok'))return toast('Confirme la règle de 17h');
 const ref=fs.collection('demandes').doc(),b=fs.batch();
 b.set(ref,{uid:S.u.uid,prenom:S.me.prenom,service:d.service,commune:d.commune,quartier:d.quartier,jour:new Date(d.jour+'T00:00:00').getTime(),heure:d.heure,budget:Number(d.budget)||0,notes:d.notes,statut:'ouverte',choisie:'',ts:Date.now()});
 b.set(fs.collection('contacts').doc(ref.id),{uidClient:S.u.uid,tel:d.tel,adresse:d.adresse,choisie:''});
 await b.commit();DW=null;toast('Demande envoyée !');go('demande',ref.id,true)}

/* ============ LISTE DES DEMANDES (onglet) ============ */
V.demandes=async()=>{
 if(S.me.role=='client'){const l=(await API.q('demandes',[['uid','==',S.u.uid]],50)).sort((a,b)=>b.ts-a.ts);
  return `${bar('Mes demandes',false)}<div class="pad sec"><button class="btn g full" onclick="startDemande()">+ Nouvelle demande</button></div>${l.length?l.map(dCard).join(''):'<div class="card c mu">Aucune demande pour le moment.</div>'}`}
 if(!S.pro||S.pro.statut!='ok')return `${bar('Demandes',false)}<div class="card warn"><p>Les demandes sont visibles dès que ton profil est vérifié.</p><button class="btn" onclick="go('${S.pro?'home':'prowiz'}')">${S.pro?'Voir mon statut':'Compléter mon profil'}</button></div>`;
 const n=new Date();n.setHours(0,0,0,0);
 const l=DT=='open'?(await API.q('demandes',[['statut','==','ouverte']],100)).filter(d=>(S.pro.communes||[]).includes(d.commune)&&d.jour>=n.getTime()).sort((a,b)=>a.jour-b.jour)
  :(await API.q('demandes',[['choisie','==',S.u.uid]],50)).sort((a,b)=>b.ts-a.ts);
 return `${bar('Demandes',false)}<div class="pad sec"><span class="chip${DT=='open'?' on':''}" onclick="DT='open';render()">Demandes ouvertes</span><span class="chip${DT!='open'?' on':''}" onclick="DT='missions';render()">Mes missions</span></div>
 ${l.length?l.map(dCard).join(''):`<div class="card c mu">${DT=='open'?'Aucune demande ouverte dans tes communes pour le moment.':'Aucune mission pour le moment.'}</div>`}`};

/* ============ DÉTAIL D'UNE DEMANDE ============ */
const dInfo=d=>`<div class="card"><div class="row"><h3>${esc(d.service)}</h3>${stBadge(d.statut)}</div><p>${esc(d.commune)} · ${esc(d.quartier)}</p><p>${esc(dfull(d.jour))} à ${hh(d.heure)}</p>${d.budget?`<p>Budget : <b>${fmt(d.budget)}</b></p>`:''}${d.notes?`<p class="mu">${esc(d.notes)}</p>`:''}<p class="mu">Demande de ${esc(d.prenom)}</p></div>`;
V.demande=async id=>{const d=await API.get('demandes',id);if(!d)return nf();
 return `${bar('Demande')}${dInfo(d)}${d.uid==S.u.uid?await dClient(d):await dPro(d)}`};
const safeBtns=k=>k=='pro'?`<button class="btn s" onclick="safe('depart')">Je pars</button><button class="btn s" onclick="safe('arrivee')">Je suis arrivée</button><button class="btn s" onclick="safe('fin')">Service terminé</button>`
 :`<button class="btn s" onclick="safe('rdv')">Prévenir mon proche</button><button class="btn s" onclick="safe('fin')">Tout s'est bien passé</button>`;
async function dClient(d){
 if(d.statut=='ouverte'){const pr=await API.q('propositions',[['did','==',d.id],['uidClient','==',S.u.uid]],30);
  return `<div class="pad"><h3>Propositions (${pr.length})</h3></div>${pr.length?pr.map(p=>`<div class="card"><div class="row"><b>${esc(p.prenom)}</b><b>${fmt(p.prix)}</b></div>${p.message?`<p class="mu">${esc(p.message)}</p>`:''}<button class="btn o s" onclick="go('prodetail','${esc(p.proUid)}')">Voir son profil</button><button class="btn s" onclick="if(confirm('Choisir ${esc(p.prenom)} ? Ton adresse lui sera communiquée.'))run(()=>dChoose('${esc(d.id)}','${esc(p.proUid)}'))">Choisir</button></div>`).join(''):'<div class="card c mu">Pas encore de proposition. Les professionnelles de ta commune voient ta demande.</div>'}
  <div class="pad"><button class="btn o full" onclick="if(confirm('Annuler cette demande ?'))run(()=>dCancel('${esc(d.id)}'))">Annuler la demande</button></div>`}
 if(d.statut=='annulee')return '';
 const p=await API.get('propositions',d.id+'_'+d.choisie),av=d.statut=='terminee'?await API.get('avis',d.id).catch(()=>null):null;
 CTX=p?{role:'client',service:d.service,jour:d.jour,heure:d.heure,nom:p.prenom,tel:p.tel}:null;
 return `${p?`<div class="card"><h3>Ta professionnelle</h3><p><b>${esc(p.prenom)}</b> · ${fmt(p.prix)}</p><a class="btn" href="tel:${esc(p.tel)}">Appeler</a><a class="btn o" target="_blank" rel="noopener" href="${wa(p.tel,'Bonjour '+p.prenom+', je suis '+S.me.prenom+' ('+C.nom+').')}">WhatsApp</a><button class="btn o s" onclick="go('prodetail','${esc(p.proUid)}')">Son profil</button></div>
  <div class="card soft"><h3>🛡️ Ma sécurité</h3><p class="mu">Prévenir ton proche lui envoie le rendez-vous et ta position.</p>${safeBtns('client')}</div>`:''}
 ${d.statut=='choisie'?`<div class="card"><h3>Le service est terminé ?</h3><p class="mu">Paie la professionnelle directement (Wave ou espèces), puis donne ton avis.</p>${rateForm()}<button class="btn g full" onclick="run(()=>dFinish('${esc(d.id)}','${esc(d.choisie)}'))">Terminer et envoyer mon avis</button></div>`:''}
 ${d.statut=='terminee'?(av?`<div class="card c"><p class="stars">${'★'.repeat(av.note)}</p><p class="mu">Merci pour ton avis.</p></div>`:`<div class="card"><h3>Donne ton avis</h3>${rateForm()}<button class="btn g full" onclick="run(()=>dRate('${esc(d.id)}','${esc(d.choisie)}'))">Envoyer mon avis</button></div>`):''}`}
const rateForm=()=>`<select id="rn"><option value="5">★★★★★ Excellent</option><option value="4">★★★★ Très bien</option><option value="3">★★★ Bien</option><option value="2">★★ Moyen</option><option value="1">★ Mauvais</option></select><textarea id="rt" rows="2" maxlength="200" placeholder="Ton commentaire (facultatif)"></textarea>`;
async function dChoose(did,pro){const b=fs.batch();
 b.update(fs.collection('demandes').doc(did),{choisie:pro,statut:'choisie'});b.update(fs.collection('contacts').doc(did),{choisie:pro});
 await b.commit();toast('Professionnelle choisie');render()}
async function dCancel(did){await fs.collection('demandes').doc(did).update({statut:'annulee'});toast('Demande annulée');go('demandes',null,true)}
async function dRate(did,pro){await fs.collection('avis').doc(did).set({did,proUid:pro,uid:S.u.uid,prenom:S.me.prenom,note:Number(g('rn'))||5,texte:g('rt'),ts:Date.now()});toast('Merci pour ton avis !');render()}
async function dFinish(did,pro){await fs.collection('demandes').doc(did).update({statut:'terminee'});await dRate(did,pro)}
async function dPro(d){
 if(d.choisie==S.u.uid){const c=await API.get('contacts',d.id);
  CTX=c?{role:'pro',service:d.service,jour:d.jour,heure:d.heure,nom:d.prenom,tel:c.tel,adresse:c.adresse}:null;
  return c?`<div class="card"><h3>Ta cliente</h3><p><b>${esc(d.prenom)}</b></p><p>${esc(c.adresse)}</p><a class="btn" href="tel:${esc(c.tel)}">Appeler</a><a class="btn o" target="_blank" rel="noopener" href="${wa(c.tel,'Bonjour '+d.prenom+', je suis '+S.me.prenom+' ('+C.nom+'), pour votre rendez-vous.')}">WhatsApp</a></div>
   <div class="card soft"><h3>🛡️ Ma sécurité</h3><p class="mu">Ces boutons préviennent ton contact de confiance avec ta position. Fin du rendez-vous avant 17h.</p>${safeBtns('pro')}</div>`:''}
 if(d.statut!='ouverte')return `<div class="card c mu">Cette demande n'est plus disponible.</div>`;
 if(!S.pro||S.pro.statut!='ok')return `<div class="card warn"><p>Tu pourras proposer tes services dès que ton profil sera vérifié.</p></div>`;
 const mine=await API.get('propositions',d.id+'_'+S.u.uid);
 if(mine)return `<div class="card"><h3>Ta proposition</h3><p><b>${fmt(mine.prix)}</b></p>${mine.message?`<p class="mu">${esc(mine.message)}</p>`:''}<p class="mu">Si la cliente te choisit, tu verras son adresse ici.</p><button class="btn o s" onclick="run(()=>dUnpropose('${esc(d.id)}'))">Retirer ma proposition</button></div>`;
 return `<div class="card"><h3>Proposer mes services</h3><input id="pp" type="number" min="0" inputmode="numeric" placeholder="Mon prix en FCFA *" value="${d.budget||''}"><textarea id="pm" rows="2" maxlength="200" placeholder="Un mot pour la cliente (facultatif)"></textarea>
  <p class="mu">Fixe ton prix avant le service : tu ne pourras pas le changer sur place.</p><button class="btn full" onclick="run(()=>dPropose('${esc(d.id)}','${esc(d.uid)}'))">Envoyer ma proposition</button></div>`}
async function dPropose(did,uidClient){const prix=Number(g('pp'));if(!(prix>0))return toast('Entre ton prix');
 await fs.collection('propositions').doc(did+'_'+S.u.uid).set({did,proUid:S.u.uid,uidClient,prenom:S.me.prenom,prix,message:g('pm'),tel:S.me.tel,ts:Date.now()});toast('Proposition envoyée');render()}
async function dUnpropose(did){await fs.collection('propositions').doc(did+'_'+S.u.uid).delete();toast('Proposition retirée');render()}

/* ============ SÉCURITÉ : prévenir un proche avec la position ============ */
function sharePos(msg){const t=S.me&&S.me.contactTel;
 if(!t)return toast("Ajoute d'abord ton contact de confiance dans « Profil »");
 const send=c=>window.open(wa(t,msg+(c?`\nMa position : https://maps.google.com/?q=${c.latitude},${c.longitude}`:'')),'_blank');
 if(navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>send(p.coords),()=>send(null),{enableHighAccuracy:true,timeout:8000});else send(null)}
function safe(kind){const c=CTX;if(!c)return toast('Informations du rendez-vous indisponibles');
 const quand=`${dfull(c.jour)} à ${hh(c.heure)}`;
 const m=c.role=='pro'
  ?{depart:`🛡️ ${C.nom} : je pars pour un rendez-vous.\nService : ${c.service}, ${quand}.\nCliente : ${c.nom} (${c.tel}).\nAdresse : ${c.adresse}.`,arrivee:`✅ Je suis bien arrivée chez ${c.nom} (${c.adresse}).`,fin:'🏁 Mon rendez-vous est terminé, tout va bien.'}
  :{rdv:`🛡️ ${C.nom} : ${c.nom} (${c.tel}) vient chez moi.\nService : ${c.service}, ${quand}.`,fin:"🏁 Le rendez-vous est terminé, tout s'est bien passé."};
 sharePos(m[kind])}
/* FIN app3.js */
