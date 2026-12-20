'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({window:{},console,assert});
for(const f of ['board2.js','msi.js','b850.js','asus.js','aorus.js','cpu_socket.js','io3d.js','sata3d.js','app.js','cpu_mount_geometry.js']){
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\nmain\(\);\s*$/,'\n'),context,{filename:f});
}
vm.runInContext(`(()=>{
  for(const [id,d] of [['msi',30.5],['asus',24.4],['aorus',24.4],['b850',24.4],['b760',30.5]]){
    activeBoard=id;BOARD_W=24.4;BOARD_D=d;mesh.a=[];mesh.count=0;buildGeometry();
    assert.equal(boardMountContext.id,id);
    assert(boardMountContext.data.length>396&&boardMountContext.data.length<mesh.a.length);
    assert(boardMountContext.data.every(Number.isFinite));
  }
  function boxes(build){
    const result=[],box=Mesh.prototype.box;
    Mesh.prototype.box=function(x,y,z,w,h,d,c){
      result.push({x,y,z,w,h,d});
      return box.call(this,x,y,z,w,h,d,c);
    };
    try{build()}finally{Mesh.prototype.box=box}
    return result;
  }
  const intersects=(a,b)=>['x','y','z'].every((k,i)=>Math.abs(a[k]-b[k])<(a['whd'[i]]+b['whd'[i]])/2-.0001);
  for(const black of [false,true]){
    const p=makePga(true,black),base=boxes(p.socketMesh),chip=boxes(p.cpuMesh);
    const pins=chip.filter(b=>b.y<0);
    assert.equal(pins.length,p.holes.size);
    assert(pins.length>900);
    const collision=dx=>chip.some(b=>base.some(a=>intersects(a,{...b,y:b.y+.64,x:b.x+dx})));
    assert(!collision(0));assert(collision(p.pitch/2));
  }
  for(const intel of [true,false]){
    const p=makeLga(intel);
    for(const m of [p.cpu,p.plate,p.socket,p.lever,p.cap])assert(m.count>0&&m.a.every(Number.isFinite));
    const cpu=boxes(()=>makeLga(intel));
    const pads=cpu.filter(b=>b.y===-.01);
    const pins=cpu.filter(b=>b.y===.56&&b.h===.12);
    assert.equal(pads.length,p.contacts.length);assert.equal(pads.length,pins.length);
    for(const [i,pad] of pads.entries()){
      assert.equal(pad.x,pins[i].x);assert.equal(pad.z,pins[i].z);
      assert(Math.abs(.64+pad.y-pad.h/2-pins[i].y-pins[i].h/2)<1e-6);
    }
    const keys=cpu.filter(b=>b.y===.65&&b.w===.14),base=cpu.filter(b=>b.y===.08&&b.h===.16);
    assert.equal(keys.length,4);
    assert(!keys.some(k=>base.some(b=>intersects(k,{...b,y:.72}))));
    assert(keys.some(k=>base.some(b=>intersects(k,{...b,y:.72,z:b.z+.13}))));
  }
})()`,context);
console.log('AM4, AM5 y LGA1700: entorno de cinco placas, asiento, contactos, guías y controles negativos correctos.');
