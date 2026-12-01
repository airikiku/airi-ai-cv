document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.ai-inline').forEach(section => {
    const tabs = [...section.querySelectorAll('.ai-inline-tab')];
    const panels = [...section.querySelectorAll('.ai-inline-panel')];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab)));
      panels.forEach(panel => panel.classList.toggle('is-active', panel.id === tab.getAttribute('aria-controls')));
    }));
    section.querySelectorAll('[data-ai-verify-toggle]').forEach(button => button.addEventListener('click', () => {
      const target = section.querySelector('#' + button.getAttribute('aria-controls'));
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      target?.classList.toggle('is-visible', !expanded);
    }));
    section.querySelectorAll('[data-ai-preview-submit]').forEach(button => button.addEventListener('click', () => {
      const note = button.parentElement.querySelector('.ai-inline-preview-note');
      if (note) note.textContent = button.dataset.previewMessage || '';
    }));
  });
});
