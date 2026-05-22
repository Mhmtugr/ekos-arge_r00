// Path: src/pages/Dashboard.tsx
import { useProjects, useUsers } from '../hooks/useQueries';
import { Activity, FolderKanban, Users as UsersIcon, CheckCircle2, AlertTriangle, PieChart as PieChartIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export function Dashboard() {
  const { data: projects, isLoading: pLoad } = useProjects();
  const { data: users, isLoading: uLoad } = useUsers();

  const totalProjects = projects?.length || 0;
  const activeProjects = projects?.filter((p: any) => p.status === 'DEVAM_EDIYOR').length || 0;
  const criticalProjects = projects?.filter((p: any) => p.priority === 'KRITIK' || p.priority === 'YUKSEK').length || 0;
  const totalUsers = users?.length || 0;

  if (pLoad || uLoad) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="animate-pulse flex items-center space-x-4">
          <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-[200px]"></div>
            <div className="h-4 bg-slate-200 rounded w-[150px]"></div>
          </div>
        </div>
      </div>
    );
  }

  // Data for Donut Chart (Project Status)
  const statusCounts = projects?.reduce((acc: any, p: any) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});
  const donutData = [
    { name: 'Planlanıyor', value: statusCounts?.PLANLANIYOR || 0, color: '#f59e0b' },
    { name: 'Devam Ediyor', value: statusCounts?.DEVAM_EDIYOR || 0, color: '#3b82f6' },
    { name: 'Tamamlandı', value: statusCounts?.TAMAMLANDI || 0, color: '#10b981' },
    { name: 'İptal', value: statusCounts?.IPTAL || 0, color: '#ef4444' },
  ].filter(d => d.value > 0);
  if (donutData.length === 0) donutData.push({ name: 'Veri Yok', value: 1, color: '#e2e8f0' });

  // Data for Burn-down (Simulated based on Active projects phases)
  // Let's create a chart of Projects created over time as line, or simulated burndown
  // True burndown requires historic snapshots. For now, active tasks vs closed tasks trend.
  // Instead, let's plot "Expected Completion progress"
  const lineData = projects?.map((p: any) => {
    const closedPhases = p.phases?.filter((ph: any) => ph.status === 'TAMAMLANDI').length || 0;
    const total = p.phases?.length || 1; 
    return {
      name: p.projectNo,
      'Tamamlanan Faz (%)': Math.round((closedPhases / total) * 100),
      'Kalan (%)': 100 - Math.round((closedPhases / total) * 100),
    };
  }).slice(0, 10) || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <h1 className="text-2xl font-bold text-slate-900 mb-6 tracking-tight">AR-GE Proje Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm flex items-center">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600 mr-4">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Toplam Proje</p>
            <h3 className="text-2xl font-bold text-slate-900">{totalProjects}</h3>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm flex items-center">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 mr-4">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Devam Eden</p>
            <h3 className="text-2xl font-bold text-slate-900">{activeProjects}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm flex items-center">
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600 mr-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Kritik/Yüksek Öncelikli</p>
            <h3 className="text-2xl font-bold text-slate-900">{criticalProjects}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm flex items-center">
          <div className="p-3 rounded-xl bg-slate-50 text-slate-600 mr-4">
            <UsersIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-500">Aktif Kullanıcı</p>
            <h3 className="text-2xl font-bold text-slate-900">{totalUsers}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm lg:col-span-2">
           <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-500 mb-6 flex items-center">
             <Activity className="w-4 h-4 mr-2" />
             Aşama Tamamlanma Grafiği (Son Projeler)
           </h3>
           <div className="h-72 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <LineChart data={lineData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                 <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                 <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                 <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                 <Line type="monotone" dataKey="Tamamlanan Faz (%)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                 <Line type="monotone" dataKey="Kalan (%)" stroke="#e2e8f0" strokeWidth={3} />
               </LineChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200/60 shadow-sm">
           <h3 className="text-sm uppercase tracking-wider font-semibold text-slate-500 mb-6 flex items-center">
             <PieChartIcon className="w-4 h-4 mr-2" />
             Proje Durum Dağılımı
           </h3>
           <div className="h-72 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={donutData}
                   cx="50%"
                   cy="50%"
                   innerRadius={70}
                   outerRadius={90}
                   paddingAngle={5}
                   dataKey="value"
                   stroke="none"
                 >
                   {donutData.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                 <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
               </PieChart>
             </ResponsiveContainer>
           </div>
        </div>
      </div>
    </motion.div>
  );
}
