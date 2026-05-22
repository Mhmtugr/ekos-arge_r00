// Path: src/components/layout/TopBar.tsx
import { useSocketStore } from '@/src/store/socketStore';
import { useAuthStore } from '@/src/store/authStore';
import { api } from '@/src/lib/api';
import { LogOut } from 'lucide-react';
import { queryClient } from '@/src/lib/queryClient';

export function TopBar() {
  const onlineUsers = useSocketStore((state) => state.onlineUsers);
  const logoutAction = useAuthStore((state) => state.logout);
  const disconnectSocket = useSocketStore((state) => state.disconnect);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('token');
      logoutAction();
      disconnectSocket();
      queryClient.clear();
    } catch (error) {
      console.error('Logout error', error);
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center space-x-4">
        {/* Active Users (Socket.io) */}
        <div className="flex items-center bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2" />
          <span className="text-sm font-medium text-slate-600 mr-2">Online:</span>
          <div className="flex -space-x-2 overflow-hidden">
            {onlineUsers.slice(0, 5).map((user) => (
              <div 
                key={user.id} 
                title={`${user.name} (${user.role})`}
                className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold"
              >
                {user.name.charAt(0)}
              </div>
            ))}
            {onlineUsers.length > 5 && (
              <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-100 text-slate-600 flex items-center justify-center text-[10px] font-bold">
                +{onlineUsers.length - 5}
              </div>
            )}
            {onlineUsers.length === 0 && (
              <span className="text-xs text-slate-400">Yalnızsınız</span>
            )}
          </div>
        </div>
      </div>

      <div>
         <button
            onClick={handleLogout}
            className="flex items-center text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Çıkış Yap
          </button>
      </div>
    </header>
  );
}
