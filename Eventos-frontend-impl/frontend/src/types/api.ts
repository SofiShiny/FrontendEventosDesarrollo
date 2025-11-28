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
}

export interface Evento extends EventoCreateDto {
  id: string;
  publicado: boolean;
  // Add other fields that might come from the backend
}

export interface CrearMapaRequest {
  eventoId: string;
}

export interface AsientoActionDto {
  fila: string;
  numero: number;
}
