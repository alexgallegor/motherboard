'use strict';
/* ASUS PRIME B550M-A/CSM: layout y datos del manual E16550 PRIME B550M-A,
   páginas vi-viii y 1-1 a 1-9. CSM es la edición comercial de esta placa.
   Foto frontal oficial ASUS del modelo sin Wi-Fi; no se usa la foto Wi-Fi de la presentación. */
const ASUS_COMPONENTS=[
 bc('cpu','Procesamiento','Socket AMD AM4','Zócalo para Ryzen','PROCESAMIENTO','Zócalo AM4 para procesadores AMD Ryzen compatibles. La palanca fija el procesador y el marco sujeta el disipador.',[['Socket','AM4'],['Tipo','PGA']], '1-1',[.42,.70,.25,.49],.85,true),
 bc('chipset','Procesamiento','Chipset AMD B550','Bajo el disipador ASUS','CHIPSET','El chipset AMD B550 se encuentra debajo del disipador plateado inferior derecho. Las funciones clásicas del puente norte se integran en la CPU.',[['Modelo','AMD B550'],['Ubicación','Zona inferior derecha']], '1-1',[.66,.82,.71,.87],1.0,true),
 bc('ram','Memoria y expansión','DDR4 DIMM_A1/A2/B1/B2','Cuatro ranuras de memoria','MEMORIA','Cuatro ranuras DDR4 de doble canal con capacidad máxima de 128 GB. ASUS marca A2 y B2 como ranuras recomendadas para dos módulos.',[['Cantidad','4 × DDR4'],['Máximo','128 GB'],['Canales','2']], 'vi, 1-9',[.72,.92,.09,.69],.66,true),
 bc('pcie16','Memoria y expansión','PCIEX16','Ranura principal PCIe 4.0','EXPANSIÓN','Ranura PCIe x16 conectada al procesador; PCIe 4.0 x16 con Ryzen de tercera generación compatible.',[['Cantidad','1'],['Interfaz','PCIe 4.0 x16 según CPU']], 'vi, 1-2',[.15,.66,.72,.81],.56,true),
 bc('pcie1a','Memoria y expansión','PCIEX1_1','Primera ranura PCIe x1','EXPANSIÓN','Primera ranura corta PCIe 3.0 x1 para una tarjeta de expansión.',[['Interfaz','PCIe 3.0 x1']], '1-1, 1-2',[.19,.42,.83,.88],.43,false),
 bc('pcie1b','Memoria y expansión','PCIEX1_2','Segunda ranura PCIe x1','EXPANSIÓN','Segunda ranura corta PCIe 3.0 x1 para una tarjeta de expansión.',[['Interfaz','PCIe 3.0 x1']], '1-1, 1-2',[.19,.42,.91,.96],.43,false),
 bc('m2_1','Almacenamiento','M.2_1 (Socket 3)','SSD conectado a CPU','ALMACENAMIENTO','Ranura M.2 Key M para SSD 2242, 2260, 2280 o 22110. Con Ryzen de tercera generación admite PCIe 4.0 x4 o SATA.',[['Conexión','CPU'],['Modos','PCIe 4.0 x4 y SATA'],['Formatos','2242/2260/2280/22110']], 'vi, 1-2',[.55,.64,.59,.72],.37,true),
 bc('m2_2','Almacenamiento','M.2_2 (Socket 3)','SSD conectado a B550','ALMACENAMIENTO','Segunda ranura M.2 Key M; admite SSD 2242, 2260 y 2280 con PCIe 3.0 x4 o SATA.',[['Conexión','Chipset B550'],['Modos','PCIe 3.0 x4 y SATA']], 'vi, 1-2',[.56,.65,.82,.96],.33,false),
 bc('sata','Almacenamiento','SATA6G_1 a SATA6G_4','Cuatro puertos SATA 6 Gb/s','ALMACENAMIENTO','Cuatro conectores SATA de 6 Gb/s en el borde inferior derecho.',[['Cantidad','4'],['Velocidad','6 Gb/s']], 'vi, 1-3',[.70,.96,.96,1],.46,true),
 bc('atx','Alimentación','EATXPWR · 24 pines','Alimentación principal','ALIMENTACIÓN','Conector ATX principal de 24 pines junto a las ranuras de memoria.',[['Pines','24'],['Identificador','EATXPWR']], 'vii, 1-2',[.94,1,.34,.57],.67,true),
 bc('atx12','Alimentación','EATX12V · 8 pines','Alimentación de CPU','ALIMENTACIÓN','Conector de ocho pines para la alimentación de 12 V del procesador.',[['Pines','8'],['Identificador','EATX12V']], 'vii, 1-2',[.16,.27,.005,.075],.65,false),
 bc('cpufan','Alimentación','CPU_FAN / CPU_OPT','Ventilación del procesador','REFRIGERACIÓN','Dos cabeceras de cuatro pines para ventilador principal y ventilador opcional de CPU.',[['Cabeceras','2'],['Pines','4 cada una']], 'vii, 1-1',[.65,.82,.005,.08],.34,false),
 bc('chafan','Alimentación','CHA_FAN1 / CHA_FAN2','Ventilación de chasis','REFRIGERACIÓN','Dos cabeceras de cuatro pines para ventiladores de la caja.',[['Cabeceras','2'],['Pines','4 cada una']], 'vii, 1-1',[.54,.72,.92,1],.32,false),
 bc('fpanel','Conectores y puertos','F_PANEL','Encendido, Reset y LED','CONECTORES INTERNOS','Cabecera del panel frontal para botones de encendido y reinicio, LED de encendido y actividad del disco.',[['Identificador','F_PANEL'],['Pines','10-1']], 'viii, 1-5',[.79,.94,.95,1],.30,true),
 bc('usb32front','Conectores y puertos','U32G1_12','USB 3.2 Gen 1 frontal','CONECTORES INTERNOS','Cabecera interna que permite dos puertos USB 3.2 Gen 1 en el frontal.',[['Puertos','2'],['Velocidad','5 Gb/s']], 'vii, 1-3',[.94,1,.55,.69],.37,false),
 bc('usb2front','Conectores y puertos','USB12 / USB34','USB 2.0 frontal','CONECTORES INTERNOS','Dos cabeceras USB 2.0 internas para hasta cuatro puertos frontales.',[['Cabeceras','2'],['Puertos','Hasta 4']], 'vii, 1-3',[.54,.73,.96,1],.30,false),
 bc('usbrear','Conectores y puertos','USB del panel trasero','Seis puertos USB 3.2','PANEL TRASERO','Cuatro puertos USB 3.2 Gen 1 y dos USB 3.2 Gen 2, todos Type-A.',[['Gen 1','4 × Type-A'],['Gen 2','2 × Type-A']], 'vii, 1-6',[0,.13,.06,.65],.95,false),
 bc('video','Conectores y puertos','VGA / DVI-D / HDMI','Tres salidas de vídeo','PANEL TRASERO','Salidas de vídeo del panel trasero para procesadores con gráficos integrados: D-Sub, DVI-D y HDMI.',[['Analógica','D-Sub (VGA)'],['Digital','DVI-D y HDMI']], 'vi, 1-6',[0,.13,.12,.43],.95,false),
 bc('lan','Conectores y puertos','Ethernet RJ-45','Red Gigabit','PANEL TRASERO','Puerto Ethernet RJ-45 del controlador Realtek RTL8111H.',[['Controlador','Realtek RTL8111H'],['Velocidad','1 Gb/s']], 'vi, 1-6',[0,.13,.48,.65],.95,false),
 bc('audio','Conectores y puertos','Audio trasero','Tres conectores jack','PANEL TRASERO','Tres conectores analógicos para entrada, salida y micrófono. Para salida 7.1 se necesita audio frontal HD.',[['Códec','Realtek ALC887'],['Jacks','3']], 'vii, 1-6',[0,.13,.62,.75],.91,false),
 bc('rear','Conectores y puertos','Panel trasero','PS/2, vídeo, USB, LAN y audio','PANEL TRASERO','Vista de los conectores posteriores según la página 1-6 del manual; esta variante no incorpora antenas Wi-Fi.',[['Vídeo','VGA, DVI-D, HDMI'],['Red','1 GbE'],['Wi-Fi','No integrada']], '1-6',[0,.14,.02,.78],1.0,false),
 bc('battery','Control y otros','BATTERY · pila CMOS','Pila de botón','CONTROL','Pila que mantiene el reloj y los ajustes CMOS con el sistema desconectado.',[['Identificador','BATTERY']], '1-1',[.19,.33,.47,.59],.30,true),
 bc('cmos','Control y otros','CLRTC','Cabecera Clear CMOS','CONTROL','Dos contactos para borrar los ajustes de la CMOS. El manual indica apagar y desconectar el equipo antes de usarla.',[['Identificador','CLRTC']], '1-4',[.88,.97,.84,.91],.24,false),
 bc('bios','Control y otros','UEFI AMI BIOS','Memoria flash de 256 Mb','FIRMWARE','El manual documenta UEFI AMI BIOS con memoria flash de 256 Mb. No se pregunta por su posición física en la prueba.',[['Firmware','AMI UEFI BIOS'],['Flash','256 Mb']], 'viii',[.45,.52,.86,.92],.25,false),
 bc('vrm','Control y otros','VRM DIGI+ y disipador','Regulación de alimentación','ELECTRÓNICA','Etapa de alimentación del procesador con disipador plateado junto al socket.',[['Función','Regulación de tensión']], '1-1',[.12,.44,.10,.46],1.4,false),
 bc('rgb','Control y otros','ADD_GEN2 / RGB_HEADER','Conexiones AURA','CONTROL','Una cabecera direccionable AURA Gen 2 de 5 V y dos cabeceras RGB de 12 V.',[['AURA Gen 2','1'],['RGB','2']], 'vii, 1-3',[.39,.60,.94,1],.28,false),
 bc('aafp','Conectores y puertos','AAFP','Audio del panel frontal','CONECTORES INTERNOS','Cabecera de audio HD del frontal de la caja.',[['Identificador','AAFP']], '1-4',[.15,.25,.95,1],.27,false),
 bc('tpm','Control y otros','TPM SPI','Módulo de plataforma segura','CONTROL','Cabecera para un módulo TPM de interfaz SPI.',[['Pines','14-1']], 'viii, 1-1',[.33,.44,.56,.64],.25,false),
 bc('speaker','Conectores y puertos','SPEAKER','Altavoz del sistema','CONECTORES INTERNOS','Cabecera para el altavoz que emite avisos de arranque.',[['Pines','4']], '1-5',[.68,.78,.95,1],.26,false)
];
const ASUS_ADVANCED_POOL=ASUS_COMPONENTS.filter(c=>!['bios','rear'].includes(c.id)).map(c=>c.id);
const ASUS_REAR_INFO={
 ps2:['PS/2','Puerto combinado para teclado o ratón.'],vga:['VGA / D-Sub','Salida analógica de vídeo de 15 pines.'],dvi:['DVI-D','Salida digital de vídeo DVI-D.'],hdmi:['HDMI','Salida digital de vídeo HDMI.'],usb1:['USB 3.2 Gen 1','Cuatro puertos Type-A de hasta 5 Gb/s.'],usb2:['USB 3.2 Gen 2','Dos puertos Type-A de hasta 10 Gb/s.'],lan:['Ethernet RJ-45','Controlador Realtek RTL8111H Gigabit.'],analog:['Audio analógico','Tres jacks de línea y micrófono.']
};
function buildASUSGeometry(){
 const black=[.09,.10,.12],dark=[.17,.18,.21],silver=[.75,.77,.79],metal=[.58,.62,.65],gold=[.72,.55,.31];
 mesh.box(0,0,0,BOARD_W,.30,BOARD_D,[.045,.047,.055]);
 box(.55,.36,.25,.23,.37,black);box(.55,.36,.18,.17,.025,dark,BASE_Y+.37);
 for(let i=0;i<20;i++)for(let j=0;j<20;j++)box(.46+i*.009,.285+j*.008,.002,.002,.006,gold,BASE_Y+.402);
 box(.55,.238,.32,.022,.5,black);box(.55,.49,.32,.022,.5,black);
 for(const [u,v] of [[.40,.23],[.69,.23],[.40,.49],[.69,.49]])cyl(u,v,.16,.09,silver,BASE_Y+.5);
 box(.285,.28,.15,.37,1.35,silver);for(let i=0;i<11;i++)box(.22+i*.011,.28,.003,.33,.06,metal,BASE_Y+1.35);
 for(const u of [.754,.793,.832,.871])slot(u,.39,.025,.59,black,'z',true);
 slot(.45,.755,.53,.026,black,'x',true);for(const v of [.85,.93])slot(.29,v,.18,.02,black,'x',false);
 for(const v of [.66,.89])box(.61,v,.018,.055,.12,black);
 box(.72,.79,.15,.11,.82,silver);for(let i=0;i<8;i++)box(.66+i*.017,.79,.007,.08,.05,metal,BASE_Y+.82);
 for(const u of [.72,.78,.84,.90])box(u,.972,.065,.028,.5,black);
 header(.965,.44,2,12,.011,.014,black);header(.23,.035,4,2,.014,.014,black);
 header(.96,.62,2,10,.008,.007,black);for(const u of [.60,.69])header(u,.98,5,2,.009,.006,black);
 for(const [u,v] of [[.68,.035],[.75,.035],[.59,.98],[.70,.98],[.85,.98]])header(u,v,4,1,.009,.008,black);
 cyl(.26,.53,.95,.18,black);cyl(.26,.53,.82,.18,silver,BASE_Y+.17);
 for(const [u,v] of [[.34,.16],[.34,.22],[.34,.28],[.34,.34],[.34,.40],[.38,.13],[.43,.13]])box(u,v,.029,.028,.34,dark);
 for(const [u,v] of [[.37,.19],[.37,.26],[.37,.33],[.69,.26],[.70,.35],[.70,.45],[.92,.55],[.91,.73]]){cyl(u,v,.13,.3,dark);cyl(u,v,.11,.015,silver,BASE_Y+.3)}
 for(const [v,h,d] of [[.09,1.3,1.6],[.21,1.25,1.8],[.34,1.1,1.6],[.49,1.35,1.8],[.66,1.1,1.7]])mesh.box(toX(.01),BASE_Y+h/2,toZ(v),1.35,h,d,silver);
 for(const [u,v] of [[.04,.04],[.95,.04],[.05,.50],[.95,.51],[.05,.95],[.94,.95]]){cyl(u,v,.22,.04,silver,BASE_Y+.03);cyl(u,v,.12,.05,black,BASE_Y+.07)}
}
