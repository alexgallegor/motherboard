# Inventario geométrico de las seis placas (revisión abierta)

La CI ejecuta `node .moma-ci/geometry-inventory.cjs` en la etapa de sintaxis,
además de la comprobación de regresión de las mallas y del montaje AM3+.
Se generan siete JSON en el artefacto `geometry-report/`: resumen más un
inventario por placa, con tipo, coordenadas, límites, localización de código y
rango de vértices realmente emitidos, por primitiva. La suma de rangos debe
coincidir con el número de vértices. Este inventario no aprueba la geometría.

Se comprueban cajas y cilindros mediante intersección de intervalos y sección
circular, con tolerancia de 0,025 unidades de escena. Se identifican cuerpos
coincidentes, salientes respecto al PCB y penetraciones bajo su superficie.
La PCB se registra por separado; los contactos sin penetración no cuentan.
Los grupos de sockets, ranuras, cabeceras y SATA registran cada instancia.
Los resultados no agrupados requieren asignar identidad física a cada pieza;
uniones internas de un ensamblaje pueden ser legítimas, pero han de revisarse.
Las caras y triángulos directos quedan inventariados, no certificados.

## Primera medición

| Placa | Primitivas | Candidatos entre grupos/no agrupados | Coincidencias exactas de sólidos |
|---|---:|---:|---:|
| GA-780T-D3L | 4117 | 25 | 0 |
| B760 GAMING X DDR4 | 4609 | 200 | 1 |
| MPG B550 GAMING PLUS | 4747 | 140 | 0 |
| B850M GAMING X WIFI6E | 4639 | 91 | 0 |
| PRIME B550M-A/CSM | 4945 | 281 | 0 |
| B550M AORUS PRO AX | 4207 | 40 | 0 |

No son cifras de defectos confirmados. Por ejemplo, luz de conectores traseros
fuera del PCB puede ser correcta. En B760 se encuentran dos cajas con los mismos
límites en el panel trasero (io3d.js, rim/rect), y varios solapes de cuerpos
traseros con volúmenes de board2.js. Priorizar su clasificación y contraste
con el manual y las vistas laterales antes de corregir. En ASUS existe el
mayor número de candidatos. Los seis modelos son idénticos a main: estos
hallazgos no se deben a la nueva lección.

Pendiente: agrupación física completa, penetración exacta de superficies,
uniones/contactos y salientes clasificados, coincidencias coplanares, contraste
de orientación y escala de texturas, vistas ortogonales y revisión manual de cada
placa. Mantener el PR en borrador hasta cerrar esos puntos; un check de inventario
correcto solo indica que se ha generado evidencia completa de primitivas.
