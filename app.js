const pages = ["home","radar","forecast","alerts","myday","vehicle","locations","prevention","more","settings"];
function showPage(name){
  if(!pages.includes(name)) name="home";
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name || (["vehicle","locations","prevention","settings"].includes(name)&&b.dataset.page==="more")));
  window.scrollTo({top:0,behavior:"smooth"});
  if(name==="radar") setTimeout(initWeatherMap,120);
  if(name==="alerts") loadOfficialAlerts();
}
document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-page]");
  if(nav){e.preventDefault();showPage(nav.dataset.page);}
});
document.getElementById("location-shortcut").addEventListener("click",()=>showPage("radar"));
document.addEventListener("click",event=>{
  const shortcut=event.target.closest("[data-myday-action]");if(!shortcut)return;
  const action=shortcut.dataset.mydayAction;
  if(action==="challenge"){event.preventDefault();showPage("myday");return;}
  event.preventDefault();showPage("myday");
  setTimeout(()=>document.getElementById(action==="routine"?"add-routine":"add-event")?.click(),80);
});

const dialog=document.getElementById("simple-dialog"), dialogTitle=document.getElementById("dialog-title"), dialogContent=document.getElementById("dialog-content"), dialogSave=document.getElementById("dialog-save");
let dialogAction=null;
function openDialog(title,fields,action){
  dialogTitle.textContent=title;dialogContent.innerHTML=fields;dialogAction=action;dialog.showModal();
}
document.getElementById("add-vehicle-record").addEventListener("click",()=>{
  openDialog("Nuevo registro",`<label>Tipo de trabajo<select id="record-type"><option>Service / cambio de aceite</option><option>Filtros</option><option>Correa de distribución</option><option>Batería</option><option>Reparación</option><option>Lavado</option><option>Otro</option></select></label><label>Descripción<input id="record-description" placeholder="Ej.: cambio de aceite y filtros"></label><label>Fecha<input id="record-date" type="date"></label><label>Kilometraje (opcional)<input id="record-km" type="number" placeholder="Ej.: 85000"></label><label>Costo (opcional)<input id="record-cost" type="number" placeholder="Ej.: 45000"></label>`,()=>{
    const item={type:val("record-type"),description:val("record-description"),date:val("record-date"),km:val("record-km"),cost:val("record-cost")};
    const arr=JSON.parse(localStorage.getItem("climagoVehicleRecords")||"[]");arr.unshift(item);localStorage.setItem("climagoVehicleRecords",JSON.stringify(arr));renderRecords();
  });
});
function val(id){return document.getElementById(id)?.value?.trim()||""}
dialogSave.addEventListener("click",e=>{e.preventDefault();if(dialogAction)dialogAction();dialog.close();});
function renderRecords(){
  const host=document.getElementById("vehicle-records"),arr=JSON.parse(localStorage.getItem("climagoVehicleRecords")||"[]");
  if(!arr.length){host.innerHTML='<div class="empty-state">Todavía no hay registros. Podés guardar cambios de aceite, filtros, correa, batería, reparaciones, lavados y sus costos.</div>';return;}
  host.innerHTML=arr.map(r=>`<div class="record"><div><b>${escapeHtml(r.type)}</b><small>${escapeHtml(r.description)} · ${escapeHtml(r.date||"Fecha no indicada")}${r.km?` · ${escapeHtml(r.km)} km`:""}</small></div><strong>${r.cost?`$${escapeHtml(r.cost)}`:"—"}</strong></div>`).join("");
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
renderRecords();

const MYDAY_KEY="climagoMyDayV1";
function readMyDay(){try{const d=JSON.parse(localStorage.getItem(MYDAY_KEY)||'{"routines":[],"events":[]}');return {routines:Array.isArray(d.routines)?d.routines:[],events:Array.isArray(d.events)?d.events:[]};}catch{return {routines:[],events:[]};}}
function saveMyDay(data){localStorage.setItem(MYDAY_KEY,JSON.stringify(data));}
function renderMyDay(){
 const data=readMyDay(),r=document.getElementById("routine-list"),e=document.getElementById("event-list"),days=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
 r.innerHTML=data.routines.length?data.routines.map(x=>'<article class="myday-entry"><span class="myday-entry-icon">↻</span><div class="myday-entry-copy"><b>'+escapeHtml(x.name)+'</b><small>'+x.days.map(d=>days[d]).join(" · ")+' · '+escapeHtml(x.time)+'</small></div><button class="myday-delete" data-kind="routine" data-id="'+x.id+'" aria-label="Eliminar rutina">×</button></article>').join(""):'<div class="myday-empty">Todavía no agregaste rutinas. Guardá una vez las actividades que se repiten cada semana.</div>';
 e.innerHTML=data.events.length?data.events.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(x=>'<article class="myday-entry"><span class="myday-entry-icon event-entry-icon">◆</span><div class="myday-entry-copy"><b>'+escapeHtml(x.name)+'</b><small>'+escapeHtml(new Date(x.date+"T12:00:00").toLocaleDateString("es-AR",{weekday:"short",day:"numeric",month:"short"}))+' · '+escapeHtml(x.time)+'</small></div><button class="myday-delete" data-kind="event" data-id="'+x.id+'" aria-label="Eliminar evento">×</button></article>').join(""):'<div class="myday-empty">Cumpleaños, reuniones, turnos y salidas: tus eventos puntuales aparecen acá.</div>';
}
function openMyDayForm(kind){
 const routine=kind==="routine",days=[["Lunes",1],["Martes",2],["Miércoles",3],["Jueves",4],["Viernes",5],["Sábado",6],["Domingo",0]];
 const fields=routine?'<label>¿Qué actividad se repite?<input id="myday-name" placeholder="Ej.: gimnasio, facultad, trabajo"></label><fieldset class="myday-days"><legend>¿Qué días?</legend>'+days.map(([name,n])=>'<label><input type="checkbox" name="myday-day" value="'+n+'"> '+name+'</label>').join("")+'</fieldset><label>Horario<input id="myday-time" type="time" value="18:00"></label>':'<label>¿Qué evento tenés?<input id="myday-name" placeholder="Ej.: cumpleaños, service, reunión"></label><label>Fecha<input id="myday-date" type="date" min="'+new Date().toISOString().slice(0,10)+'"></label><label>Horario<input id="myday-time" type="time" value="18:00"></label>';
 openDialog(routine?"Nueva rutina semanal":"Nuevo evento",fields,()=>{
  const name=val("myday-name"),time=val("myday-time");if(!name||!time){alert("Completá la actividad y el horario.");return;}
  const data=readMyDay(),id="md-"+Date.now();
  if(routine){const selected=[...document.querySelectorAll('input[name="myday-day"]:checked')].map(x=>Number(x.value));if(!selected.length){alert("Elegí al menos un día de la semana.");return;}data.routines.push({id,name,time,days:selected});}
  else{const date=val("myday-date");if(!date){alert("Elegí la fecha del evento.");return;}data.events.push({id,name,time,date});}
  saveMyDay(data);renderMyDay();
 });
}
document.getElementById("add-routine").addEventListener("click",()=>openMyDayForm("routine"));
document.getElementById("add-event").addEventListener("click",()=>openMyDayForm("event"));
function deleteMyDayItem(e,kind){const b=e.target.closest("[data-kind]");if(!b)return;const data=readMyDay();data[kind==="routine"?"routines":"events"]=data[kind==="routine"?"routines":"events"].filter(x=>x.id!==b.dataset.id);saveMyDay(data);renderMyDay();}
document.getElementById("routine-list").addEventListener("click",e=>deleteMyDayItem(e,"routine"));
document.getElementById("event-list").addEventListener("click",e=>deleteMyDayItem(e,"event"));
renderMyDay();


const LOCATIONS_KEY="climagoLocations";
const PRIMARY_KEY="climagoPrimaryLocation";
let selectedTag="Casa";
function readLocations(){
  try {
    const data=JSON.parse(localStorage.getItem(LOCATIONS_KEY)||"[]");
    return Array.isArray(data)?data.map((l,i)=>({
      id:l.id||`legacy-${i}-${String(l.name||"lugar").slice(0,12)}`,
      name:String(l.name||"Lugar guardado"),tag:String(l.tag||"Otro"),
      lat:l.lat===null||l.lat===undefined?null:Number(l.lat),
      lon:l.lon===null||l.lon===undefined?null:Number(l.lon)
    })):[];
  } catch { return []; }
}
function saveLocations(list){localStorage.setItem(LOCATIONS_KEY,JSON.stringify(list));}
function primaryId(list){const stored=localStorage.getItem(PRIMARY_KEY);return list.some(l=>l.id===stored)?stored:(list[0]?.id||"");}
function setPrimary(id){
  localStorage.setItem(PRIMARY_KEY,id);
  renderLocations();
  const selected=getSelectedCoordinates();
  loadWeather(selected.lat,selected.lon,selected.name);
  updateSavedPushLocation();
}
function updateCurrentLocationLabel(list){
  const primary=list.find(l=>l.id===primaryId(list));
  document.getElementById("current-location-label").textContent=primary?`${primary.name} ▾`:"Agregar ubicación ▾";
}
document.querySelectorAll("[data-tag]").forEach(b=>b.addEventListener("click",()=>{
  selectedTag=b.dataset.tag;
  document.querySelectorAll("[data-tag]").forEach(x=>x.classList.toggle("selected",x===b));
}));
document.getElementById("save-location").addEventListener("click",async()=>{
  const name=val("location-search");
  if(!name){alert("Escribí el nombre de una localidad o lugar.");return;}
  const button=document.getElementById("save-location");button.disabled=true;button.textContent="Buscando…";
  let lat=null,lon=null,displayName=name;
  try{const geo=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=es&format=json`);const result=await geo.json();if(result.results?.length){lat=result.results[0].latitude;lon=result.results[0].longitude;displayName=[result.results[0].name,result.results[0].admin1,result.results[0].country].filter(Boolean).join(", ");}}catch{}
  const list=readLocations(),id=`place-${Date.now()}`;
  list.push({id,name:displayName,tag:selectedTag,lat,lon});saveLocations(list);
  if(!localStorage.getItem(PRIMARY_KEY))localStorage.setItem(PRIMARY_KEY,id);
  document.getElementById("location-search").value="";button.disabled=false;button.textContent="＋ Agregar";renderLocations();
  if(primaryId(list)===id&&Number.isFinite(lat))loadWeather(lat,lon,displayName);
  if(!Number.isFinite(lat))alert("Guardamos el nombre, pero no encontramos sus coordenadas. Probá con localidad y provincia para consultar el clima de ese lugar.");
});
function renderLocations(){
  const host=document.getElementById("saved-locations"),list=readLocations(),primary=primaryId(list);
  if(primary&&!localStorage.getItem(PRIMARY_KEY))localStorage.setItem(PRIMARY_KEY,primary);
  host.innerHTML=list.length?list.map(l=>`<div class="saved-location">
    <span>${l.tag==="Casa"?"🏠":l.tag==="Trabajo"?"💼":l.tag==="Auto"?"🚗":"📍"}</span>
    <div><b>${escapeHtml(l.name)}</b><small>${escapeHtml(l.tag)}${Number.isFinite(l.lat)&&Number.isFinite(l.lon)?` · ${l.lat.toFixed(5)}, ${l.lon.toFixed(5)}`:""}${l.id===primary?" · Principal":""}</small></div>
    <div class="location-actions">${l.id!==primary?`<button class="text-button make-primary" data-id="${escapeHtml(l.id)}">Hacer principal</button>`:""}<button class="text-button remove-location" data-id="${escapeHtml(l.id)}" aria-label="Eliminar ${escapeHtml(l.name)}">×</button></div>
  </div>`).join(""):'<div class="empty-state">Todavía no guardaste lugares. Agregá uno por nombre o guardá tu ubicación actual.</div>';
  host.querySelectorAll(".remove-location").forEach(b=>b.addEventListener("click",()=>{
    const next=readLocations().filter(l=>l.id!==b.dataset.id);saveLocations(next);
    if(localStorage.getItem(PRIMARY_KEY)===b.dataset.id)localStorage.setItem(PRIMARY_KEY,next[0]?.id||"");
    renderLocations();
  }));
  host.querySelectorAll(".make-primary").forEach(b=>b.addEventListener("click",()=>setPrimary(b.dataset.id)));
  updateCurrentLocationLabel(list);
}
renderLocations();
document.getElementById("use-location").addEventListener("click",()=>{
  if(!navigator.geolocation){alert("Este navegador no permite obtener la ubicación.");return;}
  const button=document.getElementById("use-location");
  button.disabled=true;button.textContent="Obteniendo ubicación…";
  navigator.geolocation.getCurrentPosition(pos=>{
    const lat=pos.coords.latitude,lon=pos.coords.longitude,list=readLocations(),id=`gps-${Date.now()}`;
    list.push({id,name:"Mi ubicación actual",tag:selectedTag,lat,lon});saveLocations(list);
    if(!localStorage.getItem(PRIMARY_KEY)||!list.some(l=>l.id===localStorage.getItem(PRIMARY_KEY)))localStorage.setItem(PRIMARY_KEY,id);
    button.disabled=false;button.textContent="⌖ Guardar mi ubicación actual";renderLocations();
    const primary=readLocations().find(l=>l.id===primaryId(readLocations()));
    if(primary?.id===id){loadWeather(lat,lon,"Mi ubicación actual");updateSavedPushLocation();}
    if(weatherMap){weatherMap.setView([lat,lon],10);setMapMarker(lat,lon,"Mi ubicación actual");}
    alert(`Ubicación guardada. Coordenadas: ${lat.toFixed(5)}, ${lon.toFixed(5)}.`);
  },err=>{
    button.disabled=false;button.textContent="⌖ Guardar mi ubicación actual";
    const message=err.code===1?"Permiso denegado. Podés habilitar la ubicación en los ajustes del teléfono.":err.code===3?"La ubicación tardó demasiado. Intentá nuevamente.":"No se pudo obtener la ubicación. Revisá los permisos del teléfono.";
    alert(message);
  },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));}

const PUSH_WORKER_URL="https://climago-smn-automation-test.juliorobbles01.workers.dev";
const PUSH_LOCATION_KEY="climago-push-location-v1";
function setPushStatus(message){const el=document.getElementById("push-subscription-status");if(el)el.textContent=message;}
function base64UrlToBytes(value){
  const padding="=".repeat((4-value.length%4)%4);
  const base64=(value+padding).replace(/-/g,"+").replace(/_/g,"/");
  const raw=atob(base64),bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  return bytes;
}
async function enablePushNotifications(){
  // La suscripción siempre queda asociada al lugar principal vigente, no a
  // coordenadas antiguas que hayan quedado en activeCoords.
  const selected=getSelectedCoordinates();
  activeCoords={lat:selected.lat,lon:selected.lon,name:selected.name};
  const button=document.getElementById("push-enable-button");
  if(!("Notification" in window)){setPushStatus("Este navegador no admite notificaciones web.");return;}
  if(!("serviceWorker" in navigator)||!("PushManager" in window)){setPushStatus("Este navegador no admite notificaciones Push.");return;}
  button.disabled=true;button.textContent="Configurando…";
  try{
    let permission=Notification.permission;
    if(permission==="default")permission=await Notification.requestPermission();
    if(permission!=="granted"){setPushStatus(permission==="denied"?"El permiso fue bloqueado. Habilitalo en los ajustes del navegador.":"No se concedió el permiso para notificaciones.");return;}
    const registration=await navigator.serviceWorker.ready;
    if(!registration.pushManager)throw new Error("El servicio Push no está disponible en este dispositivo.");
    const keyResponse=await fetch(PUSH_WORKER_URL+"/?resource=push-public-key",{headers:{Accept:"application/json"},cache:"no-store"});
    if(!keyResponse.ok)throw new Error("No se pudo obtener la clave pública del servidor (HTTP "+keyResponse.status+").");
    const keyData=await keyResponse.json();
    if(!keyData.publicKey)throw new Error("El servidor no devolvió la clave pública VAPID.");
    const expectedApplicationServerKey=base64UrlToBytes(keyData.publicKey);
    let subscription=await registration.pushManager.getSubscription();
    if(subscription){
      const currentApplicationServerKey=subscription.options?.applicationServerKey;
      const sameApplicationServerKey=currentApplicationServerKey&&currentApplicationServerKey.byteLength===expectedApplicationServerKey.byteLength&&
        expectedApplicationServerKey.every((byte,index)=>byte===currentApplicationServerKey[index]);
      if(!sameApplicationServerKey){
        const removed=await subscription.unsubscribe();
        if(!removed)throw new Error("No se pudo renovar la suscripción Push anterior.");
        subscription=null;
      }
    }
    if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:expectedApplicationServerKey});
    const alertLocation=getSmnAlertLocation();
    if(!Number.isFinite(alertLocation.lat)||!Number.isFinite(alertLocation.lon))throw new Error("La ubicación principal guardada no tiene coordenadas válidas para recibir alertas.");
    const saveResponse=await fetch(PUSH_WORKER_URL+"/?resource=subscribe",{
      method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8","Accept":"application/json"},
      body:JSON.stringify({subscription:subscription.toJSON(),lat:alertLocation.lat,lon:alertLocation.lon,locationName:alertLocation.name||"Ubicación principal"})
    });
    const saved=await saveResponse.json().catch(()=>({}));
    if(!saveResponse.ok||!saved.ok)throw new Error(saved.error||"No se pudo guardar la suscripción (HTTP "+saveResponse.status+").");
    try{localStorage.setItem(PUSH_LOCATION_KEY,JSON.stringify({lat:alertLocation.lat,lon:alertLocation.lon,name:alertLocation.name||"Ubicación principal"}));}catch{}
    setPushStatus("Notificaciones activadas para "+(alertLocation.name||"tu ubicación principal")+". Este teléfono quedó registrado.");
    const testButton=document.getElementById("push-test-button");if(testButton)testButton.disabled=false;
    button.textContent="Notificaciones activadas";
  }catch(error){
    setPushStatus("No se pudieron activar las notificaciones: "+String(error?.message||error));
    button.textContent="Reintentar activación";
  }finally{button.disabled=false;}
}
async function updateSavedPushLocation(){
  if(!("serviceWorker" in navigator)||!("Notification" in window)||Notification.permission!=="granted")return;
  try{
    const registration=await navigator.serviceWorker.ready;
    const subscription=await registration.pushManager?.getSubscription();
    if(!subscription)return;
    const selected=getSelectedCoordinates();
    if(!Number.isFinite(selected.lat)||!Number.isFinite(selected.lon))return;
    const response=await fetch(PUSH_WORKER_URL+"/?resource=subscribe",{
      method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8","Accept":"application/json"},
      body:JSON.stringify({subscription:subscription.toJSON(),lat:selected.lat,lon:selected.lon,locationName:selected.name||"Ubicación seleccionada"})
    });
    if(!response.ok)throw new Error("HTTP "+response.status);
    const saved=await response.json();
    if(!saved.ok)throw new Error(saved.error||"No se pudo actualizar la ubicación.");
    setPushStatus("Notificaciones activas para "+(selected.name||"tu ubicación")+".");
  }catch(error){console.warn("No se pudo actualizar la ubicación de la suscripción Push:",error);}
}
document.getElementById("push-enable-button")?.addEventListener("click",enablePushNotifications);
function pushSubscriptionLocationState(savedLocation,alertLocation){
  if(!savedLocation)return "legacy";
  const valid=Number.isFinite(Number(savedLocation.lat))&&Number.isFinite(Number(savedLocation.lon))&&Number.isFinite(alertLocation?.lat)&&Number.isFinite(alertLocation?.lon);
  if(!valid)return "mismatch";
  const same=Math.abs(Number(savedLocation.lat)-alertLocation.lat)<0.00001&&Math.abs(Number(savedLocation.lon)-alertLocation.lon)<0.00001;
  return same?"matched":"mismatch";
}
async function restorePushSubscriptionStatus(){
  const button=document.getElementById("push-enable-button");
  const testButton=document.getElementById("push-test-button");
  if(testButton)testButton.disabled=true;
  if(!("serviceWorker" in navigator)||!("Notification" in window))return;
  try{
    const registration=await navigator.serviceWorker.ready;
    const subscription=await registration.pushManager?.getSubscription();
    if(!subscription){
      if(button)button.textContent="Activar notificaciones";
      return;
    }
    if(Notification.permission!=="granted"){
      setPushStatus("Hay una suscripción anterior, pero el permiso de notificaciones no está concedido.");
      if(button)button.textContent="Revisar permisos";
      return;
    }
    const alertLocation=getSmnAlertLocation();
    const savedLocation=(()=>{try{return JSON.parse(localStorage.getItem(PUSH_LOCATION_KEY)||"null");}catch{return null;}})();
    const locationState=pushSubscriptionLocationState(savedLocation,alertLocation);
    if(locationState==="mismatch"){
      setPushStatus("La suscripción guardada corresponde a otra ubicación. Reactivá las notificaciones para actualizar la zona.");
      if(button)button.textContent="Actualizar ubicación de alertas";
      if(testButton)testButton.disabled=true;
      return;
    }
    if(locationState==="legacy"){
      setPushStatus("Se detectó una suscripción anterior del navegador. Se conserva y podés comprobar el servidor enviando una prueba.");
    }else{
      setPushStatus("El navegador conserva una suscripción para "+(alertLocation.name||"la ubicación principal")+". Verificá el servidor enviando una prueba.");
    }
    if(button)button.textContent="Suscripción detectada";
    if(testButton)testButton.disabled=false;
  }catch(error){console.warn("No se pudo recuperar el estado Push:",error);}
}
async function sendPushTest(){
  const button=document.getElementById("push-test-button");
  if(button){button.disabled=true;button.textContent="Enviando prueba…";}
  try{
    const registration=await navigator.serviceWorker.ready;
    const subscription=await registration.pushManager.getSubscription();
    if(!subscription)throw new Error("No hay una suscripción activa en este teléfono.");
    const response=await fetch(PUSH_WORKER_URL+"/?resource=push-test",{
      method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8","Accept":"application/json"},
      body:JSON.stringify({endpoint:subscription.endpoint})
    });
    const result=await response.json().catch(()=>({}));
    if(!response.ok||!result.ok)throw new Error(result.error||"El servidor respondió HTTP "+response.status+".");
    setPushStatus("Prueba enviada al servicio de notificaciones. Revisá si aparece en el teléfono.");
    if(button)button.textContent="Enviar otra prueba";
  }catch(error){
    setPushStatus("No se pudo enviar la prueba: "+String(error?.message||error));
    if(button)button.textContent="Reintentar prueba";
  }finally{if(button)button.disabled=false;}
}
document.getElementById("push-test-button")?.addEventListener("click",sendPushTest);



// Datos meteorológicos reales: Open-Meteo. Si no hay conexión, la app conserva una indicación clara.
const DEFAULT_COORDS={lat:-31.4167,lon:-64.1833,name:"Córdoba, Argentina"};
let activeCoords={...DEFAULT_COORDS},weatherMap=null,mapMarker=null;
window.addEventListener("load",restorePushSubscriptionStatus);
const weatherText={0:"Despejado",1:"Mayormente despejado",2:"Parcialmente nublado",3:"Nublado",45:"Niebla",48:"Niebla con escarcha",51:"Llovizna ligera",53:"Llovizna",55:"Llovizna intensa",56:"Llovizna engelante",57:"Llovizna engelante intensa",61:"Lluvia ligera",63:"Lluvia",65:"Lluvia intensa",66:"Lluvia engelante",67:"Lluvia engelante intensa",71:"Nieve ligera",73:"Nieve",75:"Nieve intensa",77:"Granulado de nieve",80:"Chaparrones",81:"Chaparrones",82:"Chaparrones intensos",85:"Chubascos de nieve",86:"Chubascos de nieve intensos",95:"Tormenta",96:"Tormenta con granizo",99:"Tormenta fuerte con granizo"};
function weatherEmoji(code,isDay=1){
  if(code==null||!Number.isFinite(Number(code)))return "—";
  code=Number(code);const night=Number(isDay)===0;
  if([0,1].includes(code))return night?'<span class="moon-weather-icon">🌙</span>':"☀️";
  if(code===2)return night?'<span class="weather-composite weather-night-partly"><span class="moon-weather-icon">🌙</span><span class="weather-cloud">☁️</span></span>':"🌤️";
  if([3,45,48].includes(code))return "☁️";
  if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))return "🌧️";
  if([71,73,75,77,85,86].includes(code))return "❄️";
  if([95,96,99].includes(code))return "⛈️";
  return night?'<span class="moon-weather-icon">🌙</span>':"🌤️";
}
function recommendationFor(current,hourly,currentTime,uv,wind){
  const rainCodes=[51,53,55,61,63,65,66,67,80,81,82,85,86],stormCodes=[95,96,99],times=hourly?.time||[];
  const codes=hourly?.weather_code||[],temps=hourly?.temperature_2m||[],rain=hourly?.precipitation_probability||[],winds=hourly?.wind_speed_10m||[],gusts=hourly?.wind_gusts_10m||[],daylight=hourly?.is_day||[];
  const nowMs=new Date(currentTime).getTime(),endMs=nowMs+3*60*60*1000;
  let start=times.findIndex(t=>new Date(t).getTime()>=nowMs);if(start<0)start=0;
  const hours=[];for(let i=start;i<times.length&&new Date(times[i]).getTime()<=endMs;i++)hours.push({i,code:Number(codes[i]),temp:Number(temps[i]),rain:Number(rain[i]??0),wind:Number(winds[i]??0),gust:Number(gusts[i]??0),day:Number(daylight[i]??0),time:times[i]});
  const future=hours.slice(1),time=x=>new Date(x).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"});
  const when=x=>x?.time?`cerca de las ${time(x.time)}`:"en las próximas horas";
  const storm=future.find(x=>stormCodes.includes(x.code));
  if(storm)return {title:"Tormentas próximas",description:`Se esperan tormentas ${when(storm)}. Mantenete atento a los avisos oficiales del SMN.`,icon:"⛈️"};
  const wet=future.find(x=>rainCodes.includes(x.code)||x.rain>=50);
  if(wet){
    const daylightRain=wet.day===1||future.some(x=>x.day===1&&new Date(x.time).getTime()<=new Date(wet.time).getTime());
    const advice=daylightRain?" Si vas a salir, llevá paraguas.":"";
    return {title:"Lluvia próxima",description:`Puede llover ${when(wet)}. Probabilidad estimada: ${Math.round(wet.rain)}%.${advice}`,icon:"🌧️"};
  }
  if(Number.isFinite(uv)&&uv>=8)return {title:"Hidratación y protección solar",description:"El índice UV es muy alto. Tomá agua con frecuencia y buscá sombra en las horas de mayor radiación.",icon:"💧"};
  const maxWind=hours.reduce((b,x)=>Math.max(b,x.wind,x.gust),0),windHour=hours.find(x=>Math.max(x.wind,x.gust)===maxWind);
  if(maxWind>=45)return {title:"Ráfagas fuertes",description:`Se esperan ráfagas de hasta ${Math.round(maxWind)} km/h ${when(windHour)}. Asegurá objetos sueltos y prestá atención al circular.`,icon:"💨"};
  const currentTemp=Number(current?.temperature_2m),valid=future.filter(x=>Number.isFinite(x.temp)),min=valid.length?Math.min(...valid.map(x=>x.temp)):currentTemp,max=valid.length?Math.max(...valid.map(x=>x.temp)):currentTemp;
  if(Number.isFinite(currentTemp)&&currentTemp-min>=3){return {title:"Va a refrescar",description:`En las próximas horas la temperatura puede bajar de ${Math.round(currentTemp)} °C a unos ${Math.round(min)} °C. Si salís, llevá un abrigo.`,iconClass:"thermometer"};}
  if(Number.isFinite(currentTemp)&&max-currentTemp>=3){return {title:"Sube la temperatura",description:`En las próximas horas puede llegar a unos ${Math.round(max)} °C. Si aumenta el calor, hidratate y buscá sombra.`,iconClass:"thermometer"};}
  return {title:"Sin señales de tormenta en el pronóstico",description:"El pronóstico inmediato no marca lluvias ni tormentas. Si el cielo se oscurece o cambia el viento, mantenete atento: el tiempo puede cambiar rápido.",icon:"🌤️"};
}
function getSelectedCoordinates(){
  try{const list=readLocations(),id=primaryId(list),place=list.find(x=>x.id===id);if(place&&Number.isFinite(place.lat)&&Number.isFinite(place.lon))return {lat:place.lat,lon:place.lon,name:place.name};}catch{}
  return {...DEFAULT_COORDS};
}

function setWeatherVisual(code,temperature,wind,weatherTime,isDay){
  const hero=document.querySelector('.home-weather-card'),art=document.getElementById('home-weather-art');
  if(!hero)return;
  const localHour=Number(String(weatherTime||"").slice(11,13)),hour=Number.isFinite(localHour)&&String(weatherTime||"").length>=13?localHour:new Date().getHours();
  const hasDayFlag=isDay!==undefined&&isDay!==null&&Number.isFinite(Number(isDay));
  const phase=(hasDayFlag?Number(isDay)===1:(hour>=7&&hour<19))?"day":"night";
  const c=Number(code),storm=[95,96,99].includes(c),intenseStorm=[96,99].includes(c),snow=[71,73,75,77,85,86].includes(c),rain=[51,53,55,61,63,65,66,67,80,81,82].includes(c);
  const temp=Number(temperature),windSpeed=Number(wind);
  let sky=storm?(intenseStorm?"storm-intense":"storm"):snow?"cold":rain?"rain":Number.isFinite(windSpeed)&&windSpeed>=35?"wind":Number.isFinite(temp)&&temp<=3?"cold":Number.isFinite(temp)&&temp>=30?"heat":[3,45,48].includes(c)?"cloudy":c===2?"partly":"clear";
  hero.dataset.phase=phase;hero.dataset.sky=sky;
  if(art){art.dataset.phase=phase;art.dataset.weather=sky;art.setAttribute("aria-label",({clear:phase==="day"?"Cielo despejado":"Noche despejada",partly:phase==="day"?"Día parcialmente nublado":"Noche parcialmente nublada",cloudy:phase==="day"?"Día nublado":"Noche nublada",rain:phase==="day"?"Lluvia de día":"Lluvia de noche",storm:"Tormenta eléctrica", "storm-intense":"Tormenta intensa",cold:"Helada o frío",heat:"Ola de calor",wind:"Viento fuerte"})[sky]);}
}

let weatherRequestId=0;
let weatherRefreshTimer=null;
let lastWeatherRefresh=0;
async function loadWeather(lat,lon,name){
  const requestId=++weatherRequestId;
  activeCoords={lat,lon,name:name||"Ubicación seleccionada"};
  const label=document.getElementById("current-location-label");if(label&&name)label.textContent=`${name} ▾`;
  const source=document.getElementById("weather-updated");if(source)source.textContent="Actualizando datos meteorológicos…";
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,uv_index,precipitation_probability,wind_speed_10m,wind_gusts_10m,surface_pressure,visibility,cloud_cover,dew_point_2m,precipitation,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset&forecast_days=16&timezone=auto`;
  try{
    const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw new Error("No se pudo consultar el servicio meteorológico");const data=await response.json();
    if(requestId!==weatherRequestId)return;
    forecastData=data;const c=data.current,h=data.hourly,d=data.daily,code=Number(c.weather_code),uvIndex=h.uv_index?.[Math.max(0,h.time.findIndex(t=>t>=c.time))]??d.uv_index_max?.[0]??0;
    lastWeatherRefresh=Date.now();
    setText("home-temperature",`${Math.round(c.temperature_2m)}°`);setText("home-condition",weatherText[code]||"Condiciones variables");setText("home-feels",`Sensación térmica: ${Math.round(c.apparent_temperature)}°`);setText("home-uv",`UV ${Math.round(uvIndex)}`);setText("home-wind",`${Math.round(c.wind_speed_10m)} km/h`);setText("home-humidity",`${Math.round(c.relative_humidity_2m)}%`);setWeatherVisual(code,Number(c.temperature_2m),Number(c.wind_speed_10m),c.time,c.is_day);
    if(source)source.textContent=`Datos meteorológicos · Open-Meteo · ${new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})}`;
    const tip=recommendationFor(c,h,c.time,Number(uvIndex),Number(c.wind_speed_10m));setText("tip-heading",tip.title);setText("tip-description",tip.description);setText("prevention-tip-title",tip.title);setText("prevention-tip-text",tip.description);for(const id of ["tip-illustration","prevention-tip-icon"]){const el=document.getElementById(id);if(el){const cls=tip.iconClass||(tip.icon==="🌧️"?"rain-umbrella":tip.icon==="⛈️"?"storm-symbol":tip.icon==="💨"?"wind-symbol":tip.icon==="💧"?"water-bottle":"neutral-symbol");el.classList.remove("thermometer-icon","water-bottle","rain-umbrella","storm-symbol","wind-symbol","neutral-symbol");el.classList.add(cls);el.textContent="";}}
    renderHourly(h,c.time,c);renderDaily(d);
    setText("map-location-label",activeCoords.name);setText("map-weather-status",`${weatherText[code]||"Tiempo variable"} · ${Math.round(c.temperature_2m)}°`);setText("map-weather-detail",`Viento ${Math.round(c.wind_speed_10m)} km/h · Humedad ${Math.round(c.relative_humidity_2m)}%. Datos de Open-Meteo.`);
    if(weatherMap){setMapMarker(lat,lon,`${activeCoords.name}: ${Math.round(c.temperature_2m)}° · ${weatherText[code]||"Tiempo variable"}`);}
  }catch(error){
    if(requestId!==weatherRequestId)return;
    if(source)source.textContent="No se pudieron actualizar los datos. Revisá tu conexión.";
    setText("home-condition","Datos meteorológicos no disponibles");
    setText("map-weather-status","No se pudieron cargar los datos del tiempo");
  }
}
function refreshWeatherForActiveLocation(){
  const coords=activeCoords||getSelectedCoordinates();
  if(coords&&Number.isFinite(coords.lat)&&Number.isFinite(coords.lon))loadWeather(coords.lat,coords.lon,coords.name);
}
function startWeatherRefresh(){
  if(weatherRefreshTimer)clearInterval(weatherRefreshTimer);
  weatherRefreshTimer=setInterval(()=>{
    if(document.visibilityState==="visible")refreshWeatherForActiveLocation();
  },10*60*1000);
}
window.addEventListener("pageshow",()=>{
  if(Date.now()-lastWeatherRefresh>60*1000)refreshWeatherForActiveLocation();
  startWeatherRefresh();
});
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="visible"&&Date.now()-lastWeatherRefresh>60*1000)refreshWeatherForActiveLocation();
});
function setText(id,value){const el=document.getElementById(id);if(el)el.textContent=value;}
function renderHourly(hourly,currentTime,current){const host=document.getElementById("home-hourly");if(!host||!hourly)return;let index=hourly.time.findIndex(t=>t>=currentTime);if(index<0)index=0;const items=[];const currentIsDay=current?.is_day??hourly.is_day?.[index]??1;items.push(`<div class="hour"><small>Ahora</small><span>${weatherEmoji(Number(current?.weather_code??hourly.weather_code[index]),currentIsDay)}</span><b>${Math.round(Number(current?.temperature_2m??hourly.temperature_2m[index]))}°</b></div>`);for(let i=index+1;i<Math.min(index+4,hourly.time.length);i++){const date=new Date(hourly.time[i]);items.push(`<div class="hour"><small>${date.toLocaleTimeString("es-AR",{hour:"2-digit",hour12:false})+" h"}</small><span>${weatherEmoji(Number(hourly.weather_code[i]),hourly.is_day?.[i]??1)}</span><b>${Math.round(hourly.temperature_2m[i])}°</b></div>`);}host.innerHTML=items.join("");}
let forecastData=null;
let selectedForecastDate=null;
function windDirection(degrees){if(degrees==null||!Number.isFinite(Number(degrees)))return "—";return ["N","NE","E","SE","S","SO","O","NO"][Math.round(Number(degrees)/45)%8];}
function forecastValue(value,suffix="°"){return value==null||value===""||!Number.isFinite(Number(value))?"—":`${Math.round(Number(value))}${suffix}`;}

function renderVehiclePrevention(){
  const data=forecastData;
  const status=document.getElementById("vehicle-weather-status");
  const summary=document.getElementById("vehicle-weather-summary");
  if(!data?.current||!data?.hourly||!data?.daily){
    if(status)status.textContent="Pronóstico no disponible";
    if(summary)summary.textContent="No pudimos actualizar las condiciones. Consultá nuevamente cuando haya conexión.";
    return;
  }
  const h=data.hourly,d=data.daily;
  const currentTime=data.current.time||"";
  let start=(h.time||[]).findIndex(t=>t>=currentTime);if(start<0)start=0;
  const end=Math.min(start+12,h.time.length);
  const codes=(h.weather_code||[]).slice(start,end).map(Number);
  const rain=(h.precipitation_probability||[]).slice(start,end).map(v=>Number(v)||0);
  const wind=(h.wind_speed_10m||[]).slice(start,end).map(v=>Number(v)||0);
  const gusts=(h.wind_gusts_10m||[]).slice(start,end).map(v=>Number(v)||0);
  const maxTemp=Number(d.temperature_2m_max?.[0]),minTemp=Number(d.temperature_2m_min?.[0]);
  const maxRain=Math.max(0,...rain),maxGust=Math.max(0,...gusts),maxWind=Math.max(0,...wind);
  const rainCodes=[51,53,55,61,63,65,66,67,80,81,82,85,86,95,96,99];
  const hasRain=codes.some(code=>rainCodes.includes(code))||maxRain>=50;
  const heat=document.getElementById("vehicle-heat-advice");
  const cold=document.getElementById("vehicle-cold-advice");
  const wet=document.getElementById("vehicle-rain-advice");
  const windAdvice=document.getElementById("vehicle-wind-advice");
  const signals=[];
  if(Number.isFinite(maxTemp)&&maxTemp>=30)signals.push("calor");
  if(Number.isFinite(minTemp)&&minTemp<=3)signals.push("frío intenso");
  if(hasRain)signals.push("lluvia");
  if(maxGust>=45||maxWind>=35)signals.push("viento fuerte");
  if(status)status.textContent=signals.length?"Atención a "+signals.join(", "):"Sin condiciones meteorológicas destacadas para el vehículo";
  if(summary)summary.textContent="Máxima "+forecastValue(maxTemp)+" · mínima "+forecastValue(minTemp)+" · probabilidad máxima de lluvia "+Math.round(maxRain)+"% · ráfagas hasta "+Math.round(maxGust)+" km/h. Próximas 12 horas.";
  if(heat)heat.textContent=Number.isFinite(maxTemp)&&maxTemp>=30
    ?"Máxima prevista: "+Math.round(maxTemp)+" °C. Si podés, estacioná a la sombra. Nunca dejes personas o animales dentro. Si sube la temperatura del motor, detenete en un lugar seguro; no abras el depósito de refrigerante caliente."
    :"Máxima prevista: "+forecastValue(maxTemp)+". No se espera calor intenso. Mantené despejadas las entradas de aire y seguí el plan de mantenimiento del sistema de refrigeración.";
  if(cold)cold.textContent=Number.isFinite(minTemp)&&minTemp<=3
    ?"Mínima prevista: "+Math.round(minTemp)+" °C. Puede haber superficies muy frías o heladas en sectores expuestos. Salí con tiempo, evitá maniobras bruscas y revisá batería, neumáticos y refrigerante apto para la temperatura."
    :"Mínima prevista: "+forecastValue(minTemp)+". No se anticipa frío intenso. Como hábito, prestá atención al arranque, al estado de la batería y a la presión de los neumáticos.";
  if(wet)wet.textContent=hasRain
    ?"Hay señal de lluvia en el pronóstico. Revisá limpiaparabrisas y luces, reducí la velocidad, aumentá la distancia y evitá frenadas o maniobras bruscas. Atención al agua acumulada."
    :"No se destaca lluvia en las próximas 12 horas. Mantené limpios el parabrisas y las ópticas, y revisá periódicamente las escobillas.";
  if(windAdvice)windAdvice.textContent=maxGust>=45||maxWind>=35
    ?"Se prevén ráfagas de hasta "+Math.round(maxGust)+" km/h. Sujetá bien la carga, prestá atención al salir de zonas protegidas y al pasar junto a vehículos grandes. Si el viento dificulta el control, buscá un lugar seguro."
    :"Viento sin ráfagas fuertes destacadas en el período. En ruta, mantené ambas manos al volante y atención al salir de zonas arboladas o al cruzar puentes.";
}
document.getElementById("open-vehicle-prevention")?.addEventListener("click",()=>{
  document.querySelector(".prevention-grid").hidden=true;
  document.getElementById("vehicle-prevention-detail").hidden=false;
  renderVehiclePrevention();
});
document.getElementById("back-prevention-grid")?.addEventListener("click",()=>{
  document.getElementById("vehicle-prevention-detail").hidden=true;
  document.querySelector(".prevention-grid").hidden=false;
});
let showPastForecastHours=false;
function renderDaily(daily){
  const host=document.getElementById("forecast-list"),strip=document.getElementById("forecast-date-strip");
  if(!host||!strip||!daily||!forecastData?.hourly)return;
  const hourly=forecastData.hourly,today=document.querySelector(".forecast-today");
  const temp=daily.temperature_2m_max[0],min=daily.temperature_2m_min[0];
  if(today){
    today.querySelector("strong").textContent=forecastValue(temp);
    today.querySelector(".big-weather").textContent=weatherEmoji(daily.weather_code[0],1);
    document.getElementById("forecast-today-min").textContent=`${forecastValue(min)} mínima`;
    document.getElementById("forecast-today-summary").textContent=`Máxima y mínima previstas · ${forecastValue(temp)} / ${forecastValue(min)}`;
    document.getElementById("forecast-today-label").textContent=`Hoy · ${activeCoords?.name||"Tu zona"}`;
  }
  if(!selectedForecastDate||!daily.time.includes(selectedForecastDate))selectedForecastDate=daily.time[0];
  strip.innerHTML=daily.time.map((date,index)=>{
    const dateObj=new Date(`${date}T12:00:00`);
    const weekday=index===0?"HOY":dateObj.toLocaleDateString("es-AR",{weekday:"short"}).replace(".","").toUpperCase();
    const day=dateObj.toLocaleDateString("es-AR",{day:"numeric",month:"short"}).replace(".","");
    return `<button type="button" class="forecast-date ${date===selectedForecastDate?"selected":""}" data-forecast-date="${date}" aria-pressed="${date===selectedForecastDate}"><small>${weekday}</small><b>${day}</b><span>${weatherEmoji(daily.weather_code[index],1)}</span><strong>${forecastValue(daily.temperature_2m_max[index])}</strong><em>${forecastValue(daily.temperature_2m_min[index])}</em></button>`;
  }).join("");
  const dayIndex=daily.time.indexOf(selectedForecastDate),date=selectedForecastDate;
  const dateLabel=dayIndex===0?"Hoy":new Date(`${date}T12:00:00`).toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"});
  document.getElementById("forecast-selected-heading").textContent=`${dateLabel} · Detalle por hora`;
  const first=hourly.time.findIndex(t=>t.startsWith(date));
  const pastToggle=document.getElementById("forecast-past-toggle"),todaySelected=date===daily.time[0];
  if(pastToggle){pastToggle.hidden=!todaySelected;pastToggle.textContent=showPastForecastHours?"Ocultar horas anteriores":"↶ Ver horas anteriores";}
  const currentIndex=todaySelected?hourly.time.findIndex(t=>t>=forecastData.current.time):first;
  const next=hourly.time.findIndex((t,i)=>i>first&&!t.startsWith(date));
  const stop=next<0?hourly.time.length:next;
  const sunrise=daily.sunrise?.[dayIndex],sunset=daily.sunset?.[dayIndex];
  const sunCard=(label,value,icon)=>value?`<div class="forecast-sun-times"><span>${icon}</span><span>${label}<b>${new Date(value).toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})}</b></span></div>`:"";
  const displayStart=todaySelected&&!showPastForecastHours?Math.max(first,currentIndex):Math.max(0,first);
  const rows=hourly.time.slice(displayStart,stop).map((time,j)=>{
    const i=displayStart+j,hour=time.slice(11,16),val=key=>hourly[key]?.[i];
    const code=val("weather_code"),isDay=Number(val("is_day")??1);
    const rainIndex=Math.min(i+1,hourly.time.length-1),rainProbabilityRaw=hourly.precipitation_probability?.[rainIndex],rainAmountRaw=hourly.precipitation?.[rainIndex],rain=rainProbabilityRaw,uv=val("uv_index"),gust=val("wind_gusts_10m"),pressure=val("surface_pressure");
    const summary=weatherText[code]||"Condiciones variables";
    const detail=(icon,label,value)=>`<span class="forecast-detail-item"><i>${icon}</i><span>${label}<b>${value}</b></span></span>`;
    const rainValue=rain==null?"—":Math.round(rain)+"%";
    const details=[
      detail("🧍‍♂️🌡️","Sensación térmica",forecastValue(val("apparent_temperature"))),
      detail("🧑‍🦱💧","Humedad",forecastValue(val("relative_humidity_2m"),"%")),
      detail("🌧️","Lluvia próxima hora",`${rainValue} · ${rainAmountRaw==null?"—":Number(rainAmountRaw).toFixed(1)+" mm"}`),
      detail("🧭","Viento",`${windDirection(val("wind_direction_10m"))} · ${forecastValue(val("wind_speed_10m")," km/h")}`),
      detail("🌬️","Ráfagas",gust==null?"—":Math.round(gust)+" km/h"),
      detail("☀️","Índice UV",uv==null?"—":Number(uv).toFixed(1)),
      detail("🔭","Visibilidad",val("visibility")==null?"—":(Number(val("visibility"))/1000).toFixed(1)+" km"),
      detail("🌁","Niebla",val("visibility")==null?"Sin dato":Number(val("visibility"))<1000?"Posible":"No"),
      detail("☁️","Nubosidad",val("cloud_cover")==null?"—":Math.round(val("cloud_cover"))+"%"),
      detail("🍃","Punto de rocío",val("dew_point_2m")==null?"—":Math.round(val("dew_point_2m"))+"°"),
      detail("◉","Presión",pressure==null?"—":Math.round(pressure)+" hPa")
    ].join("");
    const previousTime=hourly.time[i-1]||"";const sun=(sunrise&&time>=sunrise&&previousTime<sunrise?sunCard("Salida del sol",sunrise,"🌅"):"")+(sunset&&time>=sunset&&previousTime<sunset?sunCard("Puesta del sol",sunset,"🌇"):"");
    const rainMm=rainAmountRaw,rainProbability=rain==null?null:Number(rain);
    const hasRainData=(rainProbability!==null&&Number.isFinite(rainProbability))||(rainMm!==null&&Number.isFinite(Number(rainMm)));
    const rainIndicator=hasRainData?`<span class="forecast-rain-indicator"><b>${rainProbability===null?"—":Math.round(rainProbability)+"%"}</b><small>${rainMm===null?"":Number(rainMm).toFixed(1)+" mm"}</small></span>`:`<span class="forecast-rain-indicator is-empty" aria-hidden="true"></span>`;
    return `${sun}<details class="forecast-hour"><summary class="forecast-hour-main"><b>${hour}</b><span class="forecast-hour-icon ${isDay===0&&[0,1,2].includes(code)?"moon-icon":""}">${weatherEmoji((rainProbability!==null&&rainProbability>=50&&![95,96,99].includes(code)?61:code),isDay)}</span>${rainIndicator}<strong>${forecastValue(val("temperature_2m"))}</strong><small>${summary} · Sens. ${forecastValue(val("apparent_temperature"))}</small><span class="forecast-hour-chevron">⌄</span></summary><div class="forecast-hour-details">${details}</div></details>`;
  }).join("");
  host.innerHTML=rows||'<p class="muted-note">No hay detalle horario disponible para este día.</p>';
  strip.querySelector(".forecast-date.selected")?.scrollIntoView({behavior:"smooth",block:"nearest",inline:"center"});
}
document.getElementById("forecast-past-toggle")?.addEventListener("click",()=>{showPastForecastHours=!showPastForecastHours;if(forecastData?.daily)renderDaily(forecastData.daily);});
document.getElementById("forecast-list")?.addEventListener("click",event=>{
  const summary=event.target.closest(".forecast-hour-main");
  if(!summary)return;
  const current=summary.parentElement;
  if(current.open)return;
  document.querySelectorAll("#forecast-list .forecast-hour[open]").forEach(item=>{
    if(item!==current)item.open=false;
  });
});
document.getElementById("forecast-date-strip")?.addEventListener("click",event=>{
  const button=event.target.closest("[data-forecast-date]");
  if(!button||!forecastData?.daily)return;
  selectedForecastDate=button.dataset.forecastDate;
  renderDaily(forecastData.daily);
});
function initWeatherMap(){
  if(!window.L){setText("map-weather-status","No se pudo cargar el componente del mapa. Revisá tu conexión.");return;}
  const coords=getSelectedCoordinates();activeCoords=coords;
  if(!weatherMap){weatherMap=L.map("weather-map",{zoomControl:true}).setView([coords.lat,coords.lon],9);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(weatherMap);}
  setTimeout(()=>weatherMap.invalidateSize(),80);weatherMap.setView([coords.lat,coords.lon],9);setMapMarker(coords.lat,coords.lon,coords.name);loadWeather(coords.lat,coords.lon,coords.name);
}
function setMapMarker(lat,lon,label){if(!weatherMap)return;if(mapMarker)mapMarker.remove();mapMarker=L.marker([lat,lon]).addTo(weatherMap).bindPopup(escapeHtml(label));}
document.getElementById("radar-locate")?.addEventListener("click",()=>{
  const button=document.getElementById("radar-locate");if(!navigator.geolocation){setText("map-weather-status","Este dispositivo no permite acceder al GPS.");return;}
  button.disabled=true;button.textContent="Buscando…";
  navigator.geolocation.getCurrentPosition(pos=>{const {latitude:lat,longitude:lon}=pos.coords;button.disabled=false;button.textContent="⌖ Mi ubicación";activeCoords={lat,lon,name:"Mi ubicación actual"};weatherMap?.setView([lat,lon],11);setMapMarker(lat,lon,"Mi ubicación actual");loadWeather(lat,lon,"Mi ubicación actual");},err=>{button.disabled=false;button.textContent="⌖ Mi ubicación";setText("map-weather-status",err.code===1?"Permiso de ubicación denegado. Habilitalo en los ajustes del teléfono.":"No se pudo obtener la ubicación. Intentá nuevamente.");},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
});
async function initializeWeatherLocation(){
  const saved=readLocations().find(place=>place.id===primaryId(readLocations())&&Number.isFinite(place.lat)&&Number.isFinite(place.lon));
  if(saved){loadWeather(saved.lat,saved.lon,saved.name);return;}
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(position=>{
      const {latitude,longitude}=position.coords;
      loadWeather(latitude,longitude,"Mi ubicación actual");
    },()=>{
      const fallback=getSelectedCoordinates();loadWeather(fallback.lat,fallback.lon,fallback.name);
    },{enableHighAccuracy:false,timeout:10000,maximumAge:10*60*1000});
  }else{
    const fallback=getSelectedCoordinates();loadWeather(fallback.lat,fallback.lon,fallback.name);
  }
}
initializeWeatherLocation();
startWeatherRefresh();


// Alertas oficiales SMN / CAP.
// El listado distingue avisos vigentes, programados, vencidos y cancelados.
// Los datos incompletos nunca se presentan como ausencia de riesgo.
function formatSmnDate(value){
  if(!value)return "No informada";
  const date=new Date(value);
  return Number.isNaN(date.getTime())?String(value):date.toLocaleString("es-AR",{dateStyle:"short",timeStyle:"short"});
}
function localizeSmnValue(value,kind){
  const key=String(value||"").toLowerCase();
  const translations={
    severity:{extreme:"Extrema",severe:"Severa",moderate:"Moderada",minor:"Leve",unknown:"Sin clasificar"},
    urgency:{immediate:"Inmediata",expected:"Prevista",future:"Futura",past:"Pasada",unknown:"No informada"},
    certainty:{observed:"Observada",likely:"Probable",possible:"Posible",unlikely:"Poco probable",unknown:"No informada"}
  };
  return translations[kind]?.[key]||String(value||"");
}
function smnElement(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=String(text);
  return node;
}
function getSmnAlertState(alert){
  const current=String(alert.state||"unconfirmed").toLowerCase();
  if(current==="cancelled"||String(alert.status||"").toLowerCase()==="cancel"||String(alert.messageType||"").toLowerCase()==="cancel")return "cancelled";
  const now=Date.now();
  const expiry=alert.expires?new Date(alert.expires):null;
  if(expiry&&!Number.isNaN(expiry.getTime())&&expiry.getTime()<=now)return "expired";
  if(["active","scheduled"].includes(current)){
    if(String(alert.status||"").toLowerCase()!=="actual"||String(alert.scope||"").toLowerCase()!=="public")return "unconfirmed";
    if(!expiry||Number.isNaN(expiry.getTime()))return "unconfirmed";
    const checkedAt=alert.lastSeen?Date.parse(alert.lastSeen):NaN;
    const checkIsStale=!Number.isFinite(checkedAt)||checkedAt>now+5*60*1000||now-checkedAt>24*60*60*1000;
    if(alert.dataStale||checkIsStale)return "unconfirmed";
  }
  const start=getSmnAlertStart(alert);
  if(start&&start.getTime()>now)return "scheduled";
  if(current==="scheduled")return start?"active":"unconfirmed";
  return current;
}
function getSmnAlertStart(alert){
  const candidates=[alert.effective,alert.onset].map(value=>value?Date.parse(value):NaN).filter(Number.isFinite);
  return candidates.length?new Date(Math.max(...candidates)):null;
}
function getSmnAlertStartValue(alert){
  const start=getSmnAlertStart(alert);
  return start?start.toISOString():"";
}
function isValidCapPolygon(ring){
  if(!Array.isArray(ring)||ring.length<4)return false;
  const points=[];
  for(const point of ring){
    if(!Array.isArray(point)||point.length<2)return false;
    if(point[0]===null||point[0]===undefined||point[1]===null||point[1]===undefined||String(point[0]).trim()===""||String(point[1]).trim()==="")return false;
    const lon=Number(point[0]),lat=Number(point[1]);
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||lon< -180||lon>180||lat< -90||lat>90)return false;
    points.push([lon,lat]);
  }
  const first=points[0],last=points[points.length-1];
  if(Math.abs(first[0]-last[0])>1e-9||Math.abs(first[1]-last[1])>1e-9)return false;
  const distinct=new Set(points.slice(0,-1).map(point=>point.join(",")));
  if(distinct.size<3)return false;
  let twiceArea=0;
  for(let i=0;i<points.length-1;i++)
    twiceArea+=points[i][0]*points[i+1][1]-points[i+1][0]*points[i][1];
  return Math.abs(twiceArea)>1e-12;
}
function pointInCapPolygon(lon,lat,ring){
  if(!Number.isFinite(lon)||!Number.isFinite(lat)||!isValidCapPolygon(ring))return false;
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const xi=Number(ring[i][0]),yi=Number(ring[i][1]),xj=Number(ring[j][0]),yj=Number(ring[j][1]);
    const cross=(lon-xi)*(yj-yi)-(lat-yi)*(xj-xi);
    const onSegment=Math.abs(cross)<=1e-9&&lon>=Math.min(xi,xj)-1e-9&&lon<=Math.max(xi,xj)+1e-9&&lat>=Math.min(yi,yj)-1e-9&&lat<=Math.max(yi,yj)+1e-9;
    if(onSegment)return true;
    const intersects=((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi);
    if(intersects)inside=!inside;
  }
  return inside;
}
function pointInCapCircle(lon,lat,circle){
  if(circle?.lat===null||circle?.lat===undefined||circle?.lon===null||circle?.lon===undefined||circle?.radiusKm===null||circle?.radiusKm===undefined||String(circle.lat).trim()===""||String(circle.lon).trim()===""||String(circle.radiusKm).trim()==="")return false;
  const circleLat=Number(circle.lat),circleLon=Number(circle.lon),radius=Number(circle.radiusKm);
  if(![lon,lat,circleLat,circleLon,radius].every(Number.isFinite)||lat< -90||lat>90||lon< -180||lon>180||circleLat< -90||circleLat>90||circleLon< -180||circleLon>180||radius<=0)return false;
  const rad=value=>value*Math.PI/180;
  const dLat=rad(circleLat-lat),dLon=rad(circleLon-lon);
  const a=Math.sin(dLat/2)**2+Math.cos(rad(lat))*Math.cos(rad(circleLat))*Math.sin(dLon/2)**2;
  const distance=6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(Math.max(0,1-a)));
  return distance<=radius;
}
function getSmnAlertLocation(){
  const list=readLocations(),id=primaryId(list),primary=list.find(place=>place.id===id);
  if(primary){
    if(Number.isFinite(primary.lat)&&Number.isFinite(primary.lon))
      return {lat:primary.lat,lon:primary.lon,name:primary.name};
    return {lat:null,lon:null,name:primary.name};
  }
  if(activeCoords&&Number.isFinite(activeCoords.lat)&&Number.isFinite(activeCoords.lon))
    return activeCoords;
  return getSelectedCoordinates();
}
function getSmnGeographicStatus(alert,coords){
  if(coords?.lat===null||coords?.lat===undefined||coords?.lon===null||coords?.lon===undefined||String(coords.lat).trim()===""||String(coords.lon).trim()==="")return "unverifiable";
  const lat=Number(coords.lat),lon=Number(coords.lon);
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat< -90||lat>90||lon< -180||lon>180)return "unverifiable";
  const areas=Array.isArray(alert.areas)?alert.areas:[];
  if(!areas.length)return "unverifiable";
  // El Worker CAP devuelve geometría GeoJSON y el resultado de la intersección
  // con la ubicación consultada; el catálogo estático histórico usa polygons/circles.
  if(areas.some(area=>area&&area.geometry&&area.geometry.type==="MultiPolygon")){
    const validMultiPolygon=geometry=>{
      const polygons=geometry?.coordinates;
      return Array.isArray(polygons)&&polygons.length>0&&polygons.every(polygon=>
        Array.isArray(polygon)&&polygon.length>0&&polygon.every(ring=>isValidCapPolygon(ring))
      );
    };
    const validAreas=areas.map(area=>({
      valid:Boolean(area&&area.geometry&&area.geometry.type==="MultiPolygon"&&validMultiPolygon(area.geometry)&&typeof area.affected==="boolean"),
      affected:area?.affected===true
    }));
    if(validAreas.some(area=>area.valid&&area.affected))return "local";
    return validAreas.every(area=>area.valid)?"other":"unverifiable";
  }
  let hasGeometry=false,hasIncompleteArea=false;
  for(const area of areas){
    if(!area||typeof area!=="object"){hasIncompleteArea=true;continue;}
    let areaHasGeometry=false;
    const polygons=Array.isArray(area.polygons)?area.polygons:[];
    for(const ring of polygons){
      if(isValidCapPolygon(ring)){
        areaHasGeometry=true;hasGeometry=true;
        if(pointInCapPolygon(lon,lat,ring))return "local";
      }else hasIncompleteArea=true;
    }
    const circles=Array.isArray(area.circles)?area.circles:[];
    for(const circle of circles){
      const circleValid=circle&&circle.lat!==null&&circle.lat!==undefined&&circle.lon!==null&&circle.lon!==undefined&&circle.radiusKm!==null&&circle.radiusKm!==undefined&&String(circle.lat).trim()!==""&&String(circle.lon).trim()!==""&&String(circle.radiusKm).trim()!==""&&Number.isFinite(Number(circle.lat))&&Number.isFinite(Number(circle.lon))&&Number.isFinite(Number(circle.radiusKm))&&Number(circle.lat)>=-90&&Number(circle.lat)<=90&&Number(circle.lon)>=-180&&Number(circle.lon)<=180&&Number(circle.radiusKm)>0;
      if(circleValid){
        areaHasGeometry=true;hasGeometry=true;
        if(pointInCapCircle(lon,lat,circle))return "local";
      }else hasIncompleteArea=true;
    }
    if(!areaHasGeometry)hasIncompleteArea=true;
  }
  return hasGeometry&&!hasIncompleteArea?"other":"unverifiable";
}
function getSmnAlertLevel(alert){
  const colorMap=value=>{
    const normalized=String(value||"").trim().toLowerCase();
    if(["amarillo","amarilla","yellow"].includes(normalized))return "amarillo";
    if(["naranja","orange"].includes(normalized))return "naranja";
    if(["rojo","roja","red"].includes(normalized))return "rojo";
    if(["verde","green"].includes(normalized))return "verde";
    return null;
  };
  for(const parameter of (Array.isArray(alert.parameters)?alert.parameters:[])){
    if(!/(color|colour|nivel|level|alerta|alert)/i.test(String(parameter.name||"")))continue;
    const color=colorMap(parameter.value);
    if(color)return color;
  }
  const text=[alert.headline,alert.event,alert.description].filter(Boolean).join(" ");
  const explicit=text.match(/(?:alerta|nivel)\s+(rojo|roja|naranja|amarillo|amarilla|verde)/i);
  return explicit?colorMap(explicit[1]):"desconocido";
}
function createSmnAlertCard(alert,geography="local"){
  const card=smnElement("article","smn-alert-card");
  card.dataset.geography=geography;
  const top=smnElement("div","smn-alert-top");
  const title=smnElement("b","",alert.headline||alert.event||alert.title||"Aviso meteorológico");
  const state=getSmnAlertState(alert);
  const labels={active:"VIGENTE",scheduled:"PRÓXIMO",expired:"VENCIDO",cancelled:"CANCELADO",unconfirmed:"VIGENCIA A CONFIRMAR",not_currently_listed:"YA NO FIGURA EN EL FEED"};
  const badge=smnElement("span","smn-alert-badge",labels[state]||"ESTADO NO VERIFICADO");
  badge.dataset.state=state;
  top.append(title,badge);
  const alertLevel=getSmnAlertLevel(alert);
  const levelLabels={amarillo:"ALERTA AMARILLA",naranja:"ALERTA NARANJA",rojo:"ALERTA ROJA",verde:"NIVEL VERDE"};
  const levelBadge=smnElement("span","smn-alert-level",levelLabels[alertLevel]||"Nivel SAT no informado");
  levelBadge.dataset.level=alertLevel;
  top.append(levelBadge);
  card.append(top);
  if(geography==="unverifiable")card.append(smnElement("p","smn-alert-location-note","El aviso no incluye una geometría oficial suficiente para confirmar si alcanza esta ubicación."));
  const severity=[
    localizeSmnValue(alert.severity,"severity"),
    localizeSmnValue(alert.urgency,"urgency"),
    localizeSmnValue(alert.certainty,"certainty")
  ].filter(Boolean).join(" · ");
  if(severity)card.append(smnElement("p","smn-alert-severity",severity));
  if(alert.description||alert.instruction){
    if(alert.description)card.append(smnElement("p","",alert.description));
    if(alert.instruction)card.append(smnElement("p","smn-alert-instruction","Recomendación: "+alert.instruction));
  }else if(alert.description===undefined){
    card.append(smnElement("p","","Consultá las áreas y vigencia en el detalle del aviso."));
  }
  const areas=Array.isArray(alert.areas)?alert.areas.map(a=>typeof a==="string"?a:(a.description||"")).filter(Boolean):[];
  const hasOfficialGeometry=Array.isArray(alert.areas)&&alert.areas.some(area=>
    area&&typeof area==="object"&&(
      (Array.isArray(area.polygons)&&area.polygons.some(ring=>Array.isArray(ring)&&ring.length>=4))||
      (Array.isArray(area.circles)&&area.circles.some(circle=>circle&&Number.isFinite(Number(circle.lat))&&Number.isFinite(Number(circle.lon))&&Number.isFinite(Number(circle.radiusKm))))||
      (area.geometry&&area.geometry.type==="MultiPolygon"&&Array.isArray(area.geometry.coordinates)&&area.geometry.coordinates.length>0)
    )
  );
  const areaFallback=geography==="local"&&hasOfficialGeometry
    ?"Área delimitada por geometría oficial; incluye esta ubicación"
    :geography==="other"&&hasOfficialGeometry
      ?"Área delimitada por geometría oficial; no incluye esta ubicación"
      :"Zona no especificada en los datos recibidos";
  const areaText=areas.length?areas.join(" · "):(alert.areaDesc||areaFallback);
  if(alert.relatedCount>1)card.append(smnElement("small","smn-alert-area",alert.relatedCount+" documentos CAP agrupados por fenómeno, nivel y zona informada."));
  card.append(smnElement("small","smn-alert-area","Zonas: "+areaText));
  const validity=[];
  const start=alert.periodStart||getSmnAlertStartValue(alert);
  const end=alert.periodEnd||alert.expires;
  if(start)validity.push("Desde "+formatSmnDate(start));
  if(end)validity.push("Hasta "+formatSmnDate(end));
  else validity.push("Vencimiento no informado");
  card.append(smnElement("small","smn-alert-validity","Vigencia: "+validity.join(" · ")));
  card.append(smnElement("small","smn-alert-source","Fuente: Servicio Meteorológico Nacional · CAP"));
  if(alert.lastSeen)card.append(smnElement("small","smn-alert-checked","Último chequeo: "+formatSmnDate(alert.lastSeen)));
  const documents=Array.isArray(alert.relatedDocuments)&&alert.relatedDocuments.length?alert.relatedDocuments:[alert];
  const safeDocuments=documents.filter(item=>{
    try{const parsed=new URL(item.url||item.documentUrl);return parsed.protocol==="https:"&&parsed.hostname==="ssl.smn.gob.ar";}
    catch{return false;}
  });
  if(safeDocuments.length===1){
    const link=smnElement("a","","Documento CAP del SMN ↗");
    link.href=safeDocuments[0].url||safeDocuments[0].documentUrl;link.target="_blank";link.rel="noopener noreferrer";
    card.append(link);
  }else if(safeDocuments.length>1){
    const details=smnElement("details","smn-alert-documents");
    details.append(smnElement("summary","","Ver "+safeDocuments.length+" documentos CAP del SMN"));
    for(const item of safeDocuments){
      const link=smnElement("a","","Abrir documento CAP · "+(item.sent?formatSmnDate(item.sent):"fecha no informada"));
      link.href=item.url||item.documentUrl;link.target="_blank";link.rel="noopener noreferrer";
      details.append(link);
    }
    card.append(details);
  }
  return card;
}
function groupSmnAlerts(alerts){
  const groups=new Map();
  for(const alert of alerts){
    const areas=Array.isArray(alert.areas)?alert.areas.map(a=>typeof a==="string"?a:(a.description||"")).filter(Boolean).sort():[];
    const key=JSON.stringify([
      alert.event||alert.headline||alert.title||"Aviso meteorológico",
      alert.severity||"",alert.urgency||"",alert.certainty||"",getSmnAlertLevel(alert),getSmnAlertState(alert),
      alert.description||"",alert.instruction||"",areas
    ]);
    let group=groups.get(key);
    if(!group){
      group={...alert,areas,relatedDocuments:[],relatedCount:0,periodStart:"",periodEnd:""};
      groups.set(key,group);
    }
    group.relatedDocuments.push(alert);
    group.relatedCount++;
    const start=getSmnAlertStartValue(alert);
    const end=alert.expires||"";
    if(start&&(!group.periodStart||Date.parse(start)<Date.parse(group.periodStart)))group.periodStart=start;
    if(end&&(!group.periodEnd||Date.parse(end)>Date.parse(group.periodEnd)))group.periodEnd=end;
  }
  return [...groups.values()].sort((a,b)=>{
    const rank={Severe:0,Moderate:1,Minor:2,Unknown:3};
    return (rank[a.severity]??4)-(rank[b.severity]??4)||String(a.event).localeCompare(String(b.event));
  });
}
function renderSmnAlerts(host,alerts,emptyText,geography="local"){
  if(!host)return;
  host.replaceChildren();
  if(!alerts.length){host.append(smnElement("div","empty-state",emptyText));return;}
  for(const alert of groupSmnAlerts(alerts))host.append(createSmnAlertCard(alert,geography));
}
let smnAlertsRequest=0;
async function loadOfficialAlerts(){
  const activeHost=document.getElementById("smn-alerts-active");
  const historyHost=document.getElementById("smn-alerts-history");
  const unverifiedHost=document.getElementById("smn-alerts-unverified");
  const statusTitle=document.getElementById("smn-alerts-status-title");
  const statusDetail=document.getElementById("smn-alerts-status-detail");
  const statusPanel=document.getElementById("smn-alerts-status");
  const updated=document.getElementById("alerts-updated");
  if(!activeHost||!historyHost)return;
  restorePushSubscriptionStatus();
  const requestId=++smnAlertsRequest;
  if(statusTitle)statusTitle.textContent="Consultando los últimos avisos oficiales del SMN…";
  if(statusDetail)statusDetail.textContent="Solicitando el archivo CAP actualizado.";
  const button=document.getElementById("alerts-refresh");
  if(button){button.disabled=true;button.textContent="Consultando…";}
  try{
    const selectedCoords=getSmnAlertLocation();
    if(!Number.isFinite(selectedCoords.lat)||!Number.isFinite(selectedCoords.lon))throw new Error("La ubicación principal no tiene coordenadas válidas para consultar el SMN.");
    const liveUrl=PUSH_WORKER_URL+"/?resource=alerts&lat="+encodeURIComponent(selectedCoords.lat)+"&lon="+encodeURIComponent(selectedCoords.lon);
    const response=await fetch(liveUrl,{method:"GET",cache:"no-store",headers:{"Accept":"application/json"}});
    if(!response.ok)throw new Error("El servicio oficial de alertas respondió HTTP "+response.status);
    const contentType=response.headers.get("content-type")||"";
    if(contentType&&!contentType.toLowerCase().includes("json"))throw new Error("El servicio de alertas no devolvió JSON (Content-Type: "+contentType+").");
    const payload=await response.json();
    if(requestId!==smnAlertsRequest)return;
    if(!Array.isArray(payload.cap?.alerts))throw new Error("La respuesta CAP no contiene una lista de avisos válida.");
    const generatedAt=payload.testedAt||payload.cap.generatedAt||"";
    const generatedAtMs=generatedAt?Date.parse(generatedAt):NaN;
    const stale=!Number.isFinite(generatedAtMs)||generatedAtMs>Date.now()+5*60*1000||(Date.now()-generatedAtMs>90*60*1000);
    const cap=payload.cap;
    const alerts=cap.alerts.map(alert=>{
      const expiry=alert.expires?Date.parse(alert.expires):NaN;
      const startValues=[alert.effective,alert.onset].map(value=>value?Date.parse(value):NaN).filter(Number.isFinite);
      const start=startValues.length?Math.max(...startValues):NaN;
      const eligible=String(alert.status||"").toLowerCase()==="actual"&&String(alert.scope||"").toLowerCase()==="public"&&Number.isFinite(expiry)&&expiry>Date.now();
      const state=eligible?(Number.isFinite(start)&&start>Date.now()?"scheduled":"active"):"unconfirmed";
      return {...alert,messageType:alert.msgType,state,lastSeen:generatedAt,dataStale:stale};
    });
    const data={
      alerts,generatedAt,status:cap.coverageComplete?"ok":(cap.dataStatus||"partial"),
      coverage:{
        complete:cap.coverageComplete===true,
        discovered:cap.feedItemsFound||0,
        downloaded:cap.downloadedDocuments||0,
        failed:cap.failedDocuments||0,
      },
    };
    const staleCache=false;
    const classified=alerts.map(alert=>({alert,geo:getSmnGeographicStatus(alert,selectedCoords)}));
    const localAlerts=classified.filter(item=>item.geo==="local").map(item=>item.alert);
    const unverified=classified.filter(item=>item.geo==="unverifiable"&&["active","scheduled","unconfirmed"].includes(getSmnAlertState(item.alert))).map(item=>item.alert);
    const active=localAlerts.filter(a=>["active","scheduled","unconfirmed"].includes(getSmnAlertState(a)));
    const history=localAlerts.filter(a=>["expired","cancelled","not_currently_listed"].includes(getSmnAlertState(a)));
    renderSmnAlerts(activeHost,active,"No se identificaron avisos con geometría oficial que alcance esta ubicación.");
    renderSmnAlerts(historyHost,history,"No hay avisos históricos correspondientes a esta ubicación.");
    if(unverifiedHost)renderSmnAlerts(unverifiedHost,unverified,"No hay avisos activos sin ubicación verificable.","unverifiable");
    const coverage=data.coverage||{};
    const complete=coverage.complete===true&&data.status==="ok";
    const currentAlerts=groupSmnAlerts(localAlerts.filter(a=>getSmnAlertState(a)==="active")).length;
    const scheduledAlerts=groupSmnAlerts(localAlerts.filter(a=>getSmnAlertState(a)==="scheduled")).length;
    const unconfirmedAlerts=groupSmnAlerts(localAlerts.filter(a=>getSmnAlertState(a)==="unconfirmed")).length;
    const discovered=Number(coverage.discovered??data.discoveredDocuments??0);
    const downloaded=Number(coverage.downloaded??data.downloadedDocuments??0);
    const generated=data.generatedAt?formatSmnDate(data.generatedAt):"fecha no informada";
    const locationSummary=" Ubicación evaluada: "+(selectedCoords.name||"seleccionada")+". "+classified.filter(item=>item.geo==="other").length+" avisos de otras regiones no se muestran; "+classified.filter(item=>item.geo==="unverifiable").length+" no tienen geometría suficiente para confirmar si alcanzan esta ubicación.";
    if(complete){
      if(statusTitle)statusTitle.textContent=currentAlerts?"Se encontraron avisos oficiales vigentes":scheduledAlerts?"Se encontraron avisos oficiales programados":unconfirmedAlerts?"Hay avisos cuya vigencia debe confirmarse":"Sin avisos vigentes en la cobertura consultada";
      if(statusDetail)statusDetail.textContent="Se procesaron "+downloaded+" de "+(discovered||downloaded)+" documentos detectados."+locationSummary;
      if(statusPanel)statusPanel.dataset.state="complete";
    }else{
      if(statusTitle)statusTitle.textContent=active.length?"Avisos encontrados · cobertura parcial":"No se pudo confirmar la ausencia de avisos";
      if(statusDetail)statusDetail.textContent="Consulta parcial: "+downloaded+" documentos procesados de "+(discovered||"cantidad no informada")+" detectados. No interpretes una lista vacía como ausencia de riesgo."+locationSummary;
      if(statusPanel)statusPanel.dataset.state="partial";
    }
    if(stale){
      if(statusTitle)statusTitle.textContent="Datos oficiales sin actualización verificable";
      if(statusDetail)statusDetail.textContent+=staleCache
        ?" No se pudo confirmar una actualización con el servidor. Esta copia no permite confirmar que no haya riesgo."
        :" La última actualización supera los 90 minutos o no tiene una fecha válida. No uses esta información para confirmar que no hay riesgo.";
      if(statusPanel)statusPanel.dataset.state="stale";
    }
    if(staleCache&&statusDetail){
      statusDetail.textContent+=" Se está mostrando la última copia guardada en el teléfono.";
    }
    if(updated)updated.textContent="Fuente: Servicio Meteorológico Nacional · CAP. Última actualización del archivo: "+generated+".";
    const activeCount=document.getElementById("smn-active-count");
    const historyCount=document.getElementById("smn-history-count");
    if(activeCount)activeCount.textContent=String(groupSmnAlerts(active).length);
    if(historyCount)historyCount.textContent=String(groupSmnAlerts(history).length);
    const unverifiedCount=document.getElementById("smn-unverified-count");
    if(unverifiedCount)unverifiedCount.textContent=String(groupSmnAlerts(unverified).length);
  }catch(error){
    if(requestId!==smnAlertsRequest)return;
    if(statusTitle)statusTitle.textContent="No se pudieron verificar los avisos del SMN";
    if(statusDetail)statusDetail.textContent=String(error?.message||error)+" Revisá la conexión; esta falla no significa que no haya alertas.";
    if(statusPanel)statusPanel.dataset.state="error";
    renderSmnAlerts(activeHost,[],"No hay datos vigentes verificables disponibles.");
    renderSmnAlerts(historyHost,[],"No se pudo cargar el historial de avisos.");
    if(unverifiedHost)renderSmnAlerts(unverifiedHost,[],"No se pudieron cargar los avisos sin ubicación verificable.");
    if(updated)updated.textContent="No se pudo verificar la última actualización. Fuente prevista: Servicio Meteorológico Nacional · CAP.";
  }finally{
    if(button){button.disabled=false;button.textContent="↻ Actualizar";}
  }
}
document.getElementById("alerts-refresh")?.addEventListener("click",loadOfficialAlerts);
loadOfficialAlerts();

function updateMoonPhase(){
  const moon=document.querySelector(".moon-phase");if(!moon)return;
  const reference=Date.UTC(2000,0,6,18,14),synodic=29.530588853;
  const age=((Date.now()-reference)/86400000%synodic+synodic)%synodic;
  const phase=Math.floor((age/synodic)*8+0.5)%8;
  moon.textContent=["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"][phase];
}
updateMoonPhase();
const requestedPage=new URLSearchParams(location.search).get("page");
if(requestedPage&&pages.includes(requestedPage))showPage(requestedPage);

/* Selector de paisajes de Inicio: utiliza las fotografías aprobadas. */
(()=>{
 const images={sierras:"assets/landscapes/sierras.jpg",ciudad:"assets/landscapes/ciudad.jpg",mar:"assets/landscapes/mar.jpg"};
 const image=document.getElementById("weather-scenery");
 const hero=document.querySelector("#page-home .weather-hero");
 const picker=document.getElementById("home-scenery-picker");
 const toggle=document.getElementById("scenery-toggle");
 if(!image||!hero||!picker||!toggle)return;
 const saved=localStorage.getItem("climagoScenery");
 function choose(name){
  if(!images[name])name="sierras";
  image.src=images[name];hero.dataset.scenery=name;
  localStorage.setItem("climagoScenery",name);
  picker.querySelectorAll("[data-scenery-choice]").forEach(b=>b.classList.toggle("selected",b.dataset.sceneryChoice===name));
 }
 toggle.addEventListener("click",()=>{picker.hidden=!picker.hidden;toggle.setAttribute("aria-expanded",String(!picker.hidden));});
 picker.querySelectorAll("[data-scenery-choice]").forEach(b=>b.addEventListener("click",()=>{choose(b.dataset.sceneryChoice);picker.hidden=true;toggle.setAttribute("aria-expanded","false");}));
 choose(saved||"sierras");
})();
