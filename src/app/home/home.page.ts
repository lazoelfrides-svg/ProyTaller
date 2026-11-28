import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { TimeoutError, finalize, timeout } from 'rxjs';
import {
  IonButton, IonContent, IonHeader,
  IonRefresher, IonRefresherContent, IonSpinner, IonToolbar,
} from '@ionic/angular';
import { AuthService } from '../servicios/auth';
import { Prestamo, PrestamosService } from '../servicios/prestamos';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [CommonModule, RouterLink, IonButton, IonContent, IonHeader, IonRefresher, IonRefresherContent, IonSpinner, IonToolbar],
})
export class HomePage {
  private readonly intervaloActualizacionMs = 15000;
  private intervaloActualizacion?: ReturnType<typeof setInterval>;
  private appStateListener?: Promise<PluginListenerHandle>;
  private solicitudEnCurso = false;
  private readonly prestamosService = inject(PrestamosService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  prestamos: Prestamo[] = [];
  cargando = true;
  error = '';

  ionViewWillEnter(): void {
    if (!this.auth.estaAutenticado()) {
      this.router.navigateByUrl('/login');
      return;
    }
    this.cargarPrestamos();
    this.detenerActualizacionAutomatica();
    this.quitarListenerReanudacion();
    this.appStateListener = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive && !this.solicitudEnCurso) {
        this.cargarPrestamos(undefined, true);
      }
    });
    this.intervaloActualizacion = setInterval(() => {
      if (document.visibilityState === 'visible' && !this.solicitudEnCurso) {
        this.cargarPrestamos(undefined, true);
      }
    }, this.intervaloActualizacionMs);
  }

  ionViewWillLeave(): void {
    this.detenerActualizacionAutomatica();
    this.quitarListenerReanudacion();
  }

  private quitarListenerReanudacion(): void {
    const listener = this.appStateListener;
    this.appStateListener = undefined;
    void listener?.then(handle => handle.remove());
  }

  private detenerActualizacionAutomatica(): void {
    if (this.intervaloActualizacion) {
      clearInterval(this.intervaloActualizacion);
      this.intervaloActualizacion = undefined;
    }
  }

  cargarPrestamos(event?: CustomEvent, automatico = false): void {
    if (this.solicitudEnCurso) {
      event?.detail?.complete();
      return;
    }

    const mostrarCargaInicial = !automatico && this.prestamos.length === 0;
    this.solicitudEnCurso = true;
    if (mostrarCargaInicial) {
      this.cargando = true;
    }
    if (!automatico) this.error = '';
    this.prestamosService.listarMios().pipe(
      timeout({ first: 12000 }),
      finalize(() => {
        this.solicitudEnCurso = false;
        if (mostrarCargaInicial) this.cargando = false;
        event?.detail?.complete();
      }),
    ).subscribe({
      next: prestamos => {
        this.error = '';
        this.prestamos = (prestamos ?? []).map(prestamo => ({
          ...prestamo,
          detalles: prestamo.detalles ?? [],
        }));
      },
      error: err => {
        if (this.prestamos.length === 0) {
          this.error = this.mensajeConexion(err);
        }
        if (err instanceof HttpErrorResponse && err.status === 401) this.auth.salir();
      },
    });
  }

  private mensajeConexion(error: unknown, recurso = 'tus préstamos'): string {
    if (error instanceof TimeoutError) {
      return `La solicitud tardó más de 12 segundos. Revisa que el backend esté activo en el puerto 8080.`;
    }

    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return 'No se pudo conectar con el backend. Revisa la dirección del servidor, la red y la configuración CORS.';
      }
      if (error.status === 401) return 'Tu sesión venció. Inicia sesión de nuevo.';
      if (error.status === 404) return 'El backend no reconoce esta ruta. Reinícialo para cargar los cambios de la app móvil.';
      const mensaje = error.error?.mensaje ?? error.error?.message;
      if (mensaje) return String(mensaje);
      return `El servidor respondió con el error ${error.status} al cargar ${recurso}.`;
    }

    return `No se pudieron cargar ${recurso}. Intenta de nuevo.`;
  }

  fecha(valor?: string): string {
    if (!valor) return 'Sin fecha';
    const [anio, mes, dia] = valor.split('-');
    return anio && mes && dia ? `${dia}/${mes}/${anio}` : valor;
  }

  tipoPrestamo(tipo: number): string {
    return tipo === 1 ? 'A domicilio' : 'En sala';
  }
}
