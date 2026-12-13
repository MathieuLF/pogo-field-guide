const VERSION = '1.4.0';
(()=>{'use strict';
const filters = COMMANDS;
const by = new Map(filters.map(f=>[f.id,f]));
const phases = {'unprotected-extremes':'protect','rare-unstarred':'protect','dex-ready':'evolve','dex-blocked':'evolve','iv90-review':'review','pvp-great':'review','keep-unique':'review','dupes':'review','friend-gift':'social'};
const daily = Object.keys(phases).filter(id=>by.has(id));
const secrets = filters.filter(f=>f.secret).map(f=>f.id);
const views = ['start','all','builder','guide'];
const cats = [
  ['dex','Pokédex & evolution','Pokédex et évolution','Missing entries, evolutions and Megas','Entrées manquantes, évolutions et Méga'],
  ['rare','Rarities & origins','Raretés et origines','Shiny, legendary, costumes and regions','Chromatiques, légendaires, costumes et régions'],
  ['iv','IV & appraisal','IV et évaluation','Stars, hundos and stat bands','Étoiles, hundos et plages de stats'],
  ['clean','Storage','Inventaire','Duplicates, tags and free space','Doublons, tags et place libre'],
  ['battle','Battles, Max & Mega','Combats, Max et Méga','Moves, types, raids and Max battles','Attaques, types, raids et combats Max'],
  ['trade','Trades','Échanges','Lucky odds and trade evolutions','Chances de chanceux et évolutions par échange'],
  ['ref','Search basics','Syntaxe de base','Names, types, CP, dates and more','Noms, types, PC, dates et plus'],
  ['friend','Friends & Pokédex tab','Amis et onglet Pokédex','Searches for other screens','Recherches pour les autres écrans']
];
const ICONS = {
  dex:'<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  rare:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M12 21L8 9l4-6 4 6"/>',
  iv:'<path d="M12 20V10M18 20V4M6 20v-4"/>',
  clean:'<path d="M21 8v13H3V8"/><path d="M1 3h22v5H1zM10 12h4"/>',
  battle:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
  trade:'<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  ref:'<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
  friend:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  official:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  community:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  verify:'<circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.6-4.6M8 11l2 2 4-4"/>',
  place:'<path d="M20 10c0 6.5-8 12-8 12s-8-5.5-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
  sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  star:'<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/>',
  routine:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.2 2"/>',
  search:'<circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.6-4.6"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const svg=name=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const LEGEND = {
  official:{icon:'official',label:'lvlOfficial',desc:'lvlOfficialDesc'},
  community:{icon:'community',label:'lvlCommunity',desc:'lvlCommunityDesc'},
  verify:{icon:'verify',label:'lvlVerify',desc:'lvlVerifyDesc'},
  storage:{icon:'place',label:'whereStorage',desc:'whereStorageDesc'},
  friends:{icon:'place',label:'whereFriends',desc:'whereFriendsDesc'},
  pokedex:{icon:'place',label:'whereDex',desc:'whereDexDesc'},
  secret:{glyph:'✦',label:'secretMark',desc:'secretMarkDesc'},
  pin:{glyph:'★',label:'pinMark',desc:'pinMarkDesc'}
};
const LEGEND_GROUPS = [['legendReliability',['official','community','verify']],['legendWhere',['storage','friends','pokedex']],['legendMarks',['secret','pin']]];

const $ = id=>document.getElementById(id);
const load = (key,fallback)=>{try{const value=localStorage.getItem('go-fieldguide:'+key);return value===null?fallback:JSON.parse(value);}catch{return fallback;}};
const save = (key,value)=>{try{localStorage.setItem('go-fieldguide:'+key,JSON.stringify(value));}catch{}};
const validLang = (value,fallback)=>['en','fr'].includes(value)?value:fallback;
let ui=validLang(load('ui',navigator.language?.toLowerCase().startsWith('fr')?'fr':'en'),'en');
let game=validLang(load('game','en'),'en');
let view='start', category='all', onlySecret=false, onlyPinned=false, toastTimer, searchFrame=0, pride=false, stagger=0;
const savedPins=load('pins',[]), pins=new Set(Array.isArray(savedPins)?savedPins.filter(id=>by.has(id)):[]);
const savedBuilder=load('builder',{});
let mode=['80','90','95'].includes(savedBuilder?.mode)?savedBuilder.mode:'90';
const optionIds=['duplicates','pvp','old','today'];
for(const id of optionIds) if(typeof savedBuilder?.[id]==='boolean') $(id).checked=savedBuilder[id];
const tr=key=>(I[ui][key]??key).replace('{version}',VERSION);
const langName=code=>code==='en'?'English':'Français';
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const index=new Map(filters.map(f=>[f.id,norm([f.title.en,f.title.fr,f.desc.en,f.desc.fr,f.query.en,f.query.fr,...(cats.find(c=>c[0]===f.cat)||[])].join(' '))]));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const copyTimers=new WeakMap(), pendingCopies=new WeakSet(), modalReturn=new WeakMap();
const level=f=>(f.status==='approximate'||f.review)?'verify':f.status==='official'?'official':'community';
const scopeKey=f=>f.scope==='friends'?'friends':f.scope==='pokedex'?'pokedex':null;
const catName=id=>{const c=cats.find(c=>c[0]===id);return c?c[ui==='en'?1:2]:id;};
const catSub=id=>{const c=cats.find(c=>c[0]===id);return c?c[ui==='en'?3:4]:'';};

/* Syntax colouring: numbers/ranges, & | , | ! operators and @ # + < > symbols. */
function highlight(code,query){
  code.replaceChildren();
  const re=/(\d+-\d*\*?|-\d+\*?|\d+\*?)|([&,!:;])|([@#+<>])/g;let last=0,m;
  while((m=re.exec(query))){
    if(m.index>last)code.append(query.slice(last,m.index));
    const cls=m[1]?'t-num':m[2]?(m[2]==='&'?'t-and':m[2]==='!'?'t-not':'t-or'):'t-sym';
    code.append(el('span',cls,m[0]));if(m[0]===','||m[0]==='&')code.append(el('wbr'));last=re.lastIndex;
  }
  if(last<query.length)code.append(query.slice(last));
}
/* Wrap search hits in <mark>, ignoring case and accents. */
function marked(text,words){
  const frag=document.createDocumentFragment();
  if(!words.length){frag.append(text);return frag;}
  let n='';const map=[];
  for(let i=0;i<text.length;i++)for(const ch of norm(text[i])){n+=ch;map.push(i);}
  const hits=new Array(text.length).fill(false);
  for(const w of words){let p=n.indexOf(w);while(p!==-1){for(let k=p;k<p+w.length;k++)hits[map[k]]=true;p=n.indexOf(w,p+w.length);}}
  for(let i=0;i<text.length;){const h=hits[i];let j=i;while(j<text.length&&hits[j]===h)j++;const s=text.slice(i,j);frag.append(h?el('mark',null,s):s);i=j;}
  return frag;
}
function copyLabel(button,state='copy'){
  const host=button.querySelector('.cmd-copy')||button;
  host.replaceChildren();
  host.insertAdjacentHTML('afterbegin',svg(state==='copied'?'check':'copy'));
  host.append(el('span','copy-label',tr(state)));
}
function toast(text,ok=true){
  clearTimeout(toastTimer);const t=$('toast');t.replaceChildren();
  if(ok)t.insertAdjacentHTML('afterbegin',svg('check'));
  t.append(el('span',null,text));t.classList.remove('show');void t.offsetWidth;t.classList.add('show');
  toastTimer=setTimeout(()=>t.classList.remove('show'),2600);
}
function sparkle(button,point){
  if(motion.matches||!button.isConnected)return;
  const r=button.getBoundingClientRect();
  const x=point?.x??(r.left+r.width/2),y=point?.y??(r.top+r.height/2);
  const colors=pride?['#ff8dab','#ffd66b','#84e1b4','#82d9ff','#b49cff']:['#6cf0dc','#ffd75e','#ff9dc4','#8ab8ff'];
  const count=12;
  for(let i=0;i<count;i++){
    const p=el('i','particle'+(i%3===0?' star':''));p.setAttribute('aria-hidden','true');
    p.style.left=x+'px';p.style.top=y+'px';p.style.background=colors[i%colors.length];document.body.append(p);
    const angle=(Math.PI*2*i)/count+Math.random()*.4,dist=34+Math.random()*34;
    if(typeof p.animate==='function'){
      const a=p.animate([{transform:'translate(-50%,-50%) scale(1) rotate(0)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(angle)*dist}px),calc(-50% + ${Math.sin(angle)*dist-14}px)) scale(.3) rotate(${160+Math.random()*120}deg)`,opacity:0}],{duration:620+Math.random()*200,easing:'cubic-bezier(.12,.7,.25,1)'});
      a.finished.catch(()=>{}).finally(()=>p.remove());
    }else p.remove();
  }
}
function resetCopy(button){clearTimeout(copyTimers.get(button));button.classList.remove('is-copied');if(!pendingCopies.has(button))copyLabel(button);}
function currentOptions(){return Object.fromEntries(optionIds.map(id=>[id,$(id).checked]));}
function track(name,data={}){Analytics.track(name,{ui_language:ui,game_language:game,...data});}
function transition(fn){if(!motion.matches&&typeof document.startViewTransition==='function')document.startViewTransition(fn);else fn();}

/* Dialogs */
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
async function copyText(query,button,eventData,point){
  if(pendingCopies.has(button))return;
  pendingCopies.add(button);clearTimeout(copyTimers.get(button));button.classList.remove('is-copied');button.setAttribute('aria-busy','true');copyLabel(button,'copying');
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
    if(button.isConnected){
      copyLabel(button,'copied');button.classList.remove('is-copied');void button.offsetWidth;button.classList.add('is-copied');sparkle(button,point);
      copyTimers.set(button,setTimeout(()=>{if(button.isConnected){copyLabel(button);button.classList.remove('is-copied');}},1500));
    }
  }else{
    if(button.isConnected)copyLabel(button);
    $('manualCopyText').value=query;showDialog($('manualCopyDialog'),button);$('manualCopyText').focus();$('manualCopyText').select();toast(tr('copyingFailed'),false);
  }
}

/* Building blocks */
function badgeContent(node,key){
  const def=LEGEND[key];
  if(def.icon)node.insertAdjacentHTML('afterbegin',svg(def.icon));else node.append(el('span','glyph',def.glyph));
  node.append(el('span',null,tr(def.label)));
}
function badge(key){
  const b=el('button','badge b-'+key);b.type='button';b.dataset.legend=key;badgeContent(b,key);
  b.title=tr(LEGEND[key].desc);b.setAttribute('aria-haspopup','dialog');return b;
}
function buildLegend(host){
  const frag=document.createDocumentFragment();
  for(const [title,keys] of LEGEND_GROUPS){
    const g=el('div','legend-group');g.append(el('h4',null,tr(title)));
    for(const key of keys){const item=el('div','legend-item');item.dataset.key=key;const b=el('span','badge b-'+key);badgeContent(b,key);item.append(b,el('p',null,tr(LEGEND[key].desc)));g.append(item);}
    frag.append(g);
  }
  host.replaceChildren(frag);
}
function cmdButton(query){
  const b=el('button','cmd');b.type='button';
  const code=el('code');code.dir='ltr';code.setAttribute('lang',game);highlight(code,query);
  b.append(code,el('span','cmd-copy'));copyLabel(b);return b;
}
function updatePin(pin,f){
  const active=pins.has(f.id);pin.replaceChildren(el('span','star',active?'★':'☆'));
  pin.classList.toggle('is-pinned',active);pin.setAttribute('aria-pressed',String(active));
  pin.setAttribute('aria-label',tr(active?'unpin':'pin')+': '+f.title[ui]);pin.title=tr(active?'unpin':'pin');
}
function card(f,{number,phase,words=[]}={}){
  const c=el('article','card cat-'+f.cat);c.dataset.commandId=f.id;
  const top=el('div','card-top'),title=el('h3','card-title');
  if(number!==undefined)title.append(el('span','num',String(number+1).padStart(2,'0')));
  const name=el('span','card-name');name.append(marked(f.title[ui],words));title.append(name);
  const pin=el('button','pin');pin.type='button';pin.dataset.pinId=f.id;updatePin(pin,f);
  top.append(title,pin);
  const tags=el('div','tags');
  if(phase)tags.append(el('span','phase ph-'+phase,tr('phase_'+phase)));
  tags.append(badge(level(f)));
  const scope=scopeKey(f);if(scope)tags.append(badge(scope));
  if(f.secret)tags.append(badge('secret'));
  const desc=el('p','desc');desc.append(marked(f.desc[ui],words));
  const cmd=cmdButton(f.query[game]);cmd.dataset.copyId=f.id;cmd.setAttribute('aria-label',tr('copy')+': '+f.title[ui]);
  c.append(top,tags,desc,cmd);
  if(!motion.matches)c.style.setProperty('--d',Math.min(stagger++,14)*28+'ms');
  return c;
}
function group(host,{title,sub,items,cls='',icon,more,numbered=false,withPhase=false,words}){
  if(!items.length)return;
  const s=el('section','group '+cls),head=el('header','group-head');
  if(icon){const t=el('span','group-icon');t.innerHTML=svg(icon);head.append(t);}
  const text=el('div','group-text'),h2=el('h2',null,title);h2.append(el('span','group-count',String(items.length)));text.append(h2);
  if(sub)text.append(el('p',null,sub));head.append(text);
  if(more){const m=el('button','more');m.type='button';m.dataset.more=more.action;m.append(el('span',null,more.label));m.insertAdjacentHTML('beforeend',svg('arrow'));head.append(m);}
  const list=el('div','list'+(numbered?' timeline':''));
  items.forEach((f,i)=>list.append(card(f,{number:numbered?i:undefined,phase:withPhase?phases[f.id]:undefined,words})));
  s.append(head,list);host.append(s);
}
function emptyState(text,hint){
  const box=el('div','empty');box.append(el('span','empty-ball'),el('p','empty-title',text));
  if(hint)box.append(el('p','empty-hint',hint));
  const reset=el('button','btn-ghost',tr('clearFilters'));reset.type='button';reset.dataset.reset='true';box.append(reset);return box;
}

/* Rendering */
function renderTabs(){
  const i=views.indexOf(view);$('tabs').dataset.active=String(i);
  $('tabs').querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
}
function renderFilters(){
  const base=filters.filter(f=>(!onlySecret||f.secret)&&(!onlyPinned||pins.has(f.id)));
  const frag=document.createDocumentFragment();
  for(const id of ['all',...cats.map(c=>c[0])]){
    const n=id==='all'?base.length:base.filter(f=>f.cat===id).length;
    const b=el('button','chip'+(id==='all'?'':' cat-'+id)+(n?'':' is-empty'));b.type='button';b.dataset.cat=id;b.setAttribute('aria-pressed',String(category===id));
    if(id!=='all')b.append(el('span','chip-dot'));
    b.append(el('span',null,id==='all'?tr('all'):catName(id)),el('small',null,String(n)));frag.append(b);
  }
  $('cats').replaceChildren(frag);
  $('filterSecret').setAttribute('aria-pressed',String(onlySecret));$('filterPinned').setAttribute('aria-pressed',String(onlyPinned));
  $('secretCount').textContent=String(secrets.length);$('pinnedCount').textContent=String(pins.size);
}
function renderResults({animate=true}={}){
  const words=norm($('search').value.trim()).split(/\s+/).filter(Boolean);
  const current=words.length?'search':view;
  document.body.dataset.view=current;
  $('hero').hidden=current!=='start';
  $('results').hidden=current==='builder'||current==='guide';
  $('builder').hidden=current!=='builder';$('guide').hidden=current!=='guide';
  $('filters').hidden=current!=='all';
  $('statusline').hidden=current==='builder'||current==='guide';
  $('gameStatus').textContent=tr('gameIs').replace('{lang}',langName(game));
  if(current==='all')renderFilters();
  if(current==='builder'){renderBuilder();return;}
  if(current==='guide')return;
  stagger=animate?0:99;
  const frag=document.createDocumentFragment();let shown=0,empty=null;
  if(current==='search'){
    const items=filters.filter(f=>words.every(w=>index.get(f.id).includes(w)));shown=items.length;
    group(frag,{title:tr('searchHead'),items,icon:'search',cls:'g-search',words});
    if(!items.length)empty=emptyState(tr('noMatches'),tr('noMatchesHint'));
  }else if(current==='start'){
    const pinned=[...pins].map(id=>by.get(id)).filter(Boolean);
    const first=daily.map(id=>by.get(id));
    const seen=new Set(daily);const extra=secrets.filter(id=>!seen.has(id)).slice(0,6).map(id=>by.get(id));
    group(frag,{title:tr('pinsHead'),sub:tr('pinsSub'),items:pinned,icon:'star',cls:'g-pins'});
    group(frag,{title:tr('dailyHead'),sub:tr('dailySub'),items:first,icon:'routine',cls:'g-daily',numbered:true,withPhase:true});
    group(frag,{title:tr('secretHead'),sub:tr('secretSub'),items:extra,icon:'sparkle',cls:'g-secret',more:{action:'secret',label:tr('secretMore').replace('{n}',secrets.length)}});
    shown=new Set([...pinned,...first,...extra]).size;
  }else{
    const items=filters.filter(f=>(category==='all'||f.cat===category)&&(!onlySecret||f.secret)&&(!onlyPinned||pins.has(f.id)));shown=items.length;
    for(const c of cats)group(frag,{title:catName(c[0]),sub:catSub(c[0]),items:items.filter(f=>f.cat===c[0]),icon:c[0],cls:'g-cat cat-'+c[0]});
    if(!items.length)empty=onlyPinned&&!pins.size?emptyState(tr('noPins')):emptyState(tr('noMatches'));
  }
  if(empty)frag.append(empty);
  $('results').classList.toggle('no-anim',!animate);
  $('results').replaceChildren(frag);
  $('status').textContent=current==='start'?'':`${shown} / ${filters.length} ${tr('count')}`;
}
function renderBuilder(){
  const options=currentOptions();save('builder',{mode,...options});const query=cleanupQuery(game,mode,options);
  highlight($('builderQuery'),query);$('builderQuery').setAttribute('lang',game);
  $('queryLength').textContent=query.length+' '+tr('chars');$('bound').textContent=tr('bound'+mode);
  $('old').disabled=options.today;$('old').closest('.switch').classList.toggle('is-disabled',options.today);
  $('modes').dataset.active=String(['80','90','95'].indexOf(mode));
  document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  resetCopy($('builderCopy'));$('builderCopy').setAttribute('aria-label',tr('copy')+': '+tr('output'));
  const pre=TERMS[game].mega+'1-&!'+TERMS[game].favorite;
  const code=$('megaPreflight');highlight(code,pre);code.dir='ltr';code.setAttribute('lang',game);code.dataset.query=pre;
  resetCopy($('megaPreflightCopy'));$('megaPreflightCopy').setAttribute('aria-label',tr('copy')+': '+tr('preflightLabel'));
  if($('diagnosticsDetails').open)renderDiagnostics();else $('diagnostics').replaceChildren();
}
function renderDiagnostics(){
  const fragment=document.createDocumentFragment();
  $('builderQuery').textContent.split('&').forEach((clause,i)=>{
    const d=el('div','diagrow'),code=el('code'),b=el('button','mini-copy');code.dir='ltr';code.setAttribute('lang',game);highlight(code,clause);
    b.type='button';b.dataset.diagnostic=String(i);copyLabel(b);b.setAttribute('aria-label',tr('copy')+': '+clause);
    d.append(el('span','num',String(i+1).padStart(2,'0')),code,b);fragment.append(d);
  });
  $('diagnostics').replaceChildren(fragment);
}
function renderLanguages(){
  $('langUiCode').textContent=ui.toUpperCase();$('langGameCode').textContent=game.toUpperCase();
  $('langOpen').setAttribute('aria-label',`${tr('langTitle')} — ${tr('ui')}: ${langName(ui)}, ${tr('game')}: ${langName(game)}`);
  for(const [id,value] of [['uiSeg',ui],['gameSeg',game]]){
    const seg=$(id),buttons=[...seg.querySelectorAll('button')];
    seg.dataset.active=String(buttons.findIndex(b=>b.dataset.value===value));
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===value)));
  }
  const sample=by.get('dex-ready');if(sample){highlight($('langPreview'),sample.query[game]);$('langPreview').setAttribute('lang',game);}
}
function render(){
  document.documentElement.lang=ui;document.title=tr('pageTitle');$('version').textContent='v'+VERSION;
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=tr(n.dataset.i));
  document.querySelectorAll('[data-i-title]').forEach(n=>n.title=tr(n.dataset.iTitle));
  $('homeLink').setAttribute('aria-label',tr('reload'));$('search').placeholder=tr('placeholder');$('clear').setAttribute('aria-label',tr('clear'));
  $('tabs').setAttribute('aria-label',tr('tabsLabel'));$('cats').setAttribute('aria-label',tr('catsLabel'));
  for(const id of ['creditsClose','manualCopyClose','langClose','legendClose'])$(id).setAttribute('aria-label',tr('close'));
  $('manualCopyText').setAttribute('aria-label',tr('manualTitle'));$('toTop').setAttribute('aria-label',tr('toTop'));
  $('prideTrigger').setAttribute('aria-label',pride?tr('prideToggle'):tr('prideHint'));$('prideTrigger').title=pride?tr('prideToggle'):tr('prideHint');$('prideMessage').textContent=tr('prideOn');
  $('statCommands').textContent=String(filters.length);$('statSecret').textContent=String(secrets.length);$('tabCount').textContent=String(filters.length);
  const steps=document.createDocumentFragment();tr('saveSteps').split('|').forEach(s=>steps.append(el('li',null,s)));$('saveSteps').replaceChildren(steps);
  buildLegend($('guideLegend'));buildLegend($('dialogLegend'));
  renderLanguages();renderTabs();renderResults();
}
function headTarget(){const y=$('tabs').getBoundingClientRect().top+scrollY-(document.getElementById('siteHead').offsetHeight)-16;return Math.max(0,y);}
function chooseView(next,{secret=false}={}){
  const changed=next!==view;cancelAnimationFrame(searchFrame);
  transition(()=>{
    view=next;category='all';onlySecret=secret;onlyPinned=false;$('search').value='';syncClear();
    renderTabs();renderResults();
    const y=next==='start'?0:headTarget();if(scrollY>y)scrollTo({top:y,behavior:'instant'});
  });
  if(changed)track('view_change',{view:next});
}
function syncClear(){$('clear').hidden=!$('search').value;}
function openLegend(key,trigger){
  const host=$('dialogLegend');host.querySelectorAll('.legend-item').forEach(n=>n.classList.toggle('is-focus',n.dataset.key===key));
  showDialog($('legendDialog'),trigger);
  host.querySelector('.is-focus')?.scrollIntoView({block:'nearest'});
}
function togglePride(){
  pride=!pride;document.body.classList.toggle('pride-mode',pride);$('prideStrip').hidden=!pride;$('prideTrigger').setAttribute('aria-pressed',String(pride));
  $('prideTrigger').setAttribute('aria-label',pride?tr('prideToggle'):tr('prideHint'));$('prideTrigger').title=pride?tr('prideToggle'):tr('prideHint');$('prideMessage').textContent=tr('prideOn');toast(tr(pride?'prideOn':'prideOff'));if(pride)sparkle($('prideTrigger'));
  // An Easter egg is local to this page. It is neither stored nor tracked.
}
function setLanguage(kind,value){
  value=validLang(value,kind==='ui'?ui:game);
  if(kind==='ui'){if(value===ui)return;ui=value;save('ui',ui);}else{if(value===game)return;game=value;save('game',game);}
  render();track('language_change',{kind:kind==='ui'?'interface':'game',value});
}

/* Events */
$('homeLink').addEventListener('click',event=>{if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();location.reload();}});
$('langOpen').addEventListener('click',()=>showDialog($('langDialog'),$('langOpen')));
$('gameStatus').addEventListener('click',()=>showDialog($('langDialog'),$('gameStatus')));
$('uiSeg').addEventListener('click',event=>{const b=event.target.closest('[data-value]');if(b)setLanguage('ui',b.dataset.value);});
$('gameSeg').addEventListener('click',event=>{const b=event.target.closest('[data-value]');if(b)setLanguage('game',b.dataset.value);});
$('legendOpen').addEventListener('click',()=>openLegend(null,$('legendOpen')));
$('tabs').addEventListener('click',event=>{const b=event.target.closest('[data-tab]');if(b)chooseView(b.dataset.tab);});
$('cats').addEventListener('click',event=>{
  const b=event.target.closest('[data-cat]');if(!b)return;category=b.dataset.cat;renderResults();
  const chip=$('cats').querySelector(`[data-cat="${category}"]`);chip?.focus({preventScroll:true});chip?.scrollIntoView({inline:'center',block:'nearest',behavior:motion.matches?'auto':'smooth'});
});
$('filterSecret').addEventListener('click',()=>{onlySecret=!onlySecret;renderResults();});
$('filterPinned').addEventListener('click',()=>{onlyPinned=!onlyPinned;renderResults();});
$('search').addEventListener('input',()=>{syncClear();cancelAnimationFrame(searchFrame);searchFrame=requestAnimationFrame(()=>renderResults());});
$('search').addEventListener('keydown',event=>{if(event.key==='Enter'&&['pride','rainbow','arc-en-ciel','🏳️‍🌈'].includes(norm($('search').value.trim()))){event.preventDefault();cancelAnimationFrame(searchFrame);$('search').value='';syncClear();togglePride();renderResults();}});
$('clear').addEventListener('click',()=>{cancelAnimationFrame(searchFrame);$('search').value='';syncClear();renderResults();$('search').focus();});
document.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]')||event.isComposing)return;
  const active=document.activeElement,editable=active?.isContentEditable||active?.closest('input,textarea,select');
  if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!editable){event.preventDefault();$('search').focus();}
  if(event.key==='Escape'&&active===$('search')){cancelAnimationFrame(searchFrame);$('search').value='';syncClear();renderResults();}
});
$('results').addEventListener('click',event=>{
  const copy=event.target.closest('[data-copy-id]');
  if(copy){const f=by.get(copy.dataset.copyId);if(f)copyText(f.query[game],copy,{event:'command_copy',command_id:f.id,category:f.cat,scope:f.scope,view},event.detail?{x:event.clientX,y:event.clientY}:null);return;}
  const legend=event.target.closest('[data-legend]');
  if(legend){openLegend(legend.dataset.legend,legend);return;}
  const pin=event.target.closest('[data-pin-id]');
  if(pin){
    const f=by.get(pin.dataset.pinId);if(!f)return;
    if(pins.has(f.id))pins.delete(f.id);else pins.add(f.id);save('pins',[...pins]);
    track('command_pin',{command_id:f.id,pinned:pins.has(f.id)});
    if(pins.has(f.id))sparkle(pin);
    const inPins=Boolean(pin.closest('.g-pins'));
    const rerender=!$('search').value.trim()&&(view==='start'||(view==='all'&&onlyPinned));
    if(!rerender){
      $('results').querySelectorAll(`[data-pin-id="${f.id}"]`).forEach(p=>{updatePin(p,f);p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop');});
      if(view==='all')renderFilters();return;
    }
    // Re-render without moving what the user was looking at.
    const anchor=pin.closest('.card'),before=anchor.getBoundingClientRect().top;
    renderResults({animate:false});
    const sel=inPins?`[data-command-id="${f.id}"]`:`.group:not(.g-pins) [data-command-id="${f.id}"]`;
    const again=$('results').querySelector(sel);
    if(again){scrollBy(0,again.getBoundingClientRect().top-before);const p=again.querySelector('[data-pin-id]');p.focus({preventScroll:true});p.classList.add('pop');}
    else ($('results').querySelector('[data-pin-id]')||$('tabs').querySelector('[aria-current]')).focus({preventScroll:true});
    return;
  }
  const more=event.target.closest('[data-more]');
  if(more){chooseView('all',{secret:true});return;}
  if(event.target.closest('[data-reset]')){chooseView('all');$('search').focus({preventScroll:true});}
});
$('modes').addEventListener('click',event=>{const b=event.target.closest('[data-mode]');if(b){mode=b.dataset.mode;renderBuilder();}});
for(const id of optionIds)$(id).addEventListener('change',renderBuilder);
$('builderCopy').addEventListener('click',event=>copyText($('builderQuery').textContent,$('builderCopy'),{event:'cleanup_copy',threshold:mode,...currentOptions()},event.detail?{x:event.clientX,y:event.clientY}:null));
$('megaPreflightCopy').addEventListener('click',event=>copyText($('megaPreflight').dataset.query,$('megaPreflightCopy'),{event:'command_copy',command_id:'mega-preflight',category:'battle',scope:'storage',view:'builder'},event.detail?{x:event.clientX,y:event.clientY}:null));
$('diagnosticsDetails').addEventListener('toggle',()=>{if($('diagnosticsDetails').open)renderDiagnostics();});
$('diagnostics').addEventListener('click',event=>{const b=event.target.closest('[data-diagnostic]');if(!b)return;const i=Number(b.dataset.diagnostic),query=$('builderQuery').textContent.split('&')[i];if(query)copyText(query,b,{event:'diagnostic_copy',threshold:mode,clause_index:i});});
for(const [d,c] of [['creditsDialog','creditsClose'],['manualCopyDialog','manualCopyClose'],['langDialog','langClose'],['legendDialog','legendClose']])setupDialog($(d),$(c));
$('creditsOpen').addEventListener('click',()=>{showDialog($('creditsDialog'),$('creditsOpen'));track('credits_open');});
$('studioLink').addEventListener('click',()=>track('studio_click'));
$('prideTrigger').addEventListener('click',togglePride);
$('toTop').addEventListener('click',()=>{scrollTo({top:0,behavior:motion.matches?'auto':'smooth'});$('search').focus({preventScroll:true});});

/* Ambient effects: header state, back-to-top, pointer spotlight on cards. */
let scrollFrame=0;
const onScroll=()=>{scrollFrame=0;const y=scrollY;document.body.classList.toggle('scrolled',y>8);const show=y>900;$('toTop').classList.toggle('show',show);$('toTop').tabIndex=show?0:-1;};
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(onScroll);},{passive:true});
let spotFrame=0,spotEvent=null;
$('stage').addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return;spotEvent=event;
  if(spotFrame)return;
  spotFrame=requestAnimationFrame(()=>{spotFrame=0;const e=spotEvent,target=e.target.closest?.('.card,.step,.panel');if(!target)return;const r=target.getBoundingClientRect();target.style.setProperty('--mx',(e.clientX-r.left)+'px');target.style.setProperty('--my',(e.clientY-r.top)+'px');});
},{passive:true});
const headObserver=new ResizeObserver(()=>document.documentElement.style.setProperty('--head-h',$('siteHead').offsetHeight+'px'));
headObserver.observe($('siteHead'));

render();onScroll();
})();
