# Biblioteca móvil

Aplicación Ionic para que cada estudiante inicie sesión, consulte sus préstamos y abra el detalle de libros asociados.

## Ejecutar en navegador

1. Inicia el backend de Spring Boot en el puerto `8080`.
2. En esta carpeta ejecuta `npm install` y luego `npm start -- --host 0.0.0.0`.
3. En el equipo abre `http://localhost:4200`. En un teléfono conectado a la misma Wi-Fi, abre `http://IP-DEL-EQUIPO:4200`.

La app inicia en Login. Al autenticar, navega a Mis préstamos. La API usa automáticamente el mismo host del equipo en que abriste la app, con el puerto `8080`.

## Android

El emulador Android usa `10.0.2.2` para acceder al backend que corre en el equipo anfitrión. Esa dirección ya está configurada en `src/app/servicios/api-config.ts`. Para usar un teléfono físico, cambia allí la dirección por la IP local del equipo que ejecuta Spring Boot y conecta ambos dispositivos a la misma red.

El backend debe estar en ejecución en el puerto `8080`. La lista y el detalle móvil usan `/api/prestamos/mios`, que limita los resultados a la persona asociada al usuario autenticado. Las solicitudes se detienen a los 12 segundos y muestran un mensaje si el backend no responde.
