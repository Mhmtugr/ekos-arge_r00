// Path: server/controllers/testController.ts
import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { testCreateSchema, testUpdateSchema } from '../schemas/index.js';

export const getTests = async (req: Request, res: Response) => {
  const tests = await prisma.technicalTest.findMany();
  res.json(tests);
};

export const createTest = async (req: Request, res: Response) => {
  const data = testCreateSchema.parse(req.body);
  const test = await prisma.technicalTest.create({ data });
  res.status(201).json(test);
};

export const updateTest = async (req: Request, res: Response) => {
  const data = testUpdateSchema.parse(req.body);
  const test = await prisma.technicalTest.update({
    where: { id: req.params.id },
    data,
  });
  res.json(test);
};

export const deleteTest = async (req: Request, res: Response) => {
  await prisma.technicalTest.delete({ where: { id: req.params.id } });
  res.status(204).send();
};
