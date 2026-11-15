'use strict';
(() => {
  document.documentElement.classList.add('js-enabled');
  const cfg = window.WEDDING_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const intro = $('#intro');
  const envelope = $('#openEnvelope');
  const button = $('#openIntroButton');
  const rainLayer = $('#flowerRain');
  const body = document.body;
  let introFinished = false;
  let menuWasFocus = null;
  let imageWasFocus = null;
  let toastTimer;

  const toast = (message) => {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3900);
  };
  function flowerShower() {
    if (reduced || !rainLayer || rainLayer.childElementCount) return;
    const count = innerWidth <= 560 ? 11 : 18;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const bloom = document.createElement('i');
      bloom.className = 'flower';
      const pseudo = Math.abs(Math.sin((i+1)*38.12));
      bloom.style.setProperty('--x', (2 + pseudo * 96) + '%');
      bloom.style.setProperty('--s', (10 + Math.abs(Math.sin(i*3.7))*13) + 'px');
      bloom.style.setProperty('--d', (4.5 + Math.abs(Math.sin(i*4.1))*4.3) + 's');
      bloom.style.setProperty('--delay', (Math.abs(Math.sin(i*12.76))*2.1) + 's');
      bloom.style.setProperty('--drift', ((Math.sin(i*1.9))*110) + 'px');
      fragment.append(bloom);
    }
    rainLayer.append(fragment);
    setTimeout(() => rainLayer.replaceChildren(), 11400);
  }
  function dismissIntro(skip = false) {
    if (introFinished || !intro) return;
    introFinished = true;
    if (envelope) envelope.classList.add('is-opening');
    intro.classList.add('is-opening');
    flowerShower();
    if (button) button.disabled = true;
    const delay = skip || reduced ? 30 : 2090;
    setTimeout(() => {
      intro.classList.add('is-leaving');
      intro.setAttribute('aria-hidden', 'true');
      intro.setAttribute('aria-modal', 'false');
      intro.inert = true;
      body.classList.remove('intro-lock');
      setTimeout(() => { intro.hidden = true; if (rainLayer) rainLayer.replaceChildren(); }, reduced ? 40 : 850);
      const mainHero = $('#inicio');
      if (mainHero) {
        mainHero.setAttribute('tabindex', '-1');
        mainHero.focus({preventScroll:true});
      }
    }, delay);
  }
  // The MP3 starts within the actual click gesture, which mobile browsers allow.
  envelope?.addEventListener('click', () => { startBackgroundMusic(); dismissIntro(); });
  button?.addEventListener('click', () => { startBackgroundMusic(); dismissIntro(); });
  $('#openIntroHint')?.addEventListener('click', () => { startBackgroundMusic(); dismissIntro(); });
  $('.cinema-intro__stage')?.addEventListener('click', () => { startBackgroundMusic(); dismissIntro(); });
  $('#skipIntro')?.addEventListener('click', () => { startBackgroundMusic(); dismissIntro(true); });
  if (new URLSearchParams(location.search).has('preview') || location.hash) dismissIntro(true);

  // Sliding menu: closes when navigating, tapping backdrop or using Escape.
  const menu = $('#mobileMenu');
  const overlay = $('#menuOverlay');
  const opener = $('#menuOpen');
  const closeMenu = (returnFocus = false) => {
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;
    if (overlay) overlay.hidden = true;
    if (opener) opener.setAttribute('aria-expanded','false');
    if (returnFocus && (menuWasFocus || opener)) (menuWasFocus || opener).focus();
  };
  const openMenu = () => {
    if (!menu) return;
    menuWasFocus = document.activeElement;
    menu.inert = false;
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.hidden = false;
    if (opener) opener.setAttribute('aria-expanded','true');
    const closeBtn = $('#menuClose');
    if (closeBtn) closeBtn.focus();
  };
  opener?.addEventListener('click', () => menu?.classList.contains('open') ? closeMenu() : openMenu());
  $('#menuClose')?.addEventListener('click', () => closeMenu(true));
  overlay?.addEventListener('click', () => closeMenu());
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const lb = $('#lightbox');
      if (lb && !lb.hidden) closeLightbox();
      else if (menu && menu.classList.contains('open')) closeMenu(true);
    }
  });

  // Progressive reveal — never hide sections if IntersectionObserver isn't available.
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
    }), {threshold: .075, rootMargin:'0px 0px -18px 0px'});
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('visible'));

  // Browser friendly parallax with clipped movement; no background-attachment:fixed on iOS.
  if (!reduced) {
    const hero = $('.hero__photo img');
    const photo = $('.photo-reveal__scene>img');
    const section = $('.photo-reveal');
    let busy = false;
    const updateParallax = () => {
      busy = false;
      if (innerWidth <= 720) { if (hero) hero.style.setProperty('--hero-shift','0px'); }
      else if (hero) hero.style.setProperty('--hero-shift', Math.max(-40,Math.min(30,scrollY*.08)) + 'px');
      if (photo && section) {
        const rect = section.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 0) {
          const delta = (innerHeight/2 - (rect.top + rect.height/2))/innerHeight;
          photo.style.setProperty('--photo-shift', Math.max(-45,Math.min(45,delta*75)) + 'px');
        }
      }
    };
    const onScroll = () => { if (!busy) { busy = true; requestAnimationFrame(updateParallax); } };
    addEventListener('scroll',onScroll,{passive:true});
    addEventListener('resize',onScroll,{passive:true});
    updateParallax();
  }

  // Countdown: source dates are explicitly offset-aware to avoid mobile timezone drift.
  const start = new Date(cfg.startISO || '2027-03-15T17:30:00-06:00').getTime();
  const pad = (n) => String(n).padStart(2,'0');
  const updateCountdown = () => {
    const ms = Math.max(0,start-Date.now());
    const d = Math.floor(ms/86400000);
    const h = Math.floor(ms%86400000/3600000);
    const m = Math.floor(ms%3600000/60000);
    const s = Math.floor(ms%60000/1000);
    const elD = $('#days'), elH = $('#hours'), elM = $('#minutes'), elS = $('#seconds'), elEnd = $('#countdownEnded');
    if (elD) elD.textContent = d;
    if (elH) elH.textContent = pad(h);
    if (elM) elM.textContent = pad(m);
    if (elS) elS.textContent = pad(s);
    if (elEnd) elEnd.hidden = ms !== 0;
  };
  updateCountdown();
  setInterval(updateCountdown,1000);

  const googleCalBtn = $('#googleCalendar');
  if (googleCalBtn) {
    const calendar = new URL('https://calendar.google.com/calendar/render');
    calendar.searchParams.set('action','TEMPLATE');
    calendar.searchParams.set('text','Casamento de Zaid e Camila');
    calendar.searchParams.set('dates','20270315T233000Z/20270316T070000Z');
    calendar.searchParams.set('details','Cerimônia às 17h30. Recepção das 20h00 até 01h00. Venha celebrar nosso amor e embarcar nesta viagem conosco!');
    calendar.searchParams.set('location','Hacienda Santa Aurelia (local da celebração)');
    googleCalBtn.href = calendar.href;
  }

  // Gifts: no fake Amazon list link; configurable destination when user supplies a real list.
  const wl = $('#wishlistLink');
  const wishlist = String(cfg.wishlistURL || '').trim();
  if (wl) {
    if (/^https:\/\/www\.amazon\.(com|com\.br|com\.mx|es)(\/|$)/i.test(wishlist) || /^https:\/\//i.test(wishlist)) {
      wl.href = wishlist;
      const note = $('#wishlistNote');
      if (note) note.hidden = true;
    } else {
      wl.textContent = 'Ver sugestões de presentes';
      wl.href = 'https://www.amazon.com.br/hz/wishlist/intro';
      const note = $('#wishlistNote');
      if (note) note.hidden = false;
    }
  }

  // WhatsApp RSVP and commercial inquiry share same number, with different messages.
  const phone = String(cfg.contactWhatsApp || '5511999999999').replace(/\D/g,'');
  const rsvpBtn = $('#confirmWhatsapp');
  if (rsvpBtn) {
    rsvpBtn.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Olá! Confirmo com muita alegria minha presença no casamento de Zaid e Camila.');
  }
  const cazamiBtn = $('#cazamiWhatsapp');
  if (cazamiBtn) {
    cazamiBtn.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Olá! Gostaria de saber mais sobre convites digitais.');
  }

  // Lightbox with manual navigation, focus restoration and keyboard support.
  const photos = cfg.gallery || [];
  const dialog = $('#lightbox');
  const lightboxImage = $('#lightboxImage');
  let imageIndex = 0;
  function renderLightbox() {
    const item = photos[imageIndex];
    if (!item || !lightboxImage) return;
    lightboxImage.src = item.src;
    lightboxImage.alt = item.alt || '';
    const cap = $('#lightboxCaption');
    if (cap) cap.textContent = item.title || '';
  }
  function openLightbox(index) {
    if (!photos.length || !dialog) return;
    imageWasFocus = document.activeElement;
    imageIndex = index;
    renderLightbox();
    dialog.hidden = false;
    body.classList.add('has-modal');
    const closeBtn = $('#lightboxClose');
    if (closeBtn) closeBtn.focus();
  }
  function closeLightbox() {
    if (!dialog) return;
    dialog.hidden = true;
    body.classList.remove('has-modal');
    if (imageWasFocus) imageWasFocus.focus();
  }
  const advance = (delta) => { imageIndex = (imageIndex + delta + photos.length) % photos.length; renderLightbox(); };
  $$('.gallery-photo').forEach(b => b.addEventListener('click',() => openLightbox(Number(b.dataset.photo))));
  $('#lightboxClose')?.addEventListener('click',closeLightbox);
  $('#lightboxPrev')?.addEventListener('click',() => advance(-1));
  $('#lightboxNext')?.addEventListener('click',() => advance(1));
  dialog?.addEventListener('click', e => { if (e.target===dialog) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (dialog && !dialog.hidden) {
      if(e.key==='ArrowRight') advance(1);
      if(e.key==='ArrowLeft') advance(-1);
    }
  });

  // Background music uses the included local MP3, independently from Spotify.
  const audio = $('#bgAudio'), toggle = $('#musicToggle'), info = $('#musicInfo');
  if (audio) audio.preload = 'metadata';

  function updateMusicState() {
    if (!audio || !toggle) return;
    const playing = !audio.paused && !audio.ended;
    toggle.classList.toggle('is-on', playing);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
    toggle.title = playing ? 'Pausar música' : 'Tocar música';
    if (info) {
      info.textContent = playing
        ? 'Nossa música está tocando. Você pode pausá-la no ícone musical acima.'
        : 'A música começa quando você abre o envelope. Você também pode iniciá-la ou pausá-la no ícone musical acima.';
    }
  }

  function startBackgroundMusic() {
    if (!audio) return;
    try {
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        result.then(updateMusicState).catch(error => {
          updateMusicState();
          if (error && error.name === 'NotAllowedError') {
            toast('Toque no ícone de nota musical para ativar a música.');
          } else {
            toast('Não foi possível tocar a música. Verifique assets/cancion.mp3.');
          }
        });
      } else updateMusicState();
    } catch (error) {
      updateMusicState();
      toast('Não foi possível tocar a música. Verifique assets/cancion.mp3.');
    }
  }
  audio?.addEventListener('playing', updateMusicState);
  audio?.addEventListener('pause', updateMusicState);
  audio?.addEventListener('ended', updateMusicState);
  audio?.addEventListener('error', () => {
    updateMusicState();
    if (introFinished) toast('Não foi possível carregar a música. Verifique assets/cancion.mp3.');
  });
  toggle?.addEventListener('click', () => {
    if (!audio) return;
    if (audio.paused) startBackgroundMusic();
    else audio.pause();
  });
  updateMusicState();

  // Book: local-only guestbook, user-provided text safely escaped.
  const storageKey = cfg.guestbookLocalStorageKey || 'zaid-camila-vintage-guestbook-pt';
  const form=$('#signForm'),nameInput=$('#signName'),messageInput=$('#signMessage');
  let bookIndex=0;
  let bookRows=[];
  let volatileRows=null;
  const defaults = [{name:'Com carinho',message:'Que o amor, a cumplicidade e a alegria acompanhem vocês hoje e em todos os dias desta linda viagem da vida a dois. Parabéns por este começo inesquecível!',date:'2027-03-15'}];
  function safeStr(s,max){return String(s??'').replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,max)}
  function readRows(){
    if (volatileRows) return volatileRows.map(r => ({...r}));
    try {
      const rows=JSON.parse(localStorage.getItem(storageKey)||'null');
      if (Array.isArray(rows)) return rows.slice(0,150).map(r=>({name:safeStr(r.name,70),message:safeStr(r.message,500),date:safeStr(r.date,40)}));
    } catch {}
    return defaults.map(r=>({...r}));
  }
  function writeRows(rows){
    volatileRows=rows.map(r=>({...r}));
    try {localStorage.setItem(storageKey,JSON.stringify(rows));return 'persistent'}
    catch {return 'session'}
  }
  function renderBook(){
    bookRows=readRows();
    bookIndex=Math.max(0,Math.min(bookIndex,bookRows.length-1));
    const entry=bookRows[bookIndex]||defaults[0];
    const person = $('#bookPerson');
    const msg = $('#bookMessage');
    const dt = $('#bookDate');
    const counter = $('#bookCounter');
    const sigCount = $('#signatureCount');
    const btnPrev = $('#bookPrev');
    const btnNext = $('#bookNext');
    if (person) person.textContent=entry.name;
    if (msg) msg.textContent=entry.message;
    if (dt) dt.textContent=entry.date||'';
    if (counter) counter.textContent=pad(bookIndex+1)+' / '+pad(bookRows.length);
    if (sigCount) sigCount.textContent=bookRows.length+' '+(bookRows.length===1?'mensagem guardada':'mensagens guardadas');
    if (btnPrev) btnPrev.disabled=bookRows.length<2;
    if (btnNext) btnNext.disabled=bookRows.length<2;
  }
  renderBook();
  $('#openBook')?.addEventListener('click',()=>{$('#openBook').hidden=true;$('#bookPage').hidden=false;renderBook();});
  $('#closeBook')?.addEventListener('click',()=>{$('#bookPage').hidden=true;$('#openBook').hidden=false;});
  $('#bookPrev')?.addEventListener('click',()=>{bookIndex=(bookIndex-1+bookRows.length)%bookRows.length;renderBook()});
  $('#bookNext')?.addEventListener('click',()=>{bookIndex=(bookIndex+1)%bookRows.length;renderBook()});
  messageInput?.addEventListener('input',()=>$('#characterCount').textContent=messageInput.value.length+' / 500');
  form?.addEventListener('submit',e=>{
    e.preventDefault();
    const name=safeStr(nameInput?.value,70);
    const message=safeStr(messageInput?.value,500);
    const signStatus = $('#signStatus');
    if (name.length<2 || message.length<5) {
      if (signStatus) signStatus.textContent='Por favor, digite ao menos 2 letras para o seu nome e 5 para o recado.';
      return;
    }
    const rows=readRows();
    rows.unshift({name,message,date:new Intl.DateTimeFormat('pt-BR',{dateStyle:'medium'}).format(new Date())});
    const saveMode=writeRows(rows.slice(0,150));
    bookIndex=0;
    renderBook();
    const bookPage = $('#bookPage'), openBk = $('#openBook');
    if (bookPage) bookPage.hidden=false;
    if (openBk) openBk.hidden=true;
    form.reset();
    const countEl = $('#characterCount');
    if (countEl) countEl.textContent='0 / 500';
    if (signStatus) signStatus.textContent=saveMode==='persistent' ? 'Sua mensagem foi guardada com carinho neste dispositivo.' : 'Sua mensagem foi guardada temporariamente nesta sessão.';
    toast('Sua mensagem apareceu no livro de memórias!');
  });
  $('#printBook')?.addEventListener('click',()=>{
    const holder=$('#printArea');
    if (!holder) return;
    holder.replaceChildren();
    const title=document.createElement('h1');title.textContent='Zaid & Camila';
    const subtitle=document.createElement('h2');subtitle.textContent='Livro de Assinaturas & Diário de Bordo · 15 de março de 2027';
    holder.append(title,subtitle);
    for (const row of readRows()) {
      const entry=document.createElement('section');entry.className='print-entry';
      const h=document.createElement('h3');h.textContent=row.name;
      const p=document.createElement('p');p.textContent=row.message;
      const small=document.createElement('small');small.textContent=row.date;
      entry.append(h,p,small);holder.append(entry);
    }
    window.print();
  });
})();
