(() => {
  const home = document.getElementById('home');
  const repos = document.getElementById('repository-view');
  const homeLink = document.querySelector('.home-link');
  const heading = repos.querySelector('h1');
  const title = document.title;
  let loaded = false;

  async function loadRepositories() {
    // The HTML includes a verified snapshot for offline use and rate-limited requests.
    const response = await fetch('https://api.github.com/users/leemoscow19-source/repos?sort=updated&per_page=100', {
      credentials: 'omit', referrerPolicy: 'no-referrer'
    });
    if (!response.ok) return;
    const items = await response.json();
    if (!Array.isArray(items)) return;
    const list = document.createDocumentFragment();
    for (const repo of items) {
      if (['sss27','leemoscow19-source'].includes(repo.name) || repo.private || !/^[a-zA-Z0-9._-]+$/.test(repo.name)) continue;
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.textContent = ['SSS','portfolio'].includes(repo.name) ? 'Личный сайт' : repo.name;
      link.href = 'https://github.com/leemoscow19-source/' + encodeURIComponent(repo.name);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      if (repo.description) {
        const description = document.createElement('small');
        description.textContent = repo.description;
        link.append(description);
      }
      row.append(link);
      list.append(row);
    }
    if (!list.childElementCount) {
      const empty = document.createElement('li');
      empty.textContent = 'Публичных репозиториев пока нет.';
      list.append(empty);
    }
    document.getElementById('repo-list').replaceChildren(list);
    loaded = true;
  }

  function navigate() {
    const showRepos = location.hash === '#repos';
    document.querySelector('dialog[open]')?.close();
    home.hidden = showRepos;
    repos.hidden = !showRepos;
    homeLink.hidden = !showRepos;
    document.querySelector('nav [data-projects]').hidden = showRepos;
    document.querySelector('nav a[href="#repos"]').hidden = showRepos;
    document.title = showRepos ? 'GitHub — leemoscow' : title;
    if (showRepos && !loaded) loadRepositories().catch(() => {});
    window.scrollTo(0, 0);
    (showRepos ? heading : document.querySelector('.brand')).focus({preventScroll:true});
  }
  window.addEventListener('hashchange', navigate);
  if (location.hash === '#repos') navigate();
})();
