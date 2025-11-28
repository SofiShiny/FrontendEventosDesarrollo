import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { seatsApi } from './clients';
import type { Asiento } from '../types/api';

export const useEventSeats = (eventoId: string) => {
  return useQuery({
    queryKey: ['seats', eventoId],
    queryFn: async () => {
      const { data } = await seatsApi.get<Asiento[]>(`/api/asientos/mapas/${eventoId}`);
      return data;
    },
    enabled: !!eventoId,
  });
};

export const useReserveSeat = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventoId, asientoId }: { eventoId: string; asientoId: string }) => {
      // Assuming endpoint for reservation
      await seatsApi.post(`/api/asientos/reservar`, { eventoId, asientoId });
    },
    onSuccess: (_, { eventoId }) => {
      queryClient.invalidateQueries({ queryKey: ['seats', eventoId] });
    },
  });
};
