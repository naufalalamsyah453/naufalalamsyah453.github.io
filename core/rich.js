import {purifier} from './markdown.js';
const tags = ['strong','b','em','i','a','code','del','s','br'];
function clean(value, block) {
  return purifier.sanitize(String(value ?? ''), {
    ALLOWED_TAGS: block ? tags.concat(['p','ul','ol','li','h2','blockquote']) : tags,
    ALLOWED_ATTR: ['href','title'], ALLOW_DATA_ATTR:false, ALLOW_ARIA_ATTR:false
  });
}
export function inline(value) {
  if(value == null) return value;
  return clean(String(value).replace(/<\/(?:p|h2|li|div)>/gi,'<br>').replace(/(?:<br>\s*)+$/i,''),false);
}
export function paragraphs(value) {
  const raw = Array.isArray(value) ? value.join('\n') : String(value ?? '');
  if (/<(?:p|ul|ol|h2|blockquote)\b/i.test(raw)) return clean(raw,true);
  return raw.split(/\r?\n/).filter(line=>line.trim()).map(line=>'<p>'+inline(line)+'</p>').join('');
}
export function plain(value) {
  const node=document.createElement('template');
  node.innerHTML=inline(value) ?? '';
  return node.content.textContent;
}
