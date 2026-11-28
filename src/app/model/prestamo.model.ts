export interface DetallePrestamo {
  codinv: number;
  titulo: string;
  estado: number;
}

export interface Prestamo {
  codpre: number;
  fecha: string;
  fini: string;
  ffin: string;
  estado: number;
  ci: number;
  nombreEstudiante: string;
  tipopres: number;
  detalles: DetallePrestamo[];
}
