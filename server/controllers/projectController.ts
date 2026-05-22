// Path: server/controllers/projectController.ts
import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { projectCreateSchema, projectUpdateSchema } from '../schemas/index.js';
import { AppError } from '../utils/AppError.js';

export const getProjects = async (req: Request, res: Response) => {
  const projects = await prisma.project.findMany({
    include: { 
      phases: true, 
      technicalTests: true 
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: projects });
};

export const getProjectById = async (req: Request, res: Response) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { 
      phases: { include: { assignee: { select: { id: true, name: true } } }, orderBy: { createdAt: 'asc' } }, 
      technicalTests: true 
    },
  });
  if (!project) throw new AppError('Project not found', 404);
  res.json({ success: true, data: project });
};


export const createProject = async (req: Request, res: Response) => {
  const data = projectCreateSchema.parse(req.body);
  const project = await prisma.project.create({ data: data as any });
  res.status(201).json({ success: true, message: 'Project created successfully', data: project });
};

export const updateProject = async (req: Request, res: Response) => {
  const data = projectUpdateSchema.parse(req.body);
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: data as any,
  });
  res.json({ success: true, message: 'Project updated successfully', data: project });
};

export const deleteProject = async (req: Request, res: Response) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Project deleted successfully' });
};
