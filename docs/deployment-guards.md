# Controles de despliegue MOMA (diciembre de 2026)

Producción conocida: https://motherboard-nu-seven.vercel.app/
Repositorio: https://github.com/alexgallegor/motherboard
Rama fuente de producción: `main`.

## Flujo de CI

- Un PR a `main` activa una única suite llamada **MOMA checks** / **Pruebas completas (seis placas)**.
- Un push adicional a la rama del PR actualiza esa misma ejecución mediante `synchronize` y cancela el intento anterior del mismo PR; no dispara otra suite por separado.
- Las pruebas incluyen sintaxis, WebGL, perfiles de las seis placas, componentes y modo prueba. Todos los errores o timeouts bloquean la fusión.
- La tarea `publish-after-green` solo intenta fusionar los PR internos de `alexgallegor` en ramas `moma-web/*` cuando `validate` termina con éxito.
- `workflow_dispatch` permite una comprobación manual, pero no autoriza fusionar por sí misma.
- No se permite fusionar desde el agente si las comprobaciones faltan, se cancelan, están pendientes o fallan.

## Protección de GitHub que requiere administración

La integración GitHub disponible puede leer el repositorio pero no consultar o cambiar la protección de `main` (HTTP 403). La lectura de rulesets no devolvió reglas. En `Settings > Rules > Rulesets`, crear o revisar una regla aplicable a `main`: impedir cambios directos, exigir PR y el check **Pruebas completas (seis placas)**. Revisar quién puede saltársela y los efectos sobre la fusión automática de GitHub Actions. No declarar esta protección activa sin comprobar el resultado.

## Vercel (cuenta separada, no conectada aquí)

La cuenta Vercel es distinta de la cuenta GitHub. Revisar en el proyecto correspondiente:

1. `Settings > Environments > Production > Branch Tracking`: apuntar a `main`.
2. `Settings > Build and Deployment > Deployment Checks`: activar comprobaciones obligatorias y asociar las pertinentes de GitHub Actions, para que Vercel no promocione un build hasta que pasen. Revisar si la función está disponible en el plan.
3. `Deployments`: confirmar el deployment **de producción** y su commit (no solo el preview) después de cada fusión.
4. Si se permite un despliegue manual directo, revisar quién puede promocionarlo o bloquear vías alternativas.

**Importante:** GitHub CI verde + fusión en main no demuestran que Vercel ya haya actualizado su dominio; y GitHub no tiene acceso al panel privado de Vercel. Sin confirmar estos ajustes no se puede garantizar que todas las vías de publicación estén protegidas.
