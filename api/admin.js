import { authUser, cors, fail, supabase } from './_lib/core.js';

export default async function handler(req, res) {
  if (!cors(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const user = await authUser(req);
    if (!user || user.email?.toLowerCase() !== process.env.ADMIN_EMAIL?.toLowerCase()) return res.status(403).json({ error: 'Forbidden' });
    const rows = await supabase('/rest/v1/interactions?select=id,created_at,kind,question,answer,source_ids,language,remote,user_id,session_hash&order=created_at.desc&limit=200');
    const visitors = await supabase('/rest/v1/visitors?select=user_id,email,name,title,first_session_hash&limit=1000');
    const byId = Object.fromEntries(visitors.map(v => [v.user_id, v]));
    const bySession = Object.fromEntries(visitors.map(v => [v.first_session_hash, v]));
    res.status(200).json({ interactions: rows.map(row => ({ ...row, visitor: byId[row.user_id] || bySession[row.session_hash] || null })) });
  } catch (error) { fail(res, error); }
}
