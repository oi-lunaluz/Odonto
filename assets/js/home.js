/* Officedente | página principal. Executado após o HTML, sem bibliotecas externas. */
'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 01. Menu responsivo: abertura, fechamento e tecla Escape.
function initMenu() {
  const button = document.querySelector('.menu');
  const menu = document.querySelector('.navlinks');
  if (!button || !menu) return;
  function close() {
    menu.classList.remove('open');
    button.setAttribute('aria-expanded', 'false');
  }
  button.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      close();
      button.focus();
    }
  });
}

// 02. Progresso de leitura e animações com respeito à preferência do visitante.
function initMotion() {
  const progress = document.querySelector('.progress-line');
  const hero = document.querySelector('.hero');
  const photo = document.querySelector('.portrait');
  let pending = false;
  function draw() {
    const total = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, total > 0 ? scrollY / total : 0)) + ')';
    if (!prefersReducedMotion && innerWidth > 900 && hero && photo && hero.getBoundingClientRect().bottom > 0) {
      photo.style.setProperty('--parallax', Math.min(17, scrollY * .035) + 'px');
    }
    pending = false;
  }
  function requestDraw() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  addEventListener('scroll', requestDraw, { passive: true });
  addEventListener('resize', requestDraw);
  draw();
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .07 });
  document.querySelectorAll('main section:not(.hero) .intro, .about-copy, .about-panel, .tech, .feature, .person, .reviews .wrap, .contact > div').forEach((element, index) => {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add('js-reveal');
      element.style.setProperty('--delay', ((index % 3) * 55) + 'ms');
      observer.observe(element);
    }
  });
  const galleryObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('clinic-reveal');
        galleryObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .15 });
  document.querySelectorAll('.clinic-gallery figure, .clinic-contact-photo').forEach(element => galleryObserver.observe(element));
}

// 03. Carrossel de especialidades: toque, setas, teclado e contador dinâmico.
function initTreatmentsCarousel() {
  const root = document.getElementById('services');
  if (!root) return;
  const track = root.querySelector('.treatment-track');
  const cards = [...track.querySelectorAll('.treatment-card')];
  if (!cards.length) return;
  const previous = root.querySelector('.treatment-prev');
  const next = root.querySelector('.treatment-next');
  const bar = root.querySelector('.treatment-progress div');
  const counter = root.querySelector('.treatment-count');
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  function positions() {
    return cards.map(card => Math.min(maxScroll(), card.offsetLeft - cards[0].offsetLeft));
  }
  function update() {
    const left = track.scrollLeft;
    const maximum = maxScroll();
    const points = positions();
    let active = 0;
    for (let i = 0; i < points.length; i++) {
      if (Math.abs(points[i] - left) < Math.abs(points[active] - left)) active = i;
    }
    previous.disabled = left <= 2;
    next.disabled = left >= maximum - 2;
    bar.style.width = (maximum > 0 ? Math.min(1, left / maximum) * 75 + 25 : 100) + '%';
    counter.textContent = String(maximum > 0 && left >= maximum - 2 ? cards.length : active + 1).padStart(2, '0') + ' — ' + String(cards.length).padStart(2, '0');
  }
  function move(direction) {
    const left = track.scrollLeft;
    const points = [...new Set(positions())];
    const target = direction > 0 ? points.find(value => value > left + 6) : points.filter(value => value < left - 6).pop();
    track.scrollTo({ left: target ?? (direction > 0 ? maxScroll() : 0), behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  addEventListener('resize', update);
  update();
}

// 04. Vídeo institucional: carrega sob demanda, sem áudio e com controle manual.
function initInstitutionalVideos() {
  const videos = [...document.querySelectorAll('.office-video-player')];
  const state = new Map();
  const playIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>';
  function paint(video) {
    const button = state.get(video).button;
    button.innerHTML = video.paused ? playIcon : pauseIcon;
    const label = video.paused ? 'Reproduzir vídeo' : 'Pausar vídeo';
    button.setAttribute('aria-label', label);
    button.title = label;
  }
  function start(video) {
    if (state.get(video).manualPause || document.hidden) return;
    if (!video.getAttribute('src')) video.src = video.dataset.videoSrc;
    video.muted = true;
    video.play().catch(() => paint(video));
  }
  for (const video of videos) {
    const button = video.closest('.office-video-frame')?.querySelector('.office-video-toggle');
    if (!button) continue;
    video.muted = true;
    state.set(video, { button, manualPause: prefersReducedMotion, visible: false });
    ['play', 'pause', 'error'].forEach(event => video.addEventListener(event, () => paint(video)));
    button.addEventListener('click', () => {
      const current = state.get(video);
      if (video.paused) {
        current.manualPause = false;
        start(video);
      } else {
        current.manualPause = true;
        video.pause();
      }
    });
    paint(video);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        const current = state.get(video);
        current.visible = entry.isIntersecting && entry.intersectionRatio >= .45;
        if (current.visible) start(video);
        else video.pause();
      });
    }, { threshold: [0, .45] });
    state.forEach((_, video) => observer.observe(video));
  } else {
    state.forEach(current => { current.visible = true; });
    // Navegadores antigos: reprodução manual pelo visitante.
  }
  document.addEventListener('visibilitychange', () => {
    state.forEach((current, video) => {
      if (document.hidden) video.pause();
      else if (current.visible) start(video);
    });
  });
}

// 05. Tratamento de falhas na fotografia externa da profissional.
function initImageFallbacks() {
  document.querySelectorAll('.feature-photo img').forEach(image => {
    function hideFailedImage() { image.hidden = true; }
    image.addEventListener('error', hideFailedImage);
    if (image.complete && image.naturalWidth === 0) hideFailedImage();
  });
}

initMenu();
initMotion();
initTreatmentsCarousel();
initInstitutionalVideos();
initImageFallbacks();

// Avaliações: rolagem automática, controles e leitura integral.
(()=>{const root=document.querySelector('.review-carousel');if(!root)return;const track=root.querySelector('.review-track'),cards=[...root.querySelectorAll('.review-card')],dots=[...root.querySelectorAll('.review-dots button')],pause=root.querySelector('.review-pause'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let manualPause=reduced,hover=false,focused=false,visible=false,timer,lastInteraction=0;const max=()=>Math.max(0,track.scrollWidth-track.clientWidth);const positions=()=>cards.map(c=>Math.min(max(),Math.max(0,c.offsetLeft-cards[0].offsetLeft)));function index(){const pos=positions();return pos.reduce((best,p,i)=>Math.abs(p-track.scrollLeft)<Math.abs(pos[best]-track.scrollLeft)?i:best,0)}function dotsSync(){let i=index();dots.forEach((d,j)=>{if(i===j)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})}function go(i){const pos=positions();track.scrollTo({left:pos[Math.max(0,Math.min(i,pos.length-1))],behavior:reduced?'instant':'smooth'})}function next(dir){const pos=positions(),left=track.scrollLeft;let candidates=[...new Set(pos)];if(dir>0){let dest=candidates.find(v=>v>left+8);track.scrollTo({left:dest===undefined?0:dest,behavior:reduced?'instant':'smooth'})}else{let dest=candidates.filter(v=>v<left-8).pop();track.scrollTo({left:dest===undefined?max():dest,behavior:reduced?'instant':'smooth'})}}function touch(){lastInteraction=Date.now()}function toggle(){manualPause=!manualPause;pause.textContent=manualPause?'Reproduzir':'Pausar';pause.setAttribute('aria-label',manualPause?'Iniciar rolagem automática':'Pausar rolagem automática')}if(manualPause){pause.textContent='Reproduzir';pause.setAttribute('aria-label','Iniciar rolagem automática')}pause.addEventListener('click',toggle);root.querySelector('.review-prev').addEventListener('click',()=>{touch();next(-1)});root.querySelector('.review-next').addEventListener('click',()=>{touch();next(1)});dots.forEach((d,i)=>d.addEventListener('click',()=>{touch();go(i)}));track.addEventListener('scroll',dotsSync,{passive:true});track.addEventListener('pointerdown',touch,{passive:true});root.addEventListener('reviewclosed',touch);root.addEventListener('mouseenter',()=>hover=true);root.addEventListener('mouseleave',()=>hover=false);root.addEventListener('focusin',()=>focused=true);root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget))focused=false});if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting},{threshold:.2}).observe(root);else visible=true;timer=setInterval(()=>{if(visible&&!manualPause&&!hover&&!focused&&!document.hidden&&!document.getElementById('review-dialog').open&&Date.now()-lastInteraction>8000)next(1)},5500);addEventListener('pagehide',()=>clearInterval(timer),{once:true});})();
(()=>{const dialog=document.getElementById('review-dialog'),root=document.querySelector('.review-carousel'),track=root.querySelector('.review-track');let opener=null,savedLeft=0,backdropDown=false;function show(button){const card=button.closest('.review-card'),link=card.querySelector('.review-google-link');opener=button;savedLeft=track.scrollLeft;document.getElementById('review-dialog-name').textContent=card.querySelector('.review-person strong').textContent;document.getElementById('review-dialog-initials').textContent=card.querySelector('.review-initials').textContent;document.getElementById('review-dialog-text').textContent=card.querySelector('.review-original').textContent;document.getElementById('review-dialog-label').textContent=card.querySelector('.review-label').textContent;const target=document.getElementById('review-dialog-google');target.href=link.href;target.setAttribute('aria-label',link.getAttribute('aria-label'));target.title=link.title;target.querySelector('span').textContent=link.getAttribute('aria-label').includes('ficha')?'Ver ficha no Google ↗':'Ver no Google ↗';dialog.showModal();document.documentElement.classList.add('review-dialog-open');dialog.querySelector('.review-dialog-content').scrollTop=0;dialog.querySelector('.review-dialog-close').focus({preventScroll:true});}root.querySelectorAll('.review-read').forEach(button=>button.addEventListener('click',()=>show(button)));dialog.querySelector('.review-dialog-close').addEventListener('click',()=>dialog.close());function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e)});dialog.addEventListener('click',e=>{if(backdropDown&&e.target===dialog&&outside(e))dialog.close();backdropDown=false});dialog.addEventListener('close',()=>{document.documentElement.classList.remove('review-dialog-open');root.dispatchEvent(new Event('reviewclosed'));if(opener)opener.focus({preventScroll:true});track.scrollTo({left:savedLeft,behavior:'instant'});opener=null;});})();
