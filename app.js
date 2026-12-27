'use strict';
const RAW='https://raw.githubusercontent.com/haroldco45/mi-cita-en-48-horas/main/';
const FORM='https://superargo.supersalud.gov.co/2/formularioWeb/pqrd.php';
const SEG='https://www.supersalud.gov.co/es-co/atencion-ciudadano/seguimiento-de-peticiones-quejas-reclamos-y-denuncias';
const URL_APP='https://mi-cita-en-48-horas.netlify.app/';
const TZ='America/Bogota',H=36e5;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('c48_'+k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem('c48_'+k,JSON.stringify(v))}catch{}};
let L=get('lang','es'),tab='inicio',casos=get('casos',[]),yo=get('yo',{}),edit=null,actual=null,tipoCarta='peticion';
const T=(es,en)=>L==='es'?es:en;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Hora de Colombia siempre (UTC-5, sin horario de verano) */
const parse=v=>new Date(v+':00-05:00').getTime();
const local=ms=>new Date(ms-5*H).toISOString().slice(0,16);
const fecha=(ms,lg=L)=>new Date(ms).toLocaleString(lg==='es'?'es-CO':'en-US',{timeZone:TZ,weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});
const TIPOS={general:['Medicina general','General doctor'],odonto:['Odontología','Dentist'],especialista:['Especialista','Specialist'],examen:['Examen o apoyo diagnóstico','Test or scan'],medicamento:['Medicamento pendiente','Pending medicine']};
/* Festivos de Colombia */
function festivos(y){const D=(m,d)=>Date.UTC(y,m-1,d),dia=864e5,lun=t=>{const w=new Date(t).getUTCDay();return t+((8-w)%7)*dia};
 const a=y%19,b=y/100|0,c=y%100,d=b/4|0,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c/4|0,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,P=D(n/31|0,n%31+1);
 return new Set([D(1,1),D(5,1),D(7,20),D(8,7),D(12,8),D(12,25),lun(D(1,6)),lun(D(3,19)),lun(D(6,29)),lun(D(8,15)),lun(D(10,12)),lun(D(11,1)),lun(D(11,11)),P-3*dia,P-2*dia,P+43*dia,P+64*dia,P+71*dia]);}
function habiles(ms,n){let t=Date.parse(local(ms).slice(0,10)+'T00:00Z');while(n){t+=864e5;const x=new Date(t),w=x.getUTCDay();if(w&&w<6&&!festivos(x.getUTCFullYear()).has(t))n--}return t+24*H+5*H-6e4;}
function regla(c){const e=+c.edad,m=c.tipo==='medicamento';
 if(m)return e>=62?{h:72,fin:c.pedida+72*H}:{h:48,fin:c.pedida+48*H};
 if(e>=60)return{h:48,fin:c.pedida+48*H};
 if(c.tipo==='general'||c.tipo==='odonto')return{h:0,fin:habiles(c.pedida,3)};
 return{h:0,fin:null};}
const hms=ms=>{const s=Math.max(0,Math.floor(ms/1e3)),p=n=>String(n).padStart(2,'0');return p(s/3600|0)+':'+p((s/60|0)%60)+':'+p(s%60)};
/* Reloj de 48 rayas: una por hora */
function dial(id,osc){let r='';for(let i=0;i<48;i++){const a=(i*7.5-90)*Math.PI/180,l=i%6?82:76;r+=`<line x1="${100+l*Math.cos(a)}" y1="${100+l*Math.sin(a)}" x2="${100+94*Math.cos(a)}" y2="${100+94*Math.sin(a)}" stroke-width="5" stroke-linecap="round"/>`}
 return `<svg class="dial" viewBox="0 0 200 200" role="img" aria-label="${T('Reloj de las 48 horas','48-hour clock')}" data-dial="${id}" data-osc="${osc?1:0}">${r}<text class="n" x="100" y="106" fill="${osc?'#fff':'#0b3140'}"></text><text class="s" x="100" y="128" fill="${osc?'#fff':'#47626c'}"></text></svg>`}
function tick(){const now=Date.now();
 document.querySelectorAll('[data-dial]').forEach(s=>{const id=s.dataset.dial,osc=s.dataset.osc==='1';let n,txt,frac,tarde=false;
  if(id==='demo'){n='48:00:00';txt=T('horas para asignarla','hours to assign it');frac=1-(now%6e4)/6e4;}
  else{const c=casos.find(x=>x.id===id);if(!c)return;const {fin}=regla(c);if(!fin){n=hms(now-c.pedida);txt=T('horas esperando','hours waiting');frac=1}
   else{const q=fin-now;tarde=q<0;n=hms(Math.abs(q));txt=tarde?T('horas de retraso','hours late'):T('le quedan a la EPS','left for the EPS');frac=tarde?0:Math.min(1,q/(fin-c.pedida))}}
  const on=Math.ceil(frac*48);s.querySelectorAll('line').forEach((l,i)=>l.setAttribute('stroke',tarde?'#b3261e':i>=48-on?(osc?'#ffc233':'#134a5e'):(osc?'#ffffff3d':'#c9dbe0')));
  const t=s.querySelectorAll('text');t[0].textContent=n;t[0].style.fontSize=n.length>8?'25px':'';t[1].textContent=txt;if(tarde)t[0].setAttribute('fill','#b3261e');});
 const f=$('#siahora');if(f)f.textContent=fecha(now+48*H);
 document.querySelectorAll('[data-vence]').forEach(b=>{if(+b.dataset.vence&&+b.dataset.vence<now){b.removeAttribute('data-vence');if(tab==='citas'&&!edit)pinta()}});}
const foto=(k,alt)=>`<img src="${RAW}img/${k}.jpg" alt="${esc(alt)}" loading="lazy" data-k="${k}">`;
const emergencia=()=>`<div class="warn"><strong>${T('Si es una urgencia, no espere las 48 horas.','If it is an emergency, do not wait 48 hours.')}</strong> ${T('Vaya a urgencias o llame al 123.','Go to the emergency room or call 123.')}</div>`;

const V={
inicio:()=>`<div class="hero">${foto('hero','')}<div><h1>${T('La EPS tiene 48 horas para asignarle la cita','The EPS has 48 hours to assign your appointment')}</h1>
<p>${T('Es ley si usted ya cumplió 62 años. Sirve para médico, odontólogo, especialista y exámenes.','It is the law in Colombia if you are 62 or older. It covers doctor, dentist, specialist and tests.')}</p>
${dial('demo',true)}<p>${T('Si la pide en este momento, el plazo se cumple el','If you ask right now, time runs out on')} <strong id="siahora"></strong></p>
<button class="btn sun" data-go="nueva">${T('Ya pedí mi cita: arrancar el reloj','I asked for it: start the clock')}</button></div></div>
<section>${emergencia()}<h2>${T('Cómo se hace','How it works')}</h2>
<div class="card">${foto('llamada',T('Persona mayor','Older person'))}<h3>1. ${T('Pida la cita y deje constancia','Ask and keep proof')}</h3><p>${T('Por la app, la página o por teléfono. Exija el número de radicado y anote la hora.','By app, website or phone. Insist on the filing number and write down the time.')}</p></div>
<div class="card">${foto('consulta',T('Consulta médica','Medical visit'))}<h3>2. ${T('Anótela aquí','Record it here')}</h3><p>${T('El reloj corre solo. También puede ponerlo en el calendario del celular para que le avise.','The clock runs by itself. You can also add it to your phone calendar as a reminder.')}</p></div>
<div class="card">${foto('carta',T('Persona escribiendo','Person writing'))}<h3>3. ${T('Si no cumplen, reclame','If they fail, complain')}</h3><p>${T('La app le escribe el derecho de petición y el reclamo para la Supersalud.','The app writes your formal petition and your complaint to the health regulator (Supersalud).')}</p></div>
<button class="btn line" data-share>${T('Mandárselo a la familia por WhatsApp','Share with family on WhatsApp')}</button></section>`,

citas:()=>edit?formu():`<section><h2>${T('Mis citas','My appointments')}</h2>${casos.length?'':`<p style="margin-bottom:12px">${T('Todavía no ha anotado ninguna. Ponga la primera y el reloj empieza a correr.','Nothing recorded yet. Add the first one and the clock starts.')}</p>`}
${casos.map(tarjeta).join('')}<button class="btn sun" data-go="nueva">${T('Anotar una cita pedida','Record a request')}</button></section>`,

carta:()=>{const c=casos.find(x=>x.id===actual)||casos[0];if(!c)return`<section><h2>${T('Reclamar','Complain')}</h2><p>${T('Primero anote la cita que pidió. Con esos datos la app le escribe la carta.','First record the appointment you asked for. The app uses that to write the letter.')}</p><button class="btn sun" data-go="nueva">${T('Anotar una cita pedida','Record a request')}</button></section>`;
 actual=c.id;const {fin}=regla(c);
 return`<section><h2>${T('Reclamar','Complain')}</h2>
 ${casos.length>1?`<label>${T('Sobre cuál solicitud','About which request')}<select id="cual">${casos.map(x=>`<option value="${x.id}" ${x.id===c.id?'selected':''}>${esc(TIPOS[x.tipo][L==='es'?0:1]+' · '+x.eps+' · '+local(x.pedida).slice(0,10))}</option>`).join('')}</select></label>`:''}
 ${fin&&Date.now()<fin&&!c.asignada?`<div class="warn" style="margin-top:14px">${T('El plazo todavía no se ha vencido. Se cumple el','The deadline has not passed yet. It ends on')} <strong>${fecha(fin)}</strong></div>`:''}
 <label>${T('Qué quiere sacar','What do you need')}<select id="tipoCarta"><option value="peticion">${T('Derecho de petición (a la EPS con copia)','Formal petition (to the EPS, with copies)')}</option><option value="super" ${tipoCarta==='super'?'selected':''}>${T('Reclamo para el formulario de la Supersalud','Complaint for the Supersalud form')}</option></select></label>
 ${[['nombre',T('Nombre completo del paciente','Patient full name'),'text','name'],['cc',T('Número de cédula','ID number'),'text','off'],['ciudad',T('Ciudad','City'),'text','address-level2'],['tel',T('Celular','Phone'),'tel','tel'],['correo',T('Correo para que le respondan','Email for the reply'),'email','email'],['firma',T('Si firma un familiar: nombre y parentesco (opcional)','If a relative signs: name and relationship (optional)'),'text','off']].map(([k,l,t,a])=>`<label>${l}<input data-yo="${k}" type="${t}" autocomplete="${a}" value="${esc(yo[k])}" ${k==='cc'?'inputmode="numeric"':''}></label>`).join('')}
 <label>${T('Su carta','Your letter')} <small>${T('puede corregirla','you can edit it')}</small><textarea id="texto"></textarea></label>${L==='en'?'<p class="mut">The letter is in Spanish because Colombian entities must receive it in Spanish.</p>':''}
 ${tipoCarta==='super'?`<button class="btn sun" data-super>${T('Copiar y abrir la Supersalud','Copy and open Supersalud')}</button><p class="mut" style="margin-top:8px">${T('Pegue el texto donde le piden contar lo ocurrido. También puede llamar gratis al','Paste the text where they ask what happened. You can also call toll-free')} <a href="tel:018000513700">01 8000 513 700</a>.</p>`
 :`<h3 style="margin-top:22px">${T('A quién se le manda','Who receives it')}</h3>
 <label>${T('Correo de la EPS','EPS email')} <small>${T('está en la página de su EPS','find it on your EPS website')}</small><input data-yo="mailEps" type="email" value="${esc(yo.mailEps)}"></label>
 <label class="ck"><input type="checkbox" id="ccs" checked> ${T('Copia a la Supersalud','Copy to Supersalud')}</label>
 <label>${T('Correo de la Personería de su municipio (opcional)','Local ombudsman (Personería) email (optional)')}<input data-yo="mailPer" type="email" value="${esc(yo.mailPer)}"></label>
 <label>${T('Correo de la Secretaría de Salud (opcional)','Health Department email (optional)')}<input data-yo="mailSec" type="email" value="${esc(yo.mailSec)}"></label>
 <button class="btn sun" data-mail>${T('Enviar a todos de una vez','Send to everyone at once')}</button><p class="mut" style="margin-top:8px">${T('Se abre su correo con la carta lista. Usted revisa y oprime enviar.','Your email opens with the letter ready. Review it and press send.')}</p>`}
 <div class="two"><button class="btn line" data-copy>${T('Copiar','Copy')}</button><button class="btn line" data-print>${T('Imprimir o PDF','Print or PDF')}</button></div>
 <p class="mut" style="margin-top:14px"><a href="${SEG}" target="_blank" rel="noopener">${T('Ver cómo va un reclamo ya puesto en la Supersalud','Check a complaint already filed with Supersalud')}</a></p></section>`},

derechos:()=>`<section><h2>${T('Qué contestar cuando le digan que no','What to say when they refuse')}</h2>
<div>${[[T('No hay agenda','There are no slots'),T('Las EPS deben tener agenda abierta todos los días hábiles. Tengo derecho a que me asignen la cita en 48 horas por la Ley 1171 de 2007, artículo 12. Deme el número de esta solicitud.','EPSs must keep the schedule open every business day. I have the right to be assigned an appointment in 48 hours under Law 1171 of 2007, article 12. Give me the number of this request.')],
[T('Llame la otra semana','Call next week'),T('Mi solicitud queda hecha hoy. Regístrela con fecha y hora y deme el radicado, por favor.','My request is made today. Please log it with date and time and give me the filing number.')],
[T('Le damos cita, pero en tres meses','We have one, but in three months'),T('Póngame esa respuesta por escrito y ofrézcame una fecha más cercana en otra IPS de la red.','Put that answer in writing and offer me an earlier date with another provider in the network.')]].map(([q,a])=>`<div class="say"><q>${q}</q><p>${a}</p></div>`).join('')}</div></section>
<section><h2>${T('Lo que dicen las normas','What the rules say')}</h2>
<div class="card">${foto('derechos',T('Persona mayor','Older person'))}<h3>${T('62 años o más','Age 62 or older')}</h3><p>${T('Cita médica, odontológica, con especialista y exámenes: se asignan en 48 horas desde que la pide. La Supersalud lo reiteró en 2023.','Doctor, dentist, specialist and tests: assigned within 48 hours of asking. Supersalud repeated it in 2023.')}</p><p>${T('Medicamentos del plan de salud que no le entreguen de una vez: a su casa en 72 horas, o de inmediato si es de extrema urgencia.','Plan medicines not handed over at once: delivered home within 72 hours, or immediately in extreme urgency.')}</p></div>
<div class="card"><h3>${T('60 y 61 años','Age 60 and 61')}</h3><p>${T('Una circular de la Supersalud de 2015 da las mismas 48 horas desde los 60. La ley y la circular de 2023 hablan de 62, así que la EPS se lo puede discutir. Reclame citando la de 2015.','A 2015 Supersalud circular gives the same 48 hours from age 60. The law and the 2023 circular say 62, so the EPS may argue. Cite the 2015 one.')}</p></div>
<div class="card"><h3>${T('Menos de 60 años','Under 60')}</h3><p>${T('Medicina y odontología general: máximo tres días hábiles. Para especialista y exámenes no hay aquí un plazo fijo en horas; la app le cuenta cuánto lleva esperando.','General doctor and dentist: three business days at most. For specialists and tests there is no fixed hour limit here; the app counts how long you have waited.')}</p></div>
<div class="card"><h3>${T('Ojo con esta diferencia','Watch this difference')}</h3><p>${T('La ley dice que la cita se debe asignar en 48 horas. No dice claramente que lo tengan que atender en ese tiempo. Por eso pida siempre la fecha por escrito y, si queda muy lejos, reclame por la demora.','The law says the appointment must be assigned within 48 hours. It does not clearly say you must be seen in that time. Always get the date in writing and, if it is far away, complain about the delay.')}</p></div>
<div class="card">${foto('supersalud',T('Atención en salud','Health care'))}<h3>${T('Dónde pedir ayuda','Where to get help')}</h3><ul><li>Supersalud: <a href="tel:018000513700">01 8000 513 700</a> · <a href="${FORM}" target="_blank" rel="noopener">${T('formulario','form')}</a></li><li>${T('Defensoría del Pueblo','Ombudsman (Defensoría)')}: <a href="tel:018000914814">01 8000 914 814</a></li><li>${T('Personería de su municipio o un consultorio jurídico: ayudan gratis, también con una tutela.','Your local Personería or a university legal clinic: free help, including with a tutela.')}</li></ul></div>
<h3>${T('Léalas usted mismo','Read them yourself')}</h3><ul>
<li><a href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=27907" target="_blank" rel="noopener">Ley 1171 de 2007</a></li>
<li><a href="https://normograma.supersalud.gov.co/compilacion/docs/circular_supersalud_20231510000000105_2023.htm" target="_blank" rel="noopener">Supersalud, Circular 2023151000000010-5 de 2023</a></li>
<li><a href="https://normograma.supersalud.gov.co/compilacion/docs/circular_supersalud_0004_2015.htm" target="_blank" rel="noopener">Supersalud, Circular 0004 de 2015</a></li>
<li><a href="https://minsalud.gov.co/Normatividad_Nuevo/Concepto%20Jur%C3%ADdico%202025423000552212%20de%202025.pdf" target="_blank" rel="noopener">Minsalud, concepto de 2025 (Decreto 019 de 2012, art. 123)</a></li></ul>
<p class="mut" style="margin-top:14px">${T('Normas consultadas el 27 de diciembre de 2026. Esta app orienta, no reemplaza a un abogado.','Rules checked on December 27, 2026. This app is guidance, not legal advice.')}</p><p class="mut" id="cred"></p></section>`};

function tarjeta(c){const {fin}=regla(c),now=Date.now(),med=c.tipo==='medicamento';let est;
 if(c.asignada){const ok=!fin||c.asignada<=fin,d=c.cita?Math.round((c.cita-c.pedida)/864e5):null;
  est=`<p class="state ${ok?'good':'late'}">${ok?T('Le respondieron dentro del plazo','They answered in time'):T('Le respondieron tarde','They answered late')}</p>${c.cita?`<p>${med?T('Entrega','Delivery'):T('Cita','Appointment')}: <strong>${fecha(c.cita)}</strong>${d>1?'<br>'+T(`Son ${d} días después de pedirla.`,`That is ${d} days after you asked.`):''}</p>`:''}`}
 else est=dial(c.id)+`<p class="state ${fin&&now>fin?'late':''}" data-vence="${fin&&fin>now?fin:0}">${!fin?T('Sin plazo fijo en horas para su edad','No fixed hour limit at your age'):now>fin?T('Plazo vencido. Ya puede reclamar.','Time is up. You can complain now.'):T('La EPS está a tiempo hasta el ','The EPS has until ')+fecha(fin)}</p>`;
 return`<div class="card"><h3>${esc(TIPOS[c.tipo][L==='es'?0:1])}${c.detalle?': '+esc(c.detalle):''}</h3><p class="mut" style="margin-top:2px">${esc(c.eps)}${c.quien?' · '+esc(c.quien):''}</p>${est}
 <p class="mut">${T('Pedida','Requested')}: ${fecha(c.pedida)}<br>${T('Radicado','Filing number')}: ${c.radicado?esc(c.radicado):`<strong class="late">${T('falta, pídalo','missing, ask for it')}</strong>`}</p>
 <button class="btn ${!c.asignada&&fin&&now>fin?'sun':'line'}" data-carta="${c.id}">${T('Escribir el reclamo','Write the complaint')}</button>
 ${c.asignada?'':`<button class="btn line" data-asig="${c.id}">${med?T('Ya me lo entregaron o dieron fecha','Delivered or date given'):T('Ya me dieron la cita','I got the appointment')}</button>${fin&&now<fin?`<button class="btn line" data-ics="${c.id}">${T('Avisarme en el calendario','Remind me in my calendar')}</button>`:''}`}
 <button class="x" data-edit="${c.id}">${T('Corregir datos','Edit')}</button> &nbsp; <button class="x" data-del="${c.id}">${T('Borrar','Delete')}</button></div>`}

function formu(){const c=edit;if(c.modo==='asig')return`<section><h2>${T('Qué le respondieron','What they answered')}</h2><form id="fa"><label>${T('Cuándo le dieron la respuesta','When they answered')}<input type="datetime-local" name="asignada" required value="${local(Date.now())}"></label><label>${T('Para qué día y hora quedó','Date and time given')}<input type="datetime-local" name="cita" required></label><button class="btn sun">${T('Guardar','Save')}</button><button type="button" class="btn line" data-cancel>${T('Cancelar','Cancel')}</button></form></section>`;
 return`<section><h2>${T('La cita que pidió','The appointment you asked for')}</h2><form id="f">
 <label>${T('Qué pidió','What you asked for')}<select name="tipo">${Object.entries(TIPOS).map(([k,v])=>`<option value="${k}" ${c.tipo===k?'selected':''}>${v[L==='es'?0:1]}</option>`).join('')}</select></label>
 <label>${T('Cuál','Which one')} <small>${T('por ejemplo: cardiología','for example: cardiology')}</small><input name="detalle" maxlength="80" value="${esc(c.detalle)}"></label>
 <label>${T('Edad del paciente','Patient age')}<input name="edad" type="number" inputmode="numeric" min="0" max="120" required value="${esc(c.edad)}"></label>
 <label>EPS<input name="eps" list="epss" required maxlength="60" value="${esc(c.eps)}"></label><datalist id="epss">${['Nueva EPS','Savia Salud EPS','EPS Sura','Salud Total','EPS Sanitas','Coosalud','Mutual Ser','Compensar','Famisanar','Cajacopi','S.O.S.','Aliansalud','Asmet Salud','Emssanar','Capital Salud'].map(x=>`<option>${x}`).join('')}</datalist>
 <label>${T('Día y hora en que la pidió','Date and time you asked')} <small>${T('hora de Colombia','Colombia time')}</small><input name="pedida" type="datetime-local" required max="${local(Date.now())}" value="${local(c.pedida||Date.now())}"></label>
 <label>${T('Número de radicado','Filing number')} <small>${T('si aún no lo tiene, déjelo vacío','leave empty if you do not have it')}</small><input name="radicado" maxlength="60" value="${esc(c.radicado)}"></label>
 <label>${T('Por dónde la pidió','How you asked')}<select name="canal">${[['teléfono','Phone'],['la aplicación','App'],['la página web','Website'],['WhatsApp','WhatsApp'],['ventanilla','In person']].map(([a,b])=>`<option value="${a}" ${c.canal===a?'selected':''}>${T(a[0].toUpperCase()+a.slice(1),b)}</option>`).join('')}</select></label>
 <label>${T('De quién es','Who is it for')} <small>${T('por ejemplo: mamá (opcional)','for example: mom (optional)')}</small><input name="quien" maxlength="40" value="${esc(c.quien)}"></label>
 <button class="btn sun">${c.id?T('Guardar cambios','Save changes'):T('Arrancar el reloj','Start the clock')}</button><button type="button" class="btn line" data-cancel>${T('Cancelar','Cancel')}</button><p class="mut" style="margin-top:12px">${T('Los datos se quedan solo en este celular.','Your data stays only on this phone.')}</p></form></section>`}

function redacta(c){const e=+c.edad,med=c.tipo==='medicamento',{fin}=regla(c),v=(k,d)=>(yo[k]||'').trim()||d,f=ms=>fecha(ms,'es');
 const que=med?'la entrega del medicamento'+(c.detalle?' '+c.detalle:' formulado'):({general:'una cita de medicina general',odonto:'una cita de odontología',especialista:'una cita con especialista',examen:'un examen o apoyo diagnóstico'})[c.tipo]+(c.detalle?' ('+c.detalle+')':'');
 const plazo=!fin?'':e<60&&!med?'tres días hábiles':(regla(c).h+' horas');
 const now=Date.now(),venc=fin&&(c.asignada||now)>fin,hecho=[];
 hecho.push(`El ${f(c.pedida)} solicité ${que} por ${c.canal||'teléfono'}`+(c.radicado?`, con radicado ${c.radicado}.`:'. No me entregaron número de radicado.'));
 if(c.asignada)hecho.push(`La EPS respondió el ${f(c.asignada)}`+(venc?`, después de vencido el plazo de ${plazo}`:'')+(c.cita?`, y fijó la fecha para el ${f(c.cita)}, es decir, ${Math.max(0,Math.round((c.cita-c.pedida)/864e5))} días después de mi solicitud.`:'.'));
 else if(venc)hecho.push(`El plazo de ${plazo} se cumplió el ${f(fin)} y a la fecha no he recibido respuesta efectiva.`);
 else hecho.push(`A la fecha no he recibido respuesta efectiva.`+(fin?` El plazo de ${plazo} se cumple el ${f(fin)}`:''));
 const der=[];
 if(e>=62){der.push(med?'Ley 1171 de 2007: los medicamentos del plan de beneficios que no se entreguen de inmediato a mayores de 62 años deben llevarse al domicilio dentro de las 72 horas siguientes.':'Ley 1171 de 2007, artículo 12: a los afiliados mayores de 62 años se les deben asignar la consulta médica, odontológica, con especialista y los apoyos diagnósticos dentro de las 48 horas siguientes a la solicitud.');der.push('Circular Externa 2023151000000010-5 de 2023 de la Superintendencia Nacional de Salud, que reitera ese plazo.')}
 else if(e>=60)der.push(`Circular Externa 0004 de 2015 de la Superintendencia Nacional de Salud, que fija 48 horas ${med?'para la entrega de medicamentos pendientes':'para asignar citas y apoyos diagnósticos'} a los afiliados de 60 años o más.`);
 else if(med)der.push('Resolución 1604 de 2013 del Ministerio de Salud: entrega de los medicamentos pendientes en un lapso no mayor a 48 horas.');
 else if(c.tipo==='general'||c.tipo==='odonto')der.push('Decreto Ley 019 de 2012, artículo 123: las citas de medicina y odontología general no pueden exceder tres días hábiles desde la solicitud.');
 else der.push('Resolución 1552 de 2013 del Ministerio de Salud: las EPS deben tener agendas abiertas para la asignación de citas de medicina especializada.');
 der.push('Ley 1751 de 2015, que reconoce la salud como derecho fundamental y exige que se preste con oportunidad.');
 const firma=`${v('nombre','[nombre completo]')}\nC.C. ${v('cc','[número de cédula]')}\nCelular: ${v('tel','[celular]')}\nCorreo: ${v('correo','[correo]')}`+(yo.firma?`\n\nFirma por el paciente: ${yo.firma}`:'');
 const pide=[med?'Que se entregue el medicamento de inmediato'+(e>=62?' en mi domicilio.':'.'):c.asignada?'Que se me ofrezca una fecha más cercana en cualquier IPS de la red.':'Que se me asigne de inmediato la cita o el examen, con fecha, hora, profesional y sede, en la fecha más próxima posible.','Que me informen por escrito la causa de la demora y quién es el responsable del trámite.','Que me respondan de fondo a los datos de contacto de esta comunicación.'];
 const num=a=>a.map((x,i)=>`${i+1}. ${x}`).join('\n');
 if(tipoCarta==='super')return`Reclamo contra ${c.eps} por demora en ${med?'la entrega de medicamentos':'la asignación de una cita o examen'}.\n\nSoy ${v('nombre','[nombre completo]')}, C.C. ${v('cc','[número de cédula]')}, de ${e} años.\n\n${hecho.join('\n')}\n\nNormas: ${der.join(' ')}\n\nSolicito que se ordene a la EPS lo siguiente:\n${num(pide.slice(0,2))}\n\n${firma}`;
 return`${v('ciudad','[ciudad]')}, ${new Date().toLocaleDateString('es-CO',{timeZone:TZ,day:'numeric',month:'long',year:'numeric'})}\n\nSeñores\n${c.eps}\n\nAsunto: Derecho de petición por demora en ${med?'la entrega de medicamentos':'la asignación de cita o examen'}\n\nYo, ${v('nombre','[nombre completo]')}, identificado(a) con C.C. ${v('cc','[número de cédula]')}, de ${e} años, afiliado(a) a ${c.eps}, presento esta petición con base en el artículo 23 de la Constitución y la Ley 1755 de 2015.\n\nHECHOS\n${num(hecho)}\n\nFUNDAMENTO\n${num(der)}\n\nPETICIONES\n${num(pide)}\n\nEnvío copia a las autoridades que aparecen en este mensaje para que hagan seguimiento.\n\nAtentamente,\n\n${firma}`}

function nav(){$('#nav').innerHTML=[['inicio',T('Inicio','Home')],['citas',T('Mis citas','Requests')],['carta',T('Reclamar','Complain')],['derechos',T('Derechos','Rights')]].map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}" ${k===tab?'aria-current="page"':''}>${n}</button>`).join('')}
function carta(){const c=casos.find(x=>x.id===actual);if($('#texto')&&c)$('#texto').value=redacta(c)}
function pinta(top){document.documentElement.lang=L;$('#lang').textContent=T('English','Español');$('#leer').textContent=T('Escuchar','Listen');
 $('#app').innerHTML=V[tab]()+`<footer>${T('Hecha por','Made by')} Vibras Positivas HM · Caucasia, Antioquia · <a href="https://wa.me/573117700431">WhatsApp 311 770 0431</a></footer>`;nav();carta();tick();
 document.querySelectorAll('img[data-k]').forEach(i=>i.onerror=()=>{const l='img/'+i.dataset.k+'.jpg';if(i.dataset.f)i.remove();else{i.dataset.f=1;i.src=l}});
 if(tab==='derechos')fetch(RAW+'img/credits.json').then(r=>r.ok?r.json():Promise.reject()).catch(()=>fetch('img/credits.json').then(r=>r.json())).then(j=>{const v=Object.values(j);if(v.length&&$('#cred'))$('#cred').innerHTML=T('Fotos','Photos')+' (Wikimedia Commons): '+v.map(x=>`<a href="${esc(x.page)}" target="_blank" rel="noopener">${esc(x.author||x.title)}</a>, ${esc(x.license)}`).join(' · ')}).catch(()=>{});
 if(top)scrollTo(0,0)}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.className='on';clearTimeout(tt);tt=setTimeout(()=>t.className='',3500)}
async function copia(s){try{await navigator.clipboard.writeText(s)}catch{const t=$('#texto');t.select();document.execCommand('copy')}toast(T('Texto copiado','Text copied'))}
function ics(c){const {fin}=regla(c),z=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''),s=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Vibras Positivas HM//Mi Cita 48//ES','BEGIN:VEVENT','UID:'+c.id+'@micita48','DTSTAMP:'+z(Date.now()),'DTSTART:'+z(fin),'DTEND:'+z(fin+H/2),'SUMMARY:'+T('Se vence el plazo de la EPS','EPS deadline is up'),'DESCRIPTION:'+URL_APP,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+T('Se vence el plazo de la EPS','EPS deadline is up'),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:'text/calendar'}));a.download='mi-cita-48.ics';a.click();toast(T('Abra el archivo para guardarlo en su calendario','Open the file to save it to your calendar'))}
const listo=()=>{if(/\[(nombre|número|celular|correo|ciudad)/.test($('#texto').value)){toast(T('Faltan datos en la carta: llene los espacios de arriba','Some details are missing: fill in the fields above'));return false}return true};
function calla(){try{speechSynthesis.cancel()}catch{}}

document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){calla();tab=d.tab;edit=null;pinta(1)}
 else if(d.go==='nueva'){calla();tab='citas';edit={tipo:'general',edad:yo.edad||'',eps:yo.eps||''};pinta(1)}
 else if('cancel'in d){edit=null;pinta(1)}
 else if(d.edit){edit={...casos.find(c=>c.id===d.edit)};pinta(1)}
 else if(d.asig){edit={...casos.find(c=>c.id===d.asig),modo:'asig'};pinta(1)}
 else if(d.del){if(confirm(T('¿Borrar esta solicitud? No se puede recuperar.','Delete this request? It cannot be recovered.'))){casos=casos.filter(c=>c.id!==d.del);put('casos',casos);pinta()}}
 else if(d.carta){actual=d.carta;tab='carta';pinta(1)}
 else if(d.ics)ics(casos.find(c=>c.id===d.ics));
 else if('copy'in d)copia($('#texto').value);
 else if('print'in d){if(listo()){$('#print').textContent=$('#texto').value;print()}}
 else if('super'in d){if(listo()){const w=open(FORM,'_blank');if(w)w.opener=null;copia($('#texto').value)}}
 else if('mail'in d){if(!listo())return;if(!/^\S+@\S+\.\S+$/.test(yo.mailEps||'')){toast(T('Escriba el correo de la EPS','Enter the EPS email'));return}
  const cc=[$('#ccs').checked&&'correointernosns@supersalud.gov.co',yo.mailPer,yo.mailSec].filter(Boolean).map(x=>x.trim());
  location.href='mailto:'+encodeURIComponent(yo.mailEps.trim()).replace('%40','@')+'?'+(cc.length?'cc='+cc.map(x=>encodeURIComponent(x).replace('%40','@')).join(',')+'&':'')+'subject='+encodeURIComponent('Derecho de petición - '+(yo.nombre||''))+'&body='+encodeURIComponent($('#texto').value.replace(/\n/g,'\r\n'))}
 else if('share'in d)open('https://wa.me/?text='+encodeURIComponent(T('Si ya cumplió 62 años, la EPS le debe asignar la cita en 48 horas. Con esta app lleva el reloj y saca el reclamo: ','If you are 62 or older in Colombia, the EPS must assign your appointment within 48 hours. This app tracks the clock and writes the complaint: ')+URL_APP),'_blank');
 else if(b.id==='lang'){calla();L=T('en','es');put('lang',L);pinta()}
 else if(b.id==='leer'){if(!('speechSynthesis'in window))return toast(T('Este celular no puede leer en voz alta','This phone cannot read aloud'));if(speechSynthesis.speaking)return calla();
  const partes=[...document.querySelectorAll('#app h1,#app h2,#app h3,#app p,#app li,#app q,#app .warn')].map(x=>x.textContent.trim()).filter(Boolean);partes.forEach(p=>{const u=new SpeechSynthesisUtterance(p);u.lang=T('es-CO','en-US');u.rate=.95;speechSynthesis.speak(u)})}
});
document.addEventListener('submit',ev=>{ev.preventDefault();const o=Object.fromEntries(new FormData(ev.target));
 if(ev.target.id==='fa'){const a=parse(o.asignada),i=casos.findIndex(c=>c.id===edit.id);if(a<casos[i].pedida)return toast(T('Esa fecha es anterior a cuando la pidió','That is before you asked'));casos[i].asignada=a;casos[i].cita=parse(o.cita)}
 else{o.pedida=parse(o.pedida);if(o.pedida>Date.now()+6e4)return toast(T('Esa fecha todavía no ha llegado','That date is in the future'));for(const k of['eps','detalle','radicado','quien'])o[k]=o[k].trim();
  if(edit.id)Object.assign(casos.find(c=>c.id===edit.id),o);else casos.unshift({id:'c'+Date.now(),...o});if(!o.quien){yo.edad=o.edad;yo.eps=o.eps;put('yo',yo)}}
 put('casos',casos);edit=null;pinta(1);toast(T('Guardado','Saved'))});
document.addEventListener('input',ev=>{const k=ev.target.dataset.yo;if(k){yo[k]=ev.target.value;put('yo',yo);if(!k.startsWith('mail'))carta()}});
document.addEventListener('change',ev=>{if(ev.target.id==='cual'){actual=ev.target.value;pinta()}if(ev.target.id==='tipoCarta'){tipoCarta=ev.target.value;pinta()}});
pinta();setInterval(tick,1000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
