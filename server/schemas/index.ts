// Path: server/schemas/index.ts
import { z } from 'zod';

export const userCreateSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'VIEWER']).default('VIEWER'),
});

export const userUpdateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'VIEWER']).optional(),
  password: z.string().min(6).optional(),
});

export const projectCreateSchema = z.object({
  projectNo: z.string().min(1),
  title: z.string().min(1),
  type: z.string().default('DEFAULT'),
  requestedBy: z.string().optional().nullable(),
  managerId: z.string().uuid().optional().nullable(),
  startDate: z.string().min(1).transform((str) => new Date(str)),
  endDate: z.string().optional().nullable().transform((str) => /* @__PURE__ */ str ? new Date(str) : undefined),
  status: z.enum(['PLANLANIYOR', 'DEVAM_EDIYOR', 'TAMAMLANDI', 'IPTAL']).default('PLANLANIYOR'),
  priority: z.enum(['DUSUK', 'ORTA', 'YUKSEK', 'KRITIK']).default('ORTA'),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const phaseCreateSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1),
  assigneeId: z.string().uuid().optional().nullable(),
  startDate: z.string().optional().nullable().transform((str) => /* @__PURE__ */ str ? new Date(str) : undefined),
  expectedDate: z.string().optional().nullable().transform((str) => /* @__PURE__ */ str ? new Date(str) : undefined),
  progress: z.number().min(0).max(100).default(0),
  status: z.enum(['BEKLIYOR', 'DEVAM_EDIYOR', 'BLOKE', 'TAMAMLANDI', 'IPTAL']).default('BEKLIYOR'),
  notes: z.string().optional().nullable(),
});

export const phaseUpdateSchema = phaseCreateSchema.partial().omit({ projectId: true });

export const testCreateSchema = z.object({
  projectId: z.string().uuid(),
  testNo: z.string().min(1),
  type: z.string().min(1),
  standard: z.string().min(1),
  organization: z.string().optional().nullable(),
  status: z.enum(['BEKLIYOR', 'TEST_ASAMASINDA', 'TAMAMLANDI', 'IPTAL']).default('BEKLIYOR'),
  testDate: z.string().optional().nullable().transform((str) => /* @__PURE__ */ str ? new Date(str) : undefined),
  result: z.enum(['BEKLIYOR', 'BASARILI', 'BASARISIZ', 'SARTLI_GECTI']).default('BEKLIYOR'),
  requiresRevision: z.boolean().default(false),
  notes: z.string().optional().nullable(),
});

export const testUpdateSchema = testCreateSchema.partial().omit({ projectId: true });
