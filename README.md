# Umbral

Cliente web de registro y autenticación de usuarios. **Umbral** es el frontend
en Angular que consume la [Web API de autenticación](https://github.com/Jael-Vargas/auth-system-api)
(ASP.NET Core Identity + JWT).

> Concepto: autenticarse es *cruzar el umbral*. La landing gira en torno a un
> arco de luz como elemento de identidad.

## Qué incluye

1. **Landing** pública con el nombre de la app y dos accesos: Crear cuenta y Entrar.
2. **Registro** en un modal, con validación en cliente que refleja exactamente las
   reglas de contraseña de la API. Al registrarse: notificación y cierre del modal.
3. **Login** en un modal; los errores del servidor se muestran sin cerrarlo.
4. **Perfil protegido** (`/perfil`): nombre, correo, roles, expiración de la sesión
   y el token JWT (enmascarado, con opción de mostrar y copiar).
5. **Logout**: limpia la sesión, vuelve a la landing y evita regresar con "atrás".

## Tecnología

- **Angular 21** con componentes *standalone*, señales, `provideRouter` y
  `provideHttpClient(withInterceptors(...))`. Sin `NgModule` y sin librerías de UI.
- Formularios reactivos. Interceptor para el `Bearer` y manejo de `401`.
- Pruebas con **Vitest**.

## Requisitos

- **Node.js 20+** y **npm** (probado con Node 24 / npm 11).
- Para el backend: **.NET SDK 9 o 10** (con el runtime disponible), **SQL Server**
  (local o LocalDB) y la herramienta `dotnet-ef`.

## Puesta en marcha desde cero

### 1. Backend (API)

Desde la carpeta del proyecto de la API:

```bash
# Llave de firma del JWT (no se versiona; vive en user-secrets)
dotnet user-secrets set "JwtSettings:SecretKey" "<clave-larga-aleatoria-de-32+-caracteres>"

# Crear la base de datos y aplicar migraciones
dotnet ef database update

# Levantar la API (perfil https)
dotnet run --launch-profile https
```

La API queda en `https://localhost:7211` (y `http://localhost:5079`).

**Confía en el certificado de desarrollo una sola vez**, o el navegador
bloqueará las llamadas HTTPS del frontend:

```bash
dotnet dev-certs https --trust
```

### 2. Frontend (este proyecto)

```bash
npm install
npm start        # http://localhost:4200
```

La URL de la API se configura en `src/environments/environment.ts`.

## Rutas

| Ruta | Vista | Protección |
|------|-------|-----------|
| `/` | Landing | pública |
| `/perfil` | Perfil | `authGuard` (requiere sesión válida) |
| `**` | redirige a `/` | — |

## Scripts

```bash
npm start      # servidor de desarrollo
npm run build  # compilación de producción en dist/
npm test       # pruebas unitarias (Vitest)
```

## Estructura

```
src/app/
├─ core/          # servicios (auth, token), guard, interceptor, modelos, utilidades
├─ features/      # landing, auth (modales de registro/login), profile
├─ shared/        # ui (modal, toast) y validadores reutilizables
├─ app.routes.ts
└─ app.config.ts
```

## Seguridad

- El token se guarda en **`sessionStorage`**: la sesión muere al cerrar la
  pestaña, lo apropiado para equipos compartidos de la escuela.
  La solución robusta en producción sería una cookie **`httpOnly`** emitida por
  el servidor (inaccesible a JavaScript, resistente a XSS); no aplica aquí porque
  el token se muestra en pantalla como parte de la asignación y la API entrega el
  JWT en el cuerpo de la respuesta.
- El guard es conveniencia de UX; la seguridad real la impone la API con
  `[Authorize]`. El token no se registra nunca en consola.
- Contra la API siempre se usa **HTTPS**. Ningún secreto vive en este repositorio.

## Créditos

Frontend desarrollado por **Jael Vargas**. La Web API es la base provista para la
asignación; este repositorio contiene únicamente el cliente Angular.
