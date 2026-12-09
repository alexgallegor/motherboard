# Proyecto MOMA: simulador 3D de placas base

Web pública conocida: https://motherboard-nu-seven.vercel.app/
Repositorio: alexgallegor/motherboard (main = producción).

Seis perfiles: ga780, b760, msi, b850, asus y aorus.
La interfaz WebGL es estática y funciona sin conexión. Conservar todas las placas,
sus texturas, catálogo y zonas de clic, paneles traseros, desenfoque, fichas
y dos niveles de cuestionario (cinco preguntas, un intento, resultado final).

## Cambios de producto
Nunca modificar la aplicación directamente en main.
Para cada petición: crear rama moma-web/<descripción> desde main, implementar,
abrir pull request y consultar GitHub Actions "MOMA checks".

La CI se dispara automáticamente **solo por `pull_request` a `main`**.
No se dispara por cada push en una rama: evita ejecutar dos veces Playwright.
`workflow_dispatch` es manual y jamás fusiona. Los nombres de los checks
permanecen estables para que GitHub y Vercel puedan exigirlos.
La publicación es AUTOMÁTICA exclusivamente si todas las pruebas acaban con
éxito. Un fallo, prueba ausente, cancelada o en espera bloquea la fusión.

Si GitHub no permite fusionar desde Actions, DETENERSE e informar.
Sin protección efectiva de `main` y Deployment Checks de Vercel verificados,
no afirmar garantía absoluta de publicación segura. La conexión de Vercel usa
una cuenta diferente: no se pueden consultar sus Settings solo desde GitHub.
Si Vercel no tiene Deployment Checks activos, no afirmar que se garantiza
el bloqueo de producción para otras vías. Solicitar activar la protección
de main y los Deployment Checks en la cuenta del proyecto.

Pruebas que recorren las seis placas: una prueba Playwright por placa para
no agotar el timeout global de 60 s al comprobar seis cuestionarios seguidos.
No elevar timeouts para encubrir bloqueos reales. Inspeccionar trazas al fallar.

Las pruebas residen en .moma-ci/ (fuera de la web estática) y comprueban
WebGL, fichas de RAM/ATX/EPS, seis placas, paneles traseros y los dos niveles.
El repo contiene archivos de textura muy grandes: cambiarlos solo si es necesario.
No inventar especificaciones del hardware: contrastar con el manual exacto.
