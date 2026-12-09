'use strict';
function cpuSocket(type,u,v,w,d){
  const pga=type==='am3'||type==='am4';
  const base=pga?(type==='am3'?[.40,.43,.42]:[.61,.64,.62]):[.10,.14,.18];
  const grey=[.56,.60,.65],silver=[.75,.79,.81],white=[.86,.87,.86],dark=[.058,.067,.078],gold=[.62,.52,.33];
  const mark=(x,z,ww,dd,y,color)=>{
    mesh.face([toX(x-ww/2),y,toZ(z-dd/2)],[toX(x-ww/2),y,toZ(z+dd/2)],
      [toX(x+ww/2),y,toZ(z+dd/2)],[toX(x+ww/2),y,toZ(z-dd/2)],[0,1,0],color);
  };

  if(type==='am3'&&activeBoard==='ga780'){
    // AM3+: carcasa central y marco de retención separado. El brazo ZIF
    // discurre por el borde inferior del socket de esta placa.
    const plastic=[.105,.12,.135],rail=[.145,.16,.17],top=[.245,.26,.27];
    box(u,v,w,d,.18,plastic);
    box(u,v,w*.96,d*.94,.11,rail,BASE_Y+.18);
    box(u-w*.045,v,w*.77,d*.88,.045,top,BASE_Y+.29);
    const n=35;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if((i<2||i>n-3)&&(j<2||j>n-3))continue;
      if(Math.abs(i-(n-1)/2)<4&&Math.abs(j-(n-1)/2)<4)continue;
      const x=u-w*.045+(i/(n-1)-.5)*w*.70,z=v+(j/(n-1)-.5)*d*.80;
      mark(x,z,w*.70/n*.47,d*.80/n*.47,BASE_Y+.337,dark);
    }
    box(u+w*.43,v,w*.105,d*.93,.05,rail,BASE_Y+.29);
    box(u-w*.045,v+d*.484,w*.96,d*.028,.045,silver,BASE_Y+.29);
    box(u+w*.43,v+d*.45,w*.028,d*.07,.047,silver,BASE_Y+.34);
    // Soporte del disipador: cuatro patas y dos brazos unidos por laterales.
    // La zona central de PCB permanece visible alrededor del zócalo.
    for(const s of [-1,1]){
      const zz=v+s*.163;
      box(u-.018,zz,.365,.036,.34,plastic);
      box(u-.018,zz,.240,.019,.20,rail,BASE_Y+.34);
      box(u-.018,zz+s*.012,.070,.031,.13,plastic,BASE_Y+.54);
      for(const t of [-1,1]){
        const xx=u-.018+t*.148;
        cyl(xx,zz,.30,.08,plastic,BASE_Y+.34);
        cyl(xx,zz,.18,.055,silver,BASE_Y+.42);
        box(xx,zz,.008,.003,.008,dark,BASE_Y+.475);
      }
    }
    for(const s of [-1,1]){
      const xx=u-.018+s*.222;
      box(xx,v,.028,.233,.22,plastic);
      for(const t of [-1,1]){
        box(xx-s*.017,v+t*.1265,.060,.020,.22,plastic);
        box(xx-s*.049,v+t*.14075,.072,.0085,.22,plastic);
      }
    }
    return;
  }
  box(u,v,w,d,.19,dark);
  if(pga){
    // AMD ZIF/PGA: orificios en el zócalo; los pines están en la CPU.
    box(u,v,w*.84,d*.84,.069,base,BASE_Y+.20);
    box(u,v,w*.79,d*.77,.019,[.27,.30,.31],BASE_Y+.27);
    const n=type==='am3'?27:25;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      if((i<3||i>n-4)&&(j<3||j>n-4))continue;
      mark(u+(i/(n-1)-.5)*w*.73,v+(j/(n-1)-.5)*d*.72,w*.73/n*.38,d*.72/n*.38,BASE_Y+.293,dark);
    }
    const x=u+w*.478;
    box(x,v,w*.037,d*.76,.17,grey,BASE_Y+.19);
    box(x+w*.026,v+d*.05,w*.035,d*.77,.055,white,BASE_Y+.36);
    box(x+w*.025,v+d*.41,w*.10,d*.034,.06,silver,BASE_Y+.415);
    for(const s of [-1,1]){
      const zz=v+s*d*.55;
      box(u,zz,w*1.10,d*.09,.42,dark,BASE_Y);
      box(u,zz,w*.45,d*.024,.16,grey,BASE_Y+.41);
      for(const t of [-1,1]){
        const xx=u+t*w*.48;
        cyl(xx,zz,.11,.07,silver,BASE_Y+.42);
        cyl(xx,zz,.045,.02,dark,BASE_Y+.49);
      }
    }
    mark(u-w*.37,v-d*.35,w*.06,d*.06,BASE_Y+.301,[.84,.68,.38]);
  }else{
    // LGA1700 / AM5: contactos internos, marco metálico, bisagra y palanca.
    box(u,v,w*.93,d*.92,.065,grey,BASE_Y+.19);
    box(u,v,w*.79,d*.80,.045,dark,BASE_Y+.255);
    const nx=type==='am5'?29:30,nz=type==='am5'?27:29;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      mark(u+(i/(nx-1)-.5)*w*.72,v+(j/(nz-1)-.5)*d*.72,
        w*.72/nx*.27,d*.72/nz*.24,BASE_Y+.314,(i+j)%9?gold:[.82,.70,.44]);
    }
    for(const s of [-1,1]){
      box(u+s*w*.425,v,w*.10,d*.97,.13,silver,BASE_Y+.31);
      box(u,v+s*d*.43,w*.75,d*.10,.13,silver,BASE_Y+.31);
      box(u+s*w*.435,v,w*.025,d*.91,.027,white,BASE_Y+.445);
      for(const t of [-1,1])cyl(u+s*w*.445,v+t*d*.445,.09,.04,grey,BASE_Y+.42);
    }
    box(u-w*.49,v,w*.035,d*.70,.18,grey,BASE_Y+.29);
    for(const t of [-.30,.30])cyl(u-w*.50,v+t*d,.09,.045,silver,BASE_Y+.47);
    box(u+w*.4935,v+d*.05,w*.037,d*.78,.07,silver,BASE_Y+.37);
    box(u+w*.54,v+d*.43,w*.12,d*.046,.04,white,BASE_Y+.44);
    if(type==='am5'){
      for(const a of [-1,1])for(const b of [-1,1])
        box(u+a*w*.33,v+b*d*.34,w*.077,d*.085,.056,white,BASE_Y+.442);
    }else box(u,v-d*.49,w*.69,d*.032,.06,white,BASE_Y+.44);
  }
}

// Variante ASUS PRIME B550M-A/CSM: carcasa negra, abertura central y doble soporte.
function cpuSocketAsusAM4(u,v,w,d){
  const base=[.075,.083,.093],frame=[.118,.128,.145],top=[.205,.220,.239];
  const rim=[.32,.34,.36],holes=[.041,.049,.058],steel=[.59,.63,.66];
  const screw=[.74,.76,.76],spring=[.83,.85,.82],gold=[.64,.52,.33];
  const face=(x,z,ww,dd,y,color)=>{
    mesh.face([toX(x-ww/2),y,toZ(z-dd/2)],[toX(x-ww/2),y,toZ(z+dd/2)],
      [toX(x+ww/2),y,toZ(z+dd/2)],[toX(x+ww/2),y,toZ(z-dd/2)],[0,1,0],color);
  };
  // Carcasa negra baja: no utilizar el bloque beige/gris del AM4 genérico.
  box(u,v,w*.92,d*.93,.22,base,BASE_Y);
  box(u,v,w*.87,d*.87,.055,frame,BASE_Y+.20);
  box(u,v,w*.785,d*.79,.058,top,BASE_Y+.245);
  for(const s of [-1,1]){
    box(u+s*w*.426,v,w*.045,d*.82,.095,frame,BASE_Y+.242);
    box(u,v+s*d*.423,w*.807,d*.043,.063,rim,BASE_Y+.28);
  }
  // Cuadrícula de orificios PGA visibles sobre la cubierta oscura.
  // El patrón es visual, NO representa la localización eléctrica de los 1331 pines.
  const n=33;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=(i/(n-1)-.5)*.735,z=(j/(n-1)-.5)*.740;
    // Ventana central, característica del socket de la placa real.
    if(Math.abs(x)<.100&&Math.abs(z)<.123)continue;
    if((i<=1||i>=n-2)&&(j<=1||j>=n-2))continue;
    face(u+x*w,v+z*d,w*.735/n*.47,d*.740/n*.48,BASE_Y+.306,
      (i+j)%8===0?[.072,.083,.096]:holes);
  }
  // Abertura central rectangular, fondo rebajado y pequeño conjunto metálico.
  box(u,v,w*.208,d*.245,.012,rim,BASE_Y+.305);
  box(u,v,w*.185,d*.223,.009,holes,BASE_Y+.318);
  box(u,v,w*.124,d*.142,.008,[.23,.20,.14],BASE_Y+.326);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    face(u+(i-2)*w*.022,v+(j-2)*d*.023,w*.012,d*.011,BASE_Y+.335,
      (i+j)%2?gold:[.82,.70,.46]);
  }
  // Guía y palanca ZIF: metal delgado sobre el lateral derecho de la cubierta.
  const right=u+w*.43;
  box(right,v,w*.031,d*.74,.035,[.31,.34,.38],BASE_Y+.337);
  box(right+w*.021,v+d*.05,w*.022,d*.77,.045,steel,BASE_Y+.372);
  box(right+w*.021,v-d*.33,w*.075,d*.045,.050,steel,BASE_Y+.417);
  box(right+w*.025,v+d*.411,w*.105,d*.030,.050,spring,BASE_Y+.417);
  cyl(right+w*.021,v-d*.33,.105,.030,steel,BASE_Y+.467);
  // Dos sujeciones negras del disipador, independientes del marco ZIF.
  // Bridas horizontales y tornillos metálicos en sus cuatro extremos.
  for(const side of [-1,1]){
    const zz=v+side*d*.557;
    box(u,zz,w*1.04,d*.096,.295,base,BASE_Y);
    box(u,zz,w*.99,d*.039,.043,frame,BASE_Y+.284);
    box(u,zz-side*d*.026,w*.54,d*.025,.065,frame,BASE_Y+.327);
    box(u,zz-side*d*.048,w*.20,d*.045,.060,base,BASE_Y+.392);
    for(const t of [-1,1]){
      const xx=u+t*w*.468;
      cyl(xx,zz,.128,.040,screw,BASE_Y+.327);
      cyl(xx,zz,.067,.018,holes,BASE_Y+.367);
      box(xx,zz,.006,.025,.006,steel,BASE_Y+.385);
    }
  }
  // Marca de esquina de orientación sobre el plástico, sin ocultar orificios.
  const x=u-w*.368,z=v-d*.365,y=BASE_Y+.316;
  mesh.tri([toX(x),y,toZ(z)],[toX(x+w*.055),y,toZ(z)],
    [toX(x),y,toZ(z+d*.054)],[0,1,0],[.76,.66,.42]);
}
