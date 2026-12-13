/** Isolated logic tests with explicit DOM/clipboard simulations. No real clipboard or rendering. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root=process.argv[2]||path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const app=fs.readFileSync(path.join(root,'src/app.js'),'utf8');
const copyCode=app.slice(app.indexOf('async function copyText('),app.indexOf('function catName('));
assert.ok(copyCode.startsWith('async function copyText('));
let checks=0;
function fakeElement(){
 const attributes={},classes=new Set();
 return {attributes,classes,isConnected:true,value:'',labels:[],classList:{add(...xs){xs.forEach(x=>classes.add(x))},remove(...xs){xs.forEach(x=>classes.delete(x))}},setAttribute(k,v){attributes[k]=v},removeAttribute(k){delete attributes[k]},focus(){this.focused=true},select(){this.selected=true},setSelectionRange(a,b){this.selection=[a,b]},remove(){this.isConnected=false}};
}
function setup(write,fallback=false){
 const events=[],toasts=[],labels=[],dialogs=[],fields=[],button=fakeElement(),manualText=fakeElement(),manualDialog=fakeElement();
 const timers=new Map();let timer=0;
 const context=vm.createContext({ui:'fr',game:'en',pendingCopies:new WeakSet(),copyTimers:new WeakMap(),navigator:{clipboard:{writeText:write}},window:{isSecureContext:true},document:{activeElement:button,body:{append(el){fields.push(el)}},execCommand(cmd){assert.equal(cmd,'copy');return fallback}},el(){return fakeElement()},$:id=>id==='manualCopyText'?manualText:manualDialog,copyLabel(b,state){labels.push({b,state})},tr:x=>x,toast:x=>toasts.push(x),sparkle:()=>{},showDialog(d,b){dialogs.push({d,b})},Analytics:{track:(name,data)=>events.push({name,data})},setTimeout(fn){timers.set(++timer,fn);return timer},clearTimeout(id){timers.delete(id)}});
 vm.runInContext(copyCode+'\nthis.copy=copyText;',context);
 return {context,button,events,toasts,labels,dialogs,fields,timers,manualText};
}
const payload={event:'command_copy',command_id:'nundo',category:'rare',scope:'storage',view:'all'};
{
 const writes=[];const s=setup(async q=>writes.push(q));await s.context.copy('0attack&0defense&0hp',s.button,payload);
 assert.deepEqual(writes,['0attack&0defense&0hp']);assert.equal(s.events.length,1);assert.equal(s.events[0].name,'command_copy');assert.equal(s.events[0].data.command_id,'nundo');assert.ok(!('event' in s.events[0].data));assert.equal(s.button.attributes['aria-busy'],undefined);assert.ok(s.button.classes.has('is-copied'));checks++;
}
{
 const s=setup(async()=>{throw Error('denied')},true);await s.context.copy('évoluer&nouvelleévolution',s.button,payload);assert.equal(s.events.length,1);assert.equal(s.fields[0].value,'évoluer&nouvelleévolution');assert.equal(s.fields[0].isConnected,false);assert.equal(s.dialogs.length,0);checks++;
}
{
 const s=setup(async()=>{throw Error('denied')},false);await s.context.copy('shiny&4*',s.button,payload);assert.equal(s.events.length,0);assert.equal(s.dialogs.length,1);assert.equal(s.manualText.value,'shiny&4*');assert.equal(s.manualText.selected,true);assert.equal(s.button.attributes['aria-busy'],undefined);checks++;
}
{
 let resolve;let calls=0;const s=setup(()=>{calls++;return new Promise(r=>resolve=r)});
 const pending=s.context.copy('4*',s.button,payload);await s.context.copy('DIFFERENT',s.button,payload);assert.equal(calls,1);s.context.ui='en';s.context.game='fr';s.button.isConnected=false;resolve();await pending;
 assert.equal(s.events.length,1);assert.equal(s.events[0].data.ui_language,'fr');assert.equal(s.events[0].data.game_language,'en');assert.equal(s.labels.length,1);assert.equal(s.timers.size,0);checks++;
}
{
 const s=setup(async()=>{});await s.context.copy('4*',s.button,payload);assert.equal(s.timers.size,1);await s.context.copy('4*',s.button,payload);assert.equal(s.timers.size,1,'old feedback reset timer cancelled');checks++;
}
const analyticsCode=fs.readFileSync(path.join(root,'src/analytics.js'),'utf8');
function analyticsSetup(protocol='https:',hostname='pogo.example',disabled=false,ready=true){
 const calls=[],listeners={};
 const ctx=vm.createContext({location:{protocol,hostname},localStorage:{getItem:k=>disabled?'true':null},window:ready?{umami:{track:(name,data)=>{calls.push({name,data});return Promise.resolve()}}}:{},document:{getElementById:()=>({addEventListener:(n,f)=>listeners[n]=f})}});
 vm.runInContext(analyticsCode+'\nthis.api=Analytics;',ctx);return {ctx,calls,listeners};
}
{
 const a=analyticsSetup();a.ctx.api.track('command_copy',{command_id:'nundo',search:'private text',query:'private string',pride:true,game_language:'en',arbitrary:{x:1}});assert.equal(a.calls.length,1);assert.equal(a.calls[0].data.command_id,'nundo');assert.equal(a.calls[0].data.game_language,'en');assert.ok(!('search' in a.calls[0].data));assert.ok(!('query' in a.calls[0].data));assert.ok(!('pride' in a.calls[0].data));a.ctx.api.track('pride_toggle',{});assert.equal(a.calls.length,1);checks++;
}
for(const params of [['file:','',false],['http:','localhost',false],['http:','127.0.0.1',false],['https:','pogo.example',true]]){
 const a=analyticsSetup(...params);a.ctx.api.track('command_copy',{command_id:'nundo'});assert.equal(a.calls.length,0);checks++;
}
{
 const a=analyticsSetup('https:','pogo.example',false,false);for(let i=0;i<40;i++)a.ctx.api.track('view_change',{view:'all'});a.ctx.window.umami={track:(name,data)=>a.calls.push({name,data})};a.listeners.load();assert.equal(a.calls.length,30,'queue bounded');checks++;
}
{
 const a=analyticsSetup('https:','pogo.example',false,false);a.ctx.api.track('view_change',{view:'all'});a.listeners.error();a.ctx.window.umami={track:(name,data)=>a.calls.push({name,data})};a.listeners.load();a.ctx.api.track('command_copy',{command_id:'nundo'});assert.equal(a.calls.length,0,'blocked analytics does not retain or send later events');checks++;
}
assert.ok(app.includes("document.querySelector('dialog[open]')||event.isComposing"),'modal keyboard guard');
assert.ok(app.includes("active?.isContentEditable"),'ignore contenteditable');
assert.ok(app.includes('dialog.showModal()'),'native modal dialog');
assert.ok(app.includes("if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open')"),'nested-modal scroll lock');
assert.ok(app.includes('target?.isConnected'),'connected focus restoration');
console.log(JSON.stringify({result:'PASS',simulatedCases:checks,staticModalKeyboardChecks:5,limitations:'DOM, clipboard and Umami interfaces are mocked. No real clipboard, browser rendering or external analytics requests occurred.'},null,2));
