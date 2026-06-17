# Tareas Cloud — UAB FIT

**Sistema de Registro de Tareas Colaborativas en Tiempo Real**

Aplicación web que permite a múltiples usuarios crear, visualizar, completar y eliminar tareas en tiempo real, sin necesidad de recargar la página. Desarrollada como práctica de **Cloud Computing** para demostrar el uso de **Supabase (PaaS)**, **Git/GitHub**, y **Vercel**.

---

## Arquitectura Cloud

```
[Usuario] → [Vercel (Hosting + CDN)] → [Supabase (API + DB + Realtime)]
```

- **Cliente**: HTML + CSS + JS vanilla (alojado en Vercel)
- **Backend como Servicio (BaaS)**: Supabase (PostgreSQL + Realtime + Auth)
- **Hosting**: Vercel (serverless CDN con despliegue automático desde GitHub)

---

## Tecnologías Utilizadas

| Herramienta | Rol | Modelo de Servicio |
|-------------|-----|--------------------|
| Supabase | Base de datos PostgreSQL, API REST, Realtime | PaaS / BaaS |
| Vercel | Hosting y despliegue continuo | PaaS (serverless) |
| GitHub | Repositorio remoto y control de versiones | SaaS |
| HTML + CSS + JS | Frontend vanilla | — |
| Supabase JS SDK | Cliente para operaciones CRUD + Realtime | — |

---

## Funcionalidades

- **Agregar tareas**: formulario con título y responsable
- **Listado en tiempo real**: las tareas se sincronizan automáticamente entre todos los usuarios
- **Marcar como completada**: toggle de estado pendiente ↔ completada
- **Eliminar tareas**: confirmación antes de eliminar
- **Contador dinámico**: muestra el total de tareas registradas
- **Interfaz responsiva**: diseño adaptable a móvil, tablet y desktop
- **Modo oscuro automático**: respeta la preferencia `prefers-reduced-motion`
- **Accesibilidad**: contraste adecuado, etiquetas ARIA, navegación por teclado

---

## Instalación y Configuración

### 1. Configurar Supabase

1. Crear cuenta en [supabase.com](https://supabase.com) (con GitHub)
2. Crear un nuevo proyecto
3. Ir a **SQL Editor** y ejecutar:

```sql
CREATE TABLE tareas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  responsable TEXT NOT NULL,
  completada BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tareas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acceso_publico" ON tareas
  FOR ALL USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE tareas;
```

4. Ir a **Project Settings > API** y copiar `Project URL` y `anon public key`

### 2. Clonar y Configurar

```bash
git clone https://github.com/TU_USUARIO/tareas-cloud.git
cd tareas-cloud
```

Editar `app.js` y reemplazar:

```js
const SUPABASE_URL = 'https://TU_PROYECTO.supabase.co';
const SUPABASE_ANON_KEY = 'TU_ANON_KEY_AQUI';
```

### 3. Abrir en el Navegador

Abrir `index.html` directamente o usar un servidor local:

```bash
npx serve .
```

---

## Despliegue en Vercel

1. Subir el código a GitHub
2. Ir a [vercel.com](https://vercel.com) e importar el repositorio
3. Vercel detectará automáticamente que es un proyecto HTML estático
4. Hacer clic en **Deploy**
5. ¡Listo! La app estará disponible en `tareas-cloud.vercel.app`

---

## Estructura del Proyecto

```
tareas-cloud/
├── index.html      # Estructura HTML semántica
├── style.css       # Estilos modernos y responsivos
├── app.js          # Lógica CRUD + Realtime (Supabase)
├── .gitignore      # Archivos ignorados por Git
└── README.md       # Documentación del proyecto
```

---

## Capturas de Pantalla

*(Agregar capturas después del despliegue)*

---

## Diagrama de Arquitectura

```
┌─────────────┐     ┌──────────────┐     ┌──────────────────┐
│  Navegador  │────→│   Vercel     │────→│    Supabase      │
│  (Usuario)  │     │  (Hosting)   │     │  (API + DB)      │
└─────────────┘     └──────────────┘     └──────────────────┘
       ↑                                      │
       └──────────────────────────────────────┘
              Conexión Realtime (WebSocket)
```

---

## Licencia

Proyecto académico — Universidad Autónoma del Beni "José Ballivián"
Facultad de Ingeniería en Informática y Telecomunicaciones
Tecnologías Emergentes — Cloud Computing
