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
     gl:!!glState.gl,triangles:glState.drawBuffer?.count||0,n:COMPONENTS.length,
     ids:['ram','atx','atx12'].every(k=>COMPONENTS.some(c=>c.id===k))
   }));
   expect(v.n).toBeGreaterThan(15);
   expect(v.ids).toBe(true);
   expect(v.gl,'La geometría WebGL no se puede validar').toBe(true);
   expect(v.triangles).toBeGreaterThan(3000);
   for(const comp of ['ram','atx','atx12']){
     await page.evaluate(id=>choose(id,false),comp);
     await expect(page.locator('#detailTitle')).not.toBeEmpty();
     await expect(page.locator('.precision-panel')).toBeVisible();
     await expect(page.locator('#precisionImage svg')).toBeVisible();
     await page.locator('#precisionZoom').click();
     await expect(page.locator('.precision-modal')).toBeVisible();
     await page.locator('#precisionClose').click();
   }
   await page.locator('#resetBtn').click();
   await page.locator('#rearBtn').click();
   await expect(page.locator('#rearView')).toBeVisible();
   await page.locator('#rearCloseBtn').click();
   await expect(page.locator('#rearView')).toBeHidden();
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

test('modo básico: cinco preguntas sin alternativas de varios componentes, en las seis placas',async({page})=>{
  for(const [id] of boards){
    await page.goto('/index.html',{waitUntil:'load'});
    await page.locator('#boardSelect').selectOption(id);
    await page.locator('#quizModeBtn').click();
    await page.locator('#basicStart').click();
    for(let n=0;n<5;n++){
      const label=await page.locator('#quizQuestion').innerText();
      expect(label).toMatch(/^Localiza: .+/);
      expect(label).not.toMatch(/SATA\s+o\s+(?:ranuras?\s+)?M\.2|SATA\s+o\s+IDE|traseros\s+o\s+internos|fuente de alimentación/i);
      const p=await page.evaluate(()=>{
        const c=COMPONENTS.find(x=>x.id==='cpu');
        const pt=project([toX(c.a[0]),Math.max(BASE_Y+.18,c.a[2]*.7),toZ(c.a[1])]);
        const r=document.getElementById('canvas3d').getBoundingClientRect();
        return{x:r.left+pt.x,y:r.top+pt.y};
      });
      await page.mouse.click(p.x,p.y);
      await expect(page.locator('#quizAcceptBtn')).toBeEnabled();
      await page.locator('#quizAcceptBtn').click();
    }
    await expect(page.locator('#quizResults')).toBeVisible();
  }
});
test('revisar varios errores conserva nota y resumen de la misma prueba',async({page})=>{
  await board(page,'b760','B760 GAMING X DDR4');
  await page.locator('#quizModeBtn').click();
  await page.locator('#advancedStart').click();
  for(let n=0;n<5;n++){
    const p=await page.evaluate(()=>{
      const c=COMPONENTS.find(x=>x.id==='cpu');
      const pt=project([toX(c.a[0]),Math.max(BASE_Y+.18,c.a[2]*.7),toZ(c.a[1])]);
      const r=document.getElementById('canvas3d').getBoundingClientRect();
      return{x:r.left+pt.x,y:r.top+pt.y};
    });
    await page.mouse.click(p.x,p.y);
    await expect(page.locator('#quizAcceptBtn')).toBeEnabled();
    await page.locator('#quizAcceptBtn').click();
  }
  const score=await page.locator('.result-score').innerText();
  const wrong=await page.locator('.result-row.wrong').count();
  expect(wrong).toBeGreaterThanOrEqual(2);
  for(const index of [0,1]){
    await page.locator('.result-row.wrong').nth(index).getByRole('button',{name:'Revisar error en la placa'}).click();
    await expect(page.locator('#quizReviewBanner')).toBeVisible();
    await expect(page.locator('#quizPanel')).toBeHidden();
    await expect(page.locator('#detailTitle')).not.toBeEmpty();
    await page.locator('#quizReviewMine').click();
    await expect(page.locator('#quizReviewMine')).toHaveAttribute('aria-pressed','true');
    await page.locator('#quizReviewCorrect').click();
    await expect(page.locator('#quizReviewCorrect')).toHaveAttribute('aria-pressed','true');
    await page.locator('#quizReviewBack').click();
    await expect(page.locator('#quizResults')).toBeVisible();
    await expect(page.locator('.result-row')).toHaveCount(5);
    expect(await page.locator('.result-score').innerText()).toBe(score);
  }
});
