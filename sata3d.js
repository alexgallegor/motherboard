'use strict';
function resetSata3D(){window.sata3DStatus={board:activeBoard,ports:0,keys:0,pinContacts:0,up:0,side:0,bottom:0};}
function sataDataPort3D(u,v,du,dv,col,orientation='side'){
  // Geometría didáctica del SATA de datos. Cada sólido tiene límites
  // propios; las paredes y la guía asimétrica L se unen por sus bordes.
  // Se conservan las siete laminillas y la orientación de cada perfil.
  const body=col,edge=col.map(c=>Math.min(.83,c*.80+.17));
  const plastic=[.29,.34,.41],shade=[.027,.035,.050],metal=[.84,.70,.42],shine=[.94,.83,.57];
  const status=window.sata3DStatus;
  if(status){status.ports++;status.keys++;status.pinContacts+=7;status[orientation]++;}
  if(orientation==='up'){
    // Boca hacia +Y: fondo, dos paredes laterales y dos testeros.
    const B=(x0,x1,z0,z1,y0,y1,color)=>box(u+(x0+x1)/2*du,v+(z0+z1)/2*dv,(x1-x0)*du,(z1-z0)*dv,y1-y0,color,BASE_Y+y0);
    B(-.50,.50,-.50,.50,0,.21,body);
    B(-.50,-.42,-.50,.50,.21,.55,body);
    B(.42,.50,-.50,.50,.21,.55,body);
    B(-.42,.42,-.50,-.39,.21,.55,body);
    B(-.42,.42,.39,.50,.21,.55,body);
    B(-.417,.417,-.387,.387,.21,.222,shade);
    // Dos tramos de la L con una sola junta, no dos prismas penetrados.
    B(-.326,.353,.012,.157,.222,.45,plastic);
    B(-.326,-.224,-.210,.012,.222,.45,plastic);
    B(-.50,-.42,-.45,.45,.55,.585,edge);
    B(.42,.50,-.45,.45,.55,.585,edge);
    for(let i=0;i<7;i++){
      const x=(i-3)*.083;
      B(x-.021,x+.021,.050,.102,.45,.473,i===0||i===6?shine:metal);
    }
    return;
  }
  // Boca acodada hacia +X (borde derecho) o +Z (borde inferior).
  // t = eje de inserción; q = anchura transversal del conector.
  const bottom=orientation==='bottom';
  const B=(t0,t1,q0,q1,y0,y1,color)=>{
    const t=(t0+t1)/2,q=(q0+q1)/2;
    if(bottom)box(u+q*du,v+t*dv,(q1-q0)*du,(t1-t0)*dv,y1-y0,color,BASE_Y+y0);
    else box(u+t*du,v+q*dv,(t1-t0)*du,(q1-q0)*dv,y1-y0,color,BASE_Y+y0);
  };
  B(-.50,-.082,-.50,.50,0,.63,body); // fondo
  B(-.082,.59,-.49,.49,0,.12,body); // suelo
  B(-.082,.59,-.49,-.41,.12,.54,body);
  B(-.082,.59,.41,.49,.12,.54,body);
  B(-.082,.59,-.49,.49,.54,.63,body); // techo; la boca queda abierta
  B(-.082,-.065,-.405,.405,.12,.54,shade);
  B(-.065,.51,-.318,.362,.342,.413,plastic); // tramo largo
  B(-.065,.51,-.318,-.213,.252,.342,plastic); // tramo corto de la L
  B(-.05,.55,-.49,-.45,.63,.662,edge);
  B(-.05,.55,.45,.49,.63,.662,edge);
  // Pequeños resaltes en el interior de las paredes, sin cerrar la boca.
  B(.47,.59,-.410,-.365,.43,.54,body);
  B(.47,.59,.365,.410,.43,.54,body);
  const t=.511;
  for(let i=0;i<7;i++){
    const q=(i-3)*.081,half=.029;
    const y0=BASE_Y+.345,y1=BASE_Y+.403,color=i===0||i===6?shine:metal;
    if(bottom){
      const x0=toX(u+(q-half)*du),x1=toX(u+(q+half)*du),z=toZ(v+t*dv);
      mesh.face([x0,y0,z],[x0,y1,z],[x1,y1,z],[x1,y0,z],[0,0,1],color);
    }else{
      const x=toX(u+t*du),z0=toZ(v+(q-half)*dv),z1=toZ(v+(q+half)*dv);
      mesh.face([x,y0,z0],[x,y1,z0],[x,y1,z1],[x,y0,z1],[1,0,0],color);
    }
  }
}
