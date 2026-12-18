# Montaje AM3+ · GA-780T-D3L rev. 3.1

Seleccionar Socket AM3+ en el explorador. Tras la ficha técnica se muestra un visor WebGL independiente del visor principal. Se puede ampliar sin salir de la aplicación. La demostración contiene seis pasos, reproducción automática, pausa, avance, retroceso y reinicio; la práctica permite operar la palanca, girar e intentar insertar la CPU y comprobar el cierre. Los errores reciben feedback y se evita cualquier penetración físicamente incorrecta.

El modelo representa un procesador de la familia AMD FX, sin atribuir compatibilidad a una referencia comercial o BIOS no confirmada. El manual oficial de la GA-780T-D3L rev. 3.1 (págs. 13-14) describe preparación, orientación por pin 1, apertura completa de palanca, inserción sin fuerza, sujeción y bloqueo. Fuente: https://download1.gigabyte.com/Files/Manual/mb_manual_ga-780t-d3l_v.3.1_e.pdf#page=14. No incluye montaje de disipador ni aplicación de pasta térmica; se advierte que son imprescindibles antes de encender.

La escena didáctica extrae las mallas reales del PCB y componentes próximos de la GA780 y sustituye el socket estático solo en el visor de montaje. El modelo original de la placa permanece intacto. Los 898 orificios y pines ilustrativos, el cierre y el encapsulado no son CAD ni un pinout eléctrico. No se usa la imagen de rev. 4.0 para justificar dimensiones de rev. 3.1.

## Validación

- `npm run check:syntax` en .moma-ci: sintaxis de todos los scripts y prueba geométrica pura. Los seis perfiles emiten exactamente la malla de main 178495745e9bdd6c0c6cc35041274a9e9d88d693 (incluye paneles frontal/trasero). Se comprueba SHA-256, número de vértices, finitud y se guardan límites XYZ. La igualdad demuestra ausencia de cambios en la geometría principal, no certifica ausencia de incidencias preexistentes.
- En la lección, se comprueba la geometría real de las piezas, correspondencia de orificios y pines, ausencia de intersecciones CPU/socket al asentar, control negativo con desplazamiento lateral de media separación, contacto legítimo y finitud.
- `npm test`: suite completa de seis placas y cuestionarios, más siete pruebas de montaje (dos del flujo nuevo y cinco de regresión por perfil); capturas de cada paso y del montaje final ampliado.
- Pendiente revisión visual de capturas, ejecución Chromium y auditoría exhaustiva de los cinco perfiles distintos de GA780. No pasar el borrador a candidato ni publicar hasta cumplir los criterios MOMA.
