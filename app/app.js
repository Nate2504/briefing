const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const safe=u=>/^https:\/\//.test(u||'')?u:'';
const TRACKS=['Regulatorik EU','Regulatorik USA','SecOps','ServiceNow','Vertrieb'];
const DAYS=['So','Mo','Di','Mi','Do','Fr','Sa'],LONG=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];

let briefs=[],done={},shown=null,oi=0,pushKey=null;
let set={profile:null},plan0={};
let cat=null,moreNews=false;
const key=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const local=k=>{const[y,m,d]=String(k).split('-').map(Number);return new Date(y,m-1,d)};
const fmt=(k,o={day:'numeric',month:'long',year:'numeric'})=>/^\d{4}-\d\d-\d\d$/.test(k)?local(k).toLocaleDateString('de-DE',o):String(k??'');
const num=n=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
const say=(t,id='msg')=>{$(id).textContent=t;$(id).hidden=!t};
const all=()=>LESSONS;

function route(){const h=location.hash.slice(1),p=['heute','ausblick','lernen','bericht'].includes(h)?h:'heute';
  for(const s of document.querySelectorAll('main>section'))s.hidden=s.id!=='p-'+p;
  for(const a of document.querySelectorAll('nav a'))a.hash==='#'+p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');scrollTo(0,0)}
addEventListener('hashchange',route);route();

const LEVEL=['hoch','mittel','info'];
// Gleiche Regel wie score() in server.py
function score(n,p){const hits=(n.tags||[]).filter(t=>p.tags.includes(t)).length;return hits&&hits*2+(n.industries||[]).filter(i=>p.industries.includes(i)).length+(n.level==='hoch'?5:0)}
$('more').onclick=()=>{moreNews=true;drawBrief()};
function drawBrief(){
  const b=briefs.find(x=>x.date===shown)||briefs[0];
  $('arch').innerHTML=briefs.map(x=>`<option value="${esc(x.date)}">${esc(fmt(x.date))}</option>`).join('')||'<option>Noch leer</option>';
  if(!b){$('stand').textContent='Noch kein Bericht vorhanden. Er entsteht täglich ab '+(plan0.zeit||'')+' Uhr.';$('tiles').innerHTML=$('stock').innerHTML='';$('time').innerHTML='<li><b>Leer</b><span>Der Ausblick kommt mit dem ersten Bericht.</span></li>';return}
  $('arch').value=b.date;
  $('day').textContent=fmt(b.date,{weekday:'long',day:'numeric',month:'long'});
  $('stand').textContent=(b.date===key()?'Aktueller Bericht':'Bericht vom '+fmt(b.date))+(b.at?', Stand '+b.at+' Uhr':'')+'. Kachel antippen für Details.';
  const p=set.profile,ranked=(b.news||[]).map(n=>({n,s:score(n,p)})).sort((x,y)=>y.s-x.s||LEVEL.indexOf(x.n.level)-LEVEL.indexOf(y.n.level));
  const mine=ranked.filter(x=>x.s).map(x=>x.n),rest=ranked.filter(x=>!x.s).map(x=>x.n);
  if(!mine.length&&rest.length)$('stand').textContent+=' Zu deinen Interessen gab es nichts Neues.';
  $('more').hidden=!rest.length||moreNews;$('more').textContent=`Weitere News anzeigen (${rest.length})`;
  $('tiles').innerHTML=(moreNews?[...mine,...rest]:mine).map((n,i)=>{const u=safe(n.url);return `<details class="${LEVEL.includes(n.level)?n.level:'info'}"${i?'':' open'}><summary><span>${esc(n.track)}${n.level==='hoch'?', dringend':''}</span><h3>${esc(n.title)}</h3></summary><p>${esc(n.text)}</p>${p.roles.filter(k=>n.you?.[k]).map(k=>`<p><b>${p.roles.length>1?esc(cat.roles[k].label):'Für dich'}:</b> ${esc(n.you[k])}</p>`).join('')}${u?`<a href="${esc(u)}">${esc(n.source||'Quelle')}${n.date?', '+esc(fmt(n.date)):''}</a>${n.checked===false?' (Link nicht bestätigt)':''}`:'Ohne Quelle, bitte prüfen.'}</details>`}).join('');
  $('ki').textContent=b.ki?'Auswahl und Texte sind KI-erstellt.':'Heute ohne KI: Originalmeldungen, nach Schlagwörtern sortiert, teils auf Englisch.';
  const s=b.stock,ok=p.tags.includes('ServiceNow Aktie')&&s&&[s.price,s.low,s.high].every(x=>Number.isFinite(+x))&&+s.high>+s.low;
  $('stock').innerHTML=ok?`<h2>ServiceNow-Aktie</h2><div class="stock"><div class="big">${num(s.price)} $</div><div>${Number.isFinite(+s.change)?(+s.change>0?'+':'')+num(s.change)+' % zum Vortag':''}</div></div><div class="range"><i style="left:${Math.min(100,Math.max(0,(s.price-s.low)/(s.high-s.low)*100))}%"></i></div><div class="ends soft"><span>52-Wochen-Tief ${num(s.low)}</span><span>Hoch ${num(s.high)}</span></div><p>${esc(s.note)}</p><p class="soft">Kurs vom ${esc(fmt(s.date))}. ${safe(s.url)?`<a href="${esc(s.url)}">${esc(s.source||'Quelle')}</a>. `:''}Keine Anlageempfehlung.</p>`:'';
  $('time').innerHTML=(briefs[0].outlook||[]).filter(o=>score(o,p)).filter(o=>!/^\d{4}-\d\d-\d\d$/.test(o.date)||o.date>=key()).sort((x,y)=>String(x.sort||x.date).localeCompare(String(y.sort||y.date))).map(o=>`<li><b>${esc(o.label||fmt(o.date))}</b><div><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p>${safe(o.url)?`<a href="${esc(o.url)}">${esc(o.source||'Quelle')}</a>`:''}</div></li>`).join('')||'<li><b>Offen</b><span>Zu deinen Interessen gibt es gerade keine Termine.</span></li>';
}
$('arch').onchange=e=>{shown=e.target.value;moreNews=false;drawBrief()};

const external=()=>set.profile.roles.some(r=>['beratung','architektur','vertrieb'].includes(r));
const plan=()=>all().filter(l=>LTAGS[l.id].some(t=>set.profile.tags.includes(t)));
function pick(){const t=key(),open=l=>!done[l.id];return all().find(l=>done[l.id]?.date===t)||plan().find(open)||all().find(open)||plan()[0]||LESSONS[0]}
function drawLesson(l){let right=0,left=l.quiz.length;
  $('lesson').innerHTML=`<p class="soft">${esc(l.track)}, etwa 4 Minuten</p><h3 class="big" style="font-size:26px">${esc(l.title)}</h3><ul>${l.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p>${external()?'Frage fürs Kundengespräch:':'So fragt ein Berater. Was wäre deine Antwort?'}</p><p class="say">${esc(l.say)}</p>${l.quiz.map((q,i)=>`<fieldset data-i="${i}"><legend>${esc(q.q)}</legend>${q.a.map((a,j)=>`<button data-j="${j}">${esc(a)}</button>`).join('')}<p role="status"></p></fieldset>`).join('')}<p id="result" role="status">${done[l.id]?'Schon abgeschlossen am '+esc(fmt(done[l.id].date))+'. Wiederholen lohnt sich.':''}</p>`;
  for(const f of $('lesson').querySelectorAll('fieldset'))f.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const q=l.quiz[f.dataset.i],j=+b.dataset.j;
    for(const x of f.querySelectorAll('button')){x.disabled=true;if(+x.dataset.j===q.ok)x.classList.add('ok')}
    if(j===q.ok)right++;else b.classList.add('no');
    f.querySelector('p').textContent=(j===q.ok?'Richtig. ':'Nicht ganz. ')+q.why;
    if(!--left){$('result').textContent=`Geschafft: ${right} von ${l.quiz.length} richtig.`;const v={date:key(),score:right};done[l.id]=v;drawStats();store('progress',done,'lmsg')}}}
function drawStats(){const ds=new Set(Object.values(done).map(d=>d.date)),d=new Date();if(!ds.has(key(d)))d.setDate(d.getDate()-1);let s=0;while(ds.has(key(d))){s++;d.setDate(d.getDate()-1)}
  const L=plan().length?plan():all(),n=L.filter(l=>done[l.id]).length;$('streak').textContent=`${n} von ${L.length} Lektionen aus deinem Lernplan geschafft. Lernserie: ${s} ${s===1?'Tag':'Tage'}.`;$('prog').style.width=n/L.length*100+'%';drawLib()}
function drawLib(){const t=$('track').value;$('lib').innerHTML=all().filter(l=>l.track===t).map(l=>`<button data-id="${esc(l.id)}"><span>${esc(l.title)}</span><small>${done[l.id]?'Erledigt':'Offen'}</small></button>`).join('')}
$('track').innerHTML=TRACKS.map(t=>`<option>${t}</option>`).join('');$('track').onchange=drawLib;
$('lib').onclick=e=>{const b=e.target.closest('button');if(b){drawLesson(all().find(l=>l.id===b.dataset.id));$('lesson').scrollIntoView()}};


// Alles Persönliche liegt nur auf diesem Gerät
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('grc-'+k))??d}catch{return d}};
function store(k,v,where='msg'){try{localStorage.setItem('grc-'+k,JSON.stringify(v));return true}catch{say('Speichern ist auf diesem Gerät nicht möglich.',where);return false}}
const get=async(f,cache='no-cache')=>{const r=await fetch(f,{cache});if(!r.ok)throw Error('Der Bericht konnte nicht geladen werden.');return r.json()};
// Projektadresse aus name.github.io/projekt ableiten
const repo=location.hostname.endsWith('.github.io')?`https://github.com/${location.hostname.split('.')[0]}/${location.pathname.split('/')[1]||location.hostname}`:'https://github.com';

function drawSet(){const p=set.profile,row=(t,x)=>`<p><b>${t}:</b> ${esc(x.join(', '))}</p>`;
  $('when').textContent=`Der Bericht kommt ab ${plan0.zeit} Uhr an diesen Tagen: ${(plan0.tage||[]).join(', ')}. Er kann sich etwas verspäten.`;
  $('edit-time').href=repo+'/edit/main/einstellungen.json';$('secrets').href=repo+'/settings/secrets/actions';
  $('profile').innerHTML=row('Rolle',p.roles.map(k=>cat.roles[k].label))+row('Branche',p.industries.map(k=>cat.industries[k].label))+row('Region',p.regions.map(k=>cat.regions[k]))+row('Interessen',p.tags);
  $('training').hidden=!p.roles.some(r=>r==='vertrieb'||r==='beratung')}

// Push: auf dem iPhone nur möglich, wenn die App vom Home-Bildschirm geöffnet wurde
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const canPush=()=>pushKey&&(!ios||installed())&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const registration=async()=>{await navigator.serviceWorker.register('sw.js');return navigator.serviceWorker.ready};
for(const e of document.querySelectorAll('.install'))e.hidden=!ios||installed();
let later=false;try{later=sessionStorage.getItem('later')==='1'}catch{}
function pushView(on,text){$('push').hidden=on||!canPush();$('push-off').hidden=!on;$('ask-push').hidden=on||later||!canPush()||Notification.permission==='denied';say(text||'','pmsg')}
const current=async()=>canPush()?(await registration()).pushManager.getSubscription():null;
async function pushState(){
  if(!pushKey)return pushView(false,'Push ist noch nicht eingerichtet.');
  if(ios&&!installed())return pushView(false,'Push geht nur in der App vom Home-Bildschirm. Die Anleitung steht unter „Heute“.');
  if(!canPush())return pushView(false,'Dieses Gerät oder dieser Browser unterstützt kein Push. Auf dem iPhone brauchst du iOS 16.4 oder neuer.');
  if(Notification.permission==='denied')return pushView(false,'Mitteilungen sind gesperrt. Erlaube sie in den iPhone-Einstellungen unter Mitteilungen, GRC Briefing.');
  const sub=await current(),linked=!!sub&&read('linked','')===sub.endpoint;
  $('connect').hidden=!sub||linked;$('push-code').value=sub?JSON.stringify(sub.toJSON()):'';
  pushView(!!sub,!sub?'Push ist auf diesem Gerät aus.':linked?'Push ist auf diesem Gerät an.':'Fast fertig: Verbinde dieses Gerät noch mit deinem Projekt.')}
async function enablePush(){try{
  // Die Abfrage muss direkt auf den Fingertipp folgen, sonst blockt iOS sie
  if(await Notification.requestPermission()!=='granted'){await pushState();return}
  const raw=atob(pushKey.replace(/-/g,'+').replace(/_/g,'/'));
  await(await registration()).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(raw,c=>c.charCodeAt(0))});
  await pushState();location.hash='#bericht'}catch(e){say('Push ließ sich nicht einschalten: '+e.message,'pmsg');say('Push ließ sich nicht einschalten: '+e.message)}}
async function disablePush(){const sub=await current();if(sub)await sub.unsubscribe();store('linked','')}
$('push').onclick=$('ask-yes').onclick=enablePush;
$('ask-no').onclick=()=>{later=true;try{sessionStorage.setItem('later','1')}catch{}$('ask-push').hidden=true};
$('push-off').onclick=()=>disablePush().then(pushState).catch(e=>say(e.message,'pmsg'));
$('copy').onclick=async()=>{const t=$('push-code');try{await navigator.clipboard.writeText(t.value);say('Kopiert.','pmsg')}catch{t.hidden=false;t.select();say('Markiere den Code und kopiere ihn von Hand.','pmsg')}};
$('connected').onclick=async()=>{const sub=await current();if(sub&&store('linked',sub.endpoint,'pmsg'))pushState()};

$('objection').textContent=OBJ[0];
$('nextobj').onclick=()=>{oi=(oi+1)%OBJ.length;$('objection').textContent=OBJ[oi];$('answer').value='';$('feedback').textContent=''};
$('judge').onclick=()=>{$('feedback').textContent=$('answer').value.trim()?'Vergleiche mit deiner Antwort:\n'+MUSTER[oi]:'Schreib zuerst deine eigene Antwort, dann bleibt mehr hängen.'};

// Onboarding: vier Fragen, Antworten steuern News, Termine und Lernplan
let ob=null,step=0;
const opts=o=>Object.entries(o).map(([k,v])=>[k,v.label||v]);
const STEPS=[
  {k:'roles',q:'Was ist deine Rolle?',hint:'Du kannst mehrere wählen.',list:()=>opts(cat.roles)},
  {k:'industries',q:'In welcher Branche arbeitest du oder arbeiten deine Kunden?',hint:'Du kannst mehrere wählen.',list:()=>opts(cat.industries)},
  {k:'regions',q:'Welche Vorschriften betreffen dich?',hint:'Wähle eine Region oder beide.',list:()=>opts(cat.regions)},
  {k:'tags',q:'Was interessiert dich?',hint:'Wir haben passend zu deiner Rolle vorgewählt. Tippe an, was dazu oder weg soll.',list:()=>null}];
function suggest(){const t=new Set([...ob.roles.flatMap(k=>cat.roles[k].tags),...ob.industries.flatMap(k=>cat.industries[k].tags)]);
  if(!ob.regions.includes('eu'))cat.tags['Regulatorik EU'].forEach(x=>t.delete(x));if(!ob.regions.includes('usa'))cat.tags['Regulatorik USA'].forEach(x=>t.delete(x));
  ob.tags=Object.values(cat.tags).flat().filter(x=>t.has(x))}
function openStart(){const p=set.profile;ob={roles:[],industries:[],regions:[],tags:[],...structuredClone(p||{})};step=0;
  $('app').hidden=$('nav').hidden=true;$('p-start').hidden=false;drawStep()}
const chip=(k,v,l)=>`<button type="button" class="chip" data-k="${k}" data-v="${esc(v)}" aria-pressed="${ob[k].map(String).includes(String(v))}">${esc(l)}</button>`;
function drawStep(){const s=STEPS[step];$('st-n').textContent=`Frage ${step+1} von ${STEPS.length}`;$('st-bar').style.width=(step+1)/STEPS.length*100+'%';$('st-q').textContent=s.q;$('st-hint').textContent=s.hint;say('','st-msg');
  $('st-opts').innerHTML=s.k==='tags'?Object.entries(cat.tags).map(([t,xs])=>`<h2>${esc(t)}</h2><div class="chips">${xs.map(x=>chip('tags',x,x)).join('')}</div>`).join('')
    :`<div class="chips wide">${s.list().map(([k,l])=>chip(s.k,k,l)).join('')}</div>`;
  $('st-back').hidden=!step&&!set.profile;$('st-back').textContent=step?'Zurück':'Abbrechen';$('st-next').textContent=step===STEPS.length-1?'Briefing ansehen':'Weiter';
  scrollTo(0,0);$('st-q').focus()}
$('st-opts').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k,v=b.dataset.v,on=!ob[k].includes(v);
  ob[k]=on?[...ob[k],v]:ob[k].filter(x=>x!==v);b.setAttribute('aria-pressed',on);say('','st-msg');if(['roles','industries','regions'].includes(k))ob.dirty=true};
$('st-back').onclick=()=>{if(step){step--;drawStep()}else show()};
$('st-next').onclick=()=>{const k=STEPS[step].k;if(!ob[k].length)return say('Wähle mindestens eine Antwort.','st-msg');
  if(k==='regions'&&(ob.dirty||!ob.tags.length)){suggest();ob.dirty=false}
  if(step<STEPS.length-1){step++;return drawStep()}
  const {roles,industries,regions,tags}=ob;set={profile:{roles,industries,regions,tags}};store('settings',set);location.hash='#heute';show()};
$('edit').onclick=openStart;
function show(){$('p-start').hidden=true;$('app').hidden=$('nav').hidden=false;moreNews=false;drawBrief();drawSet();drawStats();drawLesson(pick());route();pushState().catch(e=>say(e.message,'pmsg'))}

async function load(){const d=await get('daten.json');briefs=d.berichte;plan0={zeit:d.zeit,tage:d.tage}}
async function start(){
  set=read('settings',set);done=read('progress',{});
  [cat,pushKey]=[await get('katalog.json'),(await get('push.json').catch(()=>({}))).key];
  await load();set.profile?show():openStart();
  if('serviceWorker' in navigator)registration().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('app').hidden&&briefs[0]?.date!==key())load().then(drawBrief,e=>say(e.message))});
start().catch(e=>{$('app').hidden=false;$('stand').textContent=e.message});
