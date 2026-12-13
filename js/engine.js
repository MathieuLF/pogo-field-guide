/* Search syntax: commas form OR groups; ampersands combine them with AND.
 * Numeric IV selectors use appraisal bands, not literal IV values.
 * No negative appraisal/Mega-level selectors are used in cleanup.
 */
const TERMS = Object.freeze({
  en: { atk:'attack', def:'defense', hp:'hp', age:'age', count:'count', favorite:'favorite', dex:'evolvenew', shiny:'shiny', legend:'legendary', myth:'mythical', ultra:'ultrabeast', shadow:'shadow', purified:'purified', lucky:'lucky', costume:'costume', background:'background', dmax:'dynamax', gmax:'gigantamax', baby:'eggsonly', fusion:'fusion', defender:'defender', special:'@special', buddy:'buddy', mega:'mega', xl:'candyxl', hyper:'hypertraining', max:'maxmove', adventure:'adventureeffect' },
  fr: { atk:'attaque', def:'défense', hp:'pv', age:'âge', count:'total', favorite:'favoris', dex:'nouvelleévolution', shiny:'chromatique', legend:'légendaire', myth:'fabuleux', ultra:'ultra-chimère', shadow:'obscur', purified:'purifié', lucky:'chanceux', costume:'costume', background:'fond', dmax:'dynamax', gmax:'gigamax', baby:'oeufseulement', fusion:'fusion', defender:'défenseur', special:'@spécial', buddy:'copain', mega:'méga', xl:'bonbonl', hyper:'entraînementultime', max:'capacitédynamax', adventure:'effetaventure' }
});
function ivGroups(lang, mode) {
  if (!TERMS[lang] || !['80','90','95'].includes(mode)) throw new TypeError('Invalid cleanup configuration');
  const t = TERMS[lang];
  const stats = [t.atk,t.def,t.hp];
  let groups;
  if (mode === '80') groups = ['0*,1*,2*'];
  else if (mode === '90') groups = [['0*','1*','2*', ...stats.map(s => '0-2'+s)].join(',')];
  else groups = stats.map((_,i) => stats.map((s,j) => (i===j?'0-3':'0-2')+s).join(','));
  // Any stat > 0: exclude the exact nundo while allowing other zero-stat spreads.
  groups.push(stats.map(s => '1-4'+s).join(','));
  return groups;
}
function cleanupQuery(lang, mode, options = {}) {
  const t = TERMS[lang];
  const core = ['favorite','dex','shiny','legend','myth','ultra','shadow','purified','lucky','costume','background','dmax','gmax','baby','fusion','defender','special','xl','hyper','adventure'];
  const groups = [...ivGroups(lang,mode), ...core.map(k=>'!'+t[k]), '!#','!xxs','!xxl',t.buddy+'0','!'+t.max+'1-'];
  // mega0 and !megaN have restricted species scope; using either here loses ordinary species.
  // Previous Mega investments must be favorited/tagged during the displayed preflight.
  if (options.duplicates) groups.push(t.count+'2-');
  if (options.pvp) groups.push(['2-4'+t.atk,'0-2'+t.def,'0-2'+t.hp].join(','));
  if (options.today) groups.push(t.age+'0');
  else if (options.old) groups.push(t.age+'0-364');
  return groups.join('&');
}
