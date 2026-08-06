# Olympus Fitness — Modelo de Datos (Supabase / PostgreSQL)

Basado en `docs/prd.md` y `docs/casos-de-uso.md`, con las decisiones de diseño cerradas:

- **Login de cliente:** el cliente se autorregistra (crea su cuenta) y el entrenador lo completa/vincula después con `objetivo`, info física, etc.
- **Prospectos:** asociados a `entrenador_id` desde el día uno.
- **Multi-tenant desde ya:** por consistencia con la decisión de prospectos, `clientes` y `rutinas` también llevan `entrenador_id`, así las políticas de RLS son uniformes aunque hoy exista una sola entrenadora.
- **Pagos:** tabla con período (mes/año), no un flag único — permite ver historial.
- **Landing:** contenido editable vive en tablas de Supabase, no hardcodeado en el front.

---

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    PERFILES ||--o| CLIENTES : "cliente vinculado"
    PERFILES ||--o{ RUTINAS : "crea"
    PERFILES ||--o{ PROSPECTOS : "recibe"
    PERFILES ||--o{ LANDING_TESTIMONIOS : "publica"
    PERFILES ||--o{ LANDING_GALERIA : "publica"
    PERFILES ||--o{ LANDING_SERVICIOS : "publica"
    PERFILES ||--o| LANDING_PERFIL : "tiene"

    CLIENTES ||--o{ ASIGNACIONES_RUTINA : "recibe"
    CLIENTES ||--o{ ENTRENAMIENTOS_REGISTRADOS : "registra"
    CLIENTES ||--o{ PROGRESO_CORPORAL : "registra"
    CLIENTES ||--o{ PROGRESO_FOTOS : "sube"
    CLIENTES ||--o{ PROGRESO_EJERCICIO : "registra"
    CLIENTES ||--o{ PAGOS : "tiene"

    RUTINAS ||--o{ RUTINA_EJERCICIOS : "contiene"
    RUTINAS ||--o{ ASIGNACIONES_RUTINA : "se asigna en"
    EJERCICIOS ||--o{ RUTINA_EJERCICIOS : "usado en"
    EJERCICIOS ||--o{ PROGRESO_EJERCICIO : "referenciado en"

    ASIGNACIONES_RUTINA ||--o{ ENTRENAMIENTOS_REGISTRADOS : "genera sesiones de"

    PERFILES {
        uuid id PK "= auth.users.id"
        text rol "admin | entrenador | cliente"
        text nombre
        text apellido
        bool aprobado "solo aplica a entrenador"
        bool activo "soft delete"
        timestamptz created_at
    }

    CLIENTES {
        uuid id PK "= perfiles.id"
        uuid entrenador_id FK "definido en el alta, el cliente lo elige"
        text objetivo
        text info_fisica
        text observaciones
        bool activo
        timestamptz created_at
    }

    EJERCICIOS {
        uuid id PK
        text nombre
        text grupo_muscular
        text descripcion
        text instrucciones
        text imagen_url
        text gif_url
        text video_url
        text observaciones_tecnicas
    }

    RUTINAS {
        uuid id PK
        uuid entrenador_id FK
        text nombre
        text descripcion
        timestamptz created_at
    }

    RUTINA_EJERCICIOS {
        uuid id PK
        uuid rutina_id FK
        uuid ejercicio_id FK
        int orden
        int series
        int repeticiones
        int descanso_segundos
        numeric peso_sugerido
        text observaciones
    }

    ASIGNACIONES_RUTINA {
        uuid id PK
        uuid cliente_id FK
        uuid rutina_id FK
        date fecha_inicio
        date fecha_fin "null mientras esta activa"
        text estado "programada | activa | finalizada"
        timestamptz created_at
    }

    ENTRENAMIENTOS_REGISTRADOS {
        uuid id PK
        uuid cliente_id FK
        uuid asignacion_rutina_id FK
        date fecha_realizacion
        text observaciones
        timestamptz created_at
    }

    PROGRESO_CORPORAL {
        uuid id PK
        uuid cliente_id FK
        date fecha
        numeric peso_corporal
        text observaciones
        timestamptz created_at
    }

    PROGRESO_FOTOS {
        uuid id PK
        uuid cliente_id FK
        date fecha
        text url
        timestamptz created_at
    }

    PROGRESO_EJERCICIO {
        uuid id PK
        uuid cliente_id FK
        uuid ejercicio_id FK
        date fecha
        numeric peso_utilizado
        text observaciones
    }

    PAGOS {
        uuid id PK
        uuid cliente_id FK
        smallint mes
        smallint anio
        text estado "pagado | pendiente"
        date fecha_registro
    }

    PROSPECTOS {
        uuid id PK
        uuid entrenador_id FK
        text nombre
        text contacto
        text mensaje
        text estado "nuevo | contactado | descartado | convertido"
        timestamptz fecha_consulta
    }

    LANDING_PERFIL {
        uuid id PK
        uuid entrenador_id FK
        text bio
        text foto_url
        text email_contacto
        text telefono_contacto
        jsonb redes
    }

    LANDING_TESTIMONIOS {
        uuid id PK
        uuid entrenador_id FK
        text nombre_cliente
        text texto
        text foto_url
        int orden
        bool publicado
    }

    LANDING_GALERIA {
        uuid id PK
        uuid entrenador_id FK
        text url
        text descripcion
        int orden
        bool publicado
    }

    LANDING_SERVICIOS {
        uuid id PK
        uuid entrenador_id FK
        text titulo
        text descripcion
        int orden
        bool publicado
    }
```

---

## 2. Notas por tabla

- **perfiles**: extiende `auth.users` de Supabase (1:1 por `id`). `rol` define el tipo de usuario. `aprobado` solo es relevante para `rol = entrenador` (RF-01 / UC-21). `activo = false` = soft delete (UC-22/UC-23).
- **clientes**: se crea cuando alguien con `rol = cliente` termina su autorregistro y elige a su entrenador en una card durante el alta (RF-01) — `entrenador_id` queda definido desde ese momento, nunca en `null`. `objetivo` / `info_fisica` / `observaciones` sí quedan vacíos hasta que la entrenadora los completa (UC-09) desde el detalle de cliente.
- **ejercicios**: sin CRUD de usuario (RF-03). Se carga por migración/SQL directo.
- **rutinas / rutina_ejercicios**: la rutina es la plantilla; `rutina_ejercicios` es la tabla intermedia con los parámetros por ejercicio (orden, series, reps, descanso, peso sugerido).
- **asignaciones_rutina**: el corazón del RF-05. Cada asignación de una rutina a un cliente es una fila nueva (nunca se pisa). Solo una fila por cliente puede tener `estado = 'activa'` a la vez — se garantiza con un índice único parcial (`WHERE estado = 'activa'`). Un job/trigger programado activa las asignaciones cuya `fecha_inicio` llegó y cierra (`fecha_fin`, `estado = 'finalizada'`) la que estaba activa.
- **entrenamientos_registrados**: sesiones que el cliente marca como completadas (RF-07), enlazadas a la asignación vigente.
- **progreso_corporal / progreso_fotos / progreso_ejercicio**: se separan porque tienen cardinalidad distinta (una foto no implica un peso corporal ese mismo día, y el peso por ejercicio se registra por ejercicio, no por sesión completa).
- **pagos**: única por `(cliente_id, mes, anio)` — de ahí sale el historial mes a mes que pediste.
- **prospectos / landing_***: contenido de la landing, editable desde el panel del entrenador (RF-09/RF-10), con `entrenador_id` para que cada entrenadora futura tenga su propio contenido público.

---

## 3. RLS (Row Level Security) — criterio general

- `entrenador`: solo puede leer/escribir filas donde `entrenador_id = auth.uid()` (o, en `clientes`/`asignaciones_rutina`/etc., donde el cliente pertenece a su `entrenador_id`).
- `cliente`: solo puede leer/escribir sus propias filas (`cliente_id = auth.uid()`), y en modo lectura únicamente lo que le pertenece (rutina activa, no el historial completo de otros clientes).
- `administrador`: acceso de lectura/escritura sobre `perfiles` (para aprobar/dar de baja), sin acceso a datos operativos del entrenador (coincide con el PRD: "No administra información operativa del entrenador").
- `ejercicios`, `landing_*` con `publicado = true`: lectura pública (sin auth) para que la landing funcione para visitantes.

---

## 4. Próximo paso

Con este modelo confirmado, el siguiente paso es crear el proyecto en Supabase y aplicar el esquema (tablas + políticas RLS) como migraciones SQL versionadas en el repo (`supabase/migrations/`).
