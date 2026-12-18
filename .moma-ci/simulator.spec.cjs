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
   expect(io.frontPins).toBeGreaterThanOrEqual(19);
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

 
// El visor contextual conserva la fotografía original. El círculo y su
// aumento se controlan de forma independiente, sin modificar el viewBox.
async function circularLensSnapshot(page){
 return page.evaluate(()=>{
  const v=document.getElementById('contextLensView'),r=document.getElementById('contextLensRing');
  const im=document.getElementById('contextLensPhoto'),vb=v.viewBox.baseVal;
  const b=document.getElementById('contextLensOutlines').getBBox();
  const clip=document.getElementById('contextLensClipCircle');
  return {box:[vb.x,vb.y,vb.width,vb.height],x:+r.getAttribute('cx'),y:+r.getAttribute('cy'),
   radius:+r.getAttribute('r'),zoom:+v.dataset.magnification,
   clip:[+clip.getAttribute('cx'),+clip.getAttribute('cy'),+clip.getAttribute('r')],
   transform:document.getElementById('contextLensMagnified').getAttribute('transform'),
   original:im.getAttribute('href')===BOARD_TEXTURE_DATA,W:+im.getAttribute('width'),H:+im.getAttribute('height'),
   center:[b.x+b.width/2,b.y+b.height/2],selected:selected?.id};
 });
}
for(const [id,name] of boards){
 for(const comp of ['cpu','ram','battery','sata']){
  test(id+' lupa circular '+comp+' conserva el contexto',async({page},info)=>{
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await board(page,id,name);
   await page.evaluate(k=>choose(k,false),comp);
   await expect(page.locator('#lensToggle')).toBeEnabled();
   await page.locator('#lensToggle').click();
   await expect(page.locator('#contextLensDialog')).toHaveAttribute('data-board',id);
   await expect(page.locator('#contextLensDialog')).toHaveAttribute('data-component',comp);
   await expect(page.locator('#contextLensView')).toHaveAttribute('data-magnification','2.5');
   const a=await circularLensSnapshot(page);
   expect(a.original).toBe(true);expect(a.W).toBeGreaterThan(0);expect(a.H).toBeGreaterThan(0);
   expect(a.radius).toBeGreaterThan(0);expect(a.clip).toEqual([a.x,a.y,a.radius]);
   expect(a.box[0]).toBeLessThanOrEqual(0);expect(a.box[1]).toBeLessThanOrEqual(0);
   expect(a.box[0]+a.box[2]).toBeGreaterThanOrEqual(a.W);
   expect(a.box[1]+a.box[3]).toBeGreaterThanOrEqual(a.H);
   expect(Math.abs(a.box[0]+a.box[2]/2-a.center[0])).toBeLessThan(.05);
   expect(Math.abs(a.box[1]+a.box[3]/2-a.center[1])).toBeLessThan(.05);
   const rect=await page.locator('#contextLensView').boundingBox();
   await page.mouse.move(rect.x+rect.width/2+45,rect.y+rect.height/2+35);
   await expect.poll(async()=>{const b=await circularLensSnapshot(page);return Math.abs(b.x-a.x)+Math.abs(b.y-a.y)}).toBeGreaterThan(1);
   const b=await circularLensSnapshot(page);expect(b.box).toEqual(a.box);expect(b.transform).not.toEqual(a.transform);
   await page.locator('#contextLensPlus').click();
   await expect.poll(async()=>(await circularLensSnapshot(page)).zoom).toBeGreaterThan(a.zoom);
   const c=await circularLensSnapshot(page);expect(c.box).toEqual(a.box);expect(c.transform).not.toEqual(b.transform);
   await page.locator('#contextLensMinus').click();
   await expect(page.locator('#contextLensView')).toHaveAttribute('data-magnification','2.5');
   await page.locator('#contextLensHighlight').click();
   await expect(page.locator('#contextLensOutlines')).toBeHidden();
   await expect(page.locator('#contextLensRing')).toBeVisible();
   await page.locator('#contextLensHighlight').click();
   await page.locator('#contextLensFocus').click();
   await expect.poll(async()=>{const d=await circularLensSnapshot(page);return Math.abs(d.x-a.x)+Math.abs(d.y-a.y)}).toBeLessThan(.05);
   await info.attach('lupa-circular-'+id+'-'+comp,{body:await page.locator('#contextLensDialog').screenshot(),contentType:'image/png'});
   await page.keyboard.press('Escape');
   await expect(page.locator('#contextLensDialog')).toBeHidden();
   expect(await page.evaluate(()=>selected?.id)).toBe(comp);expect(errors).toEqual([]);
  });
 }
}
test('lupa circular: no conserva la fotografía de una placa anterior',async({page})=>{
 await board(page,'ga780','GA-780T-D3L');
 await page.evaluate(()=>choose('cpu',false));
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#lensToggle').click();
 await page.keyboard.press('Escape');
 await page.locator('#boardSelect').selectOption('asus');
 await page.evaluate(()=>choose('cpu',false));
 await expect(page.locator('#lensToggle')).toBeEnabled();
 await page.locator('#lensToggle').click();
 await expect(page.locator('#contextLensDialog')).toHaveAttribute('data-board','asus');
 expect((await circularLensSnapshot(page)).original).toBe(true);
 await page.locator('#contextLensClose').click();
});
