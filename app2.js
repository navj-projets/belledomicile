/* BelleDomicile · app2.js (partie 2 sur 4) : accueil, services, fiche professionnelle, profil, aide */
/* ============ ACCUEIL ============ */
const proBanner=()=>{const p=S.pro;
 if(!p)return `<div class="card warn"><h3>Termine ton profil</h3><p class="mu">Tu dois compléter ton profil pour apparaître et recevoir des demandes.</p><button class="btn" onclick="go('prowiz')">Compléter mon profil</button></div>`;
 const m={attente:['wait',"Profil en vérification. Nous te contactons sur WhatsApp pour vérifier ta pièce d'identité."],refuse:['no','Profil refusé. Contacte-nous pour comprendre pourquoi.'],suspendu:['no','Profil suspendu. Contacte-nous.']}[p.statut];
 return m?`<div class="card warn"><span class="badge ${m[0]}">${p.statut=='attente'?'En vérification':'Non actif'}</span><p>${esc(m[1])}</p></div>`:''};
const clientHome=()=>`<div class="pad sec"><button class="btn g full" onclick="startDemande()">✨ Demander un service</button></div>
 <div class="pad sec"><h3>Services populaires</h3>${C.services.map((s,i)=>`<span class="chip" onclick="startDemande(${i})">${esc(s)}</span>`).join('')}</div>
 <div class="card"><h3>Comment ça marche</h3><p>1. Tu décris ton besoin.</p><p>2. Les professionnelles vérifiées te font des propositions.</p><p>3. Tu choisis, elle vient chez toi avant 17h.</p><p>4. Tu paies directement la professionnelle et tu laisses un avis.</p></div>
 <div class="pad"><button class="btn o full" onclick="go('services')">Voir les professionnelles</button></div>`;
const proHome=()=>`<div class="pad sec"><button class="btn g full" onclick="go('demandes')">📋 Voir les demandes</button><button class="btn o full" onclick="go('prowiz')">Mon profil et mes services</button></div>
 <div class="card"><h3>Pour bien réussir</h3><p>• Mets de belles photos de tes réalisations.</p><p>• Réponds vite aux demandes.</p><p>• Fixe ton prix avant le service et ne le change pas sur place.</p><p>• Termine tes rendez-vous avant 17h.</p></div>`;
const safeCard=()=>`<div class="card soft"><h3>🛡️ Ta sécurité</h3><p class="mu">Services de 8h à 17h. Tu peux prévenir un proche et partager ta position à chaque rendez-vous.</p><button class="btn o s" onclick="go('aide')">Aide et sécurité</button></div>`;
V.home=()=>{const me=S.me,pro=me.role=='pro';
 return `<div class="hero"><p style="opacity:.85">Bonjour</p><h2>${esc(me.prenom)} 👋</h2><p>${pro?'Prête à recevoir de nouvelles clientes ?':"De quel service as-tu besoin aujourd'hui ?"}</p></div>
 ${pro?proBanner():''}${pro?proHome():clientHome()}${safeCard()}`};

/* ============ SERVICES : les professionnelles ============ */
const SF={commune:'',service:''};let PC={t:0,l:[]};
async function loadPros(){if(Date.now()-PC.t<60000&&PC.l.length)return PC.l;PC={t:Date.now(),l:await API.q('pros',[['statut','==','ok']],60)};return PC.l}
const minPrix=p=>(p.services||[]).reduce((m,s)=>Math.min(m,s.p),Infinity);
V.services=async()=>{const all=await loadPros();
 const l=all.filter(p=>(!SF.commune||(p.communes||[]).includes(SF.commune))&&(!SF.service||(p.services||[]).some(s=>s.n==SF.service)));
 return `${bar('Services',false)}<div class="card"><select id="fc" onchange="SF.commune=this.value;render()"><option value="">Toutes les communes</option>${C.communes.map(c=>`<option${SF.commune==c?' selected':''}>${esc(c)}</option>`).join('')}</select>
 <select id="fs" onchange="SF.service=this.value;render()"><option value="">Tous les services</option>${C.services.map(s=>`<option${SF.service==s?' selected':''}>${esc(s)}</option>`).join('')}</select></div>
 ${l.length?l.map(p=>`<div class="card tap" onclick="go('prodetail','${esc(p.id)}')"><div class="row" style="justify-content:flex-start;gap:12px">${avaHtml(p)}<div style="flex:1"><h3>${esc(p.prenom)} ${esc(p.ini||'')}.</h3><p class="mu">${esc((p.communes||[]).join(', '))}</p>${isFinite(minPrix(p))?`<p class="mu">À partir de <b>${fmt(minPrix(p))}</b></p>`:''}</div><span style="font-size:26px;color:var(--mu)">›</span></div><div>${(p.services||[]).slice(0,3).map(s=>`<span class="badge">${esc(s.n)}</span>`).join(' ')}</div></div>`).join(''):'<div class="card c mu">Aucune professionnelle pour ces critères pour le moment.<br>Les premières arrivent bientôt.</div>'}`};
V.prodetail=async id=>{
 const[p,gal,av]=await Promise.all([API.get('pros',id),API.get('galeries',id).catch(()=>null),API.q('avis',[['proUid','==',id]],20).catch(()=>[])]);
 if(!p)return `${bar('Professionnelle')}<div class="card"><p>Profil introuvable.</p></div>`;
 const ph=(gal&&gal.photos)||[],note=av.length?av.reduce((s,a)=>s+a.note,0)/av.length:0;
 return `${bar(p.prenom+' '+(p.ini||'')+'.')}<div class="card c">${avaHtml(p,true)}<h2 style="margin-top:8px">${esc(p.prenom)} ${esc(p.ini||'')}.</h2>
 <span class="badge ok">✓ Identité vérifiée</span>${av.length?`<p><span class="stars">${'★'.repeat(Math.round(note))}${'☆'.repeat(5-Math.round(note))}</span><br><span class="mu">${note.toFixed(1)} · ${av.length} avis</span></p>`:'<p class="mu">Pas encore d\'avis</p>'}
 <p class="mu">${esc((p.communes||[]).join(', '))}${p.quartiers?' · '+esc(p.quartiers):''}</p>${p.bio?`<p>${esc(p.bio)}</p>`:''}</div>
 <div class="card"><h3>Ses services</h3>${(p.services||[]).map(s=>`<div class="row ln"><span>${esc(s.n)}</span><b>${fmt(s.p)}</b></div>`).join('')}</div>
 <div class="card"><h3>Disponibilités</h3><p>${esc((p.jours||[]).join(', ')||'À préciser')} · jusqu'à ${esc(p.fin||'17:00')}</p><p class="mu">${p.domicile?'Se déplace à domicile. ':''}${p.salon?'Reçoit aussi chez elle.':''}</p></div>
 ${ph.length?`<div class="pad"><h3>Ses réalisations</h3></div><div class="gal" id="gal">${ph.map(x=>`<img src="${esc(x)}" alt="" loading="lazy">`).join('')}</div><div class="nav2"><button class="btn o s" onclick="galGo(-1)">Précédent</button><button class="btn o s" onclick="galGo(1)">Suivant</button></div>`:''}
 ${av.length?`<div class="card"><h3>Avis</h3>${av.map(a=>`<div class="ln"><span class="stars" style="font-size:16px">${'★'.repeat(a.note)}</span> <b>${esc(a.prenom||'')}</b><p class="mu">${esc(a.texte||'')}</p></div>`).join('')}</div>`:''}
 <div class="pad">${S.me.role=='client'?'<button class="btn g full" onclick="startDemande()">Faire une demande</button>':''}<button class="btn o full" onclick="run(()=>signaler('${esc(id)}'))">Signaler ce profil</button></div>`};
function galGo(d){const e=$('#gal');if(e)e.scrollBy({left:d*e.clientWidth*.8,behavior:'smooth'})}
async function signaler(cible){const m=prompt('Décris le problème (comportement, faux profil, danger…)');if(!m||m.trim().length<5)return;
 await fs.collection('signalements').add({uid:S.u.uid,cible:cible||'',motif:m.trim().slice(0,300),ts:Date.now()});toast('Merci. Nous allons vérifier.')}

/* ============ PROFIL ============ */
V.profil=()=>{const me=S.me,pro=me.role=='pro',p=S.pro;
 return `${bar('Profil',false)}<div class="card c">${avaHtml(p&&p.photo?p:me,true)}<h2 style="margin-top:8px">${esc(me.prenom)} ${esc(me.nom)}</h2><p class="mu">${esc(S.u.email)}</p>
 <span class="badge">${pro?'Professionnelle':'Cliente'}</span>${pro&&p?` <span class="badge ${p.statut=='ok'?'ok':p.statut=='attente'?'wait':'no'}">${{ok:'Vérifiée',attente:'En vérification',refuse:'Refusée',suspendu:'Suspendue'}[p.statut]||''}</span>`:''}</div>
 <div class="card"><h3>Mes informations</h3><input id="pt" type="tel" maxlength="19" placeholder="Mon numéro WhatsApp" value="${esc(me.tel)}">
 <select id="pc">${C.communes.map(c=>`<option${me.commune==c?' selected':''}>${esc(c)}</option>`).join('')}</select>
 <h3 style="margin-top:12px">Mon contact de confiance</h3><p class="mu">Il reçoit sur WhatsApp les infos de tes rendez-vous et ta position quand tu appuies sur les boutons de sécurité. Il reste privé.</p>
 <input id="pn" maxlength="40" placeholder="Son nom" value="${esc(me.contactNom)}"><input id="pcn" type="tel" maxlength="19" placeholder="Son numéro WhatsApp" value="${esc(me.contactTel)}">
 <button class="btn full" onclick="run(saveProfil)">Enregistrer</button></div>
 ${pro?'<div class="card"><button class="btn o full" onclick="go(\'prowiz\')">Modifier mon profil et mes services</button></div>':''}
 <div class="card"><button class="btn o full" onclick="go('aide')">Aide et sécurité</button><button class="btn o full" onclick="go('charte')">La charte</button><button class="btn o full" onclick="run(()=>signaler(''))">Signaler un problème</button></div>
 ${S.admin?'<div class="card"><button class="btn g full" onclick="go(\'admin\')">Espace administrateur</button></div>':''}
 <div class="pad"><button class="btn o full" onclick="logout()">Se déconnecter</button></div>`};
async function saveProfil(){const p={tel:g('pt'),commune:g('pc'),contactNom:g('pn'),contactTel:g('pcn')};
 if(p.tel.replace(/\D/g,'').length<8)return toast('Numéro WhatsApp invalide');
 await fs.collection('users').doc(S.u.uid).update(p);Object.assign(S.me,p);toast('Enregistré')}

/* ============ AIDE ET CHARTE ============ */
V.aide=()=>`${bar('Aide et sécurité')}
 <div class="card"><h3>Avant le rendez-vous</h3><p>• Vérifie que la professionnelle a le badge « Identité vérifiée ».</p><p>• Ne donne ton adresse qu'une fois la professionnelle choisie.</p><p>• Prévois le rendez-vous avant 17h.</p></div>
 <div class="card"><h3>Pendant le rendez-vous</h3><p>• Reçois-la dans un lieu normal de la maison, avec d'autres personnes si possible.</p><p>• Les boutons « Je pars », « Je suis arrivée » et « Terminé » préviennent ton proche avec ta position.</p><p>• Tu peux arrêter à tout moment si tu ne te sens pas en sécurité.</p></div>
 <div class="card warn"><h3>En cas de danger</h3><p>Pars, mets-toi en sécurité et appelle les secours (police, SAMU). Ensuite, signale le problème depuis l'application ou écris-nous.</p></div>
 <div class="card"><h3>Besoin d'aide ?</h3><a class="btn" target="_blank" rel="noopener" href="${wa(C.tel,'Bonjour, j\'ai besoin d\'aide sur '+C.nom)}">WhatsApp</a><a class="btn o" href="tel:${esc(C.tel)}">Appeler</a></div>`;
V.charte=()=>`${bar('La charte')}
 <div class="card"><h3>Horaires</h3><p>• Les services à domicile se font de 8h à 17h.</p><p>• Aucun déplacement après 17h. Le dernier rendez-vous doit se terminer avant 17h.</p></div>
 <div class="card"><h3>Pour les professionnelles</h3><p>1. Mon identité est vérifiée avant d'apparaître sur la plateforme.</p><p>2. Je confirme chaque rendez-vous avec la cliente avant de me déplacer.</p><p>3. Je partage ma position avec un proche pendant mon déplacement et le service.</p><p>4. Je fixe le prix avant le service et je ne le change pas sur place.</p><p>5. Je peux refuser ou quitter un rendez-vous à tout moment si je ne me sens pas en sécurité, sans aucune pénalité.</p><p>6. Je respecte l'hygiène et j'utilise du matériel propre.</p></div>
 <div class="card"><h3>Pour les clients</h3><p>1. Je donne mon vrai nom et mon numéro de téléphone.</p><p>2. Je donne mon adresse seulement après avoir choisi la professionnelle.</p><p>3. Je la reçois dans un lieu normal de la maison, avec d'autres personnes présentes si possible.</p><p>4. Je respecte la professionnelle : aucun geste, aucune parole et aucune proposition déplacés.</p><p>5. Je paie le prix convenu à la fin du service (Wave ou espèces), sans pression.</p><p>6. Je préviens au moins 2 heures avant si j'annule. Je peux informer un proche du rendez-vous.</p></div>
 <div class="card"><h3>Interdit pour tous</h3><p>Harcèlement, violence, menaces, vol, alcool ou drogue pendant le service, demande de rester après 17h, utilisation de photos sans accord.</p><h3 style="margin-top:10px">Sanctions</h3><p>Avertissement, suspension ou exclusion définitive. Les faits graves entraînent une suspension immédiate. Nous conseillons de porter plainte auprès des autorités.</p></div>`;
/* FIN app2.js */
