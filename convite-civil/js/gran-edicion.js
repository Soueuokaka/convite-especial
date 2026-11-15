/* ZAID & CAMILA — Experiência vintage interativa e cinematográfica. */
'use strict';
(() => {
  const $ = (query) => document.querySelector(query);
  const $$ = (query) => Array.from(document.querySelectorAll(query));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toast = (message) => {
    const element = $('#toast');
    if (!element) return;
    element.textContent = message;
    element.classList.add('show');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => element.classList.remove('show'), 3300);
  };
  /* Cartões postais vintage reversíveis: toque, clique e teclado */
  $$('.flip-postcard').forEach((card) => {
    card.addEventListener('click', () => {
      card.setAttribute('aria-pressed', String(card.getAttribute('aria-pressed') !== 'true'));
    });
  });

  /* Carta selada a cera: abrir e fechar */
  const sealButton = $('#revealSecret');
  const secretMessage = $('#secretMessage');
  const secretLetter = $('#secretLetter');
  if (sealButton && secretMessage && secretLetter) {
    sealButton.addEventListener('click', () => {
      const opening = secretMessage.hidden;
      secretMessage.hidden = !opening;
      secretLetter.classList.toggle('is-open', opening);
      sealButton.setAttribute('aria-expanded', String(opening));
      sealButton.innerHTML = opening
        ? 'VOLTAR A FECHAR <svg class="ico" aria-hidden="true"><use href="#i-envelope"/></svg>'
        : 'ROMPER O LACRE <svg class="ico" aria-hidden="true"><use href="#i-heart"/></svg>';
      if (opening) toast('Uma carta escrita com muito amor e carinho.');
    });
  }

  /* Filme em três atos: fotos sincronizadas ao rolar a página */
  const cinemaPhoto = $('#cinemaPhoto');
  const chapters = $$('.cinema-chapter');
  if (cinemaPhoto && chapters.length) {
    const preload = (src) => { const img = new Image(); img.src = src; };
    chapters.forEach(ch => preload(ch.dataset.cinemaPhoto));
    let currentImage = cinemaPhoto.getAttribute('src');
    let imageChangeToken = 0;
    const activateChapter = (chapter) => {
      chapters.forEach(ch => ch.classList.toggle('is-active', ch === chapter));
      const src = chapter.dataset.cinemaPhoto;
      if (!src || src === currentImage) return;
      currentImage = src;
      const token = ++imageChangeToken;
      if (prefersReduced) { cinemaPhoto.src = src; return; }
      cinemaPhoto.classList.add('is-changing');
      window.setTimeout(() => {
        if (token !== imageChangeToken) return;
        cinemaPhoto.src = src;
        cinemaPhoto.classList.remove('is-changing');
      }, 260);
    };
    let frameRequested = false;
    const updateChapters = () => {
      frameRequested = false;
      const vh = window.innerHeight;
      const center = vh * .52;
      const visible = chapters.map(ch => {
        const rect = ch.getBoundingClientRect();
        return {ch, distance: Math.abs((rect.top + rect.bottom) / 2 - center)};
      }).sort((a,b) => a.distance - b.distance);
      if (visible[0]) activateChapter(visible[0].ch);
    };
    const onScroll = () => {
      if (!frameRequested) {
        frameRequested = true;
        window.requestAnimationFrame(updateChapters);
      }
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll, {passive:true});
    updateChapters();
  }

  /* Linha do tempo de momentos e itinerário */
  const timelineItems = $$('.timeline__item');
  if ('IntersectionObserver' in window && timelineItems.length) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => entry.target.classList.toggle('is-active', entry.isIntersecting));
    }, {rootMargin:'-15% 0px -35% 0px', threshold:.1});
    timelineItems.forEach(el => timelineObserver.observe(el));
  }

  /* Barra de progresso de leitura e botão para voltar ao topo */
  const progress = $('#readingProgress');
  const backButton = $('#backToTop');
  const bar = $('#topbar');
  if (backButton) backButton.addEventListener('click', () => {
    window.scrollTo({top:0,behavior:prefersReduced?'instant':'smooth'});
  });
  let scrollFrame = false;
  const updateScrollUI = () => {
    scrollFrame = false;
    const top = Math.max(0, window.scrollY);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) progress.style.width = Math.min(100, top * 100 / maxScroll).toFixed(2) + '%';
    if (backButton) backButton.classList.toggle('is-visible', top > 800);
    if (bar) bar.classList.toggle('is-scrolled', top > 42);
  };
  const onScrollUI = () => {
    if (!scrollFrame) { scrollFrame = true; window.requestAnimationFrame(updateScrollUI); }
  };
  window.addEventListener('scroll',onScrollUI,{passive:true});
  window.addEventListener('resize',onScrollUI,{passive:true});
  updateScrollUI();

  /* Observador de seções ativas no menu */
  if ('IntersectionObserver' in window) {
    const links = $$('a[href^="#"]');
    const known = links.map(a => a.getAttribute('href')?.slice(1)).filter(Boolean);
    const sections = [...new Set(known)].map(id => document.getElementById(id)).filter(Boolean);
    const activeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach(a => {
          if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current','location');
          else a.removeAttribute('aria-current');
        });
      });
    }, {rootMargin:'-30% 0px -52% 0px', threshold:0});
    sections.forEach(section => activeObserver.observe(section));
  }

  /* Gesto de arrastar (swipe) no lightbox para dispositivos móveis */
  const lightbox = $('#lightbox');
  if (lightbox) {
    let touchStart = null;
    lightbox.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStart = {x:e.touches[0].clientX, y:e.touches[0].clientY};
    }, {passive:true});
    lightbox.addEventListener('touchend', (e) => {
      if (!touchStart || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStart.x;
      const dy = e.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        const next = dx < 0 ? $('#lightboxNext') : $('#lightboxPrev');
        next?.click();
      }
    }, {passive:true});
  }

  /* Accordion sanfona para o Guia do Convidado */
  const FAQs = $$('.vintage-accordion');
  FAQs.forEach(current => current.addEventListener('toggle', () => {
    if (!current.open) return;
    FAQs.forEach(other => { if(other !== current) other.open = false; });
  }));
})();
