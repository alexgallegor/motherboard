'use strict';
/* B850M GAMING X WIFI6E. Manual GIGABYTE rev. 1004, páginas 4, 8-10, 16-17 y 19-31.
   Imagen: página 1 de la presentación aportada. Coordenadas relativas a esa fotografía. */
const B850_COMPONENTS=[
 bc('cpu','Procesamiento','Socket AMD AM5','Ryzen 7000, 8000 y 9000','PROCESAMIENTO','Zócalo LGA AM5 para procesadores AMD Ryzen compatibles. Los contactos están en la placa.',[['Socket','AM5'],['Familias','Ryzen 7000 / 8000 / 9000']],8,[.39,.67,.15,.50],1.15,true),
 bc('chipset','Procesamiento','Chipset AMD B850','Bajo el disipador inferior derecho','CHIPSET','El chipset AMD B850 gestiona conexiones de E/S. La CPU integra las funciones que antes se atribuían al puente norte.',[['Modelo','AMD B850'],['Ubicación','Disipador inferior derecho']],8,[.70,.96,.68,.94],1.25,true),
 bc('ram','Memoria y expansión','DDR5_A1 / A2 / B1 / B2','Cuatro ranuras DIMM','MEMORIA','Cuatro zócalos DDR5 de doble canal; capacidad máxima documentada de 256 GB.',[['Cantidad','4 × DDR5'],['Máximo','256 GB'],['Canales','2']],8,[.73,.91,.08,.61],.68,true),
 bc('pcie16','Memoria y expansión','PCIEX16','Ranura principal reforzada','EXPANSIÓN','Ranura PCI Express x16 principal para la tarjeta gráfica, conectada al procesador.',[['Identificador','PCIEX16'],['Conexión','CPU']],8,[.16,.71,.60,.69],.61,true),
 bc('pcie4','Memoria y expansión','PCIEX4','Ranura secundaria de longitud x16','EXPANSIÓN','Ranura secundaria de formato físico x16 y enlace eléctrico x4.',[['Identificador','PCIEX4'],['Enlace','x4']],8,[.16,.68,.89,.95],.56,false),
 bc('m2a','Almacenamiento','M2A_CPU','M.2 principal bajo disipador','ALMACENAMIENTO','Ranura M.2 conectada a la CPU. Con Ryzen 9000/7000 admite SSD PCIe 5.0 x4; con Ryzen 8000, PCIe 4.0.',[['Formatos','25110 / 22110 / 2580 / 2280'],['Interfaz','PCIe 5.0 o 4.0 según CPU']],9,[.18,.69,.70,.79],.79,true),
 bc('m2b','Almacenamiento','M2B_CPU','M.2 secundaria vertical','ALMACENAMIENTO','Segunda ranura M.2 conectada a la CPU; admite SSD 22110 y 2280. El número de líneas depende del procesador.',[['Formatos','22110 / 2280'],['Interfaz','PCIe 4.0 x4/x2 según CPU']],9,[.568,.618,.803,.899],.42,false),
 bc('sata','Almacenamiento','SATA3 0–3','Cuatro puertos SATA 6 Gb/s','ALMACENAMIENTO','Cuatro conectores SATA de 6 Gb/s situados en el borde derecho.',[['Cantidad','4'],['Velocidad','6 Gb/s']],9,[.928,1,.753,.925],.55,true),
 bc('atx','Alimentación','ATX de 24 pines','Alimentación principal','ALIMENTACIÓN','Conector principal de alimentación ATX de 24 pines junto a los módulos DDR5.',[['Pines','24'],['Identificador','ATX']],9,[.94,.99,.19,.52],.75,true),
 bc('atx12','Alimentación','12V_2X4 de 8 pines','Alimentación de CPU','ALIMENTACIÓN','Conector auxiliar de 8 pines para la alimentación del procesador.',[['Pines','8'],['Identificador','12V_2X4']],9,[.18,.30,.02,.08],.72,false),
 bc('cpufan','Alimentación','CPU_FAN / CPU_OPT','Ventilación del procesador','REFRIGERACIÓN','Cabeceras de cuatro contactos para ventilador de CPU y ventilador o bomba opcional.',[['Cantidad','2 cabeceras'],['Pines','4 cada una']],9,[.56,.76,.01,.09],.42,false),
 bc('sysfan','Alimentación','SYS_FAN1 / FAN2_PUMP','Ventilación del chasis','REFRIGERACIÓN','Dos cabeceras de cuatro contactos para ventilador del sistema y ventilador o bomba.',[['Cantidad','2 cabeceras'],['Pines','4 cada una']],9,[.80,.99,.43,.98],.35,false),
 bc('fpanel','Conectores y puertos','F_PANEL','Botones y LED del frontal','CONECTORES INTERNOS','Cabecera para botón de encendido, reinicio y LED de la caja.',[['Identificador','F_PANEL'],['Ubicación','Borde inferior derecho']],9,[.765,.928,.956,.998],.32,true),
 bc('usbrear','Conectores y puertos','USB del panel trasero','USB-A y USB-C','PANEL TRASERO','Cuatro USB 2.0, dos USB 3.2 Gen 1, un USB 3.2 Gen 2 Type-A y un Type-C Gen 2.',[['USB 2.0','4'],['USB 3.2 Gen 1','2'],['USB 3.2 Gen 2','1 Type-A + 1 Type-C']],9,[0,.12,.17,.64],1.0,false),
 bc('usbcfront','Conectores y puertos','FU3C_10G','USB-C frontal','CONECTORES INTERNOS','Cabecera interna USB Type-C 3.2 Gen 2 para el frontal de la caja.',[['Identificador','FU3C_10G'],['Velocidad','10 Gb/s']],9,[.92,.99,.55,.69],.42,false),
 bc('usb3front','Conectores y puertos','FU3A_5G','USB 3.2 frontal','CONECTORES INTERNOS','Cabecera para dos puertos frontales USB 3.2 Gen 1.',[['Identificador','FU3A_5G'],['Puertos','2']],9,[.92,.99,.88,.99],.38,false),
 bc('usb2front','Conectores y puertos','FUSB_1 / FUSB_2','USB 2.0 frontal','CONECTORES INTERNOS','Dos cabeceras internas para cuatro puertos USB 2.0.',[['Cabeceras','2'],['Puertos','4']],9,[.48,.75,.95,1],.32,false),
 bc('audiofront','Conectores y puertos','F_AUDIO','Audio del panel frontal','CONECTORES INTERNOS','Cabecera de audio para los conectores frontales de la caja.',[['Identificador','F_AUDIO']],9,[.08,.22,.95,1],.30,false),
 bc('rear','Conectores y puertos','Panel trasero','Vídeo, USB, red, Wi-Fi y audio','PANEL TRASERO','Panel de conexiones con HDMI, dos DisplayPort, PS/2, USB, Ethernet 2.5 GbE, antenas y tres jacks de audio.',[['Vídeo','HDMI + 2 DisplayPort'],['Red','RJ-45 2.5 GbE + antenas Wi-Fi']],10,[0,.15,.02,.76],1.15,false),
 bc('lan','Conectores y puertos','RJ-45 Ethernet','Red cableada 2.5 GbE','PANEL TRASERO','Conector RJ-45 del controlador Realtek 2.5GbE.',[['Velocidad','Hasta 2,5 Gb/s']],10,[0,.14,.48,.62],1.0,false),
 bc('wifi','Conectores y puertos','Antenas Wi-Fi','Dos conectores 2T2R','PANEL TRASERO','Conectores de antena de la variante B850M GAMING X WIFI6E.',[['Cantidad','2'],['Variante','WIFI6E']],10,[0,.12,.58,.69],1.0,false),
 bc('audio','Conectores y puertos','Audio trasero','Tres conectores jack','PANEL TRASERO','Tres conectores analógicos para entrada, salida y micrófono. La configuración de 7.1 canales usa también audio frontal.',[['Jacks','3'],['Canales','Hasta 7.1 con panel frontal']],17,[0,.13,.69,.81],.9,false),
 bc('battery','Control y otros','BAT · pila CMOS','Pila de botón','CONTROL','Pila para mantener el reloj y los ajustes CMOS cuando se desconecta el equipo.',[['Identificador','BAT']],4,[.186,.278,.778,.851],.34,true),
 bc('bios','Control y otros','M_BIOS · UEFI AMI','Memoria flash de 256 Mbit','FIRMWARE','Chip de firmware UEFI AMI marcado como M_BIOS en el plano de la placa.',[['Fabricante','AMI'],['Flash','256 Mbit']],10,[.48,.63,.79,.90],.33,false),
 bc('cmos','Control y otros','CLR_CMOS','Borrado de CMOS','CONTROL','Jumper para borrar los ajustes de la CMOS. Se utiliza con el equipo apagado y desconectado.',[['Identificador','CLR_CMOS']],4,[.77,.88,.93,.97],.27,false),
 bc('vrm','Control y otros','VRM y disipadores','Regulación de tensión','ELECTRÓNICA','Etapa de alimentación del procesador alrededor del socket, refrigerada por disipadores.',[['Función','Alimentación de CPU']],4,[.11,.75,.02,.38],1.65,false),
 bc('rgb','Control y otros','ARGB_V2 / LED_C','Cabeceras de iluminación','CONTROL','Tres cabeceras ARGB Gen 2 y una RGB para tiras LED compatibles.',[['ARGB Gen 2','3'],['RGB','1']],9,[.31,.53,.95,1],.29,false),
 bc('tpm','Control y otros','SPI_TPM','Módulo de plataforma segura','CONTROL','Cabecera para un módulo TPM de interfaz SPI compatible.',[['Identificador','SPI_TPM']],9,[.39,.53,.95,1],.29,false),
 bc('qflash','Control y otros','Q-Flash Plus','Actualización de BIOS','CONTROL','Botón y puerto USB dedicados para actualizar la BIOS con el sistema apagado.',[['Botón','QF_PLUS'],['Puerto','USB Type-A rojo']],16,[0,.12,.36,.48],1.0,false),
 bc('debug','Control y otros','LED CPU / DRAM / VGA / BOOT','Diagnóstico de arranque','CONTROL','Indicadores de diagnóstico junto al borde superior derecho.',[['Indicadores','4']],4,[.94,1,.05,.17],.25,false),
 bc('reset','Control y otros','RESET / RST','Botón y jumper de reinicio','CONTROL','Botón y jumper de reinicio integrados en la placa.',[['Identificadores','RESET / RST']],9,[.69,.79,.94,.98],.29,false)
];
const B850_ADVANCED_POOL=B850_COMPONENTS.filter(c=>c.id!=='rear').map(c=>c.id);
const B850_REAR_INFO={
 dp:['DisplayPort','Dos salidas DisplayPort 1.4; disponibilidad según la CPU.'],hdmi:['HDMI','Salida HDMI 2.1; disponibilidad según la CPU.'],ps2:['PS/2','Puerto combinado para teclado o ratón.'],usb:['USB Type-A','Cuatro USB 2.0, dos USB 3.2 Gen 1 y uno USB 3.2 Gen 2 rojo.'],usbc:['USB-C','Puerto USB 3.2 Gen 2 Type-C.'],lan:['Ethernet RJ-45','Conexión cableada Realtek 2.5GbE.'],wifi:['Antenas Wi-Fi','Dos conectores de antena 2T2R de la variante WIFI6E.'],analog:['Audio analógico','Tres jacks de entrada, salida y micrófono.'],qflash:['Q-Flash Plus','Botón para actualizar la BIOS usando el puerto USB dedicado.']
};
function buildB850Geometry(){
 const black=[.09,.10,.12],dark=[.17,.19,.22],metal=[.70,.73,.76],gold=[.72,.54,.30];
 mesh.box(0,0,0,BOARD_W,.30,BOARD_D,[.045,.05,.055]);
 cpuSocket('am5',.54,.325,.28,.29);
 box(.230,.324,.183,.437,1.8,dark);box(.468,.085,.252,.112,1.1,dark);
 for(let i=0;i<12;i++)box(.147+i*.014,.32,.006,.41,.09,black,BASE_Y+1.8);
 for(const u of [.758,.796,.834,.872])slot(u,.374,.023,.48,black,'z',true);
 slot(.404,.680,.398,.027,metal,'x',true);slot(.413,.928,.402,.023,black,'x',true);
 box(.386,.753,.431,.071,.75,dark,BASE_Y+.34);box(.776,.811,.216,.208,1.15,dark);
 box(.592,.853,.028,.071,.12,black);
 for(const v of [.777,.815,.864,.902])sataDataPort3D(.960,v,.065,.033,black,'side');
 header(.966,.36,2,12,.011,.014,black);header(.228,.060,4,2,.014,.015,black);
 header(.931,.625,2,10,.008,.0045,black);/* F_PANEL se dibuja en frontPanelPins3D() */
 for(const [u,v] of [[.700,.066],[.752,.066],[.922,.573],[.51,.976],[.632,.976]])header(u,v,4,1,.011,.008,black);
 for(const u of [.28,.38,.45,.57])header(u,.974,3,1,.008,.007,black);
 // La pila está en parte bajo el disipador M.2, visible en su extremo inferior.
 cyl(.232,.806,1.0,.15,black);cyl(.232,.806,.92,.18,metal,BASE_Y+.15)
 // Apoyos del disipador M.2, fuera de la pila.
 box(.184,.753,.018,.052,.34,dark);box(.589,.753,.018,.052,.34,dark);
 for(const [u,v] of [[.366,.205],[.366,.255],[.366,.305],[.366,.355],[.366,.405],[.366,.455]])box(u,v,.032,.029,.35,dark);
 for(const [u,v] of [[.338,.155],[.375,.155],[.411,.155],[.340,.212],[.340,.255],[.340,.299],[.340,.343],[.340,.387],[.340,.431],[.340,.475],[.905,.679],[.907,.775],[.907,.825]]){cyl(u,v,.13,.32,dark);cyl(u,v,.11,.015,metal,BASE_Y+.32)}
 // Los cuerpos traseros se generan exclusivamente en rearIOGeometry().
 for(const [u,v] of [[.06,.04],[.95,.04],[.07,.58],[.978,.685],[.06,.95],[.94,.95]]){cyl(u,v,.22,.04,metal,BASE_Y+.03);cyl(u,v,.12,.05,black,BASE_Y+.07)}
}
