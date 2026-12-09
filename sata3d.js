'use strict';
function resetSata3D(){window.sata3DStatus={board:activeBoard,ports:0,keys:0,pinContacts:0,up:0,side:0,bottom:0};}
function sataDataPort3D(u,v,du,dv,col,orientation='side'){
  // Conector SATA de DATOS de 7 contactos. La lengüeta interior forma
  // una L asimétrica para impedir conectar el cable invertido.
  const body=col;
  const edge=col.map(c=>Math.min(.83,c*.80+.17));
  const plastic=[.29,.34,.41],shade=[.027,.035,.050],metal=[.84,.70,.42],shine=[.94,.83,.57];
  const status=window.sata3DStatus;
  if(status){status.ports++;status.keys++;status.pinContacts+=7;status[orientation]++;}
  if(orientation==='up'){
    // GA-780T-D3L: seis bocas verticales en matriz 2×3.
    box(u,v,du,dv,.19,body,BASE_Y+.02);
    box(u,v,du*.81,dv*.74,.024,shade,BASE_Y+.207);
    for(const s of [-1,1]){
      box(u+s*du*.467,v,du*.105,dv,.44,body,BASE_Y+.11);
      box(u,v+s*dv*.452,du*.93,dv*.11,.44,body,BASE_Y+.11);
      box(u+s*du*.466,v,du*.027,dv*.88,.035,edge,BASE_Y+.55);
    }
    // Lengüeta L: barra larga y extremo corto, ambos elevados sobre el fondo.
    box(u+du*.018,v+dv*.085,du*.68,dv*.145,.085,plastic,BASE_Y+.34);
    box(u-du*.275,v-dv*.034,du*.102,dv*.35,.085,plastic,BASE_Y+.34);
    box(u+du*.018,v+dv*.165,du*.66,dv*.023,.028,edge,BASE_Y+.421);
    for(let i=0;i<7;i++){
      const x=u+(i-3)*du*.083;
      box(x,v+dv*.078,du*.042,dv*.052,.023,i===0||i===6?shine:metal,BASE_Y+.430);
    }
  }else if(orientation==='bottom'){
    // ASUS PRIME B550M-A/CSM: cuatro conectores sobre el borde inferior.
    // La apertura está orientada hacia +Z, no hacia el borde derecho (+X).
    box(u,v-dv*.29,du,dv*.43,.59,body,BASE_Y+.04);
    box(u,v+dv*.13,du*.95,dv*.81,.075,shade,BASE_Y+.25);
    for(const s of [-1,1]){
      box(u+s*du*.463,v+dv*.14,du*.083,dv*.90,.61,body,BASE_Y+.035);
      box(u+s*du*.458,v+dv*.17,du*.029,dv*.83,.032,edge,BASE_Y+.615);
    }
    box(u,v+dv*.14,du*.98,dv*.90,.095,body,BASE_Y+.035);
    box(u,v+dv*.14,du*.98,dv*.90,.095,body,BASE_Y+.553);
    const tipV=v+dv*.25;
    box(u+du*.022,tipV,du*.68,dv*.58,.071,plastic,BASE_Y+.342);
    box(u-du*.269,tipV,du*.105,dv*.58,.19,plastic,BASE_Y+.257);
    box(u+du*.024,tipV,du*.655,dv*.55,.025,edge,BASE_Y+.414);
    const frontZ=toZ(v+dv*.547);
    for(let i=0;i<7;i++){
      const xx=u+(i-3)*du*.081,half=du*.029;
      const xl=toX(xx-half),xr=toX(xx+half);
      const y0=BASE_Y+.319,y1=BASE_Y+.369;
      mesh.face([xl,y0,frontZ],[xl,y1,frontZ],[xr,y1,frontZ],[xr,y0,frontZ],[0,0,1],
        i===0||i===6?shine:metal);
    }
    for(const s of [-1,1])
      box(u+s*du*.449,v+dv*.538,du*.085,dv*.14,.15,body,BASE_Y+.45);
  }else{
    // B760, MSI, B850 y AORUS: bocas orientadas hacia el borde derecho.
    // Carcasa de cuatro paredes. La apertura frontal queda vacía y muestra
    // el fondo oscuro, sin una tapa opaca que esconda la guía en L.
    box(u-du*.29,v,du*.43,dv,.59,body,BASE_Y+.04);
    box(u+du*.13,v,du*.81,dv*.95,.075,shade,BASE_Y+.25);
    for(const s of [-1,1]){
      box(u+du*.14,v+s*dv*.463,du*.90,dv*.083,.61,body,BASE_Y+.035);
      box(u+du*.17,v+s*dv*.458,du*.83,dv*.029,.032,edge,BASE_Y+.615);
    }
    box(u+du*.14,v,du*.90,dv*.98,.095,body,BASE_Y+.035);
    box(u+du*.14,v,du*.91,dv*.98,.095,body,BASE_Y+.553);
    // Lengüeta flotante, visible de frente y oblicuamente.
    const tipU=u+du*.25;
    box(tipU,v+dv*.022,du*.58,dv*.68,.071,plastic,BASE_Y+.342);
    box(tipU,v-dv*.269,du*.58,dv*.105,.19,plastic,BASE_Y+.257);
    box(tipU,v+dv*.024,du*.55,dv*.655,.025,edge,BASE_Y+.414);
    // Siete laminillas doradas sobre la cara externa de la lengüeta.
    const frontX=toX(u+du*.547);
    for(let i=0;i<7;i++){
      const zz=v+(i-3)*dv*.081;
      const half=dv*.029;
      const zl=toZ(zz-half),zr=toZ(zz+half);
      const y0=BASE_Y+.319,y1=BASE_Y+.369;
      mesh.face([frontX,y0,zl],[frontX,y1,zl],[frontX,y1,zr],[frontX,y0,zr],[1,0,0],
        i===0||i===6?shine:metal);
    }
    // En los bordes exteriores se aprecia el resalte de retención del cable.
    for(const s of [-1,1]){
      box(u+du*.538,v+s*dv*.449,du*.14,dv*.085,.15,body,BASE_Y+.45);
    }
  }
}
