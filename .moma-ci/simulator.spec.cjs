const {test,expect}=require('@playwright/test');
const boards=[
 ['ga780','GA-780T-D3L'],['b760','B760 GAMING X DDR4'],
 ['msi','MPG B550 GAMING PLUS'],['b850','B850M GAMING X WIFI6E'],
 ['asus','PRIME B550M-A/CSM'],['aorus','B550M AORUS PRO AX']
];
async function board(page,id,name){
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/index.html',{waitUntil:'load'});
 await page.locator('#boardSelect').selectOption(id);
 await expect(page.locator('#boardTitle')).toContainText(name);
 await expect(page.locator('#componentList')).not.toBeEmpty();
 await page.waitForTimeout(500);
 expect(errors).toEqual([]);
}
test('seis placas y dos modos',async({page})=>{
 await page.goto('/index.html');
 await expect(page.locator('#boardSelect option')).toHaveCount(6);
 await page.locator('#quizModeBtn').click();
 await expect(page.locator('#quizSetup')).toBeVisible();
 await expect(page.locator('#basicStart')).toBeVisible();
 await expect(page.locator('#advancedStart')).toBeVisible();
});
for(const [id,name] of boards){
 test(id+' carga WebGL, RAM, alimentación y ficha',async({page},info)=>{
   await board(page,id,name);
   const v=await page.evaluate(()=>({
     gl:!!glState.gl,triangles:glState.drawBuffer?.count||0,n:COMPONENTS.length,ram:dimmSocketProfile(),
     ids:['ram','atx','atx12'].every(k=>COMPONENTS.some(c=>c.id===k))
   }));
   const sata=await page.evaluate(()=>window.sata3DStatus);
   const expectedPorts=id==='ga780'||id==='msi'?6:4;
   expect(sata.board).toBe(id);
   expect(sata.ports).toBe(expectedPorts);
   expect(sata.keys).toBe(expectedPorts);
   expect(sata.pinContacts).toBe(expectedPorts*7);
   expect(sata.up).toBe(id==='ga780'?6:0);
   expect(sata.side).toBe(id==='ga780'||id==='asus'?0:expectedPorts);
   expect(sata.bottom).toBe(id==='asus'?4:0);
   expect(v.n).toBeGreaterThan(15);
   expect(v.ids).toBe(true);
   expect(v.gl,'La geometría WebGL no se puede validar').toBe(true);
   expect(v.triangles).toBeGreaterThan(3000);
   expect(v.ram.pins).toBe(id==='ga780'?240:288);
   expect(v.ram.contactsPerSide).toBe(v.ram.pins/2);
   expect(v.ram.generation).toBe(id==='ga780'?3:(id==='b850'?5:4));
   for(const comp of ['cpu','ram','atx','atx12']){
     await page.evaluate(id=>choose(id,false),comp);
     await expect(page.locator('#detailTitle')).not.toBeEmpty();
     await expect(page.locator('.precision-panel')).toBeVisible();
     await expect(page.locator('#precisionImage svg')).toBeVisible();
     if(comp==='ram')await expect(page.locator('#precisionImage svg')).toContainText('DDR'+v.ram.generation);
     await page.locator('#precisionZoom').click();
     await expect(page.locator('.precision-modal')).toBeVisible();
     await page.locator('#precisionClose').click();
   }
   await page.locator('#resetBtn').click();
   await expect(page.locator('#rearBtn')).toHaveCount(0);
   await expect(page.locator('#rearView')).toBeHidden();
   const io=await page.evaluate(()=>window.io3DStatus);
   expect(io.board).toBe(id);
   expect(io.portGroups).toBeGreaterThan(4);
   expect(io.frontPins).toBe(id==='asus'?9:id==='msi'?27:19);
   await page.locator('#sideBtn').click();
   await expect(page.locator('#canvas3d')).toBeVisible();
   await page.evaluate(()=>{camera.tarDist=24;camera.dist=24;});
   await expect(page.locator('#sataEdgeLabels .sata-edge-label')).toHaveCount(id==='ga780'||id==='msi'?6:4);
   await info.attach('vista-'+id,{body:await page.locator('#stage').screenshot(),contentType:'image/png'});
 });
 for(const [level,button] of [['basic','basicStart'],['advanced','advancedStart']]){
   test(id+' cuestionario '+level,async({page})=>{
     await board(page,id,name);
     await page.locator('#quizModeBtn').click();
     await page.locator('#'+button).click();
     await expect(page.locator('#quizQuestion')).toContainText('Localiza:');
     for(let q=0;q<5;q++){
       await expect(page.locator('#quizProgressText')).toHaveText('Pregunta '+(q+1)+' de 5');
       const p=await page.evaluate(()=>{
         const c=COMPONENTS.find(x=>x.id==='cpu');
         const pt=project([toX(c.a[0]),Math.max(BASE_Y+.18,c.a[2]*.7),toZ(c.a[1])]);
         if(!pt)throw Error('CPU no se proyecta');
         const r=document.getElementById('canvas3d').getBoundingClientRect();
         return {x:r.left+pt.x,y:r.top+pt.y};
       });
       await page.mouse.click(p.x,p.y);
       await expect(page.locator('#quizAcceptBtn')).toBeEnabled();
       if(q<4)await expect(page.locator('#quizResults')).toBeHidden();
       await page.locator('#quizAcceptBtn').click();
     }
     await expect(page.locator('#quizResults')).toBeVisible();
     await expect(page.locator('.result-row')).toHaveCount(5);
     await expect(page.locator('#quizAnsweredText')).toHaveText('5/5 respondidas');
     await expect(page.locator('#quizResults')).toContainText('/ 10 puntos');
   });
 }
}

// Cada placa es una prueba independiente: seis placas en una sola prueba
// agotaban el timeout global de 60 s aunque el resto del recorrido funcionara.
async function answerCPU(page){
  const pos=await page.evaluate(()=>{
    const cpu=COMPONENTS.find(x=>x.id==='cpu');
    const p=project([toX(cpu.a[0]),Math.max(BASE_Y+.18,cpu.a[2]*.7),toZ(cpu.a[1])]);
    if(!p)throw new Error('La CPU no se proyecta en pantalla');
    const rect=document.getElementById('canvas3d').getBoundingClientRect();
    return {x:rect.left+p.x,y:rect.top+p.y};
  });
  await page.mouse.click(pos.x,pos.y);
  const accept=page.locator('#quizAcceptBtn');
  await expect(accept).toBeEnabled();
  await accept.click({timeout:12000});
}
for(const [id,name] of boards){
 test(id+' preguntas básicas inequívocas',async({page})=>{
   await board(page,id,name);
   await expect(page.locator('#loading')).toBeHidden();
   await page.locator('#quizModeBtn').click();
   await expect(page.locator('#basicStart')).toBeVisible();
   await page.locator('#basicStart').click({timeout:12000});
   for(let q=0;q<5;q++){
     const question=await page.locator('#quizQuestion').innerText();
     expect(question).toMatch(/^Localiza: .+/);
     expect(question).not.toMatch(/SATA\s+o\s+(?:ranuras?\s+)?M\.2|SATA\s+o\s+IDE|traseros\s+o\s+internos|fuente de alimentación/i);
     await answerCPU(page);
   }
   await expect(page.locator('#quizResults')).toBeVisible();
   await expect(page.locator('.result-row')).toHaveCount(5);
 });
}
test('revisar dos errores conserva el resumen y puntuación',async({page})=>{
 await board(page,'b760','B760 GAMING X DDR4');
 await expect(page.locator('#loading')).toBeHidden();
 await page.locator('#quizModeBtn').click();
 await page.locator('#advancedStart').click({timeout:12000});
 for(let q=0;q<5;q++)await answerCPU(page);
 await expect(page.locator('#quizResults')).toBeVisible();
 const score=await page.locator('.result-score').innerText();
 const wrong=await page.locator('.result-row.wrong').count();
 expect(wrong).toBeGreaterThanOrEqual(2);
 for(let i=0;i<2;i++){
   await page.locator('.result-row.wrong').nth(i).getByRole('button',{name:'Revisar error en la placa'}).click({timeout:12000});
   await expect(page.locator('#quizReviewBanner')).toBeVisible();
   await expect(page.locator('#quizPanel')).toBeHidden();
   await expect(page.locator('#detailTitle')).not.toBeEmpty();
   await page.locator('#quizReviewMine').click({timeout:12000});
   await expect(page.locator('#quizReviewMine')).toHaveAttribute('aria-pressed','true');
   await page.locator('#quizReviewCorrect').click({timeout:12000});
   await expect(page.locator('#quizReviewCorrect')).toHaveAttribute('aria-pressed','true');
   await page.locator('#quizReviewBack').click({timeout:12000});
   await expect(page.locator('#quizResults')).toBeVisible();
   await expect(page.locator('.result-row')).toHaveCount(5);
   expect(await page.locator('.result-score').innerText()).toBe(score);
 }
});

test('ASUS: socket AM4 oscuro con vista específica sin afectar el resto',async({page})=>{
  await board(page,'asus','PRIME B550M-A/CSM');
  const ok=await page.evaluate(()=>typeof cpuSocketAsusAM4==='function' &&
    typeof cpuSocket==='function' &&
    ASUS_COMPONENTS.some(x=>x.id==='cpu'));
  expect(ok).toBe(true);
  await page.evaluate(()=>choose('cpu',false));
  await expect(page.locator('#precisionImage svg')).toBeVisible();
  await expect(page.locator('#precisionImage svg')).toContainText('ASUS PRIME B550M-A/CSM');
  await page.locator('#precisionZoom').click();
  await expect(page.locator('.precision-modal')).toBeVisible();
  await page.locator('#precisionClose').click();
});

test('GA-780T-D3L: primitivas sin penetraciones, PCB sin duplicados y cambio de placa',async({page},info)=>{
 await board(page,'ga780','GA-780T-D3L');
 await expect.poll(()=>page.evaluate(()=>glState.textureReady)).toBe(true);
 const audit=await page.evaluate(()=>ga780GeometryAudit);
 expect(audit.parts).toBeGreaterThan(80);
 expect(audit.primitives).toBeGreaterThan(900);
 expect(audit.collisions).toEqual([]);
 expect(audit.outside).toEqual([]);
 const rear=await page.evaluate(()=>{
   const solids=[],oldBox=mesh.box,oldFace=mesh.face,oldTri=mesh.tri;
   try{mesh.box=(x,y,z,w,h,d)=>solids.push({x,y,z,w,h,d});mesh.face=()=>{};mesh.tri=()=>{};rearIOGeometry();}
   finally{mesh.box=oldBox;mesh.face=oldFace;mesh.tri=oldTri;}
   const overlaps=[];
   for(let i=0;i<solids.length;i++)for(let j=i+1;j<solids.length;j++){
     const a=solids[i],b=solids[j];
     if(['x','y','z'].every((k,n)=>Math.min(a[k]+a[['w','h','d'][n]]/2,b[k]+b[['w','h','d'][n]]/2)-Math.max(a[k]-a[['w','h','d'][n]]/2,b[k]-b[['w','h','d'][n]]/2)>.025))overlaps.push([i,j]);
   }
   return {count:solids.length,overlaps};
 });
 expect(rear.count).toBeGreaterThan(10);
 expect(rear.overlaps).toEqual([]);
 expect(await page.evaluate(()=>sceneTextureForBoard(glState.img,'ga780').dataset.ga780Clean)).toBe('true');
 for(const [id,view] of [['cpu','top'],['ram','iso'],['battery','iso']]){
   await page.evaluate(({id,view})=>{setView(view);choose(id);camera.az=camera.tarAz;camera.el=camera.tarEl;camera.dist=camera.tarDist;camera.target=[...camera.tarTarget]},{id,view});
   await expect(page.locator('#detailTitle')).not.toBeEmpty();
   await info.attach('GA780-'+id,{body:await page.locator('#stage').screenshot(),contentType:'image/png'});
 }
 await page.locator('#boardSelect').selectOption('b760');
 await page.locator('#boardSelect').selectOption('ga780');
 expect(await page.evaluate(()=>ga780GeometryAudit.collisions)).toEqual([]);
});

async function openLens(page,id,name,comp){
 await board(page,id,name);
 expect(await page.evaluate(k=>COMPONENTS.some(c=>c.id===k),comp)).toBe(true);
 await page.evaluate(k=>choose(k,false),comp);
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#lensToggle').click();
 await expect(page.locator('#contextLensDialog')).toBeVisible();
 await expect(page.locator('#contextLensView')).toHaveAttribute('data-mode','focus');
}
async function lensSnapshot(page){
 return page.evaluate(()=>{
   const svg=document.getElementById('contextLensView'),v=svg.viewBox.baseVal;
   const img=document.getElementById('contextLensPhoto'),g=document.getElementById('contextLensOutlines'),b=g.getBBox();
   return {x:v.x,y:v.y,w:v.width,h:v.height,W:Number(img.getAttribute('width')),H:Number(img.getAttribute('height')),
     cx:b.x+b.width/2,cy:b.y+b.height/2,board:document.getElementById('contextLensDialog').dataset.board,
     component:document.getElementById('contextLensDialog').dataset.component,
     original:img.getAttribute('href')===BOARD_TEXTURE_DATA,count:g.children.length,mode:svg.dataset.mode};
 });
}
for(const [id,name] of boards){
 for(const comp of ['cpu','ram','battery','sata']){
  test(id+' lupa '+comp+' encuadre y foto original',async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await openLens(page,id,name,comp);
   const a=await lensSnapshot(page);
   expect(a.board).toBe(id);expect(a.component).toBe(comp);expect(a.original).toBe(true);
   expect(a.W).toBeGreaterThan(0);expect(a.H).toBeGreaterThan(0);
   expect(a.x).toBeLessThanOrEqual(0);expect(a.y).toBeLessThanOrEqual(0);
   expect(a.x+a.w).toBeGreaterThanOrEqual(a.W);expect(a.y+a.h).toBeGreaterThanOrEqual(a.H);
   expect(Math.abs(a.x+a.w/2-a.cx)).toBeLessThan(.02);expect(Math.abs(a.y+a.h/2-a.cy)).toBeLessThan(.02);
   expect(a.count).toBeGreaterThan(0);if(comp==='ram')expect(a.count).toBe(id==='ga780'?2:4);
   await info.attach('lupa-'+id+'-'+comp,{body:await page.locator('#contextLensDialog').screenshot({timeout:12000}),contentType:'image/png'});
   await page.keyboard.press('Escape');await expect(page.locator('#contextLensDialog')).toBeHidden();
   expect(await page.evaluate(()=>selected?.id)).toBe(comp);expect(errors).toEqual([]);
  });
 }
 test(id+' lupa controles de resaltado y navegación',async({page})=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await openLens(page,id,name,'cpu');const a=await lensSnapshot(page);
   await page.locator('#contextLensHighlight').click();
   await expect(page.locator('#contextLensShade')).toBeHidden();await expect(page.locator('#contextLensOutlines')).toBeHidden();
   await page.locator('#contextLensHighlight').click();await expect(page.locator('#contextLensShade')).toBeVisible();
   await page.locator('#contextLensPlus').click();
   await expect.poll(async()=>(await lensSnapshot(page)).h).toBeLessThan(a.h);
   const z=await lensSnapshot(page),rect=await page.locator('#contextLensView').boundingBox();
   await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
   await page.mouse.down();await page.mouse.move(rect.x+rect.width/2+30,rect.y+rect.height/2+20,{steps:3});await page.mouse.up();
   await expect.poll(async()=>{const p=await lensSnapshot(page);return Math.abs(p.x-z.x)+Math.abs(p.y-z.y)}).toBeGreaterThan(1);
   await page.locator('#contextLensWhole').click();await expect(page.locator('#contextLensView')).toHaveAttribute('data-mode','whole');
   const all=await lensSnapshot(page);expect(Math.abs(all.x+all.w/2-all.W/2)).toBeLessThan(.02);
   await page.locator('#contextLensFocus').click();await expect(page.locator('#contextLensView')).toHaveAttribute('data-mode','focus');
   await page.keyboard.press('Escape');await expect(page.locator('#contextLensDialog')).toBeHidden();
   expect(await page.evaluate(()=>selected?.id)).toBe('cpu');expect(errors).toEqual([]);
 });
}
test('lupa contextual: no conserva la fotografía de la placa anterior',async({page})=>{
 await board(page,'ga780','GA-780T-D3L');
 await page.evaluate(()=>choose('cpu',false));
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#boardSelect').selectOption('asus');
 await page.evaluate(()=>choose('cpu',false));
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#lensToggle').click();
 await expect(page.locator('#contextLensDialog')).toHaveAttribute('data-board','asus');
 expect(await page.evaluate(()=>document.getElementById('contextLensPhoto').getAttribute('href')===ASUS_TEXTURE_DATA)).toBe(true);
 await page.locator('#contextLensClose').click();
});

// Evidencias visuales por perfil, independientes de la lupa y los cuestionarios.
// No se autoaprueban baselines: las imágenes necesitan inspección explícita.
async function geometryView(page,id,view,component=null){
 await page.evaluate(({view,component})=>{
   home();setView(view);
   if(component)choose(component,true);else camera.tarDist=FIT_DIST;
   camera.az=camera.tarAz;camera.el=camera.tarEl;camera.dist=camera.tarDist;
   camera.target=[...camera.tarTarget];
   resize();draw();renderTags();renderSataPortLabels3D();
 },{view,component});
 await expect.poll(()=>page.evaluate(()=>({
   board:activeBoard,ready:glState.textureReady,textureBoard:glState.textureBoard,selected:selected?.id||null
 }))).toEqual({board:id,ready:true,textureBoard:id,selected:component});
 const error=await page.evaluate(()=>glState.gl.getError());
 expect(error,'Error WebGL al capturar geometría').toBe(0);
}
for(const [id,name] of boards){
 test(id+' evidencia geométrica superior, lateral y perspectiva',async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await board(page,id,name);
   await expect.poll(()=>page.evaluate(()=>glState.textureBoard)).toBe(id);
   for(const view of ['top','side','iso']){
     await geometryView(page,id,view);
     await info.attach(id+'-geometria-'+view,{body:await page.locator('#stage').screenshot({timeout:12000}),contentType:'image/png'});
   }
   expect(errors).toEqual([]);
 });
 test(id+' evidencia de CPU, RAM y pila CMOS',async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await board(page,id,name);
   await expect.poll(()=>page.evaluate(()=>glState.textureBoard)).toBe(id);
   for(const component of ['cpu','ram','battery']){
     await geometryView(page,id,'iso',component);
     await info.attach(id+'-detalle-'+component,{body:await page.locator('#stage').screenshot({timeout:12000}),contentType:'image/png'});
   }
   expect(errors).toEqual([]);
 });
}

// La foto de referencia y la textura de la escena son recursos separados.
// Verificar que se aplican las máscaras del perfil correcto y conservar la
// textura resultante para revisión visual; nunca regenerar la foto original.
const batteryPhotoCenters={ga780:[.826,.803],b760:[1128/1262,1422/1572],msi:[354/976,878/1220],b850:[186/800,645/800],asus:[179/800,424/800],aorus:[624/900,695/900]};
for(const [id,name] of boards){
 test(id+' textura PCB separada de fotografía original',async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await board(page,id,name);
   await expect.poll(()=>page.evaluate(()=>glState.textureBoard)).toBe(id);
   const v=await page.evaluate(({id,point})=>{
     const image=glState.img,src=image.src;
     const original=document.createElement('canvas');
     original.width=image.naturalWidth;original.height=image.naturalHeight;
     // Match the scene canvas so the comparison uses the same rendering path.
     const ctx=original.getContext('2d');
     ctx.drawImage(image,0,0);
     const W=original.width,H=original.height;
     const before=ctx.getImageData(0,0,W,H).data;
     const scene=sceneTextureForBoard(image,id);
     if(!(scene instanceof HTMLCanvasElement))throw Error('No se generó textura independiente');
     const pixels=scene.getContext('2d').getImageData(0,0,W,H).data;
     let changed=0;
     for(let i=0;i<before.length;i+=4)if(before[i]!==pixels[i]||before[i+1]!==pixels[i+1]||before[i+2]!==pixels[i+2])changed++;
     const j=(Math.floor(point[1]*H)*W+Math.floor(point[0]*W))*4;
     const batteryChanged=[0,1,2].some(k=>before[j+k]!==pixels[j+k]);
     ctx.clearRect(0,0,W,H);ctx.drawImage(image,0,0);
     const after=ctx.getImageData(0,0,W,H).data;
     const originalIntact=src===image.src&&src===BOARD_TEXTURE_DATA&&before.every((x,i)=>x===after[i]);
     return {board:scene.dataset.sceneBoard,count:Number(scene.dataset.maskCount),dimensions:[scene.width,scene.height],originalDimensions:[W,H],
       changedFraction:changed/(W*H),batteryChanged,originalIntact,png:scene.toDataURL('image/png').split(',')[1]};
   },{id,point:batteryPhotoCenters[id]});
   expect(v.board).toBe(id);expect(v.count).toBeGreaterThan(10);
   expect(v.dimensions).toEqual(v.originalDimensions);
   expect(v.originalIntact).toBe(true);expect(v.batteryChanged).toBe(true);
   expect(v.changedFraction).toBeGreaterThan(.02);expect(v.changedFraction).toBeLessThan(.85);
   await info.attach(id+'-textura-PCB',{body:Buffer.from(v.png,'base64'),contentType:'image/png'});
   await info.attach(id+'-textura-resumen',{body:JSON.stringify({...v,png:undefined},null,2),contentType:'application/json'});
   expect(errors).toEqual([]);
 });
}
test('cambio rápido de placa: textura y fotografía corresponden al último perfil',async({page})=>{
 await board(page,'ga780','GA-780T-D3L');
 await page.evaluate(()=>{
   const select=document.getElementById('boardSelect');
   for(const id of ['b760','msi','b850','asus','aorus']){
     select.value=id;select.dispatchEvent(new Event('change'));
   }
 });
 await expect.poll(()=>page.evaluate(()=>({board:activeBoard,texture:glState.textureBoard,ready:glState.textureReady,photo:glState.img?.src===BOARD_TEXTURE_DATA}))).toEqual({board:'aorus',texture:'aorus',ready:true,photo:true});
 await page.evaluate(()=>choose('battery',false));
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#lensToggle').click();
 await expect(page.locator('#contextLensDialog')).toHaveAttribute('data-board','aorus');
 expect(await page.evaluate(()=>document.getElementById('contextLensPhoto').getAttribute('href')===BOARD_TEXTURE_DATA)).toBe(true);
});

for(const level of ['basic','advanced']){
 test('ga780 conserva el zócalo DDR3 individual en '+level,async({page})=>{
   await board(page,'ga780','GA-780T-D3L');
   await expect(page.locator('#loading')).toBeHidden();
   await page.locator('#quizModeBtn').click();
   await page.evaluate(()=>{Math.random=()=>.99999});
   await page.locator('#'+level+'Start').click();
   for(let q=0;q<5;q++){
     if(q===3)await expect(page.locator('#quizQuestion')).toHaveText('Localiza: un zócalo DDR3');
     const p=await page.evaluate(()=>{
       const ram=COMPONENTS.find(c=>c.id==='ram');
       const pos=project([toX(.911),Math.max(BASE_Y+.18,ram.a[2]*.70),toZ(.267)]);
       const r=glState.canvas.getBoundingClientRect();
       return {x:r.left+pos.x,y:r.top+pos.y};
     });
     await page.mouse.click(p.x,p.y);
     expect(await page.evaluate(()=>[selected?.id,selected?.quizPiece])).toEqual(['ram',1]);
     await page.locator('#quizAcceptBtn').click();
   }
   await expect(page.locator('.result-row').nth(3)).not.toHaveClass(/wrong/);
   await page.locator('.result-row.wrong').first().getByRole('button',{name:'Revisar error en la placa'}).click();
   await page.locator('#quizReviewMine').click();
   expect(await page.evaluate(()=>[selected?.id,selected?.quizPiece])).toEqual(['ram',1]);
   await page.locator('#quizReviewBack').click();
   await expect(page.locator('.result-row')).toHaveCount(5);
 });
}
