/* Joululahjan taustakuvat ja musiikki. Ei muuta elämysvalikkoa tai tekstejä. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    .hanna-fixed-photos { position:fixed; inset:0; z-index:0; display:grid;
      grid-template-rows:minmax(0,1fr) minmax(0,1fr); overflow:hidden; pointer-events:none; background:#203d34; }
    .hanna-fixed-photos[hidden] { display:none; }
    .hanna-fixed-photos img { display:block; width:100%; height:100%; min-height:0;
      object-fit:cover; object-position:50% 50%; }
    .hanna-fixed-photos::after { content:''; position:absolute; inset:0;
      background:linear-gradient(180deg,#0d271e66,#10251d45 55%,#0d271e80); }
    body.hanna-photos-ready #memory-background { display:none!important; }
    .hanna-gift-screen { position:fixed; inset:0; z-index:10000; display:grid; place-items:center;
      padding:24px; background:#102c25bf; color:#fff9e9; text-align:center; }
    .hanna-gift-screen[hidden],.hanna-music[hidden] { display:none; }
    .hanna-gift-card { width:min(100%,440px); background:#173b32ed; border:1px solid #dcc18c88;
      border-radius:24px; padding:36px 22px; box-shadow:0 12px 50px #0005; }
    .hanna-gift-card h2 { font-family:Georgia,serif; font-weight:normal; font-size:clamp(1.7rem,7vw,2.7rem); margin:0 0 16px; }
    .hanna-gift-icon { font-size:76px; line-height:1.3; margin:4px 0 20px; }
    .hanna-open { border:0; border-radius:12px; background:#dcc18c; color:#173b32; padding:14px 26px; font:inherit; font-weight:700; cursor:pointer; }
    .hanna-music { position:fixed; z-index:9999; right:12px; top:12px;
      top:max(12px,env(safe-area-inset-top)); right:max(12px,env(safe-area-inset-right));
      border:1px solid #ffffff80; border-radius:24px; min-width:46px; min-height:46px; padding:8px 14px;
      background:#173b32ed; color:white; font-size:15px; font-weight:650; cursor:pointer; box-shadow:0 2px 9px #0004; }
    .hanna-open:focus-visible,.hanna-music:focus-visible { outline:3px solid white; outline-offset:3px; }
  `;
  document.head.append(style);
  const photos = document.createElement('div');
  photos.className = 'hanna-fixed-photos'; photos.hidden = true;
  photos.setAttribute('aria-hidden','true');
  function getPhoto(name) {
    return new Promise(resolve => {
      const image = new Image(); image.alt = '';
      image.onload = () => resolve(image);
      image.onerror = () => { console.warn('Taustakuvaa ei löydy: kuvat/'+name+'.jpg'); resolve(null); };
      image.src = 'kuvat/'+name+'.jpg';
    });
  }
  document.body.prepend(photos);
  Promise.all([getPhoto('juhla'),getPhoto('monkija')]).then(images => {
    if (!images.every(Boolean)) return; // Alkuperäinen tausta säilyy, kunnes molemmat kuvat löytyvät.
    photos.replaceChildren(...images);
    document.body.classList.add('hanna-photos-ready'); photos.hidden = false;
  });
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
  control.type = 'button'; control.className = 'hanna-music'; control.hidden = true;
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
    // Kutsu suoraan käyttäjän painalluksen aikana, ei ajastimen kautta.
    try {
      music.muted = false;
      const attempt = music.play();
      if (attempt && typeof attempt.catch === 'function') attempt.catch(failed);
    } catch (error) { failed(error); }
  }
  control.addEventListener('click', () => {
    if (music.paused) { if (music.error) music.load(); playMusic(); }
    else music.pause();
  });
  document.body.append(control);
  const gift = document.createElement('div');
  gift.className = 'hanna-gift-screen'; gift.setAttribute('role','dialog'); gift.setAttribute('aria-modal','true'); gift.setAttribute('aria-labelledby','hanna-gift-title');
  gift.innerHTML = '<div class="hanna-gift-card"><h2 id="hanna-gift-title">Hyvää joulua Hanna ❤️</h2><div class="hanna-gift-icon" aria-hidden="true">🎁</div><button type="button" class="hanna-open">Avaa lahja</button></div>';
  document.body.append(gift);
  const underlying = [...document.querySelectorAll('header,main,footer')].map(el => [el,el.inert]);
  underlying.forEach(([el]) => el.inert = true);
  const previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  const openButton = gift.querySelector('button'); openButton.focus({preventScroll:true});
  openButton.addEventListener('click',() => {
    // Toisto käynnistetään suoraan käyttäjän painalluksesta mobiiliselainten vuoksi.
    control.hidden = false; control.style.display = 'block'; playMusic(); gift.remove();
    underlying.forEach(([el,wasInert]) => el.inert = wasInert);
    document.body.style.overflow = previousOverflow;
    control.focus({preventScroll:true});
  },{once:true});
})();
