import fs from 'node:fs';
import path from 'node:path';
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/\s+/g,' ').trim();
const normalize=s=>plain(s).toLowerCase().replace(/[.,;:!?]+/g,'').trim();
const escape=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk('.').filter(f=>/(^|\/)blog\/[^/]+\/index\.html$/.test(f)&&!f.startsWith('.git/'));
const report=[];
for(const file of files){
 const original=fs.readFileSync(file,'utf8');
 const m=original.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][^>]*>([\s\S]*?)<\/article>/i);
 if(!m){report.push({file,status:'no-article'});continue;}
 let body=m[1], duplicates=0, split=0;
 const seen=new Set();
 body=body.replace(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/gi,p=>{
  const key=normalize(p);
  if(key.length>=90&&!/<(?:a|img|code|button|input|label|iframe)\b/i.test(p)){
   if(seen.has(key)){duplicates++;return '';}seen.add(key);
  }
  return p;
 });
 // Split only plain-text paragraphs at sentence boundaries, never inside markup.
 body=body.replace(/<p>([^<>]{650,})<\/p>/gi,(whole,content)=>{
  const sentences=content.match(/[^.!?]+(?:[.!?]+(?=\s+[A-ZÀ-ÖØ-Þ]|$)|$)/g);
  if(!sentences||sentences.length<4||sentences.join('').trim()!==content.trim())return whole;
  const groups=[];let current='';
  for(const s of sentences){if(current.length>=280){groups.push(current.trim());current='';}current+=s;}
  if(current.trim())groups.push(current.trim());
  if(groups.length<2||groups.some(g=>g.length<90))return whole;
  split++;return groups.map(g=>'<p>'+g+'</p>').join('');
 });
 // Remove obsolete credit only when it directly follows the generated original cover.
 body=body.replace(/(<figure class="article-cover">[\s\S]*?<\/figure>)\s*<p>Imagem ilustrativa:[^<]*Foto:[^<]*<\/p>/gi,'$1');
 let html=original.replace(m[0],m[0].replace(m[1],()=>body));
 const title=plain(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'');
 const intro=plain(html.match(/<section\b[^>]*class=["'][^"']*page-hero[^"']*["'][^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/i)?.[1]||'');
 // Use the existing authored summary rather than fabricate a new description.
 if(intro.length>=65&&intro.length<=160){
  for(const [attr,key] of [['name','description'],['property','og:description'],['name','twitter:description']]){
   const re=new RegExp('<meta\\b[^>]*'+attr+'=["\\x27]'+key+'["\\x27][^>]*>','i');
   if(re.test(html))html=html.replace(re,'<meta '+attr+'="'+key+'" content="'+escape(intro)+'">');
  }
 }
 const words=plain(body).split(/\s+/).filter(Boolean).length;
 const headings=[...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map(x=>plain(x[1]));
 const flags=[];if(words<300)flags.push('short-content');if(headings.length<2)flags.push('few-sections');if(!/<a\b[^>]*href=["']https?:\/\//i.test(body))flags.push('no-external-reference');if(!/<(?:ol|ul|table|pre)\b/i.test(body))flags.push('no-structured-example');if(!title)flags.push('missing-title');
 if(html!==original)fs.writeFileSync(file,html);
 report.push({file,title,words,duplicatesRemoved:duplicates,paragraphsSplit:split,changed:html!==original,flags});
}
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/editorial-readability-review.json',JSON.stringify({scanned:report.length,changed:report.filter(x=>x.changed).length,articles:report},null,2)+'\n');
console.log('Reviewed '+report.length+' pages; changed '+report.filter(x=>x.changed).length);
