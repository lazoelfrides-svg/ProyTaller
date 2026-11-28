import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TimeoutError, timeout } from 'rxjs';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonNote, IonToolbar } from '@ionic/angular';
import { AuthService } from '../servicios/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [CommonModule, FormsModule, IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonNote, IonToolbar],
})
export class LoginPage implements OnInit {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  usuario = '';
  clave = '';
  cargando = false;
  error = '';

  ngOnInit(): void {
    if (this.auth.estaAutenticado()) this.router.navigateByUrl('/home');
  }

  ingresar(): void {
    if (!this.usuario.trim() || !this.clave) { this.error = 'Escribe tu usuario y contraseña.'; return; }
    this.cargando = true;
    this.error = '';
    this.auth.ingresar(this.usuario.trim(), this.clave).pipe(
      timeout({ first: 12000 }),
    ).subscribe({
      next: () => this.router.navigateByUrl('/home'),
      error: err => {
        if (err instanceof TimeoutError) {
          this.error = 'El backend no respondió en 12 segundos. Revisa que el servidor esté activo y que la IP sea correcta.';
        } else if (err instanceof HttpErrorResponse && err.status === 0) {
          this.error = 'No se pudo conectar con el backend. Comprueba la IP de la computadora, la Wi-Fi y el firewall.';
        } else {
          this.error = err.error?.message ?? err.error?.mensaje ?? 'No se pudo iniciar sesión. Revisa tus datos.';
        }
        this.cargando = false;
      },
    });
  }
}
