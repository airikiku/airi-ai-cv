const $ = id => document.getElementById(id);
const config = window.AIRI_AI_CONFIG || {};
const english = document.documentElement.lang === 'en';
const tr = (ja, en) => english ? en : ja;
const sessionKey = 'airi-ai-session';
let session = localStorage.getItem(sessionKey);
if (!session) { session = crypto.randomUUID(); localStorage.setItem(sessionKey, session); }
let accessToken = sessionStorage.getItem('airi-ai-token') || '';
let pendingQuestion = '';

const api = async (path, body) => {
  if (!config.apiBase && location.hostname.endsWith('github.io')) throw new Error(tr('AI機能の接続準備中です。後ほどお試しください。', 'AI features are being connected. Please try again later.'));
  const base = (config.apiBase || location.origin).replace(/\/$/, '');
  const response = await fetch(`${base}/api/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data.error || tr('通信に失敗しました。', 'The request failed.')); error.code = data.code; throw error; }
  return data;
};

function renderSources(container, sources) {
  if (!sources?.length) return;
  const div = document.createElement('div'); div.className = 'sources';
  for (const source of sources) {
    const link = document.createElement('a'); link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = `↗ ${source.name}`; div.append(link);
  }
  container.append(div);
}
function bubble(kind, text, sources = []) {
  const element = document.createElement('div'); element.className = `bubble ${kind}`; element.textContent = text;
  renderSources(element, sources); $('conversation').append(element); $('conversation').scrollTop = $('conversation').scrollHeight;
}
async function ask(question) {
  $('ask-status').textContent = tr('回答を作成しています…', 'Preparing an answer…');
  $('ask-form').querySelector('button').disabled = true;
  try {
    const data = await api('ask', { question, session, lang: english ? 'en' : 'ja' });
    bubble('user', question); bubble('answer', data.answer, data.sources);
    $('question').value = ''; pendingQuestion = '';
    $('remaining').textContent = data.remaining === null ? tr('メール確認済み', 'Email verified') : tr(`登録不要の残り ${data.remaining} 問`, `${data.remaining} questions without signup left`);
    $('ask-status').textContent = '';
  } catch (error) {
    if (error.code === 'VERIFY_REQUIRED') { pendingQuestion = question; $('verify-dialog').showModal(); $('ask-status').textContent = tr('質問を続けるにはメール確認が必要です。', 'Verify your work email to continue.'); }
    else $('ask-status').textContent = error.message;
  } finally { $('ask-form').querySelector('button').disabled = false; }
}

$('ask-form').addEventListener('submit', event => { event.preventDefault(); const text = $('question').value.trim(); if (text) ask(text); });
document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => { $('question').value = button.dataset.prompt; $('question').focus(); location.hash = 'ask'; }));
$('close-dialog').addEventListener('click', () => $('verify-dialog').close());
$('language').textContent = english ? 'JP' : 'EN'; $('language').addEventListener('click', () => { location.href = english ? 'ai.html' : 'ai-en.html'; });
if (config.bookingUrl) { $('booking-link').href = config.bookingUrl; $('booking-link').hidden = false; $('booking-pending').hidden = true; }
if (config.apiBase || !location.hostname.endsWith('github.io')) {
  fetch(`${(config.apiBase || location.origin).replace(/\/$/, '')}/api/status?session=${encodeURIComponent(session)}`, { headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {} })
    .then(response => response.ok ? response.json() : null)
    .then(data => { if (data) $('remaining').textContent = data.remaining === null ? tr('メール確認済み', 'Email verified') : tr(`登録不要の残り ${data.remaining} 問`, `${data.remaining} questions without signup left`); })
    .catch(() => {});
}

function contact() { return { email: $('email').value.trim(), name: $('visitor-name').value.trim(), title: $('visitor-title').value.trim(), session }; }
$('send-code').addEventListener('click', async () => {
  if (!$('email').reportValidity() || !$('visitor-name').reportValidity()) return;
  $('send-code').disabled = true; $('verify-status').textContent = tr('確認メールを送っています…', 'Sending a verification email…');
  try { await api('otp', { action: 'request', ...contact() }); $('code-area').hidden = false; $('verify-status').textContent = tr('届いた確認コードを入力してください。', 'Enter the verification code from your email.'); }
  catch (error) { $('verify-status').textContent = error.message; }
  finally { $('send-code').disabled = false; }
});
$('verify-code').addEventListener('click', async () => {
  $('verify-code').disabled = true; $('verify-status').textContent = tr('確認中…', 'Verifying…');
  try {
    const result = await api('otp', { action: 'verify', code: $('otp-code').value.trim(), ...contact() });
    accessToken = result.accessToken; sessionStorage.setItem('airi-ai-token', accessToken);
    $('verify-dialog').close(); $('remaining').textContent = tr('メール確認済み', 'Email verified'); $('verify-status').textContent = '';
    if (pendingQuestion) ask(pendingQuestion);
  } catch (error) { $('verify-status').textContent = error.message; }
  finally { $('verify-code').disabled = false; }
});

$('job-file').addEventListener('change', () => { $('file-name').textContent = $('job-file').files[0]?.name || ''; });
function base64(file) { return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(',')[1]); reader.onerror = reject; reader.readAsDataURL(file); }); }
const levelLabels = english ? { strong: 'Strong alignment', possible: 'Some alignment', limited: 'Limited alignment', uncertain: 'Insufficient evidence' } : { strong: '接点が多い', possible: '接点がある', limited: '接点は限定的', uncertain: '判断材料が不足' };
function renderMatch(data) {
  const root = $('match-result'); root.replaceChildren(); root.hidden = false;
  const h3 = document.createElement('h3'); h3.textContent = tr(`評価：${levelLabels[data.level] || levelLabels.uncertain}`, `Assessment: ${levelLabels[data.level] || levelLabels.uncertain}`); root.append(h3);
  const summary = document.createElement('p'); summary.textContent = data.summary || ''; root.append(summary);
  const section = (title, items, render) => { if (!items?.length) return; const heading = document.createElement('h4'); heading.textContent = title; root.append(heading); const ul = document.createElement('ul'); for (const item of items) { const li = document.createElement('li'); render(li, item); ul.append(li); } root.append(ul); };
  section(tr('経験に基づく強み', 'Evidence-backed strengths'), data.strengths, (li, item) => { li.textContent = item.claim; const source = data.sources.find(s => s.id === item.source_id); if (source) renderSources(li, [source]); });
  section(tr('確認が必要な点', 'Points to verify'), data.gaps, (li, item) => { li.textContent = item; });
  if (data.remote_note) { const p = document.createElement('p'); p.textContent = tr(`リモート勤務：${data.remote_note}`, `Remote work: ${data.remote_note}`); root.append(p); }
  section(tr('面談で確認したい質問', 'Questions for a meeting'), data.follow_up, (li, item) => { li.textContent = item; });
  root.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('match-form').addEventListener('submit', async event => {
  event.preventDefault();
  const button = $('match-form').querySelector('button[type="submit"]'); button.disabled = true; $('match-status').textContent = tr('求人票を分析しています…', 'Analyzing the job description…');
  try {
    const file = $('job-file').files[0];
    if (file && file.size > 2_000_000) throw new Error(tr('添付ファイルは2 MB以下にしてください。', 'The attachment must be 2 MB or smaller.'));
    const result = await api('match', { description: $('job-description').value.trim(), file: file ? { name: file.name, data: await base64(file) } : null, remote: document.querySelector('input[name="remote"]:checked')?.value, session, lang: english ? 'en' : 'ja' });
    renderMatch(result); $('match-status').textContent = '';
  } catch (error) { $('match-status').textContent = error.message; }
  finally { button.disabled = false; }
});
