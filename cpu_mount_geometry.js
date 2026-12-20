'use strict';
// Geometría didáctica PGA de montaje, separada del controlador y de la placa principal.
function makePga(am4=false,black=false){
  const color={plastic:[.085,.10,.12],rim:[.21,.23,.25],dark:[.047,.052,.06],steel:[.77,.82,.86],gold:[.93,.69,.27],substrate:[.12,.34,.23],lid:[.65,.71,.74]};
  if(am4&&!black){color.rim=[.70,.71,.67];color.plastic=[.37,.39,.39]}
  const b=(m,x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,c);
  // Orificios y pines comparten exactamente la misma plantilla geométrica.
  const grid=am4?33:31,mid=(grid-1)/2,pitch=am4?.118:.126,hole=.073,extent=grid*pitch/2;
  const contacts=[];
  for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
    // Hueco central y esquinas polarizadas; patrón intencionalmente esquemático.
    if((am4?Math.abs(i-mid)<5&&Math.abs(j-mid)<5:Math.abs(i-mid)<4&&Math.abs(j-mid)<4)||(i<2&&j<3)||(i>grid-3&&j>grid-3)||(i<2&&j>grid-3))continue;
    contacts.push({i,j,x:(i-mid)*pitch,z:(j-mid)*pitch});
  }
  const holes=new Set(contacts.map(p=>p.i+','+p.j));
  const mark=(m,x,y,z,sz)=>m.tri([x,y,z],[x+sz,y,z],[x,y,z+sz],[0,1,0],color.gold);
  function socketMesh(){
    const m=new Mesh();
    // Base y cavidad reales: los pines entran en huecos, no atraviesan una cara sólida.
    b(m,0,.225,0,5.55,.13,5.0,color.plastic);
    for(const s of [-1,1]){
      b(m,s*2.35,.455,0,.77,.33,5.0,color.plastic);
      b(m,0,.455,s*2.23,3.93,.33,.54,color.rim);
    }
    const h=.15,y=.545,strip=pitch-hole;
    // Rejilla de material entre filas; cada abertura tiene paredes y fondo separado.
    for(let i=0;i<=grid;i++)b(m,0,y,-extent+i*pitch,grid*pitch+strip,h,strip,color.rim);
    for(let j=0;j<grid;j++)for(let i=0;i<=grid;i++)b(m,-extent+i*pitch,y,(j-mid)*pitch,strip,h,hole,color.rim);
    for(let i=0;i<grid;i++)for(let j=0;j<grid;j++)if(!holes.has(i+','+j))
      b(m,(i-mid)*pitch,y,(j-mid)*pitch,hole,h,hole,color.rim);
    mark(m,-2.18,.625,-2.22,.30);
    // Mecanismo ZIF sobre el borde inferior, como en la escena GA780.
    b(m,0,.48,2.52,5.45,.25,.19,color.plastic);
    b(m,-2.65,.52,2.58,.22,.29,.34,color.rim);
    b(m,2.62,.49,2.58,.26,.23,.27,color.rim);
    // Soporte negro de disipador de la GA780: dos travesaños, laterales y tornillos.
    for(const s of [-1,1]){
      b(m,0,.33,s*(am4?3.5:4.97),am4?5.8:6.94,.34,1.10,color.plastic);
      b(m,0,.60,s*(am4?3.5:4.97),5.70,.20,.58,color.rim);
      b(m,0,.52,s*(am4?3.84:5.31),1.33,.16,.50,color.plastic);
      for(const t of [-1,1]){
        m.cylinder(t*(am4?2.54:2.81),.49,s*(am4?3.5:4.97),.30,.15,color.plastic,12);
        m.cylinder(t*(am4?2.54:2.81),.61,s*(am4?3.5:4.97),.18,.06,color.steel,16);
      }
      if(am4)continue;
      b(m,s*4.22,.27,0,.53,.22,7.10,color.plastic);
      for(const t of [-1,1])b(m,s*3.91,.27,t*3.90,1.14,.22,.70,color.plastic);
    }
    return m;
  }
  function cpuMesh(){
    const m=new Mesh();
    b(m,0,.11,0,4.24,.22,4.24,color.substrate);
    b(m,0,.34,0,3.82,.24,3.82,color.lid);
    b(m,0,.467,0,3.60,.014,3.60,[.78,.82,.82]);
    mark(m,-2.10,.223,-2.10,.19);
    // Cada pin tiene relieve y sección cuadrada visible, unión al sustrato.
    for(const p of contacts)b(m,p.x,-.14,p.z,.040,.28,.040,color.gold);
    return m;
  }
  function leverMesh(){
    // Origen en la bisagra del lado izquierdo. El brazo gira en el plano x/y.
    const m=new Mesh();
    b(m,2.53,0,0,5.06,.105,.105,color.steel);
    b(m,5.02,0,-.17,.105,.105,.34,color.steel);
    b(m,5.02,0,-.34,.24,.105,.105,color.steel);
    return m;
  }
  return {socketMesh,cpuMesh,leverMesh,contacts,holes,pitch,hole,extent};
}
const CpuMountGeometry=makePga();

// LGA: los contactos elásticos se quedan en la placa. Los dos encapsulados
// tienen distinto contorno, posición de muescas y difusor térmico.
function makeLga(intel){
  const socket=new Mesh(),cpu=new Mesh(),plate=new Mesh(),lever=new Mesh(),cap=new Mesh();
  const graphite=[.09,.115,.14],metal=[.70,.75,.80],bright=[.88,.91,.94],
        pcb=intel?[.055,.33,.32]:[.07,.31,.20],gold=[1,.75,.22],black=[.035,.052,.07];
  const w=intel?3.75:4,d=intel?4.5:4, hinge=d/2+.48, arm=w/2+.71;
  const box=(m,x,y,z,a,b,c,color)=>m.box(x,y,z,a,b,c,color);
  const mark=(m,x,y,z,size)=>m.tri([x,y,z],[x+size,y,z],[x,y,z-size],[0,1,0],gold);
  box(socket,0,.305,0,w+1,.29,d+.8,graphite);
  box(socket,0,.475,0,w,.05,d,black);
  const keys=intel?[-1.42,1.42]:[-.96,.96];
  for(const sign of [-1,1]){
    box(socket,sign*(w/2+.16),.60,0,.24,.30,d+.08,graphite);
    box(socket,0,.59,sign*(d/2+.15),w+.56,.28,.21,graphite);
    for(const z of keys)box(socket,sign*(w/2-.03),.65,z,.14,.30,.15,metal);
    socket.cylinder(sign*(w/2+.32),.52,sign*(d/2+.18),.12,.14,metal,12);
    box(socket,sign*1.14,.64,-hinge,.55,.42,.26,metal);
  }
  mark(socket,-w/2-.23,.765,d/2+.25,.32);
  // Sustrato con recortes libres para las guías.
  box(cpu,0,.08,0,w-.30,.16,d,pcb);
  for(const sign of [-1,1]){
    let start=-d/2;
    for(const end of [...keys.map(z=>z-.115),d/2]){
      box(cpu,sign*(w/2-.075),.08,(start+end)/2,.15,.16,end-start,pcb);
      start=end+.23;
    }
  }
  const contacts=[];
  for(let i=0;i<27;i++)for(let j=0;j<(intel?33:27);j++){
    const x=(i-13)*.123,z=(j-(intel?16:13))*.123;
    if(Math.abs(x)<.66&&Math.abs(z)<.74)continue;
    contacts.push({x,z});
    box(socket,x,.56,z,.045,.12,.064,gold);
    box(cpu,x,-.01,z,.086,.02,.086,gold);
  }
  box(cpu,0,.325,0,intel?3.05:2.64,.33,intel?3.64:2.64,metal);
  if(!intel)for(const s of [-1,1])for(const t of [-1,1]){
    box(cpu,s*1.48,.325,t*.69,.32,.33,.42,metal);
    box(cpu,t*.69,.325,s*1.48,.42,.33,.32,metal);
    box(cpu,s*1.51,.207,t*.21,.19,.094,.12,black);
  }
  mark(cpu,-w/2+.03,.17,d/2-.03,.32);
  // Marco alrededor del difusor, origen local en la bisagra posterior.
  for(const sign of [-1,1]){
    box(plate,sign*w/2,.095,hinge,.46,.19,d+.36,metal);
    box(plate,sign*w/2,.20,hinge,.24,.02,d-.38,bright);
    box(plate,0,.095,hinge+sign*(d/2+.04),w-.46,.19,.28,metal);
    box(plate,sign*1.14,.08,.15,.38,.16,.30,graphite);
  }
  box(plate,0,.09,2*hinge-.18,.8,.18,.38,metal);
  box(cap,0,.47,hinge,w+.12,.20,d+.12,black);
  for(let i=-4;i<=4;i++)box(cap,i*.33,.59,hinge,.11,.04,d*.7,graphite);
  box(cap,0,.49,2*hinge-.19,1,.19,.44,graphite);
  for(const sign of [-1,1])box(cap,sign*w/2,.285,hinge,.20,.17,d*.72,graphite);
  box(socket,arm,.61,hinge,.20,.90,.30,graphite);
  box(lever,0,0,-hinge,.115,.115,hinge*2,bright);
  box(lever,-.24,0,0,.48,.115,.115,metal);
  box(lever,.18,0,-2*hinge,.48,.14,.14,bright);
  box(socket,arm-.16,.69,-hinge+.24,.12,1.06,.14,graphite);
  box(socket,arm-.05,1.27,-hinge+.24,.28,.10,.14,metal);
  return {socket,cpu,plate,lever,cap,contacts,hinge,arm,w,d};
}
