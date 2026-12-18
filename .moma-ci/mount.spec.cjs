const {test,expect}=require('@playwright/test');
async function openMount(page){
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/index.html');
  await expect(page.locator('#loading')).toBeHidden();
  await page.locator('.component-row').filter({hasText:'Socket AM3+'}).click();
  await expect(page.locator('#cpuMount')).toBeVisible();
  await expect(page.locator('#mountCanvas')).toHaveAttribute('data-rendered','true');
  return errors;
}
test('AM3+: demostración completa, cámara, apertura ampliada y reinicio',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=await openMount(page);
  expect(await page.locator('#detailManual').evaluate(el=>el.nextElementSibling.id)).toBe('cpuMount');
  await page.locator('#mountExpand').click();
  await expect(page.locator('#mountDialog')).toBeVisible();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 1 de 6');
  for(let n=1;n<=6;n++){
    await expect(page.locator('#mountCounter')).toHaveText('Paso '+n+' de 6');
    if(n<6)await expect(page.locator('#mountNext')).toBeEnabled();
    await info.attach('montaje-AM3-paso-'+n,{body:await page.locator('#mountDialog').screenshot(),contentType:'image/png'});
    if(n<6) await page.locator('#mountNext').click();
  }
  await expect(page.locator('#mountNext')).toBeDisabled();
  await page.locator('#mountPrev').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 5 de 6');
  const before=await page.locator('#mountCanvas').evaluate(c=>c.toDataURL());
  await page.locator('#mountTop').click();
  expect(await page.locator('#mountCanvas').evaluate(c=>c.toDataURL())).not.toBe(before);
  await page.locator('#mountSide').click();
  await info.attach('montaje-AM3-lateral',{body:await page.locator('#mountDialog').screenshot(),contentType:'image/png'});
  await page.locator('#mountViewReset').click();
  await page.locator('#mountZoomIn').click();
  await page.locator('#mountZoomOut').click();
  await page.locator('#mountReset').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 1 de 6');
  await page.locator('#mountPlay').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 2 de 6',{timeout:6000});
  await page.locator('#mountPlay').click();
  await expect(page.locator('#mountPlay')).toHaveText('Reproducir');
  await page.locator('#mountClose').click();
  await expect(page.locator('#mountDialog')).toBeHidden();
  await expect(page.locator('#cpuMount #mountBody')).toBeVisible();
  expect(errors).toEqual([]);
});
test('AM3+: práctica valida orden y orientación, conserva la cámara principal',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const errors=await openMount(page);
  const original=await page.evaluate(()=>({target:camera.tarTarget,az:camera.tarAz,dist:camera.tarDist}));
  await page.locator('#mountPractice').click();
  await page.locator('#mountInsert').click();
  await expect(page.locator('#mountFeedback')).toContainText('Levanta la palanca');
  await page.locator('#mountLift').click();
  await page.locator('#mountInsert').click();
  await expect(page.locator('#mountFeedback')).toContainText('Orientación incorrecta');
  await page.locator('#mountLock').click();
  await expect(page.locator('#mountFeedback')).toContainText('Antes de bloquear');
  await page.locator('#mountRotate').click();
  await expect(page.locator('#mountStatus')).toContainText('triángulos alineados');
  await page.locator('#mountInsert').click();
  await expect(page.locator('#mountStatus')).toContainText('CPU asentada');
  await page.locator('#mountRotate').click();
  await expect(page.locator('#mountFeedback')).toContainText('No gires');
  await page.locator('#mountCheck').click();
  await expect(page.locator('#mountFeedback')).toContainText('Montaje incompleto');
  await page.locator('#mountLock').click();
  await page.locator('#mountCheck').click();
  await expect(page.locator('#mountFeedback')).toContainText('Montaje correcto');
  await expect(page.locator('#mountBody')).toHaveAttribute('data-practice-state',/"verified":true/);
  await page.locator('#mountExpand').click();
  await info.attach('montaje-AM3-practica-final',{body:await page.locator('#mountDialog').screenshot(),contentType:'image/png'});
  await page.locator('#mountClose').click();
  await page.locator('#mountPracticeReset').click();
  await expect(page.locator('#mountStatus')).toContainText('CPU fuera');
  expect(await page.evaluate(()=>({target:camera.tarTarget,az:camera.tarAz,dist:camera.tarDist}))).toEqual(original);
  await page.locator('#quizModeBtn').click();
  await expect(page.locator('#cpuMount')).toBeHidden();
  expect(errors).toEqual([]);
});
for(const id of ['b760','msi','b850','asus','aorus']){
  test(id+': el montaje AM3+ no se ofrece en sockets diferentes',async({page})=>{
    const errors=await openMount(page);
    await page.locator('#boardSelect').selectOption(id);
    await page.evaluate(()=>choose('cpu',false));
    await expect(page.locator('#cpuMount')).toBeHidden();
    await expect(page.locator('#precisionImage svg')).toBeVisible();
    await page.locator('#boardSelect').selectOption('ga780');
    await page.evaluate(()=>choose('cpu',false));
    await expect(page.locator('#cpuMount')).toBeVisible();
    await expect(page.locator('#mountCounter')).toHaveText('Paso 1 de 6');
    expect(errors).toEqual([]);
  });
}
