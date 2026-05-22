// Path: src/pages/ProjectDetail.tsx
import { useParams, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useProject } from '../hooks/useQueries';
import { useSocketStore } from '../store/socketStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { ArrowLeft, Calendar, User, Tag, ShieldAlert } from 'lucide-react';
import { format } from 'date-fns';
import { PhasesTab } from '../components/project/PhasesTab';
import { TestsTab } from '../components/project/TestsTab';
import { motion } from 'framer-motion';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: project, isLoading } = useProject(id!);
  const joinEditing = useSocketStore((state) => state.joinEditing);
  const leaveEditing = useSocketStore((state) => state.leaveEditing);
  const activeEditorsStore = useSocketStore((state) => state.activeEditors);

  useEffect(() => {
    if (id) {
      joinEditing('Project', id);
      return () => leaveEditing('Project', id);
    }
  }, [id, joinEditing, leaveEditing]);

  if (isLoading || !project) return (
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

  const roomKey = `Project:${id}`;
  const currentEditors = activeEditorsStore[roomKey] || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex items-start space-x-4">
        <Button variant="outline" size="icon" className="mt-1" asChild>
          <Link to="/projects"><ArrowLeft className="w-4 h-4" /></Link>
        </Button>
        <div>
          <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{project.projectNo} - {project.title}</h1>
            <Badge className={`${project.status === 'TAMAMLANDI' ? 'bg-green-100 text-green-700' : project.status === 'DEVAM_EDIYOR' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'} border-none uppercase`}>
              {project.status.replace('_', ' ')}
            </Badge>
            <Badge variant={project.priority === 'KRITIK' ? 'destructive' : project.priority === 'YUKSEK' ? 'default' : 'outline'}>
              Öncelik: {project.priority}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-2 font-medium flex items-center">
            <Tag className="w-4 h-4 mr-1"/> Tür: {project.type}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Tabs defaultValue="phases" className="w-full">
            <TabsList className="mb-4 bg-white border border-slate-200 p-1 rounded-lg">
              <TabsTrigger value="phases" className="rounded-md data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700">Faz ve Aşamalar</TabsTrigger>
              <TabsTrigger value="tests" className="rounded-md data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700">Teknik Testler</TabsTrigger>
            </TabsList>
            <TabsContent value="phases">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <PhasesTab projectId={project.id} phases={project.phases} />
              </div>
            </TabsContent>
            <TabsContent value="tests">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <TestsTab projectId={project.id} tests={project.technicalTests} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="space-y-6">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-indigo-900 mb-3 flex items-center tracking-wide">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse mr-2" />
              Aktif Çalışanlar
            </h3>
            <div className="flex flex-wrap gap-2">
              {currentEditors.map(u => (
                <Badge key={u.id} variant="outline" className="bg-white text-indigo-700 border-indigo-200">
                  {u.name}
                </Badge>
              ))}
              {currentEditors.length === 0 && <span className="text-xs text-indigo-600/70">Şu an sadece siz.</span>}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-3">Proje Künyesi</h3>
            
            <div className="space-y-4 text-sm">
              <div className="flex flex-col">
                <span className="text-slate-400 text-xs uppercase font-semibold mb-1 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Başlangıç Tarihi</span>
                <span className="font-medium text-slate-900">{format(new Date(project.startDate), 'dd MMMM yyyy')}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-slate-400 text-xs uppercase font-semibold mb-1 flex items-center"><Calendar className="w-3 h-3 mr-1" /> Hedef Termin</span>
                <span className="font-medium text-slate-900">{project.endDate ? format(new Date(project.endDate), 'dd MMMM yyyy') : '-'}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-slate-400 text-xs uppercase font-semibold mb-1 flex items-center"><User className="w-3 h-3 mr-1" /> Talep Eden Birim</span>
                <span className="font-medium text-slate-900">{project.requestedBy || '-'}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-slate-400 text-xs uppercase font-semibold mb-1 flex items-center"><User className="w-3 h-3 mr-1" /> Proje Yöneticisi</span>
                <span className="font-medium text-slate-900">{project.manager?.name || 'Atanmadı'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
