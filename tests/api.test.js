import test from 'node:test';
import assert from 'node:assert/strict';
import ask from '../api/ask.js';
import otp from '../api/otp.js';

const session = '12345678-1234-1234-1234-123456789012';
const response = () => ({ statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(n) { this.statusCode = n; return this; }, json(value) { this.body = value; return this; }, end() { return this; } });
const originalFetch = global.fetch;

test('fourth anonymous question requires email verification without calling AI', async () => {
  process.env.SUPABASE_URL = 'https://test.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test';
  process.env.SUPABASE_ANON_KEY = 'test';
  let aiCalls = 0;
  global.fetch = async url => {
    if (url.includes('claim_guest_question')) return new Response(JSON.stringify({ allowed: false }), { status: 200 });
    if (url.includes('openai')) aiCalls++;
    return new Response('{}', { status: 200 });
  };
  try {
    const res = response();
    await ask({ method: 'POST', headers: { origin: 'https://airikiku.github.io' }, body: { question: 'What did Airi do at Ipsos?', session } }, res);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.code, 'VERIFY_REQUIRED');
    assert.equal(aiCalls, 0);
  } finally { global.fetch = originalFetch; }
});

test('personal email is rejected for visitor verification', async () => {
  const res = response();
  await otp({ method: 'POST', headers: { origin: 'https://airikiku.github.io' }, body: { action: 'request', email: 'visitor@gmail.com', name: 'Visitor', session } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /work email/);
});

test('answer cites a public career source and logs the exchange', async () => {
  process.env.OPENAI_API_KEY = 'test';
  const calls = [];
  global.fetch = async (url, options = {}) => {
    calls.push({ url, options });
    if (url.includes('claim_guest_question')) return new Response(JSON.stringify({ allowed: true }), { status: 200 });
    if (url.includes('openai.com')) return new Response(JSON.stringify({ status: 'completed', output: [{ content: [{ type: 'output_text', text: 'Airi managed research projects. [ipsos]' }] }] }), { status: 200 });
    if (url.includes('guest_sessions?')) return new Response(JSON.stringify([{ question_count: 1 }]), { status: 200 });
    return new Response('{}', { status: 201 });
  };
  try {
    const res = response();
    await ask({ method: 'POST', headers: { origin: 'https://airikiku.github.io' }, body: { question: 'What did Airi do at Ipsos?', session, lang: 'en' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.remaining, 2);
    assert.deepEqual(res.body.sources.map(s => s.id), ['ipsos']);
    assert.equal(JSON.parse(calls.find(c => c.url.includes('openai.com')).options.body).store, false);
    assert.equal(JSON.parse(calls.find(c => c.url.includes('/interactions')).options.body).source_ids[0], 'ipsos');
  } finally { global.fetch = originalFetch; }
});
