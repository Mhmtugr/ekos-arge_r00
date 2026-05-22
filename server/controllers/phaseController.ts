// Path: server/controllers/phaseController.ts
import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { phaseCreateSchema, phaseUpdateSchema } from '../schemas/index.js';
import { AppError } from '../utils/AppError.js';

export const getPhases = async (req: Request, res: Response) => {
  const phases = await prisma.projectPhase.findMany();
  res.json({ success: true, data: phases });
};

export const createPhase = async (req: Request, res: Response) => {
  const data = phaseCreateSchema.parse(req.body);
  const phase = await prisma.projectPhase.create({ 
    data: data as any 
  });
  res.status(201).json({ success: true, message: 'Phase created successfully', data: phase });
};

export const updatePhase = async (req: Request, res: Response) => {
  const data = phaseUpdateSchema.parse(req.body);
  const phase = await prisma.projectPhase.update({
    where: { id: req.params.id },
    data,
  });
  res.json({ success: true, message: 'Phase updated successfully', data: phase });
};

export const deletePhase = async (req: Request, res: Response) => {
  await prisma.projectPhase.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Phase deleted successfully' });
};
