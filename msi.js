'use strict';
/* Tercer perfil: MSI MPG B550 GAMING PLUS (MS-7C56).
   Datos y localización: User Guide MSI, páginas 17-20, 23 y 26-43.
   La fotografía procede de la entrega suministrada y se ha rectificado en perspectiva.
   Zona BIOS: el manual identifica el firmware pero no la localización inequívoca del chip físico.
*/
const MSI_COMPONENTS=[
 bc('cpu','Procesamiento','Socket AMD AM4','Zócalo para procesadores Ryzen','PROCESAMIENTO','Zócalo PGA AM4 para procesadores Ryzen compatibles. Incorpora marco de retención para el disipador y una palanca que inmoviliza la CPU.',[['Modelo','AMD AM4'],['Familias','Ryzen 3000 / 4000G / 5000 / 5000G compatibles'],['Tipo','PGA · pines en el procesador']],17,[.435,.666,.224,.408],.92,true),
 bc('chipset','Procesamiento','Chipset AMD B550','PCH bajo disipador GAMING PLUS','CHIPSET','El AMD B550 controla conexiones y líneas de E/S. Las funciones tradicionalmente atribuidas al puente norte se integran en el procesador; no hay dos puentes independientes.',[['Modelo','AMD B550'],['Ubicación','Debajo del disipador GAMING PLUS'],['Puente norte','Funciones integradas en CPU']],17,[.57,.915,.603,.849],1.28,true),
 bc('ram','Memoria y expansión','4 ranuras DDR4 DIMM','Doble canal · hasta 128 GB','MEMORIA','Cuatro zócalos DDR4 organizados en dos canales. MSI recomienda comenzar instalando el primer módulo en DIMMA2.',[['Cantidad','4 DIMM DDR4'],['Máximo','128 GB'],['Configuración','Dual Channel'],['Primer módulo','DIMMA2']],17,[.714,.893,.082,.580],.74,true),
 bc('pcie16','Memoria y expansión','PCI_E1 · PCIe x16','Ranura principal reforzada','EXPANSIÓN','Ranura principal conectada al procesador y reforzada con Steel Armor. Permite tarjetas gráficas PCI Express; la versión efectiva depende de la CPU.',[['Tipo','PCIe 4.0 / 3.0 x16'],['Identificador','PCI_E1'],['Conexión','CPU']],17,[.174,.627,.577,.654],.60,true),
 bc('pcie3','Memoria y expansión','PCI_E3 · PCIe x16 físico','Enlace eléctrico PCIe 3.0 x4','EXPANSIÓN','Segunda ranura de longitud física x16, pero conectada al chipset con cuatro líneas PCIe 3.0. Se deshabilita si se utiliza un SSD PCIe en M2_2.',[['Formato','x16 físico'],['Enlace eléctrico','PCIe 3.0 x4'],['Condición','Compartida con M2_2']],29,[.177,.633,.790,.831],.58,false),
 bc('pcie1','Memoria y expansión','PCI_E2 / PCI_E4','2 ranuras PCIe 3.0 x1','EXPANSIÓN','Dos ranuras cortas PCI Express 3.0 x1 para tarjetas de ampliación. Ambas dependen del chipset AMD B550.',[['Cantidad','2'],['Norma','PCIe 3.0 x1'],['Identificadores','PCI_E2 / PCI_E4']],29,[.176,.332,.698,.943],.44,false),
 bc('m2_1','Almacenamiento','M2_1 · M.2 principal','PCIe 4.0/3.0 y SATA','ALMACENAMIENTO','Ranura M.2 Key M conectada a la CPU y cubierta por el disipador MSI M.2 Shield Frozr. Admite SSD PCIe x4 y unidades M.2 SATA.',[['Conexión','CPU'],['Interfaz','PCIe 4.0/3.0 x4 o SATA 6 Gb/s'],['Formatos','2242, 2260, 2280 y 22110']],18,[.155,.683,.524,.590],.86,true),
 bc('m2_2','Almacenamiento','M2_2 · M.2 secundaria','PCIe 3.0 x4','ALMACENAMIENTO','Segunda conexión M.2 Key M enlazada al chipset. Acepta SSD PCIe 3.0 x4. Al utilizarla, la ranura de expansión PCI_E3 queda deshabilitada.',[['Conexión','Chipset B550'],['Interfaz','PCIe 3.0 x4'],['Formatos','2242, 2260 y 2280']],18,[.622,.764,.834,.923],.38,false),
 bc('sata','Almacenamiento','SATA_1 a SATA_6','6 puertos SATA de 6 Gb/s','ALMACENAMIENTO','Seis conectores SATA III apilados en el borde derecho. Cada puerto conecta una unidad SATA; son compatibles con RAID 0, 1 y 10.',[['Cantidad','6'],['Velocidad','SATA 6 Gb/s'],['Identificadores','SATA_1…SATA_6']],30,[.923,.998,.683,.874],.73,true),
 bc('atx','Alimentación','ATX_PWR1 · 24 pines','Alimentación principal','ALIMENTACIÓN','Conector de alimentación ATX de 24 pines que suministra energía a los circuitos de la placa.',[['Conector','ATX_PWR1'],['Pines','24'],['Posición','Borde derecho junto a los DIMM']],34,[.941,.992,.241,.448],.84,true),
 bc('atx12','Alimentación','CPU_PWR1 · 8 pines','Alimentación 12 V para CPU','ALIMENTACIÓN','Conector EPS de ocho contactos que proporciona 12 V a la etapa de alimentación del procesador.',[['Conector','CPU_PWR1'],['Pines','8'],['Tensión','12 V']],34,[.182,.315,.010,.078],.87,false),
 bc('cpufan','Alimentación','CPU_FAN1 / PUMP_FAN1','Ventilador CPU y bomba','REFRIGERACIÓN','Conectores de cuatro pines para el ventilador del procesador y para una bomba de refrigeración líquida. Admiten regulación de velocidad.',[['CPU_FAN1','4 pines, hasta 24 W'],['PUMP_FAN1','4 pines, hasta 36 W'],['Modos','PWM / DC según cabecera']],38,[.698,.845,.008,.075],.43,false),
 bc('sysfan','Alimentación','SYS_FAN1 a SYS_FAN6','6 cabeceras de ventilador de caja','REFRIGERACIÓN','Seis conectores SYS_FAN de cuatro contactos repartidos entre los bordes superior, lateral e inferior de la placa.',[['Cantidad','6'],['Pines','4 cada cabecera'],['Potencia máx.','12 W por SYS_FAN']],38,[.897,.982,.086,.199],.49,false),
 bc('fpanel','Conectores y puertos','JFP1 / JFP2 · panel frontal','Botones, LED, buzzer y altavoz','CONECTORES INTERNOS','JFP1 reúne encendido, reinicio, LED de alimentación y actividad del disco. JFP2 permite conectar buzzer y altavoz interno.',[['JFP1','Power SW / Reset SW / Power LED / HDD LED'],['JFP2','Buzzer y Speaker'],['Polaridad','Importante para los LED']],33,[.796,.983,.946,.998],.40,true),
 bc('usbrear','Conectores y puertos','USB del panel trasero','USB 2.0, 3.2 Gen 1 y Gen 2','PANEL TRASERO','Conectores posteriores: cuatro USB 2.0 Type-A, dos USB 3.2 Gen 1 Type-A, un USB 3.2 Gen 2 Type-A y uno Type-C.',[['USB 2.0 Type-A','4'],['USB 3.2 Gen 1 Type-A','2'],['USB 3.2 Gen 2','1 Type-A y 1 Type-C']],20,[0,.125,.075,.538],1.06,false),
 bc('usbtypec','Conectores y puertos','JUSB4 · USB-C frontal','USB 3.2 Gen 1 Type-C','CONECTORES INTERNOS','Cabecera interna JUSB4 para un puerto USB Type-C frontal USB 3.2 Gen 1 de 5 Gb/s.',[['Conector','JUSB4'],['Tipo','USB Type-C frontal'],['Velocidad','5 Gb/s']],36,[.937,.994,.414,.496],.47,false),
 bc('usb3front','Conectores y puertos','JUSB3 · USB 3.2 frontal','2 puertos Type-A','CONECTORES INTERNOS','Cabecera de 19 contactos para conectar hasta dos puertos USB 3.2 Gen 1 Type-A al frontal de la caja.',[['Conector','JUSB3'],['Puertos','Hasta 2'],['Velocidad','USB 3.2 Gen 1, 5 Gb/s']],36,[.590,.734,.957,.997],.35,false),
 bc('usb2front','Conectores y puertos','JUSB1 / JUSB2 · USB 2.0','4 puertos internos posibles','CONECTORES INTERNOS','Dos cabeceras internas JUSB1 y JUSB2, cada una con hasta dos puertos USB 2.0 para el panel frontal.',[['Conectores','JUSB1 / JUSB2'],['Puertos','Hasta 4 USB 2.0']],37,[.390,.587,.957,.997],.35,false),
 bc('battery','Control y otros','BAT1 · pila CMOS','Pila de botón CR2032','CONTROL','La pila CR2032 alimenta el reloj y ayuda a mantener la configuración CMOS con el ordenador desconectado.',[['Modelo','CR2032'],['Tensión','3 V'],['Ubicación','Entre las ranuras PCIe']],40,[.334,.456,.673,.777],.34,true),
 bc('cmos','Control y otros','JBAT1 · Clear CMOS','Restablecimiento de la BIOS','CONTROL','Jumper JBAT1 que permite restablecer la configuración de la BIOS. Debe utilizarse con la fuente apagada y el cable desconectado.',[['Conector','JBAT1'],['Función','Borrar ajustes CMOS'],['Tiempo','Puente de 5–10 s según manual']],39,[.248,.340,.750,.799],.32,false),
 bc('rear','Conectores y puertos','Panel trasero de conexiones','PS/2, DisplayPort, HDMI, USB, LAN y audio','PANEL TRASERO','Zona posterior con conectores de vídeo, USB, Ethernet, audio analógico y óptico, además del botón Flash BIOS.',[['Vídeo','DisplayPort y HDMI'],['Red','Gigabit RJ-45'],['Otros','PS/2 y Flash BIOS']],23,[0,.112,.025,.590],1.28,false),
 bc('lan','Conectores y puertos','Conector Ethernet RJ-45','Controlador Realtek 8111H','PANEL TRASERO','Puerto RJ-45 de red cableada, asociado al controlador Realtek 8111H Gigabit Ethernet.',[['Interfaz','RJ-45'],['Velocidad','Hasta 1 Gb/s'],['Controlador','Realtek 8111H']],20,[0,.117,.319,.433],1.15,false),
 bc('audio','Conectores y puertos','Audio trasero / JAUD1','5 jacks, S/PDIF y audio frontal','PANEL TRASERO','Incluye cinco conectores jack en el panel trasero, una salida óptica S/PDIF y la cabecera interna JAUD1 de audio frontal.',[['Códec','Realtek ALC892 / ALC897'],['Salidas','5 jack 3,5 mm + S/PDIF óptica'],['Canales','7.1']],20,[0,.114,.448,.592],1.0,false),
 bc('bios','Control y otros','Firmware UEFI AMI BIOS','Flash 256 Mbit','FIRMWARE','La placa utiliza firmware UEFI AMI de 256 Mbit. El manual documenta su funcionamiento, pero no señala de forma inequívoca la posición del chip de memoria en la vista general; su localización no se evalúa en la prueba.',[['Firmware','AMI UEFI BIOS'],['Memoria','1 × 256 Mbit flash'],['Actualización','M-FLASH / Flash BIOS']],20,[.765,.821,.906,.947],.32,false),
 bc('vrm','Control y otros','Etapa VRM y disipadores','Bobinas, MOSFET y refrigeración','ELECTRÓNICA','Conjunto de circuitos de regulación de tensión junto al socket, con disipadores negros sobre el borde superior e izquierdo.',[['Función','Alimentación estable de CPU'],['Disipadores','VRM superiores y lateral']],21,[.112,.730,.000,.232],1.60,false),
 bc('rgb','Control y otros','JRGB / JRAINBOW','Conexiones de iluminación RGB','CONTROL','Una cabecera RGB de 12 V y dos cabeceras ARGB de 5 V para tiras LED compatibles; no deben intercambiarse por su distinto voltaje.',[['JRGB1','4 pines · 12 V'],['JRAINBOW1/2','3 pines · 5 V']],41,[.710,.936,.942,.995],.35,false),
 bc('debug','Control y otros','EZ Debug LED','Diagnóstico CPU, DRAM, VGA y BOOT','CONTROL','Cuatro indicadores que permiten identificar fallos de procesador, memoria, tarjeta gráfica o dispositivo de arranque.',[['Indicadores','CPU / DRAM / VGA / BOOT'],['Función','Diagnóstico de inicio']],43,[.923,.992,.132,.218],.29,false)
];
const MSI_ADVANCED_POOL=['cpu','chipset','ram','pcie16','pcie3','pcie1','m2_1','m2_2','sata','atx','atx12','cpufan','sysfan','fpanel','usbrear','usbtypec','usb3front','usb2front','battery','cmos','lan','audio','vrm','rgb','debug'];
const MSI_REAR_INFO={
 flash:['Flash BIOS Button','Botón que permite actualizar el firmware usando el puerto USB Flash BIOS dedicado.'],
 ps2:['Puerto combinado PS/2','Conexión para teclado o ratón con interfaz PS/2.'],
 dp:['DisplayPort','Salida digital de vídeo para procesadores con gráficos integrados.'],
 hdmi:['HDMI','Salida digital HDMI para procesadores con gráficos integrados.'],
 usb:['Puertos USB','Cuatro USB 2.0, dos USB 3.2 Gen 1 Type-A y dos USB 3.2 Gen 2 (Type-A y Type-C).'],
 usbc:['USB-C 3.2 Gen 2','Puerto USB Type-C trasero de hasta 10 Gb/s.'],
 lan:['Conector Ethernet RJ-45','Conexión Gigabit Ethernet mediante controlador Realtek 8111H.'],
 analog:['Audio analógico','Cinco jacks de 3,5 mm para entrada, salida, micrófono y audio multicanal.'],
 spdif:['Salida óptica S/PDIF','Salida de audio digital óptico para receptores compatibles.']
};
function buildMSIGeometry(){
 const black=[.09,.10,.12],matte=[.16,.17,.20],metal=[.67,.70,.73],dark=[.24,.27,.30],gold=[.70,.54,.33];
 mesh.box(0,0,0,BOARD_W,.30,BOARD_D,[.045,.051,.06]);
 // Socket AM4 con marco negro y su matriz de orificios.
 box(.542,.306,.244,.212,.31,black);box(.542,.306,.201,.171,.07,dark,BASE_Y+.31);
 box(.542,.306,.178,.144,.02,[.12,.13,.15],BASE_Y+.38);
 for(let i=0;i<20;i++)for(let j=0;j<20;j++)box(.455+i*.0092,.235+j*.0074,.0024,.0024,.006,gold,BASE_Y+.404);
 box(.542,.213,.283,.028,.59,black);box(.542,.405,.282,.024,.60,black);
 for(const [u,v] of [[.397,.214],[.685,.214],[.399,.404],[.684,.404]])cyl(u,v,.20,.09,metal,BASE_Y+.57);
 box(.668,.314,.018,.18,.48,metal,BASE_Y+.31);
 // Disipador MSI vertical de VRM e I/O.
 box(.219,.268,.230,.485,1.75,matte);
 for(let i=0;i<14;i++)box(.145+i*.012,.24,.007,.40,.12,dark,BASE_Y+1.74);
 box(.460,.061,.427,.095,1.12,black);
 for(let i=0;i<22;i++)box(.278+i*.018,.103,.006,.055,.24,dark,BASE_Y+1.14);
 // Shield Frozr SSD M.2 superior y disipador B550.
 box(.413,.551,.522,.065,.80,matte);
 for(let i=0;i<18;i++)box(.167+i*.027,.555,.011,.059,.075,dark,BASE_Y+.80);
 box(.748,.723,.305,.214,1.15,matte);
 for(let i=0;i<13;i++)box(.617+i*.019,.735,.008,.19,.09,dark,BASE_Y+1.14);
 // Cuatro DIMM, pestañas a ambos extremos.
 for(const u of [.752,.790,.829,.866])slot(u,.330,.022,.462,black,'z',true);
 // PCIe x16 principal reforzado y ranura secundaria.
 slot(.410,.620,.435,.026,metal,'x',true);slot(.405,.812,.443,.026,black,'x',true);
 for(const v of [.730,.911])slot(.244,v,.155,.018,black,'x',false);
 // SATA en tres bloques dobles colocados en el borde derecho.
 for(const v of [.713,.763,.811,.855]){box(.966,v,.066,.033,.55,black);box(.971,v,.046,.011,.018,metal,BASE_Y+.544)}
 // M2_1 oculto bajo disipador; M2_2 con contactos y anclaje.
 for(const v of [.569,.881]){box(.695,v,.028,.052,.12,black);for(let j=0;j<8;j++)box(.681,v-.022+j*.0061,.004,.0024,.012,gold,BASE_Y+.13)}
 // Alimentación ATX y CPU EPS.
 header(.969,.350,2,12,.011,.015,black);header(.242,.033,4,2,.015,.014,black);
 // Internal USB, ventiladores y panel frontal.
 header(.955,.463,2,8,.010,.009,black);
 for(const u of [.454,.542])header(u,.985,5,2,.009,.006,black);
 header(.651,.983,2,10,.010,.006,black);
 header(.888,.984,10,2,.007,.006,black);
 for(const [u,v] of [[.710,.025],[.787,.030],[.936,.121],[.933,.176],[.953,.881],[.381,.983],[.290,.982],[.195,.135]])header(u,v,4,1,.010,.011,black);
 // Batería, chips, pequeñas bobinas y condensadores.
 cyl(.402,.727,1.11,.19,black);cyl(.402,.727,.97,.17,metal,BASE_Y+.18);cyl(.402,.727,.83,.013,[.84,.87,.89],BASE_Y+.36);
 for(const [u,v,du,dv] of [[.113,.744,.054,.051],[.311,.881,.041,.040],[.797,.919,.045,.030],[.855,.611,.037,.031]]){
  box(u,v,du,dv,.16,black);for(let i=0;i<6;i++){let p=(i/5-.5)*dv*.83;box(u-du*.54,v+p,.003,.003,.014,metal,BASE_Y+.15);box(u+du*.54,v+p,.003,.003,.014,metal,BASE_Y+.15)} }
 for(let i=0;i<10;i++){const u=.382+(i%5)*.065,v=.134+Math.floor(i/5)*.050;box(u,v,.030,.028,.42,matte)}
 for(const [u,v] of [[.37,.208],[.364,.255],[.35,.331],[.347,.388],[.699,.228],[.712,.281],[.710,.349],[.916,.610],[.919,.645],[.912,.908],[.314,.682]]){
  cyl(u,v,.16,.34,dark);cyl(u,v,.14,.016,metal,BASE_Y+.34)}
 // Panel posterior, bloques metálicos volumétricos.
 for(const [v,dep,d] of [[.079,1.15,1.7],[.187,1.45,1.7],[.295,1.15,1.65],[.404,1.30,1.75],[.528,1.35,1.7]])mesh.box(toX(.012),BASE_Y+dep/2,toZ(v),1.50,dep,d,metal);
 for(const [u,v] of [[.055,.018],[.937,.027],[.066,.498],[.927,.511],[.065,.968],[.931,.974]]){cyl(u,v,.20,.035,metal,BASE_Y+.02);cyl(u,v,.12,.025,black,BASE_Y+.055)}
}
