/* ==========================================================================
   LÓGICA INTERATIVA — CONVITE DE CASAMENTO SHARON & CARLOS (VERDE OLIVA)
   Etapa 1: Casamento Civil (08/05/2027 às 18h · Domani By Premium · São Paulo - SP)
   Etapa 2: Casamento Religioso (15/05/2027 às 15h · Fiorellino · Cocal do Sul / Criciúma - SC)
   ========================================================================== */

(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
  }

  const CONFIG = {
    icaseiSiteLink: 'https://sites.icasei.com.br/carlosesharon/home',
    venueMapLink: 'https://maps.app.goo.gl/YsCYagLwqC5yXhAN8',
    whatsappNumber: '5511969163710',
    audioVolume: 0.25,
    events: {
      civil: {
        dateNumeric: '08.05.2027',
        cityLabel: 'SÃO PAULO',
        ceremonyLabel: 'CIVIL',
        venueLabel: 'DOMANI BY PREMIUM · SÃO PAULO - SP · 18H00',
        isoStart: '2027-05-08T18:00:00-03:00',
        calDates: '20270508T210000Z/20270509T030000Z',
        calTitle: 'Casamento Civil de Sharon & Carlos (São Paulo)',
        calLocation: 'Domani By Premium - Rua José Otaviano Soares, 54 - Brooklin, São Paulo - SP, 04570-120',
        calDetails: 'Comemoração do Casamento Civil de Sharon & Carlos no Domani By Premium (18h Recepção e Cerimônia, 20h Finger Food, 22h Festa, 00h Encerramento). Traje: Esporte Fino.'
      },
      religioso: {
        dateNumeric: '15.05.2027',
        cityLabel: 'CRICIÚMA',
        ceremonyLabel: 'RELIGIOSO',
        venueLabel: 'FIORELLINO CASA DE EVENTOS · COCAL DO SUL - SC',
        isoStart: '2027-05-15T15:00:00-03:00',
        calDates: '20270515T180000Z/20270516T030000Z',
        calTitle: 'Casamento Religioso de Sharon & Carlos',
        calLocation: 'Fiorellino Casa de Eventos - Cocal do Sul, SC',
        calDetails: 'Celebração do Casamento Religioso de Sharon & Carlos na Fiorellino Casa de Eventos (Cocal do Sul / Criciúma - SC).'
      }
    }
  };

  let guestPhotoDataUrl = localStorage.getItem('passaporte_guest_photo_v2') || null;

  // 1. Inicializar Link do Logo iCasei (https://sites.icasei.com.br/carlosesharon/home)
  function initQrCode() {
    const qrLink = document.getElementById('interactiveQrCodeLink');
    if (qrLink && CONFIG.icaseiSiteLink) {
      qrLink.href = CONFIG.icaseiSiteLink;
    }
  }

  // 2. Capa Principal do Passaporte com Efeito de Brilho Dourado + Música Original
  function initPassportGate() {
    const gate = document.getElementById('passportGate');
    const book = document.getElementById('passportBook');
    const openBtn = document.getElementById('openPassportBtn');

    function openGate() {
      if (!gate || gate.classList.contains('is-open') || gate.classList.contains('is-opening')) return;
      gate.classList.add('is-opening');
      tryPlayAudio();

      setTimeout(() => {
        gate.classList.remove('is-opening');
        gate.classList.add('is-open');
        document.body.classList.remove('locked');
      }, 780);
    }

    if (book) book.addEventListener('click', openGate);
    if (openBtn) {
      openBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openGate();
      });
    }
  }

  // 3. Controle de Áudio MP3 Original (Turning Page / Wedding Music)
  let ytPlayerInstance = null;

  function updateAudioButtonUI(isPlaying) {
    const btn = document.getElementById('audioToggleBtn');
    const iconSvg = document.getElementById('audioBtnIcon');
    if (btn) btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    if (iconSvg) {
      iconSvg.innerHTML = isPlaying
        ? '<use href="#icon-pause"/>'
        : '<use href="#icon-music"/>';
    }
  }

  function pauseBgMusic() {
    const audio = document.getElementById('bgMusic');
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
    }
    updateAudioButtonUI(false);
  }

  function tryPlayAudio() {
    const audio = document.getElementById('bgMusic');
    if (!audio) return;
    audio.volume = CONFIG.audioVolume;
    audio.play().then(() => {
      updateAudioButtonUI(true);
    }).catch(() => {});
  }

  function initAudioToggle() {
    const audio = document.getElementById('bgMusic');
    const btn = document.getElementById('audioToggleBtn');
    if (!audio || !btn) return;

    audio.volume = CONFIG.audioVolume;

    btn.addEventListener('click', () => {
      if (audio.paused) {
        if (ytPlayerInstance && typeof ytPlayerInstance.pauseVideo === 'function') {
          try { ytPlayerInstance.pauseVideo(); } catch (e) {}
        }
        audio.volume = CONFIG.audioVolume;
        audio.play().then(() => {
          updateAudioButtonUI(true);
        }).catch(() => {});
      } else {
        audio.pause();
        updateAudioButtonUI(false);
      }
    });
  }

  // 4. Globos 3D Girando na Horizontal (Topo e Contracapa)
  function bindDraggableGlobe(globeId, mapLayerId) {
    const globe = document.getElementById(globeId);
    const mapLayer = document.getElementById(mapLayerId);
    if (!globe || !mapLayer) return;

    let isDragging = false;
    let startX = 0;
    let offsetX = 0;

    globe.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX;
      mapLayer.style.animation = 'none';
      globe.setPointerCapture(e.pointerId);
    });

    globe.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      offsetX = (offsetX + dx) % 344;
      mapLayer.style.backgroundPositionX = `${offsetX}px`;
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      mapLayer.style.animation = 'globeHorizontalSpin 22s linear infinite';
    }

    globe.addEventListener('pointerup', endDrag);
    globe.addEventListener('pointercancel', endDrag);
  }

  // 5. Vídeo do YouTube (Pedido de Noivado: https://youtu.be/LMoDlVPL4qU)
  // Pausa a música automaticamente ao dar play no vídeo, e retoma a música ao pausar ou terminar o vídeo.
  function handleYoutubeStateChange(stateCode) {
    if (stateCode === 1 || stateCode === 3) {
      pauseBgMusic();
    } else if (stateCode === 2 || stateCode === 0) {
      tryPlayAudio();
    }
  }

  function initYoutubeStory() {
    const iframe = document.getElementById('youtubeStoryIframe');
    if (!iframe) return;

    localStorage.removeItem('cs_wedding_youtube_id');
    const isHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const originParam = isHttpOrigin ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    const officialEmbedUrl = `https://www.youtube.com/embed/TTgjXncCJoY?enablejsapi=1&rel=0${originParam}`;
    if (!iframe.src || !iframe.src.includes('TTgjXncCJoY') || (isHttpOrigin && !iframe.src.includes('origin='))) {
      iframe.src = officialEmbedUrl;
    }

    function subscribeIframeEvents() {
      if (!iframe.contentWindow) return;
      try {
        iframe.contentWindow.postMessage(JSON.stringify({
          event: 'listening',
          id: 'youtubeStoryIframe',
          channel: 'widget'
        }), '*');
        iframe.contentWindow.postMessage(JSON.stringify({
          event: 'command',
          func: 'addEventListener',
          args: ['onStateChange'],
          id: 'youtubeStoryIframe',
          channel: 'widget'
        }), '*');
      } catch (e) {}
    }

    iframe.addEventListener('load', subscribeIframeEvents);
    setTimeout(subscribeIframeEvents, 900);

    window.addEventListener('blur', () => {
      setTimeout(() => {
        if (document.activeElement === iframe) {
          pauseBgMusic();
        }
      }, 80);
    });

    window.addEventListener('message', (event) => {
      if (!event.origin || !event.origin.includes('youtube')) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!data) return;
        if (data.event === 'onStateChange' && typeof data.info === 'number') {
          handleYoutubeStateChange(data.info);
        } else if (data.event === 'infoDelivery' && data.info && typeof data.info.playerState === 'number') {
          handleYoutubeStateChange(data.info.playerState);
        }
      } catch (err) {}
    });

    function bindYTPlayer() {
      if (ytPlayerInstance || !window.YT || !window.YT.Player) return;
      try {
        ytPlayerInstance = new window.YT.Player('youtubeStoryIframe', {
          events: {
            onStateChange: function (e) {
              handleYoutubeStateChange(e.data);
            }
          }
        });
      } catch (err) {}
    }

    if (window.YT && window.YT.Player) {
      bindYTPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prevReady === 'function') prevReady();
        bindYTPlayer();
      };
    }
  }

  // 6. Contagem Regressiva Dupla (Etapa 1 Civil 08/05 18h00 e Etapa 2 Religioso 15/05 15h00)
  function updateCountdowns() {
    const now = new Date().getTime();

    const diffCivil = Math.max(0, new Date(CONFIG.events.civil.isoStart).getTime() - now);
    setCountdownBoxes(diffCivil, 'Civil');

    const diffRel = Math.max(0, new Date(CONFIG.events.religioso.isoStart).getTime() - now);
    setCountdownBoxes(diffRel, 'Religioso');

    updateRealTimeClockAndPlane();
  }

  // Relógio em Tempo Real + Avião acompanhando o ponteiro do horário nos Agradecimentos
  function updateRealTimeClockAndPlane() {
    const nowDate = new Date();
    const hours = nowDate.getHours() % 12;
    const minutes = nowDate.getMinutes();
    const seconds = nowDate.getSeconds();

    const hourDeg = (hours + minutes / 60 + seconds / 3600) * 30;
    const minDeg = (minutes + seconds / 60) * 6;

    const hourHand = document.getElementById('clockHourHand');
    const minHand = document.getElementById('clockMinuteHand');
    const planeOrbit = document.getElementById('clockPlaneOrbit');

    if (hourHand) {
      hourHand.style.transform = `rotate(${hourDeg.toFixed(2)}deg)`;
    }
    if (minHand) {
      minHand.style.transform = `rotate(${minDeg.toFixed(2)}deg)`;
    }
    if (planeOrbit) {
      planeOrbit.style.transform = `rotate(${hourDeg.toFixed(2)}deg)`;
    }
  }

  function setCountdownBoxes(diffMs, suffix) {
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diffMs / (1000 * 60)) % 60);
    const secs = Math.floor((diffMs / 1000) % 60);

    const elD = document.getElementById('cdDays' + suffix);
    const elH = document.getElementById('cdHours' + suffix);
    const elM = document.getElementById('cdMins' + suffix);
    const elS = document.getElementById('cdSecs' + suffix);

    if (elD) elD.textContent = String(days).padStart(2, '0');
    if (elH) elH.textContent = String(hours).padStart(2, '0');
    if (elM) elM.textContent = String(mins).padStart(2, '0');
    if (elS) elS.textContent = String(secs).padStart(2, '0');
  }

  // 7. Gerador de Imagem / Print do Passaporte do Convidado
  function downloadPassportCardImage(eventKey) {
    const ev = CONFIG.events[eventKey] || CONFIG.events.religioso;
    const syncedInputs = document.querySelectorAll('.guest-name-sync');
    let guestName = '';
    syncedInputs.forEach((inp) => {
      if (inp.value && inp.value.trim()) guestName = inp.value.trim();
    });
    if (!guestName) guestName = 'CONVIDADO(A) VIP';

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1220;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#27331e');
    grad.addColorStop(1, '#161e11');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#d4be8d';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, canvas.width - 64, canvas.height - 64);
    ctx.strokeStyle = 'rgba(243, 238, 228, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);

    ctx.fillStyle = '#d4be8d';
    ctx.font = '600 22px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PASSAPORTE DE CASAMENTO · PRESENÇA CONFIRMADA', canvas.width / 2, 105);

    ctx.fillStyle = '#f5f2eb';
    ctx.font = '600 56px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('SHARON & CARLOS', canvas.width / 2, 172);

    ctx.strokeStyle = 'rgba(212, 190, 141, 0.5)';
    ctx.beginPath();
    ctx.moveTo(160, 200);
    ctx.lineTo(canvas.width - 160, 200);
    ctx.stroke();

    const photoX = 85;
    const photoY = 245;
    const photoW = 240;
    const photoH = 310;

    ctx.strokeStyle = '#f5f2eb';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(photoX, photoY, photoW, photoH);

    function finishDrawingAndDownload() {
      const tableX = 350;
      const tableW = 465;
      ctx.textAlign = 'left';

      const fields = [
        { label: 'CONVIDADO(A) VIP', value: guestName.toUpperCase() },
        { label: 'CELEBRAÇÃO', value: ev.ceremonyLabel },
        { label: 'DATA CONFIRMADA', value: ev.dateNumeric },
        { label: 'LOCAL / DESTINO', value: ev.venueLabel }
      ];

      fields.forEach((f, idx) => {
        const y = photoY + idx * 78;
        ctx.fillStyle = 'rgba(243, 238, 228, 0.06)';
        ctx.fillRect(tableX, y, tableW, 66);
        ctx.strokeStyle = 'rgba(243, 238, 228, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(tableX, y, tableW, 66);

        ctx.fillStyle = '#d4be8d';
        ctx.font = '600 14px Montserrat, sans-serif';
        ctx.fillText(f.label, tableX + 16, y + 24);

        ctx.fillStyle = '#f5f2eb';
        ctx.font = '600 20px Montserrat, sans-serif';
        ctx.fillText(f.value.slice(0, 34), tableX + 16, y + 52);
      });

      ctx.fillStyle = 'rgba(245, 242, 235, 0.82)';
      ctx.font = '400 21px "Courier Prime", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('<<<<<<<SHARON<<<<<E<<<<<CARLOS<<<<<<<<<<<<<<', canvas.width / 2, 625);
      ctx.fillText(`<<<<<<${ev.dateNumeric.replace(/\./g, '')}<<<PRESENCA<CONFIRMADA<<<<`, canvas.width / 2, 658);

      const cx = canvas.width / 2;
      const cy = 890;
      const r = 165;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.06);

      ctx.fillStyle = 'rgba(58, 77, 49, 0.92)';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#f5f2eb';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#22301d';
      ctx.fillRect(-130, -38, 260, 76);
      ctx.strokeStyle = '#f5f2eb';
      ctx.strokeRect(-130, -38, 260, 76);

      ctx.fillStyle = '#f5f2eb';
      ctx.font = '700 24px Montserrat, sans-serif';
      ctx.fillText('SAVE THE DATE', 0, -76);

      ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(ev.dateNumeric, 0, 14);

      ctx.font = '600 20px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(ev.ceremonyLabel, 0, 68);

      ctx.font = '700 22px Montserrat, sans-serif';
      ctx.fillText(ev.cityLabel, 0, 108);

      ctx.restore();

      ctx.fillStyle = '#d4be8d';
      ctx.font = 'italic 22px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('“Portanto, o que Deus uniu, ninguém o separe.” — Mateus 19:6', canvas.width / 2, 1135);

      const link = document.createElement('a');
      const safeName = guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'convidado';
      link.download = `passaporte-casamento-${eventKey}-${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    if (guestPhotoDataUrl) {
      const img = new Image();
      img.onload = function () {
        ctx.drawImage(img, photoX + 4, photoY + 4, photoW - 8, photoH - 8);
        finishDrawingAndDownload();
      };
      img.onerror = finishDrawingAndDownload;
      img.src = guestPhotoDataUrl;
    } else {
      ctx.fillStyle = '#232c1b';
      ctx.fillRect(photoX + 4, photoY + 4, photoW - 8, photoH - 8);
      ctx.fillStyle = '#3c4530';
      ctx.beginPath();
      ctx.arc(photoX + photoW / 2, photoY + 110, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(photoX + photoW / 2, photoY + 260, 82, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#d4be8d';
      ctx.font = '600 15px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CONVIDADO VIP', photoX + photoW / 2, photoY + 285);
      finishDrawingAndDownload();
    }
  }

  // 8. Interações das Seções (Calendários, Cronogramas, Manual Interativo, Passaportes e RSVP)
  function initInteractions() {
    document.querySelectorAll('[data-add-calendar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-add-calendar');
        const ev = CONFIG.events[key] || CONFIG.events.religioso;
        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.calTitle)}&dates=${ev.calDates}&details=${encodeURIComponent(ev.calDetails)}&location=${encodeURIComponent(ev.calLocation)}`;
        window.open(url, '_blank', 'noopener');
      });
    });

    document.querySelectorAll('.timeline-row').forEach((row) => {
      row.addEventListener('click', () => {
        const box = row.closest('.timeline-navy-box');
        if (box) {
          box.querySelectorAll('.timeline-row').forEach((r) => r.classList.remove('is-active'));
          const noteEl = box.querySelector('.timeline-detail-note');
          if (noteEl) noteEl.textContent = row.getAttribute('data-note') || '';
        }
        row.classList.add('is-active');
      });
    });

    document.querySelectorAll('.palette-row').forEach((row) => {
      const rowSwatches = row.querySelectorAll('.swatch-item');
      rowSwatches.forEach((sw) => {
        sw.addEventListener('click', () => {
          rowSwatches.forEach((s) => s.classList.remove('is-selected'));
          sw.classList.add('is-selected');
        });
      });
    });

    const manualItems = document.querySelectorAll('.manual-visual-item');
    const manualProgressPill = document.getElementById('manualProgressPill');
    function updateManualCounter() {
      if (!manualProgressPill) return;
      const total = manualItems.length;
      const checked = document.querySelectorAll('.manual-visual-item.is-checked').length;
      manualProgressPill.textContent = checked === total
        ? `✓ TODAS AS ${total} DICAS CONFERIDAS!`
        : `${checked} DE ${total} DICAS CONFERIDAS · TOQUE PARA MARCAR`;
    }
    manualItems.forEach((card) => {
      card.addEventListener('click', () => {
        card.classList.toggle('is-checked');
        updateManualCounter();
      });
    });

    const photoInputs = document.querySelectorAll('.guest-photo-input');
    const photoPreviews = document.querySelectorAll('.guest-photo-preview');

    if (guestPhotoDataUrl) {
      photoPreviews.forEach((img) => { img.src = guestPhotoDataUrl; });
    }

    photoInputs.forEach((input) => {
      input.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
          guestPhotoDataUrl = ev.target.result;
          photoPreviews.forEach((img) => { img.src = guestPhotoDataUrl; });
          try {
            localStorage.setItem('passaporte_guest_photo_v2', guestPhotoDataUrl);
          } catch (err) {}
        };
        reader.readAsDataURL(file);
      });
    });

    const nameInputs = document.querySelectorAll('.guest-name-sync');
    const savedGuestName = localStorage.getItem('passaporte_guest_name');
    if (savedGuestName) {
      nameInputs.forEach((inp) => { inp.value = savedGuestName; });
    }

    nameInputs.forEach((inp) => {
      inp.addEventListener('input', () => {
        const val = inp.value;
        nameInputs.forEach((other) => {
          if (other !== inp) other.value = val;
        });
        localStorage.setItem('passaporte_guest_name', val);
      });
    });

    // Leve salto e brilho dourado ao passar o mouse ou tocar no selo SAVE THE DATE (sem rotação 360)
    document.querySelectorAll('.arrival-stamp-btn').forEach((stamp) => {
      stamp.addEventListener('touchstart', () => {
        stamp.classList.add('is-glowing');
        setTimeout(() => stamp.classList.remove('is-glowing'), 650);
      }, { passive: true });
    });

    // =========================================================================
    // GERENCIADOR DA CABINE DO AVIÃO & SINCRONIZAÇÃO EM TEMPO REAL (FIREBASE RTDB)
    // =========================================================================
    const FIREBASE_DB_URL = 'https://convite-especial-a9981-default-rtdb.firebaseio.com';
    const CABIN_STORAGE_KEY = 'cs_cabin_passengers_v2';
    const SEATS_PER_CABIN = 16; // 4 fileiras de 4 assentos por cabine
    let currentCabinPage = 0;
    let localPassengers = [];

    // Carrega passageiros do cache local primeiro para resposta instantânea
    try {
      const raw = localStorage.getItem(CABIN_STORAGE_KEY);
      localPassengers = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(localPassengers)) localPassengers = [];
    } catch (e) {
      localPassengers = [];
    }

    function getConfirmedPassengers() {
      return localPassengers;
    }

    function getTotalCabins(passengerCount) {
      return Math.max(10, Math.ceil((passengerCount + 4) / SEATS_PER_CABIN));
    }

    // Normaliza resposta do Firebase (objeto com push keys ou array)
    function parseFirebasePassengers(data) {
      if (!data) return [];
      if (Array.isArray(data)) {
        return data.filter(item => item && (item.fullName || item.shortName));
      }
      if (typeof data === 'object') {
        const list = Object.keys(data).map(key => data[key]);
        return list.filter(item => item && (item.fullName || item.shortName));
      }
      return [];
    }

    // Busca passageiros atualizados do Firebase
    let isFetchingPassengers = false;
    async function syncPassengersFromFirebase() {
      if (isFetchingPassengers) return;
      isFetchingPassengers = true;
      try {
        const resp = await fetch(`${FIREBASE_DB_URL}/passengers.json`, {
          cache: 'no-cache'
        });
        if (resp.ok) {
          const data = await resp.json();
          const remoteList = parseFirebasePassengers(data);
          remoteList.sort((a, b) => (a.ts || 0) - (b.ts || 0));
          localPassengers = remoteList;
          try {
            localStorage.setItem(CABIN_STORAGE_KEY, JSON.stringify(localPassengers));
          } catch (e) {}
          renderAirplaneCabin();
        }
      } catch (e) {
        // Fallback gracioso
      } finally {
        isFetchingPassengers = false;
      }
    }

    // Adiciona passageiro no Firebase e localmente
    async function addConfirmedPassenger(guestName, ceremonyLabel) {
      const cleanName = (guestName || '').trim();
      if (!cleanName) return;
      const firstName = cleanName.split(/\s+/)[0].toUpperCase();
      const newPax = {
        fullName: cleanName,
        shortName: firstName,
        ceremony: ceremonyLabel,
        ts: Date.now()
      };

      // Atualização otimista imediata na interface
      localPassengers.push(newPax);
      try {
        localStorage.setItem(CABIN_STORAGE_KEY, JSON.stringify(localPassengers));
      } catch (e) {}
      currentCabinPage = Math.floor((localPassengers.length - 1) / SEATS_PER_CABIN);
      renderAirplaneCabin();

      // Salva no Firebase Realtime Database
      try {
        await fetch(`${FIREBASE_DB_URL}/passengers.json`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newPax)
        });
        syncPassengersFromFirebase();
      } catch (err) {
        console.warn('Erro ao sincronizar passageiro com Firebase:', err);
      }
    }

    function renderAirplaneCabin() {
      const grid = document.getElementById('airplaneCabinGrid');
      const counterText = document.getElementById('cabinConfirmedCountText');
      const prevBtn = document.getElementById('cabinPrevBtn');
      const nextBtn = document.getElementById('cabinNextBtn');
      const pageIndicator = document.getElementById('cabinPageIndicator');
      if (!grid) return;

      const passengers = getConfirmedPassengers();
      const totalConfirmed = passengers.length;
      if (counterText) {
        counterText.textContent = totalConfirmed === 1
          ? '2 NOIVOS + 1 CONVIDADO CONFIRMADO A BORDO'
          : `2 NOIVOS + ${totalConfirmed} CONVIDADOS CONFIRMADOS A BORDO`;
      }

      const totalCabins = getTotalCabins(totalConfirmed);
      if (currentCabinPage >= totalCabins) currentCabinPage = totalCabins - 1;
      if (currentCabinPage < 0) currentCabinPage = 0;

      if (pageIndicator) {
        pageIndicator.textContent = `CABINE ${currentCabinPage + 1} / ${totalCabins}`;
      }
      if (prevBtn) prevBtn.disabled = currentCabinPage <= 0;
      if (nextBtn) nextBtn.disabled = currentCabinPage >= totalCabins - 1;

      const rowsPerCabin = SEATS_PER_CABIN / 4; // 4 fileiras por cabine
      const startRow = currentCabinPage * rowsPerCabin + 1;
      const endRow = startRow + rowsPerCabin - 1;
      const cols = ['A', 'B', 'C', 'D'];
      let html = '';

      for (let r = startRow; r <= endRow; r++) {
        html += `<div class="cabin-row">`;
        for (let c = 0; c < 4; c++) {
          if (c === 2) {
            html += `<span class="cabin-aisle-num">${r}</span>`;
          }
          const seatIdx = (r - 1) * 4 + c;
          const seatCode = `${r}${cols[c]}`;
          const pax = passengers[seatIdx];
          if (pax) {
            const guestDisplay = pax.shortName || pax.fullName || seatCode;
            html += `
              <div class="seat-unit is-occupied" title="Assento ${seatCode} · ${pax.fullName || ''} (Confirmado)">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5"/></svg>
                <span>${guestDisplay}</span>
              </div>`;
          } else {
            html += `
              <div class="seat-unit" title="Assento ${seatCode} · Cabine ${currentCabinPage + 1} · Disponível">
                <svg viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3.5"/><path d="M6 20c0-3.3 2.7-5.8 6-5.8s6 2.5 6 5.8"/></svg>
                <span>${seatCode}</span>
              </div>`;
          }
        }
        html += `</div>`;
      }

      grid.innerHTML = html;
    }

    const cabinPrevBtn = document.getElementById('cabinPrevBtn');
    const cabinNextBtn = document.getElementById('cabinNextBtn');
    if (cabinPrevBtn) {
      cabinPrevBtn.addEventListener('click', () => {
        if (currentCabinPage > 0) {
          currentCabinPage--;
          renderAirplaneCabin();
        }
      });
    }
    if (cabinNextBtn) {
      cabinNextBtn.addEventListener('click', () => {
        const totalCabins = getTotalCabins(getConfirmedPassengers().length);
        if (currentCabinPage < totalCabins - 1) {
          currentCabinPage++;
          renderAirplaneCabin();
        }
      });
    }

    renderAirplaneCabin();
    syncPassengersFromFirebase();

    // Sincronização em tempo real via Server-Sent Events (SSE)
    if (typeof window !== 'undefined' && 'EventSource' in window) {
      try {
        const esPassengers = new EventSource(`${FIREBASE_DB_URL}/passengers.json`);
        esPassengers.addEventListener('put', () => syncPassengersFromFirebase());
        esPassengers.addEventListener('patch', () => syncPassengersFromFirebase());
      } catch (e) {}
    }
    setInterval(syncPassengersFromFirebase, 8000);

    // =========================================================================
    // CONTADOR DE ACESSOS / VISITAS EM TEMPO REAL
    // =========================================================================
    function updateVisitorUI(count) {
      const visitorEl = document.getElementById('cabinVisitorCountText');
      if (!visitorEl) return;
      if (typeof count !== 'number' || isNaN(count) || count <= 0) {
        visitorEl.textContent = '1 ACESSO AO CONVITE';
        return;
      }
      visitorEl.textContent = count === 1 ? '1 ACESSO AO CONVITE' : `${count} ACESSOS AO CONVITE`;
    }

    async function initRealtimeVisitorCounter() {
      let currentVisits = 0;
      try {
        const res = await fetch(`${FIREBASE_DB_URL}/stats/visits.json`);
        if (res.ok) {
          const val = await res.json();
          currentVisits = typeof val === 'number' ? val : (parseInt(val, 10) || 0);
        }
      } catch (e) {}

      const sessionKey = 'cs_wedding_visit_counted_v1';
      if (!sessionStorage.getItem(sessionKey)) {
        sessionStorage.setItem(sessionKey, '1');
        currentVisits = (currentVisits || 0) + 1;
        try {
          await fetch(`${FIREBASE_DB_URL}/stats/visits.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentVisits)
          });
        } catch (e) {}
      }

      updateVisitorUI(currentVisits || 1);

      if (typeof window !== 'undefined' && 'EventSource' in window) {
        try {
          const esVisits = new EventSource(`${FIREBASE_DB_URL}/stats/visits.json`);
          esVisits.addEventListener('put', (e) => {
            try {
              const parsed = JSON.parse(e.data);
              if (parsed && typeof parsed.data === 'number') {
                updateVisitorUI(parsed.data);
              } else if (typeof parsed === 'number') {
                updateVisitorUI(parsed);
              }
            } catch (err) {}
          });
        } catch (e) {}
      }

      setInterval(async () => {
        try {
          const r = await fetch(`${FIREBASE_DB_URL}/stats/visits.json`);
          if (r.ok) {
            const v = await r.json();
            if (typeof v === 'number') updateVisitorUI(v);
          }
        } catch (e) {}
      }, 12000);
    }

    initRealtimeVisitorCounter();

    // Submissão dos Formulários de Confirmação (Computa bonequinho na cabine do avião ao confirmar presença)
    document.querySelectorAll('.rsvp-boarding-form').forEach((form) => {
      if (!form.id) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = form.querySelector('.guest-name-sync');
        const selectAttend = form.querySelector('#guestAttend') || form.querySelector('select[name="guestAttend"]') || form.querySelector('select');
        const ceremonySelect = form.querySelector('#guestCeremony');
        const resultBox = form.querySelector('.boarding-pass-result');

        const name = (nameInput ? nameInput.value : '').trim();
        if (!name) return;

        const attend = selectAttend ? selectAttend.value : 'sim';
        const ceremony = ceremonySelect
          ? ceremonySelect.value
          : (form.getAttribute('data-ceremony-label') || 'Casamento de Sharon & Carlos');

        const isPresent = attend === 'sim';
        if (isPresent) {
          addConfirmedPassenger(name, ceremony);
        }

        const statusLabel = isPresent ? 'PRESENÇA CONFIRMADA COM SUCESSO ✓' : 'AUSÊNCIA COMUNICADA';
        const messageInput = form.querySelector('textarea');
        const userMsg = messageInput && messageInput.value ? messageInput.value.trim() : '';
        const msgSuffix = userMsg ? `\n\n*Mensagem de Carinho:*\n"${userMsg}"` : '';

                const waText = form.id === 'guestMessageOnlyForm'
          ? `Olá Sharon & Carlos! Aqui é *${name}* (Padrinho / Madrinha).

Estou muito feliz e honrado(a) em estar no altar com vocês!${msgSuffix}`
          : (isPresent
            ? `Olá Sharon & Carlos! Aqui é *${name}*.

Minha *Presença está Confirmada* na celebração!${msgSuffix}`
            : `Olá Sharon & Carlos! Aqui é *${name}*.

Infelizmente *não poderei estar presente* na celebração, mas envio todo o meu carinho!${msgSuffix}`);

        const waUrl = `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(waText)}`;

        if (resultBox) {
          resultBox.hidden = false;
          resultBox.innerHTML = `
            <span class="boarding-pass-result__badge">${statusLabel}</span>
            <div style="font-family:var(--font-serif);font-size:22px;font-weight:700;margin-bottom:4px;">CONVIDADO(A): ${name.toUpperCase()}</div>
            <div style="font-size:13.5px;color:var(--ink-muted);">
              ETAPA: <strong>${ceremony}</strong>
            </div>
          `;
        }

        window.open(waUrl, '_blank', 'noopener');
      });
    });

    const sendGuestbookBtn = document.getElementById('sendGuestbookBtn');
    const guestbookName = document.getElementById('guestbookName');
    const guestbookText = document.getElementById('guestbookText');
    if (sendGuestbookBtn) {
      sendGuestbookBtn.addEventListener('click', () => {
        const gName = (guestbookName && guestbookName.value ? guestbookName.value.trim() : '') || 'Convidado(a)';
        const gMsg = (guestbookText && guestbookText.value ? guestbookText.value.trim() : '');
        if (!gMsg) {
          if (guestbookText) guestbookText.focus();
          return;
        }
        const waText = `Olá Sharon & Carlos! Aqui é *${gName}* e deixei uma mensagem especial para vocês no convite:\n\n“${gMsg}”`;
        const waUrl = `https://wa.me/${CONFIG.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(waText)}`;
        window.open(waUrl, '_blank', 'noopener');
      });
    }
  }

  // 9. Modais (Presentes PIX 11 96916-3710 e Hotéis) & Copiar Hashtag
  function initModals() {
    const giftsModal = document.getElementById('giftsModal');
    const hotelModal = document.getElementById('hotelModal');

    document.querySelectorAll('.open-gifts-modal-btn, #openGiftsFromGuideBtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (giftsModal) giftsModal.classList.add('is-open');
      });
    });

    const openHotelBtn = document.getElementById('openHotelModalBtn');
    if (openHotelBtn && hotelModal) {
      openHotelBtn.addEventListener('click', () => hotelModal.classList.add('is-open'));
    }

    const hotelModalCivil = document.getElementById('hotelModalCivil');
    const openHotelCivilBtn = document.getElementById('openHotelModalCivilBtn');
    if (openHotelCivilBtn && hotelModalCivil) {
      openHotelCivilBtn.addEventListener('click', () => hotelModalCivil.classList.add('is-open'));
    }

    document.querySelectorAll('.copy-hashtag-btn, #copyHashtagBtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard.writeText('#SharonECarlos2027').then(() => {
          const orig = btn.textContent;
          btn.textContent = 'HASHTAG COPIADA! ✓';
          setTimeout(() => { btn.textContent = orig; }, 2400);
        });
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = document.getElementById(btn.getAttribute('data-close-modal'));
        if (m) m.classList.remove('is-open');
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('is-open');
      });
    });

    const copyPixBtn = document.getElementById('copyPixBtn');
    const pixKeyText = document.getElementById('pixKeyText');
    if (copyPixBtn && pixKeyText) {
      copyPixBtn.addEventListener('click', () => {
        navigator.clipboard.writeText('sharonecarlos2027@gmail.com').then(() => {
          copyPixBtn.textContent = 'CHAVE PIX COPIADA! ✓';
          setTimeout(() => { copyPixBtn.textContent = 'COPIAR CHAVE PIX (sharonecarlos2027@gmail.com)'; }, 2400);
        });
      });
    }
  }

  // 10. Animações de Rolagem (Reveal) e Indicador de Seção Ativa
  function initScrollObservers() {
    const reveals = document.querySelectorAll('.reveal-up');
    const revObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        }
      });
    }, { threshold: 0.08 });

    reveals.forEach((el) => revObserver.observe(el));

    const navLinks = document.querySelectorAll('.section-nav__link');
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        document.querySelectorAll('.reveal-up').forEach((el) => el.classList.add('is-visible'));
        navLinks.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const observedSections = document.querySelectorAll('#modelo-1, #boas-vindas, #manual-convidados, #etapa-civil, #local-civil, #etapa-religioso, #modelo-3, #passaporte-religioso');
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === id);
          });
        }
      });
    }, { threshold: 0.2 });

    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  // 11. Gerador de Arte Resumida A4 em JPEG (Botão "BAIXAR CONVITE")
  function initDownloadConviteJpg() {
    const btn = document.getElementById('btnDownloadConviteJpg');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const W = 1240;
      const H = 1754; // Proporção exata A4
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Fundo Pergaminho Creme Suave
      ctx.fillStyle = '#f5f1e6';
      ctx.fillRect(0, 0, W, H);

      // Faixa Superior Verde Oliva
      ctx.fillStyle = '#25331f';
      ctx.fillRect(0, 0, W, 370);

      // Faixa Inferior Verde Oliva (mais alta para não encostar nas linhas da borda)
      ctx.fillStyle = '#25331f';
      ctx.fillRect(0, H - 170, W, 170);

      // Moldura Externa & Interna Dourado Suave / Creme
      ctx.strokeStyle = '#c8b27c';
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(50, 50, W - 100, H - 100);

      // Textos da Faixa Superior
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d4be8d';
      ctx.font = '600 22px Montserrat, Arial, sans-serif';
      ctx.fillText('CONVITE DIGITAL · CASAMENTO CIVIL & RELIGIOSO', W / 2, 115);

      ctx.fillStyle = '#f5f2eb';
      ctx.font = '600 84px Cinzel, Georgia, serif';
      ctx.fillText('SHARON & CARLOS', W / 2, 225);

      ctx.fillStyle = '#d4be8d';
      ctx.font = '700 26px Montserrat, Arial, sans-serif';
      ctx.fillText('08 DE MAIO (SP)  ·  15 DE MAIO DE 2027 (SC)', W / 2, 295);

      // Citação / Boas-vindas
      ctx.fillStyle = '#3c4a35';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('"Gostaríamos muito da sua presença para celebrar conosco', W / 2, 445);
      ctx.fillText('esse momento único e abençoado!"', W / 2, 483);

      // Helper para quebrar texto respeitando margens com folga
      function drawWrappedLine(text, x, startY, maxWidth, lineHeight) {
        const words = text.split(' ');
        let line = '';
        let curY = startY;
        for (let i = 0; i < words.length; i++) {
          const testLine = line + (line ? ' ' : '') + words[i];
          if (ctx.measureText(testLine).width > maxWidth && line) {
            ctx.fillText(line, x, curY);
            line = words[i];
            curY += lineHeight;
          } else {
            line = testLine;
          }
        }
        if (line) {
          ctx.fillText(line, x, curY);
          curY += lineHeight;
        }
        return curY;
      }

      // Helper para desenhar blocos estruturados com quebra automática de margem
      function drawSection(y, title, lines) {
        ctx.fillStyle = '#25331f';
        ctx.font = '700 24px Montserrat, Arial, sans-serif';
        ctx.fillText(title, W / 2, y);

        // Linha divisória
        ctx.strokeStyle = 'rgba(37, 51, 31, 0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 180, y + 16);
        ctx.lineTo(W / 2 + 180, y + 16);
        ctx.stroke();

        let curY = y + 54;
        const maxTextWidth = W - 220; // Margem segura de 110px em cada lado
        lines.forEach((item) => {
          ctx.fillStyle = item.bold ? '#1b2416' : '#3c4a35';
          ctx.font = (item.bold ? '700 ' : '500 ') + (item.size || 24) + 'px Montserrat, Arial, sans-serif';
          curY = drawWrappedLine(item.text, W / 2, curY, maxTextWidth, item.gap || 34);
        });
        return curY;
      }

      // 1. Casamento Religioso (no topo, acompanhando o convite)
      drawSection(565, 'CASAMENTO RELIGIOSO (15/05/2027 · 15H)', [
        { text: 'FIORELLINO CASA DE EVENTOS · Cocal do Sul / Criciúma - SC', bold: true, size: 23, gap: 36 },
        { text: '10h Entrada Liberada · 15h Recepção · 16h Cerimônia · 19h Jantar · 21h Festa · 00h Encerramento · 02h Finalização', size: 20, gap: 32 }
      ]);

      // 2. Casamento Civil
      drawSection(805, 'CASAMENTO CIVIL (08/05/2027 · 18H)', [
        { text: 'DOMANI BY PREMIUM · Brooklin, São Paulo - SP', bold: true, size: 23, gap: 36 },
        { text: '17h30 Entrada · 18h Recepção · 20h Finger Food · 22h Festa · 00h Encerramento', size: 20, gap: 32 },
        { text: 'Traje: Esporte Fino (Paleta aberta, exceto branco/off-white)', size: 20, gap: 32 }
      ]);

      // 3. Traje / Dress Code Religioso
      drawSection(1045, 'TRAJE · SOCIAL / ESPORTE FINO (RELIGIOSO)', [
        { text: 'O traje oficial sugerido para os convidados é o Social / Esporte Fino.', bold: true, size: 21, gap: 34 },
        { text: 'Cores reservadas (não usar): Branco/Off-white (Noiva), Marsala (Noivo), Marrom e Verde Oliva (Madrinhas) e Bege (Padrinhos).', size: 20, gap: 32 },
        { text: 'Demais cores estão totalmente liberadas!', size: 20, gap: 32 }
      ]);

      // 4. Site & Lista de Presentes (centralizado no espaço inferior, sem confirmação de presença)
      drawSection(1345, 'SITE & LISTA DE PRESENTES', [
        { text: 'Site dos Noivos: sites.icasei.com.br/carlosesharon', bold: true, size: 23, gap: 38 },
        { text: 'Presentes (Chave PIX): sharonecarlos2027@gmail.com', size: 22, gap: 36 }
      ]);

      // Rodapé Faixa Verde Oliva (bem acima das linhas da borda em H-50)
      ctx.fillStyle = '#d4be8d';
      ctx.font = '700 22px Montserrat, Arial, sans-serif';
      ctx.fillText('SHARON & CARLOS  ·  CASAMENTO CIVIL & RELIGIOSO 2027', W / 2, H - 114);
      ctx.fillStyle = 'rgba(245, 242, 235, 0.85)';
      ctx.font = '500 18px Montserrat, Arial, sans-serif';
      ctx.fillText('08/05/2027 (São Paulo - SP)  ·  15/05/2027 (Cocal do Sul / Criciúma - SC)', W / 2, H - 78);

      // Gerar JPEG via toBlob (mais confiável) e disparar download + modal de prévia
      const triggerDownload = (href) => {
        const link = document.createElement('a');
        link.download = 'convite-civil-e-religioso-sharon-carlos.jpg';
        link.href = href;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        const modal = document.getElementById('convitePreviewModal');
        const img = document.getElementById('convitePreviewImg');
        const dlLink = document.getElementById('convitePreviewDownloadLink');
        if (modal && img && dlLink) {
          img.src = href;
          dlLink.href = href;
          modal.classList.add('is-open');
        }
      };

      if (canvas.toBlob) {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            triggerDownload(url);
          } else {
            triggerDownload(canvas.toDataURL('image/jpeg', 0.94));
          }
        }, 'image/jpeg', 0.94);
      } else {
        triggerDownload(canvas.toDataURL('image/jpeg', 0.94));
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initQrCode();
    initPassportGate();
    initAudioToggle();
    bindDraggableGlobe('interactiveGlobe', 'globeMapLayer');
    bindDraggableGlobe('interactiveGlobeBottom', 'globeMapLayerBottom');
    initYoutubeStory();
    initInteractions();
    initModals();
    initScrollObservers();
    initDownloadConviteJpg();
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
  });
})();
