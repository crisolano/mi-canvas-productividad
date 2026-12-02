# Mi Canvas de Productividad Personal

Aplicación web para planear el día, cumplir tareas y llevar evidencia del progreso. Cada usuario tiene su propio calendario y puede compartir su avance con otra persona mediante un enlace de solo lectura.

## Funcionalidades

- **Calendario y tareas diarias**, con prioridades y recordatorios.
- **Sesiones de enfoque** para trabajar por bloques de tiempo.
- **Evidencias:** subir fotos de lo cumplido y verlas en una galería.
- **Progreso e historial:** metas, estadísticas y registro de días anteriores.
- **Enlace público de progreso** (`/progreso/:token`): muestra el avance en modo lectura sin dar acceso a la cuenta.
- **Inicio de sesión**, onboarding y panel de configuración.

## Cómo está hecho

- **Frontend:** React 19 + Vite + React Router.
- **Backend:** Supabase (autenticación, base de datos y archivos). El acceso de cada usuario está protegido con Row Level Security.
- **API:** función serverless de Vercel (`api/progress.js`) que valida el token del enlace compartido y devuelve solo los datos de lectura. Es el único lugar donde se usa la clave de servicio, que nunca llega al navegador.

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completa las claves de tu proyecto de Supabase
npm run dev
```

Variables necesarias (ver `.env.example`):

| Variable | Dónde se usa |
|---|---|
| `VITE_SUPABASE_URL` | Frontend y API |
| `VITE_SUPABASE_ANON_KEY` | Frontend (clave pública, protegida por RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo en la función de `api/` |
