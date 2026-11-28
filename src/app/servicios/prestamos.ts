import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { bibliotecaApiUrl } from './api-config';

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

@Injectable({ providedIn: 'root' })

export class PrestamosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = bibliotecaApiUrl();

  private get headers(): HttpHeaders {
    const token = localStorage.getItem('token') ?? '';
    return new HttpHeaders({ Authorization: `Bearer ${token}` });
  }

  listarMios(): Observable<Prestamo[]> {
    const params = new HttpParams().set('_actualizado', Date.now());
    return this.http.get<Prestamo[]>(`${this.apiUrl}/prestamos/mios`, {
      headers: this.headers,
      params,
    });
  }

  buscarMio(codpre: number): Observable<Prestamo> {
    return this.http.get<Prestamo>(`${this.apiUrl}/prestamos/mios/${codpre}`, { headers: this.headers });
  }
}
