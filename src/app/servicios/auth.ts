import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NavController } from '@ionic/angular';
import { tap } from 'rxjs';
import { bibliotecaApiUrl } from './api-config';

interface RespuestaLogin {
  login: string;
  jwt: string;
  nombreCompleto: string;
  fechaLogin: string;
}

function tokenVigente(token: string | null): boolean {
  if (!token) return false;

  try {
    const payload = token.split('.')[1];
    if (!payload) return false;

    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const claims = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof claims.exp === 'number' && claims.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function tokenInicial(): string | null {
  const token = localStorage.getItem('token');
  if (tokenVigente(token)) return token;

  localStorage.removeItem('token');
  localStorage.removeItem('login');
  localStorage.removeItem('nombreUsuario');
  return null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly nav = inject(NavController);
  readonly estaAutenticado = signal(!!tokenInicial());
  readonly nombre = signal(localStorage.getItem('nombreUsuario') ?? '');

  ingresar(login: string, passwd: string) {
    return this.http.post<RespuestaLogin>(`${bibliotecaApiUrl()}/auth/login`, { login, passwd }).pipe(
      tap(res => {
        localStorage.setItem('token', res.jwt);
        localStorage.setItem('login', res.login);
        localStorage.setItem('nombreUsuario', res.nombreCompleto);
        this.nombre.set(res.nombreCompleto);
        this.estaAutenticado.set(true);
      }),
    );
  }

  salir(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('login');
    localStorage.removeItem('nombreUsuario');
    this.nombre.set('');
    this.estaAutenticado.set(false);
    void this.nav.navigateRoot('/login', { animated: false });
  }
}
