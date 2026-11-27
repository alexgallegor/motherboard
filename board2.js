'use strict';
/* Perfil B760 GAMING X DDR4. Datos: manual GIGABYTE B760 GX, rev. 1302,
   especialmente páginas 5, 8-11, 17-18, 21-33. Foto: práctica 4.2 adjunta. */
let activeBoard='ga780';
const originalComponentsRef=null;
const B760_GROUPS=null;
function bc(id,group,name,short,cat,desc,spec,manual,b,y,key=false){
 const a=[(b[0]+b[1])/2,(b[2]+b[3])/2,y];
 return {id,group,name,short,cat,desc,spec,manual,b,a,key};
}
const B760_COMPONENTS=[
 bc('cpu','Procesamiento','Socket LGA1700','Zócalo Intel · CPU','PROCESAMIENTO','Zócalo LGA1700 para procesadores Intel Core de 12.ª, 13.ª y 14.ª generación compatibles. Incluye marco metálico y palanca de sujeción.',[['Socket','LGA1700'],['Procesadores','Intel Core 12.ª/13.ª/14.ª generación'],['Contacto','LGA: contactos en la placa']],8,[.405,.668,.178,.422],1.0,true),
 bc('chipset','Procesamiento','Chipset Intel B760','PCH · sustituto del puente sur','CHIPSET','El chipset Intel B760 o PCH se sitúa bajo el disipador con el logotipo GIGABYTE. Las funciones tradicionales del puente norte se integran en el procesador: esta placa no tiene puentes norte y sur independientes.',[['Modelo','Intel B760 Express'],['Arquitectura','PCH + funciones integradas en CPU'],['Ubicación','Debajo del disipador GIGABYTE']],8,[.700,.887,.548,.844],1.25,true),
 bc('ram','Memoria y expansión','Memoria DDR4 DIMM','4 zócalos · doble canal','MEMORIA','Cuatro zócalos DDR4 DIMM distribuidos en dos canales. Para dos módulos se recomienda DDR4_A2 y DDR4_B2.',[['Zócalos','4 × DDR4 DIMM'],['Máximo (manual)','128 GB'],['Arquitectura','Dual Channel']],8,[.737,.904,.048,.537],.72,true),
 bc('pcie16','Memoria y expansión','PCI Express 4.0 x16','Ranura PCIe principal','EXPANSIÓN','Ranura principal reforzada, conectada al procesador, con formato y conexión eléctrica x16 para tarjeta gráfica o adaptador compatible.',[['Cantidad','1 principal'],['Velocidad','PCIe 4.0 x16'],['Identificador','PCIEX16']],9,[.179,.664,.572,.645],.62,true),
 bc('pcie1','Memoria y expansión','PCIe 3.0 x1 (ranuras largas)','2 ranuras · físicas x16','EXPANSIÓN','Dos ranuras PCI Express de tamaño físico x16, pero conectadas eléctricamente como PCIe 3.0 x1. No tienen 16 líneas eléctricas.',[['Cantidad','2'],['Tamaño físico','PCIe x16'],['Conexión eléctrica','PCIe 3.0 x1']],9,[.188,.644,.831,.944],.55,false),
 bc('m2cpu','Almacenamiento','M.2 M2A_CPU','M.2 PCIe 4.0 · CPU','ALMACENAMIENTO','Conector M.2 para SSD NVMe PCIe conectado a la CPU, junto a la ranura PCIe principal. Admite tamaños 2280 y 22110 y lleva disipador.',[['Interfaz','PCIe 4.0 x4/x2'],['Formato','M.2 Socket 3, M key'],['SATA M.2','No compatible']],9,[.193,.656,.503,.580],.84,true),
 bc('m2south','Almacenamiento','M.2 M2P_SB / M2M_SB','2 M.2 PCIe · chipset','ALMACENAMIENTO','Dos conectores M.2 para SSD NVMe PCIe conectados al chipset Intel B760. Solo admiten SSD M.2 PCIe, no M.2 SATA.',[['Cantidad','2'],['Interfaz','PCIe 4.0 x4/x2'],['Conexión','Intel B760 PCH']],26,[.570,.679,.680,.879],.54,false),
 bc('sata','Almacenamiento','Puertos SATA III','4 puertos SATA 6 Gb/s','ALMACENAMIENTO','Cuatro conectores SATA de 6 Gb/s para unidades SSD y HDD SATA, apilados por parejas en el borde derecho.',[['Cantidad','4'],['Velocidad','6 Gb/s'],['Identificadores','SATA3 4/5/6/7']],25,[.947,1,.679,.846],.63,true),
 bc('atx','Alimentación','ATX de 24 pines','Alimentación principal','ALIMENTACIÓN','Conector ATX principal que alimenta la placa base. Está situado junto a las ranuras DDR4 en el borde derecho.',[['Pines','24 (2 × 12)'],['Identificador','ATX'],['Función','Alimentación principal']],22,[.945,.999,.108,.342],.77,true),
 bc('atx12','Alimentación','ATX 12 V de 8 pines','Alimentación de CPU','ALIMENTACIÓN','Conector auxiliar ATX de ocho pines que alimenta el procesador. Está en el borde superior junto a la etapa de potencia.',[['Pines','8 (2 × 4)'],['Identificador','ATX_12V_2X4'],['Función','Alimentación CPU']],22,[.241,.337,.005,.060],.73,false),
 bc('fan','Alimentación','CPU_FAN y CPU_OPT','Refrigeración de procesador','REFRIGERACIÓN','Cabeceras para el ventilador de CPU y para un segundo ventilador o bomba de refrigeración. Ambas disponen de cuatro pines.',[['CPU_FAN','4 pines'],['CPU_OPT','4 pines'],['Uso','Ventilador o bomba']],23,[.715,.862,.012,.074],.48,false),
 bc('sysfan','Alimentación','SYS_FAN / PUMP','Ventiladores del chasis','REFRIGERACIÓN','Conexiones SYS_FAN1, SYS_FAN2, SYS_FAN3 y SYS_FAN4_PUMP para ventiladores del sistema o bomba.',[['SYS_FAN','3 conexiones'],['SYS_FAN4_PUMP','1 conexión'],['Pines','4 en cada cabecera']],23,[.905,.968,.340,.587],.44,false),
 bc('fpanel','Conectores y puertos','Panel frontal F_PANEL','Botones, LED y altavoz','CONECTORES INTERNOS','Cabecera para el botón de encendido, Reset, LED de alimentación, LED de disco, altavoz e intrusión del chasis. Debe respetarse la polaridad de los LED.',[['Identificador','F_PANEL'],['Conexiones','Power / Reset / LED / Speaker'],['Esquema','Manual pág. 28']],28,[.831,.957,.948,.997],.43,true),
 bc('usbrear','Conectores y puertos','USB del panel trasero','USB 2.0 y 3.2 tipo A','PANEL TRASERO','En esta variante DDR4 sin AX hay cinco puertos USB 2.0/1.1 y tres puertos USB 3.2 de tipo A (dos Gen 1 y uno Gen 2 rojo) en el panel trasero.',[['USB 2.0/1.1','5 puertos'],['USB 3.2 Gen 1','2 puertos'],['USB 3.2 Gen 2','1 puerto rojo']],10,[0,.140,.029,.335],.98,false),
 bc('usbfront','Conectores y puertos','USB 3.2 frontal F_U32','2 puertos USB tipo A','CONECTORES INTERNOS','Cabecera USB 3.2 Gen 1 para habilitar dos puertos frontales tipo A mediante el cableado del chasis.',[['Identificador','F_U32'],['Puertos','2 USB 3.2 Gen 1'],['Panel','Frontal']],30,[.922,.979,.346,.408],.50,false),
 bc('usbtypec','Conectores y puertos','USB-C frontal F_U32C','Conector USB 3.2 Gen 2','CONECTORES INTERNOS','Cabecera USB Type-C para un puerto USB-C frontal con compatibilidad USB 3.2 Gen 2.',[['Identificador','F_U32C'],['Puertos','1 USB-C'],['Velocidad','USB 3.2 Gen 2']],30,[.926,.982,.439,.497],.44,false),
 bc('usbhead','Conectores y puertos','USB internos F_USB1 / F_USB2','4 puertos USB 2.0 posibles','CONECTORES INTERNOS','Dos cabeceras internas USB 2.0/1.1, cada una con capacidad para conectar dos puertos frontales de la caja.',[['Cabeceras','F_USB1 y F_USB2'],['Puertos','Hasta 4 USB 2.0'],['Panel','Frontal']],31,[.585,.762,.945,.999],.45,false),
 bc('bios','Control y otros','Chip AMI UEFI BIOS','Memoria flash principal','FIRMWARE','Chip de memoria flash donde reside el firmware UEFI BIOS de AMI, identificado en el manual como M_BIOS.',[['Fabricante','AMI (American Megatrends)'],['Firmware','UEFI BIOS'],['Flash','1 × 256 Mbit']],11,[.689,.769,.849,.935],.38,false),
 bc('battery','Control y otros','Pila CR2032','Pila CMOS de 3 V','CONTROL','Pila tipo botón CR2032 que mantiene el reloj y los parámetros de la CMOS con el ordenador apagado.',[['Tipo','CR2032'],['Tensión','3 V'],['Identificador','BAT']],33,[.828,.944,.852,.962],.49,true),
 bc('cmos','Control y otros','CLR_CMOS','Jumper de restablecimiento','CONTROL','Jumper para borrar los ajustes almacenados en CMOS. Debe utilizarse con el equipo apagado y desconectado.',[['Identificador','CLR_CMOS'],['Función','Restablecer CMOS']],32,[.773,.841,.938,.993],.34,false),
 bc('rear','Conectores y puertos','Panel trasero de conexiones','HDMI, DP, USB, red y audio','PANEL TRASERO','Bloque de conectores traseros que incluye DisplayPort, HDMI, ocho puertos USB, RJ-45 2.5GbE y seis conectores de audio. La variante sin AX no incorpora antenas Wi-Fi.',[['Vídeo','HDMI y DisplayPort'],['Red','RJ-45 2.5GbE'],['Audio','6 conectores analógicos']],17,[0,.176,.013,.548],1.05,false),
 bc('lan','Conectores y puertos','Ethernet 2.5GbE RJ-45','Red cableada','PANEL TRASERO','Conector RJ-45 del controlador Realtek 2.5 Gigabit Ethernet, junto al bloque USB trasero.',[['Controlador','Realtek 2.5GbE'],['Conector','RJ-45'],['Velocidades','2,5 Gb/s · 1 Gb/s · 100 Mb/s']],18,[0,.15,.326,.442],1.07,false),
 bc('audio','Conectores y puertos','Audio analógico trasero','Seis conectores jack','PANEL TRASERO','Conjunto de seis jacks de 3,5 mm para sonido multicanal (hasta 7.1), entrada y micrófono.',[['Tipo','6 jacks de 3,5 mm'],['Audio','Hasta 7.1 canales']],18,[0,.162,.414,.565],.96,false),
 bc('vrm','Control y otros','VRM y disipadores','Regulación de alimentación','ELECTRÓNICA','Etapa de alimentación del procesador, compuesta por bobinas, condensadores y MOSFET, refrigerada mediante disipadores oscuros alrededor del socket.',[['Función','Regulación de tensión de CPU'],['Ubicación','Arriba y a la izquierda del LGA1700']],7,[.205,.734,.012,.205],1.20,false),
 bc('rgb','Control y otros','Cabeceras ARGB / RGB','Iluminación LED','CONTROL','Cabeceras D_LED de 5 V y LED_C de 12 V para tiras LED compatibles.',[['ARGB','D_LED1 / D_LED2'],['RGB','LED_C1 / LED_C2']],24,[.800,.950,.942,.999],.40,false)
];
const B760_ADVANCED_POOL=['cpu','chipset','ram','pcie16','pcie1','m2cpu','m2south','sata','atx','atx12','fan','sysfan','fpanel','usbrear','usbfront','usbtypec','usbhead','bios','battery','cmos','lan','audio','vrm'];
const B760_REAR_INFO={
 usb:['Conectores USB 2.0/3.2','5 USB 2.0, 2 USB 3.2 Gen 1 y 1 USB 3.2 Gen 2 tipo A (rojo) en el panel trasero.'],
 hdmi:['Salida HDMI','Salida digital de vídeo y audio. El funcionamiento depende de la CPU instalada.'],
 dp:['DisplayPort','Salida de vídeo digital DisplayPort del procesador integrado.'],
 lan:['Puerto de red RJ-45','Conexión Ethernet Realtek de hasta 2,5 Gb/s.'],
 analog:['Conectores de audio','Seis conectores analógicos de audio 3,5 mm para sistemas multicanal.']
};
function buildB760Geometry(){
 const blk=[.10,.125,.16],dark=[.18,.21,.25],dark2=[.27,.30,.34],silver=[.66,.69,.73],gunmetal=[.35,.38,.43],cream=[.89,.87,.82];
 mesh.box(0,0,0,BOARD_W,.30,BOARD_D,[.055,.059,.067]);
 // Alojamiento LGA1700, anillo metálico con tapa y palanca de retención.
 box(.528,.293,.249,.226,.24,dark);box(.528,.293,.227,.204,.075,silver,BASE_Y+.24);
 box(.528,.293,.177,.163,.07,[.17,.18,.19],BASE_Y+.34);
 for(let i=0;i<19;i++)for(let j=0;j<18;j++)box(.455+i*.0079,.235+j*.0073,.0031,.0027,.010,[.68,.56,.37],BASE_Y+.412);
 for(const u of [.41,.65])for(const v of [.18,.40])cyl(u,v,.165,.075,silver,BASE_Y+.28);
 box(.649,.314,.010,.224,.11,silver,BASE_Y+.35);box(.651,.442,.028,.015,.09,silver,BASE_Y+.35);
 // Disipadores oscuros y sus aletas: parte superior, izquierda y chipset.
 box(.483,.083,.395,.107,1.15,[.16,.17,.20]);
 for(let i=0;i<25;i++)box(.292+i*.0155,.126,.009,.048,.55,[.23,.25,.29],BASE_Y+.7);
 box(.21,.277,.174,.515,1.65,[.16,.18,.21]);
 for(let i=0;i<12;i++)box(.142+i*.0116,.292,.005,.414,.36,dark2,BASE_Y+1.58);
 box(.798,.711,.158,.250,1.10,[.18,.20,.23]);
 for(let i=0;i<11;i++)box(.725+i*.0138,.714,.007,.23,.24,[.28,.30,.33],BASE_Y+1.07);
 // Disipador M2A_CPU a la derecha del VRM, por encima del PCIe.
 box(.422,.555,.396,.046,.78,[.21,.23,.27]);
 for(let i=0;i<22;i++)box(.226+i*.0175,.554,.006,.042,.09,gunmetal,BASE_Y+.79);
 // Disipador decorativo SSD del sector inferior.
 box(.461,.735,.384,.177,.33,[.18,.20,.23]);
 for(let i=0;i<9;i++)box(.31+i*.03,.733,.008,.15,.065,[.31,.33,.37],BASE_Y+.34);
 // Cuatro ranuras DDR4, color negro con dos pestañas por ranura.
 for(const u of [.748,.783,.822,.859])slot(u,.286,.022,.474,blk,'z',true);
 // PCIe x16 principal blanca metálica, y dos x16 físicas a x1 eléctrico.
 slot(.420,.604,.441,.024,[.78,.79,.76],'x');
 slot(.429,.864,.434,.022,blk,'x');slot(.429,.931,.434,.021,blk,'x');
 // Conectores SATA: dos bloques apilados en el borde derecho.
 for(const v of [.723,.764,.807,.845]){box(.967,v,.069,.032,.47,blk);box(.970,v,.054,.014,.015,silver,BASE_Y+.462)}
 // Zócalos M.2, en vertical a la derecha de las aletas centrales.
 for(const v of [.675,.800]){box(.621,v,.030,.077,.14,blk);for(let i=0;i<7;i++)box(.610,v-.032+i*.0106,.007,.003,.025,[.71,.57,.35],BASE_Y+.143)}
 // Principal 24 pines (2x12) y auxiliar 8 pines (2x4).
 header(.968,.215,2,12,.012,.014,blk);header(.293,.035,4,2,.015,.014,blk);
 // Panel frontal y USB internos.
 header(.905,.978,10,2,.008,.006,blk);
 for(const u of [.657,.737])header(u,.978,5,2,.010,.006,blk);
 header(.946,.385,2,8,.009,.009,blk);header(.952,.470,2,8,.009,.008,blk);
 // Conectores para ventiladores.
 for(const [u,v,n] of [[.75,.032,4],[.820,.032,4],[.94,.436,4],[.944,.550,4],[.760,.973,4],[.875,.975,4]])header(u,v,n,1,.010,.012,blk);
 // Pila CMOS con disco superior.
 cyl(.885,.902,.89,.18,blk);cyl(.885,.902,.80,.15,[.65,.69,.72],BASE_Y+.16);cyl(.885,.902,.68,.019,[.84,.86,.88],BASE_Y+.30);
 // Chip BIOS + chipset I/O (encapsulados con patillas visibles).
 for(const [u,v,du,dv] of [[.73,.884,.055,.035],[.24,.748,.067,.065],[.167,.876,.045,.04]]){
 box(u,v,du,dv,.13,blk);for(let i=0;i<8;i++){let t=(i/7-.5)*dv*.83;box(u-du*.54,v+t,.005,.004,.018,silver,BASE_Y+.08);box(u+du*.54,v+t,.005,.004,.018,silver,BASE_Y+.08)}}
 // VRM bobinas y condensadores en el borde del socket.
 for(let i=0;i<11;i++){const u=.345+(i%6)*.055,v=.155+Math.floor(i/6)*.05;box(u,v,.032,.027,.37,[.19,.22,.26])}
 for(const [u,v] of [[.38,.18],[.40,.23],[.35,.34],[.366,.386],[.68,.25],[.67,.34],[.922,.48],[.933,.62],[.17,.85],[.22,.88],[.24,.96]]){cyl(u,v,.15,.30,[.33,.40,.44]);cyl(u,v,.13,.02,[.79,.81,.83],BASE_Y+.31)}
 // Volúmenes E/S traseros y orificios de fijación.
 for(const [v,depth,width] of [[.09,1.0,1.40],[.19,1.25,1.4],[.30,1.0,1.65],[.405,1.2,1.35],[.505,1.3,1.50]]){mesh.box(toX(.022),BASE_Y+depth/2,toZ(v),width,depth,2.45,[.51,.56,.60])}
 for(const [u,v] of [[.048,.026],[.96,.020],[.07,.474],[.93,.504],[.060,.97],[.93,.97]]){cyl(u,v,.20,.022,silver,BASE_Y+.02);cyl(u,v,.12,.026,blk,BASE_Y+.043)}
}
