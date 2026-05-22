// Path: server/controllers/auditController.ts
import { Request, Response } from 'express';
import { prisma } from '../prisma.js';
import { AppError } from '../utils/AppError.js';

export const getAuditLogs = async (req: Request, res: Response) => {
  const logs = await prisma.auditLog.findMany({
    include: { user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: logs });
};

