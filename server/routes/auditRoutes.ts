// Path: server/routes/auditRoutes.ts
import { Router } from 'express';
import { getAuditLogs } from '../controllers/auditController.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const auditRouter = Router();

auditRouter.use(authenticate);

auditRouter.get('/', authorize(['ADMIN']), getAuditLogs);
