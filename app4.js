/* BelleDomicile · app4.js (partie 4 sur 4) : profil professionnelle, administration, démarrage */
/* ============ PROFIL PROFESSIONNELLE (4 étapes) ============ */
let PW=null;
function startPW(){const p=S.pro||{};
 PW={step:1,photo:p.photo||'',bio:p.bio||'',communes:[...(p.communes||[S.me.commune])],quartiers:p.quartiers||'',services:(p.services||[]).map(s=>({...s})),jours:[...(p.jours||['Lun','Mar','Mer','Jeu','Ven','Sam'])],fin:p.fin||'17:00',domicile:p.domicile!==false,salon:!!p.salon,galerie:[],galLoaded:false,contactNom:S.me.contactNom||'',contactTel:S.me.contactTel||''}}
V.prowiz=async()=>{if(S.me.role!='pro')return nf();
 if(!PW)startPW();
 if(!PW.galLoaded){PW.galLoaded=true;if(S.pro){try{const gl=await API.get('galeries',S.u.uid);PW.galerie=(gl&&gl.photos)||[]}catch(e){}}}
 const w=PW,top=`${bar('Mon profil professionnel',!!S.pro)}${wizbar(w.step,4)}`;
 if(w.step==1)return `${top}<div class="card"><h3>Toi</h3><div class="c">${avaHtml({photo:w.photo,prenom:S.me.prenom},true)}</div><span class="lbl">Photo de profil (visage visible)</span><input id="wph" type="file" accept="image/*" onchange="run(pwPhoto)">
  <textarea id="wb" rows="3" maxlength="300" placeholder="Présente-toi en quelques mots (expérience, spécialités)">${esc(w.bio)}</textarea></div>
  <div class="card"><h3>Où te déplaces-tu ?</h3>${C.communes.map(c=>`<span class="chip${w.communes.includes(c)?' on':''}" onclick="pwTog('communes','${esc(c)}')">${esc(c)}</span>`).join('')}<input id="wq" maxlength="80" placeholder="Quartiers (ex. Dokui, Vridi…)" value="${esc(w.quartiers)}"></div>
  <div class="pad"><button class="btn full" onclick="pwNext()">Suivant</button></div>`;
 if(w.step==2)return `${top}<div class="card"><h3>Mes services et mes prix</h3><p class="mu">Ajoute chaque service que tu proposes, avec ton prix.</p>
  ${w.services.map((s,i)=>`<div class="row ln"><span>${esc(s.n)}<br><b>${fmt(s.p)}</b></span><button class="btn o s" onclick="pwDel(${i})">Retirer</button></div>`).join('')||'<p class="mu">Aucun service pour le moment.</p>'}
  <select id="wsn">${C.services.map(s=>`<option>${esc(s)}</option>`).join('')}</select><input id="wsp" type="number" min="0" inputmode="numeric" placeholder="Prix en FCFA"><button class="btn o full" onclick="pwAdd()">+ Ajouter ce service</button></div>
  <div class="pad"><button class="btn full" onclick="pwNext()">Suivant</button><button class="btn o full" onclick="pwPrev()">Précédent</button></div>`;
 if(w.step==3)return `${top}<div class="card"><h3>Mes disponibilités</h3>${C.jours.map(j=>`<span class="chip${w.jours.includes(j)?' on':''}" onclick="pwTog('jours','${j}')">${j}</span>`).join('')}
  <span class="lbl">Je termine mes services au plus tard à</span><select id="wf">${C.fins.map(f=>`<option value="${f}"${w.fin==f?' selected':''}>${hh(f)}</option>`).join('')}</select>
  <label class="rd"><input type="checkbox" id="wd"${w.domicile?' checked':''}> Je me déplace à domicile</label><label class="rd"><input type="checkbox" id="ws"${w.salon?' checked':''}> Je reçois aussi chez moi</label></div>
  <div class="card"><h3>Mes réalisations (${w.galerie.length}/5)</h3><div class="gal" style="padding:0">${w.galerie.map(x=>`<img src="${esc(x)}" alt="">`).join('')}</div>
  ${w.galerie.length?'<button class="btn o s" onclick="pwGalDel()">Retirer la dernière photo</button>':''}${w.galerie.length<5?'<span class="lbl">Ajouter une photo</span><input id="wg" type="file" accept="image/*" onchange="run(pwGal)">':''}</div>
  <div class="pad"><button class="btn full" onclick="pwNext()">Suivant</button><button class="btn o full" onclick="pwPrev()">Précédent</button></div>`;
 return `${top}<div class="card"><h3>Mon contact de confiance</h3><p class="mu">Il reçoit sur WhatsApp les infos de tes rendez-vous et ta position quand tu appuies sur les boutons de sécurité. Il reste privé.</p>
  <input id="wcn" maxlength="40" placeholder="Son nom *" value="${esc(w.contactNom)}"><input id="wct" type="tel" maxlength="19" placeholder="Son numéro WhatsApp *" value="${esc(w.contactTel)}"></div>
  <div class="card soft"><h3>Récapitulatif</h3><p>${w.communes.length} commune(s) · ${w.services.length} service(s) · ${w.galerie.length} photo(s)</p><p class="mu">${S.pro?'Tes modifications sont enregistrées tout de suite.':"Après l'envoi, nous te contactons sur WhatsApp pour vérifier ta pièce d'identité. Ton profil apparaît une fois validé."}</p>
  <label class="rd"><input type="checkbox" id="wch"> J'accepte la charte (services de 8h à 17h, respect, sécurité).</label></div>
  <div class="pad"><button class="btn g full" onclick="run(pwSend)">${S.pro?'Enregistrer':'Envoyer pour vérification'}</button><button class="btn o full" onclick="pwPrev()">Précédent</button></div>`};
function pwKeep(){const w=PW;
 if(w.step==1){w.bio=g('wb');w.quartiers=g('wq')}
 else if(w.step==3){w.fin=g('wf');w.domicile=chk('wd');w.salon=chk('ws')}
 else if(w.step==4){w.contactNom=g('wcn');w.contactTel=g('wct')}}
function pwTog(k,v){pwKeep();const a=PW[k],i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);render()}
function pwNext(){pwKeep();const w=PW;
 if(w.step==1&&!w.communes.length)return toast('Choisis au moins une commune');
 if(w.step==2&&!w.services.length)return toast('Ajoute au moins un service');
 if(w.step==3&&!w.jours.length)return toast('Choisis au moins un jour');
 w.step++;render();scrollTo(0,0)}
function pwPrev(){pwKeep();PW.step--;render()}
async function pwPhoto(){pwKeep();const d=await readImg($('#wph').files[0],220,.7);if(d){PW.photo=d;render()}}
function pwAdd(){pwKeep();const n=g('wsn'),p=Number(g('wsp'));
 if(!(p>0))return toast('Entre le prix');if(PW.services.some(s=>s.n==n))return toast('Service déjà ajouté');if(PW.services.length>=8)return toast('Maximum 8 services');
 PW.services.push({n,p});render()}
function pwDel(i){pwKeep();PW.services.splice(i,1);render()}
async function pwGal(){pwKeep();const d=await readImg($('#wg').files[0],640,.6);if(d){PW.galerie.push(d);render()}}
function pwGalDel(){pwKeep();PW.galerie.pop();render()}
async function pwSend(){pwKeep();const w=PW;
 if(!OK)return toast("L'application n'est pas encore connectée à sa base de données.");
 if(w.contactNom.length<2||w.contactTel.replace(/\D/g,'').length<8)return toast('Entre ton contact de confiance');
 if(!chk('wch'))return toast('Accepte la charte pour continuer');
 const uid=S.u.uid,doc={prenom:S.me.prenom,ini:(S.me.nom||'')[0]||'',photo:w.photo,bio:w.bio,communes:w.communes,quartiers:w.quartiers,services:w.services,jours:w.jours,fin:w.fin,domicile:w.domicile,salon:w.salon,statut:S.pro?S.pro.statut:'attente',ts:Date.now()};
 const b=fs.batch();
 b.set(fs.collection('pros').doc(uid),doc);
 b.set(fs.collection('galeries').doc(uid),{photos:w.galerie});
 b.update(fs.collection('users').doc(uid),{contactNom:w.contactNom,contactTel:w.contactTel});
 await b.commit();
 S.pro={...doc,id:uid};S.me.contactNom=w.contactNom;S.me.contactTel=w.contactTel;PC.t=0;PW=null;
 toast(doc.statut=='attente'?'Profil envoyé ! Nous te contactons bientôt.':'Profil enregistré');go('home',null,true)}

/* ============ ADMINISTRATION (accès réservé à adminEmail) ============ */
V.admin=async()=>{if(!S.admin)return nf();
 const[at,ok,sg]=await Promise.all([API.q('pros',[['statut','==','attente']],50),API.q('pros',[['statut','==','ok']],100),API.q('signalements',[],50)]);
 const us=await Promise.all(at.map(p=>API.get('users',p.id).catch(()=>null)));
 return `${bar('Administration')}<div class="pad sec"><h3>Professionnelles à vérifier (${at.length})</h3><p class="mu">Contacte-la sur WhatsApp, vérifie sa pièce d'identité, puis valide.</p></div>
 ${at.map((p,i)=>{const u=us[i]||{};return `<div class="card"><div class="row" style="justify-content:flex-start;gap:12px">${avaHtml(p)}<div><b>${esc(u.prenom||p.prenom)} ${esc(u.nom||'')}</b><p class="mu">${esc(u.tel||'')} · ${esc(u.commune||'')}</p></div></div>
  <p class="mu">${esc((p.communes||[]).join(', '))} · ${(p.services||[]).map(s=>esc(s.n)).join(', ')}</p>${u.tel?`<a class="btn o s" target="_blank" rel="noopener" href="${wa(u.tel,'Bonjour '+(u.prenom||'')+', c\'est '+C.nom+'. Pour valider ton profil, peux-tu m\'envoyer une photo de ta pièce d\'identité ?')}">Écrire sur WhatsApp</a>`:''}
  <button class="btn o s" onclick="go('prodetail','${esc(p.id)}')">Voir le profil</button><button class="btn s" onclick="run(()=>admPro('${esc(p.id)}','ok'))">Valider</button><button class="btn o s" onclick="run(()=>admPro('${esc(p.id)}','refuse'))">Refuser</button></div>`}).join('')||'<div class="card c mu">Aucune professionnelle en attente.</div>'}
 <div class="pad sec"><h3>Professionnelles actives (${ok.length})</h3></div>
 ${ok.map(p=>`<div class="card row"><span>${esc(p.prenom)} ${esc(p.ini||'')}. <span class="mu">· ${esc((p.communes||[]).join(', '))}</span></span><button class="btn o s" onclick="if(confirm('Suspendre ce profil ?'))run(()=>admPro('${esc(p.id)}','suspendu'))">Suspendre</button></div>`).join('')||'<div class="card c mu">Aucune.</div>'}
 <div class="pad sec"><h3>Signalements (${sg.length})</h3></div>
 ${sg.map(s=>`<div class="card"><p>${esc(s.motif)}</p><p class="mu">${s.cible?'Profil concerné : '+esc(s.cible):'Signalement général'} · ${esc(new Date(s.ts).toLocaleDateString('fr-FR'))}</p>${s.cible?`<button class="btn o s" onclick="go('prodetail','${esc(s.cible)}')">Voir le profil</button>`:''}<button class="btn o s" onclick="run(()=>admSig('${esc(s.id)}'))">Classer</button></div>`).join('')||'<div class="card c mu">Aucun signalement.</div>'}`};
async function admPro(id,st){await fs.collection('pros').doc(id).update({statut:st});PC.t=0;toast(st=='ok'?'Profil validé':st=='suspendu'?'Profil suspendu':'Profil refusé');render()}
async function admSig(id){await fs.collection('signalements').doc(id).delete();toast('Classé');render()}

/* ============ DÉMARRAGE ============ */
(function boot(){
 if(!OK){view='welcome';render()}
 else{history.replaceState({v:'boot',a:null},'');render();AU.onAuthStateChanged(onAuth);setTimeout(()=>{authRes();if(view=='boot')go('welcome',null,true)},8000)}
})();
window.BD_OK=true;
/* FIN app4.js */
