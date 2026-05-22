// Path: src/components/layout/Sidebar.tsx
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { FolderKanban, Users, ShieldAlert, FileText, Settings, LayoutDashboard, CloudFog } from 'lucide-react';
import { useAuthStore } from '@/src/store/authStore';

export function Sidebar() {
  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);

  const navItems = [
    { label: 'Dashboard', href: '/', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'TESTER', 'VIEWER'] },
    { label: 'Projeler', href: '/projects', icon: FolderKanban, roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'TESTER', 'VIEWER'] },
    { label: 'Google Workspace', href: '/workspace', icon: CloudFog, roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'TESTER', 'VIEWER'] },
    { label: 'Kullanıcılar', href: '/users', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER'] },
    { label: 'Sistem Logları', href: '/logs', icon: ShieldAlert, roles: ['SUPER_ADMIN', 'ADMIN'] },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 flex flex-col h-full">
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <FolderKanban className="w-6 h-6 text-blue-500 mr-3" />
        <span className="font-bold text-lg text-white tracking-tight">EKOS Ar-Ge</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-6">
        <nav className="space-y-1 px-3">
          {navItems.filter(item => item.roles.includes(user?.role || '')).map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-blue-600/10 text-blue-500" 
                    : "hover:bg-slate-800/50 hover:text-white"
                )}
              >
                <Icon className={cn("mr-3 h-5 w-5", isActive ? "text-blue-500" : "text-slate-400")} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-medium text-sm">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
