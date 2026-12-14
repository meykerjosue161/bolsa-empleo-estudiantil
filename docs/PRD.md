# PRD · <Bolsa de Empleo Estudiantil>

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | Meyker Josue Guaripaca Gonzalez |
| Proyecto n.º | Bolsa de Empleo Estudiantil |
| Sitio de referencia |Computrabajo |
| Compañero revisor |Jaison Pernía |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

Los estudiantes universitarios tienen dificultades para encontrar vacantes y pasantías alineadas con sus habilidades y etapa académica, mientras que las empresas y reclutadores invierten mucho tiempo filtrando candidatos sin un criterio claro de afinidad con los requisitos del puesto.

## 2. Usuarios

- **Usuario principal:** Estudiante universitario que busca pasantías o empleos acordes a sus habilidades y revisa vacantes ordenadas por afinidad, accediendo desde computadora o teléfono móvil.
- **Usuario secundario:**Empresa o reclutador que publica ofertas, define las habilidades requeridas y revisa candidatos postulados, además de administración para gestionar el catálogo.

## 3. Objetivo y métrica de éxito

Un estudiante visualiza y ordena las vacantes compatibles con sus habilidades en menos de 5 segundos y envía una postulación en menos de 1 minuto.

## 4. Alcance del MVP

1. Registro e inicio de sesión con roles (estudiante, empresa/reclutador, administrador).
2. Perfil estudiantil con registro de habilidades y disponibilidad.
3. Publicación, consulta y filtrado de vacantes y pasantías.
4. Ranking de vacantes por coincidencia de habilidades (*skills matching*).
5. Postulación a vacantes y seguimiento del estado de postulaciones.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad | Carpeta |
| --- | --- |
| Autenticacion y roles | `src/auht` |
| Perfiles y habilidades de estudiantes|`src/students/` |
| Vacantes y pasantías | `src/vacancies/` |
| Ranking por coincidencia de habilidades | `src/matchings/` |
| Postulaciones | `src/applications/` |

## 5. Fuera de alcance

1. Clon ni copia de Computrabajo
2. pantallas de pago

-

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 |Registrar y autenticar usuarios según su rol (estudiante, empresa/reclutador, administrador)alta|
| RF-02 |Crear y editar perfil estudiantil con carrera, disponibilidad y habilidades | alta |
| RF-03 |Publicar, listar y filtrar vacantes o pasantías con habilidades requeridas | alta |
| RF-04 |Calcular y ordenar el ranking de vacantes por coincidencia de habilidades | alta |




## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.




## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  USUARIO ||--o| PERFIL_ESTUDIANTE : tiene
  USUARIO ||--o{ VACANTE : publica
  USUARIO ||--o{ POSTULACION : realiza
  PERFIL_ESTUDIANTE ||--o{ HABILIDAD_ESTUDIANTE : selecciona
  HABILIDAD ||--o{ HABILIDAD_ESTUDIANTE : coincide_en
  VACANTE ||--o{ HABILIDAD_VACANTE : requiere
  HABILIDAD ||--o{ HABILIDAD_VACANTE : se_evalua_en
  VACANTE ||--o{ POSTULACION : recibe

  USUARIO {
    int id PK
    text correo UK
    text rol
    timestamptz creado_en
  }

  PERFIL_ESTUDIANTE {
    int id PK
    int usuario_id FK
    text carrera
    text disponibilidad
  }

  HABILIDAD {
    int id PK
    text nombre UK
    text categoria
  }

  HABILIDAD_ESTUDIANTE {
    int perfil_id PK, FK
    int habilidad_id PK, FK
  }

  VACANTE {
    int id PK
    int reclutador_id FK
    text titulo
    text empresa
    text ubicacion
    text modalidad
    text descripcion
    timestamptz creado_en
  }

  HABILIDAD_VACANTE {
    int vacante_id PK, FK
    int habilidad_id PK, FK
  }

  POSTULACION {
    int id PK
    int vacante_id FK
    int estudiante_id FK
    text estado
    timestamptz postulado_en
  }
```

### Tablas, tipos y restricciones (PostgreSQL)

* **`usuarios`:** `id` (`SERIAL PRIMARY KEY`), `correo` (`TEXT UNIQUE NOT NULL`), `rol` (`TEXT NOT NULL CHECK (rol IN ('estudiante', 'reclutador', 'admin'))`), `creado_en` (`TIMESTAMPTZ NOT NULL DEFAULT NOW()`).
* **`perfiles_estudiante`:** `id` (`SERIAL PRIMARY KEY`), `usuario_id` (`INT NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE`), `carrera` (`TEXT NOT NULL`), `disponibilidad` (`TEXT NOT NULL`).
* **`habilidades`:** `id` (`SERIAL PRIMARY KEY`), `nombre` (`TEXT UNIQUE NOT NULL`), `categoria` (`TEXT`).
* **`habilidades_estudiante`:** `perfil_id` (`INT NOT NULL REFERENCES perfiles_estudiante(id) ON DELETE CASCADE`), `habilidad_id` (`INT NOT NULL REFERENCES habilidades(id) ON DELETE CASCADE`), clave primaria compuesta `(perfil_id, habilidad_id)`.
* **`vacantes`:** `id` (`SERIAL PRIMARY KEY`), `reclutador_id` (`INT NOT NULL REFERENCES usuarios(id)`), `titulo` (`TEXT NOT NULL`), `empresa` (`TEXT NOT NULL`), `ubicacion` (`TEXT NOT NULL`), `modalidad` (`TEXT NOT NULL`), `descripcion` (`TEXT`), `creado_en` (`TIMESTAMPTZ NOT NULL DEFAULT NOW()`).
* **`habilidades_vacante`:** `vacante_id` (`INT NOT NULL REFERENCES vacantes(id) ON DELETE CASCADE`), `habilidad_id` (`INT NOT NULL REFERENCES habilidades(id) ON DELETE CASCADE`), clave primaria compuesta `(vacante_id, habilidad_id)`.
* **`postulaciones`:** `id` (`SERIAL PRIMARY KEY`), `vacante_id` (`INT NOT NULL REFERENCES vacantes(id) ON DELETE CASCADE`), `estudiante_id` (`INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE`), `estado` (`TEXT NOT NULL DEFAULT 'postulado'`), `postulado_en` (`TIMESTAMPTZ NOT NULL DEFAULT NOW()`), restricción `UNIQUE (vacante_id, estudiante_id)`.

*(Nota de implementación actual: en el prototipo estático del Sprint 1, las habilidades seleccionadas y las postulaciones se persisten en `localStorage` en el navegador[cite: 1]; en la etapa de base de datos se respaldan en estas tablas).*





## 9. Reto técnico distintivo

Ordenar el ranking de vacantes por coincidencia de habilidades entre el perfil del estudiante y los requisitos de cada vacante.

## 10. Riesgos y preguntas abiertas

Empates en el raking 
Que la BD se vuelva lenta cuando haya muchos registros

¿Cómo se diferenciarán las vacantes o pasantías dirigidas a estudiantes frente a ofertas generales como las de Computrabajo?

¿Qué estados tendrá una postulación (por ejemplo: enviada, en revisión, aceptada o rechazada)?
---

## Modelo Entidad-Relacion (H10.1)

Entidades (6 tablas, relacion N:M en vacancy_skills): companies (1:N vacancies), vacancies (1:N applications, N:M skills via vacancy_skills), skills, students (1:N applications), applications.

Diagrama:
- companies [1:N] -> vacancies [1:N] -> applications [N:1] <- [1:N] students
- vacancies [N:M] <-> skills (tabla puente: vacancy_skills con required_level)
```text
+---------------+       1:N       +---------------+       1:N       +---------------+
|   companies   |---------------->|   vacancies   |---------------->|  applications |
+---------------+                 +---------------+                 +---------------+
| id (PK)       |                 | id (PK)       |                 | id (PK)       |
| name (UNIQUE) |                 | company_id(FK)|                 | vacancy_id(FK)|
| sector        |                 | title         |                 | student_name  |
| city          |                 | modality      |                 | student_email |
| created_at    |                 | stipend_usd   |                 | status        |
+---------------+                 | status        |                 | created_at    |
                                  | created_at    |                 +---------------+
                                  +---------------+
                                          |
                                          | N:M
                                          v
                                  +---------------+                 +---------------+
                                  | vacancy_skills|                 |     skills    |
                                  +---------------+                 +---------------+
                                  | vacancy_id(PK)|<--- 1:N --------| id (PK)       |
                                  | skill_id (PK) |                 | name (UNIQUE) |
                                  | required_level|                 | category      |
                                  +---------------+                 +---------------+
```