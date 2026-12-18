(()=>{
const $=id=>document.getElementById(id), cats=['Hotel'];
const fields={Hotel:[['street','Straße'],['houseNo','Hausnummer'],['zip','PLZ'],['city','Ort'],['website','Internetadresse'],['email','E-Mail-Adresse'],['phone','Telefonnummer'],['parking','Parkplatz'],['garage','Parkhaus'],['height','Einfahrtshöhe (m)'],['bathroom','Eigenes Bad'],['balcony','Balkon'],['netflix','Netflix'],['internet','WLAN-Bewertung'],['restaurant','Restaurant'],['restaurantRating','Restaurant-Bewertung'],['breakfast','Frühstück']]};
const allExtra=fields.Hotel;
const key='meineDatenbank_desktop_v1',settingsKey=key+'_settings';let records=[],dbName='MyBestHotels',zipMode=false,zipDistances={};try{records=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(records))records=[]}catch(e){}
records=records.map(r=>r.category&&r.category!=='Hotel'?{...r,category:'Hotel',notes:[r.notes,`Bisherige Kategorie: ${r.category}`].filter(Boolean).join(' · ')}:{...r,category:'Hotel'});try{const st=JSON.parse(localStorage.getItem(settingsKey)||'{}');if(typeof st.dbName==='string'&&st.dbName.trim())dbName=st.dbName}catch(e){}
const saveSettings=()=>localStorage.setItem(settingsKey,JSON.stringify({dbName}));
function refreshCategoryOptions(){$('filter').innerHTML='<option>Alle Hotels</option>'; $('cats').textContent=records.length+' Hotels';$('dbTitle').textContent=dbName;$('dbNameInput').value=dbName;}
const money=n=>Number(n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const saveDB=()=>{try{localStorage.setItem(key,JSON.stringify(records));return true}catch(e){alert('Speicherfehler. Bitte Daten exportieren.');return false}};
function tab(t){if(!['overview','add','analysis','settings','data'].includes(t))return;document.body.classList.remove('landing','mode-overview','mode-add','mode-analysis','mode-settings','mode-data');if(t==='overview'||t==='add'||t==='analysis'||t==='settings'||t==='data')document.body.classList.add('mode-'+t);document.querySelectorAll('nav [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));if(t==='overview')render();if(t==='analysis')analysis();if(t==='settings')refreshCategoryOptions();const target=$(t);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});}
// Event delegation keeps navigation working after UI refreshes and on touch devices.
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;e.preventDefault();tab(b.dataset.tab)});
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.open)));
document.querySelector('[data-home]').addEventListener('click',()=>{document.body.classList.remove('mode-overview','mode-add','mode-analysis','mode-settings','mode-data');document.body.classList.add('landing');document.querySelectorAll('nav [data-tab]').forEach(b=>b.classList.remove('active'));$('home').scrollIntoView({behavior:'smooth',block:'start'});});
refreshCategoryOptions();
function reset(){['editid','name','location','price','notes',...allExtra.map(([id])=>'x_'+id)].forEach(x=>{if($(x)){if($(x).type==='checkbox')$(x).checked=false;else $(x).value=''}});$('rating').value='0';$('formtitle').textContent='Neues Hotel erfassen';$('formmsg').textContent=''}
$('cancel').onclick=()=>{reset();$('name').focus()};
function edit(r){reset();$('editid').value=r.id;$('name').value=r.name;$('location').value=r.location||'';$('price').value=r.price??'';$('rating').value=String(r.rating??0);$('notes').value=r.notes||'';allExtra.forEach(([id])=>{if($('x_'+id)){if($('x_'+id).type==='checkbox')$('x_'+id).checked=!!r.extra?.[id];else $('x_'+id).value=r.extra?.[id]??''}});refreshStars();$('formtitle').textContent='Hotel bearbeiten';tab('add')}
$('save').onclick=()=>{const name=$('name').value.trim();if(!name){$('formmsg').textContent='Bitte einen Namen eingeben.';return}const cat='Hotel',old=records.find(r=>r.id===$('editid').value),extra={};allExtra.forEach(([id])=>{const el=$('x_'+id);extra[id]=el?(el.type==='checkbox'?el.checked:el.value.trim()):''});const r={id:old?.id||Date.now()+'_'+Math.random(),category:cat,name,location:[$('x_zip').value.trim(),$('x_city').value.trim()].filter(Boolean).join(' '),price:$('price').value===''?'':Number($('price').value),rating:Number($('rating').value),notes:$('notes').value.trim(),extra,created:old?.created||new Date().toISOString(),updated:new Date().toISOString()};if(old)records=records.map(x=>x.id===old.id?r:x);else records.push(r);if(saveDB()){reset();render();$('formmsg').textContent='Datensatz gespeichert.'}};
function render(){const q=$('search').value.toLocaleLowerCase('de'),f=$('filter').value;let a=records.filter(r=>(f==='Alle Hotels'||r.category==='Hotel')&&[r.name,r.location,r.notes,...Object.values(r.extra||{})].join(' ').toLocaleLowerCase('de').includes(q));const s=$('sort').value;if(zipMode)a.sort((x,y)=>(zipDistances[x.id]??Infinity)-(zipDistances[y.id]??Infinity));else a.sort((x,y)=>s==='name'?x.name.localeCompare(y.name,'de'):s==='price'?Number(x.price||0)-Number(y.price||0):s==='rating'?Number(y.rating)-Number(x.rating):s==='category'?x.category.localeCompare(y.category,'de'):String(y.created).localeCompare(String(x.created)));$('records').innerHTML=a.length?a.map(r=>`<article class="record"><div class="recordtop"><div><h3>${esc(r.name)}</h3><div class="muted">${esc(r.category)} · ${esc(r.location||'Kein Ort angegeben')}${zipMode?(Number.isFinite(zipDistances[r.id])?' · ca. '+zipDistances[r.id].toFixed(1).replace('.',',')+' km Luftlinie':' · Entfernung nicht ermittelbar'):''}</div></div><span class="tag">${r.rating?'★'.repeat(r.rating):'Keine Bewertung'}</span></div><div class="recordbottom" style="margin-top:12px"><b>${r.price!==''?money(r.price):'Kein Preis'}</b><span class="muted">${esc(r.created?.slice(0,10)||'')}</span></div>${(()=>{const x=r.extra||{},amenities=[x.parking?'<span class="amenity-icon" title="Parkplatz" aria-label="Parkplatz">P</span>':'',x.garage?'<img class="amenity-icon parkhaus-image-icon" src="./icon-parkhaus.png" title="Parkhaus" alt="Parkhaus">'+(x.height?'<span class="garage-height" title="Einfahrtshöhe '+esc(x.height)+' m">'+esc(String(x.height).replace('.',','))+' m</span>':''):'',x.balcony?'<img class="amenity-icon garage-image-icon" src="./icon-balkon.png" title="Balkon" alt="Balkon">':'',x.bathroom?'<img class="amenity-icon garage-image-icon" src="./icon-dusche.png" title="Eigenes Bad" alt="Eigenes Bad">':'',x.netflix?'<span class="amenity-icon netflix-icon" title="Netflix" aria-label="Netflix">N</span>':''].filter(Boolean);return amenities.length?'<div class="amenity-icons" aria-label="Ausstattung">'+amenities.join('')+'</div>':''})()}${Object.entries(r.extra||{}).filter(x=>x[1]!==''&&x[1]!==false&&x[1]!==0).map(([k,v])=>`<p class="muted">${esc(allExtra.find(f=>f[0]===k)?.[1]||k)}: ${typeof v==='boolean'?'Ja':(k==='internet'||k==='restaurantRating'?(()=>{const raw=String(v??'').trim(),numeric=Number(raw),count=Number.isFinite(numeric)?Math.max(0,Math.min(5,Math.round(numeric))):(raw.match(/★/g)||[]).length||Math.max(0,Math.min(5,parseInt(raw,10)||0));return count?'★'.repeat(count):'Keine Bewertung'})():esc(v))}</p>`).join('')}${r.notes?`<p>${esc(r.notes)}</p>`:''}<div class="actions"><button data-edit="${esc(r.id)}">Bearbeiten</button><button class="danger" data-delete="${esc(r.id)}">Löschen</button></div></article>`).join(''):'<div class="panel muted">Keine passenden Einträge gefunden. Über „Erfassen“ kannst du einen neuen Datensatz anlegen.</div>';document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(records.find(r=>r.id===b.dataset.edit)));document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('Datensatz löschen?')){records=records.filter(r=>r.id!==b.dataset.delete);saveDB();render()}});const priced=records.filter(r=>r.price!==''&&r.price!==null&&r.price!==undefined&&Number.isFinite(Number(r.price))),avgPrice=priced.length?priced.reduce((a,r)=>a+Number(r.price),0)/priced.length:null,rated=records.filter(r=>r.rating>0);$('count').textContent=records.length;$('cats').textContent=records.length+' Hotels';$('avg').textContent=rated.length?(rated.reduce((a,r)=>a+r.rating,0)/rated.length).toFixed(1)+' ★':'–';$('sum').textContent=avgPrice===null?'–':money(avgPrice)}
$('search').oninput=render;$('filter').onchange=render;$('sort').onchange=render;
function bar(label,n,max,detail){return `<div class="chartrow"><div class="chartlabel"><span>${label}</span><span>${detail}</span></div><div class="bar"><span style="width:${max?n/max*100:0}%"></span></div></div>`}
function analysis(){const n=records.length;$('categoryBars').innerHTML=bar('Hotels',n,n,`${n} Hotels`);$('ratingBars').innerHTML=[5,4,3,2,1].map(k=>{const x=records.filter(r=>r.rating===k).length;return bar('★'.repeat(k),x,n,x+' Einträge')}).join('')}
const cols=['id','category','name','location','price','rating','notes','extra','created','updated'],cell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
$('export').onclick=()=>download('meine-datenbank.csv','\ufeff'+[cols,...records.map(r=>cols.map(c=>c==='extra'?JSON.stringify(r.extra||{}):r[c]))].map(row=>row.map(cell).join(';')).join('\r\n'),'text/csv;charset=utf-8');
function parseCSV(t){t=t.replace(/^\uFEFF/,'');let rows=[],row=[],v='',q=false;for(let i=0;i<t.length;i++){let c=t[i];if(q){if(c==='"'&&t[i+1]==='"'){v+='"';i++}else if(c==='"')q=false;else v+=c}else if(c==='"')q=true;else if(c===','||c===';'){row.push(v);v=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(v);if(row.some(x=>x!==''))rows.push(row);row=[];v=''}else v+=c}row.push(v);if(row.some(x=>x!==''))rows.push(row);return rows}
$('importfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const rows=parseCSV(await f.text()),h=rows.shift().map(x=>x.trim().toLowerCase()),ix=k=>h.indexOf(k);if(ix('name')<0||ix('category')<0)throw Error('Spalten Name und Kategorie werden benötigt.');let n=0;rows.forEach(row=>{const g=k=>ix(k)>=0?row[ix(k)]||'':'';if(!g('name').trim())return;let extra={};try{extra=JSON.parse(g('extra')||'{}')}catch{}records.push({id:Date.now()+'_'+n+'_'+Math.random(),category:'Hotel',name:g('name'),location:g('location'),price:g('price')===''?'':Number(g('price')),rating:Number(g('rating'))||0,notes:g('notes'),extra,created:g('created')||new Date().toISOString(),updated:new Date().toISOString()});n++});saveDB();render();$('importmsg').textContent=n+' Datensätze importiert.'}catch(err){$('importmsg').textContent='Fehler: '+err.message}e.target.value=''};
$('backup').onclick=()=>download('datenbank-sicherung.json',JSON.stringify({dbName,categories:['Hotel'],records},null,2),'application/json');$('restore').onclick=()=>$('jsonfile').click();$('jsonfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text()),incoming=Array.isArray(x)?x:x.records;if(!Array.isArray(incoming)||!incoming.every(r=>r.category&&r.name))throw Error('Ungültige Sicherungsdatei');if(confirm('Bestehende Einträge durch Sicherung ersetzen?')){records=incoming;if(!Array.isArray(x)&&typeof x.dbName==='string'&&x.dbName.trim())dbName=x.dbName;saveSettings();saveDB();refreshCategoryOptions();render();analysis();$('importmsg').textContent='Sicherung wiederhergestellt.'}}catch(err){$('importmsg').textContent=err.message}e.target.value=''};$('clear').onclick=()=>{if(confirm('Alle Datensätze endgültig löschen?')){records=[];saveDB();render()}};
$('saveDbName').onclick=()=>{const v=$('dbNameInput').value.trim();if(!v){alert('Bitte einen Datenbanknamen eingeben.');return}dbName=v;saveSettings();refreshCategoryOptions()};
refreshCategoryOptions();render();


// PLZ-Suche mit OpenStreetMap/Nominatim. Geokoordinaten werden lokal zwischengespeichert.
const zipCacheKey='hotel_plz_geocode_cache_v3';
let zipCache={};try{zipCache=JSON.parse(localStorage.getItem(zipCacheKey)||'{}')}catch(e){}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function coordsForZip(zip){
 zip=String(zip||'').trim();if(!/^\d{5}$/.test(zip))return null;
 if(zipCache[zip])return zipCache[zip];
 // Zippopotam.us liefert PLZ-Ortsmittelpunkte und erlaubt Browser-CORS.
 const url='https://api.zippopotam.us/de/'+encodeURIComponent(zip);
 let response;
 try{response=await fetch(url,{headers:{'Accept':'application/json'}})}
 catch(e){throw new Error('Der PLZ-Dienst ist aus der App nicht erreichbar (Netzwerk- oder Browserfreigabe).')}
 if(response.status===404)return null;
 if(!response.ok)throw new Error('Der PLZ-Dienst antwortet mit HTTP '+response.status+'.');
 let data;try{data=await response.json()}catch(e){throw new Error('Der PLZ-Dienst hat keine gültigen Standortdaten geliefert.')}
 const place=data.places?.[0];if(!place)return null;
 const point={lat:Number(place.latitude),lon:Number(place.longitude)};
 if(!Number.isFinite(point.lat)||!Number.isFinite(point.lon))return null;
 zipCache[zip]=point;try{localStorage.setItem(zipCacheKey,JSON.stringify(zipCache))}catch(e){}
 return point;
}

// Adressgenaue Geokodierung für die Kartenmarker (Straße + Hausnummer + PLZ + Ort).
const addressCacheKey='hotel_address_geocode_cache_v1';
let addressCache={};try{addressCache=JSON.parse(localStorage.getItem(addressCacheKey)||'{}')}catch(e){}
function fullAddressForHotel(r){
 const x=r.extra||{};
 return [x.street,x.houseNo,x.zip,x.city,'Deutschland'].filter(Boolean).join(', ').trim();
}
async function coordsForAddress(address){
 const key=String(address||'').trim().toLowerCase();
 if(!key)return null;
 if(addressCache[key])return addressCache[key];
 const url='https://photon.komoot.io/api/?limit=1&lang=de&q='+encodeURIComponent(address);
 let response;
 try{response=await fetch(url,{headers:{'Accept':'application/json'}})}
 catch(e){throw new Error('Der Adressdienst ist momentan nicht erreichbar.')}
 if(!response.ok)throw new Error('Der Adressdienst antwortet mit HTTP '+response.status+'.');
 const data=await response.json(),feature=data.features?.[0];
 if(!feature?.geometry?.coordinates)return null;
 const [lon,lat]=feature.geometry.coordinates.map(Number);
 if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;
 const point={lat,lon};
 addressCache[key]=point;try{localStorage.setItem(addressCacheKey,JSON.stringify(addressCache))}catch(e){}
 return point;
}

function kmBetween(a,b){const rad=n=>n*Math.PI/180,R=6371,dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(v))}
$('zipFind').onclick=async()=>{
 const targetZip=$('zipSearch').value.trim();
 if(!/^\d{5}$/.test(targetZip)){ $('zipStatus').textContent='Bitte eine gültige fünfstellige PLZ eingeben.';return; }
 $('zipFind').disabled=true;$('zipStatus').textContent='Suche das nächstgelegene Hotel …';
 try{
  const targetWasCached=!!zipCache[targetZip];const target=await coordsForZip(targetZip);if(!target)throw new Error('Für diese PLZ wurden keine Ortsdaten gefunden.');if(!targetWasCached)await wait(1200);
  const zips=[...new Set(records.map(r=>String(r.extra?.zip||'').trim()).filter(z=>/^\d{5}$/.test(z)))];
  if(!zips.length)throw new Error('Bei deinen Hotels ist noch keine gültige PLZ gespeichert.');
  const points={};for(let i=0;i<zips.length;i++){const z=zips[i];const wasCached=!!zipCache[z];try{points[z]=await coordsForZip(z)}catch(e){if(!wasCached)throw e}if(!wasCached&&i<zips.length-1)await wait(1200)}
  zipDistances={};records.forEach(r=>{const z=String(r.extra?.zip||'').trim();if(points[z])zipDistances[r.id]=kmBetween(target,points[z])});
  if(!Object.keys(zipDistances).length)throw new Error('Zu keiner gespeicherten Hotel-PLZ konnten Standortdaten ermittelt werden. Bitte PLZ der Hotels prüfen.');
  zipMode=true;$('search').value='';const missing=zips.length-Object.keys(zipDistances).length;$('zipStatus').textContent='Hotels nach Luftlinien-Entfernung zu '+targetZip+' sortiert. Hotels ohne ermittelbare PLZ stehen am Ende.'+(missing?' Für '+missing+' Hotel-PLZ konnten keine Standortdaten ermittelt werden.':'');
  render();
 }catch(err){$('zipStatus').textContent=err.message}
 finally{$('zipFind').disabled=false}
};
$('zipClear').onclick=()=>{zipMode=false;zipDistances={};$('zipSearch').value='';$('zipStatus').textContent='PLZ-Suche zurückgesetzt.';render()};
$('zipSearch').addEventListener('keydown',e=>{if(e.key==='Enter')$('zipFind').click()});


// Interaktive Übersicht aller gespeicherten Hotelstandorte (PLZ-Ortsmittelpunkte).
let hotelMapInstance=null,hotelMapLayer=null,leafletLoading=null;
function loadLeaflet(){
 if(window.L)return Promise.resolve();
 if(leafletLoading)return leafletLoading;
 leafletLoading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';script.crossOrigin='';
  script.onload=()=>window.L?resolve():reject(new Error('Die Kartenbibliothek konnte nicht geladen werden.'));
  script.onerror=()=>reject(new Error('Die Kartenbibliothek ist nicht erreichbar. Bitte Internetverbindung prüfen.'));
  document.head.appendChild(script);
 });
 return leafletLoading;
}
$('mapToggle').onclick=async()=>{
 const panel=$('hotelMap'),button=$('mapToggle');
 if(panel.style.display!=='none'){panel.style.display='none';button.textContent='🗺 Hotelstandorte auf Karte anzeigen';return}
 panel.style.display='block';button.textContent='Karte ausblenden';$('mapStatus').textContent='Hotelstandorte werden geladen …';
 try{
  await loadLeaflet();
  const hotels=records.filter(r=>/^\d{5}$/.test(String(r.extra?.zip||'').trim()));
  if(!hotels.length)throw new Error('Bei deinen Hotels ist noch keine gültige fünfstellige PLZ hinterlegt.');
  const located=[],zipFallbacks=[];
  let addressLookups=0;
  for(let i=0;i<hotels.length;i++){
   const r=hotels[i],address=fullAddressForHotel(r);
   let point=null;
   // Nur bei vollständiger Straßenadresse versuchen wir die genaue Adresssuche.
   if(r.extra?.street&&r.extra?.houseNo&&r.extra?.zip&&r.extra?.city){
    const cacheKey=address.toLowerCase(),wasCached=!!addressCache[cacheKey];
    try{point=await coordsForAddress(address);if(!wasCached)addressLookups++}catch(e){}
    if(!wasCached&&i<hotels.length-1)await wait(1100);
   }
   // Wenn die Adresse nicht gefunden wird, bleibt das Hotel über den PLZ-Mittelpunkt sichtbar.
   if(!point){
    const z=String(r.extra?.zip||'').trim(),cached=!!zipCache[z];
    try{point=await coordsForZip(z)}catch(e){}
    if(!cached&&i<hotels.length-1)await wait(1100);
    if(point)zipFallbacks.push(r.id);
   }
   if(point)located.push({record:r,point,address});
  }
  if(!located.length)throw new Error('Für keine Hoteladresse oder PLZ konnten Kartenkoordinaten ermittelt werden.');
  const mapElement=$('hotelMap');
  if(!hotelMapInstance && mapElement._hotelMapInstance){
   hotelMapInstance=mapElement._hotelMapInstance;
   hotelMapLayer=mapElement._hotelMapLayer;
  }
  if(!hotelMapInstance){
   // Falls Leaflet den Container bereits kennt, aber die JS-Referenz verloren ging,
   // den alten Containerzustand bereinigen, bevor die Karte neu aufgebaut wird.
   if(mapElement._leaflet_id){
    mapElement.innerHTML='';
    delete mapElement._leaflet_id;
   }
   const firstPoint=located[0].point;
   hotelMapInstance=L.map(mapElement).setView([firstPoint.lat,firstPoint.lon],6);
   mapElement._hotelMapInstance=hotelMapInstance;
   L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap-Mitwirkende'}).addTo(hotelMapInstance);
   hotelMapLayer=L.layerGroup().addTo(hotelMapInstance);
   mapElement._hotelMapLayer=hotelMapLayer;
  }
  hotelMapLayer.clearLayers();
  const bounds=[];
  located.forEach(item=>{
   const r=item.record,p=item.point;bounds.push([p.lat,p.lon]);
   const address=item.address||('PLZ '+r.extra.zip);
   const exact=!zipFallbacks.includes(r.id);
   const popup='<strong>'+esc(r.name)+'</strong><br>'+esc(address)+'<br><small>'+(exact?'Adressposition (je nach Kartendaten näherungsweise)':'Nur PLZ-Ortsmittelpunkt – Straßenadresse nicht gefunden')+'</small>';
   L.marker([p.lat,p.lon]).bindPopup(popup).addTo(hotelMapLayer);
  });
  setTimeout(()=>hotelMapInstance.invalidateSize(),100);
  $('mapStatus').textContent=located.length+' von '+hotels.length+' Hotels auf der Karte angezeigt. '+(located.length-zipFallbacks.length)+' Marker anhand der Adresse gesucht; '+zipFallbacks.length+' Marker nutzen ersatzweise den PLZ-Mittelpunkt. Die Adressposition kann je nach verfügbaren Kartendaten leicht abweichen.';
 }catch(err){$('mapStatus').textContent=err.message;panel.style.display='none';button.textContent='🗺 Hotelstandorte auf Karte anzeigen'}
};


// Hotel-/Adresssuche: Photon liefert strukturierte Adressbestandteile.
function photonAddress(feature){
 const p=feature.properties||{};
 return {
  name:p.name||'',
  street:p.street||'',
  houseNo:p.housenumber||'',
  zip:p.postcode||p.postalcode||'',
  city:p.city||p.town||p.village||p.locality||p.municipality||''
 };
}
async function fillMissingAddressFromCoordinates(feature){
 const coords=feature.geometry?.coordinates;
 if(!Array.isArray(coords)||coords.length<2)return;
 const [lon,lat]=coords;
 try{
  const response=await fetch('https://photon.komoot.io/reverse?lat='+encodeURIComponent(lat)+'&lon='+encodeURIComponent(lon)+'&lang=de');
  if(!response.ok)return;
  const data=await response.json(),reverseFeature=data.features?.[0];
  if(!reverseFeature)return;
  const a=photonAddress(reverseFeature);
  if(!$('x_zip').value.trim()&&a.zip)$('x_zip').value=a.zip;
  if(!$('x_city').value.trim()&&a.city)$('x_city').value=a.city;
  if(!$('x_street').value.trim()&&a.street)$('x_street').value=a.street;
  if(!$('x_houseNo').value.trim()&&a.houseNo)$('x_houseNo').value=a.houseNo;
 }catch(e){/* PLZ-Ergänzung ist optional; manuelle Eingabe bleibt möglich. */}
}

$('hotelLookupBtn').onclick=async()=>{
 const query=$('hotelLookup').value.trim(),status=$('hotelLookupStatus'),results=$('hotelLookupResults'),btn=$('hotelLookupBtn');
 results.innerHTML='';
 if(query.length<3){status.textContent='Bitte mindestens drei Zeichen eingeben.';return}
 btn.disabled=true;status.textContent='Suche nach Hotel und Adresse in Deutschland läuft …';
 try{
  const url='https://photon.komoot.io/api/?q='+encodeURIComponent(query)+'&countrycode=DE&limit=10&lang=de';
  const response=await fetch(url,{headers:{'Accept':'application/json'}});
  if(!response.ok)throw new Error('Der Suchdienst antwortet mit HTTP '+response.status+'.');
  const data=await response.json(),features=data.features||[];
  if(!features.length){status.textContent='Keine passenden Treffer gefunden. Ergänze am besten den Ort oder die PLZ. Nicht jedes Hotel ist in den OpenStreetMap-Daten eingetragen.';return}
  status.textContent=features.length+' mögliche Treffer. Bitte das richtige Hotel bzw. die richtige Adresse auswählen:';
  features.forEach(feature=>{
   const a=photonAddress(feature),p=feature.properties||{};
   const address=[a.street,a.houseNo,a.zip,a.city,p.country].filter(Boolean).join(' ');
   const title=a.name||p.street||query;
   const button=document.createElement('button');button.type='button';button.className='lookup-result';
   const strong=document.createElement('strong');strong.textContent=title;
   const detail=document.createElement('span');detail.textContent=address||[p.city,p.country].filter(Boolean).join(', ');
   button.append(strong,detail);
   button.onclick=async()=>{
    if(a.name && !$('name').value.trim())$('name').value=a.name;
    if(a.street)$('x_street').value=a.street;
    $('x_houseNo').value=a.houseNo;
    $('x_zip').value=a.zip;
    $('x_city').value=a.city;
    results.innerHTML='';
    status.textContent='Adresse übernommen. Ergänze fehlende PLZ und suche Kontaktdaten …';
    await fillMissingAddressFromCoordinates(feature);
    const osmId=p.osm_id,osmType=p.osm_type;
    let inferredWebsite=false;
    if(osmId && osmType){
     try{
      const typeMap={n:'node',w:'way',r:'relation',node:'node',way:'way',relation:'relation'};
      const type=typeMap[String(osmType).toLowerCase()];
      if(type){
       const osmResponse=await fetch('https://api.openstreetmap.org/api/0.6/'+type+'/'+encodeURIComponent(osmId)+'.json',{headers:{'Accept':'application/json'}});
       if(osmResponse.ok){
        const osmData=await osmResponse.json(),tags=osmData.elements?.[0]?.tags||{};
        const website=tags.website||tags['contact:website']||tags['contact:www']||tags.url||'';
        const email=tags.email||tags['contact:email']||'';
        const phone=tags.phone||tags['contact:phone']||tags['contact:mobile']||tags['contact:telephone']||'';
        if(website&&!$('x_website').value.trim())$('x_website').value=/^https?:\/\//i.test(website)?website:'https://'+website;
        if(email&&!$('x_email').value.trim())$('x_email').value=email;
        if(phone&&!$('x_phone').value.trim())$('x_phone').value=phone;
        // Only infer a homepage from a likely business-owned email domain.
        // Public mailbox providers are excluded to avoid inventing false hotel URLs.
        if(!website&&!$('x_website').value.trim()&&email&&!$('x_email').value.trim()){
         $('x_email').value=email;
        }
        if(!website&&!$('x_website').value.trim()&&email){
         const domain=(email.split('@').pop()||'').trim().toLowerCase();
         const publicMailDomains=['gmail.com','googlemail.com','yahoo.com','yahoo.de','outlook.com','hotmail.com','live.com','live.de','web.de','gmx.de','gmx.net','icloud.com','me.com','aol.com','t-online.de','freenet.de','mail.com','proton.me','protonmail.com'];
         if(domain.includes('.')&&!publicMailDomains.includes(domain)&&!/\s/.test(domain)){
          $('x_website').value='https://'+domain;
          inferredWebsite=true;
         }
        }
       }
      }
     }catch(e){/* Kontaktdaten sind optional; die Adresse bleibt übernommen. */}
    }
    const found=[];
    if($('x_website').value.trim())found.push('Internetseite'+(inferredWebsite?' (aus E-Mail-Domain abgeleitet)':''));
    if($('x_email').value.trim())found.push('E-Mail-Adresse');
    if($('x_phone').value.trim())found.push('Telefonnummer');
    status.textContent='Adresse übernommen.'+(found.length?' Kontaktdaten gefunden/abgeleitet: '+found.join(', ')+'.':' Für dieses Hotel waren in den OpenStreetMap-Daten keine Kontaktdaten hinterlegt.')+' Bitte die Angaben prüfen und anschließend speichern.';
   };
   results.appendChild(button);
  });
 }catch(error){status.textContent='Die Suche ist fehlgeschlagen: '+error.message+' Du kannst die Adressfelder weiterhin manuell ausfüllen.'}
 finally{btn.disabled=false}
};
$('googleHotelSearchBtn').onclick=()=>{
 const query=$('hotelLookup').value.trim()||$('name').value.trim();
 const status=$('hotelLookupStatus');
 if(query.length<2){status.textContent='Bitte zuerst einen Hotelnamen und möglichst den Ort eingeben.';return}
 const searchText='\\"'+query+'\\" Hotel Telefonnummer E-Mail-Adresse offizielle Webseite Adresse';
 const url='https://www.google.com/search?q='+encodeURIComponent(searchText);
 const link=document.createElement('a');
 link.href=url;link.target='_blank';link.rel='noopener noreferrer';
 link.style.display='none';document.body.appendChild(link);link.click();link.remove();
 status.textContent='Google-Suche wurde geöffnet. Bitte die Angaben prüfen und anschließend in die Hotel-Felder übernehmen.';
};
$('hotelLookup').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('hotelLookupBtn').click()}});

function refreshStars(){
  [
    ['hotelStars','rating','Hotelbewertung'],
    ['internetStars','x_internet','WLAN-Bewertung'],
    ['restaurantStars','x_restaurantRating','Restaurantbewertung']
  ].forEach(([boxId,inputId,label])=>{
    const box=$(boxId),input=$(inputId);
    if(!box||!input)return;
    const value=Math.max(0,Math.min(5,Number(input.value||0)));
    box.innerHTML='';
    box.setAttribute('role','radiogroup');
    box.setAttribute('aria-label',label);
    for(let i=1;i<=5;i++){
      const b=document.createElement('button');
      b.type='button';
      b.textContent='★';
      b.className=i<=value?'selected':'';
      b.setAttribute('role','radio');
      b.setAttribute('aria-checked',String(i===value));
      b.setAttribute('aria-label',i+' von 5 Sternen');
      b.addEventListener('click',function(event){
        event.preventDefault();
        event.stopPropagation();
        input.value=String(i);
        refreshStars();
      });
      box.appendChild(b);
    }
    const status=document.createElement('span');
    status.className='star-rating-value';
    status.textContent=value ? value+' von 5 Sternen' : 'Noch nicht bewertet';
    box.appendChild(status);
  });
}
refreshStars();

/* Einzelne Hotelfenster wechseln in zufälligen Abständen ihr Licht.
   Pro Schritt wird genau ein Fenster umgeschaltet. */
(function setupHotelWindowLights(){
 const wrap=document.querySelector('.wrap');
 if(!wrap || document.getElementById('hotel-window-lights')) return;
 const layer=document.createElement('div');
 layer.id='hotel-window-lights';
 const positions=[
  [67.2,57],[70.0,57],[72.8,57],[80.0,57],[85.2,57],[90.8,57],
  [67.2,72],[70.0,72],[72.8,72],[80.0,72],[85.2,72],[90.8,72],
  [67.2,86],[70.0,86],[72.8,86],[80.0,86],[85.2,86],[90.8,86]
 ];
 const windows=positions.map(([x,y])=>{
  const el=document.createElement('i');
  el.className='window-dark';
  el.style.left=x+'%';el.style.top=y+'%';
  layer.appendChild(el);return el;
 });
 wrap.appendChild(layer);
 /* Startbeeld: ongeveer twee derde van de ramen is verlicht. */
 windows.forEach((el)=>{if(Math.random()<.34)el.classList.add('is-dark')});
 const changeOne=()=>{
  const index=Math.floor(Math.random()*windows.length);
  windows[index].classList.toggle('is-dark');
 };
 window.setInterval(changeOne,30000);
})();
})();