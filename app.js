'use strict';
const TT='<svg viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#000"/><g fill="none" stroke-width="6.5"><path stroke="#25F4EE" d="M33 13v27a8.5 8.5 0 1 1-8.500-8.500M33 13c1 7 6.500 12 13.500 12.500" transform="translate(-1.8,-1.5)"/><path stroke="#FE2C55" d="M33 13v27a8.5 8.5 0 1 1-8.500-8.500M33 13c1 7 6.500 12 13.500 12.500" transform="translate(1.8,1.5)"/><path stroke="#fff" d="M33 13v27a8.5 8.5 0 1 1-8.500-8.500M33 13c1 7 6.500 12 13.500 12.500"/></g></svg>';
const YT='<svg viewBox="0 0 64 64"><rect y="9" width="64" height="46" rx="13" fill="#FF0000"/><path d="M26 22l18 10-18 10z" fill="#fff"/></svg>';
const IG='<svg viewBox="0 0 64 64"><defs><radialGradient id="g" cx="28%" cy="105%" r="130%"><stop offset="0" stop-color="#FFD776"/><stop offset=".3" stop-color="#F3703A"/><stop offset=".55" stop-color="#D6297A"/><stop offset=".8" stop-color="#8A34B4"/><stop offset="1" stop-color="#4F5BD5"/></radialGradient></defs><rect width="64" height="64" rx="17" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-width="4.5"><rect x="13" y="13" width="38" height="38" rx="12"/><circle cx="32" cy="32" r="9.500"/></g><circle cx="43" cy="21" r="3.200" fill="#fff"/></svg>';
const ICON={TT,YT,IG};
const app=document.getElementById('app');let D=null,seite='start',tab='heute',fehler='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const bild=b=>typeof b==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b)?b:'';
const tz='Europe/Berlin';const tag=d=>new Date(d).toLocaleDateString('de-DE',{timeZone:tz});
const uhr=d=>new Date(d).toLocaleTimeString('de-DE',{timeZone:tz,hour:'2-digit',minute:'2-digit'});
const wann=d=>tag(d)===tag(Date.now())?'heute':new Date(d).toLocaleDateString('de-DE',{timeZone:tz,weekday:'short',day:'2-digit',month:'2-digit'});
const apps=l=>'<span class="apps">'+l.map(a=>ICON[a]||'').join('')+'</span>';
function status(p){if(p.status==='entwurf')return['','Entwurf'];if(p.status==='published')return['gut','Online'];if(p.status==='failed'||p.status==='partial')return['rot','Fehler'];return new Date(p.zeit)<Date.now()?['','Nachsehen']:['','Geplant'];}
function karte(p){const s=status(p);return `<div class="z">${vorschau(p,'klein-v')}<div><h2>${uhr(p.zeit)}</h2><div class="k">${esc(D.kanaele[p.kanal]||p.kanal)} · ${wann(p.zeit)}</div><p>${esc(p.titel)}</p>${apps(p.apps)}<span class="st ${s[0]}">${s[1]}</span>${p.hinweis?`<p>${esc(p.hinweis)}</p>`:''}<br><button class="aend" data-aendern="${esc(p.kanal)}" data-was="${esc(p.titel+' ('+wann(p.zeit)+' '+uhr(p.zeit)+')')}">Ändern</button></div></div>`;}
const video=v=>typeof v==='string'&&v.startsWith('https://media.zernio.com/')?v:'';
const vorschau=(p,k)=>{const i=bild(p.bild)?`<img src="${bild(p.bild)}" alt="">`:'<span class="kein"></span>';return video(p.video)?`<button class="play ${k}" data-video="${esc(video(p.video))}" aria-label="Video abspielen">${i}<i></i></button>`:i;};
function spielen(u){const d=document.createElement('div');d.id='film';const v=document.createElement('video');v.src=u;v.controls=true;v.autoplay=true;v.playsInline=true;const x=document.createElement('button');x.textContent='Schließen';x.dataset.zu='1';d.append(x,v);document.body.append(d);v.play().catch(()=>{});}
const diff=(n,t)=>n==null?'':`<span class="${n>0?'plus':n<0?'minus':''}">${n>0?'+':''}${n}</span> ${t}`;
function follower(){return '<h3>Follower</h3>'+Object.entries(D.kanaele).map(([k,n])=>{const l=D.follower.filter(f=>f.kanal===k);return l.length?`<div class="kanal"><b>${esc(n)}</b>`+l.map(f=>`<div class="f">${ICON[f.app]||''}<strong>${Number(f.jetzt).toLocaleString('de-DE')}</strong><span>${f.woche==null?'':diff(f.woche,'in 1 Woche')}${f.start==null?'':'<br>'+diff(f.start,'seit '+esc(f.seit))}</span></div>`).join('')+'</div>':'';}).join('');}
const SCHRITTE=['Idee','Skript','Stimme','Film','Dein Ja','Gepostet'];
function arbeit(){const l=D.arbeit||[];return l.length?'<h3>In Arbeit</h3>'+l.map(a=>`<div class="arbeit">${bild(a.bild)?`<img src="${bild(a.bild)}" alt="">`:''}<div><b>${esc(a.titel)}</b><small>${esc(D.kanaele[a.kanal]||'')}</small><div class="weg">${SCHRITTE.map((s,i)=>`<i class="${i<a.schritt?'ok':i===a.schritt?'jetzt':''}"></i>`).join('')}</div><small class="jetzt">${esc(SCHRITTE[a.schritt]||'')}</small></div></div>`).join(''):'';}
let chat={kanal:'moschee',art:'Neue Idee',was:'',text:''};
const ARTEN=['Neue Idee','Ändern','Frage'], TIPP={'Neue Idee':'Worum soll es im Video gehen?','Ändern':'Was soll anders werden?','Frage':'Was möchtest du wissen?'};
const nachricht=()=>'Zentrale · '+(D.kanaele[chat.kanal]||'')+' · '+chat.art+(chat.was&&chat.art==='Ändern'?'\nVideo: '+chat.was:'')+'\n'+chat.text.trim();
const ziel=()=>'https://t.me/'+encodeURIComponent(D.bot||'')+'?text='+encodeURIComponent(nachricht());
function assistent(){return `<h1>Assistent</h1><div class="kan">${Object.entries(D.kanaele).map(([k,n])=>`<button data-kanal="${esc(k)}" class="${chat.kanal===k?'an':''}">${esc(n)}</button>`).join('')}</div><div class="tabs">${ARTEN.map(a=>`<button data-art="${a}" class="${chat.art===a?'an':''}">${a}</button>`).join('')}</div>${chat.was&&chat.art==='Ändern'?`<p class="was">${esc(chat.was)}</p>`:''}<textarea id="txt" maxlength="1500" placeholder="${TIPP[chat.art]}">${esc(chat.text)}</textarea><a class="btn ${chat.text.trim()?'':'aus'}" id="ab" target="_blank" rel="noopener noreferrer" href="${esc(ziel())}">In Telegram öffnen</a><p class="hin">Dort nur noch auf Senden tippen. Die Antwort kommt in Telegram.</p>`;}
function start(){const n=D.posts.filter(p=>new Date(p.zeit)>Date.now()&&p.status!=='published').sort((a,b)=>a.zeit.localeCompare(b.zeit))[0];
 const held=n?`<div class="held">${vorschau(n,'gross-v')}<div class="t"><p>Als Nächstes · ${esc(D.kanaele[n.kanal])} · ${wann(n.zeit)}</p><b>${uhr(n.zeit)}</b><p>${esc(n.titel)}</p>${apps(n.apps)}</div></div>`:'<div class="leer">Nichts geplant</div>';
 return `<div class="zwei"><div>${held}${D.strom===false?'<p class="strom">Mac: kein Strom</p>':''}${arbeit()}</div><div>${follower()}</div></div>`;}
function plan(){const heute=tag(Date.now()),morgen=tag(Date.now()+864e5);
 const l=D.posts.filter(p=>tab==='heute'?tag(p.zeit)===heute:tab==='morgen'?tag(p.zeit)===morgen:new Date(p.zeit)>Date.now()-864e5&&new Date(p.zeit)<Date.now()+7*864e5).sort((a,b)=>a.zeit.localeCompare(b.zeit));
 return '<h1>Plan</h1><div class="tabs">'+[['heute','Heute'],['morgen','Morgen'],['woche','Woche']].map(([k,t])=>`<button data-tab="${k}" class="${tab===k?'an':''}">${t}</button>`).join('')+'</div>'+(l.length?'<div class="liste">'+l.map(karte).join('')+'</div>':'<div class="leer">Nichts geplant</div>');}
function zeigen(){
 if(!D){app.innerHTML=`<h1>Zentrale</h1><div class="leer">${esc(fehler||'Öffne deinen geheimen Link.')}</div>`;return;}
 app.innerHTML=(seite==='start'?start():seite==='plan'?plan():assistent())+`<p class="stand">Stand: ${esc(tag(D.stand))} ${esc(uhr(D.stand))}</p><nav>`+[['start','Start'],['plan','Plan'],['chat','Assistent']].map(([k,t])=>`<button data-seite="${k}" class="${seite===k?'an':''}">${t}</button>`).join('')+'</nav>';}
const roh=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
async function laden(){const h=location.hash.match(/k=([A-Za-z0-9_-]{43})/);if(h)localStorage.setItem('k',h[1]);localStorage.removeItem('zugang');
 const k=localStorage.getItem('k');if(!k){zeigen();return;}
 try{const r=await fetch('daten.enc?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('Daten nicht erreichbar ('+r.status+').');
  const b=roh((await r.text()).trim());const s=await crypto.subtle.importKey('raw',roh(k.replace(/-/g,'+').replace(/_/g,'/')+'='),'AES-GCM',false,['decrypt']);
  D=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},s,b.slice(12))));fehler='';}
 catch(e){fehler=e.name==='OperationError'?'Der Link passt nicht.':e.message;}zeigen();}
addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.aendern){chat={kanal:b.dataset.aendern,art:'Ändern',was:b.dataset.was,text:''};seite='chat';zeigen();scrollTo(0,0);}else if(b.dataset.kanal){chat.kanal=b.dataset.kanal;chat.was='';zeigen();}else if(b.dataset.art){chat.art=b.dataset.art;zeigen();}else if(b.dataset.video){spielen(b.dataset.video);}else if(b.dataset.zu){document.getElementById('film').remove();}else if(b.dataset.seite){seite=b.dataset.seite;zeigen();scrollTo(0,0);}else if(b.dataset.tab){tab=b.dataset.tab;zeigen();}});
addEventListener('input',e=>{if(e.target.id==='txt'){chat.text=e.target.value;const a=document.getElementById('ab');a.href=ziel();a.classList.toggle('aus',!chat.text.trim());}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&D)laden();});laden();
addEventListener('hashchange',laden);
