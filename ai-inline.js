document.addEventListener('DOMContentLoaded', () => {
  const chatPanel = document.querySelector('#ai-chat-panel');
  const chatLaunchers = [...document.querySelectorAll('[data-ai-open]')];
  const closeChat = document.querySelector('[data-ai-close]');
  const chatQuestion = document.querySelector('#ai-question');
  const chatTabs = [...document.querySelectorAll('[data-ai-chat-tab]')];
  const chatResize = document.querySelector('.ai-chat-resize');
  const chatViews = {
    ask: document.querySelector('#ai-chat-ask'),
    match: document.querySelector('#ai-chat-match'),
    book: document.querySelector('#ai-chat-book')
  };
  const chatCompose = document.querySelector('.ai-chat-compose');
  let chatOpener = null;
  let chatWidth = 430;
  function setChatMode(mode) {
    chatPanel.dataset.mode = mode;
    const titles = document.documentElement.lang === 'en'
      ? { ask: 'Ask about my work', match: 'Match a role', book: 'Book a meeting' }
      : { ask: '経歴について聞く', match: '求人票とのマッチ', book: 'オンラインで相談' };
    chatPanel.querySelector('#ai-chat-title').textContent = titles[mode];
    chatTabs.forEach(tab => {
      const active = tab.dataset.aiChatTab === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    Object.entries(chatViews).forEach(([name, view]) => { if (view) view.hidden = name !== mode; });
    if (chatCompose) chatCompose.hidden = mode !== 'ask';
  }
  function setChatWidth(width) {
    chatWidth = Math.max(360, Math.min(720, window.innerWidth - 48, width));
    chatPanel.style.setProperty('--ai-chat-width', `${chatWidth}px`);
    chatResize?.setAttribute('aria-valuenow', String(Math.round(chatWidth)));
  }
  function setChatOpen(open, opener) {
    if (!chatPanel) return;
    if (open) {
      chatOpener = opener || document.activeElement;
      setChatMode(opener?.dataset.aiMode || 'ask');
    }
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
  chatTabs.forEach(tab => tab.addEventListener('click', () => setChatMode(tab.dataset.aiChatTab)));
  chatResize?.addEventListener('pointerdown', event => {
    if (window.innerWidth <= 700) return;
    chatResize.setPointerCapture(event.pointerId);
    chatResize.classList.add('is-dragging');
  });
  chatResize?.addEventListener('pointermove', event => {
    if (!chatResize.hasPointerCapture(event.pointerId)) return;
    setChatWidth(window.innerWidth - event.clientX - 24);
  });
  chatResize?.addEventListener('pointerup', event => {
    if (chatResize.hasPointerCapture(event.pointerId)) chatResize.releasePointerCapture(event.pointerId);
    chatResize.classList.remove('is-dragging');
  });
  chatResize?.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setChatWidth(chatWidth + (event.key === 'ArrowLeft' ? 20 : -20));
    }
  });
  window.addEventListener('resize', () => setChatWidth(chatWidth));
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
