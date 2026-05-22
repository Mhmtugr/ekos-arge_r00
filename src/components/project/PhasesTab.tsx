// Path: src/components/project/PhasesTab.tsx
import { useState } from 'react';
import { useCreatePhase, useUpdatePhase, useUsers } from '../../hooks/useQueries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../ui/dialog';
import { Label } from '../ui/label';
import { Progress } from '../ui/progress';
import { format } from 'date-fns';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Check, Pen } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';

const createPhaseSchema = z.object({
  title: z.string().min(1, "Başlık zorunludur"),
  assigneeId: z.string().optional().nullable(),
  startDate: z.string().optional().nullable(),
  expectedDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export function PhasesTab({ projectId, phases }: { projectId: string, phases: any[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editProgress, setEditProgress] = useState(0);
  const [editStatus, setEditStatus] = useState('');
  
  const createPhaseMutation = useCreatePhase();
  const updatePhaseMutation = useUpdatePhase();
  const { data: users } = useUsers();

  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(createPhaseSchema)
  });

  const onSubmit = async (data: any) => {
    try {
      if (!data.startDate) delete data.startDate;
      if (!data.expectedDate) delete data.expectedDate;
      if (!data.assigneeId) delete data.assigneeId;
      await createPhaseMutation.mutateAsync({ ...data, projectId, progress: 0, status: 'BEKLIYOR' });
      toast.success('Faz eklendi');
      setIsOpen(false);
      reset();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Faz eklenemedi');
    }
  };

  const startEdit = (phase: any) => {
    setEditingId(phase.id);
    setEditProgress(phase.progress);
    setEditStatus(phase.status);
  };

  const saveEdit = async (id: string, currentData: any) => {
    try {
      await updatePhaseMutation.mutateAsync({ id, data: { ...currentData, progress: editProgress, status: editStatus } });
      toast.success('Faz güncellendi');
      setEditingId(null);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Faz güncellenemedi');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm uppercase tracking-wider font-semibold text-slate-500">Proje Fazları ve Aşamaları</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-2" /> Faz Ekle</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Faz Ekle</DialogTitle>
              <DialogDescription>Projenize ait yeni bir tasarım, test veya üretim aşaması ekleyin.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Aşama Adı</Label>
                <Input {...register("title")} placeholder="Örn: 2D Teknik Çizimler" />
                {errors.title && <span className="text-xs text-red-500">{errors.title.message as string}</span>}
              </div>
              <div className="space-y-2">
                <Label>Sorumlu Personel</Label>
                <Controller
                    control={control}
                    name="assigneeId"
                    render={({ field }) => (
                      <Select value={field.value || undefined} onValueChange={field.onChange}>
                         <SelectTrigger><SelectValue placeholder="Seçiniz" /></SelectTrigger>
                         <SelectContent>
                           {users?.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                         </SelectContent>
                      </Select>
                    )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Başlangıç Tarihi</Label>
                  <Input type="date" {...register("startDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Hedef Termin</Label>
                  <Input type="date" {...register("expectedDate")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notlar</Label>
                <Input {...register("notes")} placeholder="Opsiyonel" />
              </div>
              <Button type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700" disabled={createPhaseMutation.isPending}>
                Kaydet
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Aşama</TableHead>
              <TableHead>Sorumlu</TableHead>
              <TableHead>Tarihler</TableHead>
              <TableHead className="w-[150px]">İlerleme</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {phases?.map((item: any) => {
              const isEditing = editingId === item.id;
              
              return (
                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="font-medium text-slate-900">{item.title}</TableCell>
                  <TableCell>{item.assignee?.name || '-'}</TableCell>
                  <TableCell className="text-xs text-slate-500">
                    <div>Baş: {item.startDate ? format(new Date(item.startDate), 'dd.MM.yyyy') : '-'}</div>
                    <div>Hed: {item.expectedDate ? format(new Date(item.expectedDate), 'dd.MM.yyyy') : '-'}</div>
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <div className="flex items-center space-x-2">
                        <Input 
                          type="number" 
                          min="0" max="100" 
                          value={editProgress} 
                          onChange={(e) => setEditProgress(Number(e.target.value))}
                          className="w-16 h-8 px-2" 
                        />
                        <span className="text-xs text-slate-500">%</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3">
                        <div className="text-xs font-semibold w-8 text-indigo-600">{item.progress}%</div>
                        <Progress value={item.progress} className="h-2 bg-slate-100 [&>div]:bg-indigo-500" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <select 
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="BEKLIYOR">BEKLIYOR</option>
                        <option value="DEVAM_EDIYOR">DEVAM EDIYOR</option>
                        <option value="BLOKE">BLOKE</option>
                        <option value="TAMAMLANDI">TAMAMLANDI</option>
                        <option value="IPTAL">IPTAL</option>
                      </select>
                    ) : (
                      <Badge className={
                        item.status === 'TAMAMLANDI' ? 'bg-green-100 text-green-700 border-none' : 
                        item.status === 'BLOKE' ? 'bg-red-100 text-red-700 border-none' : 
                        item.status === 'DEVAM_EDIYOR' ? 'bg-blue-100 text-blue-700 border-none' : 
                        'bg-slate-100 text-slate-700 border-none'}>
                        {item.status.replace('_', ' ')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {isEditing ? (
                      <Button variant="ghost" size="sm" onClick={() => saveEdit(item.id, item)} className="text-green-600 hover:text-green-700 hover:bg-green-50">
                        <Check className="w-4 h-4 mr-1" /> Kaydet
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => startEdit(item)} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                        <Pen className="w-4 h-4 mr-1" /> Güncelle
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {(!phases || phases.length === 0) && (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500 italic">
                  Henüz faz tanımlanmamış.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
