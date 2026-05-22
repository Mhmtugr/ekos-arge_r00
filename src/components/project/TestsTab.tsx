// Path: src/components/project/TestsTab.tsx
import { useState } from 'react';
import { useCreateTest, useUpdateTest } from '../../hooks/useQueries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../ui/dialog';
import { Label } from '../ui/label';
import { format } from 'date-fns';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Check, Pen } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const createTestSchema = z.object({
  testNo: z.string().min(1, "Test No is required"),
  type: z.enum(['DIELECTRIC', 'THERMAL', 'MECHANICAL', 'OTHER']),
  standard: z.string().min(1, "Standard is required"),
  organization: z.string().optional().nullable(),
  testDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export function TestsTab({ projectId, tests }: { projectId: string, tests: any[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editResult, setEditResult] = useState('');
  
  const createTestMutation = useCreateTest();
  const updateTestMutation = useUpdateTest();

  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(createTestSchema)
  });

  const onSubmit = async (data: any) => {
    try {
      if(!data.testDate) delete data.testDate;
      await createTestMutation.mutateAsync({ ...data, projectId, status: 'BEKLIYOR', result: 'BEKLIYOR', requiresRevision: false });
      toast.success('Test oluşturuldu');
      setIsOpen(false);
      reset();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Test oluşturulamadı');
    }
  };

  const startEdit = (test: any) => {
    setEditingId(test.id);
    setEditStatus(test.status);
    setEditResult(test.result);
  };

  const saveEdit = async (id: string, currentData: any) => {
    try {
      const requiresRev = editResult === 'BASARISIZ';
      await updateTestMutation.mutateAsync({ id, data: { ...currentData, status: editStatus, result: editResult, requiresRevision: requiresRev } });
      toast.success('Test güncellendi');
      setEditingId(null);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Test güncellenemedi');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-sm uppercase tracking-wider font-semibold text-slate-500">Teknik Testler Mds.</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-2" /> Yeni Test</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Teknik Test</DialogTitle>
              <DialogDescription>Tip testleri, rutin testler veya diğer teknik denetimleri oluşturun.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Test Referans No</Label>
                  <Input {...register("testNo")} placeholder="KEMA-2024-001" />
                  {errors.testNo && <span className="text-xs text-red-500">{errors.testNo.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Test Türü</Label>
                  <Controller
                      control={control}
                      name="type"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                           <SelectTrigger><SelectValue placeholder="Seçiniz"/></SelectTrigger>
                           <SelectContent>
                             <SelectItem value="DIELECTRIC">Dielektrik</SelectItem>
                             <SelectItem value="THERMAL">Isınma</SelectItem>
                             <SelectItem value="MECHANICAL">Mekanik</SelectItem>
                             <SelectItem value="OTHER">Diğer</SelectItem>
                           </SelectContent>
                        </Select>
                      )}
                  />
                  {errors.type && <span className="text-xs text-red-500">{errors.type.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Standart</Label>
                  <Input {...register("standard")} placeholder="IEC 62271-200" />
                  {errors.standard && <span className="text-xs text-red-500">{errors.standard.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Denetleyen Kurum</Label>
                  <Input {...register("organization")} placeholder="KEMA / CESI / TS EN" />
                </div>
                <div className="space-y-2">
                  <Label>Test Tarihi</Label>
                  <Input type="date" {...register("testDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Notlar</Label>
                  <Input {...register("notes")} placeholder="..." />
                </div>
              </div>
              <Button type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700" disabled={createTestMutation.isPending}>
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
              <TableHead>Referans</TableHead>
              <TableHead>Standart</TableHead>
              <TableHead>Plan Tarihi</TableHead>
              <TableHead>Durum</TableHead>
              <TableHead>Sonuç</TableHead>
              <TableHead className="text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tests?.map((item: any) => {
              const isEditing = editingId === item.id;
              
              return (
                <TableRow key={item.id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell>
                    <div className="font-medium text-slate-900">{item.testNo}</div>
                    <div className="text-xs text-slate-500">{item.type}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm font-medium">{item.standard}</div>
                    <div className="text-xs text-slate-500">{item.organization}</div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-700">{item.testDate ? format(new Date(item.testDate), 'dd.MM.yyyy') : '-'}</TableCell>
                  <TableCell>
                    {isEditing ? (
                      <select 
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                        className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="BEKLIYOR">BEKLIYOR</option>
                        <option value="TEST_ASAMASINDA">TEST ASAMASINDA</option>
                        <option value="TAMAMLANDI">TAMAMLANDI</option>
                        <option value="IPTAL">IPTAL</option>
                      </select>
                    ) : (
                      <Badge className={
                        item.status === 'TAMAMLANDI' ? 'bg-indigo-100 text-indigo-700 border-none' : 
                        'bg-slate-100 text-slate-700 border-none'}>
                        {item.status.replace('_', ' ')}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {isEditing ? (
                      <select 
                        value={editResult}
                        onChange={(e) => setEditResult(e.target.value)}
                        className="h-8 mt-2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="BEKLIYOR">BEKLIYOR</option>
                        <option value="BASARILI">BASARILI</option>
                        <option value="BASARISIZ">BASARISIZ</option>
                        <option value="SARTLI_GECTI">SARTLI GECTI</option>
                      </select>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <Badge className={
                          item.result === 'BASARILI' ? 'bg-green-100 text-green-700 border-none' : 
                          item.result === 'BASARISIZ' ? 'bg-red-100 text-red-700 border-none' : 
                          item.result === 'SARTLI_GECTI' ? 'bg-amber-100 text-amber-700 border-none' : 
                          'bg-slate-100 text-slate-700 border-none'}>
                          {item.result.replace('_', ' ')}
                        </Badge>
                        {item.requiresRevision && <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1 py-0.5 rounded">REV GEREKLİ</span>}
                      </div>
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
            {(!tests || tests.length === 0) && (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center text-slate-500 italic">
                  Henüz teknik test eklenmemiş.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
