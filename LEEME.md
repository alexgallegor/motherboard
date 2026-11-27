# Laboratorio 3D de placas base GIGABYTE / MSI · Versión 4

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

## Modo exploración

- Rotación libre, zoom, vistas 3D/superior/lateral y búsqueda de componentes.
- Clic en la placa o en el catálogo: se abre la ficha técnica, el resto de la placa se atenúa y difumina, y se puede centrar la cámara en el componente.
- Ficha con vista del componente completo, características principales y referencia de página del manual.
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
- `dual.js`: selector de placa, sustitución de geometría y panel trasero B760.
- `texture.js`, `b760_texture.js`, `msi_texture.js`: imágenes de las placas incrustadas para uso sin conexión.
- `assets/`: copias WebP de las texturas para referencia y sustitución futura.

## Alcance y limitaciones

Es una reconstrucción visual didáctica **híbrida**: fotografía real de cada placa y geometrías WebGL en relieve. No es un modelo CAD medido ni un simulador de circuitos electrónicos. La fotografía MSI procede de la página 1 de la presentación adjunta; fotografía de la B760 procede del PDF de la práctica 4.2 aportada; su resolución original es de 800 × 800 píxeles, posteriormente recortada y escalada. El panel trasero se representa mediante ilustraciones vectoriales basadas en los manuales.

El programa está diseñado para funcionar con WebGL y dispone de una vista alternativa si WebGL no está disponible. La carga de archivos y la estructura JavaScript se han verificado; no ha sido posible realizar la validación visual automatizada con Chromium en el entorno de generación porque el navegador bloquea la navegación a las páginas locales.
