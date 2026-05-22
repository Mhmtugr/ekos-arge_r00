// Path: server/controllers/userController.ts
import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma.js';
import { userCreateSchema, userUpdateSchema } from '../schemas/index.js';
import { AppError } from '../utils/AppError.js';

export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({ 
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ success: true, data: users });
};

export const getUserById = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ 
    where: { id: req.params.id }, 
    select: { id: true, email: true, name: true, role: true, createdAt: true, updatedAt: true }
  });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
};

export const createUser = async (req: Request, res: Response) => {
  const data = userCreateSchema.parse(req.body);
  const hashedPassword = await bcrypt.hash(data.password, 10);
  
  const user = await prisma.user.create({
    data: { ...data, password: hashedPassword },
    select: { id: true, email: true, name: true, role: true, createdAt: true }
  });
  
  res.status(201).json({ success: true, message: 'User created successfully', data: user });
};

export const updateUser = async (req: Request, res: Response) => {
  const data = userUpdateSchema.parse(req.body);
  
  const updateData: any = { ...data };
  if ('password' in req.body && req.body.password) {
    updateData.password = await bcrypt.hash(req.body.password, 10);
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: updateData,
    select: { id: true, email: true, name: true, role: true, updatedAt: true }
  });
  
  res.json({ success: true, message: 'User updated successfully', data: user });
};

export const deleteUser = async (req: Request, res: Response) => {
  if ((req as any).user.id === req.params.id) {
    throw new AppError('You cannot delete your own account', 403);
  }
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted successfully' });
};

