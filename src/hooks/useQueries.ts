// Path: src/hooks/useQueries.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export const useProjects = () => useQuery({
  queryKey: ['projects'],
  queryFn: async () => (await api.get('/projects')).data
});

export const useProject = (id: string) => useQuery({
  queryKey: ['projects', id],
  queryFn: async () => (await api.get(`/projects/${id}`)).data,
  enabled: !!id
});

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => (await api.post('/projects', data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => (await api.put(`/projects/${id}`, data)).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects', data.id] });
    }
  });
};

export const useCreatePhase = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => (await api.post('/phases', data)).data,
    onSuccess: (_, variables) => queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] })
  });
};

export const useUpdatePhase = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => (await api.put(`/phases/${id}`, data)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] })
  });
};

export const useCreateTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => (await api.post('/tests', data)).data,
    onSuccess: (_, variables) => queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] })
  });
};

export const useUpdateTest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => (await api.put(`/tests/${id}`, data)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] })
  });
};

export const useUsers = () => useQuery({
  queryKey: ['users'],
  queryFn: async () => (await api.get('/users')).data
});

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => (await api.post('/users', data)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string, data: any }) => (await api.put(`/users/${id}`, data)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });
};

export const useAuditLogs = () => useQuery({
  queryKey: ['audit-logs'],
  queryFn: async () => (await api.get('/audit-logs')).data
});
