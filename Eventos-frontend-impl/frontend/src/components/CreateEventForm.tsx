import { type FC, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  Paper,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { type Dayjs } from 'dayjs';
import { eventsApi, seatsApi } from '../api/clients';
import type { EventoCreateDto } from '../types/api';

type TemplateDef = {
  titulo: string;
  descripcion: string;
  ubicacion: { nombreLugar: string; direccion: string; ciudad: string; pais: string };
  maximoAsistentes: number;
  startOffsetDays: number;
  durationHours: number;
};

const CreateEventForm: FC = () => {
  const [formData, setFormData] = useState({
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

  const [templateKey, setTemplateKey] = useState<string>('');

  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; text: string } | null>(null);

  // simple templates with ciudad/pais included
  const templates: Record<string, TemplateDef> = {
    conferencia: {
      titulo: 'Conferencia Tech 2026',
      descripcion: 'Conferencia sobre tendencias en tecnología y buenas prácticas.',
      ubicacion: { nombreLugar: 'Auditorio Central', direccion: 'Av. Principal 123', ciudad: 'São Paulo', pais: 'Brasil' },
      maximoAsistentes: 300,
      startOffsetDays: 7,
      durationHours: 6
    },
    concierto: {
      titulo: 'Concierto Primavera',
      descripcion: 'Concierto en vivo con artistas locales.',
      ubicacion: { nombreLugar: 'Plaza de la Música', direccion: 'Calle Sonora 45', ciudad: 'Rio de Janeiro', pais: 'Brasil' },
      maximoAsistentes: 1500,
      startOffsetDays: 14,
      durationHours: 3
    }
  };

  const applyTemplate = (key: string) => {
    if (!key) {
      return;
    }
    if (key === 'clear') {
      setFormData({ titulo: '', descripcion: '', ubicacion: { nombreLugar: '', direccion: '', ciudad: '', pais: '' }, maximoAsistentes: 100 });
      setDates({ start: dayjs().add(1, 'day'), end: dayjs().add(1, 'day').add(2, 'hour') });
      setTemplateKey('');
      return;
    }

    const t = templates[key];
    if (!t) return;
    const start = dayjs().add(t.startOffsetDays, 'day').hour(18).minute(0).second(0);
    const end = start.add(t.durationHours, 'hour');

    setFormData({
      titulo: t.titulo,
      descripcion: t.descripcion,
      ubicacion: { ...t.ubicacion },
      maximoAsistentes: t.maximoAsistentes
    });
    setDates({ start, end });
    setTemplateKey(key);
  };

  // mutation types: server returns created event with at least an 'id' field
  type CreatedEvent = { id: string };

  const createMapMutation = useMutation({
    mutationFn: async (eventoId: string) => {
      return await seatsApi.post('/api/asientos/mapas', { eventoId });
    }
  });

  const createEventMutation = useMutation<CreatedEvent, unknown, EventoCreateDto>({
    mutationFn: async (newEvent: EventoCreateDto) => {
      const response = await eventsApi.post('/api/Eventos', newEvent);
      return response.data as CreatedEvent; // Should return the created Event with ID
    },
    onSuccess: async (data) => {
      try {
        // Automatically create seat map
        await createMapMutation.mutateAsync(data.id);
        setMessage({ type: 'success', text: 'Evento creado y mapa de asientos inicializado correctamente.' });
        // Reset form
        setFormData({ titulo: '', descripcion: '', ubicacion: { nombreLugar: '', direccion: '', ciudad: '', pais: '' }, maximoAsistentes: 100 });
        setTemplateKey('');
      } catch (err) {
        console.error('Error creating seat map:', err);
        setMessage({ type: 'warning', text: 'Evento creado, pero hubo un error creando el mapa de asientos.' });
      }
    },
    onError: (error: unknown) => {
        // Log detailed backend response when available
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const errAny = error as any;
        console.error('Error creating event:', errAny.response?.data || errAny.message || errAny);
        // Prefer backend message or validation errors when present
        const backendData = errAny.response?.data;
        let text = 'Error al crear el evento.';
        if (backendData) {
          if (typeof backendData === 'string') {
            text = `Error al crear el evento: ${backendData}`;
          } else if (backendData.message) {
            text = `Error al crear el evento: ${backendData.message}`;
          } else {
            // show full object for easier debugging
            text = `Error al crear el evento: ${JSON.stringify(backendData)}`;
          }
        } else if (errAny.message) {
          text = `Error al crear el evento: ${errAny.message}`;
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

    createEventMutation.mutate(payload);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Typography variant="h5" component="h2" gutterBottom>
          Crear Nuevo Evento
        </Typography>

        {/* Template selector */}
        <Box sx={{ mb: 2 }}>
          <FormControl fullWidth>
            <InputLabel id="template-label">Plantilla</InputLabel>
            <Select
              labelId="template-label"
              value={templateKey}
              label="Plantilla"
              onChange={(e) => applyTemplate(e.target.value as string)}
            >
              <MenuItem value="">-- Seleccionar --</MenuItem>
              <MenuItem value="conferencia">Conferencia</MenuItem>
              <MenuItem value="concierto">Concierto</MenuItem>
              <MenuItem value="clear">Limpiar</MenuItem>
            </Select>
          </FormControl>
        </Box>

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
                disabled={createEventMutation.isPending || createMapMutation.isPending}
              >
                {createEventMutation.isPending ? 'Creando...' : 'Crear Evento'}
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Paper>
    </LocalizationProvider>
  );
};

export default CreateEventForm;
