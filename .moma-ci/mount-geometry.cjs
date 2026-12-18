'use strict';
// Verificación de la malla realmente emitida, no de cadenas de código.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{},console});
for(const f of ['board2.js','msi.js','b850.js','asus.js','aorus.js','cpu_socket.js','io3d.js','sata3d.js','app.js','cpu_mount_geometry.js']){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/\nmain\(\);\s*$/,'\n'),ctx,{filename:f});
}
// Huellas de la geometría emitida por main 178495745e9bdd6c0c6cc35041274a9e9d88d693.
// Incluyen geometría interna y panel posterior/frontal; no certifican defectos preexistentes.
const boards=[
 ['ga780',19,30.5,84318,'d3ceaeee79a44b3d8724b37404bb28b883f778ed4864025e0526b1711bf879f7'],
 ['b760',24.4,30.5,63822,'52f0cd6c22b395ab102df68301790fdc90f0bd0d7f6d7dd73b6c3b68cf87f112'],
 ['msi',24.4,30.5,67008,'7559d35e0eb5bf2c025c052d2d576f0ae84e1cc128064d97b97a118d0547aff9'],
 ['b850',24.4,24.4,56220,'0ee588f8d28bb559facaa698ff708f8ad433c35475113f0bb26fe4624fef4472'],
 ['asus',24.4,24.4,59607,'0edba460410244f57fbdf2f71c9c5fe4a9828eb6f5126649928182e68c5c2eb7'],
 ['aorus',24.4,24.4,50352,'e9d8d0dccc78af3806f1699a06dfdeeb06832c99b4e3e34329c6092a8a83c18d']
];
const report={boards:[],lesson:{}};
for(const [id,w,d,count,hash] of boards){
  const v=vm.runInContext(`activeBoard='${id}'; BOARD_W=${w}; BOARD_D=${d}; mesh.a=[];mesh.count=0;buildGeometry();rearIOGeometry();frontPanelPins3D();new Float32Array(mesh.a)`,ctx);
  const digest=crypto.createHash('sha256').update(Buffer.from(v.buffer)).digest('hex');
  assert.equal(v.length/11,count,id+': malla distinta');
  assert(v.every(Number.isFinite),id+': valores no finitos');
  assert.equal(digest,hash,id+': regresión de geometría publicada');
  const axes=[0,1,2].map(n=>{let min=Infinity,max=-Infinity;for(let i=n;i<v.length;i+=11){min=Math.min(min,v[i]);max=Math.max(max,v[i])}return [min,max]});
  report.boards.push({id,vertices:count,sha256:digest,boundsXYZ:axes,unchanged:true});
  console.log(id+': '+count+' vértices idénticos a main');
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
