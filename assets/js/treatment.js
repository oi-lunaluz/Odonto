/* Officedente | renderização das páginas de especialidades. */
'use strict';

(() => {
  // 01. Identifica a especialidade solicitada e preserva o link antigo de clareamento.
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

  // 02. Conteúdo aprovado pela clínica; textContent impede a interpretação de texto como HTML.
  document.title = treatment.name + ' | Officedente';
  put('name', treatment.name);
  put('summary', treatment.summary);
  put('description', treatment.description);
  treatment.steps.forEach((step, index) => {
    const item = element('li');
    item.append(element('span', String(index + 1).padStart(2, '0')), document.createTextNode(step));
    byId('steps').append(item);
  });

  // 03. Procedimentos e tratamentos opcionais.
  if (Array.isArray(treatment.procedures) && treatment.procedures.length) {
    put('procedures-title', treatment.proceduresTitle || 'Procedimentos realizados');
    treatment.procedures.forEach(procedure => byId('procedures-list').append(element('li', procedure)));
    byId('procedures-section').hidden = false;
  }

  // 04. Contato: direciona ao WhatsApp apenas ao clicar, sem coletar dados nesta página.
  const message = 'Olá, gostaria de saber mais sobre ' + treatment.name + ' e agendar uma avaliação.';
  document.querySelectorAll('.booking').forEach(link => {
    link.href = 'https://wa.me/5569993282228?text=' + encodeURIComponent(message);
  });

  // 05. Nomes, qualificações, registros e links profissionais.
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

  // 06. Ilustrações opcionais: arquivos locais com texto alternativo descritivo.
  // Antes de inserir imagens clínicas, obter aprovação ética e de privacidade da clínica.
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

  // 07. Exibe conteúdo infantil quando aplicável e libera a página pronta.
  if (id === 'ortodontia-infantil') byId('child-content').hidden = false;
  byId('detail').hidden = false;
})();
