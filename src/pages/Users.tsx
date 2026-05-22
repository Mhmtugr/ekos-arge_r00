// Path: src/pages/Users.tsx
import { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser } from '../hooks/useQueries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { useForm as useRHForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Users as UsersIcon, Plus, Pen } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const createUserSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'ENGINEER', 'TESTER', 'VIEWER']),
});

export function Users() {
  const { data: users, isLoading } = useUsers();
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  
  const [isOpen, setIsOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [editRole, setEditRole] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useRHForm({
    resolver: zodResolver(createUserSchema)
  });

  const onSubmit = async (data: any) => {
    try {
      await createUserMutation.mutateAsync(data);
      toast.success('User created successfully');
      setIsOpen(false);
      reset();
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || 'Failed to create user');
    }
  };

  const startEdit = (user: any) => {
    setEditingUser(user);
    setEditRole(user.role);
  };

  const saveEdit = async () => {
    if (!editingUser) return;
    try {
      await updateUserMutation.mutateAsync({ id: editingUser.id, data: { role: editRole } });
      toast.success('User role updated successfully');
      setEditingUser(null);
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || 'Failed to update user');
    }
  };

  if (isLoading) return (
    <div className="flex h-[50vh] items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <UsersIcon className="w-6 h-6 mr-2 text-indigo-600" />
          Users Management
        </h1>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New User</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New User</DialogTitle>
              <DialogDescription className="sr-only">Fill out user details.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input {...register("email")} placeholder="user@ekos.com" />
                {errors.email && <span className="text-xs text-red-500">{errors.email.message as string}</span>}
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" {...register("password")} placeholder="••••••••" />
                {errors.password && <span className="text-xs text-red-500">{errors.password.message as string}</span>}
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...register("name")} placeholder="John Doe" />
                {errors.name && <span className="text-xs text-red-500">{errors.name.message as string}</span>}
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <select 
                  {...register("role")} 
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <option value="VIEWER">VIEWER</option>
                  <option value="ENGINEER">ENGINEER</option>
                  <option value="TESTER">TESTER</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
                {errors.role && <span className="text-xs text-red-500">{errors.role.message as string}</span>}
              </div>
              <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                Create User
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-md border border-slate-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.map((user: any) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {editingUser?.id === user.id ? (
                     <select 
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                        className="h-8 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="VIEWER">VIEWER</option>
                        <option value="ENGINEER">ENGINEER</option>
                        <option value="TESTER">TESTER</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                      </select>
                  ) : (
                    <Badge variant="outline">{user.role}</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {editingUser?.id === user.id ? (
                     <div className="flex justify-end gap-2">
                       <Button variant="ghost" size="sm" onClick={() => setEditingUser(null)}>Cancel</Button>
                       <Button variant="default" size="sm" onClick={saveEdit} disabled={updateUserMutation.isPending}>Save</Button>
                     </div>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => startEdit(user)}>
                      <Pen className="w-4 h-4 mr-2" /> Edit Role
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(!users || users.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center text-slate-500">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}
