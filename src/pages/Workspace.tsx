import { useState, useEffect } from 'react';
import { useWorkspaceStore } from '../store/workspaceStore';
import { googleSignIn, logoutGoogle } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { CloudFog, FileText, CheckSquare, LogOut, Loader2, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';

export function Workspace() {
  const { isWorkspaceConnected, workspaceUser, accessToken, setNeedsAuth } = useWorkspaceStore();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isWorkspaceConnected && accessToken) {
      fetchWorkspaceData();
    }
  }, [isWorkspaceConnected, accessToken]);

  const handleLogin = async () => {
    try {
      await googleSignIn();
      toast.success('Google Workspace ba\u011flandı');
    } catch (error) {
      console.error(error);
      toast.error('Giri\u015f yapılamadı.');
    }
  };

  const handleLogout = async () => {
    await logoutGoogle();
    setTasks([]);
    toast.info('Google Workspace ba\u011flantısı kesildi');
  };

  const fetchWorkspaceData = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const tasksListRes = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (tasksListRes.ok) {
        const listsData = await tasksListRes.json();
        const firstList = listsData.items?.[0];
        if (firstList) {
          const tasksRes = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${firstList.id}/tasks`, {
            headers: { Authorization: `Bearer ${accessToken}` }
          });
          if (tasksRes.ok) {
            const tasksData = await tasksRes.json();
            setTasks(tasksData.items || []);
          }
        }
      } else if (tasksListRes.status === 401 || tasksListRes.status === 403) {
        setNeedsAuth(true);
      }
    } catch (error) {
      console.error('Error fetching workspace data', error);
      toast.error('Workspace verileri alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  if (!isWorkspaceConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <CloudFog className="w-16 h-16 text-slate-300 mb-6" />
        <h2 className="text-2xl font-bold text-slate-700 mb-2">Google Workspace Entegrasyonu</h2>
        <p className="text-slate-500 mb-8 max-w-md text-center">
          Projelerinizle Google Tasks ve Docs verilerinizi senkronize etmek için hesabınızı ba\u011flayın.
        </p>
        <button 
          onClick={handleLogin}
          className="gsi-material-button flex items-center bg-white border border-slate-300 rounded shadow-sm hover:bg-slate-50 px-4 py-2 transition-colors"
        >
          <div className="w-5 h-5 mr-3">
             <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
          </div>
          <span className="font-medium text-sm text-slate-600">Google ile Ba\u011flan</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workspace Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Ba\u011flı Hesap: {workspaceUser?.email}</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={fetchWorkspaceData} disabled={loading}>
            <RefreshCcw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </Button>
          <Button variant="destructive" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-2" />
            Ba\u011flantıyı Kes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="p-6 pb-3 border-b border-slate-100">
            <div className="flex items-center">
              <CheckSquare className="w-5 h-5 text-blue-500 mr-2" />
              <h3 className="text-lg font-semibold text-slate-800">Google Tasks</h3>
            </div>
            <p className="text-sm text-slate-500 mt-1">Görev listenizdeki son ö\u011feler</p>
          </div>
          <div className="p-6 pt-4">
            {loading && tasks.length === 0 ? (
              <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
            ) : tasks.length === 0 ? (
              <p className="text-slate-500 text-sm italic">Görev bulunamadı.</p>
            ) : (
              <div className="space-y-3">
                {tasks.map(task => (
                  <div key={task.id} className="flex items-start p-3 bg-slate-50 rounded-md border border-slate-100">
                    <input 
                      type="checkbox" 
                      className="mt-1 mr-3 h-4 w-4 text-blue-600 rounded border-gray-300"
                      checked={task.status === 'completed'}
                      readOnly
                    />
                    <div>
                      <h4 className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                        {task.title}
                      </h4>
                      {task.notes && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="p-6 pb-3 border-b border-slate-100">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-blue-500 mr-2" />
              <h3 className="text-lg font-semibold text-slate-800">Google Docs</h3>
            </div>
            <p className="text-sm text-slate-500 mt-1">Workspace üzerinden izin verilen dokümanlar</p>
          </div>
          <div className="p-8 flex flex-col items-center justify-center text-center h-48">
            <CloudFog className="w-12 h-12 text-slate-200 mb-3" />
            <p className="text-slate-600 text-sm font-medium">Docs API Ba\u011flantısı Aktif</p>
            <p className="text-slate-400 text-xs mt-1 max-w-xs">
              Mevcut yetkiler doküman içeriklerini okuma amaçlıdır.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
