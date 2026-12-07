# AMORA STUDIO — PWA de bodas

Aplicación web progresiva (PWA) para un estudio creativo de bodas: planeación,
diseño, decoración, invitaciones digitales y recuerdos. Funciona sin conexión,
se instala en el dispositivo y comparte la misma paleta y modo oscuro en toda la
experiencia.

> Portada: **AMORA STUDIO | Bodas, diseño y experiencias memorables**

## Características

- **Portada y catálogo** de servicios y paquetes del estudio.
- **Invitaciones digitales** con generador de carta oficial y código QR.
- **Álbumes de fotos** por momentos, presentación automática y visor.
- **Muro de mensajes**, libro de fechas y cápsula del tiempo.
- **Reproductor de música** para la invitación.
- **Funciones del dispositivo**: ubicación GPS, cámara, notificaciones, vibración, compartir y estado del equipo.
- **Área de clientes**: registro, inicio de sesión, panel, solicitudes y notificaciones.
- **Panel de administración**: dashboard, solicitudes, clientes y catálogo.
- **Modo sin conexión** mediante service worker y cola de solicitudes offline.
- **Modo claro / oscuro** compartido entre portada, login y paneles.

## Estructura del proyecto

```
AMORE/
├── index.html               Portada principal de la PWA
├── login.html               Registro e inicio de sesión
├── panel-cliente.html       Panel del cliente
├── panel-admin.html         Panel de administración
├── invitacion.html          Invitación digital
├── manifest.json            Manifiesto de la PWA
├── sw.js                    Service worker (offline-first)
├── app.js                   Lógica de la portada
├── amora-integral.js        Funciones integrales de la app
├── api-service.js           Cliente de la API REST (JWT, caché, cola offline)
├── cuenta-tema.js           Tema claro/oscuro de las cuentas
├── music-player.js          Reproductor de música
├── qrcode.js                Generador de códigos QR
├── styles.css               Estilos de la portada
├── cuenta.css               Estilos de login y paneles
├── fotos/                   Galería de imágenes
├── musica/                  Audio para las invitaciones
├── icons/                   Iconos de la PWA
├── tienda/                  Adornos del catálogo
└── publica/                 Versión pública de la invitación
```

## Uso local

La carpeta está pensada para servirse desde XAMPP en `http://localhost/AMORE/`.

1. Arranca **Apache** desde el panel de XAMPP.
2. (Opcional) Inicia el backend Node.js + Express + Supabase en
   `http://localhost:3000` para el área de clientes.
3. Abre <http://localhost/AMORE/>.

El service worker requiere `http://localhost` o HTTPS; abrir el `index.html`
directamente con `file://` desactiva el modo sin conexión.

## API del backend

Base: `http://localhost:3000/api`

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/health` | Público |
| POST | `/auth/signup` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | Cliente/Admin |
| POST | `/auth/logout` | Cliente/Admin |
| GET / PUT | `/profile` | Cliente/Admin |
| GET / POST | `/requests` | Cliente/Admin |
| GET | `/requests/admin` | Admin |
| PATCH | `/requests/:id/state` | Admin (o dueño) |
| GET | `/clientes` | Admin |
| GET | `/services` | Público |
| GET | `/services/todos` | Admin |
| POST | `/services` | Admin |
| PATCH | `/services/:id` | Admin |
| GET | `/notifications` | Cliente/Admin |
| PATCH | `/notifications/:id/read` | Cliente/Admin |

La URL del backend se configura con `window.AMORA_API_BASE` o con la constante
`API_BASE` en `api-service.js`.

## Seguridad

Este repositorio **no** incluye credenciales, `.env`, la base de datos local ni
las herramientas de túnel. Configura tus propias claves en el backend:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
DATABASE_URL=postgresql://...
JWT_SECRET=...
```

Nunca publiques `SUPABASE_SERVICE_ROLE_KEY` ni `JWT_SECRET`. El archivo `.env`
ya está en `.gitignore`.

## Despliegue

Al ser una PWA estática, puede publicarse en cualquier hosting con HTTPS
(GitHub Pages, Netlify, Cloudflare Pages, etc.). Conserva la estructura de
carpetas para que `manifest.json`, `sw.js` y las rutas relativas sigan
funcionando.

## Licencia

Todos los derechos reservados. El contenido, las fotografías y la identidad
visual de AMORA STUDIO no pueden reutilizarse sin autorización.
