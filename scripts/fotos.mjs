// Robot de fotos reales: archivos escogidos de Wikimedia Commons -> img/*.jpg + img/credits.json
import fs from 'node:fs';
const UA = {'User-Agent':'VibrasPositivasHM-app/1.0 (https://mi-cita-en-48-horas.netlify.app)'};
const WANT = {
  hero: 'Old woman selling.jpg',
  llamada: 'Elderly woman multitasking on the phone while managing tasks on her laptop.jpg',
  consulta: 'Doctor takes blood pressure.jpg',
  carta: 'Woman writing on a notebook with a pen.jpg',
  derechos: 'Elderly Couple Eating.jpg',
  supersalud: 'Hospital Pablo Tobón Uribe(3)-Medellin.JPG'
};
fs.mkdirSync('img', {recursive:true});
const strip = s => (s||'').replace(/<[^>]+>/g,'').trim(), credits = {}; let fallos = 0;
for (const [key, title] of Object.entries(WANT)) {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action:'query',format:'json',titles:'File:'+title,prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'1280'});
  const ii = Object.values((await (await fetch(u,{headers:UA})).json()).query.pages)[0].imageinfo?.[0];
  if (!ii) { console.error('no existe', title); fallos++; continue; }
  const m = ii.extmetadata || {};
  credits[key] = { title, page: ii.descriptionurl, author: strip(m.Artist?.value), license: strip(m.LicenseShortName?.value) };
  if (!fs.existsSync(`img/${key}.jpg`) || process.env.FORCE === '1') {
    const r = await fetch(ii.thumburl,{headers:UA});
    if (!r.ok) { console.error(key, r.status); fallos++; continue; }
    fs.writeFileSync(`img/${key}.jpg`, Buffer.from(await r.arrayBuffer()));
  }
  await new Promise(r => setTimeout(r, 1500));
}
fs.writeFileSync('img/credits.json', JSON.stringify(credits, null, 1));
if (fallos) console.error(fallos, 'fotos fallaron');
