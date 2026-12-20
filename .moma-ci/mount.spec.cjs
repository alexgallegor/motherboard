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
// Se conserva la evidencia de los seis pasos sin acumular todas las capturas,
// la animación automática y las operaciones de cámara en una única prueba.
for(const [start,end] of [[1,3],[4,6]]){
  test('AM3+: demostración pasos '+start+'–'+end+', ampliación',async({page},info)=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    const errors=await openMount(page);
    expect(await page.locator('#detailManual').evaluate(el=>el.nextElementSibling.id)).toBe('cpuMount');
    await page.locator('#mountExpand').click();
    await expect(page.locator('#mountDialog')).toBeVisible();
    await expect.poll(()=>page.locator('#mountCanvas').evaluate(c=>c.width===Math.round(c.getBoundingClientRect().width*Math.min(devicePixelRatio||1,2)))).toBe(true);
    if(start>1)await page.locator('.mount-progress button').nth(start-1).click();
    for(let n=start;n<=end;n++){
      await expect(page.locator('#mountCounter')).toHaveText('Paso '+n+' de 6');
      if(n<6)await expect(page.locator('#mountNext')).toBeEnabled();
      // Captura de la escena realmente dibujada (incluye la geometría y la
      // cámara), sin forzar otra composición de toda la placa bajo el diálogo.
      const png=await page.locator('#mountCanvas').evaluate(c=>c.toDataURL('image/png').split(',')[1]);
      await info.attach('montaje-AM3-paso-'+n,{body:Buffer.from(png,'base64'),contentType:'image/png'});
      if(n<end)await page.locator('#mountNext').click();
    }
    if(end===6)await expect(page.locator('#mountNext')).toBeDisabled();
    await page.locator('#mountClose').click();
    await expect(page.locator('#mountDialog')).toBeHidden();
    await expect(page.locator('#cpuMount #mountBody')).toBeVisible();
    expect(errors).toEqual([]);
  });
}
test('AM3+: cámara, retroceso, reinicio y reproducción automática',async({page},info)=>{
  // La transición normal también se comprueba (sin movimiento reducido).
  const errors=await openMount(page);
  await page.locator('#mountExpand').click();
  await page.locator('#mountNext').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 2 de 6');
  await expect(page.locator('#mountNext')).toBeEnabled();
  await page.locator('#mountPrev').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 1 de 6');
  const before=await page.locator('#mountCanvas').evaluate(c=>c.toDataURL());
  await page.locator('#mountTop').click();
  expect(await page.locator('#mountCanvas').evaluate(c=>c.toDataURL())).not.toBe(before);
  await page.locator('#mountSide').click();
  const png=await page.locator('#mountCanvas').evaluate(c=>c.toDataURL('image/png').split(',')[1]);
  await info.attach('montaje-AM3-lateral',{body:Buffer.from(png,'base64'),contentType:'image/png'});
  await page.locator('#mountViewReset').click();
  await page.locator('#mountZoomIn').click();
  await page.locator('#mountZoomOut').click();
  await page.locator('#mountReset').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 1 de 6');
  await page.locator('#mountPlay').click();
  await expect(page.locator('#mountCounter')).toHaveText('Paso 2 de 6',{timeout:6000});
  await expect(page.locator('#mountNext')).toBeEnabled();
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
for(const [id,socket] of Object.entries({b760:'LGA1700',msi:'AM4',b850:'AM5',asus:'AM4',aorus:'AM4'})){
  test(id+' montaje '+socket+' con cambio de placa y validación de errores',async({page},info)=>{
    test.setTimeout(180000);
    const lga=socket!=='AM4',count=lga?8:6;
    await page.emulateMedia({reducedMotion:'reduce'});
    const errors=await openMount(page);
    await page.locator('#boardSelect').selectOption(id);
    await page.evaluate(()=>choose('cpu',false));
    const el=name=>page.locator('#mount'+name);
    const click=name=>el(name).click();
    const snap=async label=>{
      const png=await el('Canvas').evaluate(c=>c.toDataURL().split(',')[1]);
      expect(png.length).toBeGreaterThan(3000);
      await info.attach(id+'-'+label,{body:Buffer.from(png,'base64'),contentType:'image/png'});
    };
    await expect(el('Body')).toHaveAttribute('data-socket',socket);
    await expect(el('Canvas')).toHaveAttribute('data-rendered','true');
    await expect(page.locator('#precisionImage svg')).toBeVisible();
    await expect(page.locator('.mount-progress button')).toHaveCount(count);
    await click('Expand');
    await expect(el('Dialog').locator('header strong')).toContainText(socket);
    await expect(el('Counter')).toHaveText('Paso 1 de '+count);
    await snap('inicio');
    await page.locator('.mount-progress button').nth(lga?3:2).click();
    await snap('orientacion');
    await click('Next');
    await click('Prev');
    await click('Practice');
    await click('Insert');
    await expect(el('Feedback')).toContainText('Levanta la palanca');
    await click('Lift');
    if(lga){
      await click('Insert');
      await expect(el('Feedback')).toContainText('Abre el marco');
      await click('Open');
      await click('Shut');
      await expect(el('Feedback')).toContainText('Inserta primero');
    }else await expect(el('Open')).toBeHidden();
    await click('Insert');
    await expect(el('Feedback')).toContainText('Orientación incorrecta');
    await click('Rotate');
    await click('Insert');
    await expect(el('Status')).toContainText('CPU asentada');
    if(lga){
      await click('Lock');
      await expect(el('Feedback')).toContainText('cierra el marco');
      await click('Shut');
    }
    await click('Lock');
    await click('Check');
    await expect(el('Feedback')).toContainText('Montaje correcto');
    await expect(el('Counter')).toHaveText('Paso '+count+' de '+count);
    await snap('completo');
    await click('PracticeReset');
    await expect(el('Status')).toContainText('CPU fuera');
    await click('Close');
    await page.locator('#boardSelect').selectOption('ga780');
    await page.evaluate(()=>choose('cpu',false));
    await expect(el('Body')).toHaveAttribute('data-socket','AM3+');
    await expect(el('Counter')).toHaveText('Paso 1 de 6');
    expect(errors).toEqual([]);
  });
}
