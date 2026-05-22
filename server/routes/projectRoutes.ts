// Path: server/routes/projectRoutes.ts
import { Router } from 'express';
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projectController.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const projectRouter = Router();

projectRouter.use(authenticate);

projectRouter.get('/', getProjects);
projectRouter.get('/:id', getProjectById);
projectRouter.post('/', authorize(['ADMIN', 'MANAGER']), createProject);
projectRouter.put('/:id', authorize(['ADMIN', 'MANAGER', 'ENGINEER']), updateProject);
projectRouter.delete('/:id', authorize(['ADMIN']), deleteProject);
