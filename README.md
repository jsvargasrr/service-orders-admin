# OS Orders - Frontend (Angular)

## Requisitos
- Node.js 18+ (recomendado 20+)
- NPM 9+

## Instalación
```bash
cd frontend
npm install
```

## Configuración de API
Editar `src/environments/environment.ts`:
- `apiBaseUrl`: URL base del backend (por defecto `http://localhost:5000`)

## Ejecución
```bash
npm start
# o
ng serve
```

## Tests
```bash
npm test
# CI/headless
ng test --watch=false --browsers=ChromeHeadless
```

## Funcionalidades
- Login (JWT) + AuthGuard + AuthInterceptor
- Layout admin (sidebar + topbar)
- Dashboard (GET /orders/summary)
- Órdenes: listado con filtros + paginación + sorting + cambio rápido de estado
- Técnicos: CRUD
- Clientes: CRUD

## Notas de integración (backend como fuente de verdad)
- El frontend asume `ProblemDetails` para errores (RFC7807). Se mapea a toasts.
- Listados soportan respuesta `PagedResult` (`{ items, totalCount }`) o arreglo plano. Ajusta si el backend usa otra estructura.
- `PATCH /orders/{id}/status` se envía como `{ status: "InProgress" }`. Ajusta si el backend espera un body distinto.

## QA (smoke / edge cases)
### Autenticación
- Credenciales incorrectas: debe mostrar error de backend.
- Token inválido/expirado: interceptor redirige a `/login`.

### Órdenes
- Filtros combinables (status + texto + fechas): no debe romper paginación.
- Rangos de fecha invertidos (dateFrom > dateTo): backend debería responder 400 (se muestra toast).
- Cambio rápido de estado: id inexistente => mostrar error.

### CRUD
- Eliminar con confirmación.
- Validaciones required en formularios.
