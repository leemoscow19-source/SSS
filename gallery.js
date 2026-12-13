(() => {
  const dialog = document.querySelector('dialog');
  const get = id => document.getElementById(id);
  const title = get('project-title');
  const gallery = get('gallery');
  const back = get('back');

  function renderProject(project) {
    const card = get('project').content.cloneNode(true);
    const preview = card.querySelector('.preview');
    preview.href = card.querySelector('.visit').href = project.url;
    preview.setAttribute('aria-label', 'Открыть сайт «' + project.title + '»');
    const image = preview.querySelector('img');
    image.alt = 'Главная страница проекта «' + project.title + '»';
    image.src = project.image;
    card.querySelector('h3').textContent = project.title;
    card.querySelector('p').textContent = project.description;
    const reviews = project.reviews || [];
    const panel = card.querySelector('details');
    if (!reviews.length) {
      const note = document.createElement('p');
      note.textContent = 'Отзывов пока нет.';
      panel.append(note);
    } else {
      panel.querySelector('summary').textContent = 'Отзывы (' + reviews.length + ')';
      for (const review of reviews) {
        const quote = document.createElement('blockquote');
        quote.textContent = review.text;
        if (review.author || review.source) {
          const cite = document.createElement('cite');
          cite.textContent = review.author || '';
          if (review.source) {
            const link = document.createElement('a');
            link.textContent = 'Источник';
            link.target = '_blank';
            link.rel = 'noopener';
            link.href = review.source;
            cite.append(' ', link);
          }
          quote.append(cite);
        }
        panel.append(quote);
      }
    }
    gallery.append(card);
    get('empty').hidden = true;
  }
  function showGallery(open) {
    get('options').hidden = open;
    gallery.hidden = back.hidden = !open;
    dialog.scrollTop = 0;
    if (dialog.open) (open ? title : get('browse')).focus({preventScroll:true});
  }
  for (const btn of document.querySelectorAll('[data-projects]')) {
    btn.addEventListener('click', () => {
      showGallery(false);
      dialog.showModal();
    });
  }
  get('browse').onclick = () => showGallery(true);
  back.onclick = () => showGallery(false);
  get('close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
  (window.portfolioProjects || []).forEach(renderProject);
})();
