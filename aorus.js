'use strict';
/* B550M AORUS PRO AX rev. 1.0. Manual GIGABYTE 1101, páginas 4 y 6–19.
   Coordenadas normalizadas sobre la fotografía aportada, girada 90° a la izquierda. */
const AORUS_COMPONENTS=[
 bc('cpu','Procesamiento','Socket AMD AM4','Zócalo PGA para Ryzen','PROCESAMIENTO','El socket AM4 recibe procesadores AMD Ryzen de 3.ª generación y modelos Ryzen con gráficos Radeon compatibles.',[['Socket','AM4'],['Tipo','PGA']],6,[.43,.68,.24,.50],1.2,true),
 bc('chipset','Procesamiento','Chipset AMD B550','Bajo el disipador AORUS','CHIPSET','El chipset AMD B550 se encuentra bajo el disipador de la esquina inferior derecha y gestiona las conexiones de E/S.',[['Modelo','AMD B550'],['Ubicación','Bajo el disipador AORUS']],6,[.73,.91,.74,.94],1.25,true),
 bc('ram','Memoria y expansión','DDR4_A1/A2/B1/B2','Cuatro ranuras DIMM','MEMORIA','Cuatro zócalos DDR4 de doble canal con capacidad total documentada de hasta 128 GB.',[['Cantidad','4 × DDR4'],['Máximo','128 GB'],['Canales','2']],6,[.73,.91,.11,.68],.65,true),
 bc('pcie16','Memoria y expansión','PCIEX16','Ranura principal reforzada','EXPANSIÓN','Ranura PCI Express x16 conectada a la CPU: PCIe 4.0 x16 con Ryzen de 3.ª generación, o PCIe 3.0 con modelos Ryzen con gráficos Radeon.',[['Enlace','x16'],['Versión','4.0 o 3.0 según CPU']],6,[.20,.63,.74,.80],.62,true),
 bc('pcie2','Memoria y expansión','PCIEX2','Ranura larga secundaria','EXPANSIÓN','Ranura física x16 conectada al chipset y que funciona en modo PCIe 3.0 x2.',[['Enlace','PCIe 3.0 x2']],6,[.20,.63,.91,.96],.56,false),
 bc('pcie1','Memoria y expansión','PCIEX1','Ranura corta','EXPANSIÓN','Ranura PCIe 3.0 x1 conectada al chipset.',[['Enlace','PCIe 3.0 x1']],6,[.21,.39,.82,.88],.43,false),
 bc('m2a','Almacenamiento','M2A_CPU','M.2 bajo disipador largo','ALMACENAMIENTO','Zócalo M.2 de la CPU para SSD SATA o PCIe. Admite formatos 2242, 2260, 2280 y 22110. La versión PCIe depende del procesador.',[['Formatos','2242/2260/2280/22110'],['Conexión','CPU']],7,[.19,.67,.64,.73],.78,true),
 bc('m2b','Almacenamiento','M2B_SB','M.2 secundario','ALMACENAMIENTO','Zócalo M.2 del chipset para SSD SATA o PCIe 3.0 x4/x2 de formatos 2242, 2260 y 2280.',[['Formatos','2242/2260/2280'],['Conexión','Chipset B550']],7,[.40,.63,.83,.91],.40,false),
 bc('sata','Almacenamiento','SATA3 0/1/2/3','Cuatro puertos SATA','ALMACENAMIENTO','Cuatro conectores SATA de 6 Gb/s ubicados en el borde derecho.',[['Cantidad','4'],['Velocidad','6 Gb/s']],7,[.94,1,.73,.96],.55,true),
 bc('atx','Alimentación','ATX de 24 pines','Alimentación principal','ALIMENTACIÓN','Conector principal ATX de 24 contactos junto a las ranuras de memoria.',[['Pines','24'],['Identificador','ATX']],7,[.92,.99,.33,.56],.68,true),
 bc('atx12','Alimentación','ATX_12V de 8 pines','Alimentación de CPU','ALIMENTACIÓN','Conector auxiliar 2×4 para suministrar 12 V al procesador.',[['Pines','8'],['Identificador','ATX_12V']],13,[.22,.32,.03,.10],.70,false),
 bc('cpufan','Alimentación','CPU_FAN / CPU_OPT','Ventilación del procesador','REFRIGERACIÓN','Cabecera para el ventilador del procesador y cabecera adicional para ventilador o refrigeración líquida.',[['Cabeceras','2'],['Identificadores','CPU_FAN, CPU_OPT']],7,[.71,.86,.02,.10],.35,false),
 bc('sysfan','Alimentación','SYS_FAN1/2/3','Ventilación del chasis','REFRIGERACIÓN','Tres cabeceras para ventiladores de la caja, repartidas entre los bordes superior e inferior.',[['Cabeceras','3']],7,[.15,.27,.03,.10],.32,false),
 bc('fpanel','Conectores y puertos','F_PANEL','Botones y LED del frontal','CONECTORES INTERNOS','Cabecera para los botones y los indicadores de la caja.',[['Identificador','F_PANEL']],13,[.72,.91,.94,1],.30,true),
 bc('usbrear','Conectores y puertos','USB del panel trasero','USB-A y USB-C','PANEL TRASERO','El panel trasero tiene cuatro USB 2.0, tres USB 3.2 Gen 1, un USB 3.2 Gen 2 Type-A rojo y un Type-C Gen 2.',[['USB 2.0','4'],['USB 3.2 Gen 1','3'],['USB 3.2 Gen 2','Type-A + Type-C']],7,[0,.12,.17,.63],1.0,false),
 bc('usbcfront','Conectores y puertos','F_U32C','USB-C frontal','CONECTORES INTERNOS','Cabecera interna USB Type-C 3.2 Gen 1 para el frontal de la caja.',[['Interfaz','USB 3.2 Gen 1']],7,[.91,.98,.62,.72],.37,false),
 bc('usb3front','Conectores y puertos','F_U32','USB 3.2 frontal','CONECTORES INTERNOS','Cabecera para dos puertos USB 3.2 Gen 1 en el frontal.',[['Puertos','2']],7,[.91,.98,.68,.77],.37,false),
 bc('usb2front','Conectores y puertos','F_USB1 / F_USB2','USB 2.0 frontal','CONECTORES INTERNOS','Dos cabeceras USB 2.0 para los puertos frontales.',[['Cabeceras','2']],7,[.55,.76,.95,1],.30,false),
 bc('audiofront','Conectores y puertos','F_AUDIO','Audio frontal','CONECTORES INTERNOS','Conector de audio HD para el frontal de la caja.',[['Identificador','F_AUDIO']],13,[.09,.24,.95,1],.29,false),
 bc('rear','Conectores y puertos','Panel trasero','Vídeo, USB, red, Wi-Fi y audio','PANEL TRASERO','El panel incorpora DisplayPort, HDMI, USB, Ethernet 2.5GbE, dos conectores de antena, S/PDIF óptico y cinco jacks.',[['Vídeo','DisplayPort + HDMI'],['Red','RJ-45 + antenas Wi-Fi']],7,[0,.13,.02,.63],1.0,false),
 bc('lan','Conectores y puertos','RJ-45 Ethernet','Red cableada 2.5GbE','PANEL TRASERO','Conector RJ-45 del controlador Realtek 2.5GbE.',[['Velocidad','Hasta 2,5 Gb/s']],6,[0,.12,.38,.53],.9,false),
 bc('wifi','Conectores y puertos','Antenas Wi-Fi','Dos conectores SMA','PANEL TRASERO','Los dos conectores SMA permiten instalar la antena. La placa de la fotografía es PCB rev. 1.0, con Intel Wi-Fi 6 AX200; el manual también describe la rev. 1.1 con AMD Wi-Fi 6E RZ608.',[['Foto','PCB rev. 1.0'],['Módulo','Intel Wi-Fi 6 AX200']],6,[0,.12,.03,.19],.9,false),
 bc('audio','Conectores y puertos','Audio trasero','Cinco jacks y S/PDIF','PANEL TRASERO','El panel trasero incluye cinco conectores analógicos y una salida óptica S/PDIF.',[['Codec','Realtek ALC1200'],['Jacks','5']],6,[0,.13,.56,.81],.9,false),
 bc('battery','Control y otros','BAT · pila CMOS','Pila de botón','CONTROL','Mantiene el reloj y los ajustes de configuración cuando el equipo está desconectado.',[['Identificador','BAT']],13,[.65,.76,.72,.83],.31,true),
 bc('bios','Control y otros','M_BIOS · UEFI AMI','Memoria flash BIOS','FIRMWARE','Chip de firmware UEFI AMI marcado como M_BIOS en el plano de la placa.',[['Flash','256 Mbit'],['Identificador','M_BIOS']],8,[.30,.42,.60,.67],.27,false),
 bc('cmos','Control y otros','CLR_CMOS','Borrado de CMOS','CONTROL','Dos contactos para borrar los ajustes de CMOS con el equipo apagado y desconectado.',[['Identificador','CLR_CMOS']],13,[.72,.82,.85,.92],.25,false),
 bc('vrm','Control y otros','VRM y disipadores','Alimentación de CPU','ELECTRÓNICA','Etapa de regulación de tensión alrededor del socket, cubierta en parte por los disipadores de aluminio.',[['Función','Alimentación de CPU']],4,[.15,.70,.02,.60],1.6,false),
 bc('rgb','Control y otros','D_LED / LED_C','Cabeceras de iluminación','CONTROL','Dos cabeceras LED direccionables y dos RGB, más una cabecera LED_CPU.',[['D_LED','2'],['LED_C','2']],7,[.82,.94,.02,.10],.27,false),
 bc('tpm','Control y otros','TPM','Módulo de plataforma segura','CONTROL','Cabecera de 2×6 contactos para el módulo GC-TPM2.0_S indicado en el manual.',[['Pines','2 × 6']],7,[.42,.54,.95,1],.28,false),
 bc('qflash','Control y otros','Q-Flash Plus','Actualización de BIOS','CONTROL','Botón y puerto USB dedicados para actualizar la BIOS incluso con el equipo apagado.',[['Botón','Q-Flash Plus'],['Puerto','USB dedicado']],10,[0,.12,.25,.39],.95,false)
];
const AORUS_ADVANCED_POOL=AORUS_COMPONENTS.filter(c=>!['rear','usbrear','lan','wifi','audio','sysfan','rgb','vrm'].includes(c.id)).map(c=>c.id);
const AORUS_REAR_INFO={
 usb2:['USB 2.0','Cuatro puertos USB 2.0/1.1 para periféricos.'],dp:['DisplayPort','Salida de vídeo DisplayPort 1.4; requiere procesador con gráficos integrados.'],hdmi:['HDMI','Salida HDMI 2.1; requiere procesador con gráficos integrados.'],usb3:['USB 3.2 Gen 1','Tres puertos Type-A de 5 Gb/s, uno dedicado también a Q-Flash Plus.'],usbred:['USB 3.2 Gen 2 Type-A','Puerto rojo de 10 Gb/s.'],usbc:['USB 3.2 Gen 2 Type-C','Puerto reversible de 10 Gb/s.'],wifi:['Antenas Wi-Fi','Dos conectores SMA 2T2R para la antena incluida.'],lan:['Ethernet RJ-45','Conexión Realtek 2.5GbE.'],spdif:['S/PDIF óptico','Salida de audio digital óptico.'],analog:['Audio analógico','Cinco jacks asociados al codec Realtek ALC1200.'],qflash:['Q-Flash Plus','Botón para actualizar la BIOS mediante el puerto USB dedicado.']
};
function buildAorusGeometry(){
 const black=[.09,.10,.12],dark=[.17,.19,.22],metal=[.70,.73,.76];
 mesh.box(0,0,0,BOARD_W,.30,BOARD_D,[.045,.05,.055]);
 box(.55,.365,.29,.26,.46,metal);box(.55,.365,.22,.21,.06,black,BASE_Y+.44);box(.55,.365,.17,.16,.025,dark,BASE_Y+.49);
 for(const [u,v] of [[.43,.24],[.68,.24],[.43,.49],[.68,.49]])cyl(u,v,.18,.1,metal,BASE_Y+.5);
 // Los disipadores serigrafiados y cepillados quedan visibles en la fotografía real.
 // El relieve sólo perfila sus bordes para no tapar el diseño de AORUS.
 box(.15,.31,.012,.51,.28,metal);box(.15,.56,.27,.012,.24,metal);
 box(.48,.055,.34,.012,.25,metal);
 for(const u of [.755,.795,.835,.875])slot(u,.39,.021,.54,black,'z',true);
 slot(.42,.77,.48,.027,metal,'x',true);slot(.42,.935,.48,.024,black,'x',true);slot(.29,.85,.17,.018,black,'x',true);
 box(.43,.685,.45,.012,.23,metal);box(.82,.74,.23,.012,.26,metal);
 for(const v of [.78,.84,.89,.94])box(.973,v,.065,.038,.52,black);
 header(.965,.44,2,12,.011,.014,black);header(.27,.055,4,2,.014,.015,black);
 for(const [u,v] of [[.76,.05],[.83,.05],[.19,.055],[.70,.98],[.57,.98],[.92,.67]])header(u,v,4,1,.012,.008,black);
 cyl(.705,.76,.88,.13,black);cyl(.705,.76,.78,.18,metal,BASE_Y+.13);
 for(const [u,v] of [[.39,.15],[.39,.21],[.39,.27],[.39,.33],[.39,.39],[.39,.45],[.62,.12],[.67,.12]])box(u,v,.032,.029,.35,dark);
 for(const [u,v] of [[.05,.05],[.95,.05],[.06,.57],[.94,.60],[.06,.96],[.95,.96]]){cyl(u,v,.22,.04,metal,BASE_Y+.03);cyl(u,v,.12,.05,black,BASE_Y+.07)}
}
