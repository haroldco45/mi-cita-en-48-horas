import fs from 'node:fs';
const UA={'User-Agent':'VibrasPositivasHM-app/1.0 (https://mi-cita-en-48-horas.netlify.app)'};
const Q=['elderly couple','older couple smiling','grandparents smiling','abuelos','adulto mayor Colombia','personas mayores','elderly man smiling','elderly woman smiling','doctor elderly patient','blood pressure measurement patient','nurse elderly patient','brigada de salud Colombia','consulta médica','Hospital Medellín','Hospital Pablo Tobón Uribe','Hospital Universitario San Vicente','clinica Medellín','elderly phone','senior using smartphone'];
fs.mkdirSync('cand',{recursive:true});const out=[];const seen=new Set();const zz=t=>new Promise(r=>setTimeout(r,t));
for(const q of Q){let n=0;try{const r=await fetch('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',generator:'search',gsrsearch:q+' filetype:bitmap',gsrnamespace:'6',gsrlimit:'40',prop:'imageinfo',iiprop:'url|mime|size|extmetadata',iiurlwidth:'330'}),{headers:UA});
 const j=await r.json();const P=Object.values(j.query?.pages||{}).sort((a,b)=>a.index-b.index);console.log(q,r.status,P.length);
 for(const p of P){const ii=p.imageinfo?.[0];if(n>=7||!ii||ii.mime!=='image/jpeg'||ii.width<ii.height*1.15||ii.width<1200||seen.has(p.title)||/1[89][0-7]\d|NARA|painting|map/i.test(p.title))continue;
 await zz(400);const t=await fetch(ii.thumburl,{headers:UA});if(!t.ok){console.log('x',t.status);continue}seen.add(p.title);const i=out.length;fs.writeFileSync(`cand/${i}.jpg`,Buffer.from(await t.arrayBuffer()));out.push({i,q,title:p.title,lic:ii.extmetadata?.LicenseShortName?.value});n++}}catch(e){console.log(q,e.message)}await zz(800)}
fs.writeFileSync('cand/list.json',JSON.stringify(out,null,0).replace(/\},/g,'},\n'));
