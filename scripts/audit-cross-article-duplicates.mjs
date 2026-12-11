import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['.git','node_modules'].includes(e.name)?walk(path.join(d,e.name)):e.isFile()?[path.join(d,e.name)]:[]);
const files=walk('.').filter(f=>/(^|\/)blog\/[^/]+\/index\.html$/.test(f));
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const paragraphs=new Map(), bodies=new Map(), pages=[];
for(const file of files){
 const html=fs.readFileSync(file,'utf8'), lang=html.match(/<html\b[^>]*lang=["']([^"']+)/i)?.[1]||'unknown';
 const body=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]||'';
 const main=body.replace(/<figure\b[\s\S]*?<\/figure>/gi,'').replace(/<section\b[^>]*class=["']related-articles[^>]*>[\s\S]*?<\/section>/gi,'').replace(/<div\b[^>]*class=["']article-callout[^>]*>[\s\S]*?<\/div>/gi,'');
 const ps=[...new Set([...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(x=>clean(x[1])).filter(x=>x.length>=100))];
 const page={file,lang,indexable:!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html),paragraphs:ps.length,shared:0,emptyHeadings:[...main.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>\s*(?=<h[23]\b|$)/gi)].map(x=>clean(x[1]))};pages.push(page);
 for(const p of ps){const key=lang+'|'+p;if(!paragraphs.has(key))paragraphs.set(key,[]);paragraphs.get(key).push(page);}
 if(ps.length>=3){const key=lang+'|'+crypto.createHash('sha256').update(ps.join('\n')).digest('hex');if(!bodies.has(key))bodies.set(key,[]);bodies.get(key).push(file);}
}
const repeated=[];
for(const [key,group] of paragraphs)if(group.length>1){for(const page of group)page.shared++;repeated.push({text:key.slice(key.indexOf('|')+1),files:group.map(p=>p.file)});}
const duplicates=[...bodies.values()].filter(g=>g.length>1);
for(const page of pages)page.sharedRatio=page.paragraphs?page.shared/page.paragraphs:0;
pages.sort((a,b)=>Number(b.indexable)-Number(a.indexable)||b.sharedRatio-a.sharedRatio||b.shared-a.shared);
fs.mkdirSync('reports',{recursive:true});
fs.writeFileSync('reports/cross-article-duplicates.json',JSON.stringify({scanned:pages.length,affected:pages.filter(p=>p.shared>0).length,indexableAffected:pages.filter(p=>p.indexable&&p.shared>0).length,identicalBodyGroups:duplicates,queue:pages,repeatedParagraphs:repeated.sort((a,b)=>b.files.length-a.files.length)},null,2)+'\n');
console.log(JSON.stringify({scanned:pages.length,affected:pages.filter(p=>p.shared>0).length,identicalBodyGroups:duplicates.length}));
