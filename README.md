# BulletinBoard — Laboratorio 5

**Curso:** Sistemas y Tecnologías Web  
**Universidad:** Universidad del Valle de Guatemala  
**Semestre:** 1, 2026  
**Docente:** Marlon Fuentes

---

## Descripción

Mini Blog / Bulletin Board que consume la API pública [DummyJSON – Posts]
(https://dummyjson.com/docs/posts). La aplicación permite listar posts, buscar 
por texto y crear nuevos posts, todo manejando los UI States correspondientes.

### Endpoints utilizados

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/posts?limit=30` | Lista los posts |
| GET | `/posts/search?q={query}` | Busca posts por texto |
| POST | `/posts/add` | Crea un nuevo post |

### Funcionalidades

- **Home:** Listado de posts en cards con título, cuerpo, tags, reacciones y vistas.
- **Búsqueda:** Campo de búsqueda con debounce (450ms) usando query params.
- **Crear post:** Formulario con título, cuerpo y tags. Envía JSON en el body.
- **UI States:** `idle`, `loading`, `success`, `empty`, `error` (con botón de retry).

---

Desarrollado en HTML, CSS y JavaScript puro — sin librerías ni frameworks.

---

## Guía de instalación

No requiere instalación ni dependencias.

1. Clona el repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/lab5-bulletinboard.git
   cd lab5-bulletinboard
   ```

2. Abre `index.html` directamente en tu navegador, **o** usa un servidor local:
   ```bash
   # Python 3
   python3 -m http.server 8080
   # Luego visita: http://localhost:8080
   ```

3. Para la versión desplegada visita: `https://TU_USUARIO.github.io/lab5-bulletinboard/`

---

## Capturas de pantalla

| Estado | Vista |
|--------|-------|
| Idle | ![idle](screenshots/idle.png) |
| Loading | ![loading](screenshots/loading.png) |
| Posts listados | ![success](screenshots/success.png) |
| Búsqueda | ![search](screenshots/search.png) |
| Empty | ![empty](screenshots/empty.png) |
| Error + Retry | ![error](screenshots/error.png) |
| Crear post | ![create](screenshots/create.png) |
| Post creado | ![created](screenshots/created.png) |
