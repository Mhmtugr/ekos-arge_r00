// Path: server/routes/phaseRoutes.ts
import { Router } from 'express';
import { getPhases, createPhase, updatePhase, deletePhase } from '../controllers/phaseController.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const phaseRouter = Router();

phaseRouter.use(authenticate);

phaseRouter.get('/', getPhases);
phaseRouter.post('/', authorize(['ADMIN', 'MANAGER']), createPhase);
phaseRouter.put('/:id', authorize(['ADMIN', 'MANAGER', 'ENGINEER']), updatePhase);
phaseRouter.delete('/:id', authorize(['ADMIN', 'MANAGER']), deletePhase);
