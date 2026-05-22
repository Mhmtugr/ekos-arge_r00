// Path: server/middleware/context.ts
import { Request, Response, NextFunction } from 'express';
import { contextStore } from '../context.js';

export const contextMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const store = {
    ipAddress: req.ip || req.socket.remoteAddress || '',
    deviceInfo: req.headers['user-agent'] || 'Unknown Device',
  };
  
  contextStore.run(store, () => {
    next();
  });
};
