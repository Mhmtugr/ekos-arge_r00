// Path: server/context.ts
import { AsyncLocalStorage } from 'node:async_hooks';

export interface AppContext {
  userId?: string;
  ipAddress?: string;
  deviceInfo?: string;
}

export const contextStore = new AsyncLocalStorage<AppContext>();
