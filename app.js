'use strict';
/* Laboratorio 3D de hardware. WebGL 1.0 sin dependencias externas. */
let BOARD_W=19,BOARD_D=30.5,BASE_Y=.16,FIT_DIST=58;
const GROUPS={
 'Procesamiento':{color:'#ffc77b',code:'CPU'},
 'Memoria y expansión':{color:'#76d0f4',code:'PCI'},
 'Alimentación':{color:'#eed0a0',code:'PWR'},
 'Almacenamiento':{color:'#76bfe9',code:'IO'},
 'Conectores y puertos':{color:'#a9cfad',code:'USB'},
 'Control y otros':{color:'#c9b9ea',code:'IC'}
};
let COMPONENTS=[
{id:'cpu',group:'Procesamiento',name:'Socket AM3+',short:'Zócalo del procesador',cat:'PROCESAMIENTO',desc:'Zócalo PGA para procesadores AMD AM3+ FX y determinados modelos AM3 Phenom II y Athlon II. En el modelo se distinguen la matriz de contactos y el marco de fijación del disipador.',spec:[['Tipo','AM3+'],['Procesadores','AMD FX / Phenom II / Athlon II'],['Posición','Zona superior de la placa']],manual:10,b:[.296,.781,.069,.45],a:[.558,.258,.70],key:true},
{id:'north',group:'Procesamiento',name:'AMD 760G',short:'Chipset · puente norte',cat:'CHIPSET',desc:'Chipset AMD 760G. El puente norte se encuentra protegido por el disipador grande identificado con la marca GIGABYTE, bajo el zócalo de CPU.',spec:[['Modelo','AMD 760G'],['Función','Control del enlace con PCI Express y chipset sur'],['Protección','Disipador pasivo de aluminio']],manual:10,b:[.41,.77,.45,.61],a:[.59,.535,1.65],key:true},
{id:'south',group:'Procesamiento',name:'AMD SB710',short:'Chipset · puente sur',cat:'CHIPSET',desc:'Puente sur AMD SB710, encargado, entre otras funciones, de las conexiones SATA, IDE y USB. Se representa bajo el disipador de aluminio de menor tamaño.',spec:[['Modelo','AMD SB710'],['Almacenamiento','6 SATA 3 Gb/s; 1 IDE'],['USB','Hasta 10 USB 2.0/1.1']],manual:10,b:[.530,.786,.712,.835],a:[.654,.773,1.1],key:false},
{id:'ram',group:'Memoria y expansión',name:'Zócalos DDR3 DIMM',short:'2 ranuras · doble canal',cat:'MEMORIA',desc:'Dos ranuras DDR3 DIMM de 1,5 V con arquitectura de doble canal. Para que el doble canal funcione deben instalarse dos módulos compatibles.',spec:[['Cantidad','2 DDR3 DIMM'],['Voltaje','1,5 V'],['Frecuencias','1066 / 1333 / 1666 MHz (OC)'],['Capacidad (manual)','Hasta 8 GB*']],manual:10,b:[.823,.938,.005,.527],a:[.881,.267,1.18],key:true,note:'*El manual aportado señala 8 GB; la ficha web actual del fabricante menciona 16 GB.'},
{id:'pcie16',group:'Memoria y expansión',name:'PCI Express x16',short:'Ranura para tarjeta gráfica',cat:'EXPANSIÓN',desc:'Ranura PCI Express 2.0 x16 larga y de color azul, prevista principalmente para tarjetas gráficas. Su pestaña de retención se encuentra en uno de los extremos.',spec:[['Cantidad','1'],['Versión','PCI Express 2.0'],['Enlace','x16']],manual:10,b:[.173,.852,.619,.651],a:[.514,.635,.65],key:true},
{id:'pcie1',group:'Memoria y expansión',name:'PCI Express x1',short:'4 ranuras de expansión',cat:'EXPANSIÓN',desc:'Cuatro ranuras PCI Express 2.0 x1, cortas y de color blanco, destinadas a tarjetas de red, sonido, capturadoras y otras ampliaciones.',spec:[['Cantidad','4'],['Versión','PCI Express 2.0'],['Enlace','x1']],manual:10,b:[.18,.39,.53,.84],a:[.26,.695,.55],key:false},
{id:'pci',group:'Memoria y expansión',name:'Ranuras PCI',short:'2 conectores PCI clásicos',cat:'EXPANSIÓN',desc:'Dos ranuras PCI convencionales de color blanco, situadas en la parte inferior de la placa. Son diferentes de PCI Express y no utilizan el mismo tipo de tarjeta.',spec:[['Cantidad','2'],['Tipo','PCI convencional'],['Ubicación','Parte inferior de la placa']],manual:10,b:[.191,.673,.885,.975],a:[.432,.929,.60],key:false},
{id:'atx',group:'Alimentación',name:'Conector ATX',short:'Alimentación principal · 24 pines',cat:'ALIMENTACIÓN',desc:'Conector ATX principal de 24 pines que suministra distintas tensiones a la placa base. Se encuentra junto a las ranuras de memoria.',spec:[['Tipo','ATX (2 × 12)'],['Pines','24'],['Función','Alimentación general de placa']],manual:21,b:[.942,1,.338,.556],a:[.970,.447,1.1],key:true},
{id:'atx12',group:'Alimentación',name:'ATX 12 V',short:'Alimentación del procesador · 4 pines',cat:'ALIMENTACIÓN',desc:'Conector adicional de 12 V para alimentar el procesador. El manual indica que sin él el equipo no arrancará.',spec:[['Tipo','ATX_12V (2 × 2)'],['Pines','4'],['Función','Alimentación de la CPU']],manual:21,b:[.03,.14,.015,.105],a:[.085,.055,.84],key:false},
{id:'fan',group:'Alimentación',name:'Conectores de ventilador',short:'CPU_FAN · SYS_FAN · PWR_FAN',cat:'REFRIGERACIÓN',desc:'La placa incorpora un conector CPU_FAN de cuatro contactos, dos SYS_FAN (de cuatro y tres contactos) y un PWR_FAN de tres contactos para monitorización o alimentación de ventiladores.',spec:[['CPU_FAN','4 pines'],['SYS_FAN1','4 pines'],['SYS_FAN2','3 pines'],['PWR_FAN','3 pines']],manual:22,b:[.1,.31,.50,.595],a:[.205,.545,.62],key:false},
{id:'ide',group:'Almacenamiento',name:'Conector IDE',short:'PATA · hasta 2 dispositivos',cat:'ALMACENAMIENTO',desc:'Conector IDE paralelo de 40 pines para dos dispositivos mediante cable maestro/esclavo. Compatible con ATA-133/100/66/33.',spec:[['Cantidad','1 conector'],['Pines','40'],['Dispositivos','Hasta 2 unidades IDE'],['Norma','ATA-133/100/66/33']],manual:22,b:[.926,1,.70,.94],a:[.968,.807,.91],key:false},
{id:'sata',group:'Almacenamiento',name:'Conectores SATA',short:'6 × SATA de 3 Gb/s',cat:'ALMACENAMIENTO',desc:'Seis puertos SATA2 dispuestos en dos columnas, para seis unidades de almacenamiento. Cada puerto conecta una sola unidad y funciona hasta 3 Gb/s.',spec:[['Cantidad','6'],['Velocidad','3 Gb/s'],['Identificadores','SATA2 0–5'],['RAID','0, 1, 10 y JBOD']],manual:23,b:[.703,.907,.852,.937],a:[.805,.895,.71],key:true},
{id:'fpanel',group:'Conectores y puertos',name:'Panel frontal',short:'F_PANEL · botón de encendido y LED',cat:'CONECTORES INTERNOS',desc:'Cabecera F_PANEL para el botón de encendido, reset, LED de alimentación, actividad del disco duro y altavoz. Es importante respetar la polaridad de los indicadores LED.',spec:[['Identificador','F_PANEL'],['Señales','PW, RESET, HD LED, POWER LED, SPEAKER'],['Precaución','Respetar +/− de los LED']],manual:24,b:[.763,.882,.951,.999],a:[.822,.975,.68],key:false},
{id:'usbhead',group:'Conectores y puertos',name:'USB internos',short:'F_USB1 y F_USB2',cat:'CONECTORES INTERNOS',desc:'Dos cabeceras USB 2.0/1.1 internas. Cada una puede proporcionar dos puertos USB de panel frontal mediante cableado compatible.',spec:[['Cabeceras','2'],['Puertos posibles','4 USB 2.0/1.1'],['Identificadores','F_USB1, F_USB2']],manual:26,b:[.35,.68,.968,1],a:[.53,.988,.60],key:false},
{id:'usbrear',group:'Conectores y puertos',name:'USB traseros',short:'6 puertos USB 2.0/1.1',cat:'PANEL TRASERO',desc:'Puertos USB que se encuentran físicamente en el bloque de conectores del borde trasero. La placa dispone de seis puertos USB 2.0/1.1 traseros.',spec:[['Puertos traseros','6'],['Norma','USB 2.0/1.1'],['Localización','Panel de conexiones trasero']],manual:19,b:[0,.085,.299,.449],a:[.022,.328,.95],key:false},
{id:'lan',group:'Conectores y puertos',name:'Puerto de red RJ-45',short:'Gigabit Ethernet',cat:'PANEL TRASERO',desc:'Conector de red RJ-45 asociado al controlador Realtek GbE LAN. Admite conexiones Ethernet de 10, 100 y 1000 Mbit/s.',spec:[['Controlador','Realtek GbE LAN'],['Interfaz','RJ-45'],['Velocidad','10/100/1000 Mbit/s']],manual:19,b:[0,.080,.365,.447],a:[.022,.405,1.5],key:false},
{id:'audio',group:'Conectores y puertos',name:'Audio frontal',short:'F_AUDIO · HD Audio / AC’97',cat:'CONECTORES INTERNOS',desc:'Cabecera F_AUDIO para conectar los conectores de audio del chasis. Admite módulos de audio HD y AC’97 con asignaciones de contactos diferentes.',spec:[['Identificador','F_AUDIO'],['Compatibilidad','HD Audio / AC’97'],['Códec integrado','Realtek ALC887']],manual:25,b:[.01,.17,.49,.63],a:[.085,.57,.53],key:false},
{id:'rear',group:'Conectores y puertos',name:'Panel de conexiones',short:'PS/2, paralelo, serie y audio',cat:'PANEL TRASERO',desc:'Bloque de conectores de entrada y salida. Incluye PS/2, paralelo LPT, serie COM, salida digital S/PDIF, USB, red RJ-45 y tres conectores analógicos de audio.',spec:[['Puertos heredados','PS/2, LPT y COM'],['Audio digital','S/PDIF coaxial'],['Audio analógico','3 conectores']],manual:19,b:[0,.085,.005,.529],a:[.022,.185,1.4],key:false},
{id:'bios',group:'Control y otros',name:'DualBIOS AWARD',short:'BIOS principal y copia',cat:'FIRMWARE',desc:'La placa incorpora dos chips físicos de BIOS: una principal y otra de reserva. El fabricante del firmware indicado en el manual es AWARD.',spec:[['Fabricante','AWARD BIOS'],['Diseño','DualBIOS'],['Memoria flash','2 × 16 Mbit']],manual:11,b:[.378,.430,.765,.847],a:[.405,.807,.35],key:false},
{id:'battery',group:'Control y otros',name:'Pila CMOS',short:'Mantiene fecha y configuración',cat:'CONTROL',desc:'Pila que mantiene los parámetros de la CMOS y el reloj cuando el ordenador está desconectado. El polo positivo debe quedar hacia arriba.',spec:[['Identificador','BAT'],['Función','Mantener datos CMOS y reloj'],['Mantenimiento','Sustituir por pila equivalente']],manual:23,b:[.759,.899,.762,.844],a:[.826,.803,.58],key:true},
{id:'cmos',group:'Control y otros',name:'Jumper CLR_CMOS',short:'Restablecer configuración',cat:'CONTROL',desc:'Jumper de dos contactos que permite borrar los valores guardados de configuración de la CMOS. Antes de utilizarlo se debe apagar y desconectar el equipo.',spec:[['Identificador','CLR_CMOS'],['Función','Restablecer valores de CMOS'],['Seguridad','Apagar y desconectar']],manual:26,b:[.439,.472,.856,.870],a:[.455,.863,.40],key:false},
{id:'vrm',group:'Control y otros',name:'Etapa de alimentación',short:'VRM · condensadores y bobinas',cat:'ELECTRÓNICA',desc:'Conjunto de bobinas, MOSFET y condensadores cercano al socket que regula la alimentación del procesador. El diseño comercial se describe como 4+1 fases.',spec:[['Función','Regulación de tensión para CPU'],['Elementos','Bobinas, MOSFET, condensadores'],['Ubicación','Junto al socket AM3+']],manual:7,b:[.14,.34,.09,.51],a:[.22,.3,.81],key:false}
];
const $=id=>document.getElementById(id);
const toX=u=>(u-.5)*BOARD_W,toZ=v=>(v-.5)*BOARD_D;
const C={board:[.025,.105,.20],blue:[.25,.69,.92],blueEdge:[.08,.31,.50],white:[.84,.87,.79],cream:[.78,.77,.68],silver:[.70,.77,.82],lightSilver:[.84,.88,.90],darkSilver:[.32,.36,.43],black:[.052,.068,.091],black2:[.10,.13,.16],socket:[.155,.18,.20],gold:[.77,.59,.30],chip:[.065,.076,.095],metalHole:[.028,.035,.042]};
function clamp(v,a,b){return Math.min(b,Math.max(a,v))}function lerp(a,b,t){return a+(b-a)*t}function norm(v){let l=Math.hypot(...v)||1;return v.map(n=>n/l)}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function makeShader(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
function makeProgram(gl,vs,fs){const p=gl.createProgram();gl.attachShader(p,makeShader(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,makeShader(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return p}
class Mesh{
 constructor(){this.a=[];this.count=0}
 tri(v1,v2,v3,n,c,uvs){this.vertex(v1,n,c,uvs?.[0]);this.vertex(v2,n,c,uvs?.[1]);this.vertex(v3,n,c,uvs?.[2])}
 vertex(p,n,c,uv){this.a.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],uv?.[0]||0,uv?.[1]||0);this.count++}
 face(a,b,c,d,n,col){this.tri(a,b,c,n,col);this.tri(a,c,d,n,col)}
 box(x,y,z,w,h,d,color){const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
  this.face([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[0,1,0],color);
  this.face([x0,y0,z1],[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[0,-1,0],color);
  this.face([x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[0,0,-1],color);
  this.face([x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[x0,y0,z1],[0,0,1],color);
  this.face([x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[x0,y0,z0],[-1,0,0],color);
  this.face([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],[1,0,0],color);
 }
 cylinder(x,y,z,r,h,col,seg=18){const y0=y-h/2,y1=y+h/2;for(let i=0;i<seg;i++){const a=i*2*Math.PI/seg,b=(i+1)*2*Math.PI/seg,c0=Math.cos(a),s0=Math.sin(a),c1=Math.cos(b),s1=Math.sin(b);const p1=[x+r*c0,y0,z+r*s0],p2=[x+r*c1,y0,z+r*s1],p3=[x+r*c1,y1,z+r*s1],p4=[x+r*c0,y1,z+r*s0];this.tri(p1,p3,p2,norm([c0+c1,0,s0+s1]),col);this.tri(p1,p4,p3,norm([c0+c1,0,s0+s1]),col);this.tri([x,y1,z],p3,p4,[0,1,0],col);this.tri([x,y0,z],p1,p2,[0,-1,0],col)}}
 buffer(gl){const a=new Float32Array(this.a),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return {buffer:b,count:this.count}}
}
const mesh=new Mesh();
function box(u,v,du,dv,h,col,y=BASE_Y){mesh.box(toX(u),y+h/2,toZ(v),du*BOARD_W,h,dv*BOARD_D,col)}
function cyl(u,v,r,h,col,y=BASE_Y){mesh.cylinder(toX(u),y+h/2,toZ(v),r,h,col)}
function dimmSocketProfile(board=activeBoard){
  // Memoria UDIMM de sobremesa: DDR3 240 contactos; DDR4/DDR5 288 contactos.
  // El perfil modifica la geometría, sin representar un pinout eléctrico.
  const profiles={
    ga780:{generation:3,pins:240,key:.115,clip:"ivory"},
    b760:{generation:4,pins:288,key:.045,clip:"black"},
    msi:{generation:4,pins:288,key:.045,clip:"black"},
    b850:{generation:5,pins:288,key:-.09,clip:"black"},
    asus:{generation:4,pins:288,key:.045,clip:"graphite"},
    aorus:{generation:4,pins:288,key:.045,clip:"black"}
  };
  if(!Object.prototype.hasOwnProperty.call(profiles,board))throw new Error("Perfil DIMM desconocido: "+board);
  return {...profiles[board],contactsPerSide:profiles[board].pins/2};
}
function richRAM(u,v,du,dv,col,orientation,latch=true){
  // Las ranuras de expansión PCIe/PCI conservan su geometría anterior.
  if(orientation!=='z'){
    const h=.44;box(u,v,du,dv,h,col);
    box(u,v,du*.97,dv*.42,.032,C.black,BASE_Y+.43);
    for(let i=0;i<38;i++){const t=(i/37-.5)*du*.91;box(u+t,v-.03*dv,du/38*.35,dv*.22,.029,C.gold,BASE_Y+.454)}
    if(latch){box(u+du*.5175,v,du*.035,dv*1.4,.32,col,BASE_Y+.18);box(u-du*.510,v,du*.020,dv*1.2,.27,col,BASE_Y+.18)}
    return;
  }
  const p=dimmSocketProfile();
  const plastic=col;
  const dark=col.map(c=>Math.max(.018,c*.57));
  const lip=col.map(c=>Math.min(.88,c*.97+.060));
  const light=col.map(c=>Math.min(.92,c*.84+.12));
  const clip=p.clip==='ivory'?[.83,.87,.82]:p.clip==='graphite'?[.30,.35,.40]:lip;
  const metal=[.67,.59,.43],shine=[.85,.78,.62];
  // Base poco elevada, surco profundo y dos paredes portantes en lugar de un bloque macizo.
  box(u,v,du*.96,dv*.953,.32,dark);
  box(u,v,du*.55,dv*.917,.026,C.black,BASE_Y+.321);
  for(const s of [-1,1]){
    box(u+s*du*.424,v,du*.182,dv*.933,.55,plastic,BASE_Y+.32);
    box(u+s*du*.417,v,du*.15,dv*.910,.052,lip,BASE_Y+.854);
    box(u+s*du*.308,v,du*.052,dv*.898,.10,dark,BASE_Y+.735);
    // Nervios de refuerzo del moldeado, discretos y no superpuestos a los contactos.
    for(let i=1;i<=8;i++){
      const vv=v+(i/9-.5)*dv*.89;
      box(u+s*du*.498,vv,du*.038,dv*.008,.17,light,BASE_Y+.53);
    }
  }
  // Llave de polarización diferenciada por generación de memoria.
  box(u,v+p.key*dv,du*.63,dv*.022,.54,plastic,BASE_Y+.34);
  box(u,v+p.key*dv,du*.53,dv*.012,.035,lip,BASE_Y+.875);
  // Contactos elásticos, empotrados en cada pared. Los dos tramos de cada contacto
  // forman una pequeña lámina inclinada: geometría visible desde arriba y de perfil.
  // Se reparten TODOS los contactos a ambos lados de la muesca, sin suprimir pines.
  const lo=-.446,hi=.446,notch=.015;
  const leftEnd=p.key-notch,rightStart=p.key+notch;
  const leftLength=leftEnd-lo,rightLength=hi-rightStart;
  const leftCount=Math.round(p.contactsPerSide*leftLength/(leftLength+rightLength));
  const rightCount=p.contactsPerSide-leftCount;
  const spring=(x0,y0,x1,y1,vv,half,s,color)=>{
    const z0=toZ(vv-half),z1=toZ(vv+half);
    mesh.face([toX(x0),y0,z0],[toX(x0),y0,z1],
      [toX(x1),y1,z1],[toX(x1),y1,z0],norm([s*.23,1,0]),color);
  };
  for(let i=0;i<p.contactsPerSide;i++){
    const left=i<leftCount;
    const frac=left?(i+.5)/leftCount:(i-leftCount+.5)/rightCount;
    const pos=left?lo+frac*leftLength:rightStart+frac*rightLength;
    const pitch=(left?leftLength/leftCount:rightLength/rightCount)*dv;
    const vv=v+pos*dv,half=pitch*.28;
    for(const s of [-1,1]){
      const root=u+s*du*.305,middle=u+s*du*.216,tip=u+s*du*.177;
      const color=i%11===0?shine:metal;
      spring(root,BASE_Y+.807,middle,BASE_Y+.57,vv,half,s,color);
      spring(middle,BASE_Y+.57,tip,BASE_Y+.615,vv,half*.74,s,shine);
    }
  }
  // Retenedores con eje, brazo giratorio y pequeña uña interior.
  // En GA-780 se conservan las pestañas marfil; en placas modernas, las oscuras.
  if(latch)for(const s of [-1,1]){
    const end=v+s*dv*.502;
    box(u,end,du*1.27,dv*.041,.50,plastic,BASE_Y);
    box(u,end+s*dv*.018,du*1.02,dv*.030,.34,clip,BASE_Y+.50);
    box(u,end+s*dv*.034,du*1.48,dv*.018,.14,clip,BASE_Y+.84);
    box(u,end+s*dv*.040,du*1.05,dv*.012,.040,light,BASE_Y+.980);
    box(u,end-s*dv*.006,du*.71,dv*.018,.15,clip,BASE_Y+.65);
    cyl(u,end-s*dv*.018,Math.min(du*BOARD_W*.20,.112),.055,C.darkSilver,BASE_Y+.50);
  }
}
function richPower(u,v,cols,rows,spacingU,spacingV,col){
  const du=(cols+.85)*spacingU,dv=(rows+.85)*spacingV;
  const rim=col.map(x=>Math.min(.94,x*.78+.16));
  const inside=[.025,.032,.043],metal=[.70,.63,.52];
  // Carcasa hembra elevada y alveolos individuales con paredes visibles.
  box(u,v,du*1.07,dv*1.11,.73,col);
  box(u,v,du*.93,dv*.92,.02,inside,BASE_Y+.727);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=u+(i-(cols-1)/2)*spacingU,z=v+(j-(rows-1)/2)*spacingV;
    const w=spacingU*.79,d=spacingV*.79;
    box(x,z,w*.72,d*.72,.020,inside,BASE_Y+.736);
    box(x-w*.42,z,w*.15,d*.9,.20,rim,BASE_Y+.74);
    box(x+w*.42,z,w*.15,d*.9,.20,rim,BASE_Y+.74);
    box(x,z-d*.42,w*.69,d*.15,.20,rim,BASE_Y+.74);
    box(x,z+d*.42,w*.69,d*.15,.20,rim,BASE_Y+.74);
    box(x,z,w*.23,d*.28,.018,metal,BASE_Y+.759);
    if((i+j)%3===0)box(x+w*.17,z+d*.12,w*.13,d*.14,.021,C.gold,BASE_Y+.765);
  }
  // Uña de anclaje en el lado largo del conector.
  if(rows>=8){
    box(u-du*.59,v,du*.14,dv*.61,.29,col,BASE_Y+.49);
    box(u-du*.64,v,du*.20,dv*.30,.11,rim,BASE_Y+.78);
  }else{
    box(u,v+dv*.64,du*.53,dv*.17,.29,col,BASE_Y+.49);
    box(u,v+dv*.67,du*.30,dv*.13,.11,rim,BASE_Y+.78);
  }
}
function slot(u,v,du,dv,col,orientation,latch=true){return richRAM(u,v,du,dv,col,orientation,latch)}
function header(u,v,cols,rows,su,sv,col=C.white){
  if((cols===2&&rows===12)||(cols===4&&rows===2)||(cols===2&&rows===2))return richPower(u,v,cols,rows,su,sv,col);
  const du=(cols+.7)*su,dv=(rows+.7)*sv;
  box(u,v,du,dv,.42,col);box(u,v,du*.67,dv*.75,.04,C.black2,BASE_Y+.415);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)box(u+(i-(cols-1)/2)*su,v+(j-(rows-1)/2)*sv,su*.47,sv*.48,.07,C.gold,BASE_Y+.44);
}

// GA-780T-D3L: agrupación por componente físico y auditoría de las primitivas
// reales. Se permiten uniones internas de un ensamblaje, no penetraciones entre
// piezas independientes. Los cilindros se verifican por su sección circular.
let ga780GeometryAudit=null;
function ga780Build(){
 const parts=[],primitives=[];
 const originalBox=mesh.box,originalCylinder=mesh.cylinder;
 let part='';
 mesh.box=function(x,y,z,w,h,d,color){
   if(part)primitives.push({part,x,y,z,w,h,d});
   return originalBox.call(this,x,y,z,w,h,d,color);
 };
 mesh.cylinder=function(x,y,z,r,h,col,seg){
   if(part)primitives.push({part,x,y,z,w:2*r,h,d:2*r,r});
   return originalCylinder.call(this,x,y,z,r,h,col,seg);
 };
 const P=(name,fn)=>{part=name;parts.push(name);try{fn()}finally{part=''}};
 const cap=(u,v,r=.20)=>{cyl(u,v,r,.45,[.28,.41,.52]);cyl(u,v,r*.89,.055,[.79,.83,.85],BASE_Y+.45);cyl(u,v,r*.55,.008,[.60,.65,.71],BASE_Y+.505)};
 try{
  mesh.box(0,0,0,BOARD_W,.30,BOARD_D,C.board);
  P('cpu',()=>cpuSocket('am3',.558,.258,.292,.164));
  P('north',()=>{
    box(.600,.531,.334,.148,.57,C.darkSilver);
    for(let i=0;i<17;i++)box(.445+i*.019,.531,.011,.148,.92,i%2?C.silver:C.lightSilver,BASE_Y+.57);
    box(.600,.531,.052,.148,.035,[.82,.83,.84],BASE_Y+1.49);
    cyl(.421,.595,.22,.23,C.lightSilver);
    cyl(.790,.469,.27,.23,C.lightSilver);
  });
  P('south',()=>{
    box(.654,.773,.192,.113,.34,C.darkSilver);
    for(let i=0;i<12;i++)box(.564+i*.0163,.773,.0105,.113,.56,i%2?C.silver:C.lightSilver,BASE_Y+.34);
    cyl(.546,.817,.22,.23,C.lightSilver);
    cyl(.770,.725,.27,.23,C.lightSilver);
  });
  P('dimm-1',()=>slot(.850,.267,.035,.470,C.blue,'z'));
  P('dimm-2',()=>slot(.911,.267,.035,.470,C.blue,'z'));
  P('pcie16',()=>slot(.514,.635,.610,.019,C.blue,'x'));
  for(const [i,v] of [.899,.962].entries())P('pci-'+i,()=>slot(.432,v,.478,.026,C.white,'x',false));
  for(const [i,v] of [.567,.704,.769,.837].entries())P('pcie1-'+i,()=>slot(.282,v,.145,.022,C.white,'x',false));
  P('atx',()=>header(.970,.447,2,12,.013,.0157,C.white));
  P('atx12',()=>header(.091,.061,2,2,.024,.018,C.white));
  P('ide',()=>header(.971,.804,2,20,.0105,.0105,C.white));
  for(const [i,x] of [.750,.860].entries())for(const [j,v] of [.865,.895,.924].entries())
    P('sata-'+i+'-'+j,()=>sataDataPort3D(x,v,.089,.023,C.blue,'up'));
  P('usb1',()=>header(.482,.987,5,2,.013,.008,C.blueEdge));
  P('usb2',()=>header(.651,.987,5,2,.013,.008,C.blueEdge));
  P('battery',()=>{
    // CR2032: disco de 20 mm, soporte negro y presilla lateral. Las capas
    // tienen alturas distintas para evitar caras coincidentes y parpadeos.
    mesh.cylinder(toX(.826),BASE_Y+.085,toZ(.803),1.24,.17,C.black2,48);
    mesh.cylinder(toX(.826),BASE_Y+.285,toZ(.803),1.00,.23,[.77,.81,.82],48);
    mesh.cylinder(toX(.826),BASE_Y+.407,toZ(.803),.94,.014,[.82,.84,.83],48);
    box(.898,.803,.013,.019,.17,C.darkSilver,BASE_Y+.13);
    box(.879,.803,.017,.007,.055,C.lightSilver,BASE_Y+.414);
    box(.826,.803,.021,.004,.004,C.darkSilver,BASE_Y+.416);
    box(.826,.803,.0064,.013,.004,C.darkSilver,BASE_Y+.421);
  });
  for(const [i,[u,v,du,dv]] of [[.403,.785,.033,.026],[.406,.829,.033,.026],[.076,.754,.050,.045],[.408,.704,.054,.032],[.112,.909,.065,.060],[.304,.060,.040,.034]].entries())
    P('chip-'+i,()=>{
      box(u,v,du,dv,.12,C.chip);
      for(let j=0;j<7;j++){
        const t=(j/6-.5)*dv*.81;
        box(u-du*.55,v+t,du*.09,dv*.045,.015,C.silver,BASE_Y+.055);
        box(u+du*.55,v+t,du*.09,dv*.045,.015,C.silver,BASE_Y+.055);
      }
    });
  for(const [i,v] of [.095,.161,.228,.296,.363].entries())
    P('vrm-'+i,()=>box(.237,v,.078,.028,.53,[.14,.17,.22]));
  for(const [i,[u,v]] of [[.235,.514],[.364,.514],[.962,.211]].entries())
    P('coil-'+i,()=>box(u,v,.066,.028,.53,[.14,.17,.22]));
  const caps=[
    [.118,.122],[.118,.191],[.118,.323],[.213,.126],[.262,.126],
    [.212,.193],[.261,.193],[.220,.260],[.263,.260],[.220,.325],[.264,.325],
    [.273,.395],[.052,.021],[.966,.100],[.960,.142],[.970,.263],[.970,.300],
    [.281,.474],[.280,.507],[.280,.547],[.410,.474],[.410,.501],[.410,.527],
    [.178,.506],[.252,.605],[.248,.674],[.255,.739],[.402,.862],
    [.586,.839],[.394,.934],[.630,.934],[.872,.715],[.936,.657],[.979,.656],
    [.017,.809],[.060,.808],[.021,.833],[.060,.833],[.094,.678],[.945,.952]
  ];
  caps.forEach(([u,v],i)=>P('cap-'+i,()=>cap(u,v,i<12?.20:.17)));
  for(const [i,[u,v,n]] of [[.194,.476,4],[.789,.025,3],[.976,.981,3],[.969,.584,3]].entries())
    P('fan-'+i,()=>header(u,v,n,1,.011,.015,C.white));
  P('audio',()=>header(.038,.546,5,2,.010,.007,C.black2));
  P('clr-cmos',()=>{for(const u of [.447,.464]){box(u,.863,.006,.006,.16,C.gold,BASE_Y+.06);box(u,.863,.013,.009,.06,C.black2)}});
  for(const [i,[u,v]] of [[.121,.018],[.896,.574],[.025,.573],[.893,.950],[.054,.973]].entries())
    P('mount-'+i,()=>{cyl(u,v,.28,.07,C.silver);cyl(u,v,.17,.045,C.black2,BASE_Y+.072)});
 }finally{mesh.box=originalBox;mesh.cylinder=originalCylinder}
 const eps=.025,intersects=(a,b)=>{
   if(Math.min(a.x+a.w/2,b.x+b.w/2)-Math.max(a.x-a.w/2,b.x-b.w/2)<=eps||
      Math.min(a.y+a.h/2,b.y+b.h/2)-Math.max(a.y-a.h/2,b.y-b.h/2)<=eps||
      Math.min(a.z+a.d/2,b.z+b.d/2)-Math.max(a.z-a.d/2,b.z-b.d/2)<=eps)return false;
   if(a.r&&b.r)return Math.hypot(a.x-b.x,a.z-b.z)<a.r+b.r-eps;
   const disk=a.r?a:b.r?b:null,rect=disk===a?b:a;
   if(disk)return Math.hypot(Math.max(0,Math.abs(disk.x-rect.x)-rect.w/2),Math.max(0,Math.abs(disk.z-rect.z)-rect.d/2))<disk.r-eps;
   return true;
 };
 const collisions=new Set(),outside=new Set();
 for(let i=0;i<primitives.length;i++){
   const a=primitives[i];
   if(Math.abs(a.x)+a.w/2>BOARD_W/2+eps||Math.abs(a.z)+a.d/2>BOARD_D/2+eps)outside.add(a.part);
   for(let j=i+1;j<primitives.length;j++){
     const b=primitives[j];
     if(a.part!==b.part&&intersects(a,b))collisions.add([a.part,b.part].sort().join(' / '));
   }
 }
 // Captura no destructiva de los sólidos del panel frontal y trasero para
 // contrastarlos también con todos los componentes montados sobre el PCB.
 const external=[],oldFace=mesh.face,oldTri=mesh.tri;
 try{
   let group='rear';
   mesh.box=(x,y,z,w,h,d)=>external.push({part:group,x,y,z,w,h,d});
   mesh.face=()=>{};mesh.tri=()=>{};
   rearIOGeometry();group='front';frontPanelPins3D();
 }finally{mesh.box=originalBox;mesh.face=oldFace;mesh.tri=oldTri}
 for(const b of external)for(const p of primitives){
   if(intersects(p,b))collisions.add([p.part,b.part].sort().join(' / '));
 }
 for(let i=0;i<external.length;i++)for(let j=i+1;j<external.length;j++){
   const a=external[i],b=external[j];
   if((a.part==='rear'||a.part!==b.part)&&intersects(a,b))collisions.add(a.part+' / '+b.part+' '+i+'-'+j);
 }
 ga780GeometryAudit={parts:parts.length,primitives:primitives.length,externalPrimitives:external.length,collisions:[...collisions],outside:[...outside]};
}
// La foto embebida de GA-780 es de rev. 4.0 y contiene componentes y sombras.
// En WebGL se usa una superficie de PCB sin esas piezas fotografiadas: la
// geometría 3D es su única representación. La foto sigue disponible en fichas
// y modo de compatibilidad; no se altera ni se presenta como CAD de rev. 3.1.
// Huellas fotográficas medidas por perfil. Las coordenadas se expresan en
// píxeles de la imagen de referencia indicada, después se normalizan al
// tamaño natural real. No son cajas de selección ni sustituyen el modelo 3D.
// Se preservan las serigrafías y los componentes aún sólo fotográficos.
// En AORUS, los disipadores cepillados siguen siendo intencionalmente
// fotográficos, con relieve de borde: no se borra su diseño.
function cleanModernBoardTexture(img,board){
 const profiles={
  b760:{size:[1262,1572],color:[30,30,31],
   rects:[[518,824,300,737],[919,1113,112,868],[1187,1249,218,497],[306,396,24,90],
    [417,786,22,234],[219,413,90,802],[239,830,794,924],[239,803,920,991],
    [235,785,1331,1405],[235,785,1431,1503],[871,1100,879,1326],[1180,1262,1159,1335],
    [738,807,1080,1203],[738,807,1206,1328],[628,790,1509,1551],[1065,1201,1508,1551]],
   circles:[[1128,1422,66,65],[505,266,20,20],[542,266,20,20],[581,266,20,20],[619,266,20,20],[657,266,20,20],[696,266,20,20],
    [435,348,18,19],[435,384,18,19],[435,421,18,19],[435,462,18,19],[435,500,18,19],[435,540,18,19]]},
  msi:{size:[976,1220],color:[29,30,31],
   rects:[[398,637,162,232],[399,642,271,478],[373,645,508,579],[713,861,65,652],[915,973,288,512],[178,255,15,66],
    [197,306,95,504],[286,660,0,108],[109,669,596,696],[173,591,700,765],
    [170,280,865,920],[170,586,948,1000],[166,277,1113,1164],[884,953,815,1057],
    [583,631,1005,1110],[843,910,1177,1220],[921,963,534,606]],
   polys:[[[492,779],[633,772],[731,721],[852,720],[880,779],[882,1016],[802,1045],[624,943]]],
   circles:[[354,878,52,52],[324,207,16,16],[324,232,16,16],[324,260,16,16],[324,286,16,16],[324,314,16,16],[324,344,16,16],[191,788,20,20],[225,788,19,19]]},
  b850:{size:[800,800],color:[30,31,32],
   rects:[[336,539,126,180],[340,561,171,414],[335,539,410,450],[597,713,65,527],[743,795,210,397],[151,213,34,72],
    [267,479,21,111],[158,267,94,435],[164,503,522,567],[135,504,568,640],[166,501,726,763],
    [530,708,565,743],[754,800,634,746],[470,501,639,713],[622,741,763,798]],
   circles:[[186,645,38,33],[273,157,12,12],[273,204,12,12],[273,239,12,12],[273,273,12,12],[273,306,12,12],[273,340,12,12],[273,377,12,12],[273,410,12,12]]},
  asus:{size:[800,800],color:[29,29,30],
   rects:[[329,538,126,181],[342,533,217,389],[328,539,415,472],[590,716,62,547],[737,778,242,418],[148,213,6,49],
    [129,258,84,352],[156,490,574,628],[153,250,648,687],[153,250,710,751],
    [482,518,488,570],[480,518,649,730],[521,638,590,714],[564,784,762,800],
    [735,771,443,523],[383,485,767,795],[488,541,766,797]],
   circles:[[179,424,39,39],[290,121,13,13],[290,150,13,13],[290,182,13,13],[290,213,13,13],[290,244,13,13],[290,274,13,13],[290,305,13,13]]},
  aorus:{size:[900,900],color:[27,29,30],
   rects:[[376,611,175,241],[390,606,280,461],[369,614,489,550],[671,802,103,628],[843,888,301,497],
    [215,286,35,74],[185,560,660,705],[183,552,807,845],[183,283,737,775],[852,900,666,890],
    [687,817,851,895]],
   circles:[[624,695,44,44],[339,152,14,14],[339,188,14,14],[339,227,14,14],[339,265,14,14],[339,303,14,14],[339,340,14,14]]}
 };
 const p=profiles[board];if(!p)throw Error('Textura sin perfil: '+board);
 const canvas=document.createElement('canvas');
 canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.drawImage(img,0,0,W,H);
 const sx=W/p.size[0],sy=H/p.size[1];
 // Relleno de PCB aproximado: no inventa pistas ocultas por componentes.
 // Las máscaras se limitan a las huellas verificadas de cada fotografía.
 ctx.fillStyle='rgb('+p.color.join(',')+')';
 for(const [x0,x1,y0,y1] of p.rects)ctx.fillRect(x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy);
 for(const points of p.polys||[]){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*sx,y*sy):ctx.moveTo(x*sx,y*sy));ctx.closePath();ctx.fill();
 }
 for(const [x,y,rx,ry] of p.circles){
  ctx.beginPath();ctx.ellipse(x*sx,y*sy,rx*sx,ry*sy,0,0,Math.PI*2);ctx.fill();
 }
 canvas.dataset.sceneBoard=board;
 canvas.dataset.maskCount=String(p.rects.length+p.circles.length+(p.polys||[]).length);
 return canvas;
}

function sceneTextureForBoard(img,board=activeBoard){
 if(board!=='ga780')return cleanModernBoardTexture(img,board);
 const canvas=document.createElement('canvas');
 canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.drawImage(img,0,0,W,H);
 // Máscaras de la foto, no límites de selección: incluyen los bordes de
 // las piezas originales, sus sombras y las partes que quedaban duplicadas.
 const regions=[
  [0,.088,0,.532],[.280,.793,.048,.449],[.809,.951,0,.541],
  [.407,.815,.451,.613],[.519,.788,.709,.837],[.752,.913,.759,.845],
  [.191,.840,.606,.658],[.185,.681,.876,.923],[.185,.681,.938,.981],
  [.189,.356,.546,.588],[.191,.362,.683,.724],[.196,.368,.747,.790],[.201,.368,.815,.855],
  [.947,1,.341,.543],[.949,1,.696,.945],[.691,.912,.844,.939],
  [.047,.146,.025,.095],[.749,.817,.003,.048],[.158,.218,.450,.496],
  [0,.085,.530,.558],[.424,.690,.975,1],[.719,.917,.974,1],
  [.179,.282,.076,.387],[.188,.286,.477,.541],[.317,.401,.483,.543],
  [.382,.429,.767,.843],[.050,.102,.727,.784],[.365,.443,.682,.725],
  [.063,.157,.875,.948],[.273,.334,.040,.082],[.940,1,.183,.239],
  [0,.018,.945,1]
 ];
 // Conserva las pistas y la serigrafía fuera de las huellas. El azul de
 // las huellas se toma de una zona libre del PCB de esta misma imagen.
 const px=ctx.getImageData(Math.floor(.49*W),Math.floor(.35*H),1,1).data;
 ctx.fillStyle='rgb('+px[0]+','+px[1]+','+px[2]+')';
 for(const [x0,x1,z0,z1] of regions)ctx.fillRect(x0*W,z0*H,(x1-x0)*W,(z1-z0)*H);
 const photoCaps=[[.118,.122],[.118,.191],[.118,.323],[.213,.126],[.262,.126],[.212,.193],[.261,.193],[.220,.260],[.263,.260],[.220,.325],[.264,.325],[.273,.395],[.052,.021],[.966,.100],[.960,.142],[.970,.263],[.970,.300],[.281,.474],[.280,.507],[.280,.547],[.410,.474],[.410,.501],[.410,.527],[.178,.506],[.252,.605],[.248,.674],[.255,.739],[.402,.862],[.586,.839],[.394,.934],[.630,.934],[.872,.715],[.936,.657],[.979,.656],[.017,.809],[.060,.808],[.021,.833],[.060,.833],[.094,.678],[.945,.952]];
 for(const [x,z] of photoCaps){ctx.beginPath();ctx.ellipse(x*W,z*H,.026*W,.016*H,0,0,Math.PI*2);ctx.fill()}
 for(const [x,z] of [[.114,.024],[.896,.574],[.025,.573],[.893,.950],[.054,.973]]){ctx.beginPath();ctx.ellipse(x*W,z*H,.036*W,.023*H,0,0,Math.PI*2);ctx.fill()}
 canvas.dataset.ga780Clean='true';
 canvas.dataset.sceneBoard='ga780';
 canvas.dataset.maskCount=String(regions.length+photoCaps.length+5);
 return canvas;
}

function buildGeometry(){
 resetSata3D();
 if(activeBoard==='b760')return buildB760Geometry();
 if(activeBoard==='msi')return buildMSIGeometry();
 if(activeBoard==='b850')return buildB850Geometry();
 if(activeBoard==='asus')return buildASUSGeometry();
 if(activeBoard==='aorus')return buildAorusGeometry();
 ga780Build();
}
// Modelo de cámara: órbita, paneo al elemento, zoom y vistas predeterminadas
const camera={az:0.52,el:1.04,dist:FIT_DIST,tarAz:.52,tarEl:1.04,tarDist:FIT_DIST,target:[0,0,0],tarTarget:[0,0,0]};
const glState={gl:null,canvas:null,program:null,drawBuffer:null,boardBuffer:null,texture:null,textureReady:false,textureBoard:null,labelsTexture:null,labelsBuf:null,selection:null,canvasW:1,canvasH:1};
let selected=null,hovered=null,showLabels=true,activeFilter='Todas',searchText='',pointerDown=null;
function mPerspective(fovy,aspect,near,far){let f=1/Math.tan(fovy/2);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,(2*far*near)/(near-far),0])}
function cameraBasis(){let eye=[camera.target[0]+camera.dist*Math.sin(camera.az)*Math.cos(camera.el),camera.target[1]+camera.dist*Math.sin(camera.el),camera.target[2]+camera.dist*Math.cos(camera.az)*Math.cos(camera.el)];let forward=norm(camera.target.map((t,i)=>t-eye[i]));let right=norm(cross(forward,[0,1,0]));let up=cross(right,forward);return{eye,forward,right,up}}
function viewMatrix({eye,forward,right,up}){return new Float32Array([right[0],up[0],-forward[0],0,right[1],up[1],-forward[1],0,right[2],up[2],-forward[2],0,-dot(right,eye),-dot(up,eye),dot(forward,eye),1])}
function initGL(){const canvas=$('canvas3d'),gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl){glState.canvas=canvas;glState.fallbackCtx=canvas.getContext('2d');glState.img=new Image();glState.img.onload=()=>{$('loading').hidden=true;};glState.img.src=BOARD_TEXTURE_DATA;document.querySelector('.scene-kicker').lastChild.textContent=' ESCENA 3D / MODO COMPATIBILIDAD';requestAnimationFrame(frame);return true}glState.gl=gl;glState.canvas=canvas;
const vs=`attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;attribute vec2 aUV;uniform mat4 uV;uniform mat4 uP;varying vec3 vN;varying vec3 vC;varying vec2 vUV;varying vec3 vP;void main(){vN=aN;vC=aC;vUV=aUV;vP=aP;gl_Position=uP*uV*vec4(aP,1.);}`;
const fs=`precision mediump float;varying vec3 vN;varying vec3 vC;varying vec2 vUV;varying vec3 vP;uniform sampler2D uTex;uniform float uUseTexture;uniform vec3 uEye;void main(){vec3 n=normalize(vN);vec3 light=normalize(vec3(-.42,.82,.35));float diff=max(dot(n,light),0.);float illumination=.52+.45*diff;vec3 c=vC;float spec=pow(max(dot(reflect(-light,n),normalize(uEye-vP)),0.),28.);if(uUseTexture>.5){c=texture2D(uTex,vUV).rgb;illumination=.99;spec=0.;}vec3 outColor=c*illumination+vec3(.78,.84,.89)*spec*.16;gl_FragColor=vec4(outColor,1.);}`;
const prog=makeProgram(gl,vs,fs);glState.program=prog;glState.loc={aP:gl.getAttribLocation(prog,'aP'),aN:gl.getAttribLocation(prog,'aN'),aC:gl.getAttribLocation(prog,'aC'),aUV:gl.getAttribLocation(prog,'aUV'),uV:gl.getUniformLocation(prog,'uV'),uP:gl.getUniformLocation(prog,'uP'),uTex:gl.getUniformLocation(prog,'uTex'),uUseTexture:gl.getUniformLocation(prog,'uUseTexture'),uEye:gl.getUniformLocation(prog,'uEye')};
 buildGeometry();rearIOGeometry();frontPanelPins3D();glState.drawBuffer=mesh.buffer(gl);mesh.a=[];
 const b=new Mesh();const x=-BOARD_W/2,X=BOARD_W/2,z=-BOARD_D/2,Z=BOARD_D/2,y=BASE_Y+.01;
 b.tri([x,y,z],[x,y,Z],[X,y,Z],[0,1,0],[1,1,1],[[0,1],[0,0],[1,0]]);
 b.tri([x,y,z],[X,y,Z],[X,y,z],[0,1,0],[1,1,1],[[0,1],[1,0],[1,1]]);
 glState.boardBuffer=b.buffer(gl);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([27,62,102,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);glState.texture=tex;
 const initialTexture=BOARD_TEXTURE_DATA;const img=new Image();img.onload=()=>{if(activeBoard!=='ga780'||BOARD_TEXTURE_DATA!==initialTexture){$('loading').hidden=true;return;}gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sceneTextureForBoard(img,'ga780'));glState.textureReady=true;glState.textureBoard='ga780';glState.img=img;$('loading').hidden=true;};img.onerror=()=>{$('loading').hidden=true;};img.src=BOARD_TEXTURE_DATA;
 // Efecto de selección como contorno 3D basado en líneas
 glState.outlineProg=makeProgram(gl,`attribute vec3 aP;uniform mat4 uV;uniform mat4 uP;void main(){gl_Position=uP*uV*vec4(aP,1.);}`,`precision mediump float;uniform vec4 uColor;void main(){gl_FragColor=uColor;}`);glState.outlineLoc={aP:gl.getAttribLocation(glState.outlineProg,'aP'),uV:gl.getUniformLocation(glState.outlineProg,'uV'),uP:gl.getUniformLocation(glState.outlineProg,'uP'),uColor:gl.getUniformLocation(glState.outlineProg,'uColor')};glState.outlineBuffer=gl.createBuffer();
 requestAnimationFrame(frame);return true}
function useBuffer(buf){const gl=glState.gl,l=glState.loc;gl.bindBuffer(gl.ARRAY_BUFFER,buf.buffer);let stride=44;for(const [loc,size,offset] of [[l.aP,3,0],[l.aN,3,12],[l.aC,3,24],[l.aUV,2,36]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,stride,offset)}}
function resize(){const gl=glState.gl;if(!gl&&!glState.fallbackCtx)return;let r=glState.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.floor(r.width*dpr)),h=Math.max(1,Math.floor(r.height*dpr));if(glState.canvas.width!==w||glState.canvas.height!==h){glState.canvas.width=w;glState.canvas.height=h;if(gl)gl.viewport(0,0,w,h)}glState.canvasW=r.width;glState.canvasH=r.height}
let last=0;
function frame(t){if(!glState.gl&&!glState.fallbackCtx)return;const dt=clamp((t-last)/16.667,0,3);last=t;if(document.getElementById('contextLensDialog')?.open){requestAnimationFrame(frame);return}let alpha=1-Math.pow(.82,dt);camera.az=lerp(camera.az,camera.tarAz,alpha);camera.el=lerp(camera.el,camera.tarEl,alpha);camera.dist=lerp(camera.dist,camera.tarDist,alpha);for(let i=0;i<3;i++)camera.target[i]=lerp(camera.target[i],camera.tarTarget[i],alpha);resize();draw();renderTags();renderSataPortLabels3D();let zl=Math.round(FIT_DIST/camera.dist*100)+' %';if($('zoomLabel').textContent!==zl)$('zoomLabel').textContent=zl;requestAnimationFrame(frame)}
function draw(){if(glState.fallbackCtx){drawFallback();return}const gl=glState.gl,l=glState.loc,basis=cameraBasis(),view=viewMatrix(basis),proj=mPerspective(.74,glState.canvasW/glState.canvasH,.1,160);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(glState.program);gl.uniformMatrix4fv(l.uV,false,view);gl.uniformMatrix4fv(l.uP,false,proj);gl.uniform3fv(l.uEye,new Float32Array(basis.eye));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,glState.texture);gl.uniform1i(l.uTex,0);
 gl.uniform1f(l.uUseTexture,0);useBuffer(glState.drawBuffer);gl.drawArrays(gl.TRIANGLES,0,glState.drawBuffer.count);
 gl.uniform1f(l.uUseTexture,1);useBuffer(glState.boardBuffer);gl.drawArrays(gl.TRIANGLES,0,glState.boardBuffer.count);
 if(selected)outline(selected,[.98,.73,.30,1],view,proj);else if(hovered)outline(hovered,[.45,.84,1,1],view,proj);
 if(selected&&hovered&&selected!==hovered)outline(hovered,[.45,.84,1,.7],view,proj);
}

// Motor de respaldo: proyección 3D por software con fotografía proyectada en triángulos.
// Solo se activa si WebGL está bloqueado o no está disponible.
function fallbackPolygon(ctx,points,color,stroke=null){if(points.some(p=>!p))return;ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.closePath();if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function affineImageTriangle(ctx,img,src,dst,crop){if(dst.some(p=>!p))return;let [s0,s1,s2]=src,[d0,d1,d2]=dst,den=(s0[0]-s2[0])*(s1[1]-s2[1])-(s1[0]-s2[0])*(s0[1]-s2[1]);if(Math.abs(den)<.0001)return;
 const a=((d0.x-d2.x)*(s1[1]-s2[1])-(d1.x-d2.x)*(s0[1]-s2[1]))/den;
 const c=((s0[0]-s2[0])*(d1.x-d2.x)-(s1[0]-s2[0])*(d0.x-d2.x))/den;
 const e=d2.x-a*s2[0]-c*s2[1];
 const b=((d0.y-d2.y)*(s1[1]-s2[1])-(d1.y-d2.y)*(s0[1]-s2[1]))/den;
 const d=((s0[0]-s2[0])*(d1.y-d2.y)-(s1[0]-s2[0])*(d0.y-d2.y))/den;
 const f=d2.y-b*s2[0]-d*s2[1];
 ctx.save();ctx.beginPath();ctx.moveTo(d0.x,d0.y);ctx.lineTo(d1.x,d1.y);ctx.lineTo(d2.x,d2.y);ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,e,f);ctx.drawImage(img,crop[0],crop[1],crop[2],crop[3],crop[0],crop[1],crop[2],crop[3]);ctx.restore();
}
function drawFallback(){const ctx=glState.fallbackCtx,canvas=glState.canvas,r=canvas.getBoundingClientRect(),dpr=canvas.width/Math.max(r.width,1);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);const img=glState.img;if(!img||!img.complete||!img.naturalWidth)return;
 // Sombra debajo de la placa, perspectiva y cantos de la tarjeta.
 const corners=[[0,0],[1,0],[1,1],[0,1]],top=corners.map(([u,v])=>project([toX(u),BASE_Y,toZ(v)])),bottom=corners.map(([u,v])=>project([toX(u),-.14,toZ(v)]));
 ctx.save();ctx.shadowColor='#000c';ctx.shadowBlur=35;ctx.shadowOffsetY=18;fallbackPolygon(ctx,bottom,'#112d46');ctx.restore();
 for(let i=0;i<4;i++){let j=(i+1)%4;fallbackPolygon(ctx,[top[i],top[j],bottom[j],bottom[i]],i%2?'#0b3053':'#0b2849','#18547b')}
 // Proyección con corrección de perspectiva: cada celda aproxima un fragmento de la textura 3D.
 let cols=8,rows=14,srcW=img.naturalWidth,srcH=img.naturalHeight;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let u0=i/cols,u1=(i+1)/cols,v0=j/rows,v1=(j+1)/rows;
   let vertices=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],screens=vertices.map(([u,v])=>project([toX(u),BASE_Y+.012,toZ(v)]));let source=vertices.map(([u,v])=>[u*srcW,v*srcH]);
   let crop=[Math.floor(u0*srcW),Math.floor(v0*srcH),Math.ceil((u1-u0)*srcW)+1,Math.ceil((v1-v0)*srcH)+1];
   affineImageTriangle(ctx,img,[source[0],source[1],source[2]],[screens[0],screens[1],screens[2]],crop);
   affineImageTriangle(ctx,img,[source[0],source[2],source[3]],[screens[0],screens[2],screens[3]],crop);
 }
 // Bordes extruidos sobre la fotografía para visualizar el relieve desde una cámara oblicua.
 const ids=activeBoard==='b760'?['cpu','chipset','ram','pcie16','pcie1','atx','atx12','m2cpu','m2south','sata','battery']:(activeBoard==='msi'?['cpu','chipset','ram','pcie16','pcie3','atx','atx12','m2_1','m2_2','sata','battery']:(activeBoard==='b850'?['cpu','chipset','ram','pcie16','pcie4','atx','atx12','m2a','m2b','sata','battery']:(activeBoard==='asus'?['cpu','chipset','ram','pcie16','pcie1a','atx','atx12','m2_1','m2_2','sata','battery']:(activeBoard==='aorus'?['cpu','chipset','ram','pcie16','pcie2','atx','atx12','m2a','m2b','sata','battery']:['cpu','north','south','ram','pcie16','pci','atx','atx12','ide','sata','battery']))));
 for(let id of ids){const comp=COMPONENTS.find(c=>c.id===id);if(!comp)continue;const b=comp.b,y=Math.min(1.45,comp.a[2]);if(y<=BASE_Y+.15)continue;
  const bottom=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(([u,v])=>project([toX(u),BASE_Y+.04,toZ(v)]));
  const upper=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(([u,v])=>project([toX(u),y,toZ(v)]));
  for(const k of [1,2])fallbackPolygon(ctx,[bottom[k],bottom[(k+1)%4],upper[(k+1)%4],upper[k]],'#07111d33','#b9d7e12c');
 }
 if(selected||hovered){const comp=selected||hovered,b=comp.b,y=comp.a[2]+.18,pts=comp.quizOutline?comp.quizOutline.map(project):[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(([u,v])=>project([toX(u),y,toZ(v)]));fallbackPolygon(ctx,pts,'#d9b04d20',selected?'#ffd27a':'#77d9ff')}
}

function outline(comp,color,view,proj){const gl=glState.gl,l=glState.outlineLoc,b=comp.b;let x1=toX(b[0])-.12,x2=toX(b[1])+.12,z1=toZ(b[2])-.12,z2=toZ(b[3])+.12,y=Math.max(BASE_Y+.55,(comp.a?.[2]||.5)+.14);let pts=[x1,y,z1,x2,y,z1,x2,y,z1,x2,y,z2,x2,y,z2,x1,y,z2,x1,y,z2,x1,y,z1];if(comp.quizOutline){pts=comp.quizOutline.flatMap((p,i)=>[...p,...comp.quizOutline[(i+1)%4]])}gl.useProgram(glState.outlineProg);gl.uniformMatrix4fv(l.uV,false,view);gl.uniformMatrix4fv(l.uP,false,proj);gl.uniform4fv(l.uColor,new Float32Array(color));gl.bindBuffer(gl.ARRAY_BUFFER,glState.outlineBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(l.aP);gl.vertexAttribPointer(l.aP,3,gl.FLOAT,false,0,0);gl.lineWidth(2);gl.drawArrays(gl.LINES,0,8);gl.useProgram(glState.program)}
function project(p){let c=cameraBasis(),v=p.map((x,i)=>x-c.eye[i]),depth=dot(v,c.forward);if(depth<.1)return null;let f=Math.tan(.74/2),nx=dot(v,c.right)/(depth*f*(glState.canvasW/glState.canvasH)),ny=dot(v,c.up)/(depth*f);return{x:(nx+1)*glState.canvasW/2,y:(1-ny)*glState.canvasH/2,depth}}
const tagMap=new Map();function createTags(){const tags=$('tags');tags.innerHTML='';tagMap.clear();for(let comp of COMPONENTS){if(!comp.key)continue;let t=document.createElement('button');t.className='tag';t.type='button';t.textContent=comp.name;t.title='Inspeccionar '+comp.name;t.addEventListener('click',()=>choose(comp.id));tags.appendChild(t);tagMap.set(comp.id,t)}}
function renderTags(){for(let [id,t]of tagMap){let comp=COMPONENTS.find(c=>c.id===id),p=project([toX(comp.a[0]),comp.a[2]+.28,toZ(comp.a[1])]);let visible=showLabels&&p&&p.x>45&&p.x<glState.canvasW-45&&p.y>95&&p.y<glState.canvasH-82&&camera.dist>17;t.hidden=!visible;if(visible){t.style.left=p.x+'px';t.style.top=(p.y-12)+'px';t.classList.toggle('active',selected?.id===id)}}}
function rayFromClient(x,y){let c=cameraBasis(),rect=glState.canvas.getBoundingClientRect(),nx=(x-rect.left)/rect.width*2-1,ny=1-(y-rect.top)/rect.height*2,f=Math.tan(.74/2),a=nx*f*rect.width/rect.height,b=ny*f;return{o:c.eye,d:norm(c.forward.map((v,i)=>v+c.right[i]*a+c.up[i]*b))}}
function intersect(ray,bounds){const b=bounds.b;let lim=[[toX(b[0]),toX(b[1])],[BASE_Y,Math.max(bounds.a[2]+.55,1.0)],[toZ(b[2]),toZ(b[3])]],t0=-Infinity,t1=Infinity;for(let i=0;i<3;i++){if(Math.abs(ray.d[i])<1e-8){if(ray.o[i]<lim[i][0]||ray.o[i]>lim[i][1])return null;continue}let a=(lim[i][0]-ray.o[i])/ray.d[i],b=(lim[i][1]-ray.o[i])/ray.d[i];t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b))}return t1>=Math.max(t0,0)?Math.max(t0,0):null}
function pick(e){let ray=rayFromClient(e.clientX,e.clientY),hit=null,dist=Infinity;for(let comp of COMPONENTS){let t=intersect(ray,comp);if(t!==null&&t<dist){hit=comp;dist=t}}return hit}
function renderFilters(){const parent=$('filters');parent.innerHTML='';for(let k of ['Todas',...Object.keys(GROUPS)]){let b=document.createElement('button');b.className='filter'+(k===activeFilter?' active':'');b.textContent=k;b.onclick=()=>{activeFilter=k;renderFilters();renderLibrary()};parent.appendChild(b)}}
function renderLibrary(){const list=$('componentList');list.innerHTML='';let visible=COMPONENTS.filter(c=>(activeFilter==='Todas'||c.group===activeFilter)&&(`${c.name} ${c.short} ${c.group}`).toLocaleLowerCase('es').includes(searchText));$('componentCount').textContent=visible.length;let prev=null;for(let c of visible){if(prev!==c.group){let g=document.createElement('div');g.className='group-label';g.textContent=c.group;list.appendChild(g);prev=c.group}let item=document.createElement('button');item.className='component-row'+(selected?.id===c.id?' active':'');item.type='button';item.style.setProperty('--accent',GROUPS[c.group].color);item.innerHTML=`<span class="component-index">${String(COMPONENTS.indexOf(c)+1).padStart(2,'0')}</span><span class="component-icon">${GROUPS[c.group].code.slice(0,2)}</span><span class="component-copy"><div class="component-name"></div><div class="component-caption"></div></span><span class="component-arrow">›</span>`;item.querySelector('.component-name').textContent=c.name;item.querySelector('.component-caption').textContent=c.short;item.onclick=()=>choose(c.id);list.appendChild(item)}if(!visible.length){const p=document.createElement('div');p.className='no-results';p.textContent='No se han encontrado componentes.';list.appendChild(p)}}
function cropComponent(c){if(!glState.img)return;const im=glState.img,padX=.055,padY=.038,rect=c.b;let x0=clamp(rect[0]-padX,0,1),y0=clamp(rect[2]-padY,0,1),x1=clamp(rect[1]+padX,0,1),y1=clamp(rect[3]+padY,0,1),sx=x0*im.naturalWidth,sy=y0*im.naturalHeight,sw=Math.max(1,(x1-x0)*im.naturalWidth),sh=Math.max(1,(y1-y0)*im.naturalHeight);const canvas=document.createElement('canvas');canvas.width=380;canvas.height=220;let ctx=canvas.getContext('2d'),ratio=Math.max(canvas.width/sw,canvas.height/sh),width=sw*ratio,height=sh*ratio;ctx.fillStyle='#19354b';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,sx,sy,sw,sh,(canvas.width-width)/2,(canvas.height-height)/2,width,height);const div=$('detailArt');div.style.backgroundImage=`linear-gradient(to bottom,transparent 60%,#091c2a9c),url("${canvas.toDataURL('image/jpeg',.85)}")`;div.style.backgroundSize='cover';div.style.backgroundPosition='center';div.querySelector('svg').style.display='none';}
function resetArt(){const d=$('detailArt');d.style.backgroundImage='';d.style.backgroundSize='';d.querySelector('svg').style.display='';}
function choose(id,focus=true){selected=COMPONENTS.find(c=>c.id===id)||null;renderLibrary();renderDetail();if(selected&&focus)focusOn(selected)}
function stepSelected(delta){let idx=selected?COMPONENTS.indexOf(selected):-1;choose(COMPONENTS[(idx+delta+COMPONENTS.length)%COMPONENTS.length].id)}
function renderDetail(){const c=selected;if(!c){$('detailType').textContent=['b850','asus','aorus'].includes(activeBoard)?'PLACA BASE MICRO ATX':'PLACA BASE ATX';$('detailTitle').textContent='Explora sus componentes';$('detailDescription').textContent='Selecciona cualquier elemento del modelo o utiliza el explorador de la izquierda para ver su identificación y características técnicas.';$('detailSpecs').innerHTML='';$('detailManual').hidden=true;$('focusBtn').disabled=true;$('slideNumber').textContent='/ 00';resetArt();return}
 $('detailType').textContent=c.cat;$('detailTitle').textContent=c.name;$('detailDescription').textContent=c.desc;$('slideNumber').textContent=String(COMPONENTS.indexOf(c)+1).padStart(2,'0')+' / '+COMPONENTS.length;$('detailManual').hidden=false;$('manualText').textContent=`Manual técnico · pág. ${c.manual}`;$('focusBtn').disabled=false;const s=$('detailSpecs');s.innerHTML='';for(const [k,v] of c.spec){const row=document.createElement('div');row.className='spec-row';const key=document.createElement('div');key.className='spec-label';key.textContent=k;const value=document.createElement('div');value.className='spec-value';value.textContent=v;row.append(key,value);s.appendChild(row)}if(c.note){const row=document.createElement('p');row.className='spec-label';row.style.flex='none';row.textContent=c.note;s.appendChild(row)}cropComponent(c)}
function focusOn(c){camera.tarTarget=[toX(c.a[0]),c.a[2]*.4,toZ(c.a[1])];let maxDim=Math.max((c.b[1]-c.b[0])*BOARD_W,(c.b[3]-c.b[2])*BOARD_D);camera.tarDist=clamp(maxDim*2.6,11,28);camera.tarEl=clamp(camera.tarEl,.42,1.3)}
function home(){camera.tarTarget=[0,0,0];camera.tarAz=.52;camera.tarEl=1.04;camera.tarDist=FIT_DIST;selected=null;hovered=null;renderLibrary();renderDetail();setActiveView('isometricBtn');$('viewLabel').textContent='PERSPECTIVA'}
function setActiveView(id){for(let b of ['isometricBtn','topBtn','sideBtn'])$(b).classList.toggle('active',b===id)}
function setView(which){if(which==='top'){camera.tarAz=0;camera.tarEl=1.568;camera.tarDist=43;camera.tarTarget=[0,0,0];$('viewLabel').textContent='VISTA SUPERIOR';setActiveView('topBtn')}if(which==='side'){camera.tarAz=1.15;camera.tarEl=.13;camera.tarDist=43;camera.tarTarget=[0,0,0];$('viewLabel').textContent='VISTA LATERAL';setActiveView('sideBtn')}if(which==='iso'){camera.tarAz=.52;camera.tarEl=1.04;camera.tarDist=FIT_DIST;camera.tarTarget=[0,0,0];$('viewLabel').textContent='PERSPECTIVA';setActiveView('isometricBtn')}}
function attachEvents(){const canvas=$('canvas3d'),stage=$('stage');canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointerDown={x:e.clientX,y:e.clientY,az:camera.tarAz,el:camera.tarEl,time:Date.now(),moved:false}});canvas.addEventListener('pointermove',e=>{if(pointerDown){let dx=e.clientX-pointerDown.x,dy=e.clientY-pointerDown.y;if(Math.hypot(dx,dy)>5)pointerDown.moved=true;camera.tarAz=pointerDown.az-dx*.007;camera.tarEl=clamp(pointerDown.el+dy*.006,.06,1.57);return}hovered=pick(e);const tip=$('hoverTip');if(hovered){tip.hidden=false;tip.textContent=hovered.name;const r=stage.getBoundingClientRect();tip.style.left=clamp(e.clientX-r.left+13,5,r.width-170)+'px';tip.style.top=clamp(e.clientY-r.top-33,5,r.height-45)+'px';canvas.style.cursor='pointer'}else{tip.hidden=true;canvas.style.cursor='grab'}});canvas.addEventListener('pointerup',e=>{if(pointerDown&&!pointerDown.moved){let c=pick(e);if(c)choose(c.id);else choose(null,false)}pointerDown=null});canvas.addEventListener('pointercancel',()=>{pointerDown=null});canvas.addEventListener('pointerleave',()=>{$('hoverTip').hidden=true;hovered=null});
 canvas.addEventListener('wheel',e=>{e.preventDefault();camera.tarDist=clamp(camera.tarDist*Math.exp(e.deltaY*.0009),7,86);$('zoomLabel').textContent=Math.round(FIT_DIST/camera.tarDist*100)+' %'},{passive:false});canvas.addEventListener('dblclick',e=>{let c=pick(e);if(c)choose(c.id);else home()});
 let touches=new Map(),oldPinch=null;canvas.addEventListener('touchstart',e=>{for(let t of e.changedTouches)touches.set(t.identifier,[t.clientX,t.clientY]);if(touches.size===2){let a=[...touches.values()];oldPinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}},{passive:true});canvas.addEventListener('touchmove',e=>{for(let t of e.changedTouches)touches.set(t.identifier,[t.clientX,t.clientY]);if(touches.size===2){let a=[...touches.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(oldPinch)camera.tarDist=clamp(camera.tarDist*oldPinch/d,7,86);oldPinch=d}},{passive:true});canvas.addEventListener('touchend',e=>{for(let t of e.changedTouches)touches.delete(t.identifier);oldPinch=null});
 $('prevBtn').onclick=()=>stepSelected(-1);$('nextBtn').onclick=()=>stepSelected(1);$('search').oninput=e=>{searchText=e.target.value.toLocaleLowerCase('es').trim();renderLibrary()};$('resetBtn').onclick=home;$('showAllBtn').onclick=home;$('isometricBtn').onclick=()=>setView('iso');$('topBtn').onclick=()=>setView('top');$('sideBtn').onclick=()=>setView('side');$('zoomIn').onclick=()=>{camera.tarDist=clamp(camera.tarDist*.8,7,86)};$('zoomOut').onclick=()=>{camera.tarDist=clamp(camera.tarDist*1.25,7,86)};$('focusBtn').onclick=()=>{if(selected)focusOn(selected)};$('labelsToggle').onclick=e=>{showLabels=!showLabels;e.currentTarget.classList.toggle('active',showLabels);e.currentTarget.setAttribute('aria-pressed',showLabels?'true':'false')};$('helpBtn').onclick=()=>$('helpDialog').showModal();
 window.addEventListener('keydown',e=>{if(e.target?.tagName==='INPUT')return;let k=e.key.toLowerCase();if(k==='r')home();if(k==='1')setView('iso');if(k==='2')setView('top');if(k==='3')setView('side');if(k==='escape'&& !$('helpDialog').open)choose(null,false);if(k==='arrowright')stepSelected(1);if(k==='arrowleft')stepSelected(-1);if(k==='+')camera.tarDist=clamp(camera.tarDist*.80,7,86);if(k==='-')camera.tarDist=clamp(camera.tarDist*1.25,7,86)});}
function main(){sataPortLabels3D();renderFilters();renderLibrary();createTags();attachEvents();try{initGL()}catch(err){$('loading').hidden=true;$('webglError').hidden=false;$('webglError').textContent='Error al preparar WebGL: '+err.message;console.error(err)}}
main();
