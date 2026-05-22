// Path: src/store/socketStore.ts
import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

export interface OnlineUser {
  id: string;
  email: string;
  name: string;
  role?: string;
}

interface SocketState {
  socket: Socket | null;
  onlineUsers: OnlineUser[];
  activeEditors: Record<string, OnlineUser[]>;
  connect: () => void;
  disconnect: () => void;
  joinEditing: (recordType: string, recordId: string) => void;
  leaveEditing: (recordType: string, recordId: string) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  activeEditors: {},

  connect: () => {
    if (get().socket) return;
    const token = localStorage.getItem('token');
    const socket = io({ 
      withCredentials: true,
      transports: ['polling', 'websocket'],
      auth: { token }
    });

    socket.on('onlineUsers', (users: OnlineUser[]) => {
      set({ onlineUsers: users });
    });

    socket.on('activeEditors', ({ recordType, recordId, editors }) => {
      const roomKey = `${recordType}:${recordId}`;
      set((state) => ({
        activeEditors: {
          ...state.activeEditors,
          [roomKey]: editors,
        },
      }));
    });

    set({ socket });
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: [], activeEditors: {} });
    }
  },

  joinEditing: (recordType: string, recordId: string) => {
    const { socket } = get();
    socket?.emit('joinEditing', { recordType, recordId });
  },

  leaveEditing: (recordType: string, recordId: string) => {
    const { socket } = get();
    socket?.emit('leaveEditing', { recordType, recordId });
  },
}));
