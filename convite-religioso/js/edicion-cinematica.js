(()=>{
 'use strict';
 const $=(s,p=document)=>p.querySelector(s);
 const $$=(s,p=document)=>[...p.querySelectorAll(s)];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const intro=$('#intro'),body=document.body,audio=$('#bgAudio');

 // Elementos que recebem animações progressivas
 const targets=[
  ['.opening-word .section-shell','rise'],['.story__photos','left'],['.story__text','right'],
  ['.date-card','rise'],['.event-card','rise'],['.timeline__item','rise'],
  ['.dress-card__copy','left'],['.dress-card__visual','right'],
  ['.guest-guide__cover','left'],['.guest-guide__answers','right'],
  ['.gift-card','rise'],['.gallery-photo','rise'],
  ['.music-card__image','left'],['.music-card__body','right'],
  ['.sealed-note__photo','left'],['.sealed-note__copy','right'],
  ['.guestbook-formcard','left'],['.memory-book','right'],['.rsvp-card','rise']
 ];
 const elements=[];
 for(const [selector,variation] of targets){
   $$(selector).forEach(el=>{el.dataset.cinema=variation;elements.push(el)});
 }
 const finishIntro=()=>{
  if(body.classList.contains('intro-lock'))return;
  if(body.classList.contains('cinema-ready'))return;
  if(!reduced && 'IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(ent=>{
      if(ent.isIntersecting){ent.target.classList.add('cinema-in');io.unobserve(ent.target)}
    }),{rootMargin:'0px 0px -18px 0px',threshold:.04});
    elements.forEach(el=>io.observe(el));
    body.classList.add('cinema-ready');
  } else elements.forEach(el=>el.classList.add('cinema-in'));
 };
 const observer=new MutationObserver(finishIntro);
 observer.observe(body,{attributes:true,attributeFilter:['class']});
 finishIntro();

 // Player de áudio personalizado
 const play=$('#cinemaPlay'), mute=$('#cinemaMute'),seek=$('#cinemaSeek');
 const state=$('#cinemaAudioState'),now=$('#cinemaTimeNow'),total=$('#cinemaTimeTotal');
 const fmt=n=>{
  if(!Number.isFinite(n)||n<0)return '0:00';
  n=Math.floor(n);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;
 };
 if(audio&&play&&mute&&seek){
  const update=()=>{
   const playing=!audio.paused&&!audio.ended;
   body.classList.toggle('is-playing',playing);
   if (state) state.textContent=playing?'TOCANDO · NOSSA MÚSICA':'NOSSA MÚSICA · PRONTA PARA TOCAR';
   const use=$('#cinemaPlayIcon use'); if(use)use.setAttribute('href',playing?'#i-pause':'#i-play');
   play.setAttribute('aria-label',playing?'Pausar música':'Tocar música');
   mute.setAttribute('aria-pressed',String(audio.muted));
   mute.setAttribute('aria-label',audio.muted?'Ativar som':'Silenciar música');
  };
  const updatePosition=()=>{
    const d=audio.duration,c=audio.currentTime;
    if (now) now.textContent=fmt(c);
    if (total) total.textContent=fmt(d);
    if(Number.isFinite(d)&&d>0){
      const v=Math.min(1000,Math.max(0,Math.round(c/d*1000)));
      if(document.activeElement!==seek)seek.value=String(v);
      seek.style.setProperty('--audio-pct', `${(v/10).toFixed(1)}%`);
    }
  };
  play.addEventListener('click',()=>{
    if(audio.paused){
      const p=audio.play();
      if(p?.catch)p.catch(()=>{if (state) state.textContent='TOQUE NO PLAY PARA OUVIR';});
    } else audio.pause();
  });
  mute.addEventListener('click',()=>{audio.muted=!audio.muted;update()});
  seek.addEventListener('input',()=>{
    const d=audio.duration,v=Number(seek.value);
    if(Number.isFinite(d)&&d>0)audio.currentTime=d*(v/1000);
    seek.style.setProperty('--audio-pct',`${(v/10).toFixed(1)}%`);
  });
  ['play','playing','pause','ended','volumechange'].forEach(e=>audio.addEventListener(e,update));
  ['timeupdate','durationchange','loadedmetadata','seeked'].forEach(e=>audio.addEventListener(e,updatePosition));
  update();updatePosition();
 }

 // Clima do destino com dados da Open-Meteo
 const cfg=window.WEDDING_CONFIG||{};
 const weather=cfg.weather||{},bar=$('#venueWeather'), title=$('#venueWeatherTitle'),detail=$('#venueWeatherDetail');
 if(bar&&Number.isFinite(weather.latitude)&&Number.isFinite(weather.longitude)
      && Math.abs(weather.latitude)<=90&&Math.abs(weather.longitude)<=180
      && !(weather.latitude===0&&weather.longitude===0)){
   bar.hidden=false;
   const refresh=$('#venueWeatherRefresh');
   let busy=false;
   async function updateWeather(){
      if(busy)return;busy=true;refresh.disabled=true;
      if (detail) detail.textContent='Atualizando o clima do destino…';
      try{
       const url=`https://api.open-meteo.com/v1/forecast?latitude=${weather.latitude}&longitude=${weather.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&timezone=auto`;
       const result=await fetch(url,{signal:AbortSignal.timeout(9000)});
       if(!result.ok)throw Error('weather unavailable');
       const json=await result.json();
       if(!json?.current||!Number.isFinite(json.current.temperature_2m))throw Error('missing weather');
       const c=json.current,labels=c.weather_code<=1?'Ensolarado':c.weather_code<=3?'Parcialmente nublado':c.weather_code<=48?'Nevoeiro':c.weather_code<=67?'Possibilidade de chuva':c.weather_code<=77?'Neve':c.weather_code<=82?'Pancadas de chuva':'Tempestade';
       if (title) title.textContent=`${Math.round(c.temperature_2m)} °C · ${labels}`;
       if (detail) detail.textContent=`${weather.location||'Local do evento'} · Sensação térmica ${Math.round(c.apparent_temperature)} °C · Umidade ${Math.round(c.relative_humidity_2m)}% · Clima atual em tempo real`;
      }catch(e){
       if (title) title.textContent='Clima indisponível no momento';
       if (detail) detail.textContent='Verifique sua conexão ou tente novamente';
      }
      finally{busy=false;refresh.disabled=false;}
   }
   refresh?.addEventListener('click',updateWeather);
   updateWeather();
 }
})();
