/* Officedente | renderização das páginas de especialidades. */
'use strict';

(() => {
  // 01. Resolve the requested treatment; old whitening URLs remain valid.
  const requestedId = new URLSearchParams(location.search).get('id');
  const id = requestedId === 'clareamento' ? 'estetica' : requestedId;
  const treatment = (window.OFFICEDENTE_TREATMENTS || []).find(item => item.id === id);
  const byId = name => document.getElementById(name);
  if (!treatment) {
    byId('missing').hidden = false;
    return;
  }
  const put = (name, text) => { byId(name).textContent = text; };
  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  // 02. Content approved by the clinic; textContent prevents HTML injection.
  document.title = treatment.name + ' | Officedente';
  put('name', treatment.name);
  put('summary', treatment.summary);
  put('description', treatment.description);
  treatment.steps.forEach((step, index) => {
    const item = element('li');
    item.append(element('span', String(index + 1).padStart(2, '0')), document.createTextNode(step));
    byId('steps').append(item);
  });

  // 03. Optional procedures and treatments.
  if (Array.isArray(treatment.procedures) && treatment.procedures.length) {
    put('procedures-title', treatment.proceduresTitle || 'Procedimentos realizados');
    treatment.procedures.forEach(procedure => byId('procedures-list').append(element('li', procedure)));
    byId('procedures-section').hidden = false;
  }

  // 04. Contact: transfer to WhatsApp only on click, without collecting patient data on this page.
  const message = 'Olá, gostaria de saber mais sobre ' + treatment.name + ' e agendar uma avaliação.';
  document.querySelectorAll('.booking').forEach(link => {
    link.href = 'https://wa.me/556993282228?text=' + encodeURIComponent(message);
  });

  // 05. Professional names, qualifications, registration and optional institutional link.
  const people = byId('treatment-people');
  if (treatment.professionals?.length) {
    treatment.professionals.forEach(([name, area, cro, bio]) => {
      const article = element('article', undefined, 'treatment-person');
      article.append(element('h3', name), element('p', area), element('small', 'CRO/RO ' + cro));
      if (bio) article.append(element('p', bio, 'professional-bio'));
      if (cro === '3147') {
        const link = element('a', 'Conhecer mais sobre o profissional ↗', 'professional-reel');
        link.href = 'https://www.instagram.com/reel/DQH2hJ2iUSm/';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Conhecer mais sobre o Dr. Samuel no Instagram (abre em nova aba)');
        const wrap = element('div', undefined, 'professional-reel-wrap');
        wrap.append(link);
        article.append(wrap);
      }
      people.append(article);
    });
  } else {
    byId('team-fallback').hidden = false;
  }

  // 06. Optional treatment illustrations: only local media paths, with descriptive alternative text.
  // Before inserting patient images or clinical material, obtain the clinic's ethics/privacy approval.
  const imageGrid = byId('treatment-gallery').querySelector('.treatment-image-grid');
  const images = Array.isArray(treatment.images) ? treatment.images : [];
  images.filter(item => item && typeof item.src === 'string' && /^media\/[a-zA-Z0-9._-]+\.(webp|jpg|jpeg|png|avif)$/i.test(item.src) && typeof item.alt === 'string' && item.alt.trim()).forEach(item => {
    const figure = element('figure');
    const image = element('img');
    image.src = item.src;
    image.alt = item.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    figure.append(image);
    if (item.caption) figure.append(element('figcaption', item.caption));
    imageGrid.append(figure);
  });
  if (imageGrid.children.length) byId('treatment-gallery').hidden = false;

  // 07. Show age-specific material and reveal the completed page.
  if (id === 'ortodontia-infantil') byId('child-content').hidden = false;
  byId('detail').hidden = false;
})();
