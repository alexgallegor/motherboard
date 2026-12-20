'use strict';
// Verificación de la malla realmente emitida, no de cadenas de código.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{},console});
for(const f of ['board2.js','msi.js','b850.js','asus.js','aorus.js','cpu_socket.js','io3d.js','sata3d.js','app.js','cpu_mount_geometry.js']){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/\nmain\(\);\s*$/,'\n'),ctx,{filename:f});
}
// GA780 permanece idéntica a main. Referencia de las otras cinco tras separar componentes y apilar puertos.
// ASUS: F_PANEL de 9 pines, SATA, USB y SPEAKER ajustados a la imagen.
// Incluyen geometría interna y panel posterior/frontal; no certifican defectos preexistentes.
const boards=[
 ['ga780',19,30.5,84318,'d3ceaeee79a44b3d8724b37404bb28b883f778ed4864025e0526b1711bf879f7'],
 ['b760',24.4,30.5,63642,'7aa98eadc590baef2f0017b654137d4ea437a318b348649d99247756d3a457cf'],
 ['msi',24.4,30.5,66828,'91e20bbf706edcce37811a844d163d124788dc3ad52e6f99b6990beed9ad08c0'],
 ['b850',24.4,24.4,56040,'612a7a48e0e3fe4822a94d96e80bf5ab13103be3e44dd5a6f0c75906d3dea13a'],
 ['asus',24.4,24.4,57915,'3f03b464642b5ba61f650b7fc4c5f4d231c05470166e1c73f323237049a4ec3d'],
 ['aorus',24.4,24.4,50352,'c5097b48ef1e8f6a641fbc5d83629dbcb8c44c39feefb3829308144087767c90']
];
const report={boards:[],lesson:{}};
for(const [id,w,d,count,hash] of boards){
  const v=vm.runInContext(`activeBoard='${id}'; BOARD_W=${w}; BOARD_D=${d}; mesh.a=[];mesh.count=0;buildGeometry();rearIOGeometry();frontPanelPins3D();new Float32Array(mesh.a)`,ctx);
  const digest=crypto.createHash('sha256').update(Buffer.from(v.buffer)).digest('hex');
  assert.equal(v.length/11,count,id+': malla distinta');
  assert(v.every(Number.isFinite),id+': valores no finitos');
  assert.equal(digest,hash,id+': regresión de geometría de referencia');
  const axes=[0,1,2].map(n=>{let min=Infinity,max=-Infinity;for(let i=n;i<v.length;i+=11){min=Math.min(min,v[i]);max=Math.max(max,v[i])}return [min,max]});
  report.boards.push({id,vertices:count,sha256:digest,boundsXYZ:axes,matchesReference:true,unchanged:id==='ga780'});
  console.log(id+': '+count+' vértices verificados contra la referencia');
}
const geom=vm.runInContext(`(()=>{
  const original=Mesh.prototype.box;
  let solids=[];
  Mesh.prototype.box=function(x,y,z,w,h,d,c){solids.push({x,y,z,w,h,d});return original.call(this,x,y,z,w,h,d,c)};
  try{
    const socket=CpuMountGeometry.socketMesh(),socketSolids=solids;solids=[];
    const cpu=CpuMountGeometry.cpuMesh(),cpuSolids=solids;solids=[];
    const lever=CpuMountGeometry.leverMesh(),leverSolids=solids;
    return {socket:socketSolids,cpu:cpuSolids,lever:leverSolids,counts:[socket.count,cpu.count,lever.count],contacts:CpuMountGeometry.contacts.length,holes:CpuMountGeometry.holes.size,finite:[socket,cpu,lever].every(m=>m.a.every(Number.isFinite))};
  }finally{Mesh.prototype.box=original}
})()`,ctx);
assert(geom.finite);assert(geom.counts.every(n=>n>100));
assert.equal(geom.contacts,geom.holes);
assert.equal(geom.cpu.filter(a=>a.y<0).length,geom.holes);
function intersects(a,b,epsilon=.0001){
  return ['x','y','z'].every((k,i)=>Math.min(a[k]+a[['w','h','d'][i]]/2,b[k]+b[['w','h','d'][i]]/2)-Math.max(a[k]-a[['w','h','d'][i]]/2,b[k]-b[['w','h','d'][i]]/2)>epsilon);
}
function collisions(dx){
 const seated=geom.cpu.map(a=>({...a,x:a.x+dx,y:a.y+.64}));
 return seated.flatMap((p,i)=>geom.socket.flatMap((s,j)=>intersects(p,s)?[[i,j]]:[]));
}
const aligned=collisions(0),misaligned=collisions(.063);
assert.equal(aligned.length,0,'La CPU atraviesa geometría del socket estando asentada');
assert(misaligned.length>0,'El control negativo no detecta una CPU fuera de sus orificios');
assert(!intersects({x:0,y:0,z:0,w:1,h:1,d:1},{x:1,y:0,z:0,w:1,h:1,d:1}),'Contacto legítimo detectado como penetración');
report.lesson={meshVertices:geom.counts,holes:geom.holes,pins:geom.contacts,alignedCollisions:aligned,misalignedCollisions:misaligned.length,contactTolerance:.0001};
fs.mkdirSync(path.join(__dirname,'geometry-report'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'geometry-report','mount-geometry.json'),JSON.stringify(report,null,2));
console.log('Montaje AM3+: '+geom.contacts+' pines esquemáticos alineados, sin penetraciones; control negativo: '+misaligned.length+' solapes.');
