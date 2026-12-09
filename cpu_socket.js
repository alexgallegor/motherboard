'use strict';
function cpuSocket(type,u,v,w,d){
  const pga=type==='am3'||type==='am4';
  const base=pga?(type==='am3'?[.40,.43,.42]:[.61,.64,.62]):[.10,.14,.18];
  const grey=[.56,.60,.65],silver=[.75,.79,.81],white=[.86,.87,.86],dark=[.058,.067,.078],gold=[.62,.52,.33];
  const mark=(x,z,ww,dd,y,color)=>{
    mesh.face([toX(x-ww/2),y,toZ(z-dd/2)],[toX(x-ww/2),y,toZ(z+dd/2)],
      [toX(x+ww/2),y,toZ(z+dd/2)],[toX(x+ww/2),y,toZ(z-dd/2)],[0,1,0],color);
  };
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
    const x=u+w*.49;
    box(x,v,w*.037,d*.76,.12,grey,BASE_Y+.24);
    box(x+w*.052,v+d*.05,w*.022,d*.77,.055,white,BASE_Y+.32);
    box(x+w*.05,v+d*.41,w*.10,d*.034,.10,silver,BASE_Y+.32);
    for(const s of [-1,1]){
      const zz=v+s*d*.55;
      box(u,zz,w*1.10,d*.09,.33,dark,BASE_Y+.09);
      box(u,zz,w*.45,d*.024,.16,grey,BASE_Y+.41);
      for(const t of [-1,1]){
        const xx=u+t*w*.48;
        cyl(xx,zz,.11,.07,silver,BASE_Y+.35);
        cyl(xx,zz,.045,.02,dark,BASE_Y+.422);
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
      box(u,v+s*d*.43,w*.90,d*.10,.13,silver,BASE_Y+.31);
      box(u+s*w*.435,v,w*.025,d*.91,.027,white,BASE_Y+.445);
      for(const t of [-1,1])cyl(u+s*w*.445,v+t*d*.445,.09,.04,grey,BASE_Y+.42);
    }
    box(u-w*.545,v,w*.043,d*.70,.15,grey,BASE_Y+.32);
    for(const t of [-.30,.30])cyl(u-w*.55,v+t*d,.09,.13,silver,BASE_Y+.34);
    box(u+w*.55,v+d*.05,w*.037,d*.78,.07,silver,BASE_Y+.37);
    box(u+w*.62,v+d*.43,w*.12,d*.046,.09,white,BASE_Y+.39);
    if(type==='am5'){
      for(const a of [-1,1])for(const b of [-1,1])
        box(u+a*w*.33,v+b*d*.34,w*.077,d*.085,.056,white,BASE_Y+.442);
    }else box(u,v-d*.49,w*.69,d*.032,.10,white,BASE_Y+.40);
  }
}
