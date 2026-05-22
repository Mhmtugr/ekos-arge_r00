// Path: server/routes/userRoutes.ts
import { Router } from 'express';
import { getUsers, getUserById, createUser, updateUser, deleteUser } from '../controllers/userController.js';
import { authenticate, authorize } from '../middleware/auth.js';

export const userRouter = Router();

userRouter.use(authenticate);

userRouter.get('/', authorize(['ADMIN', 'MANAGER']), getUsers);
userRouter.get('/:id', authorize(['ADMIN', 'MANAGER']), getUserById);
userRouter.post('/', authorize(['ADMIN']), createUser);
userRouter.put('/:id', authorize(['ADMIN']), updateUser);
userRouter.delete('/:id', authorize(['ADMIN']), deleteUser);
