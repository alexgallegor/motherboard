'use strict';
// Discovery audit, not a certificate. Inspect the emitted primitives of each
// board, retaining source locations and actual meshes for review.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{},console});
for(const f of ['board2.js','msi.js','b850.js','asus.js','aorus.js','cpu_socket.js','io3d.js','sata3d.js','app.js']){
 vm.runInContext(fs.readFileSync(path.join(root,f),'utf8').replace(/\nmain\(\);\s*$/,'\n'),ctx,{filename:f});
}
const profiles=[['ga780',19,30.5],['b760',24.4,30.5],['msi',24.4,30.5],['b850',24.4,24.4],['asus',24.4,24.4],['aorus',24.4,24.4]];
const eps=.025;
const out=path.join(__dirname,'geometry-report');fs.mkdirSync(out,{recursive:true});
const summary=[];
for(const [id,w,d] of profiles){
 const {primitives,vertices}=vm.runInContext(`(()=>{
  activeBoard='${id}';BOARD_W=${w};BOARD_D=${d};mesh.a=[];mesh.count=0;for(const name of ['box','cylinder','face','tri'])delete mesh[name];
  let depth=0,phase='board',sequence=0,group=null;
  const primitives=[],originals={},functions={};
  // Every high-level assembly gets its own occurrence, not a shared type ID.
  for(const name of ['cpuSocket','cpuSocketAsusAM4','slot','header','sataDataPort3D']){
   const fn=globalThis[name];if(typeof fn!=='function')continue;
   functions[name]=fn;globalThis[name]=function(...args){
    const previous=group;if(!group)group=name+'#'+(++sequence);
    try{return fn.apply(this,args)}finally{group=previous}
   };
  }
  for(const kind of ['box','cylinder','face','tri']){
   const fn=Mesh.prototype[kind];originals[kind]=fn;
   Mesh.prototype[kind]=function(...args){
    const start=this.count,outer=depth++===0;
    try{return fn.apply(this,args)}finally{
     depth--;
     if(outer && this===mesh && this.count>start){
      const stack=new Error().stack.split('\\n').slice(2).filter(s=>/\\.js:\\d+:\\d+/.test(s)).slice(0,8).map(s=>s.trim());
      const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
      for(let k=start*11;k<this.count*11;k+=11)for(let a=0;a<3;a++){
       lo[a]=Math.min(lo[a],this.a[k+a]);hi[a]=Math.max(hi[a],this.a[k+a]);
      }
      primitives.push({kind,group:group||null,phase,source:stack,lo,hi,start,count:this.count-start,
       ...(kind==='cylinder'?{circle:{x:args[0],z:args[2],r:args[3]}}:{})});
     }
    }
   };
  }
  try{buildGeometry();phase='rear';rearIOGeometry();phase='front';frontPanelPins3D();return {primitives,vertices:mesh.count}}
  finally{for(const [name,fn] of Object.entries(originals))Mesh.prototype[name]=fn;for(const [name,fn] of Object.entries(functions))globalThis[name]=fn}
 })()`,ctx);
 assert(primitives.length>100,id+' inventory empty');
 assert.equal(primitives.reduce((n,p)=>n+p.count,0),vertices,id+' unaccounted vertices');
 for(const p of primitives)assert([...p.lo,...p.hi].every(Number.isFinite),id+' invalid bounds');
 const base=primitives.findIndex(p=>p.phase==='board'&&p.kind==='box'&&Math.abs(p.hi[0]-p.lo[0]-w)<eps&&Math.abs(p.hi[2]-p.lo[2]-d)<eps);
 assert(base>=0,id+' PCB not found');
 const outside=[],belowPcb=[],surfaces=[],candidates=[],internal=[],coincident=[];
 const solids=primitives.map((p,i)=>({...p,i})).filter(p=>p.kind==='box'||p.kind==='cylinder').filter(p=>p.i!==base);
 for(let i=0;i<primitives.length;i++){
  const p=primitives[i];if(i===base)continue;
  if(p.lo[0]<-w/2-eps||p.hi[0]>w/2+eps||p.lo[2]<-d/2-eps||p.hi[2]>d/2+eps)outside.push(i);
  if(p.lo[1]<primitives[base].hi[1]-eps)belowPcb.push(i);
  if(p.kind==='tri'||p.kind==='face')surfaces.push(i);
 }
 function circular(a,b){
  if(a.circle&&b.circle)return Math.hypot(a.circle.x-b.circle.x,a.circle.z-b.circle.z)<a.circle.r+b.circle.r-eps;
  const disk=a.circle?a:b.circle?b:null;if(!disk)return true;
  const rect=disk===a?b:a,c=disk.circle;
  return Math.hypot(Math.max(0,rect.lo[0]-c.x,c.x-rect.hi[0]),Math.max(0,rect.lo[2]-c.z,c.z-rect.hi[2]))<c.r-eps;
 }
 solids.sort((a,b)=>a.lo[0]-b.lo[0]);
 for(let i=0;i<solids.length;i++)for(let j=i+1;j<solids.length&&solids[j].lo[0]<solids[i].hi[0]-eps;j++){
  const a=solids[i],b=solids[j],overlap=a.lo.map((_,k)=>Math.min(a.hi[k],b.hi[k])-Math.max(a.lo[k],b.lo[k]));
  if(!overlap.every(n=>n>eps)||!circular(a,b))continue;
  const record={a:a.i,b:b.i,overlap};
  if(a.lo.every((x,k)=>Math.abs(x-b.lo[k])<1e-7)&&a.hi.every((x,k)=>Math.abs(x-b.hi[k])<1e-7)&&a.kind===b.kind)coincident.push(record);
  (a.group&&a.group===b.group?internal:candidates).push(record);
 }
 // Clasificar pares concretos sin omitirlos del inventario ni cambiar eps.
 const near=(a,b)=>Math.abs(a-b)<1e-5;
 const span=(p,k)=>p.hi[k]-p.lo[k],mid=(p,k)=>(p.hi[k]+p.lo[k])/2;
 function joint(a,b){
   if(a.phase==='front'&&b.phase==='front'&&a.kind==='box'&&b.kind==='box'&&
      near(span(a,1),.16)&&near(span(a,2),.038*d)&&near(span(b,1),.045)&&
      near(span(b,0),.006*w)&&near(span(b,2),.007*d)&&
      b.lo[0]>=a.lo[0]&&b.hi[0]<=a.hi[0]&&b.lo[2]>=a.lo[2]&&b.hi[2]<=a.hi[2])
     return 'F_PANEL: collar del pin en la base';
   if(id!=='ga780'||a.phase!=='board'||b.phase!=='board')return;
   if(a.kind==='box'&&b.kind==='box'&&near(span(a,1),.06)&&near(span(b,1),.22)&&
      near(mid(a,0),mid(b,0))&&near(mid(a,2),11.0715)&&near(mid(b,2),11.0715))
     return 'CLR_CMOS: pin en el aislante';
   if(a.kind!=='cylinder'||b.kind!=='box')return;
   for(const [x,z,bx,bz,label] of [
     [-1.501,2.8975,1.9,.9455,'Fijación del disipador norte'],
     [.874,9.6685,2.926,8.3265,'Fijación del disipador sur'],
     [6.194,9.2415,7.429,9.2415,'Anclaje de la presilla al portapilas'],
     [6.194,9.2415,7.201,9.2415,'Contacto de la presilla con la pila']
   ])if(near(mid(a,0),x)&&near(mid(a,2),z)&&near(mid(b,0),bx)&&near(mid(b,2),bz))return label;
 }
 for(const pair of candidates){
   const a=primitives[pair.a],b=primitives[pair.b];
   pair.joint=joint(a,b)||joint(b,a)||null;
 }
 const unexpected=candidates.filter(p=>!p.joint);
 if(id==='asus'){
   const sata=p=>p.group?.startsWith('sataDataPort3D#');
   assert.equal(new Set(solids.filter(sata).map(p=>p.group)).size,4,'ASUS: faltan bloques SATA');
   assert(!candidates.some(({a,b})=>sata(primitives[a])||sata(primitives[b])),
     'ASUS: interferencia entre un puerto SATA y otro componente');
 }
 const result={id,dimensions:[w,d],units:'scene units (PCB dimensions in cm)',tolerance:eps,vertices,base,primitives,outside,belowPcb,surfaces,candidates,internal,coincident,
  limitations:['Source provenance and assembly occurrences are not full physical semantic grouping.','Pairs in internal are separate from the classified candidates and still require individual review.','Direct triangle/face surfaces are inventoried but not yet narrow-phase tested; texture mapping and surface coincidence require separate review.','Rear overhangs require hardware-specific validation.']};
 fs.writeFileSync(path.join(out,'inventory-'+id+'.json'),JSON.stringify(result));
 const row={id,vertices,primitives:primitives.length,solids:solids.length,surfaces:surfaces.length,outside:outside.length,outsideSolids:outside.filter(i=>['box','cylinder'].includes(primitives[i].kind)).length,belowPcb:belowPcb.length,candidates:candidates.length,unexpected:unexpected.length,internal:internal.length,coincident:coincident.length};
 summary.push(row);console.log(JSON.stringify(row));
}
fs.writeFileSync(path.join(out,'inventory-summary.json'),JSON.stringify({status:'review-required',boards:summary},null,2));

for(const row of summary){
 assert.equal(row.unexpected,0,row.id+': interferencias sin justificar entre componentes');
 assert.equal(row.candidates,{ga780:25,b760:19,msi:27,b850:19,asus:9,aorus:19}[row.id],row.id+': faltan uniones previstas');
 assert.equal(row.coincident,0,row.id+': sólidos duplicados');
 assert.equal(row.belowPcb,0,row.id+': geometría por debajo de la superficie del PCB');
}
