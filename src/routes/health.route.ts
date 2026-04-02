import { Router } from 'express';
import { getDb } from '../database/connection.js';
import { asyncHandler } from '../middleware/async-handler.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const db = getDb();
    const adminDb = db.admin();

    let dbStatus = 'unknown';
    try {
      await adminDb.ping();
      dbStatus = 'connected';
    } catch {
      dbStatus = 'disconnected';
    }

    res.json({
      success: true,
      data: {
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: dbStatus,
      },
    });
  }),
);

export default router;
