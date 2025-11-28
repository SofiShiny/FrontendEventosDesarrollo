export interface UbicacionDto {
  nombreLugar: string;
  direccion: string;
  ciudad?: string;
  pais?: string;
}

export interface EventoCreateDto {
  titulo: string;
  descripcion: string;
  ubicacion: UbicacionDto;
  fechaInicio: string; // ISO Date
  fechaFin: string; // ISO Date
  maximoAsistentes: number;
  organizadorId?: string; // Optional for creation if inferred, or required
}

export interface Evento extends EventoCreateDto {
  id: string;
  publicado: boolean;
  organizadorId: string;
}

export interface CrearMapaRequest {
  eventoId: string;
}

export interface AsientoActionDto {
  fila: string;
  numero: number;
}

export interface Asiento {
  id: string;
  fila: string;
  numero: number;
  estado: 'Disponible' | 'Reservado' | 'Ocupado';
  precio?: number;
}

export interface MapaAsientos {
  eventoId: string;
  asientos: Asiento[];
}
