'use strict';
// Geometría didáctica PGA de montaje, separada del controlador y de la placa principal.
const CpuMountGeometry=(()=>{
  const color={plastic:[.085,.10,.12],rim:[.21,.23,.25],dark:[.047,.052,.06],steel:[.77,.82,.86],gold:[.93,.69,.27],substrate:[.12,.34,.23],lid:[.65,.71,.74]};
  const b=(m,x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,c);
  // Orificios y pines comparten exactamente la misma plantilla geométrica.
  const grid=31,pitch=.126,hole=.073,extent=grid*pitch/2;
  const contacts=[];
  for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
    // Hueco central y esquinas polarizadas; patrón intencionalmente esquemático.
    if((Math.abs(i-15)<4&&Math.abs(j-15)<4)||(i<2&&j<3)||(i>28&&j>28)||(i<2&&j>28))continue;
    contacts.push({i,j,x:(i-15)*pitch,z:(j-15)*pitch});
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
    for(let j=0;j<grid;j++)for(let i=0;i<=grid;i++)b(m,-extent+i*pitch,y,(j-15)*pitch,strip,h,hole,color.rim);
    for(let i=0;i<grid;i++)for(let j=0;j<grid;j++)if(!holes.has(i+','+j))
      b(m,(i-15)*pitch,y,(j-15)*pitch,hole,h,hole,color.rim);
    mark(m,-2.18,.625,-2.22,.30);
    // Mecanismo ZIF sobre el borde inferior, como en la escena GA780.
    b(m,0,.48,2.52,5.45,.25,.19,color.plastic);
    b(m,-2.65,.52,2.58,.22,.29,.34,color.rim);
    b(m,2.62,.49,2.58,.26,.23,.27,color.rim);
    // Soporte negro de disipador de la GA780: dos travesaños, laterales y tornillos.
    for(const s of [-1,1]){
      b(m,0,.33,s*4.97,6.94,.34,1.10,color.plastic);
      b(m,0,.60,s*4.97,5.70,.20,.58,color.rim);
      b(m,0,.52,s*5.31,1.33,.16,.50,color.plastic);
      for(const t of [-1,1]){
        m.cylinder(t*2.81,.49,s*4.97,.30,.15,color.plastic,12);
        m.cylinder(t*2.81,.61,s*4.97,.18,.06,color.steel,16);
      }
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
})();
