const $=s=>document.querySelector(s), vue=$('#vue');
let data, flux, prog={mode:'decouverte',trouve:{}};
try{prog=JSON.parse(localStorage.getItem('arbres'))||prog}catch(e){}
const sauver=()=>{try{localStorage.setItem('arbres',JSON.stringify(prog))}catch(e){}};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const saison=()=>['hiver','hiver','printemps','printemps','printemps','été','été','été','automne','automne','automne','hiver'][new Date().getMonth()];
const b64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
function dire(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';speechSynthesis.speak(u)}
function ecran(html){arretCamera();vue.innerHTML=html;scrollTo(0,0)}
function bouton(parent,texte,action){const b=document.createElement('button');b.textContent=texte;b.onclick=action;parent.append(b);return b}
function micro(parent,suite){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;
  bouton(parent,'🎤 Répondre à la voix',()=>{speechSynthesis?.cancel();const r=new R();r.lang='fr-FR';
    r.onresult=e=>suite(e.results[0][0].transcript);
    r.onerror=()=>alert('Voix indisponible (souvent : pas de réseau). Utilisez les boutons ou le clavier.');r.start()});
}

async function verifier(code){
  const [p,s]=code.split('.');
  if(!CLE_PUBLIQUE||!s)return null;
  try{
    const k=await crypto.subtle.importKey('jwk',CLE_PUBLIQUE,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,b64(s),b64(p)))return null;
    const [id,lat,lon,rayon]=new TextDecoder().decode(b64(p)).split('~');
    return {id,lat:+lat,lon:+lon,rayon:+rayon};
  }catch(e){return null}
}
const distance=(a,b,c,d)=>{const r=Math.PI/180;return 12742000*Math.asin(Math.sqrt(Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2))};

async function traiter(texte){
  const q=texte.split('#q=')[1];
  const v=q&&await verifier(q);
  const st=v&&data.stations.find(x=>x.id===v.id);
  if(!st)return ecran('<div class="c">⛔ QR code non reconnu.</div>');
  ecran('<div class="c">📍 Vérification de votre position…</div>');
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude,longitude,accuracy}=pos.coords;
    const d=distance(latitude,longitude,v.lat,v.lon);
    if(d-Math.min(accuracy,30)>v.rayon){
      ecran(`<div class="c">Vous êtes à environ ${Math.round(d)} m de cet arbre. Approchez-vous puis réessayez.</div>`);
      return bouton(vue,'Réessayer',()=>traiter(texte));
    }
    prog.trouve[st.id]?fiche(st):question(st,0,{pts:0,indices:0,erreurs:0});
  },()=>{ecran('<div class="c">La localisation est nécessaire. Autorisez-la puis réessayez.</div>');bouton(vue,'Réessayer',()=>traiter(texte))},
  {enableHighAccuracy:true,timeout:20000,maximumAge:10000});
}

function question(st,i,score){
  const q=st.questions[i];
  if(!q)return identifier(st,score);
  ecran(`<div class="c"><small>En ${saison()} : ${st.saisons[saison()]}</small></div><div class="c"><p>${q.q}</p><div id="rep"></div></div>`);
  const rep=$('#rep');let fait=false;
  const repondre=c=>{if(fait)return;fait=true;const ok=c===q.ok;if(ok)score.pts++;
    const m=(ok?'Bien observé. ':'Regardez à nouveau : ')+q.ok+'.';
    rep.innerHTML=`<p>${m}</p>`;dire(m);bouton(rep,'Continuer',()=>question(st,i+1,score))};
  q.choix.forEach(c=>bouton(rep,c,()=>repondre(c)));
  micro(rep,t=>{const c=q.choix.find(c=>norm(t).includes(norm(c)));c?repondre(c):alert('Entendu : « '+t+' ». Redites un des choix.')});
  dire(q.q+' '+q.choix.join(', ou ')+' ?');
}

function identifier(st,score){
  ecran(`<div class="c"><p>Quelle est cette essence ?</p><div id="ind"></div><input id="txt" placeholder="Nom de l'arbre"><div id="rep"></div></div>`);
  const rep=$('#rep');
  const essai=t=>{
    if(!t.trim())return;
    if(st.accepte.some(a=>(' '+norm(t)+' ').includes(' '+norm(a)+' '))){
      prog.trouve[st.id]={pts:prog.mode==='quiz'?score.pts+Math.max(0,3-score.indices-score.erreurs):null};
      sauver();dire('Bravo, c\'est bien : '+st.nom);return fiche(st);
    }
    score.erreurs++;dire('Ce n\'est pas cela.');alert('Pas tout à fait (« '+t+' »).');
  };
  bouton(rep,'Valider',()=>essai($('#txt').value));micro(rep,essai);
  bouton(rep,'💡 Indice',()=>{const h=st.indices[score.indices];if(!h)return;score.indices++;
    $('#ind').insertAdjacentHTML('beforeend',`<p>💡 ${h.texte}</p>${h.photo?`<img src="${h.photo}" alt="indice">`:''}`);dire(h.texte)});
  data.stations.map(s=>s.nom).sort().forEach(n=>bouton(rep,n,()=>essai(n)));
  if(prog.mode==='decouverte')bouton(rep,'Voir la réponse',()=>{prog.trouve[st.id]={pts:null};sauver();fiche(st)});
  dire('Quelle est cette essence ?');
}

function fiche(st){
  const p=prog.trouve[st.id]?.pts;
  ecran(`<div class="c"><h2>${st.nom}</h2><i>${st.latin}</i>${p!=null?`<p>Score : ${p} point(s)</p>`:''}<p>${st.fiche}</p><p><b>En ${saison()} :</b> ${st.saisons[saison()]}</p></div>`);
  bouton(vue,'🔊 Écouter',()=>dire(`${st.nom}. ${st.fiche} ${st.saisons[saison()]}`));
  bouton(vue,'Station suivante',liste);
}

function liste(){
  const n=Object.keys(prog.trouve).length, pts=Object.values(prog.trouve).reduce((a,x)=>a+(x.pts||0),0);
  ecran(`<div class="c">${n} / ${data.stations.length} stations · ${pts} points</div>`);
  data.stations.forEach((s,i)=>{const d=document.createElement('div');d.className='c';vue.append(d);
    if(prog.trouve[s.id])bouton(d,`✅ ${i+1}. ${s.nom}`,()=>fiche(s));else d.textContent=`${i+1}. À découvrir — ${s.repere}`});
  bouton(vue,'Effacer ma progression',()=>{if(confirm('Tout effacer ?')){prog.trouve={};sauver();liste()}});
}

function arretCamera(){flux?.getTracks().forEach(t=>t.stop());flux=null}
async function scanner(){
  ecran('<video playsinline muted></video><p>Visez le QR code du tronc.</p>');
  const v=$('video'),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
    if(!v.isConnected)return s.getTracks().forEach(t=>t.stop());
    flux=s;v.srcObject=s;await v.play();
  }catch(e){return ecran('<div class="c">Caméra indisponible. Utilisez l\'appareil photo du téléphone pour scanner le QR code.</div>')}
  (function boucle(){
    if(!flux||!v.isConnected)return;
    if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;x.drawImage(v,0,0);
      const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
      if(r)return traiter(r.data)}
    requestAnimationFrame(boucle);
  })();
}

(async()=>{
  navigator.serviceWorker?.register('sw.js');
  data=await (await fetch('stations.json')).json();
  $('#mode').value=prog.mode;$('#mode').onchange=e=>{prog.mode=e.target.value;sauver()};
  $('#scan').onclick=scanner;$('#liste').onclick=liste;
  const depuisHash=()=>{if(!location.hash.startsWith('#q='))return false;const h=location.hash;history.replaceState(null,'',location.pathname);traiter(h);return true};
  addEventListener('hashchange',depuisHash);
  if(!depuisHash())ecran('<div class="c"><h2>Bienvenue</h2><p>Scannez le QR code fixé sur un tronc pour commencer. Choisissez le mode Découverte ou Quiz en haut.</p></div>');
})();
