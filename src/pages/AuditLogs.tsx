// Path: src/pages/AuditLogs.tsx
import { useAuditLogs } from '../hooks/useQueries';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { ShieldAlert } from 'lucide-react';
import { format } from 'date-fns';

export function AuditLogs() {
  const { data: logs, isLoading } = useAuditLogs();

  if (isLoading) return <div className="p-6">Loading audit logs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <ShieldAlert className="w-6 h-6 mr-2 text-rose-600" />
          Audit Logs
        </h1>
      </div>

      <div className="bg-white rounded-md border border-slate-200">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>Entity ID</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs?.map((log: any) => (
              <TableRow key={log.id}>
                <TableCell>
                  <Badge variant={
                    log.action === 'CREATE' ? 'default' : 
                    log.action === 'UPDATE' ? 'secondary' : 
                    log.action === 'DELETE' ? 'destructive' : 'outline'
                  }>
                    {log.action}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium text-slate-700">{log.entityType}</TableCell>
                <TableCell className="text-slate-500 font-mono text-xs">{log.entityId}</TableCell>
                <TableCell className="text-slate-500 font-mono text-xs">{log.userId}</TableCell>
                <TableCell>{format(new Date(log.createdAt), 'dd MMM yyyy HH:mm:ss')}</TableCell>
              </TableRow>
            ))}
            {(!logs || logs.length === 0) && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-slate-500">
                  No audit logs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
