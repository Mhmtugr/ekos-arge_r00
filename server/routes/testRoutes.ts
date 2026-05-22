// Path: server/routes/testRoutes.ts
import { Router } from 'express';
import { getTests, createTest, updateTest, deleteTest } from '../controllers/testController.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const testRouter = Router();

testRouter.use(authenticate);

testRouter.get('/', getTests);
testRouter.post('/', authorize(['ADMIN', 'MANAGER', 'ENGINEER']), createTest);
testRouter.put('/:id', authorize(['ADMIN', 'MANAGER', 'ENGINEER']), updateTest);
testRouter.delete('/:id', authorize(['ADMIN', 'MANAGER']), deleteTest);
