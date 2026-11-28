import type { VercelRequest, VercelResponse } from '@vercel/node';
import { listSlots } from './_store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const slots = await listSlots();
    res.status(200).json({ slots });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to load appointment slots.',
    });
  }
}
