(() => {
  const dialog = document.getElementById('contact');
  const copy = document.getElementById('copy-handle');
  const handle = document.getElementById('handle');
  document.getElementById('discuss').onclick = () => {
    copy.textContent = 'Скопировать ник';
    dialog.showModal();
  };
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(handle.textContent);
      copy.textContent = 'Ник скопирован';
    } catch {
      window.getSelection()?.selectAllChildren(handle);
      copy.textContent = 'Скопируйте выделенный ник';
    }
  };
})();
