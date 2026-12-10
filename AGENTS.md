# Proyecto MOMA: simulador 3D de placas base

Web pública conocida: https://motherboard-nu-seven.vercel.app/
Repositorio: alexgallegor/motherboard (main = producción).

Seis perfiles: ga780, b760, msi, b850, asus y aorus.
La interfaz WebGL es estática y funciona sin conexión. Conservar todas las placas,
sus texturas, catálogo y zonas de clic, paneles traseros, desenfoque, fichas
y dos niveles de cuestionario (cinco preguntas, un intento, resultado final).

## Desarrollo y publicación
Crear la rama moma-web/<descripción> desde main y trabajar en un PR en borrador.
Servir la copia de trabajo en local, por ejemplo con `python -m http.server 8000`,
y probar el alcance de cada cambio con el usuario. En cambios compartidos,
ampliar la validación local a las placas afectadas.

Cuando el lote esté validado en local, marcar el PR como listo para revisión.
GitHub Actions ejecuta «Pruebas completas (seis placas)» sobre el candidato.
Si hay un cambio posterior, volver a validar el candidato actualizado.
Fusionar mediante PR cuando las comprobaciones obligatorias sean satisfactorias.

El push a main ejecuta la suite sobre el commit resultante. Publicar en Vercel
únicamente el SHA exacto de main que haya superado las comprobaciones obligatorias.
La publicación es explícita. Los cambios de rama y las fusiones no la disparan.
Verificar el SHA que sirve el dominio público después de publicar.

Pruebas que recorren las seis placas: una prueba Playwright por placa para
no agotar el timeout global de 60 s al comprobar seis cuestionarios seguidos.
No elevar timeouts para encubrir bloqueos reales. Inspeccionar trazas al fallar.

Las pruebas residen en .moma-ci/ (fuera de la web estática) y comprueban
WebGL, fichas de RAM/ATX/EPS, seis placas, paneles traseros y los dos niveles.
El repo contiene archivos de textura muy grandes: cambiarlos solo si es necesario.
No inventar especificaciones del hardware: contrastar con el manual exacto.
