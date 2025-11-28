import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { eventsApi } from './clients';
import type { Evento, EventoCreateDto } from '../types/api';

// Admin Hooks
export const useAdminEvents = () => {
  return useQuery({
    queryKey: ['events', 'admin'],
    queryFn: async () => {
      const { data } = await eventsApi.get<Evento[]>('/api/Eventos');
      return data;
    },
  });
};

// Organizer Hooks
export const useOrganizerEvents = (organizadorId: string) => {
  return useQuery({
    queryKey: ['events', 'organizer', organizadorId],
    queryFn: async () => {
      const { data } = await eventsApi.get<Evento[]>(`/api/Eventos/organizador/${organizadorId}`);
      return data;
    },
    enabled: !!organizadorId,
  });
};

// Shared Hooks
export const usePublicEvents = () => {
  return useQuery({
    queryKey: ['events', 'public'],
    queryFn: async () => {
      const { data } = await eventsApi.get<Evento[]>('/api/Eventos/publicados');
      return data;
    },
  });
};

export const useEvent = (id: string) => {
  return useQuery({
    queryKey: ['event', id],
    queryFn: async () => {
      const { data } = await eventsApi.get<Evento>(`/api/Eventos/${id}`);
      return data;
    },
    enabled: !!id,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newEvent: EventoCreateDto) => {
      const { data } = await eventsApi.post<Evento>('/api/Eventos', newEvent);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, event }: { id: string; event: EventoCreateDto }) => {
      const { data } = await eventsApi.put<Evento>(`/api/Eventos/${id}`, event);
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await eventsApi.delete(`/api/Eventos/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
};

export const usePublishEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Assuming patch or put endpoint for publishing
      // The prompt says PATCH (Publicar)
      await eventsApi.patch(`/api/Eventos/${id}/publicar`);
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
    },
  });
};
