import { createHash } from 'node:crypto';
import knowledge from './knowledge.json' with { type: 'json' };

const required = name => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};

export function cors(req, res) {
  const origin = req.headers.origin;
  const allowed = process.env.ALLOWED_ORIGIN || 'https://airikiku.github.io';
  if (origin && origin !== allowed && !origin.startsWith('http://localhost:')) {
    res.status(403).json({ error: 'Origin not allowed' });
    return false;
  }
  res.setHeader('Access-Control-Allow-Origin', origin || allowed);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.status(204).end(); return false; }
  return true;
}

export function fail(res, error) {
  if (!error.status || error.status >= 500) console.error(error);
  res.status(error.status || 500).json({ error: error.publicMessage || 'Service unavailable. Please try again later.' });
}

export function bad(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  error.publicMessage = message;
  return error;
}

export async function supabase(path, { method = 'GET', body, service = true, token, prefer } = {}) {
  const key = required(service ? 'SUPABASE_SERVICE_ROLE_KEY' : 'SUPABASE_ANON_KEY');
  const response = await fetch(`${required('SUPABASE_URL')}${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${token || key}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(prefer ? { Prefer: prefer } : {})
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('Supabase', response.status, result);
    if (response.status === 429) throw bad('Too many requests. Please try later.', 429);
    if (path === '/auth/v1/verify' && response.status < 500) throw bad('The code is incorrect or expired. Please request a new one.');
    throw bad('Data service unavailable.', 503);
  }
  return result;
}

export async function authUser(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /i, '');
  if (!token) return null;
  try { return await supabase('/auth/v1/user', { service: false, token }); }
  catch { return null; }
}

export function sessionHash(value) {
  if (typeof value !== 'string' || !/^[a-f0-9-]{36,64}$/i.test(value)) throw bad('Invalid browser session.');
  return createHash('sha256').update(value).digest('hex');
}

export function careerContext(lang = 'ja') {
  const rows = knowledge[lang === 'en' ? 'en' : 'ja'];
  return rows.map(({ id, name, date, role, place, summary, evidence }) =>
    `[${id}] ${name} | ${date} | ${role} | ${place}\n${summary}\n${evidence.map(x => `- ${x}`).join('\n')}`).join('\n\n');
}

export const sourceLinks = knowledge.ja.map(({ id, name }) => ({ id, name, url: `https://airikiku.github.io/airi-cv/#experience-${id}` }));

export async function openai(instructions, input, json = false) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${required('OPENAI_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', instructions,
      input, max_output_tokens: 1100, store: false,
      ...(json ? { text: { format: { type: 'json_object' } } } : {}) })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.status === 'incomplete') { console.error('OpenAI', response.status, data); throw bad('AI service is temporarily unavailable.', 503); }
  const output = (data.output || []).flatMap(item => item.content || []).filter(part => part.type === 'output_text').map(part => part.text).join('\n').trim();
  if (!output) throw bad('AI service returned no answer. Please retry.', 503);
  return output;
}

export function matchedSourceIds(text) {
  return sourceLinks.filter(source => text.includes(`[${source.id}]`)).map(source => source.id);
}
