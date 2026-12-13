const VERSION = '1.3.0';
(()=>{'use strict';
const filters = COMMANDS;
const by = new Map(filters.map(f=>[f.id,f]));
const dailyOrder = ['unprotected-extremes','rare-unstarred','dex-ready','dex-blocked','iv90-review','pvp-great','keep-unique','dupes','friend-gift'];
const daily = dailyOrder.filter(id=>by.has(id));
const secrets = filters.filter(f=>f.secret).map(f=>f.id);
const cats = [
  ['dex','Pokédex & evolution','Pokédex et évolution'],['rare','Rarities & origins','Raretés et origines'],
  ['iv','IV / appraisal','IV / évaluation'],['clean','Storage','Inventaire'],['battle','Battles / Max / Mega','Combats / Max / Méga'],
  ['trade','Trades','Échanges'],['ref','Search basics','Syntaxe de base'],['friend','Friends & Pokédex tab','Amis et onglet Pokédex']
];
const $ = id=>document.getElementById(id);
const load = (key,fallback)=>{try{const value=localStorage.getItem('go-fieldguide:'+key);return value===null?fallback:JSON.parse(value);}catch{return fallback;}};
const save = (key,value)=>{try{localStorage.setItem('go-fieldguide:'+key,JSON.stringify(value));}catch{}};
const validLang = (value,fallback)=>['en','fr'].includes(value)?value:fallback;
let ui=validLang(load('ui',navigator.language?.toLowerCase().startsWith('fr')?'fr':'en'),'en');
let game=validLang(load('game','en'),'en');
let view='start', category='all', toastTimer, searchFrame=0, pride=false;
const savedPins=load('pins',[]), pins=new Set(Array.isArray(savedPins)?savedPins.filter(id=>by.has(id)):[]);
const savedBuilder=load('builder',{});
let mode=['80','90','95'].includes(savedBuilder?.mode)?savedBuilder.mode:'90';
const optionIds=['duplicates','pvp','old','today'];
for(const id of optionIds) if(typeof savedBuilder?.[id]==='boolean') $(id).checked=savedBuilder[id];
const tr=key=>(I[ui][key]??key).replace('{version}',VERSION);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const index=new Map(filters.map(f=>[f.id,norm([f.title.en,f.title.fr,f.desc.en,f.desc.fr,f.query.en,f.query.fr,...(cats.find(c=>c[0]===f.cat)||[])].join(' '))]));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const copyTimers=new WeakMap(), pendingCopies=new WeakSet(), modalReturn=new WeakMap();
const copySVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
function copyLabel(button,state='copy'){
  button.replaceChildren();
  if(state==='copy') button.insertAdjacentHTML('afterbegin',copySVG);
  else button.append(el('span','copy-state-icon',state==='copied'?'✓':'…'));
  button.append(el('span','copy-label',tr(state)));
}
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600);}
function sparkle(button){
  if(motion.matches||!button.isConnected)return;
  const r=button.getBoundingClientRect(),colors=pride?['#ff8dab','#ffd66b','#84e1b4','#82d9ff','#b49cff']:['#7ae9d9','#ffdc64','#ffb1ce'];
  for(let i=0;i<6;i++){
    const p=el('i','copy-particle');p.setAttribute('aria-hidden','true');
    p.style.left=(r.left+r.width/2)+'px';p.style.top=(r.top+r.height/2)+'px';p.style.background=colors[i%colors.length];document.body.append(p);
    const angle=(Math.PI*2*i)/6;
    if(typeof p.animate==='function'){
      const a=p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(angle)*39}px,${Math.sin(angle)*29-10}px) rotate(100deg)`,opacity:0}],{duration:430,easing:'cubic-bezier(.15,.65,.25,1)'});
      a.finished.catch(()=>{}).finally(()=>p.remove());
    }else p.remove();
  }
}
function resetCopy(button){clearTimeout(copyTimers.get(button));button.classList.remove('ok','is-copied');if(!pendingCopies.has(button))copyLabel(button);}
function currentOptions(){return Object.fromEntries(optionIds.map(id=>[id,$(id).checked]));}
function track(name,data={}){Analytics.track(name,{ui_language:ui,game_language:game,...data});}
function showDialog(dialog,trigger){
  if(dialog.open)return;
  modalReturn.set(dialog,trigger||document.activeElement);
  dialog.showModal();document.body.classList.add('modal-open');
}
function setupDialog(dialog,close){
  close.addEventListener('click',()=>dialog.close());
  let backdropDown=false;
  const outside=e=>{const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
  dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e);});
  dialog.addEventListener('pointercancel',()=>{backdropDown=false;});
  // Native modal dialogs let Tab escape to browser chrome in recent Chromium; keep focus cycling inside.
  dialog.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const items=[...dialog.querySelectorAll('a[href],button:not([disabled]),textarea,input:not([disabled]),select,[tabindex]:not([tabindex="-1"])')].filter(n=>n.getClientRects().length);
    if(!items.length)return;
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  });
  dialog.addEventListener('click',e=>{if(backdropDown&&e.target===dialog&&outside(e))dialog.close();backdropDown=false;});
  dialog.addEventListener('close',()=>{
    backdropDown=false;
    if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');
    const target=modalReturn.get(dialog);if(target?.isConnected)target.focus({preventScroll:true});else $('search').focus({preventScroll:true});
  });
}
async function copyText(query,button,eventData){
  if(pendingCopies.has(button))return;
  pendingCopies.add(button);clearTimeout(copyTimers.get(button));button.classList.remove('ok','is-copied');button.setAttribute('aria-busy','true');copyLabel(button,'copying');
  // Capture everything before await so a language/view change cannot alter the payload.
  const payload={ui_language:ui,game_language:game,...eventData};
  let ok=false;
  try{if(navigator.clipboard?.writeText&&window.isSecureContext){await navigator.clipboard.writeText(query);ok=true;}}catch{}
  if(!ok){
    const field=el('textarea','clipboard-buffer');field.value=query;field.readOnly=true;field.tabIndex=-1;field.setAttribute('aria-hidden','true');
    const previous=document.activeElement;document.body.append(field);field.focus({preventScroll:true});field.select();field.setSelectionRange(0,query.length);
    try{ok=document.execCommand('copy');}catch{}field.remove();
    if(previous?.isConnected)previous.focus({preventScroll:true});
  }
  pendingCopies.delete(button);
  if(button.isConnected)button.removeAttribute('aria-busy');
  if(ok){
    const event=payload.event;delete payload.event;Analytics.track(event,payload);
    toast(tr('copied'));
    if(button.isConnected){copyLabel(button,'copied');button.classList.add('ok','is-copied');sparkle(button);copyTimers.set(button,setTimeout(()=>{if(button.isConnected){copyLabel(button);button.classList.remove('ok','is-copied');}},1300));}
  }else{
    if(button.isConnected)copyLabel(button);
    $('manualCopyText').value=query;showDialog($('manualCopyDialog'),button);$('manualCopyText').focus();$('manualCopyText').select();toast(tr('copyingFailed'));
  }
}
function catName(id){const c=cats.find(c=>c[0]===id);return c?c[ui==='en'?1:2]:id;}
function badge(cls,text){return el('span','badge '+cls,text);}
function copyButton(id,title){const b=el('button','copy');b.type='button';b.dataset.copyId=id;copyLabel(b);b.setAttribute('aria-label',tr('copy')+': '+title);return b;}
function row(f,number){
  const r=el('article','row');r.id='cmd-'+f.id;r.dataset.commandId=f.id;
  const info=el('div','rowinfo'),title=el('h3','rowtitle');
  if(number!==undefined)title.append(el('span','num',String(number+1).padStart(2,'0')));
  title.append(el('span',null,f.title[ui]));
  if(f.scope==='friends')title.append(badge('scope',tr('friends')));
  else if(f.scope==='pokedex')title.append(badge('scope',tr('dexui')));
  if(f.approximate||f.status==='approximate')title.append(badge('warn',tr('approximate')));
  else if(f.review)title.append(badge('warn',tr('review')));
  else if(f.status==='community'||(!f.status&&f.community))title.append(badge('',tr('community')));
  else if(f.status==='official')title.append(badge('official',tr('official')));
  info.append(title,el('p','desc',f.desc[ui]));
  const command=el('code','cmd',f.query[game]);command.dir='ltr';command.setAttribute('lang',game);
  const actions=el('div','actions'),copy=copyButton(f.id,f.title[ui]),pin=el('button','pin',pins.has(f.id)?'★':'☆');pin.type='button';pin.dataset.pinId=f.id;
  updatePin(pin,f);actions.append(copy,pin);r.append(info,command,actions);return r;
}
function updatePin(pin,f){const active=pins.has(f.id);pin.textContent=active?'★':'☆';pin.classList.toggle('is-pinned',active);pin.setAttribute('aria-pressed',String(active));pin.setAttribute('aria-label',tr(active?'unpin':'pin')+': '+f.title[ui]);pin.title=tr(active?'unpin':'pin');}
function addGroup(host,title,sub,items,numbered=false){
  if(!items.length)return;const section=el('section','group'),heading=el('div','grouphead'),list=el('div','list');heading.append(el('h2',null,title));if(sub)heading.append(el('small',null,sub));
  const fragment=document.createDocumentFragment();items.forEach((f,i)=>fragment.append(row(f,numbered?i:undefined)));list.append(fragment);section.append(heading,list);host.append(section);
}
function renderTabs(){
  const fragment=document.createDocumentFragment();
  for(const id of ['start','secret','all','pinned','builder']){
    const prefix=id==='secret'?'✦ ':id==='pinned'?'★ ':id==='builder'?'>_ ':'';
    const count=id==='pinned'?pins.size:id==='secret'?secrets.length:id==='all'?filters.length:null;
    const button=el('button','tab',prefix+tr(id)+(count===null?'':' '+count));button.type='button';button.dataset.tab=id;button.setAttribute('aria-pressed',String(view===id));fragment.append(button);
  }
  $('tabs').replaceChildren(fragment);
}
function updatePinnedCount(){const b=$('tabs').querySelector('[data-tab="pinned"]');if(b)b.textContent='★ '+tr('pinned')+' '+pins.size;}
function renderCats(){
  $('cats').hidden=view==='builder'||Boolean($('search').value.trim());if($('cats').hidden)return;
  const fragment=document.createDocumentFragment();
  for(const id of ['all',...cats.map(c=>c[0])]){const b=el('button',null,id==='all'?tr('all'):catName(id));b.type='button';b.dataset.cat=id;b.setAttribute('aria-pressed',String(category===id));fragment.append(b);}
  $('cats').replaceChildren(fragment);
}
function renderResults(){
  const search=norm($('search').value.trim());const isBuilder=view==='builder'&&!search;
  $('builder').hidden=!isBuilder;$('results').hidden=isBuilder;$('languageStatus').textContent=tr(game==='en'?'langStatus':'langFR');
  if(isBuilder){$('status').textContent='cleanup.sh';renderBuilder();return;}
  const fragment=document.createDocumentFragment();let items;
  // Search is global: selected tabs/categories never hide a matching command.
  if(search){items=filters.filter(f=>search.split(/\s+/).every(word=>index.get(f.id).includes(word)));addGroup(fragment,tr('searchHead'),'',items);}
  else if(view==='start'&&category==='all'){
    const first=daily.map(id=>by.get(id));const shown=new Set(daily);const extra=secrets.filter(id=>!shown.has(id)).slice(0,8).map(id=>by.get(id));
    addGroup(fragment,tr('dailyHead'),tr('dailySub'),first,true);addGroup(fragment,tr('secretHead'),tr('secretSub'),extra);items=[...first,...extra];
  }else{
    items=filters.filter(f=>(category==='all'||f.cat===category)&&(view!=='secret'||f.secret)&&(view!=='pinned'||pins.has(f.id)));
    if(view==='secret')addGroup(fragment,tr('secretHead'),tr('secretSub'),items);
    else if(view==='pinned')addGroup(fragment,tr('pinsHead'),tr('pinsSub'),items);
    else for(const c of cats)addGroup(fragment,catName(c[0]),'',items.filter(f=>f.cat===c[0]));
  }
  if(!items.length){const empty=el('div','empty');empty.append(el('p',null,tr('noMatches')));const reset=el('button','empty-reset',tr('clearFilters'));reset.type='button';reset.dataset.reset='true';empty.append(reset);fragment.append(empty);}
  $('results').replaceChildren(fragment);$('status').textContent=`${items.length} / ${filters.length} ${tr('count')}`;
}
function renderBuilder(){
  const options=currentOptions();save('builder',{mode,...options});const query=cleanupQuery(game,mode,options);
  $('builderQuery').textContent=query;$('builderQuery').setAttribute('lang',game);$('queryLength').textContent=query.length+' '+tr('chars');$('bound').textContent=tr('bound'+mode);
  $('old').disabled=options.today;
  document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  resetCopy($('builderCopy'));$('builderCopy').setAttribute('aria-label',tr('copy')+': '+tr('output'));
  $('megaPreflight').textContent=TERMS[game].mega+'1-&!'+TERMS[game].favorite;$('megaPreflight').dir='ltr';$('megaPreflight').setAttribute('lang',game);resetCopy($('megaPreflightCopy'));$('megaPreflightCopy').setAttribute('aria-label',tr('copy')+': '+tr('preflightLabel'));
  if($('diagnosticsDetails').open)renderDiagnostics();else $('diagnostics').replaceChildren();
}
function renderDiagnostics(){
  const fragment=document.createDocumentFragment();$('builderQuery').textContent.split('&').forEach((clause,i)=>{const d=el('div','diagrow'),code=el('code',null,clause),b=el('button','copy');code.dir='ltr';code.setAttribute('lang',game);b.type='button';b.dataset.diagnostic=String(i);copyLabel(b);b.setAttribute('aria-label',tr('copy')+': '+clause);d.append(el('span','num',String(i+1).padStart(2,'0')),code,b);fragment.append(d);});$('diagnostics').replaceChildren(fragment);
}
function render(){
  document.documentElement.lang=ui;document.title=tr('pageTitle');$('version').textContent='v'+VERSION;$('ui').value=ui;$('game').value=game;
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i));document.querySelectorAll('[data-i-title]').forEach(n=>n.title=tr(n.dataset.iTitle));
  $('homeLink').setAttribute('aria-label',tr('reload'));$('search').placeholder=tr('placeholder');$('clear').setAttribute('aria-label',tr('clear'));
  $('tabs').setAttribute('aria-label',tr('tabsLabel'));$('cats').setAttribute('aria-label',tr('catsLabel'));$('creditsClose').setAttribute('aria-label',tr('close'));$('manualCopyClose').setAttribute('aria-label',tr('close'));
  $('manualCopyText').setAttribute('aria-label',tr('manualTitle'));$('reference').setAttribute('aria-label',tr('syntaxTitle'));
  $('prideTrigger').setAttribute('aria-label',pride?tr('prideToggle'):tr('prideHint'));$('prideTrigger').title=pride?tr('prideToggle'):tr('prideHint');$('prideMessage').textContent=tr('prideOn');
  renderTabs();renderCats();renderResults();
}
function chooseView(next){const changed=next!==view;cancelAnimationFrame(searchFrame);view=next;category='all';$('search').value='';renderTabs();renderCats();renderResults();if(changed)track('view_change',{view:next});}
function togglePride(){
  pride=!pride;document.body.classList.toggle('pride-mode',pride);$('prideStrip').hidden=!pride;$('prideTrigger').setAttribute('aria-pressed',String(pride));
  $('prideTrigger').setAttribute('aria-label',pride?tr('prideToggle'):tr('prideHint'));$('prideTrigger').title=pride?tr('prideToggle'):tr('prideHint');$('prideMessage').textContent=tr('prideOn');toast(tr(pride?'prideOn':'prideOff'));if(pride)sparkle($('prideTrigger'));
  // An Easter egg is local to this page. It is neither stored nor tracked.
}
$('homeLink').addEventListener('click',event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();location.reload();}});
$('ui').addEventListener('change',event=>{ui=validLang(event.target.value,ui);save('ui',ui);render();track('language_change',{kind:'interface',value:ui});});
$('game').addEventListener('change',event=>{game=validLang(event.target.value,game);save('game',game);render();track('language_change',{kind:'game',value:game});});
$('tabs').addEventListener('click',event=>{const b=event.target.closest('[data-tab]');if(!b)return;const next=b.dataset.tab;chooseView(next);$('tabs').querySelector(`[data-tab="${next}"]`)?.focus({preventScroll:true});});
$('cats').addEventListener('click',event=>{const b=event.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;if(view==='start')view='all';renderTabs();renderCats();renderResults();$('cats').querySelector(`[data-cat="${category}"]`)?.focus({preventScroll:true});});
$('search').addEventListener('input',()=>{cancelAnimationFrame(searchFrame);searchFrame=requestAnimationFrame(()=>{renderCats();renderResults();});});
$('search').addEventListener('keydown',event=>{if(event.key==='Enter'&&['pride','rainbow','arc-en-ciel','🏳️‍🌈'].includes(norm($('search').value.trim()))){event.preventDefault();cancelAnimationFrame(searchFrame);$('search').value='';togglePride();renderCats();renderResults();}});
$('clear').addEventListener('click',()=>{cancelAnimationFrame(searchFrame);$('search').value='';renderCats();renderResults();$('search').focus();});
document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]')||event.isComposing)return;
  const active=document.activeElement,editable=active?.isContentEditable||active?.closest('input,textarea,select');
  if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!editable){event.preventDefault();$('search').focus();}
  if(event.key==='Escape'&&active===$('search')){cancelAnimationFrame(searchFrame);$('search').value='';renderCats();renderResults();}
});
$('results').addEventListener('click',event=>{
  const copy=event.target.closest('[data-copy-id]');
  if(copy){const f=by.get(copy.dataset.copyId);if(f)copyText(f.query[game],copy,{event:'command_copy',command_id:f.id,category:f.cat,scope:f.scope,view});return;}
  const pin=event.target.closest('[data-pin-id]');
  if(pin){const f=by.get(pin.dataset.pinId);if(!f)return;const before=[...$('results').querySelectorAll('[data-pin-id]')].indexOf(pin);if(pins.has(f.id))pins.delete(f.id);else pins.add(f.id);save('pins',[...pins]);updatePin(pin,f);updatePinnedCount();track('command_pin',{command_id:f.id,pinned:pins.has(f.id)});
    if(view==='pinned'&&!$('search').value.trim()&&!pins.has(f.id)){renderResults();const list=$('results').querySelectorAll('[data-pin-id]');(list[Math.min(before,list.length-1)]||$('tabs').querySelector('[data-tab="pinned"]')).focus({preventScroll:true});}return;
  }
  if(event.target.closest('[data-reset]')){chooseView('all');$('search').focus();}
});
$('modes').addEventListener('click',event=>{const b=event.target.closest('[data-mode]');if(b){mode=b.dataset.mode;renderBuilder();}});
for(const id of optionIds)$(id).addEventListener('change',renderBuilder);
$('builderCopy').addEventListener('click',()=>copyText($('builderQuery').textContent,$('builderCopy'),{event:'cleanup_copy',threshold:mode,...currentOptions()}));
$('megaPreflightCopy').addEventListener('click',()=>copyText($('megaPreflight').textContent,$('megaPreflightCopy'),{event:'command_copy',command_id:'mega-preflight',category:'battle',scope:'storage',view:'builder'}));
$('diagnosticsDetails').addEventListener('toggle',()=>{if($('diagnosticsDetails').open)renderDiagnostics();});
$('diagnostics').addEventListener('click',event=>{const b=event.target.closest('[data-diagnostic]');if(!b)return;const i=Number(b.dataset.diagnostic),query=$('builderQuery').textContent.split('&')[i];if(query)copyText(query,b,{event:'diagnostic_copy',threshold:mode,clause_index:i});});
setupDialog($('creditsDialog'),$('creditsClose'));setupDialog($('manualCopyDialog'),$('manualCopyClose'));
$('creditsOpen').addEventListener('click',()=>{showDialog($('creditsDialog'),$('creditsOpen'));track('credits_open');});
$('studioLink').addEventListener('click',()=>track('studio_click'));
$('prideTrigger').addEventListener('click',togglePride);
render();
})();
