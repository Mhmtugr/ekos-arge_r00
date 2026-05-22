// Path: server/prisma.ts
import { PrismaClient } from '@prisma/client';
import { contextStore } from './context.js';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const createPrismaClient = () => {
  const baseClient = new PrismaClient();

  return baseClient.$extends({
    query: {
      $allModels: {
        async findMany({ model, operation, args, query }) {
          if (model !== 'AuditLog') {
            args = args || {};
            args.where = { ...(args.where || {}), isDeleted: false };
          }
          return query(args);
        },
        async findUnique({ model, operation, args, query }) {
          // findUnique doesn't allow random wheres easily if it's based on unique constraints.
          // But findFirst is better for soft delete filtering.
          // Since Prisma handles findUnique with unique keys, we'll let it pass but maybe nullify if deleted.
          const result = await query(args);
          if (model !== 'AuditLog' && result && (result as any).isDeleted) return null;
          return result;
        },
        async findFirst({ model, operation, args, query }) {
          if (model !== 'AuditLog') {
            args = args || {};
            args.where = { ...(args.where || {}), isDeleted: false };
          }
          return query(args);
        },
        async create({ model, operation, args, query }) {
          const result = await query(args);
          if (model === 'AuditLog') return result;

          const ctx = contextStore.getStore();
          
          try {
            await baseClient.auditLog.create({
              data: {
                model,
                recordId: String((result as any).id || 'UNKNOWN'),
                action: 'INSERT',
                userId: ctx?.userId || null,
                ipAddress: ctx?.ipAddress || null,
                deviceInfo: ctx?.deviceInfo || null,
                newValues: JSON.stringify(result),
              }
            });
          } catch (error) {
            console.error(`Audit entry could not be created for ${model} INSERT`, error);
          }
          
          return result;
        },
        async update({ model, operation, args, query }) {
          let oldValues = null;
          if (args.where && (args.where as any).id) {
            const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
            oldValues = await (baseClient as any)[delegateName].findUnique({ where: args.where });
          }

          const result = await query(args);
          if (model === 'AuditLog') return result;

          const ctx = contextStore.getStore();
          
          try {
            await baseClient.auditLog.create({
              data: {
                model,
                recordId: String((result as any).id || (args.where as any).id || 'UNKNOWN'),
                action: 'UPDATE',
                userId: ctx?.userId || null,
                ipAddress: ctx?.ipAddress || null,
                deviceInfo: ctx?.deviceInfo || null,
                oldValues: oldValues ? JSON.stringify(oldValues) : null,
                newValues: JSON.stringify(result),
              }
            });
          } catch (error) {
            console.error(`Audit entry could not be created for ${model} UPDATE`, error);
          }

          return result;
        },
        async delete({ model, operation, args, query }) {
          if (model === 'AuditLog') {
            return query(args);
          }

          let oldValues = null;
          if (args.where && (args.where as any).id) {
            const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
            oldValues = await (baseClient as any)[delegateName].findUnique({ where: args.where });
          }

          // Convert to Soft Delete
          const delegateName = model.charAt(0).toLowerCase() + model.slice(1);
          const result = await (baseClient as any)[delegateName].update({
            where: args.where,
            data: { isDeleted: true, deletedAt: new Date() }
          });

          const ctx = contextStore.getStore();

          try {
            await baseClient.auditLog.create({
              data: {
                model,
                recordId: String((result as any).id || (args.where as any).id || 'UNKNOWN'),
                action: 'SOFT_DELETE',
                userId: ctx?.userId || null,
                ipAddress: ctx?.ipAddress || null,
                deviceInfo: ctx?.deviceInfo || null,
                oldValues: oldValues ? JSON.stringify(oldValues) : null,
              }
            });
          } catch (error) {
            console.error(`Audit entry could not be created for ${model} SOFT_DELETE`, error);
          }

          return result;
        }
      }
    }
  });
};

export const prisma = globalForPrisma.prisma || createPrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma as any;
