import { create } from 'zustand';
import { User } from 'firebase/auth';

interface WorkspaceState {
  isWorkspaceConnected: boolean;
  workspaceUser: User | null;
  needsAuth: boolean;
  accessToken: string | null;
  setWorkspaceConnected: (connected: boolean, user: User | null, token: string | null) => void;
  setNeedsAuth: (needs: boolean) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  isWorkspaceConnected: false,
  workspaceUser: null,
  needsAuth: false,
  accessToken: null,
  setWorkspaceConnected: (connected, user, token) => set({ 
    isWorkspaceConnected: connected, 
    workspaceUser: user,
    accessToken: token,
    needsAuth: !connected
  }),
  setNeedsAuth: (needsAuth) => set({ needsAuth }),
}));
