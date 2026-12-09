# Laboratorio 3D de placas base GIGABYTE / MSI / ASUS · Versión 8

Simulador educativo de MOMA que funciona íntegramente en el navegador, incluso sin conexión a Internet.

## Ejecución local

1. Descomprime el ZIP completo.
2. Abre `index.html` en Chrome, Edge o Firefox.
3. Selecciona la placa en el desplegable «PLACA», en la cabecera.

No requiere instalar Node.js, paquetes, extensiones, aplicaciones ni iniciar un servidor web. También puede alojarse en Vercel como proyecto **estático**: basta con desplegar el contenido de esta carpeta.

## Placas incorporadas

**GA-780T-D3L, revisión 3.1:** socket AM3+, AMD 760G y SB710, memoria DDR3, ranuras PCIe y PCI convencionales, SATA 3 Gb/s e IDE. 22 elementos disponibles para la exploración. Las fichas se basan en el manual GA-780T-D3L Rev. 3101 aportado.

**B760 GAMING X DDR4, revisión 1.0:** socket Intel LGA1700, chipset Intel B760 PCH, cuatro ranuras DDR4, PCI Express, tres conectores M.2 PCIe, cuatro SATA 6 Gb/s, ATX 24 + CPU 8 pines, UEFI AMI, USB trasero y frontal, ventiladores y panel frontal. 25 elementos disponibles para la exploración. Las fichas se basan en el manual de la serie B760 Gaming X, revisión 1302, y en la práctica 4.2 aportados.

Importante: el manual de la serie B760 documenta **cuatro variantes**. Se ha seleccionado deliberadamente la variante **B760 GAMING X DDR4, sin AX**, la que corresponde a la fotografía incluida en la práctica. Esta variante no tiene ranuras DDR5 ni antenas Wi-Fi. El chipset Intel B760 concentra funciones de E/S; no existen puentes norte y sur físicamente separados como en la GA-780T-D3L.

**MSI MPG B550 GAMING PLUS (MS-7C56):** socket AM4, chipset AMD B550 bajo disipador, 4 DIMM DDR4 hasta 128 GB, dos PCIe x16 físicas, dos PCIe x1, 2 M.2, seis SATA 6 Gb/s, ATX 24 + EPS 8 pines, UEFI AMI, puertos USB y audio del panel trasero e internos. Catálogo de 27 componentes identificables. Datos contrastados con el manual MSI suministrado (edición 2024/01), especialmente páginas 17–20, 23, 26–43. El chip BIOS es documental, sin ubicación física verificable, por lo que se excluye de ambos niveles de evaluación.

**GIGABYTE B850M GAMING X WIFI6E:** placa micro ATX de 24,4 × 24,4 cm, socket AM5, chipset AMD B850, cuatro ranuras DDR5 hasta 256 GB, dos M.2, cuatro SATA 6 Gb/s, alimentación ATX de 24 pines y CPU de 8 pines. Catálogo de 31 zonas explorables, panel trasero propio y pruebas de ambos niveles. La fotografía procede de la primera página de la presentación aportada. Se contrastó con el manual GIGABYTE de la serie B850M, revisión 1004, especialmente las páginas 4, 8–10 y 16–17. La presentación llama B650 al chipset, pero el manual confirma **B850**. La variante WIFI6E sí incorpora conectores de antena.

**ASUS PRIME B550M-A/CSM:** placa micro ATX de 24,4 × 24,4 cm, socket AM4, chipset AMD B550, cuatro DIMM DDR4 hasta 128 GB, una ranura PCIe x16, dos PCIe x1, dos M.2 y cuatro SATA 6 Gb/s. El catálogo incluye fichas, geometría, panel trasero y las dos pruebas. La ficha CSM de ASUS corresponde al programa comercial Corporate Stable Model y remite al manual **PRIME B550M-A E16550** aportado. La foto de la presentación muestra la variante **PRIME B550M-A (WI-FI)**; por eso la textura utilizada procede de la [fotografía oficial ASUS del modelo sin Wi-Fi](https://www.asus.com/motherboards-components/motherboards/prime/prime-b550m-a/). La placa simulada no tiene antenas Wi-Fi y su panel trasero sigue las páginas 1-6 y 1-7 del manual.

**GIGABYTE B550M AORUS PRO AX, PCB rev. 1.0:** placa micro ATX de 24,4 × 24,4 cm con socket AM4, chipset AMD B550, cuatro DIMM DDR4 hasta 128 GB, una PCIe x16 principal, una segunda ranura física x16 con enlace x2, una PCIe x1, dos M.2 y cuatro SATA 6 Gb/s. Incluye panel trasero propio, fichas de 30 zonas y pruebas básica y avanzada. La fotografía aportada indica **REV:1.0** y se ha girado para mostrar los puertos traseros a la izquierda; el manual rev. 1101 documenta esta PCB con Intel Wi-Fi 6 AX200 y también la PCB rev. 1.1 con otro módulo. Se han usado los datos de la rev. 1.0 y el diagrama trasero de las páginas 10–11.

## Modo exploración

- Rotación libre, zoom, vistas 3D/superior/lateral y búsqueda de componentes. Los cuatro botones de flecha desplazan la placa en pantalla según la vista actual; también se puede usar W/A/S/D. «Restablecer vista» la centra de nuevo.
- Clic en la placa o en el catálogo: se abre la ficha técnica, el resto de la placa se atenúa y difumina, y se puede centrar la cámara en el componente.
- Ficha con vista del componente completo, características principales y referencia de página del manual. El botón «Lupa» de la fotografía amplía la zona bajo el cursor o el dedo; se puede arrastrar para recorrerla.
- Vista ampliada del panel trasero, independiente para cada modelo. Etiquetas opcionales.
- Selección de piezas contiguas mejorada mediante distancia a polígonos proyectados.

## Modo prueba (dos niveles)

Se pulsa **Modo prueba** y se elige uno de los dos niveles. Cada nivel realiza **cinco preguntas aleatorias**, una respuesta confirmada por pregunta. No se muestra ninguna corrección durante el cuestionario: al finalizar aparece una nota sobre 10 y un resumen con las soluciones y localizaciones.

**Nivel básico:** cinco preguntas aleatorias sobre las familias principales (nueve para la MSI, diez para las GIGABYTE, porque la ubicación física del chip BIOS MSI no está verificada): socket, chipset/puentes, memoria, ranuras de expansión, SATA/IDE/M.2, USB, alimentación de fuente, ventiladores, panel frontal y BIOS. Si en una categoría existen varias ubicaciones válidas, cualquiera de ellas cuenta como acierto (por ejemplo, ATX 24 o ATX 12 V en la pregunta de alimentación).

**Nivel avanzado:** mantiene el comportamiento de la versión anterior: cinco componentes concretos diferentes seleccionados aleatoriamente de un banco más amplio. Las respuestas deben corresponder al elemento exacto nombrado.

En ambos niveles, al hacer clic en la placa se resalta el componente más cercano. Si hay elementos próximos, puede alternarse entre candidatos antes de confirmar. La evaluación se ejecuta localmente; no registra nombres ni envía respuestas a Moodle o a ningún servidor.

## Archivos

- `index.html`: interfaz.
- `styles.css`: diseño adaptable.
- `app.js`: motor WebGL con alternativa gráfica de compatibilidad.
- `enhancements.js`: enfoque, panel trasero de la primera placa, selección y evaluación.
- `board2.js`: catálogo y geometría 3D de la B760 DDR4.
- `msi.js`: catálogo y geometría 3D MSI.
- `msi_rear.js`: panel trasero MSI esquemático, conectores seleccionables.
- `msi_texture.js`: fotografía rectificada MSI integrada.
- `b850.js`: catálogo y geometría 3D de la B850M.
- `b850_rear.js`: panel trasero esquemático de la B850M.
- `asus.js`: catálogo y geometría de la PRIME B550M-A/CSM.
- `asus_rear.js`: panel trasero esquemático ASUS.
- `aorus.js`: catálogo y geometría de la B550M AORUS PRO AX.
- `aorus_rear.js`: panel trasero esquemático AORUS.
- `dual.js`: selector de placa y sustitución de geometría, fotografía y panel trasero.
- `texture.js`, `b760_texture.js`, `msi_texture.js`, `b850_texture.js`, `asus_texture.js`, `aorus_texture.js`: imágenes incrustadas para uso sin conexión.

## Detalle mejorado de RAM y alimentación (versión 8)

Los seis perfiles comparten geometrías específicas para los zócalos RAM: canal central, dos filas de contactos, muesca y pestañas de retención. Los conectores ATX y CPU/EPS representan cavidades hembra individuales y cierre mecánico; se respetan los 24, 8 y 4 contactos según el modelo. En la ficha se conserva la fotografía completa y se añade un detalle vectorial ampliable. Son representaciones educativas, no esquemas eléctricos ni dimensiones CAD. Todo sigue funcionando sin conexión, con el mismo motor WebGL.

## Alcance y limitaciones

Es una reconstrucción visual didáctica **híbrida**: fotografía real de cada placa y geometrías WebGL en relieve. No es un modelo CAD medido ni un simulador de circuitos electrónicos. Las fotografías MSI y B850M proceden de las presentaciones aportadas; la B760 procede del PDF de la práctica 4.2, la ASUS de su página oficial y la B550M AORUS PRO AX de la fotografía aportada. El panel trasero se representa mediante ilustraciones vectoriales basadas en los manuales.

El programa está diseñado para funcionar con WebGL y dispone de una vista alternativa si WebGL no está disponible.
