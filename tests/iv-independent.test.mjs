import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const file = process.argv[2] || fileURLToPath(new URL('../index.html', import.meta.url));
const text = fs.readFileSync(file, 'utf8');
const dataMatch = text.match(/<script[^>]*id=["']filter-data["'][^>]*>([\s\S]*?)<\/script>/i);
const engineMatch = text.match(/<script[^>]*id=["']iv-engine["'][^>]*>([\s\S]*?)<\/script>/i);
assert.ok(dataMatch, 'inline filter-data required');
assert.ok(engineMatch, 'inline iv-engine required');
const catalog = JSON.parse(dataMatch[1]);
const ctx = vm.createContext({});
vm.runInContext(engineMatch[1]+'\nthis.exported = { ivGroups, cleanupQuery };', ctx);
const {ivGroups, cleanupQuery} = ctx.exported;

// Independent semantic evaluator of documented app appraisal bands.
function statBand(value) {
  if (value === 0) return 0;
  if (value < 6) return 1;
  if (value < 11) return 2;
  if (value < 15) return 3;
  return 4;
}
function stars(total) {
  if(total < 23) return 0;
  if(total < 30) return 1;
  if(total < 37) return 2;
  return total < 45 ? 3 : 4;
}
function matches(query, values, lang) {
  const names = lang === 'en' ? ['attack','defense','hp'] : ['attaque','défense','pv'];
  return query.split('&').every(group => group.split(',').some(atom => {
    if(/^\d\*$/.test(atom)) return stars(values[0]+values[1]+values[2]) === Number(atom[0]);
    const m=atom.match(/^(\d)(?:-(\d))?(.+)$/u);
    if(!m || !names.includes(m[3])) throw new Error('Unsupported test atom: '+atom);
    const band=statBand(values[names.indexOf(m[3])]);
    return band >= Number(m[1]) && band <= Number(m[2] ?? m[1]);
  }));
}
const metrics=[];
let totalCases=0;
const ids = catalog.map(f=>f.id);
assert.equal(new Set(ids).size, ids.length, 'catalog IDs unique');
for(const f of catalog) {
  for(const lang of ['en','fr']) {
    for(const key of ['title','desc','query']) assert.ok(typeof f[key]?.[lang] === 'string' && f[key][lang].length,`${f.id}: ${key}.${lang}`);
    assert.ok(!/[\r\n\u00a0]/u.test(f.query[lang]),`${f.id}: command has no invisible separators`);
  }
}
for(const lang of ['en','fr']) {
  for(const [mode,keepMin] of [['80',37],['90',41],['95',43]]) {
    const query=ivGroups(lang,mode).join('&');
    const pvpComplement = lang==='en' ? '2-4attack,0-2defense,0-2hp' : '2-4attaque,0-2défense,0-2pv';
    let matched=0,belowThresholdPreserved=0,maxSelected=-1,pvpProtected=0;
    for(let a=0;a<16;a++)for(let d=0;d<16;d++)for(let h=0;h<16;h++){
      const values=[a,d,h],total=a+d+h,selected=matches(query,values,lang);
      if(total===0 || total===45) assert.equal(selected,false,`${lang}/${mode}: preserve ${values}`);
      if(total>=keepMin) assert.equal(selected,false,`${lang}/${mode}: preserve high IV ${values}`);
      if(selected){matched++;maxSelected=Math.max(maxSelected,total)}
      else if(total>0 && total<keepMin)belowThresholdPreserved++;
      const isTypicalPvp=a<=5&&d>=11&&h>=11;
      assert.equal(matches(pvpComplement,values,lang),!isTypicalPvp,'PvP complement');
      if(isTypicalPvp){assert.equal(matches(query+'&'+pvpComplement,values,lang),false);pvpProtected++}
      const extremes=catalog.find(f=>f.id==='unprotected-extremes');
      if(extremes){const q=extremes.query[lang].split('&').filter(s=>!s.startsWith('!')).join('&');assert.equal(matches(q,values,lang),total===0||total===45)}
      const two=catalog.find(f=>f.id==='iv-double-perfect');if(two)assert.equal(matches(two.query[lang],values,lang),values.filter(v=>v===15).length>=2);
      const subset=catalog.find(f=>f.id==='iv91-exactsubset');if(subset&&matches(subset.query[lang],values,lang))assert.ok(total>=41);
      totalCases++;
    }
    assert.equal(maxSelected,keepMin-1,'maximum selected equals advertised bound');
    const full=cleanupQuery(lang,mode,{duplicates:true,pvp:true,old:true,today:false});
    assert.ok(full.startsWith(query+'&'),'full generator retains the evaluated IV clauses');
    assert.ok(full.includes('&!#'),'protect tagged Pokémon');
    assert.ok(full.includes(lang==='en'?'&!favorite':'&!favoris'),'protect favorites');
    metrics.push({lang,mode,matched,maxSelected,belowThresholdPreserved,pvpProtected,fullQueryCharacters:full.length});
  }
}
const output={source:path.basename(file),catalogSize:catalog.length,ivCases:totalCases,metrics,limitations:'Exhaustive model of appraisal search logic. Does not execute or validate keywords against Pokémon GO.'};
console.log(JSON.stringify(output,null,2));
