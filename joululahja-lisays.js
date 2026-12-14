/* V9: yksi kiinteä taustakuva (kypara), muu toiminta V8:sta. */
(() => {
  'use strict';

  const style = document.createElement('style');
  style.textContent = `
    .hanna-fixed-photos { position:fixed; inset:0; z-index:0; display:block;
      overflow:hidden; pointer-events:none; background:#203d34; }
    .hanna-fixed-photos[hidden] { display:none; }
    .hanna-fixed-photos img { display:block; width:100%; height:100%;
      object-fit:cover; object-position:50% 20%; }
    .hanna-fixed-photos::after { content:''; position:absolute; inset:0;
      background:linear-gradient(180deg,#0d271e22,#10251d18 55%,#0d271e65); }
    body #memory-background { display:none!important; }

    /* Kun lahja ei ole vielä avattu, koko muu sivu piilotetaan kokonaan */
    body.hanna-gift-active header,
    body.hanna-gift-active main,
    body.hanna-gift-active footer {
      opacity:0 !important;
      visibility:hidden !important;
      pointer-events:none !important;
      user-select:none !important;
    }

    .hanna-gift-screen { position:fixed; inset:0; z-index:10000; display:grid; place-items:center;
      padding:24px; background:radial-gradient(circle at top, #2a5748 0%, #173b32 48%, #102c25 100%);
      color:#fff9e9; text-align:center; }
    .hanna-gift-screen[hidden], .hanna-music[hidden] { display:none; }
    .hanna-gift-card { width:min(100%,440px); background:#173b32; border:1px solid #dcc18c88;
      border-radius:24px; padding:36px 22px; box-shadow:0 12px 50px #0007; }
    .hanna-gift-card h2 { font-family:Georgia,serif; font-weight:normal; font-size:clamp(1.7rem,7vw,2.7rem); margin:0 0 16px; }
    .hanna-gift-icon { font-size:76px; line-height:1.3; margin:4px 0 20px; }
    .hanna-open { border:0; border-radius:12px; background:#dcc18c; color:#173b32; padding:14px 26px; font:inherit; font-weight:700; cursor:pointer; }
    .hanna-music { position:fixed; z-index:9999; right:12px; top:12px;
      top:max(12px,env(safe-area-inset-top)); right:max(12px,env(safe-area-inset-right));
      border:1px solid #ffffff80; border-radius:24px; min-width:46px; min-height:46px; padding:8px 14px;
      background:#173b32ed; color:white; font-size:15px; font-weight:650; cursor:pointer; box-shadow:0 2px 9px #0004; }
    .hanna-open:focus-visible,.hanna-music:focus-visible { outline:3px solid white; outline-offset:3px; }

    /* Tervehdys omalla kaistaleella, kuva näkyy sen alapuolella. */
    body.hanna-photos-ready .hero {
      min-height:50vh !important; min-height:50svh !important;
      display:flex !important; flex-direction:column !important;
      align-items:stretch !important; justify-content:flex-start !important;
      padding:0 !important; background:transparent !important;
    }
    body.hanna-photos-ready .hero-inner {
      width:100% !important; max-width:none !important; margin:0 !important;
      padding:16px 54px !important; border-radius:0 !important;
      background:#173b32 !important; backdrop-filter:none !important;
    }
    body.hanna-photos-ready .hero h1 {
      margin:0 !important; font-size:clamp(1.3rem,5vw,2.4rem) !important;
      line-height:1.15 !important;
    }
    @media (max-width:700px) {
      /* Mobiilissa lahjan avausnäkymän takana ei piirretä lainkaan sivun sisältöä. */
      body.hanna-gift-active > :not(.hanna-gift-screen) { display:none !important; }
      body.hanna-gift-active .hanna-gift-screen {
        background-color:#173b32 !important;
        background-image:radial-gradient(circle at top, #2a5748 0%, #173b32 48%, #102c25 100%) !important;
        opacity:1 !important; visibility:visible !important;
        backdrop-filter:none !important; -webkit-backdrop-filter:none !important;
      }
      body.hanna-photos-ready .hero { min-height:58vh !important; min-height:58svh !important; }
      body.hanna-photos-ready .hero-inner { padding:16px 54px 16px 12px !important; }
      body.hanna-photos-ready .hero h1 { font-size:clamp(1.15rem,5.2vw,1.65rem) !important; }
      .hanna-fixed-photos img { object-position:50% 0%; }
      .hanna-music { min-width:46px; width:46px; padding:8px; font-size:0; }
      .hanna-music::before { content:'♫'; font-size:21px; }
      .hanna-music[aria-label^="🔊"]::before { content:'🔊'; font-size:17px; }
    }
  `;
  document.head.append(style);

  const photos = document.createElement('div');
  photos.className = 'hanna-fixed-photos';
  photos.hidden = true;
  photos.setAttribute('aria-hidden', 'true');
  document.body.prepend(photos);

  // Käytetään vain kypara-kuvaa, ei satunnaisia varakuvia.
  document.body.classList.add('hanna-photos-ready');
  photos.hidden = false;
  const extensions = ['jpg','JPG','jpeg','JPEG','png','PNG','webp','WEBP','jfif','JFIF'];
  const image = new Image();
  image.alt = '';
  const paths = ['kypara','Kypara','KYPARA','kypärä'].flatMap(n => extensions.map(ext => 'kuvat/'+n+'.'+ext));
  let i = 0;
  function next() {
    if (i >= paths.length) {
      image.onerror = null;
      console.warn('Taustakuvaa ei löydy: kuvat/kypara.jpg');
      return;
    }
    image.src = paths[i++] + '?v=9';
  }
  image.onload = () => photos.replaceChildren(image);
  image.onerror = next;
  next();

  const music = document.createElement('audio');
  music.id = 'hanna-audio';
  music.src = new URL('./musiikki.mp3', document.baseURI).href;
  music.loop = true;
  music.preload = 'auto';
  music.volume = 0.4;
  music.muted = false;
  music.setAttribute('playsinline', '');
  document.body.append(music);

  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'hanna-music';
  control.hidden = true;
  control.id = 'hanna-music-control';

  function sync() {
    control.textContent = music.paused ? '♫ Soita musiikkia' : '🔊 Pysäytä musiikki';
    control.setAttribute('aria-label', control.textContent);
    control.title = control.textContent;
  }
  function failed(error) {
    sync();
    control.textContent = '♫ Yritä uudelleen';
    control.title = String(error && (error.message || error.name) || 'Äänitiedoston lataus epäonnistui');
    console.warn('Joululahjan musiikki:', error, music.currentSrc || music.src);
  }
  sync();
  music.addEventListener('playing', sync);
  music.addEventListener('pause', sync);
  music.addEventListener('error', () => failed(music.error));
  function playMusic() {
    try {
      music.muted = false;
      const attempt = music.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(failed);
    } catch (error) {
      failed(error);
    }
  }
  control.addEventListener('click', () => {
    if (music.paused) {
      if (music.error) music.load();
      playMusic();
    } else {
      music.pause();
    }
  });
  document.body.append(control);

  const gift = document.createElement('div');
  gift.className = 'hanna-gift-screen';
  gift.setAttribute('role', 'dialog');
  gift.setAttribute('aria-modal', 'true');
  gift.setAttribute('aria-labelledby', 'hanna-gift-title');
  gift.innerHTML = '<div class="hanna-gift-card"><h2 id="hanna-gift-title">Hyvää joulua Hanna ❤️</h2><div class="hanna-gift-icon" aria-hidden="true">🎁</div><button type="button" class="hanna-open">Avaa lahja</button></div>';
  document.body.append(gift);

  document.body.classList.add('hanna-gift-active');
  const underlying = [...document.querySelectorAll('header,main,footer')].map(el => [el, el.inert]);
  underlying.forEach(([el]) => el.inert = true);
  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  const openButton = gift.querySelector('button');
  openButton.focus({ preventScroll: true });
  openButton.addEventListener('click', () => {
    control.hidden = false;
    control.style.display = 'block';
    playMusic();
    gift.remove();
    document.body.classList.remove('hanna-gift-active');
    underlying.forEach(([el, wasInert]) => el.inert = wasInert);
    document.body.style.overflow = previousOverflow;
    control.focus({ preventScroll: true });
  }, { once: true });
})();
