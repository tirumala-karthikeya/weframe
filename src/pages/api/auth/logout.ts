import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // In a real application, you'd invalidate the session/token
    // For demo purposes, we'll just return success
    
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });

  } catch (error) {
    console.error('Logout failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
