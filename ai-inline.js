document.addEventListener('DOMContentLoaded', () => {
  const chatPanel = document.querySelector('#ai-chat-panel');
  const chatLaunchers = [...document.querySelectorAll('[data-ai-open]')];
  const closeChat = document.querySelector('[data-ai-close]');
  const chatQuestion = document.querySelector('#ai-question');
  let chatOpener = null;
  function setChatOpen(open, opener) {
    if (!chatPanel) return;
    if (open) chatOpener = opener || document.activeElement;
    chatPanel.classList.toggle('is-open', open);
    chatPanel.setAttribute('aria-hidden', String(!open));
    chatPanel.inert = !open;
    chatLaunchers.forEach(button => button.setAttribute('aria-expanded', String(open)));
    document.body.classList.toggle('ai-chat-open', open);
    if (open) chatQuestion?.focus({ preventScroll: true });
    else if (chatOpener?.isConnected) chatOpener.focus({ preventScroll: true });
  }
  chatLaunchers.forEach(button => button.addEventListener('click', event => {
    if (button.tagName === 'A') event.preventDefault();
    setChatOpen(true, button);
  }));
  closeChat?.addEventListener('click', () => setChatOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chatPanel?.classList.contains('is-open')) setChatOpen(false);
  });
  document.querySelectorAll('.ai-inline').forEach(section => {
    const tabs = [...section.querySelectorAll('.ai-inline-tab')];
    const panels = [...section.querySelectorAll('.ai-inline-panel')];
    tabs.forEach(tab => tab.addEventListener('click', () => {
      tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab)));
      panels.forEach(panel => panel.classList.toggle('is-active', panel.id === tab.getAttribute('aria-controls')));
    }));
  });
  document.querySelectorAll('[data-ai-verify-toggle]').forEach(button => button.addEventListener('click', () => {
      const target = document.getElementById(button.getAttribute('aria-controls'));
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      target?.classList.toggle('is-visible', !expanded);
    }));
  document.querySelectorAll('[data-ai-preview-submit]').forEach(button => button.addEventListener('click', () => {
      const note = button.closest('.ai-inline-form, .ai-chat-compose')?.querySelector('.ai-inline-preview-note');
      if (note) note.textContent = button.dataset.previewMessage || '';
    }));
});
