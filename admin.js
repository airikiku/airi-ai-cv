const $ = id => document.getElementById(id);
const config = window.AIRI_AI_CONFIG || {};
let token = sessionStorage.getItem('airi-admin-token') || '';
const session = crypto.randomUUID();
async function request(path, method = 'GET', body) {
  if (!config.apiBase && location.hostname.endsWith('github.io')) throw new Error('管理APIの接続準備中です。');
  const response = await fetch(`${(config.apiBase || location.origin).replace(/\/$/, '')}/api/${path}`, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body && JSON.stringify(body) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || '通信に失敗しました。');
  return data;
}
function render(rows) {
  const root = $('records'); root.replaceChildren();
  if (!rows.length) { root.textContent = '記録はまだありません。'; return; }
  for (const row of rows) {
    const article = document.createElement('article'); article.className = 'panel'; article.style.cssText = 'padding:25px;margin-bottom:15px';
    const h = document.createElement('h3'); h.textContent = `${row.kind === 'match' ? '求人票照合' : '質問'} · ${new Date(row.created_at).toLocaleString('ja-JP')}`; article.append(h);
    const contact = document.createElement('p'); contact.textContent = row.visitor ? `${row.visitor.name} · ${row.visitor.email}${row.visitor.title ? ` · ${row.visitor.title}` : ''}` : '未確認の訪問者'; article.append(contact);
    const question = document.createElement('p'); question.textContent = `入力：${row.question}`; article.append(question);
    const answer = document.createElement('pre'); answer.textContent = row.answer; answer.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.7 sans-serif'; article.append(answer);
    root.append(article);
  }
}
async function load() { try { const data = await request('admin'); render(data.interactions); $('login-status').textContent = ''; } catch (error) { $('login-status').textContent = error.message; } }
$('send-admin-code').addEventListener('click', async () => {
  if (!$('admin-email').reportValidity() || !$('admin-name').reportValidity()) return;
  try { await request('otp', 'POST', { action: 'request', email: $('admin-email').value, name: $('admin-name').value, session }); $('admin-code-area').hidden = false; $('login-status').textContent = '確認コードを送信しました。'; } catch (error) { $('login-status').textContent = error.message; }
});
$('verify-admin-code').addEventListener('click', async () => {
  try { const data = await request('otp', 'POST', { action: 'verify', email: $('admin-email').value, name: $('admin-name').value, code: $('admin-code').value, session }); token = data.accessToken; sessionStorage.setItem('airi-admin-token', token); await load(); } catch (error) { $('login-status').textContent = error.message; }
});
$('refresh').addEventListener('click', load);
if (token) load();
