import { type FC, useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  Paper,
  Grid
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import { eventsApi, seatsApi } from '../api/clients';
import type { EventoCreateDto, Evento } from '../types/api';
import { useNavigate } from 'react-router-dom';

interface EventFormProps {
  initialData?: Evento;
  mode: 'create' | 'edit';
  redirectUrl: string; // URL to redirect after success
}

const EventForm: FC<EventFormProps> = ({ initialData, mode, redirectUrl }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<{
    titulo: string;
    descripcion: string;
    ubicacion: {
      nombreLugar: string;
      direccion: string;
      ciudad: string;
      pais: string;
    };
    maximoAsistentes: number;
  }>({
    titulo: '',
    descripcion: '',
    ubicacion: {
      nombreLugar: '',
      direccion: '',
      ciudad: '',
      pais: ''
    },
    maximoAsistentes: 100
  });

  const [dates, setDates] = useState<{ start: Dayjs | null; end: Dayjs | null }>({
    start: dayjs().add(1, 'day'),
    end: dayjs().add(1, 'day').add(2, 'hour')
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        titulo: initialData.titulo,
        descripcion: initialData.descripcion,
        ubicacion: {
            nombreLugar: initialData.ubicacion.nombreLugar,
            direccion: initialData.ubicacion.direccion,
            ciudad: initialData.ubicacion.ciudad || '',
            pais: initialData.ubicacion.pais || ''
        },
        maximoAsistentes: initialData.maximoAsistentes
      });
      setDates({
        start: dayjs(initialData.fechaInicio),
        end: dayjs(initialData.fechaFin)
      });
    }
  }, [initialData]);

  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; text: string } | null>(null);

  // mutation types
  type CreatedEvent = { id: string };

  const createMapMutation = useMutation({
    mutationFn: async (eventoId: string) => {
      return await seatsApi.post('/api/asientos/mapas', { eventoId });
    }
  });

  const saveEventMutation = useMutation<CreatedEvent, unknown, EventoCreateDto>({
    mutationFn: async (eventData: EventoCreateDto) => {
      if (mode === 'create') {
        const response = await eventsApi.post('/api/Eventos', eventData);
        return response.data as CreatedEvent;
      } else {
        // Edit mode
        if (!initialData?.id) throw new Error('ID is missing for update');
        const response = await eventsApi.put(`/api/Eventos/${initialData.id}`, eventData);
        return response.data as CreatedEvent;
      }
    },
    onSuccess: async (data) => {
      try {
        if (mode === 'create') {
            await createMapMutation.mutateAsync(data.id);
        }
        setMessage({ type: 'success', text: `Evento ${mode === 'create' ? 'creado' : 'actualizado'} correctamente.` });

        queryClient.invalidateQueries({ queryKey: ['events'] });
        if (mode === 'edit') {
             queryClient.invalidateQueries({ queryKey: ['event', initialData?.id] });
        }

        setTimeout(() => {
            navigate(redirectUrl);
        }, 1500);

      } catch (err) {
        console.error('Error with auxiliary operations:', err);
        setMessage({ type: 'warning', text: 'Evento guardado, pero hubo un error secundario (mapa de asientos).' });
      }
    },
    onError: (error: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const errAny = error as any;
        console.error('Error saving event:', errAny.response?.data || errAny.message || errAny);
        const backendData = errAny.response?.data;
        let text = 'Error al guardar el evento.';
        if (backendData) {
          if (typeof backendData === 'string') {
            text = `Error: ${backendData}`;
          } else if (backendData.message) {
            text = `Error: ${backendData.message}`;
          } else {
            text = `Error: ${JSON.stringify(backendData)}`;
          }
        } else if (errAny.message) {
          text = `Error: ${errAny.message}`;
        }
      setMessage({ type: 'error', text });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dates.start || !dates.end) {
      setMessage({ type: 'error', text: 'Por favor selecciona las fechas.' });
      return;
    }

    const payload: EventoCreateDto = {
      ...formData,
      fechaInicio: dates.start.toISOString(),
      fechaFin: dates.end.toISOString()
    };

    saveEventMutation.mutate(payload);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 800, mx: 'auto', mt: 4 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          {mode === 'create' ? 'Crear Nuevo Evento' : 'Editar Evento'}
        </Typography>

        {message && (
          <Alert severity={message.type} sx={{ mb: 2 }}>
            {message.text}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                label="Título"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                multiline
                rows={3}
                label="Descripción"
                value={formData.descripcion}
                onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Lugar"
                value={formData.ubicacion.nombreLugar}
                onChange={(e) => setFormData({
                  ...formData,
                  ubicacion: { ...formData.ubicacion, nombreLugar: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Dirección"
                value={formData.ubicacion.direccion}
                onChange={(e) => setFormData({
                  ...formData,
                  ubicacion: { ...formData.ubicacion, direccion: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="Ciudad"
                value={formData.ubicacion.ciudad}
                onChange={(e) => setFormData({
                  ...formData,
                  ubicacion: { ...formData.ubicacion, ciudad: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                required
                fullWidth
                label="País"
                value={formData.ubicacion.pais}
                onChange={(e) => setFormData({
                  ...formData,
                  ubicacion: { ...formData.ubicacion, pais: e.target.value }
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="Fecha Inicio"
                value={dates.start}
                onChange={(newValue) => setDates({ ...dates, start: newValue })}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <DateTimePicker
                label="Fecha Fin"
                value={dates.end}
                onChange={(newValue) => setDates({ ...dates, end: newValue })}
                slotProps={{ textField: { fullWidth: true, required: true } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                required
                fullWidth
                type="number"
                label="Máximo Asistentes"
                value={formData.maximoAsistentes}
                onChange={(e) => setFormData({ ...formData, maximoAsistentes: parseInt(e.target.value) || 0 })}
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={saveEventMutation.isPending}
              >
                {saveEventMutation.isPending ? 'Guardando...' : (mode === 'create' ? 'Crear Evento' : 'Actualizar Evento')}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </LocalizationProvider>
  );
};

export default EventForm;
