// Path: src/pages/Projects.tsx
import React, { useState } from 'react';
import { useProjects, useCreateProject, useUsers } from '../hooks/useQueries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { format } from 'date-fns';
import { useForm as useRHForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link } from 'react-router-dom';
import { FolderKanban, Plus, Search, ArrowUpDown } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { 
  useReactTable, 
  getCoreRowModel, 
  getSortedRowModel, 
  getFilteredRowModel, 
  flexRender, 
  createColumnHelper,
  SortingState
} from '@tanstack/react-table';

const createProjectSchema = z.object({
  projectNo: z.string().min(1, "Proje No is required"),
  title: z.string().min(1, "Proje Adı is required"),
  type: z.string().min(1, "Proje Türü is required"),
  requestedBy: z.string().optional(),
  managerId: z.string().uuid("Invalid manager").optional().nullable(),
  startDate: z.string().min(1, "Başlangıç is required"),
  endDate: z.string().optional(),
  status: z.enum(['PLANLANIYOR', 'DEVAM_EDIYOR', 'TAMAMLANDI', 'IPTAL']),
  priority: z.enum(['DUSUK', 'ORTA', 'YUKSEK', 'KRITIK']),
});

const columnHelper = createColumnHelper<any>();

export function Projects() {
  const { data: projects, isLoading } = useProjects();
  const { data: users } = useUsers();
  const createProjectMutation = useCreateProject();
  const [isOpen, setIsOpen] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const { register, control, handleSubmit, formState: { errors }, reset } = useRHForm({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      status: 'PLANLANIYOR',
      priority: 'ORTA',
    }
  });

  const managers = users?.filter((u: any) => u.role === 'SUPER_ADMIN' || u.role === 'ADMIN' || u.role === 'MANAGER') || [];

  const onSubmit = async (data: any) => {
    try {
      if (!data.endDate) delete data.endDate;
      if (!data.managerId) delete data.managerId;
      await createProjectMutation.mutateAsync(data);
      toast.success('Proje başarıyla oluşturuldu');
      setIsOpen(false);
      reset();
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || 'Proje oluşturulamadı');
    }
  };

  const columns = React.useMemo(() => [
    columnHelper.accessor('projectNo', {
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="-ml-4 h-8 px-4 font-semibold text-slate-700">
          Proje No <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: info => <span className="font-medium text-slate-900">{info.getValue()}</span>,
    }),
    columnHelper.accessor('title', {
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="-ml-4 h-8 px-4 font-semibold text-slate-700">
          Proje Adı <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('type', { header: 'Proje Türü', cell: info => info.getValue() }),
    columnHelper.accessor('requestedBy', { header: 'Talep Eden Birim', cell: info => info.getValue() || '-' }),
    columnHelper.accessor('manager.name', { header: 'Proje Yöneticisi', cell: info => info.getValue() || '-' }),
    columnHelper.accessor('startDate', {
      header: 'Başlangıç Tarihi',
      cell: info => info.getValue() ? format(new Date(info.getValue()), 'dd.MM.yyyy') : '-',
    }),
    columnHelper.accessor('endDate', {
      header: 'Hedef Termin',
      cell: info => info.getValue() ? format(new Date(info.getValue()), 'dd.MM.yyyy') : '-',
    }),
    columnHelper.accessor('status', {
      header: 'Durum',
      cell: info => {
        const val = info.getValue() as string;
        const color = val === 'TAMAMLANDI' ? 'bg-green-100 text-green-700' :
                      val === 'IPTAL' ? 'bg-red-100 text-red-700' :
                      val === 'DEVAM_EDIYOR' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700';
        return <Badge className={`${color} border-none`}>{val.replace('_', ' ')}</Badge>;
      },
    }),
    columnHelper.accessor('priority', {
      header: 'Öncelik',
      cell: info => {
        const p = info.getValue() as string;
        return (
          <Badge variant={p === 'KRITIK' ? 'destructive' : p === 'YUKSEK' ? 'default' : 'outline'}>
            {p}
          </Badge>
        );
      },
    }),
    columnHelper.display({
      id: 'actions',
      cell: info => (
        <div className="text-right">
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/projects/${info.row.original.id}`}>Detay</Link>
          </Button>
        </div>
      ),
    }),
  ], []);

  const data = React.useMemo(() => projects || [], [projects]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  if (isLoading) return (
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center tracking-tight">
          <FolderKanban className="w-6 h-6 mr-3 text-indigo-600" />
          Projeler
        </h1>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-sm"><Plus className="w-4 h-4 mr-2" /> Yeni Proje</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Yeni Proje Oluştur</DialogTitle>
              <DialogDescription>Mühendislik AR-GE standartlarında yeni bir proje kartı oluşturun.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Proje No</Label>
                  <Input {...register("projectNo")} placeholder="P-2024-01" />
                  {errors.projectNo && <span className="text-xs text-red-500">{errors.projectNo.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Proje Adı</Label>
                  <Input {...register("title")} placeholder="36 kV 2500 A Şalt Cihazı" />
                  {errors.title && <span className="text-xs text-red-500">{errors.title.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Proje Türü</Label>
                  <Input {...register("type")} placeholder="AR-GE / Ticari" />
                  {errors.type && <span className="text-xs text-red-500">{errors.type.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Talep Eden Birim</Label>
                  <Input {...register("requestedBy")} placeholder="Örn: Satış ve Pazarlama" />
                </div>
                <div className="space-y-2">
                  <Label>Proje Yöneticisi</Label>
                  <Controller
                    control={control}
                    name="managerId"
                    render={({ field }) => (
                      <Select value={field.value || undefined} onValueChange={field.onChange}>
                         <SelectTrigger><SelectValue placeholder="Seçiniz" /></SelectTrigger>
                         <SelectContent>
                           {managers.map((m: any) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
                         </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Başlangıç Tarihi</Label>
                  <Input type="date" {...register("startDate")} />
                  {errors.startDate && <span className="text-xs text-red-500">{errors.startDate.message as string}</span>}
                </div>
                <div className="space-y-2">
                  <Label>Hedef Termin</Label>
                  <Input type="date" {...register("endDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Öncelik Seviyesi</Label>
                  <Controller
                    control={control}
                    name="priority"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                         <SelectTrigger><SelectValue/></SelectTrigger>
                         <SelectContent>
                           <SelectItem value="DUSUK">Düşük</SelectItem>
                           <SelectItem value="ORTA">Orta</SelectItem>
                           <SelectItem value="YUKSEK">Yüksek</SelectItem>
                           <SelectItem value="KRITIK">Kritik</SelectItem>
                         </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700" disabled={createProjectMutation.isPending}>
                {createProjectMutation.isPending ? 'Kaydediliyor...' : 'Projeyi Kaydet'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center bg-slate-50/50">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Projelerde ara..."
              value={globalFilter ?? ''}
              onChange={e => setGlobalFilter(e.target.value)}
              className="pl-9 bg-white border-slate-200"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead key={header.id} className={header.column.id === 'actions' ? 'text-right' : ''}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map(row => (
                  <TableRow key={row.id} className="hover:bg-slate-50/50 transition-colors">
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id} className="py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-32 text-center text-slate-500 italic">
                    Kayıt bulunamadı.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </motion.div>
  );
}
