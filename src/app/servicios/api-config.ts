import { Capacitor } from '@capacitor/core';
import { environment } from '../../environments/environment';

export function bibliotecaApiUrl(): string {

  const API_URL = 'http://10.245.166.66:8080/api';

  // Cuando se abre desde un teléfono por la red local, localhost sería el
  // propio teléfono. Reutiliza el host que sirvió la app para llegar al backend.
  if (Capacitor.getPlatform() === 'android') {
    return API_URL;
  }

  return environment.apiUrl;
}
