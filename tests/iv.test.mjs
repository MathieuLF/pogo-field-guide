import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const engine=html.match(/<script id="iv-engine">([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});
vm.runInContext(engine+'\nthis.ivGroups=ivGroups;this.cleanupQuery=cleanupQuery;',ctx);
const filters=JSON.parse(html.match(/<script type="application\/json" id="filter-data">([\s\S]*?)<\/script>/)[1]);
const idSet=new Set(filters.map(f=>f.id));
assert.equal(idSet.size,filters.length);
for(const f of filters){
  for(const lang of ['en','fr']) for(const field of ['title','desc','query']) assert.ok(f[field][lang],`${f.id}: ${field}.${lang}`);
  for(const lang of ['en','fr']) assert.ok(!/[()]/.test(f.query[lang]),`${f.id}: no parentheses`);
}
const band=v=>v===0?0:v<=5?1:v<=10?2:v<=14?3:4;
const star=s=>s<=22?0:s<=29?1:s<=36?2:s<=44?3:4;
function match(query,values,lang){
  const stats=lang==='en'?{attack:values[0],defense:values[1],hp:values[2]}:{attaque:values[0],défense:values[1],pv:values[2]};
  return query.split('&').every(g=>g.split(',').some(token=>{
    if(/^\d\*$/.test(token))return Number(token[0])===star(values.reduce((a,b)=>a+b,0));
    const m=token.match(/^(\d)(?:-(\d))?(.+)$/u);
    assert.ok(m&&Object.hasOwn(stats,m[3]),`Unexpected IV token: ${token}`);
    const b=band(stats[m[3]]);return b>=Number(m[1])&&b<=Number(m[2]??m[1]);
  }));
}
let tested=0;
for(const lang of ['en','fr']){
  const extreme=filters.find(f=>f.id==='unprotected-extremes').query[lang].split('&').slice(0,-1).join('&');
  const broad90=filters.find(f=>f.id==='iv90-review').query[lang];
  const broad95=filters.find(f=>f.id==='iv95-review').query[lang];
  const subset=filters.find(f=>f.id==='iv91-exactsubset').query[lang];
  const twoPerfect=filters.find(f=>f.id==='iv-double-perfect').query[lang];
  const nearPerfect=filters.find(f=>f.id==='iv-1515').query[lang];
  for(const [mode,limit] of [['80',36],['90',40],['95',42]]){
    const query=ctx.ivGroups(lang,mode).join('&');
    const full=ctx.cleanupQuery(lang,mode,{duplicates:true,pvp:true,old:true,today:false});
    assert.ok(full.startsWith(query+'&'));
    let candidates=0,highest=-1,lowProtected=0;
    for(let a=0;a<=15;a++)for(let d=0;d<=15;d++)for(let h=0;h<=15;h++){
      const values=[a,d,h],sum=a+d+h;
      const actual=match(query,values,lang);
      const expected=sum>0&&(mode==='80'?sum<=36:mode==='90'?sum<=36||Math.min(...values)<=10:sum<=36||Math.min(...values)<=10||Math.max(...values)<=14);
      assert.equal(actual,expected,`${lang}/${mode}: ${values}`);
      if(actual){assert.ok(sum<=limit&&sum>0);candidates++;highest=Math.max(highest,sum);}else if(sum>0&&sum<=limit)lowProtected++;
      assert.equal(match(extreme,values,lang),sum===0||sum===45);
      if(sum>=41)assert.ok(match(broad90,values,lang));
      if(sum>=43)assert.ok(match(broad95,values,lang));
      if(match(subset,values,lang))assert.ok(sum>=41);
      assert.equal(match(twoPerfect,values,lang),values.filter(v=>v===15).length>=2);
      assert.equal(match(nearPerfect,values,lang),a===15&&d===15&&h>=11&&h<=14);
      tested++;
    }
    assert.equal(highest,limit);
    console.log(`${lang} | ${mode}: ${candidates} IV spreads eligible, max ${highest}/45, ${lowProtected} lower-IV spreads conservatively protected.`);
  }
  const t=lang==='en'?{count:'count',age:'age',favorite:'favorite'}:{count:'total',age:'âge',favorite:'favoris'};
  const daily=ctx.cleanupQuery(lang,'90',{duplicates:false,pvp:false,old:true,today:true});
  assert.ok(daily.endsWith('&'+t.age+'0'));
  assert.ok(!daily.includes(t.count+'2-'));
  assert.ok(daily.includes('!'+t.favorite));
  assert.ok(daily.includes('!#'));
}
assert.ok(filters.filter(f=>f.secret).length>=25);
assert.ok(!filters.some(f=>f.id==='mega-super'));
assert.ok(!ctx.cleanupQuery('en','90',{}).split('&').some(g=>/^!?mega\d/.test(g)));
assert.equal(filters.find(f=>f.id==='candy').query.fr,'countcandy400-');
assert.equal(filters.find(f=>f.id==='candy-xl').query.fr,'countcandyxl296-');
assert.equal(filters.filter(f=>f.daily).length,9);
console.log(`PASS: ${tested} IV/mode/language checks; ${filters.length} bilingual filter entries.`);
console.log('The test models documented syntax; it is not a live Pokémon GO integration test.');
