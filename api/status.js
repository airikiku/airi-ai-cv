import { authUser, cors, fail, sessionHash, supabase } from './_lib/core.js';

export default async function handler(req, res) {
  if (!cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    if (await authUser(req)) return res.status(200).json({ remaining: null });
    const hash = sessionHash(req.query?.session);
    const rows = await supabase(`/rest/v1/guest_sessions?session_hash=eq.${hash}&select=question_count`);
    res.status(200).json({ remaining: Math.max(0, 3 - (rows[0]?.question_count || 0)) });
  } catch (error) { fail(res, error); }
}
