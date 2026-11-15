/* Zaid & Camila V3: respect existing menu/audio/gallery/form logic; add only
   progressive enhancement that doesn't block rendering or user interaction. */
(()=>{
  'use strict';
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro=document.getElementById('intro');
  const envelope=document.getElementById('openEnvelope');
  const stage=document.querySelector('.cinema-intro__stage');
  if(intro && envelope && stage && !reduce && window.matchMedia('(pointer:fine)').matches){
    let rAF=0;
    stage.addEventListener('pointermove',e=>{
      if(envelope.classList.contains('is-opening'))return;
      if(rAF)cancelAnimationFrame(rAF);
      rAF=requestAnimationFrame(()=>{
        const rect=stage.getBoundingClientRect();
        const x=(e.clientX-rect.left)/rect.width-.5;
        const y=(e.clientY-rect.top)/rect.height-.5;
        stage.style.setProperty('--mx',(x*13).toFixed(2)+'px');
        stage.style.setProperty('--my',(y*8).toFixed(2)+'px');
      });
    },{passive:true});
    stage.addEventListener('pointerleave',()=>{stage.style.removeProperty('--mx');stage.style.removeProperty('--my');});
  }
  if('IntersectionObserver'in window){
    const items=[...document.querySelectorAll('main section[id]')];
    const io=new IntersectionObserver(entries=>{
      for(const e of entries){
        if(e.isIntersecting){e.target.classList.add('chapter-glow');io.unobserve(e.target)}
      }
    },{threshold:.12});
    items.forEach(el=>io.observe(el));
  }
  // Never obscure contact/footer with animations, and maintain photo readability.
  const music=document.getElementById('bgAudio');
  if(music) music.preload='metadata';
})();