import { authUser, bad, cors, fail, sessionHash, supabase } from './_lib/core.js';

const personalDomains = new Set(['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.co.jp', 'outlook.com', 'hotmail.com', 'live.com', 'icloud.com', 'me.com', 'qq.com', '163.com', 'proton.me', 'protonmail.com']);

export default async function handler(req, res) {
  if (!cors(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { action, email, name, title, code, session } = req.body || {};
    const visitor = sessionHash(session);
    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || normalizedEmail.length > 254) throw bad('Enter a valid work email.');
    if (personalDomains.has(normalizedEmail.split('@')[1]) && normalizedEmail !== process.env.ADMIN_EMAIL?.toLowerCase()) throw bad('Please use your work email address.');
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120) throw bad('Please enter your name.');
    if (title && (typeof title !== 'string' || title.length > 120)) throw bad('Job title is too long.');
    if (action === 'request') {
      await supabase('/auth/v1/otp', { method: 'POST', service: false, body: { email: normalizedEmail, create_user: true } });
      return res.status(200).json({ sent: true });
    }
    if (action !== 'verify' || !/^\d{6,8}$/.test(String(code || ''))) throw bad('Enter the email verification code.');
    const verified = await supabase('/auth/v1/verify', { method: 'POST', service: false, body: { email: normalizedEmail, token: code, type: 'email' } });
    if (!verified.access_token) throw bad('The code could not be verified.');
    const user = await authUser({ headers: { authorization: `Bearer ${verified.access_token}` } });
    if (!user || user.email?.toLowerCase() !== normalizedEmail) throw bad('Email verification failed.');
    await supabase('/rest/v1/visitors?on_conflict=user_id', { method: 'POST', prefer: 'resolution=merge-duplicates', body: { user_id: user.id, email: normalizedEmail, name: name.trim(), title: title?.trim() || null, first_session_hash: visitor } });
    res.status(200).json({ accessToken: verified.access_token, refreshToken: verified.refresh_token, expiresIn: verified.expires_in });
  } catch (error) { fail(res, error); }
}
