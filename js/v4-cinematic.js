/* Zaid & Camila V4 — Melhorias progressivas e clima em tempo real com suporte offline */
(()=>{
 'use strict';
 const $=(s,p=document)=>p.querySelector(s);
 const $$=(s,p=document)=>[...p.querySelectorAll(s)];
 const cfg=window.WEDDING_CONFIG||{};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const $id=id=>document.getElementById(id);
 const put=(id,text)=>{const el=$id(id);if(el)el.textContent=String(text)};

 // Efeitos visuais dinâmicos elegantes
 const candidates=$$('.postcard-section .flip-postcard,.event-section .event-card,.gifts-section .gift-card,.timeline__copy,.gallery-section .gallery-photo,.music-section .cinema-audio-player,.sealed-note__copy,.guestbook-section .guestbook-formcard,.rsvp-section .rsvp-card,.weather-v4 .v4-elevate');
 const motion=candidates.filter(el=>!el.classList.contains('reveal') && !el.hasAttribute('data-cinema'));
 motion.forEach(el=>el.classList.add('v4-elevate'));
 if(!reduced && 'IntersectionObserver' in window){
   const io=new IntersectionObserver(entries=>{
     for(const e of entries) if(e.isIntersecting){e.target.classList.add('v4-inview');io.unobserve(e.target)}
   },{threshold:.07,rootMargin:'0px 0px -10px 0px'});
   const begin=()=>{
     if(document.body.classList.contains('intro-lock'))return;
     if(!document.body.classList.contains('v4-motion-ready')){
       document.body.classList.add('v4-motion-ready');
       motion.forEach(el=>io.observe(el));
     }
   };
   const watch=new MutationObserver(begin);
   watch.observe(document.body,{attributes:true,attributeFilter:['class']});
   begin();
 }else motion.forEach(el=>el.classList.add('v4-inview'));

 // Clima do destino: dados configurados em js/config.js
 const weather=cfg.weather||{};
 const lat=Number(weather.latitude),lon=Number(weather.longitude);
 const configured=Number.isFinite(weather.latitude)&&Number.isFinite(weather.longitude)&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180&&!(lat===0&&lon===0);
 const locName=weather.location||'Local a confirmar';
 const cacheKey=configured?`zc-weather-v4-${lat.toFixed(4)}-${lon.toFixed(4)}`:'zc-weather-v4-none';
 put('v4-weather-location',locName);
 const badge=$id('v4-weather-badge'),refresh=$id('v4-weather-refresh');
 function setBadge(label,kind){if(!badge)return;badge.textContent=label;badge.classList.toggle('is-live',kind==='live');badge.classList.toggle('is-cached',kind==='cached')}
 const codeToLabel=(code)=>{
   if(code===0)return ['Ensolarado','i-weather-sun'];
   if(code<=2)return ['Parcialmente nublado','i-weather-partly'];
   if(code===3)return ['Nublado','i-weather-cloud'];
   if(code<=48)return ['Com nevoeiro','i-weather-mist'];
   if(code<=67)return ['Probabilidade de chuva','i-weather-rain'];
   if(code<=77)return ['Possível neve','i-weather-cloud'];
   if(code<=82)return ['Pancadas de chuva','i-weather-rain'];
   return ['Tempestade','i-weather-storm'];
 };
 const dateStr=String(cfg.startISO||'').slice(0,10);
 function renderEvent(daily){
   if(!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)){put('v4-weather-event','Data do evento a confirmar.');return}
   const idx=Array.isArray(daily?.time)?daily.time.indexOf(dateStr):-1;
   if(idx>=0 && daily.weather_code?.length>idx){
     const [label]=codeToLabel(Number(daily.weather_code[idx]));
     const hi=Number(daily.temperature_2m_max?.[idx]),lo=Number(daily.temperature_2m_min?.[idx]);
     put('v4-weather-event',`${label} · Máx. ${Number.isFinite(hi)?Math.round(hi)+' °C':'a confirmar'} · Mín. ${Number.isFinite(lo)?Math.round(lo)+' °C':'a confirmar'}. Previsão sujeita a alterações.`);
   }else put('v4-weather-event','A previsão exata do dia do casamento estará disponível quando faltarem 16 dias ou menos. Enquanto isso, exibimos as condições atuais do destino.');
 }
 function renderWeather(json,mode,storedAt){
   const c=json?.current;
   if(!c || !Number.isFinite(c.temperature_2m))throw Error('Dados incompletos');
   const [label,icon]=codeToLabel(Number(c.weather_code));
   const use=$id('v4-weather-icon'); if(use)use.setAttribute('href','#'+icon);
   const temp=$id('v4-weather-temp');if(temp)temp.innerHTML=`${Math.round(c.temperature_2m)}<small>°C</small>`;
   put('v4-weather-desc',label);
   put('v4-weather-feels',Number.isFinite(c.apparent_temperature)?`${Math.round(c.apparent_temperature)} °C`:'-- °C');
   put('v4-weather-humidity',Number.isFinite(c.relative_humidity_2m)?`${Math.round(c.relative_humidity_2m)} %`:'-- %');
   put('v4-weather-wind',Number.isFinite(c.wind_speed_10m)?`${Math.round(c.wind_speed_10m)} km/h`:'-- km/h');
   renderEvent(json?.daily);
   const when=new Date(storedAt||Date.now());
   const stamp=Number.isFinite(when.getTime())?when.toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'horário indisponível';
   if(mode==='cached'){
     setBadge('SALVO','cached');
     put('v4-weather-status',`Última consulta salva: ${stamp}. Dados em cache.`);
   }else{
     setBadge(weather.isDemo?'AO VIVO · DEMO':'AO VIVO','live');
     put('v4-weather-status',`${weather.isDemo?'Torreón como referência. ':''}Atualizado: ${stamp}.`);
   }
 }
 function getCache(){try{const s=localStorage.getItem(cacheKey);return s?JSON.parse(s):null}catch{return null}}
 function saveCache(json){try{localStorage.setItem(cacheKey,JSON.stringify({json,storedAt:Date.now()}))}catch{}}
 let busy=false;
 async function updateWeather(){
   if(!configured){
     setBadge('A CONFIGURAR');put('v4-weather-desc','Local a confirmar');
     put('v4-weather-status','Adicione as coordenadas do local em js/config.js para ativar o clima em tempo real.');
     if(refresh) refresh.disabled=true;return;
   }
   if(busy)return;busy=true;if(refresh) refresh.disabled=true;
   const saved=getCache();
   if(saved?.json)try{renderWeather(saved.json,'cached',saved.storedAt)}catch{}
   else {setBadge('CONSULTANDO');put('v4-weather-status','Consultando as condições do clima atual…')}
   try{
     const params=new URLSearchParams({latitude:String(lat),longitude:String(lon),current:'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',daily:'weather_code,temperature_2m_max,temperature_2m_min',forecast_days:'16',timezone:'auto'});
     const controller=new AbortController();
     const timeout=setTimeout(()=>controller.abort(),10000);
     let response;
     try{response=await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`,{signal:controller.signal,cache:'no-store'})}finally{clearTimeout(timeout)}
     if(!response.ok)throw Error('O serviço não respondeu');
     const json=await response.json();
     renderWeather(json,'live',Date.now());saveCache(json);
   }catch(e){
     if(saved?.json){renderWeather(saved.json,'cached',saved.storedAt)}
     else{setBadge('SEM CONEXÃO');put('v4-weather-desc','Dados indisponíveis');put('v4-weather-status','O clima precisa de internet na primeira consulta. Você pode tentar novamente.');renderEvent(null)}
   }finally{busy=false;if(refresh) refresh.disabled=false}
 }
 refresh?.addEventListener('click',updateWeather);
 updateWeather();
 window.addEventListener('online',()=>{if(!busy)updateWeather()},{passive:true});
 window.addEventListener('offline',()=>{const saved=getCache();if(saved?.json)try{renderWeather(saved.json,'cached',saved.storedAt)}catch{}},{passive:true});

 // PWA Offline app shell
 const offline=$id('v4-offline-state');
 if('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost' || location.hostname==='127.0.0.1')){
   window.addEventListener('load',()=>{
     navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
       return navigator.serviceWorker.ready.then(()=>{
         if(offline)offline.textContent='Convite preparado para abrir mesmo sem internet. O clima e links externos necessitam de conexão; caso offline, será exibida a última previsão salva.';
       });
     }).catch(()=>{if(offline)offline.textContent='Não foi possível salvar para modo offline. Abra o convite via HTTPS ou localhost e tente novamente.'});
   },{once:true});
 }else if(offline){offline.textContent='Para abrir este convite sem internet, acesse uma vez com conexão em um endereço seguro (HTTPS).'}
})();
