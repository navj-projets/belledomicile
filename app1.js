/* BelleDomicile · app1.js (partie 1 sur 4) : réglages, outils, navigation, bienvenue et connexion */
/* ============ RÉGLAGES : la seule partie à modifier ============ */
const C={
 nom:"BelleDomicile",                       // à remplacer par le nom que tu choisis
 adminEmail:"navjboutique@gmail.com",       // SEUL cet e-mail peut entrer dans l'espace administrateur
 tel:"+2250564939858",                      // ton WhatsApp, affiché dans l'aide
 /* À REMPLIR avec la configuration de ton NOUVEAU projet Firebase */
 firebase:{apiKey:"AIzaSyBv4LoGJi0Z4iecQaa4-hiOld00H6zDqno",authDomain:"belledomicile-2f365.firebaseapp.com",projectId:"belledomicile-2f365",storageBucket:"belledomicile-2f365.firebasestorage.app",messagingSenderId:"977482708550",appId:"1:977482708550:web:2edf96435fe20645357c47"},
 communes:["Treichville","Koumassi","Port-Bouët","Abobo"],
 services:["Tresses et nattes","Tissage et pose de perruque","Coiffure de fête (mariage, baptême)","Coiffure enfant","Maquillage","Manucure et pédicure","Soins du visage","Barbier (hommes)"],
 heures:["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00"],   // début du dernier service : fin avant 17h
 jours:["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],
 fins:["13:00","14:00","15:00","16:00","17:00"]
};

/* ============ OUTILS ============ */
const $=s=>document.querySelector(s);
const g=x=>$('#'+x)?$('#'+x).value.trim():'';
const chk=x=>!!($('#'+x)&&$('#'+x).checked);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('fr-FR')+' FCFA';
const waNum=t=>{const d=String(t||'').replace(/\D/g,'');return d.length==10?'225'+d:d};
const wa=(num,text)=>`https://wa.me/${waNum(num)}?text=${encodeURIComponent(text)}`;
const mail=e=>/^\S+@\S+\.\S+$/.test(e);
const dfull=ms=>new Date(ms).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const ini=s=>esc((s||'?').trim()[0]||'?').toUpperCase();
const LOADING='<div class="card c mu" style="margin-top:30px">Chargement…</div>';
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),3800)}
async function run(f){try{await f()}catch(e){console.error(e);toast(e.code=='permission-denied'?"Action refusée par la sécurité de l'application.":'Erreur. Vérifie ta connexion et réessaie.')}}
function readImg(f,mx,q){return new Promise(r=>{if(!f)return r('');const i=new Image(),u=URL.createObjectURL(f);
 i.onload=()=>{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',q||.6))};
 i.onerror=()=>r('');i.src=u})}
const avaHtml=(p,big)=>p&&p.photo?`<img class="ava${big?' big':''}" src="${esc(p.photo)}" alt="">`:`<div class="ava${big?' big':''}">${ini(p&&p.prenom)}</div>`;

/* ============ BASE DE DONNÉES (Firebase) ============ */
const CFG=!String(C.firebase.apiKey).startsWith('COLLE');
let fs=null,AU=null,OK=false;
try{if(!CFG)throw 0;firebase.initializeApp(C.firebase);fs=firebase.firestore();AU=firebase.auth();OK=true}catch(e){}
const S={u:null,me:null,pro:null,admin:false};
const API={
 async get(c,id){const d=await fs.collection(c).doc(id).get();return d.exists?{...d.data(),id:d.id}:null},
 async q(c,conds,lim){let r=fs.collection(c);conds.forEach(([k,o,v])=>{r=r.where(k,o,v)});if(lim)r=r.limit(lim);const s=await r.get();return s.docs.map(d=>({...d.data(),id:d.id}))}
};

/* ============ NAVIGATION : écrans, Retour du téléphone, onglets ============ */
const V={};
let view='boot',arg=null,RID=0,POST=null,authRes,SIGNING=false;
const AUTHP=new Promise(r=>authRes=r);
const TABS=[['home','Accueil','M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],['services','Services','M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z'],['demandes','Demandes','M4 5h16v11H8l-4 4zM8 9h8M8 12h5'],['profil','Profil','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0']];
function go(v,a,replace){view=v;arg=a;POST=null;const st={v,a};
 try{replace?history.replaceState(st,''):history.pushState(st,'')}catch(e){}
 render();scrollTo(0,0)}
function back(){if(history.length>1)history.back();else go(S.u?'home':'welcome',null,true)}
window.addEventListener('popstate',e=>{const s=e.state;POST=null;
 if(s&&s.v){view=s.v;arg=s.a}else{view=S.u?'home':'welcome';arg=null}
 render()});
V.boot=()=>LOADING;
const bar=(t,b)=>`<div class="bar">${b===false?'':'<button class="bk" onclick="back()" aria-label="Retour">‹</button>'}<h1>${esc(t)}</h1></div>`;
const wizbar=(i,n)=>`<div class="dots">${Array.from({length:n},(_,k)=>`<i class="${k<i?'on':''}"></i>`).join('')}</div><p class="mu c">Étape ${i} sur ${n}</p>`;
function drawTabs(){const t=$('#tabs');if(!t)return;
 t.innerHTML=S.u&&TABS.some(x=>x[0]==view)?TABS.map(([k,l,p])=>`<a class="${view==k?'on':''}" onclick="go('${k}')"><svg viewBox="0 0 24 24"><path d="${p}"/></svg>${l}</a>`).join(''):''}
async function render(){
 const my=++RID;let r;
 if(!S.u&&!PUBLIC.includes(view)){go('welcome',null,true);return}
 drawTabs();
 try{
  r=V[view]?V[view](arg):`${bar('Page introuvable')}<div class="card"><button class="btn" onclick="go('home')">Accueil</button></div>`;
  if(r&&typeof r.then=='function'){$('#app').innerHTML=LOADING;
   r=await Promise.race([r,new Promise((_,j)=>setTimeout(()=>j(new Error('Délai dépassé')),20000))])}
 }catch(e){
  if(my!=RID)return;
  $('#app').innerHTML=`${bar('Oups',false)}<div class="card"><h3>Chargement impossible</h3><p class="mu">${esc(e.code||e.message||'Erreur')}</p><button class="btn" onclick="render()">Réessayer</button><button class="btn o" onclick="go('${S.u?'home':'welcome'}',null,true)">Accueil</button></div>`;return}
 if(my!=RID)return;
 $('#app').innerHTML=r;if(POST)POST()}

/* ============ ÉCRANS DE BIENVENUE ============ */
let WS=0;
const SLIDES=[
 {e:'💇🏾‍♀️',t:'Des pros de la beauté près de toi',d:'Coiffure, maquillage, ongles… à domicile, à Treichville, Koumassi, Port-Bouët et Abobo.'},
 {e:'🛡️',t:"Ta sécurité d'abord",d:"Professionnelles vérifiées, services de 8h à 17h, et partage de ta position avec un proche."},
 {e:'💰',t:'Gagne de l\'argent avec ton talent',d:'Ajoute tes services, reçois des demandes et garde 100 % de ce que les clientes te paient.'}];
function wsGo(d){WS=Math.max(0,Math.min(SLIDES.length-1,WS+d));render()}
V.welcome=()=>{const s=SLIDES[WS],last=WS==SLIDES.length-1;
 return `<div class="slide"><div class="em">${s.e}</div><h2>${esc(s.t)}</h2><p class="mu">${esc(s.d)}</p></div>
 ${!CFG?'<div class="card warn"><p class="mu">Application en cours de configuration.</p></div>':''}
 <div class="dots">${SLIDES.map((_,k)=>`<i class="${k<=WS?'on':''}"></i>`).join('')}</div>
 <div class="pad sec">${last?'<button class="btn full" onclick="go(\'role\')">Commencer</button>':'<button class="btn full" onclick="wsGo(1)">Suivant</button>'}
 ${WS>0?'<button class="btn o full" onclick="wsGo(-1)">Précédent</button>':''}
 ${last?'':'<p class="c"><a class="lk" onclick="go(\'role\')">Passer</a></p>'}</div>`};
V.role=()=>`${bar('Bienvenue')}<div class="pad sec"><h2>Tu es…</h2><p class="mu">Choisis ton profil. Tu pourras toujours changer plus tard.</p></div>
 <div class="card tap" onclick="startAuth('client','signup')"><div class="row"><div><h3>🙋🏾‍♀️ Je cherche un service</h3><p class="mu">Je demande une coiffure, un maquillage, des ongles… chez moi.</p></div><span style="font-size:28px">›</span></div></div>
 <div class="card tap" onclick="startAuth('pro','signup')"><div class="row"><div><h3>💅🏾 Je propose mes services</h3><p class="mu">Je suis coiffeuse, maquilleuse, esthéticienne ou barbier et je veux plus de clients.</p></div><span style="font-size:28px">›</span></div></div>
 <p class="c sec">Déjà un compte ? <a class="lk" onclick="startAuth('client','login')">Se connecter</a></p>`;

/* ============ CONNEXION ET INSCRIPTION ============ */
let AS={mode:'login',role:'client',step:1,d:{}};
function startAuth(role,mode){AS={mode,role,step:1,d:{}};go('auth')}
const CHARTE_COURTE=['Les services à domicile se font de 8h à 17h, jamais après.','Les professionnelles sont vérifiées avant d\'apparaître.','L\'adresse n\'est donnée qu\'après l\'accord de la professionnelle.','Aucun harcèlement, aucune violence, aucune menace : sanction immédiate.','Chacune peut refuser ou quitter un rendez-vous si elle ne se sent pas en sécurité.','Je peux prévenir un proche et partager ma position.'];
V.auth=()=>{
 if(AS.mode=='login')return `${bar('Connexion')}<div class="card"><input id="le" type="email" placeholder="Ton e-mail" autocomplete="email"><input id="lw" type="password" placeholder="Ton mot de passe" autocomplete="current-password">
  <button class="btn full" onclick="run(doLogin)">Se connecter</button><p class="c"><a class="lk" onclick="run(doReset)">Mot de passe oublié ?</a></p></div>
  <p class="c">Pas de compte ? <a class="lk" onclick="go('role')">Créer un compte</a></p>`;
 const d=AS.d,pro=AS.role=='pro';
 if(AS.step==1)return `${bar(pro?'Compte professionnelle':'Compte client')}${wizbar(1,2)}<div class="card"><h3>Tes informations</h3>
  <div class="two"><input id="sp" placeholder="Prénom *" value="${esc(d.prenom)}" autocomplete="given-name"><input id="sn" placeholder="Nom *" value="${esc(d.nom)}" autocomplete="family-name"></div>
  <input id="se" type="email" placeholder="E-mail *" value="${esc(d.email)}" autocomplete="email"><input id="st" type="tel" maxlength="19" placeholder="Numéro WhatsApp *" value="${esc(d.tel)}" autocomplete="tel">
  <select id="sc">${C.communes.map(c=>`<option${d.commune==c?' selected':''}>${esc(c)}</option>`).join('')}</select>
  <input id="sw" type="password" placeholder="Mot de passe (6 caractères minimum) *" value="${esc(d.pw)}" autocomplete="new-password"></div>
  <div class="pad"><button class="btn full" onclick="suNext()">Suivant</button></div>`;
 return `${bar('La charte')}${wizbar(2,2)}<div class="card"><h3>Pour la sécurité et le respect de tous</h3><ul style="padding-left:20px">${CHARTE_COURTE.map(x=>`<li style="margin:6px 0">${esc(x)}</li>`).join('')}</ul><p class="mu"><a class="lk" onclick="suKeep();go('charte')">Lire la charte complète</a></p>
  <label class="rd"><input type="checkbox" id="cg"> J'ai lu et j'accepte la charte.</label></div>
  <div class="pad"><button class="btn full" onclick="run(doSignup)">Créer mon compte</button><button class="btn o full" onclick="suPrev()">Précédent</button></div>`};
function suKeep(){if(AS.step==1){AS.d={prenom:g('sp'),nom:g('sn'),email:g('se').toLowerCase(),tel:g('st'),commune:g('sc'),pw:$('#sw')?$('#sw').value:''}}}
function suNext(){suKeep();const d=AS.d;
 if(d.prenom.length<2||!d.nom)return toast('Entre ton prénom et ton nom');
 if(!mail(d.email))return toast('E-mail invalide');
 if(d.tel.replace(/\D/g,'').length<8)return toast('Entre ton numéro WhatsApp');
 if(d.pw.length<6)return toast('Mot de passe : 6 caractères minimum');
 AS.step=2;render();scrollTo(0,0)}
function suPrev(){AS.step=1;render()}
const authErr=x=>({'auth/email-already-in-use':'Cet e-mail a déjà un compte. Connecte-toi.','auth/invalid-email':'E-mail invalide.','auth/weak-password':'Mot de passe trop faible.','auth/too-many-requests':"Trop d'essais. Réessaie dans quelques minutes.",'auth/network-request-failed':'Connexion internet instable.','auth/invalid-credential':'E-mail ou mot de passe incorrect.','auth/wrong-password':'E-mail ou mot de passe incorrect.','auth/user-not-found':'E-mail ou mot de passe incorrect.'}[x.code]||('Erreur ('+(x.code||x.message)+')'));
async function doSignup(){
 if(!OK)return toast("L'application n'est pas encore connectée à sa base de données.");
 if(!chk('cg'))return toast('Accepte la charte pour continuer');
 const d=AS.d;SIGNING=true;
 try{
  const cr=await AU.createUserWithEmailAndPassword(d.email,d.pw);
  const me={role:AS.role,prenom:d.prenom,nom:d.nom,tel:d.tel,commune:d.commune,contactNom:'',contactTel:'',ts:Date.now()};
  await fs.collection('users').doc(cr.user.uid).set(me);
  S.u=cr.user;S.me=me;S.pro=null;S.admin=cr.user.email==C.adminEmail;
 }catch(x){SIGNING=false;return toast(authErr(x))}
 SIGNING=false;toast('Bienvenue '+d.prenom+' !');go(AS.role=='pro'?'prowiz':'home',null,true)}
async function doLogin(){const e=g('le').toLowerCase(),p=$('#lw').value;
 if(!OK)return toast("L'application n'est pas encore connectée à sa base de données.");
 if(!mail(e)||!p)return toast('Entre ton e-mail et ton mot de passe');
 try{await AU.signInWithEmailAndPassword(e,p)}catch(x){toast(authErr(x))}}
async function doReset(){const e=g('le').toLowerCase();if(!mail(e))return toast("Entre d'abord ton e-mail");
 try{await AU.sendPasswordResetEmail(e);toast('E-mail de récupération envoyé (regarde aussi les spams).')}catch(x){toast(authErr(x))}}
function logout(){AU.signOut()}
/* après la connexion : on charge le profil et on ouvre le bon écran */
const PRE=['boot','welcome','role','auth'];
const PUBLIC=['boot','welcome','role','auth','charte','aide'];
async function onAuth(u){
 S.u=u;S.admin=!!u&&u.email==C.adminEmail;
 if(!u){S.me=null;S.pro=null;authRes();if(!SIGNING)go('welcome',null,true);return}
 if(SIGNING){authRes();return}
 try{
  S.me=await API.get('users',u.uid);S.pro=await API.get('pros',u.uid);
  if(!S.me){S.me={role:'client',prenom:(u.email||'').split('@')[0],nom:'',tel:'',commune:C.communes[0],contactNom:'',contactTel:'',ts:Date.now()};
   try{await fs.collection('users').doc(u.uid).set(S.me)}catch(e){}}
 }catch(e){S.me=S.me||{role:'client',prenom:(u.email||'').split('@')[0],nom:'',tel:'',commune:C.communes[0],contactNom:'',contactTel:''}}
 authRes();
 if(PRE.includes(view))go(S.me.role=='pro'&&!S.pro?'prowiz':'home',null,true)}
/* FIN app1.js */
