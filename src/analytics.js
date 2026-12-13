// Approved Umami integration. Only fixed IDs/options are accepted here.
// Never send search text, raw queries, user-defined tags or Pride state.
const Analytics = (() => {
  const queue = [];
  let ready = false;
  let unavailable = false;
  const allowed = new Set(['command_copy','cleanup_copy','diagnostic_copy','language_change','command_pin','credits_open','studio_click','view_change']);
  const allowedData = new Set(['command_id','category','scope','game_language','ui_language','view','threshold','duplicates','pvp','old','today','clause_index','kind','value','pinned','version']);
  function enabled() {
    if (!['http:','https:'].includes(location.protocol)) return false;
    if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) return false;
    try { if (localStorage.getItem('umami.disabled') === 'true') return false; } catch {}
    return true;
  }
  function send(name,data) {
    if (typeof window.umami?.track !== 'function') return false;
    try { Promise.resolve(window.umami.track(name,data)).catch(()=>{}); } catch {}
    return true;
  }
  function flush() {
    ready = typeof window.umami?.track === 'function';
    if (!ready || !enabled()) { queue.length=0; return; }
    for (const entry of queue.splice(0)) send(entry.name,entry.data);
  }
  function track(name,data={}) {
    if (!allowed.has(name) || !enabled() || unavailable) return;
    const safe = Object.fromEntries(Object.entries({...data,version:'@@VERSION@@'}).filter(([key,value]) => allowedData.has(key) && ['string','number','boolean'].includes(typeof value)));
    if (send(name,safe)) return;
    if (!ready && queue.length<30) queue.push({name,data:safe});
  }
  const script=document.getElementById('umamiScript');
  script?.addEventListener('load',flush,{once:true});
  script?.addEventListener('error',()=>{unavailable=true;queue.length=0;},{once:true});
  if (typeof window.umami?.track==='function') flush();
  return Object.freeze({track});
})();
